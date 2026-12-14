// Smoke test: load the plugin client bundle the same way DSH's module loader does,
// install it into a fake Cordis-like context, then render the slot component with React.
const fs = require('fs')
const path = require('path')
const vm = require('vm')
const React = require('react')
const ReactDOMServer = require('react-dom/server')

const code = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')
let definition = null
const store = new Map()
const localStorage = {
  getItem: key => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => { store.set(key, String(value)) },
  removeItem: key => { store.delete(key) },
}
const styleNodes = []
const document = {
  createElement: () => ({ setAttribute() {}, remove() {}, style: {}, textContent: '' }),
  head: { appendChild(node) { styleNodes.push(node) } },
  body: { appendChild() {} },
  addEventListener() {},
  removeEventListener() {},
  createTextNode: () => ({}),
  execCommand: () => true,
}
const windowObj = {
  __ModuleLoader__: { load(def) { definition = def } },
  localStorage,
}
const sandbox = {
  window: windowObj, localStorage, document, console, setTimeout, clearTimeout,
  navigator: {}, URL: { createObjectURL: () => 'blob:test' },
  Blob,
}
sandbox.globalThis = sandbox
vm.createContext(sandbox)
vm.runInContext(code, sandbox, { filename: 'client.js' })
if (!definition) throw new Error('module definition was not captured')

const plugin = definition.factory(name => {
  if (name === 'react') return React
  if (name === 'react-dom') return require('react-dom')
  throw new Error('unexpected require: ' + name)
})
if (!plugin || plugin.inject.length !== 2 || plugin.inject[0] !== 'slots') {
  throw new Error('unexpected plugin exports: ' + JSON.stringify(plugin && plugin.inject))
}

const entries = []
const fills = []
const fakeCtx = {
  effect(fn, label) { const dispose = fn(); if (typeof dispose === 'function') fills.push(dispose) },
  locale: { register(ns, lang, dict) { return () => {} } },
  slots: {
    inject(name, cb) { fills.push(cb()); return () => {} },
    register(options, component) { entries.push({ options, component }); return () => {} },
  },
  get() { return undefined },
}
plugin.apply(fakeCtx)
const entry = entries[0]
if (!entry || entry.options.name !== 'sidebar.workspaces' || entry.options.priority !== -100) {
  throw new Error('unexpected slot registration: ' + JSON.stringify(entry && entry.options))
}
if (!styleNodes.length) throw new Error('style was not injected')

const EMPTY_WORKSPACES = { items: [], archivedSessionIds: [], pinnedSessionIds: [], phase: 'ready', state: 'ready' }
const sessions = {
  byId: {
    s1: { id: 's1', title: 'Session One', origin: 'main', blank: false, createdAt: '2026-12-14T10:00:00Z', updatedAt: '2026-12-14T10:00:00Z' },
    s2: { id: 's2', title: 'Session Two', origin: 'main', blank: false, createdAt: '2026-12-14T11:00:00Z', updatedAt: '2026-12-14T11:00:00Z' },
  },
  ids: ['s1', 's2'],
}

function render(workspaces, wide, label) {
  const props = {
    wide: wide !== false,
    expandSidebar() {},
    useWorkspaces: selector => selector(workspaces),
    useSessions: selector => selector(sessions),
    t: key => key,
  }
  const element = React.createElement(entry.component, props)
  return ReactDOMServer.renderToString(element)
}

let checks = 0
function expect(condition, label) {
  checks++
  if (!condition) throw new Error('FAIL: ' + label)
}

// Empty state
store.clear()
let html = render(EMPTY_WORKSPACES, true, 'empty')
expect(html.includes('wt-root'), 'root class rendered')
expect(html.includes('title'), 'header title rendered')
expect(html.includes('addCategory') && html.includes('addWorkspace') && html.includes('transfer'), 'header actions rendered')
expect(html.includes('emptyTitle'), 'empty state rendered')
html = render(EMPTY_WORKSPACES, false, 'rail')
expect(html.includes('wt-rail'), 'rail mode rendered')
expect(!html.includes('wt-search-input'), 'rail has no search')

// Populated state with nested categories, tags, colors
store.set('dsh.workspace-tree.v1', JSON.stringify({
  version: 1,
  categories: [
    { id: 'c1', name: 'Projects', parentId: null, color: '#3b82f6', collapsed: false, order: 0 },
    { id: 'c2', name: 'Frontend', parentId: 'c1', color: '#8b5cf6', collapsed: false, order: 0 },
  ],
  tags: { frontend: { color: '#22c55e' }, urgent: { color: '#ef4444' } },
  workspaces: {
    w1: { categoryId: 'c2', tags: ['frontend', 'urgent'], color: '#f97316', note: 'main app', collapsed: false, showAll: false },
    w2: { categoryId: null, tags: ['urgent'], color: null, note: '', collapsed: false, showAll: false },
  },
  prefs: { uncategorizedCollapsed: false },
}))
const workspaces = {
  items: [
    { workspaceId: 'w1', title: 'Alpha', path: 'D:\\work\\alpha', sessionIds: ['s1'] },
    { workspaceId: 'w2', title: 'Beta', path: 'D:\\work\\beta', sessionIds: ['s2'] },
    { workspaceId: 'w3', title: 'Gamma', path: 'D:\\work\\gamma', sessionIds: [] },
  ],
  archivedSessionIds: [], pinnedSessionIds: [], phase: 'ready', state: 'ready',
}
html = render(workspaces, true, 'populated')
expect(html.includes('Projects'), 'top category rendered')
expect(html.includes('Frontend'), 'child category rendered')
expect(html.includes('Alpha') && html.includes('Beta') && html.includes('Gamma'), 'workspaces rendered')
expect(html.includes('uncategorized'), 'uncategorized section rendered')
expect(html.includes('wt-category'), 'category row rendered')
expect(html.includes('wt-workspace'), 'workspace row rendered')
expect(html.includes('frontend') && html.includes('urgent'), 'tag chips rendered')
expect((html.match(/Frontend/g) || []).length >= 1, 'nested category present')
console.log('SSR smoke test OK: ' + checks + ' checks; populated HTML length=' + html.length)

// Cleanup styles
for (const dispose of fills) { try { if (typeof dispose === 'function') dispose() } catch (e) { console.error('cleanup', e) } }
