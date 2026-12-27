// Headless DOM interaction test for the workspace-tree plugin.
// Covers create category, assign workspace + note, export JSON, merge import
// remapping, invalid import feedback, archived filter and native context menus.
const fs = require('fs')
const path = require('path')
const vm = require('vm')
const assert = require('assert')
const { JSDOM } = require('jsdom')

const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
})
for (const key of ['window', 'document', 'HTMLElement', 'HTMLInputElement', 'HTMLSelectElement', 'Event', 'MouseEvent', 'KeyboardEvent', 'Node', 'Blob', 'URL']) {
  Object.defineProperty(global, key, { value: dom.window[key], configurable: true, writable: true })
}
Object.defineProperty(global, 'navigator', { value: dom.window.navigator, configurable: true })
global.IS_REACT_ACT_ENVIRONMENT = true
dom.window.IS_REACT_ACT_ENVIRONMENT = true
// jsdom does not implement object URLs; export test needs them.
dom.window.URL.createObjectURL = () => 'blob:test'
dom.window.URL.revokeObjectURL = () => {}

const React = require('react')
const ReactDOM = require('react-dom')
const { act } = React
const { createRoot } = require('react-dom/client')

let definition = null
dom.window.__ModuleLoader__ = { load(def) { definition = def } }
const code = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')
vm.runInThisContext(code, { filename: 'client.js' })
assert(definition, 'module definition captured')

const plugin = definition.factory(name => {
  if (name === 'react') return React
  if (name === 'react-dom') return ReactDOM
  throw new Error('unexpected require: ' + name)
})

let registered = null
const opened = []
const started = []
const realigned = []
const updatedEnvironments = []
let nextPickedPath = null
let nextWorkspaceSeq = 4
const nativeActionListeners = new Set()
let nativeDeleteRequest = null
const deletedWorkspaceIds = []
let settledWorkspaceActions = 0
const nativeWorkspaceActionRequest = {
  getSnapshot() { return nativeDeleteRequest },
  subscribe(listener) { nativeActionListeners.add(listener); return () => nativeActionListeners.delete(listener) },
  set(value) {
    nativeDeleteRequest = value
    for (const listener of nativeActionListeners) listener()
  },
}
const nativeWorkspaceEntry = {
  options: { priority: 0, id: 'native-browser' },
  module: '@deepseek-ai/dsh-client-ui-workspace',
  inject() {
    return {
      hooks: { workspaceActionRequest: nativeWorkspaceActionRequest },
      async deleteWorkspace(workspaceId) {
        deletedWorkspaceIds.push(workspaceId)
        const index = workspacesSnapshot.items.findIndex(workspace => workspace.workspaceId === workspaceId)
        if (index >= 0) workspacesSnapshot.items.splice(index, 1)
      },
      settleWorkspaceAction() {
        settledWorkspaceActions += 1
        nativeDeleteRequest = null
        for (const listener of nativeActionListeners) listener()
      },
    }
  },
}
const fakeCtx = {
  effect(fn) { const dispose = fn(); return dispose },
  locale: { register() { return () => {} } },
  slots: {
    inject(name, cb) { return cb() },
    register(options, component) { registered = { options, component }; return () => {} },
    entries(name) { return name === 'sidebar.workspaces' ? [nativeWorkspaceEntry] : [] },
  },
  get(name) {
    if (name === 'uiWorkspace') {
      return {
        openSession(id) { opened.push(id) },
        startSession(id, options) { started.push({ id, options }) },
        realignBlank(id) { realigned.push(id) },
        async pickDirectory() { return nextPickedPath },
      }
    }
    if (name === 'workspaces') {
      return {
        environments: {
          getSnapshot() { return environmentsSnapshot },
          subscribe() { return () => {} },
        },
        async updateEnvironment(environmentId, resources) {
          updatedEnvironments.push({ environmentId, resources: resources.map(resource => ({ ...resource })) })
          const environment = environmentsSnapshot.find(item => item.environmentId === environmentId)
          if (environment) environment.resources = resources.map(resource => ({ ...resource }))
          const workspace = workspacesSnapshot.items.find(item => item.defaultEnvironmentId === environmentId)
          if (workspace && resources[0] && resources[0].kind === 'dir') workspace.path = resources[0].path
          return environment || { environmentId, resources }
        },
        async create({ path: workspacePath }) {
          const workspaceId = 'w' + nextWorkspaceSeq++
          const environmentId = 'e_' + workspaceId
          const workspace = {
            workspaceId,
            title: workspacePath.split(/[\\/]/).filter(Boolean).pop() || 'Untitled',
            path: workspacePath,
            sessionIds: [],
            defaultEnvironmentId: environmentId,
          }
          workspacesSnapshot.items.push(workspace)
          environmentsSnapshot.push({ environmentId, resources: [{ kind: 'dir', path: workspacePath }] })
          return workspace
        },
      }
    }
    return undefined
  },
}
plugin.apply(fakeCtx)
assert(registered, 'slot registered')

