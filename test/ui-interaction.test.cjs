// Headless DOM interaction test for the workspace-tree plugin.
// Covers create category, assign workspace + tags + note, settings tag creation,
// export JSON, merge import remapping, and invalid import feedback.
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
const fakeCtx = {
  effect(fn) { const dispose = fn(); return dispose },
  locale: { register() { return () => {} } },
  slots: {
    inject(name, cb) { return cb() },
    register(options, component) { registered = { options, component }; return () => {} },
  },
  get(name) {
    if (name === 'uiWorkspace') {
      return {
        openSession() {},
        startSession() {},
        async pickDirectory() { return null },
      }
    }
    if (name === 'workspaces') return { async create() {} }
    return undefined
  },
}
plugin.apply(fakeCtx)
assert(registered, 'slot registered')

const STORAGE_KEY = 'dsh.workspace-tree.v1'
const workspacesSnapshot = {
  items: [
    { workspaceId: 'w1', title: 'Alpha', path: 'D:\\work\\alpha', sessionIds: ['s1'] },
    { workspaceId: 'w2', title: 'Beta', path: 'D:\\work\\beta', sessionIds: ['s2'] },
    { workspaceId: 'w3', title: 'Gamma', path: 'D:\\work\\gamma', sessionIds: [] },
  ],
  archivedSessionIds: [], pinnedSessionIds: [], phase: 'ready', state: 'ready',
}
const sessionsSnapshot = {
  byId: {
    s1: { id: 's1', title: 'Session One', origin: 'main', blank: false, retainedBy: { mainView: 1 } },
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
    t: key => key,
  }
}

const container = document.getElementById('root')
const root = createRoot(container)
const flush = async () => { await act(async () => { await Promise.resolve() }) }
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

;(async () => {
  window.localStorage.clear()
  await render()
  assert(modal() === null, 'no modal initially')
  assert(container.textContent.includes('Alpha') && container.textContent.includes('Beta'), 'workspaces render')
  assert(!container.querySelector('.wt-session'), 'workspaces start collapsed')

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
  const categoryId = s.categories[0].id

  // 2. Assign the first workspace to the category, give it a tag, color and note.
  const editButtons = Array.from(container.querySelectorAll('[aria-label="editWorkspace"]'))
  assert(editButtons.length === 3, 'three workspace edit actions available')
  await click(editButtons[0], 'edit workspace')
  assert(modal(), 'workspace modal opens')
  const categorySelect = modal().querySelector('select.wt-select')
  await setValue(categorySelect, categoryId, 'HTMLSelectElement')
  const swatch = modal().querySelector('.wt-swatch[aria-label="#f97316"]')
  await click(swatch, 'orange color swatch')
  const tagInput = modal().querySelector('.wt-tag-add input.wt-input')
  await setValue(tagInput, 'urgent')
  await click(modal().querySelector('.wt-tag-add .wt-btn'), 'add tag')
  const noteInput = modal().querySelector('input[placeholder="notePlaceholder"]')
  await setValue(noteInput, 'main app')
  await click(modal().querySelector('.wt-modal-foot .wt-btn-primary'), 'save workspace')
  assert(modal() === null, 'workspace modal closes after save')
  s = state()
  assert.strictEqual(s.workspaces.w1.categoryId, categoryId)
  assert.deepStrictEqual(s.workspaces.w1.tags, ['urgent'])
  assert.strictEqual(s.workspaces.w1.color, '#f97316')
  assert.strictEqual(s.workspaces.w1.note, 'main app')
  assert(s.tags.urgent && s.tags.urgent.color, 'new tag auto-registered')
  assert(container.textContent.includes('urgent'), 'tag chip rendered')

  // 3. Settings: add a standalone tag.
  await click(container.querySelector('[aria-label="settings"]'), 'settings button')
  assert(modal(), 'settings modal opens')
  const newTagInput = modal().querySelector('.wt-tag-add input.wt-input')
  await setValue(newTagInput, 'custom')
  await click(byText('.wt-modal .wt-btn', 'addTag'), 'add settings tag')
  s = state()
  assert(s.tags.custom && s.tags.custom.color, 'settings tag created')
  assert(modal().textContent.includes('custom'), 'settings tag listed')

  // 4. Export tab shows valid JSON with required sections.
  await click(byText('.wt-modal .wt-btn', 'transfer'), 'open transfer from settings')
  assert(modal(), 'transfer modal opens')
  const exportText = modal().querySelector('textarea[readonly]').value
  const exported = JSON.parse(exportText)
  assert.strictEqual(exported.app, 'dsh-workspace-tree')
  assert.strictEqual(exported.categories.length, 1)
  assert.strictEqual(exported.workspaces.w1.note, 'main app')
  assert.strictEqual(exported.workspacePaths.w1, 'D:\\work\\alpha')

  // 5. Invalid import shows an error and leaves state unchanged.
  await click(byText('.wt-tab', 'importTab'), 'import tab')
  await setValue(modal().querySelector('.wt-textarea'), '{ broken json')
  await click(byText('.wt-modal .wt-btn', 'importBtn'), 'import button')
  assert(modal(), 'modal stays open on invalid import')
  assert(modal().querySelector('.wt-error').textContent.includes('invalidJSON'), 'invalid import error shown')
  assert.strictEqual(state().categories.length, 1, 'state unchanged after invalid import')

  // 6. Merge import maps config to a live workspace by path and adds a category/tag.
  const payload = {
    app: 'dsh-workspace-tree', version: 1,
    categories: [{ id: 'ci', name: 'Imported', parentId: null, color: '#3b82f6', collapsed: false, order: 99 }],
    tags: { imported: { color: '#22c55e' } },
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
  assert.deepStrictEqual(s.workspaces.w2.tags, ['imported'], 'imported tags applied')
  assert.strictEqual(s.workspaces.w2.note, 'from file', 'imported note applied')
  assert(s.tags.imported, 'imported tag present')
  assert.strictEqual(s.workspaces.w1.categoryId, categoryId, 'existing config preserved in merge mode')

  // 7. Escape closes a modal.
  await click(container.querySelector('[aria-label="transfer"]'), 'open transfer')
  assert(modal(), 'transfer modal open before escape')
  await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
  await flush()
  assert(modal() === null, 'escape closes modal')

  console.log('UI interaction test OK')
  await act(async () => { root.unmount() })
})().catch(error => {
  console.error('UI interaction test FAILED:', error && error.stack || error)
  process.exitCode = 1
})
