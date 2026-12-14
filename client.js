window.__ModuleLoader__.load({
  id: '@local/workspace-tree',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const { useState, useEffect, useMemo, useCallback, useRef, useContext } = React
    const { Fragment } = React

    const NS = 'workspace-tree'
    const STORAGE_KEY = 'dsh.workspace-tree.v1'
    const SESSION_LIMIT = 5
    const UNCATEGORIZED = '__uncategorized__'
    const PALETTE = [
      '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f97316',
      '#eab308', '#22c55e', '#14b8a6', '#06b6d4', '#64748b',
    ]

    const ZH = {
      title: '工作区', addCategory: '新建分类', addWorkspace: '添加工作区', transfer: '导入 / 导出',
      settings: '设置', searchPlaceholder: '搜索工作区、路径、备注或 #标签', clearSearch: '清除搜索',
      uncategorized: '未分类', emptyTitle: '还没有工作区', emptyHint: '添加一个本机目录作为工作区，或用虚拟分类整理已有工作区。',
      addFirstCategory: '新建分类', addFirstWorkspace: '添加工作区', importConfig: '导入配置',
      newCategory: '新建分类', editCategory: '编辑分类', name: '名称', color: '颜色', parent: '父分类',
      rootOption: '顶层', auto: '自动', save: '保存', cancel: '取消', delete: '删除', deleteConfirm: '确认删除？',
      addSubcategory: '添加子分类', edit: '编辑', newWorkspace: '工作区配置', editWorkspace: '配置工作区',
      category: '所属分类', tags: '标签', tagsHint: '点击已存在的标签切换归属，或在下方输入新标签。', addTagPlaceholder: '输入新标签名称',
      addTag: '添加', note: '备注', notePlaceholder: '可选，用于搜索提示', settingsTitle: '工作区树设置',
      tagManager: '标签管理', tagManagerHint: '标签颜色会显示在工作区的标签胶囊上；删除标签会同时从所有工作区移除。',
      noTags: '还没有标签。', newTagPlaceholder: '新标签名称', tagColor: '标签颜色', deleteTag: '删除标签', renameTag: '重命名标签',
      resetAll: '重置全部配置', resetAllConfirm: '确认重置？', resetAllHint: '会清空分类、标签和工作区配置，不会删除真实工作区。',
      close: '关闭', dataHint: '数据保存在本机浏览器 localStorage，不会写入工作区本身。建议定期导出备份。',
      exportTitle: '导出 / 导入配置', exportTab: '导出', importTab: '导入',
      exportHint: '导出内容包含分类、标签、每个工作区的颜色与备注，以及工作区路径映射。',
      copy: '复制', copied: '已复制到剪贴板', download: '下载 JSON', copyFailed: '复制失败，请手动选择文本复制',
      importHint: '粘贴 JSON 或选择导出的文件。导入时优先按工作区 ID 匹配；跨配置时按导出的路径匹配。',
      merge: '合并', mergeHint: '保留现有配置，导入内容覆盖同名项并追加新项。', replace: '替换', replaceHint: '用导入内容完全替换当前配置。',
      importBtn: '导入', chooseFile: '选择 JSON 文件', importDone: '导入完成', exportDone: '已开始下载导出文件',
      invalidJSON: 'JSON 解析失败', notFoundWorkspace: '未匹配到本机工作区', moreSessions: '更多会话',
      noResults: '没有匹配的工作区', noResultsHint: '试试更短的关键词，或按 #标签 搜索。',
      dropToAssign: '松开以移动到「{name}」', dropHint: '把工作区拖到这里进行分类', emptyDropHint: '空的分类',
      openLatest: '打开最近会话', newSession: '新建会话', untitledWorkspace: '未命名工作区', untitledSession: '未命名会话',
      newSessionTitle: '新会话', running: '运行中', expandSidebar: '展开侧边栏', pickerUnavailable: '目录选择服务不可用',
      workspaceServiceUnavailable: '工作区服务不可用', workspaceAdded: '已添加工作区', categorySaved: '分类已保存',
      categoryDeleted: '分类已删除，内部工作区已上移', workspaceSaved: '工作区配置已保存', workspaceMoved: '已移动',
      tagAdded: '标签已添加', tagExists: '标签已存在', tagDeleted: '标签已删除', resetDone: '配置已重置',
      nameRequired: '请输入名称', tagNameRequired: '请输入标签名称', tagNameExists: '已有同名标签',
      openFailed: '打开会话失败', importParseFailed: '导入文件格式无效',
    }
    const EN = {
      title: 'Workspaces', addCategory: 'New category', addWorkspace: 'Add workspace', transfer: 'Import / Export',
      settings: 'Settings', searchPlaceholder: 'Search workspaces, paths, notes or #tags', clearSearch: 'Clear search',
      uncategorized: 'Uncategorized', emptyTitle: 'No workspaces yet', emptyHint: 'Add a local folder as a workspace, or organize existing workspaces with virtual categories.',
      addFirstCategory: 'New category', addFirstWorkspace: 'Add workspace', importConfig: 'Import config',
      newCategory: 'New category', editCategory: 'Edit category', name: 'Name', color: 'Color', parent: 'Parent category',
      rootOption: 'Top level', auto: 'Auto', save: 'Save', cancel: 'Cancel', delete: 'Delete', deleteConfirm: 'Confirm delete?',
      addSubcategory: 'Add subcategory', edit: 'Edit', newWorkspace: 'Workspace settings', editWorkspace: 'Configure workspace',
      category: 'Category', tags: 'Tags', tagsHint: 'Click an existing tag to toggle it, or add a new tag below.', addTagPlaceholder: 'New tag name',
      addTag: 'Add', note: 'Note', notePlaceholder: 'Optional, used for search', settingsTitle: 'Workspace Tree settings',
      tagManager: 'Tags', tagManagerHint: 'Tag colors appear on workspace tag chips; deleting a tag removes it from every workspace.',
      noTags: 'No tags yet.', newTagPlaceholder: 'New tag name', tagColor: 'Tag color', deleteTag: 'Delete tag', renameTag: 'Rename tag',
      resetAll: 'Reset all settings', resetAllConfirm: 'Confirm reset?', resetAllHint: 'Clears categories, tags and workspace settings without deleting real workspaces.',
      close: 'Close', dataHint: 'Data is stored in this browser localStorage, not in the workspaces themselves. Export regularly to back up.',
      exportTitle: 'Export / Import', exportTab: 'Export', importTab: 'Import',
      exportHint: 'The export contains categories, tags, each workspace color and note, plus a workspace path map.',
      copy: 'Copy', copied: 'Copied to clipboard', download: 'Download JSON', copyFailed: 'Copy failed; select the text and copy manually',
      importHint: 'Paste JSON or pick an exported file. Import matches workspace IDs first, then falls back to exported paths.',
      merge: 'Merge', mergeHint: 'Keep current settings, override matching entries and append new ones.', replace: 'Replace', replaceHint: 'Completely replace current settings with the import.',
      importBtn: 'Import', chooseFile: 'Choose JSON file', importDone: 'Import complete', exportDone: 'Export download started',
      invalidJSON: 'Invalid JSON', notFoundWorkspace: 'not matched to a local workspace', moreSessions: 'More sessions',
      noResults: 'No matching workspaces', noResultsHint: 'Try a shorter keyword or search by #tag.',
      dropToAssign: 'Drop to move to "{name}"', dropHint: 'Drag a workspace here to categorize it', emptyDropHint: 'Empty category',
      openLatest: 'Open latest session', newSession: 'New session', untitledWorkspace: 'Untitled workspace', untitledSession: 'Untitled session',
      newSessionTitle: 'New session', running: 'Running', expandSidebar: 'Expand sidebar', pickerUnavailable: 'Directory picker unavailable',
      workspaceServiceUnavailable: 'Workspace service unavailable', workspaceAdded: 'Workspace added', categorySaved: 'Category saved',
      categoryDeleted: 'Category deleted; its workspaces moved up', workspaceSaved: 'Workspace settings saved', workspaceMoved: 'Moved',
      tagAdded: 'Tag added', tagExists: 'Tag already exists', tagDeleted: 'Tag deleted', resetDone: 'Settings reset',
      nameRequired: 'Please enter a name', tagNameRequired: 'Please enter a tag name', tagNameExists: 'A tag with this name already exists',
      openFailed: 'Failed to open session', importParseFailed: 'Invalid import file',
    }

    /* ------------------------------------------------------------ utilities */

    function uid(prefix) {
      return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9)
    }

    function isPlainObject(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value)
    }

    function normalizeColor(value) {
      if (typeof value !== 'string') return null
      let s = value.trim()
      if (/^#[0-9a-f]{3}$/i.test(s)) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]
      return /^#[0-9a-f]{6}$/i.test(s) ? s.toLowerCase() : null
    }

    function withAlpha(hex, alpha) {
      const color = normalizeColor(hex)
      if (!color) return 'transparent'
      const n = parseInt(color.slice(1), 16)
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')'
    }

    function baseName(path) {
      const value = String(path || '').replace(/[\\/]+$/, '')
      if (!value) return ''
      const parts = value.split(/[\\/]/)
      return parts[parts.length - 1] || value
    }

    function pathKey(path) {
      return String(path || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
    }

    function hashIndex(name, length) {
      let hash = 0
      for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0
      return Math.abs(hash) % Math.max(1, length)
    }

    function tagColor(tags, name) {
      const entry = tags && tags[name]
      const color = entry && normalizeColor(entry.color)
      return color || PALETTE[hashIndex(String(name), PALETTE.length)]
    }

    function categoryColor(categories, categoryId) {
      if (!categoryId) return null
      const found = (categories || []).find(category => category.id === categoryId)
      return found ? (normalizeColor(found.color) || PALETTE[hashIndex(found.id, PALETTE.length)]) : null
    }

    function workspaceTitle(workspace, fallback) {
      const title = workspace && typeof workspace.title === 'string' ? workspace.title.trim() : ''
      return title || baseName(workspace && workspace.path) || fallback
    }

    function defaultWorkspaceConfig() {
      return { categoryId: null, tags: [], color: null, note: '', collapsed: true, showAll: false }
    }

    function defaultState() {
      return { version: 1, categories: [], tags: {}, workspaces: {}, prefs: { uncategorizedCollapsed: false } }
    }

    function normalizeState(raw, strict) {
      function fail(message) {
        if (strict) throw new Error(message)
        return null
      }
      if (!isPlainObject(raw)) return fail('配置根节点必须是 JSON 对象')
      if (!Array.isArray(raw.categories)) return fail('缺少 categories 数组')
      const out = defaultState()

      const categoryIds = new Set()
      for (let i = 0; i < raw.categories.length; i++) {
        const item = raw.categories[i]
        if (!isPlainObject(item)) return fail('第 ' + (i + 1) + ' 个分类格式无效')
        const id = typeof item.id === 'string' ? item.id.trim() : ''
        if (!id) return fail('分类缺少 id')
        if (categoryIds.has(id)) return fail('分类 id 重复：' + id)
        categoryIds.add(id)
        const name = typeof item.name === 'string' ? item.name.trim() : ''
        if (!name) return fail('分类缺少名称')
        out.categories.push({
          id,
          name,
          parentId: typeof item.parentId === 'string' && item.parentId ? item.parentId : null,
          color: normalizeColor(item.color) || PALETTE[i % PALETTE.length],
          collapsed: item.collapsed === true,
          order: Number.isFinite(item.order) ? item.order : i,
        })
      }

      const byId = new Map(out.categories.map(category => [category.id, category]))
      for (const category of out.categories) {
        if (category.parentId !== null && (category.parentId === category.id || !byId.has(category.parentId))) {
          if (strict) return fail('分类「' + category.name + '」的父分类不存在或无效')
          category.parentId = null
        }
      }
      for (const category of out.categories) {
        const seen = new Set()
        let current = category
        let broken = false
        while (current.parentId) {
          if (seen.has(current.id)) { broken = true; break }
          seen.add(current.id)
          const parent = byId.get(current.parentId)
          if (!parent) { broken = true; break }
          current = parent
        }
        if (broken) {
          if (strict) return fail('分类存在循环引用')
          category.parentId = null
        }
      }

      if (raw.tags !== undefined && raw.tags !== null) {
        if (!isPlainObject(raw.tags)) return fail('tags 必须是对象')
        for (const [rawName, value] of Object.entries(raw.tags)) {
          const name = rawName.trim()
          if (!name) continue
          const color = isPlainObject(value) ? normalizeColor(value.color) : normalizeColor(value)
          out.tags[name] = { color: color || PALETTE[Object.keys(out.tags).length % PALETTE.length] }
        }
      }

      if (raw.workspaces !== undefined && raw.workspaces !== null) {
        if (!isPlainObject(raw.workspaces)) return fail('workspaces 必须是对象')
        for (const [workspaceId, value] of Object.entries(raw.workspaces)) {
          if (!isPlainObject(value)) return fail('工作区配置格式无效：' + workspaceId)
          let categoryId = null
          if (typeof value.categoryId === 'string' && value.categoryId) {
            if (byId.has(value.categoryId)) categoryId = value.categoryId
            else if (strict) return fail('工作区配置引用了不存在的分类：' + value.categoryId)
          }
          const tags = []
          if (Array.isArray(value.tags)) {
            for (const rawTag of value.tags) {
              if (typeof rawTag !== 'string') continue
              const name = rawTag.trim()
              if (!name || tags.includes(name)) continue
              tags.push(name)
              if (!out.tags[name]) out.tags[name] = { color: PALETTE[hashIndex(name, PALETTE.length)] }
            }
          }
          out.workspaces[workspaceId] = {
            categoryId,
            tags,
            color: value.color === null || value.color === undefined || value.color === '' ? null : normalizeColor(value.color),
            note: typeof value.note === 'string' ? value.note : '',
            collapsed: value.collapsed !== false,
            showAll: value.showAll === true,
          }
        }
      }

      if (isPlainObject(raw.prefs)) out.prefs.uncategorizedCollapsed = raw.prefs.uncategorizedCollapsed === true
      return out
    }

    function loadState() {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return defaultState()
        const text = window.localStorage.getItem(STORAGE_KEY)
        if (!text) return defaultState()
        const parsed = JSON.parse(text)
        return normalizeState(parsed, false) || defaultState()
      } catch (error) {
        return defaultState()
      }
    }

    function buildTree(categories) {
      const nodes = new Map()
      for (const category of categories) nodes.set(category.id, { ...category, children: [] })
      const roots = []
      for (const node of nodes.values()) {
        const parent = node.parentId ? nodes.get(node.parentId) : null
        if (parent && parent !== node) parent.children.push(node)
        else roots.push(node)
      }
      const sortNodes = list => {
        list.sort((a, b) => (a.order - b.order) || a.name.localeCompare(b.name))
        for (const node of list) sortNodes(node.children)
      }
      sortNodes(roots)
      return roots
    }

    function subtreeIds(categories, rootId) {
      const result = new Set([rootId])
      let changed = true
      while (changed) {
        changed = false
        for (const category of categories) {
          if (category.parentId && result.has(category.parentId) && !result.has(category.id)) {
            result.add(category.id)
            changed = true
          }
        }
      }
      return result
    }

    function categoryOptions(categories, excludeId) {
      const excluded = excludeId ? subtreeIds(categories, excludeId) : new Set()
      const result = []
      const visit = (nodes, depth) => {
        for (const node of nodes) {
          if (excluded.has(node.id)) continue
          result.push({ id: node.id, name: node.name, depth })
          visit(node.children, depth + 1)
        }
      }
      visit(buildTree(categories), 0)
      return result
    }

    function matchWorkspace(workspace, config, query) {
      const cfg = config || defaultWorkspaceConfig()
      const tags = Array.isArray(cfg.tags) ? cfg.tags : []
      const parts = [workspace.title || '', workspace.path || '', cfg.note || '']
      for (const tag of tags) parts.push(tag, '#' + tag)
      const haystack = parts.join('\n').toLowerCase()
      return query.toLowerCase().split(/\s+/).filter(Boolean).every(token => haystack.includes(token))
    }

    function findCurrentSessionId(sessions) {
      const byId = (sessions && sessions.byId) || {}
      let current = Object.values(byId).find(row => row && row.retainedBy && (row.retainedBy.mainView || 0) > 0)
      const seen = new Set()
      while (current && (current.origin === 'subagent' || current.origin === 'side') && current.parentId && !seen.has(current.id)) {
        seen.add(current.id)
        const parent = byId[current.parentId]
        if (!parent) break
        current = parent
      }
      return current ? current.id : undefined
    }

    function sessionVisible(session, archivedSet, currentId) {
      if (!session) return false
      if (archivedSet && archivedSet.has(session.id)) return false
      if (session.origin === 'subagent' || session.origin === 'side') return false
      if (session.blank === true && session.id !== currentId) return false
      return true
    }

    function buildExportPayload(state, workspaces) {
      const configs = {}
      const paths = {}
      for (const workspace of workspaces) {
        const id = workspace.workspaceId
        configs[id] = state.workspaces[id] || defaultWorkspaceConfig()
        paths[id] = workspace.path
      }
      return {
        app: 'dsh-workspace-tree',
        version: 1,
        exportedAt: new Date().toISOString(),
        categories: state.categories,
        tags: state.tags,
        workspaces: configs,
        workspacePaths: paths,
        prefs: state.prefs,
      }
    }

    function remapImportedState(raw, liveWorkspaces) {
      if (isPlainObject(raw) && raw.data !== undefined && !Array.isArray(raw.categories) && !Array.isArray(raw.data)) {
        // leave validation to normalizeState with a meaningful error
      }
      const normalized = normalizeState(raw, true)
      const liveById = new Map(liveWorkspaces.map(workspace => [workspace.workspaceId, workspace]))
      const byPath = new Map(liveWorkspaces.map(workspace => [pathKey(workspace.path), workspace.workspaceId]))
      const rawPaths = isPlainObject(raw.workspacePaths) ? raw.workspacePaths : null
      const mapped = {}
      let unmatched = 0
      for (const [oldId, config] of Object.entries(normalized.workspaces)) {
        let targetId = liveById.has(oldId) ? oldId : null
        if (!targetId && rawPaths && typeof rawPaths[oldId] === 'string') {
          targetId = byPath.get(pathKey(rawPaths[oldId])) || null
        }
        if (targetId) mapped[targetId] = config
        else if (rawPaths || liveWorkspaces.length > 0) unmatched++
      }
      normalized.workspaces = mapped
      return { state: normalized, unmatched }
    }

    function mergeStates(current, imported) {
      const next = {
        version: 1,
        categories: current.categories.slice(),
        tags: { ...current.tags, ...imported.tags },
        workspaces: { ...current.workspaces, ...imported.workspaces },
        prefs: { ...current.prefs, ...imported.prefs },
      }
      const index = new Map(next.categories.map((category, i) => [category.id, i]))
      for (const category of imported.categories) {
        if (index.has(category.id)) next.categories[index.get(category.id)] = category
        else { index.set(category.id, next.categories.length); next.categories.push(category) }
      }
      return normalizeState(next, true)
    }

    /* ---------------------------------------------------------------- icons */

    const ICONS = {
      chevron: ['M6 3.5L10.5 8 6 12.5'],
      plus: ['M8 3.5v9', 'M3.5 8h9'],
      folder: ['M2.5 4.5h4l1.4 1.7h5.6v6.3h-11z'],
      folderPlus: ['M2.5 4.5h4l1.4 1.7h5.6v6.3h-11z', 'M8 7.5v4', 'M6 9.5h4'],
      search: ['M7 11.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4z', 'M10.2 10.2l3.3 3.3'],
      x: ['M4 4l8 8', 'M12 4l-8 8'],
      sliders: ['M3 5h10', 'M3 8h10', 'M3 11h10', 'M5.5 3.5v3', 'M10 6.5v3', 'M7 9.5v3'],
      transfer: ['M5 3v10', 'M2.5 10.5L5 13l2.5-2.5', 'M11 13V3', 'M8.5 5.5L11 3l2.5 2.5'],
      edit: ['M3 13l3.5-.8 6.8-6.8-2.7-2.7L3.8 9.5z', 'M9.6 3.7l2.7 2.7'],
      play: ['M5 3.5l8 4.5-8 4.5z'],
      tag: ['M2.5 2.5h4.3l6.7 6.7-4.3 4.3-6.7-6.7z', 'M5.2 5.2h.1'],
      trash: ['M3 5h10', 'M6 5V3.5h4V5', 'M4.5 5l.6 8h5.8l.6-8', 'M7 7.5v3.5', 'M9 7.5v3.5'],
      copy: ['M6 6h7v7H6z', 'M3.5 10V3.5h7'],
      download: ['M8 2.5v8', 'M5 8l3 3 3-3', 'M3.5 13h9'],
      upload: ['M8 11V3', 'M5 6l3-3 3 3', 'M3.5 13h9'],
      inbox: ['M2.5 9.5h3l1 2h3l1-2h3v3.5h-11z', 'M2.5 9.5l2-6h7l2 6'],
      refresh: ['M13 8a5 5 0 1 1-1.5-3.6', 'M13 2.5v3h-3'],
      expand: ['M6 3l5 5-5 5'],
      session: ['M3 4.5h10v6H7.5L5 12.5v-2H3z'],
    }

    function Icon({ name, size }) {
      const paths = ICONS[name]
      if (!paths) return null
      const dimension = size || 14
      return h('svg', {
        viewBox: '0 0 16 16', width: dimension, height: dimension, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, paths.map((d, index) => h('path', { key: index, d })))
    }

    function IconBtn({ icon, title, onClick, disabled, className }) {
      return h('button', {
        type: 'button',
        className: 'wt-icon-btn' + (className ? ' ' + className : ''),
        title,
        'aria-label': title,
        disabled: disabled === true,
        onClick(event) {
          event.stopPropagation()
          if (!disabled && onClick) onClick(event)
        },
      }, h(Icon, { name: icon }))
    }

    function Button({ children, onClick, variant, icon, disabled, title, className, type }) {
      return h('button', {
        type: type || 'button',
        className: 'wt-btn' + (variant ? ' wt-btn-' + variant : '') + (className ? ' ' + className : ''),
        onClick: onClick || undefined,
        disabled: disabled === true,
        title: title || undefined,
      }, icon ? h(Icon, { name: icon, size: 13 }) : null, children)
    }

    /* ----------------------------------------------------------- color picker */

    function ColorPalette({ value, onChange, allowAuto, label }) {
      const selected = value || ''
      return h('div', { className: 'wt-color-picker' },
        allowAuto === true ? h('button', {
          type: 'button', className: 'wt-auto-chip' + (selected === '' ? ' wt-selected' : ''),
          title: label || '', onClick: () => onChange(null),
        }, h('span', { className: 'wt-auto-dot' }), AUTO_LABEL) : null,
        PALETTE.map(color => h('button', {
          key: color, type: 'button', className: 'wt-swatch' + (selected.toLowerCase() === color ? ' wt-selected' : ''),
          title: color, 'aria-label': color, style: { background: color }, onClick: () => onChange(color),
        })),
        h('input', {
          type: 'color', className: 'wt-color-input', title: label || '',
          value: selected || PALETTE[0],
          onChange: event => onChange(event.target.value),
        })
      )
    }
    const AUTO_LABEL = 'auto'

    /* ---------------------------------------------------------------- modal */

    function Modal({ title, children, footer, onClose, width }) {
      useEffect(() => {
        const onKeyDown = event => {
          if (event.key === 'Escape') { event.stopPropagation(); onClose() }
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
      }, [onClose])

      const content = h('div', {
        className: 'wt-modal-backdrop',
        onMouseDown(event) { if (event.target === event.currentTarget) onClose() },
      }, h('div', {
        className: 'wt-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title,
        style: { width: width || '420px' },
      },
        h('div', { className: 'wt-modal-head' },
          h('div', { className: 'wt-modal-title' }, title),
          h(IconBtn, { icon: 'x', title: 'close', onClick: onClose })
        ),
        h('div', { className: 'wt-modal-body' }, children),
        footer ? h('div', { className: 'wt-modal-foot' }, footer) : null
      ))
      if (ReactDOM && typeof ReactDOM.createPortal === 'function' && typeof document !== 'undefined') {
        return ReactDOM.createPortal(content, document.body)
      }
      return content
    }

    /* -------------------------------------------------------- shared helpers */

    const AppCtx = React.createContext(null)
    function useApp() { return useContext(AppCtx) }

    function closeModal(app) { app.setModal(null) }

    function categorySelectOptions(categories, excludeId) {
      return categoryOptions(categories, excludeId)
    }

    /* --------------------------------------------------------- category modal */

    function CategoryModal({ category, parentId }) {
      const app = useApp()
      const { state, setState, t, setModal, notify } = app
      const editing = !!category
      const [name, setName] = useState(editing ? category.name : '')
      const [color, setColor] = useState(editing ? category.color : PALETTE[state.categories.length % PALETTE.length])
      const [parent, setParent] = useState(editing ? (category.parentId || '') : (parentId || ''))
      const [confirmDelete, setConfirmDelete] = useState(false)
      const options = useMemo(() => categorySelectOptions(state.categories, editing ? category.id : null), [state.categories, editing, category])

      const save = () => {
        const trimmed = name.trim()
        if (!trimmed) { notify(t('nameRequired'), 'error'); return }
        setState(prev => {
          if (editing) {
            return {
              ...prev,
              categories: prev.categories.map(item => item.id === category.id
                ? { ...item, name: trimmed, color: color || PALETTE[0], parentId: parent || null }
                : item),
            }
          }
          const order = prev.categories.reduce((max, item) => Math.max(max, item.order), -1) + 1
          return {
            ...prev,
            categories: [...prev.categories, {
              id: uid('c'), name: trimmed, color: color || PALETTE[0],
              parentId: parent || null, collapsed: false, order,
            }],
          }
        })
        notify(t('categorySaved'))
        setModal(null)
      }

      const remove = () => {
        if (!confirmDelete) { setConfirmDelete(true); return }
        setState(prev => {
          const target = prev.categories.find(item => item.id === category.id)
          if (!target) return prev
          const fallbackParent = target.parentId || null
          const workspaces = {}
          for (const [id, cfg] of Object.entries(prev.workspaces)) {
            workspaces[id] = cfg.categoryId === target.id ? { ...cfg, categoryId: fallbackParent } : cfg
          }
          return {
            ...prev,
            categories: prev.categories
              .filter(item => item.id !== target.id)
              .map(item => item.parentId === target.id ? { ...item, parentId: fallbackParent } : item),
            workspaces,
          }
        })
        notify(t('categoryDeleted'))
        setModal(null)
      }

      return h(Modal, {
        title: editing ? t('editCategory') : t('newCategory'),
        onClose: () => setModal(null),
        footer: h(Fragment, null,
          editing ? h(Button, {
            variant: 'danger', icon: 'trash', className: 'wt-push',
            onClick: remove,
          }, confirmDelete ? t('deleteConfirm') : t('delete')) : h('span', { className: 'wt-push' }),
          h(Button, { onClick: () => setModal(null) }, t('cancel')),
          h(Button, { variant: 'primary', onClick: save }, t('save'))
        ),
      },
        h('div', { className: 'wt-form' },
          h('label', { className: 'wt-field' },
            h('span', { className: 'wt-label' }, t('name')),
            h('input', {
              className: 'wt-input', value: name, autoFocus: true, maxLength: 80,
              placeholder: t('name'), spellCheck: false,
              onChange: event => setName(event.target.value),
              onKeyDown: event => { if (event.key === 'Enter') save() },
            })
          ),
          h('div', { className: 'wt-field' },
            h('span', { className: 'wt-label' }, t('color')),
            h(ColorPalette, { value: color, onChange: setColor, allowAuto: false, label: t('color') })
          ),
          h('label', { className: 'wt-field' },
            h('span', { className: 'wt-label' }, t('parent')),
            h('select', {
              className: 'wt-select', value: parent,
              onChange: event => setParent(event.target.value),
            },
              h('option', { value: '' }, t('rootOption')),
              options.map(option => h('option', { key: option.id, value: option.id },
                '\u00A0'.repeat(option.depth * 2) + option.name))
            )
          )
        )
      )
    }

    /* -------------------------------------------------------- workspace modal */

    function WorkspaceModal({ workspaceId }) {
      const app = useApp()
      const { state, setState, t, setModal, notify, workspaces } = app
      const workspace = workspaces.find(item => item.workspaceId === workspaceId)
      const cfg = { ...defaultWorkspaceConfig(), ...(state.workspaces[workspaceId] || {}) }
      const [categoryId, setCategoryId] = useState(cfg.categoryId || '')
      const [color, setColor] = useState(cfg.color || null)
      const [tags, setTags] = useState(Array.isArray(cfg.tags) ? cfg.tags.slice() : [])
      const [tagDraft, setTagDraft] = useState('')
      const [note, setNote] = useState(cfg.note || '')
      const options = useMemo(() => categorySelectOptions(state.categories, null), [state.categories])
      const registry = useMemo(() => Object.keys(state.tags).sort((a, b) => a.localeCompare(b)), [state.tags])

      const toggleTag = tag => {
        setTags(prev => prev.includes(tag) ? prev.filter(item => item !== tag) : [...prev, tag])
      }
      const addDraftTag = () => {
        const name = tagDraft.trim()
        if (!name) return
        if (!tags.includes(name)) setTags(prev => [...prev, name])
        setTagDraft('')
      }
      const save = () => {
        const cleanTags = tags.map(tag => String(tag).trim()).filter((tag, index, all) => tag && all.indexOf(tag) === index)
        setState(prev => {
          const nextTags = { ...prev.tags }
          for (const name of cleanTags) {
            if (!nextTags[name]) nextTags[name] = { color: PALETTE[Object.keys(nextTags).length % PALETTE.length] }
          }
          return {
            ...prev,
            tags: nextTags,
            workspaces: {
              ...prev.workspaces,
              [workspaceId]: {
                ...defaultWorkspaceConfig(),
                ...(prev.workspaces[workspaceId] || {}),
                categoryId: categoryId || null,
                color: color || null,
                tags: cleanTags,
                note: note.trim(),
              },
            },
          }
        })
        notify(t('workspaceSaved'))
        setModal(null)
      }

      const title = workspace ? workspaceTitle(workspace, t('untitledWorkspace')) : t('untitledWorkspace')
      return h(Modal, {
        title: t('editWorkspace'), onClose: () => setModal(null), width: '460px',
        footer: h(Fragment, null,
          h('span', { className: 'wt-push' }),
          h(Button, { onClick: () => setModal(null) }, t('cancel')),
          h(Button, { variant: 'primary', onClick: save }, t('save'))
        ),
      },
        h('div', { className: 'wt-form' },
          h('div', { className: 'wt-ws-summary' },
            h('div', { className: 'wt-ws-summary-title' }, title),
            h('div', { className: 'wt-ws-summary-path', title: workspace ? workspace.path : '' }, workspace ? workspace.path : '')
          ),
          h('label', { className: 'wt-field' },
            h('span', { className: 'wt-label' }, t('category')),
            h('select', {
              className: 'wt-select', value: categoryId,
              onChange: event => setCategoryId(event.target.value),
            },
              h('option', { value: '' }, t('uncategorized')),
              options.map(option => h('option', { key: option.id, value: option.id },
                '\u00A0'.repeat(option.depth * 2) + option.name))
            )
          ),
          h('div', { className: 'wt-field' },
            h('span', { className: 'wt-label' }, t('color')),
            h(ColorPalette, { value: color, onChange: setColor, allowAuto: true, label: t('color') })
          ),
          h('div', { className: 'wt-field' },
            h('span', { className: 'wt-label' }, t('tags')),
            h('div', { className: 'wt-tag-picks' },
              registry.length === 0 ? h('span', { className: 'wt-hint' }, t('noTags')) : null,
              registry.map(tag => {
                const selected = tags.includes(tag)
                const tc = tagColor(state.tags, tag)
                return h('button', {
                  key: tag, type: 'button',
                  className: 'wt-chip wt-chip-button' + (selected ? ' wt-chip-selected' : ''),
                  title: '#' + tag,
                  style: {
                    borderColor: selected ? tc : withAlpha(tc, 0.45),
                    background: selected ? withAlpha(tc, 0.22) : withAlpha(tc, 0.08),
                  },
                  onClick: () => toggleTag(tag),
                }, h('span', { className: 'wt-chip-dot', style: { background: tc } }), tag)
              }),
              tags.filter(tag => !state.tags[tag]).map(tag => h('button', {
                key: 'new-' + tag, type: 'button',
                className: 'wt-chip wt-chip-button wt-chip-selected',
                style: { borderColor: '#64748b', background: 'rgba(100,116,139,.2)' },
                onClick: () => toggleTag(tag), title: t('deleteTag'),
              }, h('span', { className: 'wt-chip-dot', style: { background: '#64748b' } }), tag))
            ),
            h('div', { className: 'wt-tag-add' },
              h('input', {
                className: 'wt-input', value: tagDraft, placeholder: t('addTagPlaceholder'), maxLength: 40,
                onChange: event => setTagDraft(event.target.value),
                onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); addDraftTag() } },
              }),
              h(Button, { icon: 'plus', onClick: addDraftTag, disabled: !tagDraft.trim() }, t('addTag'))
            ),
            h('span', { className: 'wt-hint' }, t('tagsHint'))
          ),
          h('label', { className: 'wt-field' },
            h('span', { className: 'wt-label' }, t('note')),
            h('input', {
              className: 'wt-input', value: note, placeholder: t('notePlaceholder'), maxLength: 200,
              onChange: event => setNote(event.target.value),
            })
          )
        )
      )
    }

    /* --------------------------------------------------------- settings modal */

    function SettingsModal() {
      const app = useApp()
      const { state, setState, t, setModal, notify } = app
      const [newTag, setNewTag] = useState('')
      const [newColor, setNewColor] = useState(PALETTE[0])
      const [renameFrom, setRenameFrom] = useState(null)
      const [renameTo, setRenameTo] = useState('')
      const [resetConfirm, setResetConfirm] = useState(false)
      const tags = useMemo(() => Object.keys(state.tags).sort((a, b) => a.localeCompare(b)), [state.tags])

      const addTag = () => {
        const name = newTag.trim()
        if (!name) return
        if (state.tags[name]) { notify(t('tagExists'), 'error'); return }
        setState(prev => ({ ...prev, tags: { ...prev.tags, [name]: { color: newColor } } }))
        setNewTag('')
        notify(t('tagAdded'))
      }
      const setColor = (name, color) => {
        setState(prev => ({ ...prev, tags: { ...prev.tags, [name]: { color } } }))
      }
      const deleteTag = name => {
        setState(prev => {
          const workspaces = {}
          for (const [id, cfg] of Object.entries(prev.workspaces)) {
            workspaces[id] = { ...cfg, tags: Array.isArray(cfg.tags) ? cfg.tags.filter(tag => tag !== name) : [] }
          }
          const tags = { ...prev.tags }
          delete tags[name]
          return { ...prev, tags, workspaces }
        })
        if (renameFrom === name) { setRenameFrom(null); setRenameTo('') }
        notify(t('tagDeleted'))
      }
      const startRename = name => { setRenameFrom(name); setRenameTo(name) }
      const applyRename = () => {
        const from = renameFrom
        const to = renameTo.trim()
        if (!from) return
        if (!to) { notify(t('tagNameRequired'), 'error'); return }
        if (to === from) { setRenameFrom(null); setRenameTo(''); return }
        if (state.tags[to]) { notify(t('tagNameExists'), 'error'); return }
        setState(prev => {
          const tags = { ...prev.tags }
          const color = tags[from] && tags[from].color
          delete tags[from]
          if (color) tags[to] = { color }
          const workspaces = {}
          for (const [id, cfg] of Object.entries(prev.workspaces)) {
            workspaces[id] = {
              ...cfg,
              tags: Array.isArray(cfg.tags) ? cfg.tags.map(tag => tag === from ? to : tag) : [],
            }
          }
          return { ...prev, tags, workspaces }
        })
        setRenameFrom(null)
        setRenameTo('')
      }
      const resetAll = () => {
        if (!resetConfirm) { setResetConfirm(true); return }
        setState(defaultState())
        setResetConfirm(false)
        notify(t('resetDone'))
      }

      return h(Modal, {
        title: t('settingsTitle'), onClose: () => setModal(null), width: '480px',
        footer: h(Fragment, null,
          h('span', { className: 'wt-push' }),
          h(Button, { onClick: () => setModal(null) }, t('close'))
        ),
      },
        h('div', { className: 'wt-form' },
          h('div', { className: 'wt-section-title' }, t('tagManager')),
          h('div', { className: 'wt-hint' }, t('tagManagerHint')),
          h('div', { className: 'wt-tag-list' },
            tags.length === 0 ? h('div', { className: 'wt-hint' }, t('noTags')) : null,
            tags.map(name => {
              const color = tagColor(state.tags, name)
              const renaming = renameFrom === name
              return h('div', { key: name, className: 'wt-tag-row' },
                h('span', { className: 'wt-dot', style: { background: color } }),
                renaming
                  ? h(Fragment, null,
                      h('input', {
                        className: 'wt-input wt-tag-name-input', value: renameTo, autoFocus: true, maxLength: 40,
                        onChange: event => setRenameTo(event.target.value),
                        onKeyDown: event => {
                          if (event.key === 'Enter') applyRename()
                          if (event.key === 'Escape') { setRenameFrom(null); setRenameTo('') }
                        },
                      }),
                      h(Button, { onClick: applyRename }, t('save')),
                      h(Button, { onClick: () => { setRenameFrom(null); setRenameTo('') } }, t('cancel'))
                    )
                  : h(Fragment, null,
                      h('span', { className: 'wt-tag-row-name', title: name }, name),
                      h('input', {
                        type: 'color', className: 'wt-color-input', value: color, title: t('tagColor'),
                        onChange: event => setColor(name, event.target.value),
                      }),
                      h(IconBtn, { icon: 'edit', title: t('renameTag'), onClick: () => startRename(name) }),
                      h(IconBtn, { icon: 'trash', title: t('deleteTag'), onClick: () => deleteTag(name) })
                    )
              )
            })
          ),
          h('div', { className: 'wt-tag-add' },
            h('input', {
              className: 'wt-input', value: newTag, placeholder: t('newTagPlaceholder'), maxLength: 40,
              onChange: event => setNewTag(event.target.value),
              onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); addTag() } },
            }),
            h('input', {
              type: 'color', className: 'wt-color-input', value: newColor, title: t('tagColor'),
              onChange: event => setNewColor(event.target.value),
            }),
            h(Button, { icon: 'plus', onClick: addTag, disabled: !newTag.trim() }, t('addTag'))
          ),
          h('div', { className: 'wt-divider' }),
          h('div', { className: 'wt-hint' }, t('dataHint')),
          h(Button, { icon: 'transfer', onClick: () => setModal({ type: 'transfer' }) }, t('transfer')),
          h('div', { className: 'wt-divider' }),
          h('div', { className: 'wt-hint' }, t('resetAllHint')),
          h('div', { className: 'wt-inline-actions' },
            h(Button, { variant: 'danger', icon: 'refresh', onClick: resetAll }, resetConfirm ? t('resetAllConfirm') : t('resetAll')),
            resetConfirm ? h(Button, { onClick: () => setResetConfirm(false) }, t('cancel')) : null
          )
        )
      )
    }

    /* --------------------------------------------------------- transfer modal */

    function TransferModal() {
      const app = useApp()
      const { state, setState, t, setModal, notify, workspaces } = app
      const [tab, setTab] = useState('export')
      const [mode, setMode] = useState('merge')
      const [text, setText] = useState('')
      const [error, setError] = useState('')
      const fileRef = useRef(null)
      const exportText = useMemo(() => JSON.stringify(buildExportPayload(state, workspaces), null, 2), [state, workspaces])

      const copy = async () => {
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(exportText)
          } else {
            const area = document.createElement('textarea')
            area.value = exportText
            area.style.position = 'fixed'
            area.style.opacity = '0'
            document.body.appendChild(area)
            area.select()
            document.execCommand('copy')
            area.remove()
          }
          notify(t('copied'))
        } catch (failure) {
          notify(t('copyFailed'), 'error')
        }
      }
      const download = () => {
        try {
          const blob = new Blob([exportText], { type: 'application/json;charset=utf-8' })
          const url = URL.createObjectURL(blob)
          const anchor = document.createElement('a')
          const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16)
          anchor.href = url
          anchor.download = 'dsh-workspace-tree-' + stamp + '.json'
          document.body.appendChild(anchor)
          anchor.click()
          anchor.remove()
          setTimeout(() => URL.revokeObjectURL(url), 1000)
          notify(t('exportDone'))
        } catch (failure) {
          notify(String((failure && failure.message) || failure), 'error')
        }
      }
      const chooseFile = async event => {
        const file = event.target.files && event.target.files[0]
        if (!file) return
        try { setText(await file.text()); setError('') }
        catch (failure) { setError(String((failure && failure.message) || failure)) }
      }
      const runImport = () => {
        try {
          let raw
          try { raw = JSON.parse(text) }
          catch (failure) { throw new Error(t('invalidJSON') + ': ' + String((failure && failure.message) || failure)) }
          const result = remapImportedState(raw, workspaces)
          const next = mode === 'replace' ? result.state : mergeStates(state, result.state)
          setState(next)
          setModal(null)
          notify(t('importDone') + (result.unmatched > 0 ? ' · ' + result.unmatched + ' ' + t('notFoundWorkspace') : ''))
        } catch (failure) {
          setError(String((failure && failure.message) || failure))
        }
      }

      const tabButton = (key, label) => h('button', {
        type: 'button', className: 'wt-tab' + (tab === key ? ' wt-tab-active' : ''),
        onClick: () => { setTab(key); setError('') },
      }, label)

      return h(Modal, {
        title: t('exportTitle'), onClose: () => setModal(null), width: '540px',
        footer: h(Fragment, null,
          h('span', { className: 'wt-push' }),
          h(Button, { onClick: () => setModal(null) }, t('close'))
        ),
      },
        h('div', { className: 'wt-tabs' }, tabButton('export', t('exportTab')), tabButton('import', t('importTab'))),
        tab === 'export'
          ? h('div', { className: 'wt-form' },
              h('div', { className: 'wt-hint' }, t('exportHint')),
              h('textarea', {
                className: 'wt-textarea wt-code', readOnly: true, value: exportText, rows: 14, spellCheck: false,
                onFocus: event => event.target.select(),
              }),
              h('div', { className: 'wt-inline-actions' },
                h(Button, { icon: 'copy', onClick: copy }, t('copy')),
                h(Button, { icon: 'download', variant: 'primary', onClick: download }, t('download'))
              )
            )
          : h('div', { className: 'wt-form' },
              h('div', { className: 'wt-hint' }, t('importHint')),
              h('div', { className: 'wt-radio-row' },
                h('label', { className: 'wt-radio' },
                  h('input', { type: 'radio', name: 'wt-import-mode', checked: mode === 'merge', onChange: () => setMode('merge') }),
                  h('span', null, t('merge') + ' — ' + t('mergeHint'))
                ),
                h('label', { className: 'wt-radio' },
                  h('input', { type: 'radio', name: 'wt-import-mode', checked: mode === 'replace', onChange: () => setMode('replace') }),
                  h('span', null, t('replace') + ' — ' + t('replaceHint'))
                )
              ),
              h('textarea', {
                className: 'wt-textarea wt-code', value: text, rows: 12, spellCheck: false,
                placeholder: '{ "version": 1, "categories": [], ... }',
                onChange: event => { setText(event.target.value); if (error) setError('') },
              }),
              error ? h('div', { className: 'wt-error' }, error) : null,
              h('div', { className: 'wt-inline-actions' },
                h('input', {
                  ref: fileRef, type: 'file', accept: 'application/json,.json',
                  style: { display: 'none' }, onChange: chooseFile,
                }),
                h(Button, { icon: 'upload', onClick: () => { if (fileRef.current) fileRef.current.click() } }, t('chooseFile')),
                h(Button, { icon: 'download', variant: 'primary', disabled: !text.trim(), onClick: runImport }, t('importBtn'))
              )
            )
      )
    }

    /* ------------------------------------------------------------ session row */

    function SessionRow({ session, workspaceDepth }) {
      const app = useApp()
      const { t, currentId, openSession } = app
      const title = (session.displayTitle && String(session.displayTitle).trim())
        || (session.blank ? t('newSessionTitle') : t('untitledSession'))
      const running = session.running === true || session.status === 'running' || session.state === 'running'
      return h('button', {
        type: 'button',
        className: 'wt-row wt-session' + (session.id === currentId ? ' wt-session-current' : ''),
        style: { paddingLeft: (8 + (workspaceDepth + 1) * 14) + 'px' },
        title,
        onClick: () => openSession(session.id),
      },
        running
          ? h('span', { className: 'wt-running', title: t('running') })
          : h('span', { className: 'wt-session-icon' }, h(Icon, { name: 'session', size: 12 })),
        h('span', { className: 'wt-name' }, title),
        running ? h('span', { className: 'wt-running-text' }, t('running')) : null
      )
    }

    /* ---------------------------------------------------------- workspace row */

    function WorkspaceRow({ workspace, depth }) {
      const app = useApp()
      const { state, setState, t, sessions, archivedSet, currentId, setQuery, notify,
        openWorkspace, startSession, setModal, dragWorkspaceId, setDragWorkspaceId } = app
      const cfg = { ...defaultWorkspaceConfig(), ...(state.workspaces[workspace.workspaceId] || {}) }
      const tags = Array.isArray(cfg.tags) ? cfg.tags : []
      const sessionList = []
      if (Array.isArray(workspace.sessionIds) && sessions.byId) {
        for (const id of workspace.sessionIds) {
          const session = sessions.byId[id]
          if (sessionVisible(session, archivedSet, currentId)) sessionList.push(session)
        }
      }
      const shown = cfg.showAll ? sessionList : sessionList.slice(0, SESSION_LIMIT)
      const hiddenCount = sessionList.length - shown.length
      const color = (cfg.color && normalizeColor(cfg.color)) || categoryColor(state.categories, cfg.categoryId) || 'var(--wt-fg3)'
      const title = workspaceTitle(workspace, t('untitledWorkspace'))

      const patch = changes => setState(prev => {
        const previous = prev.workspaces[workspace.workspaceId] || defaultWorkspaceConfig()
        return { ...prev, workspaces: { ...prev.workspaces, [workspace.workspaceId]: { ...defaultWorkspaceConfig(), ...previous, ...changes } } }
      })

      const startDrag = event => {
        setDragWorkspaceId(workspace.workspaceId)
        try {
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', workspace.workspaceId)
        } catch (error) { /* dataTransfer can be unavailable in synthetic events */ }
      }
      const endDrag = () => setDragWorkspaceId(null)

      return h('div', { className: 'wt-ws-group' },
        h('div', {
          className: 'wt-row wt-workspace' + (cfg.collapsed ? '' : ' wt-workspace-open') + (dragWorkspaceId === workspace.workspaceId ? ' wt-dragging' : ''),
          style: { paddingLeft: (8 + depth * 14) + 'px' },
          title: workspace.path || title,
          draggable: true,
          onDragStart: startDrag,
          onDragEnd: endDrag,
          onClick: () => patch({ collapsed: !cfg.collapsed }),
        },
          h('span', { className: 'wt-caret' + (cfg.collapsed ? '' : ' open') }, h(Icon, { name: 'chevron' })),
          h('span', { className: 'wt-dot', style: { background: color } }),
          h('span', { className: 'wt-folder-icon' }, h(Icon, { name: 'folder' })),
          h('div', { className: 'wt-ws-content' },
            h('span', { className: 'wt-name' }, title),
            tags.length > 0
              ? h('div', { className: 'wt-ws-tags' }, tags.map(tag => {
                  const tc = tagColor(state.tags, tag)
                  return h('button', {
                    key: tag, type: 'button', className: 'wt-chip wt-chip-small',
                    title: '#' + tag,
                    style: { borderColor: withAlpha(tc, 0.45), background: withAlpha(tc, 0.13) },
                    onClick: event => { event.stopPropagation(); setQuery('#' + tag) },
                  }, h('span', { className: 'wt-chip-dot', style: { background: tc } }), tag)
                }))
              : null
          ),
          h('span', { className: 'wt-meta' }, String(sessionList.length)),
          h('div', { className: 'wt-row-actions' },
            h(IconBtn, { icon: 'play', title: t('openLatest'), onClick: () => openWorkspace(workspace) }),
            h(IconBtn, { icon: 'plus', title: t('newSession'), onClick: () => startSession(workspace.workspaceId) }),
            h(IconBtn, { icon: 'edit', title: t('editWorkspace'), onClick: () => setModal({ type: 'workspace', workspaceId: workspace.workspaceId }) })
          )
        ),
        cfg.collapsed
          ? null
          : shown.map(session => h(SessionRow, { key: session.id, session, workspaceDepth: depth })),
        cfg.collapsed || hiddenCount <= 0
          ? null
          : h('button', {
              type: 'button', className: 'wt-more',
              style: { marginLeft: (8 + (depth + 1) * 14) + 'px' },
              onClick: () => patch({ showAll: true }),
            }, t('moreSessions') + ' (' + hiddenCount + ')')
      )
    }

    /* --------------------------------------------------------- category node */

    function CategoryNode({ node, depth }) {
      const app = useApp()
      const { state, setState, t, grouped, subtreeCounts, filterActive, dragWorkspaceId, setDragWorkspaceId,
        notify, setModal } = app
      const [over, setOver] = useState(false)
      const workspaces = grouped.get(node.id) || []
      const count = subtreeCounts.get(node.id) || 0
      if (filterActive && count === 0) return null

      const toggle = () => setState(prev => ({
        ...prev,
        categories: prev.categories.map(category => category.id === node.id ? { ...category, collapsed: !category.collapsed } : category),
      }))

      const drop = event => {
        event.preventDefault()
        event.stopPropagation()
        setOver(false)
        if (!dragWorkspaceId) return
        setState(prev => {
          const previous = prev.workspaces[dragWorkspaceId] || defaultWorkspaceConfig()
          return {
            ...prev,
            categories: prev.categories.map(category => category.id === node.id ? { ...category, collapsed: false } : category),
            workspaces: { ...prev.workspaces, [dragWorkspaceId]: { ...defaultWorkspaceConfig(), ...previous, categoryId: node.id, collapsed: false } },
          }
        })
        setDragWorkspaceId(null)
        notify(t('workspaceMoved') + ' → ' + node.name)
      }
      const dragOver = event => {
        if (!dragWorkspaceId) return
        event.preventDefault()
        event.stopPropagation()
        try { event.dataTransfer.dropEffect = 'move' } catch (error) { /* ignore */ }
        if (!over) setOver(true)
      }
      const dragLeave = event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOver(false)
      }

      return h('div', { className: 'wt-cat', 'data-category-id': node.id },
        h('div', {
          className: 'wt-row wt-category' + (over ? ' wt-drop-active' : ''),
          style: { paddingLeft: (8 + depth * 14) + 'px' },
          onClick: toggle,
          onDragOver: dragOver,
          onDragLeave: dragLeave,
          onDrop: drop,
        },
          h('span', { className: 'wt-caret' + (node.collapsed ? '' : ' open') }, h(Icon, { name: 'chevron' })),
          h('span', { className: 'wt-dot', style: { background: node.color } }),
          h('span', { className: 'wt-name', title: node.name }, node.name),
          h('span', { className: 'wt-meta' }, String(count)),
          h('div', { className: 'wt-row-actions' },
            h(IconBtn, { icon: 'folderPlus', title: t('addSubcategory'), onClick: () => setModal({ type: 'category', parentId: node.id }) }),
            h(IconBtn, { icon: 'edit', title: t('editCategory'), onClick: () => setModal({ type: 'category', category: node }) })
          )
        ),
        node.collapsed
          ? null
          : h('div', { className: 'wt-cat-body' },
              node.children.map(child => h(CategoryNode, { key: child.id, node: child, depth: depth + 1 })),
              workspaces.map(workspace => h(WorkspaceRow, { key: workspace.workspaceId, workspace, depth: depth + 1 })),
              workspaces.length === 0 && node.children.length === 0
                ? h('div', { className: 'wt-drop-hint', style: { marginLeft: (8 + (depth + 1) * 14) + 'px' } }, t('dropHint'))
                : null
            )
      )
    }

    /* --------------------------------------------------------- uncategorized */

    function UncategorizedSection({ workspaces }) {
      const app = useApp()
      const { state, setState, t, dragWorkspaceId, setDragWorkspaceId, notify, filterActive } = app
      const [over, setOver] = useState(false)
      if (filterActive && workspaces.length === 0) return null
      const collapsed = state.prefs.uncategorizedCollapsed === true
      const toggle = () => setState(prev => ({
        ...prev, prefs: { ...prev.prefs, uncategorizedCollapsed: !(prev.prefs.uncategorizedCollapsed === true) },
      }))
      const drop = event => {
        event.preventDefault()
        event.stopPropagation()
        setOver(false)
        if (!dragWorkspaceId) return
        setState(prev => {
          const previous = prev.workspaces[dragWorkspaceId] || defaultWorkspaceConfig()
          return {
            ...prev, prefs: { ...prev.prefs, uncategorizedCollapsed: false },
            workspaces: { ...prev.workspaces, [dragWorkspaceId]: { ...defaultWorkspaceConfig(), ...previous, categoryId: null, collapsed: false } },
          }
        })
        setDragWorkspaceId(null)
        notify(t('workspaceMoved') + ' → ' + t('uncategorized'))
      }
      const dragOver = event => {
        if (!dragWorkspaceId) return
        event.preventDefault()
        event.stopPropagation()
        try { event.dataTransfer.dropEffect = 'move' } catch (error) { /* ignore */ }
        if (!over) setOver(true)
      }
      const dragLeave = event => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(false) }
      return h('div', { className: 'wt-cat wt-cat-uncategorized' },
        h('div', {
          className: 'wt-row wt-category wt-uncat-row' + (over ? ' wt-drop-active' : ''),
          style: { paddingLeft: '8px' },
          onClick: toggle, onDragOver: dragOver, onDragLeave: dragLeave, onDrop: drop,
        },
          h('span', { className: 'wt-caret' + (collapsed ? '' : ' open') }, h(Icon, { name: 'chevron' })),
          h('span', { className: 'wt-folder-icon' }, h(Icon, { name: 'inbox' })),
          h('span', { className: 'wt-name' }, t('uncategorized')),
          h('span', { className: 'wt-meta' }, String(workspaces.length))
        ),
        collapsed
          ? null
          : h('div', { className: 'wt-cat-body' },
              workspaces.map(workspace => h(WorkspaceRow, { key: workspace.workspaceId, workspace, depth: 1 })),
              workspaces.length === 0
                ? h('div', { className: 'wt-drop-hint', style: { marginLeft: '22px' } }, t('dropHint'))
                : null
            )
      )
    }

    /* ------------------------------------------------------------ empty state */

    function EmptyState({ mode }) {
      const app = useApp()
      const { t, setModal, addWorkspace, setQuery } = app
      if (mode === 'search') {
        return h('div', { className: 'wt-empty' },
          h('div', { className: 'wt-empty-icon' }, h(Icon, { name: 'search', size: 22 })),
          h('div', { className: 'wt-empty-title' }, t('noResults')),
          h('div', { className: 'wt-hint' }, t('noResultsHint')),
          h('div', { className: 'wt-empty-actions' },
            h(Button, { onClick: () => setQuery('') }, t('clearSearch'))
          )
        )
      }
      return h('div', { className: 'wt-empty' },
        h('div', { className: 'wt-empty-icon' }, h(Icon, { name: 'folder', size: 22 })),
        h('div', { className: 'wt-empty-title' }, t('emptyTitle')),
        h('div', { className: 'wt-hint' }, t('emptyHint')),
        h('div', { className: 'wt-empty-actions' },
          h(Button, { variant: 'primary', icon: 'plus', onClick: addWorkspace }, t('addFirstWorkspace')),
          h(Button, { icon: 'folderPlus', onClick: () => setModal({ type: 'category', parentId: '' }) }, t('addFirstCategory')),
          h(Button, { icon: 'transfer', onClick: () => setModal({ type: 'transfer' }) }, t('importConfig'))
        )
      )
    }

    /* ------------------------------------------------------------- main tree */

    const EMPTY_WORKSPACES = { items: [], archivedSessionIds: [], pinnedSessionIds: [], phase: 'ready', state: 'ready' }
    const EMPTY_SESSIONS = { byId: {}, ids: [] }

    function WorkspaceTreeSlot(props) {
      const appCtx = props.appCtx
      const t = typeof props.t === 'function'
        ? props.t
        : key => (ZH[key] || EN[key] || key)
      const useWorkspaces = typeof props.useWorkspaces === 'function' ? props.useWorkspaces : selector => selector(EMPTY_WORKSPACES)
      const useSessions = typeof props.useSessions === 'function' ? props.useSessions : selector => selector(EMPTY_SESSIONS)
      const workspaceSnapshot = useWorkspaces(snapshot => snapshot) || EMPTY_WORKSPACES
      const sessions = useSessions(snapshot => snapshot) || EMPTY_SESSIONS
      const workspaces = Array.isArray(workspaceSnapshot.items) ? workspaceSnapshot.items : []
      const wide = props.wide !== false
      const expandSidebar = typeof props.expandSidebar === 'function' ? props.expandSidebar : () => {}

      const [state, setState] = useState(loadState)
      const [query, setQuery] = useState('')
      const [modal, setModal] = useState(null)
      const [toast, setToast] = useState(null)
      const [dragWorkspaceId, setDragWorkspaceId] = useState(null)
      const toastTimer = useRef(null)
      const notify = useCallback((message, kind) => {
        setToast({ message, kind: kind || 'ok' })
        if (toastTimer.current) clearTimeout(toastTimer.current)
        toastTimer.current = setTimeout(() => setToast(null), 3600)
      }, [])
      useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current) }, [])
      useEffect(() => {
        try {
          if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        } catch (error) { /* localStorage can be full or unavailable */ }
      }, [state])

      const currentId = useMemo(() => findCurrentSessionId(sessions), [sessions])
      const archivedSet = useMemo(() => new Set(Array.isArray(workspaceSnapshot.archivedSessionIds) ? workspaceSnapshot.archivedSessionIds : []), [workspaceSnapshot.archivedSessionIds])

      const openSession = useCallback(sessionId => {
        try {
          const service = appCtx.get('uiWorkspace')
          if (service && typeof service.openSession === 'function') { service.openSession(sessionId); return }
          const sessionsService = appCtx.get('sessions')
          if (sessionsService && typeof sessionsService.open === 'function') { sessionsService.open(sessionId); return }
          notify(t('openFailed'), 'error')
        } catch (error) {
          notify(t('openFailed') + ': ' + String((error && error.message) || error), 'error')
        }
      }, [appCtx, notify, t])

      const startSession = useCallback(workspaceId => {
        try {
          const service = appCtx.get('uiWorkspace')
          if (service && typeof service.startSession === 'function') { service.startSession(workspaceId); return }
          notify(t('openFailed'), 'error')
        } catch (error) {
          notify(t('openFailed') + ': ' + String((error && error.message) || error), 'error')
        }
      }, [appCtx, notify, t])

      const openWorkspace = useCallback(workspace => {
        const list = Array.isArray(workspace.sessionIds) ? workspace.sessionIds : []
        for (const id of list) {
          const session = sessions.byId && sessions.byId[id]
          if (sessionVisible(session, archivedSet, currentId)) { openSession(id); return }
        }
        startSession(workspace.workspaceId)
      }, [sessions, archivedSet, currentId, openSession, startSession])

      const addWorkspace = useCallback(async () => {
        const service = appCtx.get('uiWorkspace')
        if (!service || typeof service.pickDirectory !== 'function') { notify(t('pickerUnavailable'), 'error'); return }
        try {
          const path = await service.pickDirectory()
          if (!path) return
          const workspaceService = appCtx.get('workspaces')
          if (!workspaceService || typeof workspaceService.create !== 'function') {
            notify(t('workspaceServiceUnavailable'), 'error'); return
          }
          await workspaceService.create({ path })
          notify(t('workspaceAdded'))
        } catch (error) {
          notify(String((error && error.message) || error), 'error')
        }
      }, [appCtx, notify, t])

      const tree = useMemo(() => buildTree(state.categories), [state.categories])
      const queryNorm = query.trim().toLowerCase()
      const filterActive = queryNorm.length > 0
      const filtered = useMemo(() => workspaces.filter(workspace =>
        !filterActive || matchWorkspace(workspace, state.workspaces[workspace.workspaceId], queryNorm)
      ), [workspaces, state.workspaces, filterActive, queryNorm])

      const grouped = useMemo(() => {
        const map = new Map()
        for (const workspace of filtered) {
          const cfg = state.workspaces[workspace.workspaceId]
          const categoryId = cfg && cfg.categoryId && state.categories.some(category => category.id === cfg.categoryId)
            ? cfg.categoryId : null
          if (!map.has(categoryId)) map.set(categoryId, [])
          map.get(categoryId).push(workspace)
        }
        return map
      }, [filtered, state.workspaces, state.categories])

      const subtreeCounts = useMemo(() => {
        const counts = new Map()
        const visit = node => {
          let count = (grouped.get(node.id) || []).length
          for (const child of node.children) count += visit(child)
          counts.set(node.id, count)
          return count
        }
        for (const node of tree) visit(node)
        return counts
      }, [tree, grouped])

      const ungrouped = grouped.get(null) || []
      const noResults = filterActive && filtered.length === 0
      const app = {
        state, setState, t, appCtx, workspaces, sessions, archivedSet, currentId,
        filterActive, grouped, subtreeCounts, dragWorkspaceId, setDragWorkspaceId,
        setQuery, query, setModal, notify, openSession, startSession, openWorkspace,
        addWorkspace, wide, expandSidebar,
      }

      const header = h('div', { className: 'wt-header' },
        h('div', { className: 'wt-heading' },
          h('span', { className: 'wt-title' }, t('title')),
          h('span', { className: 'wt-count' }, String(workspaces.length))
        ),
        h('div', { className: 'wt-actions' },
          h(IconBtn, { icon: 'folderPlus', title: t('addCategory'), onClick: () => setModal({ type: 'category', parentId: '' }) }),
          h(IconBtn, { icon: 'plus', title: t('addWorkspace'), onClick: addWorkspace }),
          h(IconBtn, { icon: 'transfer', title: t('transfer'), onClick: () => setModal({ type: 'transfer' }) }),
          h(IconBtn, { icon: 'sliders', title: t('settings'), onClick: () => setModal({ type: 'settings' }) })
        )
      )

      const search = h('div', { className: 'wt-search-wrap' },
        h('div', { className: 'wt-search' },
          h('span', { className: 'wt-search-icon' }, h(Icon, { name: 'search', size: 13 })),
          h('input', {
            className: 'wt-search-input', type: 'search', value: query,
            placeholder: t('searchPlaceholder'), 'aria-label': t('searchPlaceholder'),
            spellCheck: false, onChange: event => setQuery(event.target.value),
          }),
          query
            ? h('button', {
                type: 'button', className: 'wt-search-clear', title: t('clearSearch'),
                'aria-label': t('clearSearch'), onClick: () => setQuery(''),
              }, h(Icon, { name: 'x', size: 12 }))
            : null
        )
      )

      let body
      if (noResults) {
        body = h(EmptyState, { mode: 'search' })
      } else if (workspaces.length === 0 && state.categories.length === 0 && !filterActive) {
        body = h(EmptyState, { mode: 'all' })
      } else {
        body = h(Fragment, null,
          tree.map(node => h(CategoryNode, { key: node.id, node, depth: 0 })),
          h(UncategorizedSection, { key: UNCATEGORIZED, workspaces: ungrouped })
        )
      }

      const content = wide
        ? h(Fragment, null, header, search, h('div', { className: 'wt-body' }, body))
        : h('div', { className: 'wt-rail' },
            h(IconBtn, { icon: 'folderPlus', title: t('addCategory'), onClick: () => setModal({ type: 'category', parentId: '' }) }),
            h(IconBtn, { icon: 'plus', title: t('addWorkspace'), onClick: addWorkspace }),
            h(IconBtn, { icon: 'sliders', title: t('settings'), onClick: () => setModal({ type: 'settings' }) }),
            h(IconBtn, { icon: 'expand', title: t('expandSidebar'), onClick: expandSidebar })
          )

      let modalNode = null
      if (modal) {
        if (modal.type === 'category') modalNode = h(CategoryModal, { category: modal.category, parentId: modal.parentId })
        else if (modal.type === 'workspace') modalNode = h(WorkspaceModal, { workspaceId: modal.workspaceId })
        else if (modal.type === 'settings') modalNode = h(SettingsModal)
        else if (modal.type === 'transfer') modalNode = h(TransferModal)
      }

      const toastNode = toast
        ? h('div', { className: 'wt-toast-host', role: 'status' },
            h('div', { className: 'wt-toast' + (toast.kind === 'error' ? ' wt-toast-error' : '') }, toast.message))
        : null

      return h(AppCtx.Provider, { value: app },
        h('div', { className: 'wt-root' + (wide ? '' : ' wt-rail-mode') },
          content,
          toastNode
        ),
        modalNode
      )
    }

    /* ------------------------------------------------------------------ CSS */

    const CSS = `
.wt-root, .wt-modal-backdrop {
  --wt-fg: var(--dsw-alias-label-primary, #e5e7eb);
  --wt-fg2: var(--dsw-alias-label-secondary, #a1a1aa);
  --wt-fg3: var(--dsw-alias-label-tertiary, #71717a);
  --wt-hover: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12));
  --wt-active: var(--dsw-alias-interactive-bg-active, rgba(127,127,127,.18));
  --wt-border: var(--dsw-alias-border-l1, rgba(127,127,127,.2));
  --wt-accent: var(--dsw-alias-state-business-primary, #4d6bfe);
  --wt-radius: var(--dsw-radius-sm, 6px);
}
.wt-root { position: relative; display: flex; flex-direction: column; flex: 1 1 auto; height: 100%; min-height: 0; overflow: hidden; color: var(--wt-fg); font-size: 12.5px; line-height: 1.35; }
.wt-root *, .wt-modal-backdrop * { box-sizing: border-box; }
.wt-root button:focus-visible, .wt-modal-backdrop button:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wt-accent)); outline-offset: 1px; }
.wt-header { flex: none; height: 36px; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 0 4px 0 8px; }
.wt-heading { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.wt-title { font-size: 12px; font-weight: 600; letter-spacing: .01em; color: var(--wt-fg2); white-space: nowrap; }
.wt-count { font-size: 10.5px; color: var(--wt-fg3); font-variant-numeric: tabular-nums; }
.wt-actions { display: flex; align-items: center; gap: 1px; flex: none; }
.wt-icon-btn { flex: none; width: 24px; height: 24px; padding: 0; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 5px; background: transparent; color: var(--wt-fg2); cursor: pointer; transition: background .12s, color .12s; }
.wt-icon-btn:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-icon-btn:disabled { opacity: .4; cursor: default; }
.wt-search-wrap { flex: none; padding: 0 4px 6px; }
.wt-search { position: relative; display: flex; align-items: center; }
.wt-search-icon { position: absolute; left: 8px; top: 50%; transform: translateY(-50%); display: inline-flex; color: var(--wt-fg3); pointer-events: none; }
.wt-search-input { width: 100%; height: 30px; padding: 0 26px 0 25px; background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.08)); border: 1px solid transparent; border-radius: var(--wt-radius); color: var(--wt-fg); font: inherit; font-size: 12px; outline: none; }
.wt-search-input::placeholder { color: var(--wt-fg3); opacity: .85; }
.wt-search-input:focus { border-color: var(--wt-accent); background: transparent; }
.wt-search-input::-webkit-search-cancel-button { display: none; }
.wt-search-clear { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 20px; height: 20px; padding: 0; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 5px; background: transparent; color: var(--wt-fg3); cursor: pointer; }
.wt-search-clear:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-body { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 0 4px 12px; scrollbar-width: thin; }
.wt-body::-webkit-scrollbar { width: 6px; }
.wt-body::-webkit-scrollbar-thumb { background: var(--wt-border); border-radius: 3px; }
.wt-row { position: relative; display: flex; align-items: center; gap: 4px; min-height: 28px; padding: 0 4px; border-radius: var(--wt-radius); cursor: pointer; user-select: none; }
.wt-row:hover { background: var(--wt-hover); }
.wt-caret { flex: none; width: 14px; height: 14px; display: inline-flex; align-items: center; justify-content: center; color: var(--wt-fg3); transition: transform .12s ease; }
.wt-caret.open { transform: rotate(90deg); }
.wt-caret svg { width: 12px; height: 12px; }
.wt-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; }
.wt-folder-icon { flex: none; display: inline-flex; color: var(--wt-fg2); }
.wt-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-meta { flex: none; display: inline-flex; align-items: center; font-size: 10.5px; color: var(--wt-fg3); font-variant-numeric: tabular-nums; }
.wt-row-actions { flex: none; display: flex; align-items: center; gap: 0; opacity: 0; pointer-events: none; transition: opacity .12s ease; }
.wt-row:hover .wt-row-actions, .wt-row:focus-within .wt-row-actions { opacity: 1; pointer-events: auto; }
.wt-row-actions .wt-icon-btn { width: 22px; height: 22px; }
.wt-ws-group { display: contents; }
.wt-workspace { align-items: center; padding-top: 2px; padding-bottom: 2px; }
.wt-workspace-open { background: transparent; }
.wt-ws-content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.wt-ws-tags { display: flex; flex-wrap: wrap; gap: 2px; margin-bottom: 1px; }
.wt-chip { display: inline-flex; align-items: center; gap: 3px; max-width: 96px; height: 16px; padding: 0 5px; border: 1px solid var(--wt-border); border-radius: 999px; background: transparent; color: var(--wt-fg); font: inherit; font-size: 10px; line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: none; }
.wt-chip-small { height: 15px; padding: 0 4px; font-size: 9.5px; }
.wt-chip-button { cursor: pointer; max-width: 140px; }
.wt-chip-button:hover { filter: brightness(1.08); }
.wt-chip-selected { box-shadow: inset 0 0 0 1px currentColor; }
.wt-chip-dot { flex: none; width: 5px; height: 5px; border-radius: 50%; }
.wt-category { font-weight: 500; }
.wt-cat-body { display: flex; flex-direction: column; }
.wt-drop-hint { margin: 2px 4px 5px 22px; padding: 4px 8px; border: 1px dashed var(--wt-border); border-radius: var(--wt-radius); color: var(--wt-fg3); font-size: 10.5px; text-align: center; }
.wt-row.wt-drop-active { background: color-mix(in srgb, var(--wt-accent) 14%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wt-accent) 55%, transparent); }
.wt-dragging { opacity: .45; }
.wt-session { min-height: 26px; font-size: 12px; color: var(--wt-fg2); background: transparent; border: 0; width: 100%; text-align: left; font-family: inherit; }
.wt-session:hover { color: var(--wt-fg); background: var(--wt-hover); }
.wt-session-current { color: var(--wt-fg); font-weight: 500; background: color-mix(in srgb, var(--wt-accent) 11%, transparent); }
.wt-session-current::before { content: ''; position: absolute; left: 2px; top: 6px; bottom: 6px; width: 2px; border-radius: 1px; background: var(--wt-accent); }
.wt-session-icon { flex: none; width: 14px; height: 14px; display: inline-flex; align-items: center; justify-content: center; color: var(--wt-fg3); }
.wt-running { flex: none; width: 6px; height: 6px; margin: 0 4px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 2px rgba(34,197,94,.18); animation: wt-pulse 1.6s ease-in-out infinite; }
.wt-running-text { flex: none; font-size: 9.5px; color: #22c55e; }
@keyframes wt-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
.wt-more { align-self: flex-start; margin-top: 1px; margin-bottom: 2px; padding: 2px 6px; border: 0; border-radius: 4px; background: transparent; color: var(--wt-fg3); font: inherit; font-size: 11px; cursor: pointer; }
.wt-more:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 26px 12px; text-align: center; color: var(--wt-fg2); }
.wt-empty-icon { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; margin-bottom: 2px; border-radius: 10px; background: var(--wt-hover); color: var(--wt-fg2); }
.wt-empty-title { color: var(--wt-fg); font-weight: 600; font-size: 13px; }
.wt-empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 6px; }
.wt-rail { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 6px 0; }
.wt-rail .wt-icon-btn { width: 30px; height: 30px; }
.wt-toast-host { position: absolute; left: 8px; right: 8px; bottom: 8px; display: flex; justify-content: center; pointer-events: none; z-index: 20; }
.wt-toast { max-width: 100%; padding: 6px 10px; border-radius: 8px; border: 1px solid var(--wt-border); background: var(--dsw-alias-bg-layer-1, #26262c); color: var(--wt-fg); font-size: 11.5px; line-height: 1.4; box-shadow: 0 6px 22px rgba(0,0,0,.28); pointer-events: auto; overflow-wrap: anywhere; }
.wt-toast-error { border-color: rgba(239,68,68,.55); color: var(--dsw-alias-state-error-primary, #f87171); }

.wt-btn { flex: none; height: 28px; padding: 0 10px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; border: 1px solid var(--wt-border); border-radius: var(--wt-radius); background: transparent; color: var(--wt-fg); font: inherit; font-size: 12px; cursor: pointer; white-space: nowrap; }
.wt-btn:hover { background: var(--wt-hover); }
.wt-btn:disabled { opacity: .45; cursor: default; }
.wt-btn-primary { background: var(--wt-accent); border-color: transparent; color: #fff; }
.wt-btn-primary:hover { background: var(--wt-accent); filter: brightness(1.08); }
.wt-btn-danger { color: var(--dsw-alias-state-error-primary, #f87171); border-color: rgba(239,68,68,.45); }
.wt-btn-danger:hover { background: rgba(239,68,68,.1); }
.wt-push { margin-right: auto; }

.wt-modal-backdrop { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.44); }
.wt-modal { max-width: calc(100vw - 32px); max-height: min(82vh, 680px); display: flex; flex-direction: column; overflow: hidden; border-radius: 12px; border: 1px solid var(--wt-border); background: var(--dsw-alias-bg-layer-1, #232329); color: var(--wt-fg); font-size: 12.5px; line-height: 1.4; box-shadow: 0 18px 56px rgba(0,0,0,.4); }
.wt-modal-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px 8px; }
.wt-modal-title { font-size: 14px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-modal-body { min-height: 0; overflow-y: auto; padding: 4px 14px 12px; }
.wt-modal-foot { flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; padding: 10px 14px 12px; border-top: 1px solid var(--wt-border); }
.wt-form { display: flex; flex-direction: column; gap: 11px; }
.wt-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.wt-label { font-size: 11.5px; color: var(--wt-fg2); }
.wt-input, .wt-select, .wt-textarea { width: 100%; min-width: 0; padding: 6px 8px; border: 1px solid var(--wt-border); border-radius: 6px; background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.08)); color: var(--wt-fg); font: inherit; font-size: 12.5px; outline: none; }
.wt-input:focus, .wt-select:focus, .wt-textarea:focus { border-color: var(--wt-accent); }
.wt-select { height: 30px; padding-top: 0; padding-bottom: 0; }
.wt-textarea { min-height: 90px; resize: vertical; line-height: 1.45; }
.wt-code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; white-space: pre; }
.wt-hint { font-size: 11px; line-height: 1.5; color: var(--wt-fg3); }
.wt-error { padding: 6px 8px; border-radius: 6px; border: 1px solid rgba(239,68,68,.45); background: rgba(239,68,68,.09); color: var(--dsw-alias-state-error-primary, #f87171); font-size: 11.5px; overflow-wrap: anywhere; }
.wt-color-picker { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.wt-swatch { width: 18px; height: 18px; padding: 0; border: 2px solid transparent; border-radius: 50%; cursor: pointer; }
.wt-swatch.wt-selected { outline: 2px solid var(--wt-fg); outline-offset: 1px; }
.wt-color-input { flex: none; width: 26px; height: 24px; padding: 0; border: 1px solid var(--wt-border); border-radius: 5px; background: transparent; cursor: pointer; }
.wt-auto-chip { display: inline-flex; align-items: center; gap: 3px; height: 20px; padding: 0 6px; border: 1px solid var(--wt-border); border-radius: 999px; background: transparent; color: var(--wt-fg2); font: inherit; font-size: 10px; cursor: pointer; }
.wt-auto-chip.wt-selected { color: var(--wt-fg); border-color: var(--wt-fg2); }
.wt-auto-dot { width: 7px; height: 7px; border-radius: 50%; background: linear-gradient(135deg, #94a3b8, #e2e8f0); }
.wt-tag-picks { display: flex; flex-wrap: wrap; gap: 4px; min-height: 18px; max-height: 104px; overflow-y: auto; padding: 1px; }
.wt-tag-add { display: flex; align-items: center; gap: 5px; }
.wt-tag-add .wt-input { flex: 1; }
.wt-tag-list { display: flex; flex-direction: column; gap: 2px; max-height: 190px; overflow-y: auto; padding-right: 2px; }
.wt-tag-row { display: flex; align-items: center; gap: 5px; min-height: 28px; }
.wt-tag-row-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-tag-name-input { flex: 1; min-width: 0; }
.wt-divider { height: 1px; background: var(--wt-border); margin: 2px 0; }
.wt-inline-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.wt-section-title { font-size: 12.5px; font-weight: 600; color: var(--wt-fg); }
.wt-ws-summary { padding: 8px 10px; border: 1px solid var(--wt-border); border-radius: 8px; background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.06)); }
.wt-ws-summary-title { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-ws-summary-path { margin-top: 2px; font-size: 10.5px; color: var(--wt-fg3); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-tabs { display: flex; gap: 2px; margin-bottom: 10px; border-bottom: 1px solid var(--wt-border); }
.wt-tab { padding: 6px 10px; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--wt-fg2); font: inherit; font-size: 12.5px; cursor: pointer; margin-bottom: -1px; }
.wt-tab:hover { color: var(--wt-fg); }
.wt-tab-active { color: var(--wt-fg); border-bottom-color: var(--wt-accent); font-weight: 600; }
.wt-radio-row { display: flex; flex-direction: column; gap: 5px; }
.wt-radio { display: flex; align-items: flex-start; gap: 6px; font-size: 11.5px; color: var(--wt-fg2); line-height: 1.45; cursor: pointer; }
.wt-radio input { margin-top: 2px; accent-color: var(--wt-accent); }
@media (hover: none) {
  .wt-row-actions { opacity: 1; pointer-events: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .wt-caret, .wt-row-actions { transition: none; }
  .wt-running { animation: none; }
}
`

    /* ---------------------------------------------------------------- plugin */

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-workspace-tree', '')
          style.textContent = CSS
          document.head.appendChild(style)
          return () => style.remove()
        }, 'workspace-tree: styles')

        ctx.effect(() => {
          const removeZh = ctx.locale.register(NS, 'zh', ZH)
          const removeEn = ctx.locale.register(NS, 'en', EN)
          return () => { removeEn(); removeZh() }
        }, 'workspace-tree: dictionaries')

        ctx.slots.inject('sidebar.workspaces', () =>
          ctx.slots.register(
            {
              name: 'sidebar.workspaces',
              priority: -100,
              locale: NS,
            },
            props => h(WorkspaceTreeSlot, { ...props, appCtx: ctx })
          )
        )
      },
    }
  },
})
