// Build deterministic README screenshots from mock data.
// Usage: node scripts/make-screenshots.cjs
// Requires Chrome or Edge (or set CHROME_PATH) to rasterize the generated HTML.
const fs = require('fs')
const os = require('os')
const path = require('path')
const vm = require('vm')
const { spawnSync } = require('child_process')
const { pathToFileURL } = require('url')
const { JSDOM } = require('jsdom')

const ROOT = path.resolve(__dirname, '..')
const OUT_DIR = path.join(ROOT, 'assets', 'screenshots')
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'treeworks-screenshots-'))
const STORAGE_KEY = 'dsh.workspace-tree.v1'

/* --------------------------------------------------------------- mock data */

function createMock() {
  const now = Date.now()
  const workspacesSnapshot = {
    items: [
      { workspaceId: 'w_treeworks', title: 'TreeWorks', path: 'D:\\projects\\treeworks', sessionIds: ['s_readme', 's_run', 's_menu', 's_drag', 's_arch'], defaultEnvironmentId: 'env_treeworks' },
      { workspaceId: 'w_docs', title: '文档站', path: 'D:\\projects\\docs-site', sessionIds: [], defaultEnvironmentId: 'env_docs' },
      { workspaceId: 'w_console', title: 'Web Console', path: 'D:\\projects\\web-console', sessionIds: ['s_color', 's_console'], defaultEnvironmentId: 'env_console' },
      { workspaceId: 'w_api', title: 'API 服务', path: 'D:\\projects\\api-service', sessionIds: ['s_api'], defaultEnvironmentId: 'env_api' },
      { workspaceId: 'w_blog', title: '个人博客', path: 'D:\\projects\\blog', sessionIds: ['s_blog'], defaultEnvironmentId: 'env_blog' },
      { workspaceId: 'w_sandbox', title: '临时笔记', path: 'D:\\notes\\sandbox', sessionIds: ['s_note'], defaultEnvironmentId: 'env_sandbox' },
    ],
    archivedSessionIds: ['s_arch'],
    pinnedSessionIds: [],
    phase: 'ready',
    state: 'ready',
  }
  const environmentsSnapshot = [
    { environmentId: 'env_treeworks', resources: [{ kind: 'dir', path: 'D:\\projects\\treeworks' }] },
    { environmentId: 'env_docs', resources: [{ kind: 'dir', path: 'D:\\projects\\docs-site' }] },
    { environmentId: 'env_console', resources: [{ kind: 'dir', path: 'D:\\projects\\web-console' }] },
    { environmentId: 'env_api', resources: [{ kind: 'dir', path: 'D:\\projects\\api-service' }] },
    { environmentId: 'env_blog', resources: [{ kind: 'dir', path: 'D:\\projects\\blog' }] },
    { environmentId: 'env_sandbox', resources: [{ kind: 'dir', path: 'D:\\notes\\sandbox' }] },
  ]
  const sessionsSnapshot = {
    ids: ['s_readme', 's_run', 's_menu', 's_drag', 's_arch', 's_color', 's_console', 's_api', 's_blog', 's_note'],
    byId: {
      s_readme: { id: 's_readme', title: '整理插件 README 与截图', origin: 'main', blank: false, retainedBy: { mainView: 1 }, updatedAt: now - 2 * 60000 },
      s_run: { id: 's_run', title: '扫描界面截图并更新文档', origin: 'main', blank: false, updatedAt: now - 7 * 60000, running: true },
      s_menu: { id: 's_menu', title: '接入原生右键菜单', origin: 'main', blank: false, updatedAt: now - 3 * 3600000 },
      s_drag: { id: 's_drag', title: '分类拖拽排序交互', origin: 'main', blank: false, updatedAt: now - 26 * 3600000 },
      s_arch: { id: 's_arch', title: '旧版配色实验', origin: 'main', blank: false, updatedAt: now - 5 * 86400000 },
      s_color: { id: 's_color', title: '分类颜色样式草稿', origin: 'main', blank: false, updatedAt: now - 2 * 86400000 },
      s_console: { id: 's_console', title: '侧边栏布局评测', origin: 'main', blank: false, updatedAt: now - 4 * 3600000 },
      s_api: { id: 's_api', title: '接口鉴权重构', origin: 'main', blank: false, updatedAt: now - 7 * 3600000 },
      s_blog: { id: 's_blog', title: '年终总结草稿', origin: 'main', blank: false, updatedAt: now - 3 * 86400000 },
      s_note: { id: 's_note', title: '临时记录', origin: 'main', blank: false, updatedAt: now - 2 * 86400000 },
    },
  }
  return {
    workspacesSnapshot,
    environmentsSnapshot,
    sessionsSnapshot,
    nextPickedPath: null,
    state: {
      version: 1,
      categories: [
        { id: 'c_product', name: '产品与设计', parentId: null, color: '#3b82f6', collapsed: false, order: 0 },
        { id: 'c_docs', name: '文档与官网', parentId: 'c_product', color: '#06b6d4', collapsed: true, order: 0 },
        { id: 'c_dev', name: '开发项目', parentId: null, color: '#8b5cf6', collapsed: false, order: 1 },
        { id: 'c_personal', name: '个人', parentId: null, color: '#f97316', collapsed: false, order: 2 },
      ],
      workspaces: {
        w_treeworks: { categoryId: 'c_product', note: 'DSH 侧边栏插件', collapsed: false, showAll: false, order: 0 },
        w_docs: { categoryId: 'c_docs', note: '使用文档与演示', collapsed: true, showAll: false, order: 0 },
        w_console: { categoryId: 'c_dev', note: '设计系统与前端', collapsed: true, showAll: false, order: 0 },
        w_api: { categoryId: 'c_dev', note: '接口与鉴权服务', collapsed: true, showAll: false, order: 1 },
        w_blog: { categoryId: 'c_personal', note: '随笔与记录', collapsed: true, showAll: false, order: 0 },
        w_sandbox: { categoryId: null, note: '临时想法', collapsed: true, showAll: false, order: null },
      },
      prefs: { uncategorizedCollapsed: false, archivedFilter: 'default', categoryColorStyle: 'dot' },
    },
  }
}