const STORAGE_KEY = 'dsh.workspace-tree.v1'
const workspacesSnapshot = {
  items: [
    { workspaceId: 'w1', title: 'Alpha', path: 'D:\\work\\alpha', sessionIds: ['s1'], defaultEnvironmentId: 'e1' },
    { workspaceId: 'w2', title: 'Beta', path: 'D:\\work\\beta', sessionIds: ['s2'], defaultEnvironmentId: 'e2' },
    { workspaceId: 'w3', title: 'Gamma', path: 'D:\\work\\gamma', sessionIds: [], defaultEnvironmentId: 'e3' },
  ],
  archivedSessionIds: ['s2'], pinnedSessionIds: [], phase: 'ready', state: 'ready',
}
const environmentsSnapshot = [
  { environmentId: 'e1', resources: [{ kind: 'dir', path: 'D:\\work\\alpha' }] },
  { environmentId: 'e2', resources: [{ kind: 'dir', path: 'D:\\work\\beta' }] },
  { environmentId: 'e3', resources: [{ kind: 'dir', path: 'D:\\work\\gamma' }] },
]
const sessionsSnapshot = {
  byId: {
    s1: { id: 's1', title: 'Session One', origin: 'main', blank: false, retainedBy: { mainView: 1 }, updatedAt: Date.now() },
    s2: { id: 's2', title: 'Session Two', origin: 'main', blank: false, createdAt: '2026-12-14T11:00:00Z' },
  },
  ids: ['s1', 's2'],
}

function makeProps() {
  return {
    wide: true,
    expandSidebar() {},
    useWorkspaces: selector => selector(workspacesSnapshot),
    useSessions: selector => selector(sessionsSnapshot),
    useContextMenu: () => ({
      getTriggerProps(target) {
        return target ? { 'data-menu-target': target.kind + ':' + (target.value.sessionId || target.value.workspaceId) } : {}
      },
    }),
    t: key => ({
      deleteWorkspace: 'Delete workspace',
      deleteWorkspaceDesc: 'Remove {name}?',
      deleteWorkspacePending: 'Deleting workspace…',
      deleteWorkspaceFailed: 'Failed to delete workspace',
    }[key] || key),
  }
}

const container = document.getElementById('root')
const root = createRoot(container)
const flush = async () => {
  for (let index = 0; index < 3; index++) {
    await act(async () => { await Promise.resolve() })
  }
}
async function render() {
  await act(async () => { root.render(React.createElement(registered.component, makeProps())) })
  await flush()
}
function byText(selector, text) {
  return Array.from(document.querySelectorAll(selector)).find(node => node.textContent.trim() === text)
}
async function click(node, label) {
  assert(node, 'missing clickable: ' + label)
  await act(async () => { node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })) })
  await flush()
}
async function setValue(node, value, tagName) {
  assert(node, 'missing input')
  tagName = tagName || (node.tagName === 'TEXTAREA' ? 'HTMLTextAreaElement' : 'HTMLInputElement')
  assert(node, 'missing input: ' + tagName)
  const proto = window[tagName].prototype
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set
  await act(async () => {
    setter.call(node, value)
    node.dispatchEvent(new Event(tagName === 'HTMLSelectElement' ? 'change' : 'input', { bubbles: true }))
  })
  await flush()
}
function state() { return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) }
function modal() { return document.querySelector('.wt-modal') }
function dragEvent(type, dataTransfer, clientY, relatedTarget) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'dataTransfer', { configurable: true, value: dataTransfer })
  Object.defineProperty(event, 'clientY', { configurable: true, value: clientY || 0 })
  Object.defineProperty(event, 'relatedTarget', { configurable: true, value: relatedTarget || null })
  return event
}
function mockRowRect(node, top, height) {
  Object.defineProperty(node, 'getBoundingClientRect', {
    configurable: true,
    value: () => ({ top, height, bottom: top + height, left: 0, right: 240, width: 240, x: 0, y: top, toJSON() {} }),
  })
}
async function dragRow(source, target, position, onOver) {
  assert(source && target, 'missing drag source or target')
  const dataTransfer = { effectAllowed: '', dropEffect: '', setData() {} }
  mockRowRect(source, 0, 30)
  mockRowRect(target, 0, 30)
  await act(async () => { source.dispatchEvent(dragEvent('dragstart', dataTransfer)) })
  await flush()
  const y = position === 'before' ? 2 : position === 'after' ? 28 : 15
  let over
  await act(async () => { over = dragEvent('dragover', dataTransfer, y); target.dispatchEvent(over) })
  await flush()
  assert.strictEqual(over.defaultPrevented, true, 'drag over is accepted')
  if (onOver) onOver()
  await act(async () => { target.dispatchEvent(dragEvent('drop', dataTransfer, y)) })
  await flush()
  await act(async () => { source.dispatchEvent(dragEvent('dragend', dataTransfer)) })
  await flush()
}