/* ------------------------------------------------------------- jsdom setup */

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
dom.window.URL.createObjectURL = () => 'blob:test'
dom.window.URL.revokeObjectURL = () => {}

const React = require('react')
const ReactDOM = require('react-dom')
const { act } = React
const { createRoot } = require('react-dom/client')

let definition = null
dom.window.__ModuleLoader__ = { load(def) { definition = def } }
const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
vm.runInThisContext(code, { filename: 'client.js' })
const plugin = definition.factory(name => {
  if (name === 'react') return React
  if (name === 'react-dom') return ReactDOM
  throw new Error('unexpected require: ' + name)
})

const dictionaries = {}
const localeServices = []
let registered = null
let activeMock = null
const fakeCtx = {
  effect(fn) { return fn() },
  locale: {
    register(namespace, language, dictionary) {
      dictionaries[language] = dictionary
      localeServices.push({ namespace, language })
      return () => {}
    },
  },
  slots: {
    inject(name, callback) { return callback() },
    register(options, component) { registered = { options, component }; return () => {} },
  },
  get(name) {
    if (name === 'uiWorkspace') {
      return {
        openSession() {},
        startSession() {},
        realignBlank() {},
        async pickDirectory() { return activeMock ? activeMock.nextPickedPath : null },
      }
    }
    if (name === 'workspaces') {
      return {
        environments: {
          getSnapshot() { return activeMock ? activeMock.environmentsSnapshot : [] },
          subscribe() { return () => {} },
        },
        async updateEnvironment(environmentId, resources) {
          const environment = activeMock.environmentsSnapshot.find(item => item.environmentId === environmentId)
          const nextResources = resources.map(resource => ({ ...resource }))
          if (environment) environment.resources = nextResources
          const workspace = activeMock.workspacesSnapshot.items.find(item => item.defaultEnvironmentId === environmentId)
          if (workspace && nextResources[0] && nextResources[0].kind === 'dir') workspace.path = nextResources[0].path
          return environment || { environmentId, resources: nextResources }
        },
        async create({ path: workspacePath }) {
          const workspaceId = 'w_mock_' + Math.random().toString(36).slice(2, 8)
          const environmentId = 'e_' + workspaceId
          const workspace = {
            workspaceId,
            title: workspacePath.split(/[\\/]/).filter(Boolean).pop() || 'Untitled',
            path: workspacePath,
            sessionIds: [],
            defaultEnvironmentId: environmentId,
          }
          activeMock.workspacesSnapshot.items.push(workspace)
          activeMock.environmentsSnapshot.push({ environmentId, resources: [{ kind: 'dir', path: workspacePath }] })
          return workspace
        },
      }
    }
    return undefined
  },
}
plugin.apply(fakeCtx)
if (!registered) throw new Error('plugin did not register its slot')

const t = key => {
  const dictionary = dictionaries.zh || {}
  return typeof dictionary[key] === 'string' ? dictionary[key] : key
}

function propsFor(mock) {
  return {
    wide: true,
    expandSidebar() {},
    useWorkspaces: selector => selector(mock.workspacesSnapshot),
    useSessions: selector => selector(mock.sessionsSnapshot),
    useContextMenu: () => ({
      getTriggerProps(target) {
        if (!target) return {}
        return { 'data-menu-target': target.kind + ':' + (target.value.sessionId || target.value.workspaceId) }
      },
    }),
    t,
  }
}

const pluginCss = document.querySelector('style[data-workspace-tree]').textContent
const container = document.getElementById('root')
let root = null

const flush = async () => {
  for (let index = 0; index < 4; index++) {
    await act(async () => { await Promise.resolve() })
  }
}

async function render(mock) {
  activeMock = mock
  for (const child of Array.from(document.body.children)) {
    if (child !== container) child.remove()
  }
  dom.window.localStorage.clear()
  dom.window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mock.state))
  container.innerHTML = ''
  root = createRoot(container)
  await act(async () => {
    root.render(React.createElement(registered.component, propsFor(mock)))
  })
  await flush()
}

async function unmount() {
  if (!root) return
  const current = root
  root = null
  await act(async () => { current.unmount() })
  await flush()
}

async function click(selector, label) {
  const node = typeof selector === 'string' ? document.querySelector(selector) : selector
  if (!node) throw new Error('missing clickable: ' + (label || selector))
  await act(async () => {
    node.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true }))
  })
  await flush()
}

async function setValue(node, value, tagName) {
  if (!node) throw new Error('missing form value node')
  const tag = tagName || (node.tagName === 'TEXTAREA' ? 'HTMLTextAreaElement' : node.tagName === 'SELECT' ? 'HTMLSelectElement' : 'HTMLInputElement')
  const descriptor = Object.getOwnPropertyDescriptor(dom.window[tag].prototype, 'value')
  await act(async () => {
    descriptor.set.call(node, value)
    node.dispatchEvent(new dom.window.Event(tag === 'HTMLSelectElement' ? 'change' : 'input', { bubbles: true }))
  })
  await flush()
}

/* ------------------------------------------------------------- page shell */

function shellVariables(theme) {
  if (theme === 'light') {
    return `
      color-scheme: light;
      --dsw-alias-label-primary: #1e2433;
      --dsw-alias-label-secondary: #4f586c;
      --dsw-alias-label-tertiary: #8a93a6;
      --dsw-alias-interactive-bg-hover: rgba(30,41,59,.07);
      --dsw-alias-interactive-bg-active: rgba(30,41,59,.11);
      --dsw-alias-border-l1: rgba(30,41,59,.12);
      --dsw-alias-state-business-primary: #4d6bfe;
      --dsw-alias-bg-layer-1: #ffffff;
      --dsw-alias-bg-layer-2: rgba(30,41,59,.05);
      --dsw-alias-state-error-primary: #dc2626;
      --dsw-radius-sm: 6px;
      --shell-page: radial-gradient(1200px 600px at 15% 0%, #e8efff 0%, #f4f6fb 55%, #eef1f7 100%);
      --shell-app: #ffffff;
      --shell-sidebar: #f8f9fc;
      --shell-main: #ffffff;
      --shell-line: rgba(30,41,59,.10);
      --shell-fg: #1e2433;
      --shell-muted: #657086;
      --shell-chip: rgba(30,41,59,.06);
      --shell-bubble-user: #eef2ff;
      --shell-bubble-ai: #f6f7fb;
      --shell-shadow: 0 30px 70px rgba(50,65,100,.20);
      --shell-badge-bg: rgba(255,255,255,.78);
    `
  }
  return `
    color-scheme: dark;
    --dsw-alias-label-primary: #f1f3f8;
    --dsw-alias-label-secondary: #a8adbd;
    --dsw-alias-label-tertiary: #7b8194;
    --dsw-alias-interactive-bg-hover: rgba(148,163,184,.13);
    --dsw-alias-interactive-bg-active: rgba(148,163,184,.20);
    --dsw-alias-border-l1: rgba(148,163,184,.18);
    --dsw-alias-state-business-primary: #5b7cff;
    --dsw-alias-bg-layer-1: #1f2028;
    --dsw-alias-bg-layer-2: rgba(148,163,184,.10);
    --dsw-alias-state-error-primary: #f87171;
    --dsw-radius-sm: 6px;
    --shell-page: radial-gradient(1200px 600px at 15% 0%, #1c2340 0%, #0b1020 55%, #070a13 100%);
    --shell-app: #17181f;
    --shell-sidebar: #1b1c24;
    --shell-main: #14151b;
    --shell-line: rgba(148,163,184,.14);
    --shell-fg: #eef0f7;
    --shell-muted: #8b91a7;
    --shell-chip: rgba(148,163,184,.10);
    --shell-bubble-user: #2a2f45;
    --shell-bubble-ai: #1d1f29;
    --shell-shadow: 0 30px 80px rgba(0,0,0,.55);
    --shell-badge-bg: rgba(12,16,28,.75);
  `
}