;(async () => {
  window.localStorage.clear()
  await render()
  assert(modal() === null, 'no modal initially')
  assert(container.textContent.includes('Alpha') && container.textContent.includes('Beta'), 'workspaces render')
  assert(!container.querySelector('.wt-session'), 'workspaces start collapsed')
  assert.strictEqual(container.querySelectorAll('.wt-workspace .wt-dot').length, 0, 'workspace rows have no color dot')
  assert.strictEqual(container.querySelector('.wt-actions [aria-label="addCategory"] svg').querySelectorAll('path').length, 2, 'new category uses plus icon')
  assert.strictEqual(container.querySelector('.wt-actions [aria-label="addWorkspace"] svg').querySelectorAll('path').length, 3, 'add workspace uses folder-plus icon')
  assert(!container.querySelector('.wt-actions [aria-label="transfer"]'), 'header has no separate import/export button')
  assert(container.querySelector('.wt-actions [aria-label="settings"]'), 'header keeps settings')
  assert(container.querySelector('.wt-actions [aria-label="reorderCategories"]'), 'header has category reorder button')

  // 1. Create a category.
  await click(container.querySelector('[aria-label="addCategory"]'), 'new category button')
  assert(modal(), 'category modal opens')
  await setValue(modal().querySelector('input.wt-input'), 'Work Projects')
  await click(modal().querySelector('.wt-modal-foot .wt-btn-primary'), 'save category')
  assert(modal() === null, 'category modal closes after save')
  let s = state()
  assert.strictEqual(s.categories.length, 1)
  assert.strictEqual(s.categories[0].name, 'Work Projects')
  assert(container.textContent.includes('Work Projects'), 'category rendered')
  assert(container.querySelector('.wt-category .wt-dot'), 'category row keeps its color dot')
  const categoryId = s.categories[0].id

  // 1b. Create a second category and reorder categories with the up/down modal.
  await click(container.querySelector('[aria-label="addCategory"]'), 'new second category button')
  await setValue(modal().querySelector('input.wt-input'), 'Personal')
  await click(modal().querySelector('.wt-modal-foot .wt-btn-primary'), 'save second category')
  const topCategoryNames = () => Array.from(container.querySelectorAll('.wt-body > .wt-cat:not(.wt-cat-uncategorized) > .wt-row .wt-name'))
    .map(node => node.textContent.trim())
  assert.deepStrictEqual(topCategoryNames(), ['Work Projects', 'Personal'], 'categories render in order')
  await click(container.querySelector('[aria-label="reorderCategories"]'), 'open category reorder')
  assert(modal(), 'category order modal opens')
  let orderNames = Array.from(modal().querySelectorAll('.wt-order-row .wt-order-name')).map(node => node.textContent.trim())
  assert.deepStrictEqual(orderNames, ['Work Projects', 'Personal'], 'order modal lists categories')
  await click(modal().querySelector('.wt-order-row [aria-label="moveDown"]'), 'move first category down')
  s = state()
  assert(s.categories.find(c => c.name === 'Personal').order < s.categories.find(c => c.name === 'Work Projects').order, 'category order persisted after move')
  orderNames = Array.from(modal().querySelectorAll('.wt-order-row .wt-order-name')).map(node => node.textContent.trim())
  assert.deepStrictEqual(orderNames, ['Personal', 'Work Projects'], 'order modal reflects new order')
  assert.deepStrictEqual(topCategoryNames(), ['Personal', 'Work Projects'], 'tree reflects new category order')
  await click(modal().querySelector('.wt-modal-foot .wt-btn'), 'close order modal')
  assert(modal() === null, 'order modal closes')

  // 2. Assign the first workspace to the category and give it a note.
  const editButtons = Array.from(container.querySelectorAll('[aria-label="editWorkspace"]'))
  assert(editButtons.length === 3, 'three workspace edit actions available')
  await click(editButtons[0], 'edit workspace')
  assert(modal(), 'workspace modal opens')
  const folderRows = () => Array.from(modal().querySelectorAll('.wt-folder-row'))
  assert.strictEqual(folderRows().length, 1, 'workspace modal lists its main folder')
  assert(folderRows()[0].textContent.includes('D:\\work\\alpha'), 'existing workspace folder path is shown')
  assert.strictEqual(modal().querySelector('.wt-folder-main').textContent, 'mainFolder', 'main folder tag is shown')
  assert.strictEqual(modal().querySelector('.wt-folder-remove').disabled, true, 'the only folder cannot be removed')
  nextPickedPath = 'D:\\work\\alpha-extra'
  await click(modal().querySelector('.wt-add-folder'), 'add folder to existing workspace')
  assert.strictEqual(folderRows().length, 2, 'added folder appears in the draft')
  assert(folderRows()[1].textContent.includes('D:\\work\\alpha-extra'), 'added folder path is shown')
  assert.strictEqual(updatedEnvironments.length, 0, 'folder update is deferred until save')
  await click(modal().querySelector('.wt-add-folder'), 'add duplicate folder')
  assert.strictEqual(folderRows().length, 2, 'duplicate folder is ignored')
  assert(Array.from(container.querySelectorAll('.wt-toast')).some(node => node.textContent.includes('folderDuplicate')), 'duplicate folder is reported')
  const categorySelect = modal().querySelector('select.wt-select')
  await setValue(categorySelect, categoryId, 'HTMLSelectElement')
  assert(!modal().querySelector('.wt-swatch'), 'workspace modal has no color picker')
  assert(!modal().querySelector('.wt-color-input'), 'workspace modal has no custom color input')
  const noteInput = modal().querySelector('input[placeholder="notePlaceholder"]')
  await setValue(noteInput, 'main app')
  await click(modal().querySelector('.wt-modal-foot .wt-btn-primary'), 'save workspace')
  assert(modal() === null, 'workspace modal closes after save')
  s = state()
  assert.strictEqual(s.workspaces.w1.categoryId, categoryId)
  assert.strictEqual(s.workspaces.w1.color, undefined, 'workspace color removed; color follows category')
  assert.strictEqual(s.workspaces.w1.note, 'main app')
  assert.strictEqual(updatedEnvironments.length, 1, 'folder list is saved through the workspace service')
  assert.strictEqual(updatedEnvironments[0].environmentId, 'e1', 'folder list updates the workspace environment')
  assert.deepStrictEqual(
    updatedEnvironments[0].resources.map(resource => resource.path),
    ['D:\\work\\alpha', 'D:\\work\\alpha-extra'],
    'added folder is persisted after the current main folder'
  )
  assert.deepStrictEqual(realigned, ['w1'], 'blank sessions are realigned after the folder list changes')
  assert.strictEqual(s.tags, undefined, 'tag registry removed from state')
  assert.strictEqual(s.workspaces.w1.tags, undefined, 'workspace tag field removed')

  // 3. Settings modal no longer exposes tag management.
  await click(container.querySelector('[aria-label="settings"]'), 'settings button')
  assert(modal(), 'settings modal opens')
  assert(!modal().querySelector('.wt-tag-list'), 'settings tag manager removed')
  assert(!modal().textContent.includes('tagManager'), 'settings has no tag section')
  const colorStyleSelect = modal().querySelector('select[aria-label="categoryColorStyle"]')
  assert(colorStyleSelect && colorStyleSelect.value === 'dot', 'settings offers category color style selector')
  await setValue(colorStyleSelect, 'text', 'HTMLSelectElement')
  assert(container.querySelector('.wt-cat .wt-cat-text'), 'category text color style rendered')
  assert.strictEqual(container.querySelectorAll('.wt-cat .wt-dot').length, 0, 'text color style hides dot')
  assert.strictEqual(state().prefs.categoryColorStyle, 'text', 'text color style persisted')
  await setValue(colorStyleSelect, 'fill', 'HTMLSelectElement')
  assert(container.querySelector('.wt-cat .wt-cat-fill'), 'category filled background style rendered')
  assert.strictEqual(container.querySelectorAll('.wt-cat .wt-dot').length, 0, 'filled style hides dot')
  assert.strictEqual(state().prefs.categoryColorStyle, 'fill', 'filled style persisted')
  await setValue(colorStyleSelect, 'dot', 'HTMLSelectElement')
  assert(container.querySelector('.wt-cat .wt-dot'), 'dot style restored')
  assert.strictEqual(state().prefs.categoryColorStyle, 'dot', 'dot style persisted')

  // 4. Export tab shows valid JSON with required sections.
  await click(byText('.wt-modal .wt-btn', 'transfer'), 'open transfer from settings')
  assert(modal(), 'transfer modal opens')
  const exportText = modal().querySelector('textarea[readonly]').value
  const exported = JSON.parse(exportText)
  assert.strictEqual(exported.app, 'dsh-workspace-tree')
  assert.strictEqual(exported.categories.length, 2)
  assert.strictEqual(exported.workspaces.w1.note, 'main app')
  assert.strictEqual(exported.workspaces.w1.color, undefined, 'export has no workspace color')
  assert.strictEqual(exported.workspacePaths.w1, 'D:\\work\\alpha')

  // 5. Invalid import shows an error and leaves state unchanged.
  await click(byText('.wt-tab', 'importTab'), 'import tab')
  await setValue(modal().querySelector('.wt-textarea'), '{ broken json')
  await click(byText('.wt-modal .wt-btn', 'importBtn'), 'import button')
  assert(modal(), 'modal stays open on invalid import')
  assert(modal().querySelector('.wt-error').textContent.includes('invalidJSON'), 'invalid import error shown')
  assert.strictEqual(state().categories.length, 2, 'state unchanged after invalid import')

  // 6. Merge import maps config to a live workspace by path and adds a category.
  const payload = {
    app: 'dsh-workspace-tree', version: 1,
    categories: [{ id: 'ci', name: 'Imported', parentId: null, color: '#3b82f6', collapsed: false, order: 99 }],
    workspaces: { 'old-w2-id': { categoryId: 'ci', tags: ['imported'], color: '#8b5cf6', note: 'from file', collapsed: true, showAll: false } },
    workspacePaths: { 'old-w2-id': 'D:\\work\\beta' },
    prefs: { uncategorizedCollapsed: false },
  }
  await setValue(modal().querySelector('.wt-textarea'), JSON.stringify(payload))
  await click(byText('.wt-modal .wt-btn', 'importBtn'), 'import valid json')
  assert(modal() === null, 'modal closes after import')
  s = state()
  assert(s.categories.some(c => c.id === 'ci' && c.name === 'Imported'), 'imported category added')
  assert.strictEqual(s.workspaces.w2.categoryId, 'ci', 'path remap bound imported config to w2')
  assert.strictEqual(s.workspaces.w2.note, 'from file', 'imported note applied')
  assert.strictEqual(s.workspaces.w2.color, undefined, 'legacy workspace color ignored on import')
  assert.strictEqual(s.workspaces.w2.tags, undefined, 'legacy workspace tags ignored on import')
  assert.strictEqual(s.tags, undefined, 'legacy tag registry ignored on import')
  assert.strictEqual(s.workspaces.w1.categoryId, categoryId, 'existing config preserved in merge mode')

  // 7. Escape closes a modal.
  await click(container.querySelector('[aria-label="settings"]'), 'open settings for escape test')
  await click(byText('.wt-modal .wt-btn', 'transfer'), 'open transfer from settings')
  assert(modal(), 'transfer modal open before escape')
  await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
  await flush()
  assert(modal() === null, 'escape closes modal')

  // 8. Native context-menu targets, archived filter and archived-row guard.
  assert(container.querySelector('.wt-workspace[data-menu-target="workspace:w1"]'), 'workspace row has native menu trigger')
  const workspaceRow = name => Array.from(container.querySelectorAll('.wt-workspace'))
    .find(node => node.querySelector('.wt-name').textContent.trim() === name)
  await click(workspaceRow('Alpha'), 'expand Alpha')
  await click(workspaceRow('Beta'), 'expand Beta')
  assert(container.querySelector('.wt-session[data-menu-target="session:s1"]'), 'session row has native menu trigger')
  const s1Time = container.querySelector('.wt-session[data-menu-target="session:s1"] .wt-session-time')
  assert(s1Time && s1Time.textContent.trim() === 'timeNow', 'session row shows relative update time')
  assert(!container.textContent.includes('Session Two'), 'archived session hidden by default')

  await click(container.querySelector('[aria-label="archiveFilter"]'), 'open archive filter')
  assert(byText('.wt-menu-item', 'showArchived'), 'archive filter menu opens')
  await click(byText('.wt-menu-item', 'showArchived'), 'show archived')
  const archivedRow = Array.from(container.querySelectorAll('.wt-session')).find(node => node.textContent.includes('Session Two'))
  assert(archivedRow && archivedRow.classList.contains('wt-session-archived'), 'archived session shown and marked')
  assert(archivedRow.querySelector('.wt-session-time'), 'archived session row shows relative update time')
  assert.strictEqual(state().prefs.archivedFilter, 'show', 'archive filter persisted')
  const openCount = opened.length
  await click(archivedRow, 'click archived session')
  assert.strictEqual(opened.length, openCount, 'archived session cannot open directly')
  assert(container.querySelector('.wt-toast').textContent.includes('archivedNotOpenable'), 'archived open guard notifies')

  await click(container.querySelector('[aria-label="archiveFilter"]'), 'open archive filter again')
  await click(byText('.wt-menu-item', 'onlyArchived'), 'show archived only')
  const visibleSessions = Array.from(container.querySelectorAll('.wt-session'))
  assert(visibleSessions.length === 1 && visibleSessions[0].textContent.includes('Session Two'), 'archived-only view hides active sessions')
  assert(!container.textContent.includes('Alpha') && container.textContent.includes('Beta'), 'archived-only view hides empty workspaces')

  // 9. Per-category add button directly assigns the picked workspace; header add
  // opens the workspace config modal so category and note can be set right away.
  await click(container.querySelector('[aria-label="archiveFilter"]'), 'open archive filter before add tests')
  await click(byText('.wt-menu-item', 'hideArchived'), 'restore default archive filter')
  nextPickedPath = 'D:\\work\\delta'
  const workCatNode = Array.from(container.querySelectorAll('.wt-cat:not(.wt-cat-uncategorized)'))
    .find(node => node.querySelector('.wt-name').textContent.trim() === 'Work Projects')
  assert(workCatNode, 'work category node found')
  await click(workCatNode.querySelector('.wt-row [aria-label="addWorkspaceToCategory"]'), 'add workspace from category')
  s = state()
  const delta = workspacesSnapshot.items.find(workspace => workspace.path === 'D:\\work\\delta')
  assert(delta, 'category add created a workspace')
  assert.strictEqual(s.workspaces[delta.workspaceId].categoryId, categoryId, 'category add assigns workspace directly')
  const deltaRow = Array.from(container.querySelectorAll('.wt-workspace'))
    .find(node => node.querySelector('.wt-name').textContent.trim() === 'delta')
  assert(deltaRow, 'directly added workspace rendered in the category')
  assert.deepStrictEqual(started.at(-1), { id: delta.workspaceId, options: { clearPreviousDraft: false } }, 'category add navigates to the new workspace')

  nextPickedPath = 'D:\\work\\epsilon'
  await click(container.querySelector('.wt-actions [aria-label="addWorkspace"]'), 'add workspace from header')
  assert(modal(), 'workspace config modal opens after picking a folder')
  const epsilon = workspacesSnapshot.items.find(workspace => workspace.path === 'D:\\work\\epsilon')
  assert(epsilon, 'header add created a workspace')
  assert.deepStrictEqual(started.at(-1), { id: epsilon.workspaceId, options: { clearPreviousDraft: false } }, 'header add navigates to the new workspace')
  assert(modal().textContent.includes('newWorkspace'), 'new workspace modal has its own title')
  assert(modal().querySelector('.wt-ws-summary-path').textContent.includes('epsilon'), 'new workspace modal shows its path')
  assert.strictEqual(folderRows().length, 1, 'new workspace modal lists its main folder')
  nextPickedPath = 'D:\\work\\epsilon-extra'
  await click(modal().querySelector('.wt-add-folder'), 'add folder while configuring new workspace')
  assert.strictEqual(folderRows().length, 2, 'new workspace modal accepts another folder')
  assert(folderRows()[1].textContent.includes('D:\\work\\epsilon-extra'), 'new workspace folder is listed')
  await click(folderRows()[1].querySelector('.wt-folder-action'), 'make added folder the main folder')
  assert(folderRows()[0].textContent.includes('D:\\work\\epsilon-extra'), 'chosen folder is shown as main')
  assert(modal().querySelector('.wt-ws-summary-path').textContent.includes('epsilon-extra'), 'summary path follows the chosen main folder')
  const personal = state().categories.find(category => category.name === 'Personal')
  await setValue(modal().querySelector('select.wt-select'), personal.id, 'HTMLSelectElement')
  await setValue(modal().querySelector('input[placeholder="notePlaceholder"]'), 'new note')
  await click(modal().querySelector('.wt-modal-foot .wt-btn-primary'), 'save new workspace config')
  assert(modal() === null, 'new workspace config modal closes')
  s = state()
  assert.strictEqual(s.workspaces[epsilon.workspaceId].categoryId, personal.id, 'new workspace category set during add')
  assert.strictEqual(s.workspaces[epsilon.workspaceId].note, 'new note', 'new workspace note set during add')
  assert.strictEqual(updatedEnvironments.length, 2, 'new workspace folder list is saved on configuration')
  assert.strictEqual(updatedEnvironments[1].environmentId, epsilon.defaultEnvironmentId, 'new workspace environment is updated')
  assert.deepStrictEqual(
    updatedEnvironments[1].resources.map(resource => resource.path),
    ['D:\\work\\epsilon-extra', 'D:\\work\\epsilon'],
    'chosen main folder is listed first'
  )
  assert.strictEqual(epsilon.path, 'D:\\work\\epsilon-extra', 'workspace main path follows the chosen folder')
  assert.deepStrictEqual(realigned, ['w1', epsilon.workspaceId], 'new workspace blank session is realigned after folder changes')
  const epsilonRow = Array.from(container.querySelectorAll('.wt-workspace'))
    .find(node => node.querySelector('.wt-name').textContent.trim() === 'epsilon')
  assert(epsilonRow, 'configured new workspace rendered')

  // 10. Drag and drop: workspaces reorder inside a category, move across
  // categories, and move into a category header; categories reorder
  // before/after/inside and reject drops into their own descendants.
  const categoryRow = name => Array.from(container.querySelectorAll('.wt-row.wt-category'))
    .find(node => node.querySelector('.wt-name') && node.querySelector('.wt-name').textContent.trim() === name)
  const categoryWorkNames = categoryId => Array.from(container.querySelectorAll(
    `.wt-cat[data-category-id="${categoryId}"] > .wt-cat-body > .wt-ws-group > .wt-workspace .wt-name`
  )).map(node => node.textContent.trim())
  s = state()
  assert.strictEqual(s.workspaces.w1.order, 0, 'category assignment seeds workspace order')
  assert.deepStrictEqual(categoryWorkNames(categoryId), ['Alpha', 'delta'], 'initial workspace order inside category')
  const alphaRow = workspaceRow('Alpha')
  const deltaWorkspaceRow = workspaceRow('delta')
  await dragRow(deltaWorkspaceRow, alphaRow, 'before', () => {
    assert(alphaRow.classList.contains('wt-drop-before'), 'workspace before-drop indicator shown')
  })
  s = state()
  assert.strictEqual(s.workspaces[delta.workspaceId].order, 0, 'dragged workspace persisted at first position')
  assert.strictEqual(s.workspaces.w1.order, 1, 'target workspace shifted down')
  assert.deepStrictEqual(categoryWorkNames(categoryId), ['delta', 'Alpha'], 'workspace order updated in tree')

  const betaRow = workspaceRow('Beta')
  await dragRow(betaRow, workspaceRow('delta'), 'before')
  s = state()
  assert.strictEqual(s.workspaces.w2.categoryId, categoryId, 'cross-category workspace drag moved workspace')
  assert.strictEqual(s.workspaces.w2.order, 0, 'cross-category drop inserted before target')
  assert.deepStrictEqual(categoryWorkNames(categoryId), ['Beta', 'delta', 'Alpha'], 'cross-category workspace order updated')

  const gammaRow = workspaceRow('Gamma')
  const workRow = categoryRow('Work Projects')
  await dragRow(gammaRow, workRow, 'inside', () => {
    assert(workRow.classList.contains('wt-drop-active'), 'category header highlights for workspace drop')
  })
  s = state()
  assert.strictEqual(s.workspaces.w3.categoryId, categoryId, 'dropping workspace on category header moves it there')
  assert.deepStrictEqual(categoryWorkNames(categoryId), ['Beta', 'delta', 'Alpha', 'Gamma'], 'workspace appended to category end')

  await dragRow(categoryRow('Imported'), categoryRow('Work Projects'), 'before', () => {
    assert(categoryRow('Work Projects').classList.contains('wt-drop-before'), 'category before-drop indicator shown')
  })
  assert.deepStrictEqual(topCategoryNames(), ['Personal', 'Imported', 'Work Projects'], 'category dragged before target')
  await dragRow(categoryRow('Personal'), categoryRow('Work Projects'), 'after', () => {
    assert(categoryRow('Work Projects').classList.contains('wt-drop-after'), 'category after-drop indicator shown')
  })
  assert.deepStrictEqual(topCategoryNames(), ['Imported', 'Work Projects', 'Personal'], 'category dragged after target')
  await dragRow(categoryRow('Personal'), categoryRow('Work Projects'), 'inside')
  s = state()
  const personalCategory = s.categories.find(category => category.name === 'Personal')
  const workCategory = s.categories.find(category => category.name === 'Work Projects')
  assert.strictEqual(personalCategory.parentId, workCategory.id, 'category dragged inside becomes child')
  assert.deepStrictEqual(topCategoryNames(), ['Imported', 'Work Projects'], 'nested category leaves root level')
  const beforeInvalidDrop = JSON.stringify(state())
  await dragRow(categoryRow('Work Projects'), categoryRow('Personal'), 'inside')
  assert.strictEqual(JSON.stringify(state()), beforeInvalidDrop, 'category cannot be dropped into its own descendant')

  // 11. Native workspace delete requests are shown and settled by the plugin
  // because this plugin replaces the native WorkspaceBrowser mount.
  await act(async () => {
    nativeWorkspaceActionRequest.set({ action: 'delete', workspaceId: 'w3', displayTitle: 'Gamma' })
  })
  await flush()
  assert(modal() && modal().textContent.includes('Delete workspace'), 'native delete dialog opens in the plugin overlay')
  assert(modal().textContent.includes('Gamma'), 'delete dialog names the target workspace')
  await click(byText('.wt-modal .wt-btn', 'cancel'), 'cancel native workspace delete')
  assert(modal() === null, 'delete dialog closes on cancel')
  assert.strictEqual(settledWorkspaceActions, 1, 'cancel settles the native action request')
  assert(workspacesSnapshot.items.some(workspace => workspace.workspaceId === 'w3'), 'cancel keeps the workspace')

  await act(async () => {
    nativeWorkspaceActionRequest.set({ action: 'delete', workspaceId: 'w3', displayTitle: 'Gamma' })
  })
  await flush()
  assert(modal(), 'delete dialog reopens for the pending request')
  await click(byText('.wt-modal .wt-btn-danger', 'delete'), 'confirm native workspace delete')
  await flush()
  assert(!workspacesSnapshot.items.some(workspace => workspace.workspaceId === 'w3'), 'native delete removes the workspace')
  assert.deepStrictEqual(deletedWorkspaceIds, ['w3'], 'delete targets the requested workspace')
  assert(modal() === null, 'delete dialog closes after the workspace disappears')
  assert.strictEqual(settledWorkspaceActions, 2, 'successful delete settles the native action request')

  console.log('UI interaction test OK')
  await act(async () => { root.unmount() })
})().catch(error => {
  console.error('UI interaction test FAILED:', error && error.stack || error)
  try { root.unmount() } catch (cleanupError) { /* ignore */ }
  process.exitCode = 1
})