const SHOWCASE_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body { font-family: "Segoe UI", "Microsoft YaHei UI", "PingFang SC", "Noto Sans SC", sans-serif; -webkit-font-smoothing: antialiased; }
  .stage { position: relative; width: 100vw; height: 100vh; padding: 30px 46px 46px; display: flex; align-items: center; justify-content: center; background: var(--shell-page); }
  .app { width: 100%; max-width: 1180px; height: 100%; max-height: 704px; display: flex; border-radius: 18px; overflow: hidden; background: var(--shell-app); border: 1px solid var(--shell-line); box-shadow: var(--shell-shadow); }
  .sidebar { width: 322px; flex: none; display: flex; flex-direction: column; min-height: 0; background: var(--shell-sidebar); border-right: 1px solid var(--shell-line); }
  #root { flex: 1; min-height: 0; display: flex; }
  .sidebar-footer { height: 46px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 12px; border-top: 1px solid var(--shell-line); color: var(--shell-muted); font-size: 12.5px; }
  .avatar { width: 24px; height: 24px; border-radius: 50%; background: linear-gradient(135deg, #5b7cff, #8b5cf6); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; }
  .footer-name { color: var(--shell-fg); font-weight: 600; }
  .footer-spacer { flex: 1; }
  .footer-gear { font-size: 15px; opacity: .8; }
  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; background: var(--shell-main); color: var(--shell-fg); }
  .main-head { flex: none; height: 52px; display: flex; align-items: center; justify-content: space-between; padding: 0 22px; border-bottom: 1px solid var(--shell-line); }
  .breadcrumb { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 13px; }
  .brand-dot { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(135deg, #5b7cff, #8b5cf6); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 700; flex: none; }
  .slash { color: var(--shell-muted); opacity: .55; }
  .crumb-muted { color: var(--shell-muted); max-width: 430px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .main-tools { display: flex; gap: 8px; flex: none; }
  .tool { width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--shell-line); display: flex; align-items: center; justify-content: center; color: var(--shell-muted); font-size: 13px; }
  .main-body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 26px 46px 22px; gap: 18px; }
  .conv { width: 100%; max-width: 690px; margin: 0 auto; flex: 1; display: flex; flex-direction: column; gap: 16px; }
  .conv-title { font-size: 25px; font-weight: 700; letter-spacing: -.02em; line-height: 1.25; }
  .conv-meta { font-size: 12.5px; color: var(--shell-muted); margin-top: -8px; }
  .msg-user { align-self: flex-end; max-width: 78%; padding: 11px 14px; border-radius: 14px 14px 4px 14px; background: var(--shell-bubble-user); color: var(--shell-fg); font-size: 14px; line-height: 1.55; }
  .msg-ai { padding: 16px 18px; border-radius: 14px; border: 1px solid var(--shell-line); background: var(--shell-bubble-ai); font-size: 14px; }
  .ai-head { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--shell-muted); margin-bottom: 8px; }
  .ai-badge { width: 20px; height: 20px; border-radius: 6px; background: #4d6bfe; color: #fff; font-size: 9px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .msg-ai p { margin: 0 0 12px; line-height: 1.6; }
  .feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .feature-card { padding: 10px 11px; border-radius: 10px; border: 1px solid var(--shell-line); background: var(--shell-chip); }
  .feature-card strong { display: block; font-size: 12.5px; margin-bottom: 2px; }
  .feature-card span { font-size: 11.5px; color: var(--shell-muted); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
  .chip { padding: 4px 9px; border-radius: 999px; background: var(--shell-chip); color: var(--shell-muted); font-size: 11.5px; border: 1px solid var(--shell-line); }
  .composer { width: 100%; max-width: 690px; margin: 0 auto; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 11px 13px 11px 15px; border-radius: 13px; border: 1px solid var(--shell-line); background: var(--shell-chip); color: var(--shell-muted); font-size: 13px; }
  .send { width: 26px; height: 26px; border-radius: 8px; background: #4d6bfe; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; }
  .mock-note { position: absolute; left: 52px; bottom: 15px; padding: 4px 9px; border-radius: 999px; background: var(--shell-badge-bg); border: 1px solid var(--shell-line); color: var(--shell-muted); font-size: 11px; letter-spacing: .02em; }
  .demo-hover-category .wt-cat[data-category-id="c_product"] > .wt-row { background: var(--wt-hover); }
  .demo-hover-category .wt-cat[data-category-id="c_product"] > .wt-row .wt-row-actions { opacity: 1; pointer-events: auto; }
  .demo-hover-workspace .wt-workspace[data-menu-target="workspace:w_treeworks"] { background: var(--wt-hover); }
  .demo-hover-workspace .wt-workspace[data-menu-target="workspace:w_treeworks"] .wt-row-actions { opacity: 1; pointer-events: auto; }
`

function mainPaneHtml(title) {
  return `
    <main class="main">
      <div class="main-head">
        <div class="breadcrumb">
          <span class="brand-dot">T</span>
          <span>TreeWorks</span>
          <span class="slash">/</span>
          <span class="crumb-muted">${title}</span>
        </div>
        <div class="main-tools"><span class="tool">≡</span><span class="tool">⌕</span><span class="tool">⋯</span></div>
      </div>
      <div class="main-body">
        <div class="conv">
          <div class="conv-title">${title}</div>
          <div class="conv-meta">Mock 工作区 · TreeWorks</div>
          <div class="msg-user">帮我按层级整理侧边栏里的工作区，再把 README 的预览截图补齐。</div>
          <div class="msg-ai">
            <div class="ai-head"><span class="ai-badge">DS</span><span>DeepSeek</span></div>
            <p>已整理为「产品与设计 / 开发项目 / 个人」三层结构，并生成了界面预览。分类、工作区和会话都可以按需展开。</p>
            <div class="feature-grid">
              <div class="feature-card"><strong>分类树</strong><span>任意层级与颜色标记</span></div>
              <div class="feature-card"><strong>拖拽排序</strong><span>跨分类移动工作区</span></div>
              <div class="feature-card"><strong>归档筛选</strong><span>查看和管理历史会话</span></div>
            </div>
            <div class="chips"><span class="chip">原生右键菜单</span><span class="chip">工作区配置</span><span class="chip">JSON 导入导出</span></div>
          </div>
        </div>
        <div class="composer"><span>给 DeepSeek 发送消息…</span><span class="send">↑</span></div>
      </div>
    </main>
  `
}

function buildHtml({ theme, shellClass, content, mainTitle }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root { ${shellVariables(theme)} }
  ${SHOWCASE_CSS}
</style>
<style data-workspace-tree-shot>${pluginCss}</style>
</head>
<body class="theme-${theme} ${shellClass || ''}">
  <div class="stage">
    <div class="app">
      <aside class="sidebar">
        <div id="root">${content}</div>
        <div class="sidebar-footer">
          <span class="avatar">Y</span>
          <span class="footer-name">yeqing17</span>
          <span class="footer-spacer"></span>
          <span class="footer-gear">⚙</span>
        </div>
      </aside>
      ${mainPaneHtml(mainTitle)}
    </div>
    <div class="mock-note">Mock data preview · TreeWorks</div>
  </div>
</body>
</html>`
}

function freezeSelects() {
  for (const select of document.querySelectorAll('select')) {
    const value = select.value
    for (const option of Array.from(select.options)) {
      if (option.value === value) option.setAttribute('selected', '')
      else option.removeAttribute('selected')
    }
  }
}

/* --------------------------------------------------------------- screenshots */

const SCENES = [
  {
    file: 'workspace-tree-dark.png',
    theme: 'dark',
    shellClass: 'demo-hover-category',
    mainTitle: '整理插件 README 与截图',
    async prepare(mock) {
      await render(mock)
    },
  },
  {
    file: 'workspace-tree-light-fill.png',
    theme: 'light',
    shellClass: 'demo-hover-workspace',
    mainTitle: '整理插件 README 与截图',
    async prepare(mock) {
      mock.state.prefs.categoryColorStyle = 'fill'
      mock.state.prefs.archivedFilter = 'default'
      await render(mock)
    },
  },
  {
    file: 'workspace-settings.png',
    theme: 'light',
    mainTitle: '整理插件 README 与截图',
    async prepare(mock) {
      mock.state.prefs.categoryColorStyle = 'fill'
      await render(mock)
      await click('.wt-actions [aria-label="设置"]', 'settings button')
    },
  },
  {
    file: 'workspace-config.png',
    theme: 'dark',
    mainTitle: '整理插件 README 与截图',
    async prepare(mock) {
      await render(mock)
      mock.nextPickedPath = 'D:\\projects\\studio-site'
      await click('.wt-actions [aria-label="添加工作区"]', 'add workspace button')
      const modal = document.querySelector('.wt-modal')
      if (!modal) throw new Error('workspace config modal did not open')
      mock.nextPickedPath = 'D:\\projects\\studio-site-docs'
      await click('.wt-modal .wt-add-folder', 'add folder button')
      await setValue(modal.querySelector('select.wt-select'), 'c_dev', 'HTMLSelectElement')
      await setValue(modal.querySelector('input.wt-input'), '新的官网项目')
    },
  },
  {
    file: 'archive-filter.png',
    theme: 'dark',
    mainTitle: '整理插件 README 与截图',
    async prepare(mock) {
      mock.state.prefs.archivedFilter = 'show'
      await render(mock)
      await click('.wt-archive-filter-btn', 'archive filter button')
    },
  },
]

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean)
  return candidates.find(candidate => fs.existsSync(candidate)) || null
}

function screenshot(browser, htmlPath, outputPath) {
  const result = spawnSync(browser, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--force-device-scale-factor=1.5',
    '--window-size=1240,780',
    '--virtual-time-budget=1500',
    '--user-data-dir=' + path.join(TMP_DIR, 'chrome-profile-' + path.basename(outputPath, '.png')),
    '--screenshot=' + outputPath,
    pathToFileURL(htmlPath).href,
  ], { stdio: 'inherit', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error('browser exited with code ' + result.status)
  const stat = fs.statSync(outputPath)
  return stat.size
}

;(async () => {
  const browser = findBrowser()
  if (!browser) {
    throw new Error('Chrome/Edge not found. Set CHROME_PATH to a Chromium-based browser executable.')
  }
  fs.mkdirSync(OUT_DIR, { recursive: true })
  for (const scene of SCENES) {
    const mock = createMock()
    try {
      await scene.prepare(mock)
      freezeSelects()
      const portals = Array.from(document.body.children)
        .filter(child => child !== container)
        .map(child => child.outerHTML)
        .join('')
      const html = buildHtml({
        theme: scene.theme,
        shellClass: scene.shellClass,
        content: container.innerHTML + portals,
        mainTitle: scene.mainTitle,
      })
      await unmount()
      const htmlPath = path.join(TMP_DIR, scene.file.replace(/\.png$/, '.html'))
      fs.writeFileSync(htmlPath, html)
      const outputPath = path.join(OUT_DIR, scene.file)
      const bytes = screenshot(browser, htmlPath, outputPath)
      console.log(`[screenshot] ${scene.file} (${Math.round(bytes / 1024)} kB)`)
    } finally {
      await unmount()
    }
  }
})().catch(error => {
  console.error(error && error.stack || error)
  process.exitCode = 1
}).finally(() => {
  try { fs.rmSync(TMP_DIR, { recursive: true, force: true }) } catch (error) { /* ignore */ }
})
