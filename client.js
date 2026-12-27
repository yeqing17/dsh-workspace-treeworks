window.__ModuleLoader__.load({
  id: 'dsh-workspace-treeworks',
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
      settings: '设置', searchPlaceholder: '搜索工作区或备注',
      searchHint: '搜索工作区名称、路径或备注', clearSearch: '清除搜索',
      uncategorized: '未分类', emptyTitle: '还没有工作区', emptyHint: '添加一个本机目录作为工作区，或用虚拟分类整理已有工作区。',
      addFirstCategory: '新建分类', addFirstWorkspace: '添加工作区',
      newCategory: '新建分类', editCategory: '编辑分类', name: '名称', color: '颜色', parent: '父分类',
      rootOption: '顶层', auto: '自动', save: '保存', cancel: '取消', delete: '删除', deleteConfirm: '确认删除？',
      deleteWorkspace: '删除工作区', deleteWorkspaceDesc: '将把“{name}”从工作区列表中移除。文件夹与会话记录会保留，其会话将显示在“未分组”下。',
      deleteWorkspacePending: '正在删除工作区…', deleteWorkspaceFailed: '删除工作区失败',
      addWorkspaceToCategory: '添加工作区到此分类',
      addSubcategory: '添加子分类', edit: '编辑', newWorkspace: '工作区配置', editWorkspace: '配置工作区',
      reorderCategories: '调整分类顺序', reorderHint: '在主树中拖拽分类或用上下箭头调整顺序；拖到分类中间可移入其下级。工作区也可以拖拽排序或跨分类移动。',
      orderChanged: '顺序已调整',
      moveUp: '上移', moveDown: '下移', noCategories: '还没有分类，先新建一个分类。',
      category: '所属分类', note: '备注', notePlaceholder: '可选，用于搜索提示', settingsTitle: '工作区树设置',
      categoryColorStyle: '分类颜色样式', colorStyleDot: '圆点', colorStyleText: '文字颜色',
      colorStyleFill: '文字填充底色',
      categoryColorStyleHint: '选择分类颜色的显示方式：圆点、直接给分类文字上色，或给分类文字加填充底色。',
      folders: '工作区文件夹', folderHint: '第一个文件夹是主文件夹，新建会话从这里开始。', addFolder: '添加文件夹',
      mainFolder: '主文件夹', makeMainFolder: '设为主文件夹', removeFolder: '移除文件夹',
      folderDuplicate: '该文件夹已添加', folderPickFailed: '选择文件夹失败', folderOnlyOne: '至少保留一个文件夹',
      folderUnsupported: '当前 DSH 版本不支持在这里编辑工作区文件夹', folderSaveFailed: '保存文件夹失败',
      resetAll: '重置全部配置', resetAllConfirm: '确认重置？', resetAllHint: '会清空分类和工作区配置，不会删除真实工作区。',
      close: '关闭', dataHint: '数据保存在本机浏览器 localStorage，不会写入工作区本身。建议定期导出备份。',
      exportTitle: '导出 / 导入配置', exportTab: '导出', importTab: '导入',
      exportHint: '导出内容包含分类（含颜色）、每个工作区的备注，以及工作区路径映射。',
      copy: '复制', copied: '已复制到剪贴板', download: '下载 JSON', copyFailed: '复制失败，请手动选择文本复制',
      importHint: '粘贴 JSON 或选择导出的文件。导入时优先按工作区 ID 匹配；跨配置时按导出的路径匹配。',
      merge: '合并', mergeHint: '保留现有配置，导入内容覆盖同名项并追加新项。', replace: '替换', replaceHint: '用导入内容完全替换当前配置。',
      importBtn: '导入', chooseFile: '选择 JSON 文件', importDone: '导入完成', exportDone: '已开始下载导出文件',
      invalidJSON: 'JSON 解析失败', notFoundWorkspace: '未匹配到本机工作区', moreSessions: '更多会话',
      noResults: '没有匹配的工作区', noResultsHint: '试试更短的关键词。',
      dropToAssign: '松开以移动到「{name}」', dropHint: '把工作区拖到这里进行分类', emptyDropHint: '空的分类',
      openLatest: '打开最近会话', newSession: '新建会话', untitledWorkspace: '未命名工作区', untitledSession: '未命名会话',
      newSessionTitle: '新会话', running: '运行中', expandSidebar: '展开侧边栏', pickerUnavailable: '目录选择服务不可用',
      workspaceServiceUnavailable: '工作区服务不可用', workspaceAdded: '已添加工作区', categorySaved: '分类已保存',
      categoryDeleted: '分类已删除，内部工作区已上移', workspaceSaved: '工作区配置已保存', workspaceMoved: '已移动',
      resetDone: '配置已重置', nameRequired: '请输入名称',
      openFailed: '打开会话失败', importParseFailed: '导入文件格式无效',
      archiveFilter: '归档会话筛选', hideArchived: '隐藏已归档', showArchived: '显示已归档',
      onlyArchived: '仅看已归档', noArchived: '没有已归档的会话',
      noArchivedHint: '归档的会话会出现在这里；取消归档后可回到工作区列表。',
      showAllWorkspaces: '显示全部工作区', archivedNotOpenable: '已归档的会话不能直接打开，请先取消归档',
      archivedLabel: '已归档',
      timeNow: '刚刚', timeMinutes: '{n}分钟', timeHours: '{n}小时', timeDays: '{n}天',
      timeMonths: '{n}个月', timeYears: '{n}年',
    }
    const EN = {
      title: 'Workspaces', addCategory: 'New category', addWorkspace: 'Add workspace', transfer: 'Import / Export',
      settings: 'Settings', searchPlaceholder: 'Search workspaces or notes',
      searchHint: 'Search workspace names, paths or notes', clearSearch: 'Clear search',
      uncategorized: 'Uncategorized', emptyTitle: 'No workspaces yet', emptyHint: 'Add a local folder as a workspace, or organize existing workspaces with virtual categories.',
      addFirstCategory: 'New category', addFirstWorkspace: 'Add workspace',
      newCategory: 'New category', editCategory: 'Edit category', name: 'Name', color: 'Color', parent: 'Parent category',
      rootOption: 'Top level', auto: 'Auto', save: 'Save', cancel: 'Cancel', delete: 'Delete', deleteConfirm: 'Confirm delete?',
      deleteWorkspace: 'Delete workspace', deleteWorkspaceDesc: 'This removes “{name}” from the workspace list. The folder and session logs will be kept. Its sessions will appear under Ungrouped.',
      deleteWorkspacePending: 'Deleting workspace…', deleteWorkspaceFailed: 'Failed to delete workspace',
      addWorkspaceToCategory: 'Add workspace to this category',
      addSubcategory: 'Add subcategory', edit: 'Edit', newWorkspace: 'Workspace settings', editWorkspace: 'Configure workspace',
      reorderCategories: 'Reorder categories', reorderHint: 'Drag categories in the tree or use the arrows. Drop a category on another to nest it. Workspaces can also be dragged to reorder or move between categories.',
      orderChanged: 'Order updated',
      moveUp: 'Move up', moveDown: 'Move down', noCategories: 'No categories yet. Create one first.',
      category: 'Category', note: 'Note', notePlaceholder: 'Optional, used for search', settingsTitle: 'Workspace Tree settings',
      categoryColorStyle: 'Category color style', colorStyleDot: 'Color dot',
      colorStyleText: 'Text color', colorStyleFill: 'Filled text background',
      categoryColorStyleHint: 'Choose how category colors are shown: a dot, colored text, or a filled background behind the text.',
      folders: 'Workspace folders', folderHint: 'The first folder is the main folder where new sessions start.', addFolder: 'Add folder',
      mainFolder: 'Main', makeMainFolder: 'Set as main', removeFolder: 'Remove folder',
      folderDuplicate: 'That folder is already added', folderPickFailed: 'Failed to pick folder', folderOnlyOne: 'At least one folder is required',
      folderUnsupported: 'This DSH version does not support editing workspace folders here', folderSaveFailed: 'Failed to save folders',
      resetAll: 'Reset all settings', resetAllConfirm: 'Confirm reset?', resetAllHint: 'Clears categories and workspace settings without deleting real workspaces.',
      close: 'Close', dataHint: 'Data is stored in this browser localStorage, not in the workspaces themselves. Export regularly to back up.',
      exportTitle: 'Export / Import', exportTab: 'Export', importTab: 'Import',
      exportHint: 'The export contains categories (including colors), each workspace note, and a workspace path map.',
      copy: 'Copy', copied: 'Copied to clipboard', download: 'Download JSON', copyFailed: 'Copy failed; select the text and copy manually',
      importHint: 'Paste JSON or pick an exported file. Import matches workspace IDs first, then falls back to exported paths.',
      merge: 'Merge', mergeHint: 'Keep current settings, override matching entries and append new ones.', replace: 'Replace', replaceHint: 'Completely replace current settings with the import.',
      importBtn: 'Import', chooseFile: 'Choose JSON file', importDone: 'Import complete', exportDone: 'Export download started',
      invalidJSON: 'Invalid JSON', notFoundWorkspace: 'not matched to a local workspace', moreSessions: 'More sessions',
      noResults: 'No matching workspaces', noResultsHint: 'Try a shorter keyword.',
      dropToAssign: 'Drop to move to "{name}"', dropHint: 'Drag a workspace here to categorize it', emptyDropHint: 'Empty category',
      openLatest: 'Open latest session', newSession: 'New session', untitledWorkspace: 'Untitled workspace', untitledSession: 'Untitled session',
      newSessionTitle: 'New session', running: 'Running', expandSidebar: 'Expand sidebar', pickerUnavailable: 'Directory picker unavailable',
      workspaceServiceUnavailable: 'Workspace service unavailable', workspaceAdded: 'Workspace added', categorySaved: 'Category saved',
      categoryDeleted: 'Category deleted; its workspaces moved up', workspaceSaved: 'Workspace settings saved', workspaceMoved: 'Moved',
      resetDone: 'Settings reset', nameRequired: 'Please enter a name',
      openFailed: 'Failed to open session', importParseFailed: 'Invalid import file',
      archiveFilter: 'Archived session filter', hideArchived: 'Hide archived', showArchived: 'Show archived',
      onlyArchived: 'Archived only', noArchived: 'No archived sessions',
      noArchivedHint: 'Archived sessions appear here. Unarchive one to return it to the workspace list.',
      showAllWorkspaces: 'Show all workspaces', archivedNotOpenable: 'Archived sessions cannot be opened directly; unarchive it first',
      archivedLabel: 'Archived',
      timeNow: 'now', timeMinutes: '{n}min', timeHours: '{n}h', timeDays: '{n}d',
      timeMonths: '{n}mo', timeYears: '{n}y',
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

    function readableTextColor(value) {
      const color = normalizeColor(value) || '#3b82f6'
      const channels = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16) / 255)
        .map(channel => (channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4)))
      const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
      return luminance > 0.179 ? '#111827' : '#ffffff'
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

    function workspaceTitle(workspace, fallback) {
      const title = workspace && typeof workspace.title === 'string' ? workspace.title.trim() : ''
      return title || baseName(workspace && workspace.path) || fallback
    }

    function defaultWorkspaceConfig() {
      return { categoryId: null, note: '', collapsed: true, showAll: false, order: null }
    }

    function defaultState() {
      return { version: 1, categories: [], workspaces: {}, prefs: {
        uncategorizedCollapsed: false, archivedFilter: 'default', categoryColorStyle: 'dot',
      } }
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

      if (raw.workspaces !== undefined && raw.workspaces !== null) {
        if (!isPlainObject(raw.workspaces)) return fail('workspaces 必须是对象')
        for (const [workspaceId, value] of Object.entries(raw.workspaces)) {
          if (!isPlainObject(value)) return fail('工作区配置格式无效：' + workspaceId)
          let categoryId = null
          if (typeof value.categoryId === 'string' && value.categoryId) {
            if (byId.has(value.categoryId)) categoryId = value.categoryId
            else if (strict) return fail('工作区配置引用了不存在的分类：' + value.categoryId)
          }
          out.workspaces[workspaceId] = {
            categoryId,
            note: typeof value.note === 'string' ? value.note : '',
            collapsed: value.collapsed !== false,
            showAll: value.showAll === true,
            order: Number.isFinite(value.order) ? value.order : null,
          }
        }
      }

      if (isPlainObject(raw.prefs)) {
        out.prefs.uncategorizedCollapsed = raw.prefs.uncategorizedCollapsed === true
        out.prefs.archivedFilter = raw.prefs.archivedFilter === 'show' || raw.prefs.archivedFilter === 'only'
          ? raw.prefs.archivedFilter : 'default'
        out.prefs.categoryColorStyle = raw.prefs.categoryColorStyle === 'text' || raw.prefs.categoryColorStyle === 'fill'
          ? raw.prefs.categoryColorStyle : 'dot'
      }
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

    function moveCategory(categories, categoryId, direction) {
      const target = (categories || []).find(category => category.id === categoryId)
      if (!target) return categories
      const parentKey = target.parentId || null
      const siblings = categories
        .filter(category => (category.parentId || null) === parentKey)
        .sort((a, b) => (a.order - b.order) || a.name.localeCompare(b.name))
      const index = siblings.findIndex(category => category.id === categoryId)
      const swapIndex = index + direction
      if (index < 0 || swapIndex < 0 || swapIndex >= siblings.length) return categories
      const reordered = siblings.slice()
      const moved = reordered[index]
      reordered[index] = reordered[swapIndex]
      reordered[swapIndex] = moved
      const orderById = new Map(reordered.map((category, position) => [category.id, position]))
      return categories.map(category => (
        orderById.has(category.id) ? { ...category, order: orderById.get(category.id) } : category
      ))
    }

    function compareCategories(a, b) {
      return (a.order - b.order) || a.name.localeCompare(b.name)
    }

    function placeCategory(categories, categoryId, parentId, index) {
      const dragged = categories.find(category => category.id === categoryId)
      if (!dragged) return categories
      const oldParent = dragged.parentId || null
      const newParent = parentId || null
      if (newParent && subtreeIds(categories, dragged.id).has(newParent)) return categories
      const siblings = categories
        .filter(category => category.id !== categoryId && (category.parentId || null) === newParent)
        .sort(compareCategories)
      const at = Math.max(0, Math.min(siblings.length, index))
      const moved = { ...dragged, parentId: newParent }
      const reordered = [...siblings.slice(0, at), moved, ...siblings.slice(at)]
      const orderById = new Map(reordered.map((category, position) => [category.id, position]))
      if (oldParent !== newParent) {
        const oldSiblings = categories
          .filter(category => category.id !== categoryId && (category.parentId || null) === oldParent)
          .sort(compareCategories)
        oldSiblings.forEach((category, position) => orderById.set(category.id, position))
      }
      return categories.map(category => {
        if (category.id === categoryId) return { ...category, parentId: newParent, order: orderById.get(category.id) }
        return orderById.has(category.id) ? { ...category, order: orderById.get(category.id) } : category
      })
    }

    function moveCategoryRelative(categories, categoryId, targetId, position) {
      if (!categoryId || !targetId || categoryId === targetId) return categories
      const dragged = categories.find(category => category.id === categoryId)
      const target = categories.find(category => category.id === targetId)
      if (!dragged || !target) return categories
      if (subtreeIds(categories, categoryId).has(targetId)) return categories
      if (position === 'inside') {
        const children = categories
          .filter(category => category.id !== categoryId && (category.parentId || null) === targetId)
          .sort(compareCategories)
        return placeCategory(categories, categoryId, targetId, children.length)
      }
      const parentId = target.parentId || null
      const siblings = categories
        .filter(category => category.id !== categoryId && (category.parentId || null) === parentId)
        .sort(compareCategories)
      let index = siblings.findIndex(category => category.id === targetId)
      if (index < 0) return categories
      if (position === 'after') index += 1
      return placeCategory(categories, categoryId, parentId, index)
    }

    function moveCategoryToRootEnd(categories, categoryId) {
      const roots = categories
        .filter(category => category.id !== categoryId && (category.parentId || null) === null)
        .sort(compareCategories)
      return placeCategory(categories, categoryId, null, roots.length)
    }

    function workspaceConfigOf(state, workspaceId) {
      return { ...defaultWorkspaceConfig(), ...(state.workspaces[workspaceId] || {}) }
    }

    function workspaceCategoryId(state, workspaceId) {
      const cfg = workspaceConfigOf(state, workspaceId)
      return cfg.categoryId && state.categories.some(category => category.id === cfg.categoryId) ? cfg.categoryId : null
    }

    function sortedWorkspaceIds(state, workspaces, categoryId, excludeId) {
      const nativeIndex = new Map(workspaces.map((workspace, index) => [workspace.workspaceId, index]))
      const ids = workspaces.map(workspace => workspace.workspaceId).filter(workspaceId => (
        workspaceId !== excludeId && workspaceCategoryId(state, workspaceId) === categoryId
      ))
      ids.sort((a, b) => {
        const oa = workspaceConfigOf(state, a).order
        const ob = workspaceConfigOf(state, b).order
        const hasA = Number.isFinite(oa)
        const hasB = Number.isFinite(ob)
        if (hasA && hasB) return (oa - ob) || (nativeIndex.get(a) - nativeIndex.get(b))
        if (hasA) return -1
        if (hasB) return 1
        return nativeIndex.get(a) - nativeIndex.get(b)
      })
      return ids
    }

    function moveWorkspaceOrder(state, workspaces, draggedId, targetCategoryId, targetWorkspaceId, position) {
      if (!draggedId || !workspaces.some(workspace => workspace.workspaceId === draggedId)) return state
      const targetCategory = targetCategoryId && state.categories.some(category => category.id === targetCategoryId)
        ? targetCategoryId : null
      const sourceCategory = workspaceCategoryId(state, draggedId)
      const targetBase = sortedWorkspaceIds(state, workspaces, targetCategory, draggedId)
      let insertAt = targetBase.length
      if (targetWorkspaceId && targetWorkspaceId !== draggedId) {
        const targetIndex = targetBase.indexOf(targetWorkspaceId)
        if (targetIndex >= 0) insertAt = targetIndex + (position === 'after' ? 1 : 0)
      }
      const targetList = [...targetBase.slice(0, insertAt), draggedId, ...targetBase.slice(insertAt)]
      const updates = {}
      targetList.forEach((workspaceId, order) => {
        const cfg = workspaceConfigOf(state, workspaceId)
        updates[workspaceId] = {
          ...cfg,
          categoryId: targetCategory,
          collapsed: cfg.collapsed,
          order,
        }
      })
      if (sourceCategory !== targetCategory) {
        sortedWorkspaceIds(state, workspaces, sourceCategory, draggedId).forEach((workspaceId, order) => {
          if (!updates[workspaceId]) updates[workspaceId] = { ...workspaceConfigOf(state, workspaceId), order }
        })
      }
      return { ...state, workspaces: { ...state.workspaces, ...updates } }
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
      const parts = [workspace.title || '', workspace.path || '', cfg.note || '']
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

    function sessionVisible(session, archivedSet, currentId, archivedFilter) {
      if (!session) return false
      if (session.origin === 'subagent' || session.origin === 'side') return false
      if (session.blank === true && session.id !== currentId) return false
      const archived = !!(archivedSet && archivedSet.has(session.id))
      if (archivedFilter === 'only') return archived
      if (archivedFilter === 'show') return true
      return !archived
    }

    function timestampMs(value) {
      if (typeof value === 'number' && Number.isFinite(value)) return value < 1e12 ? value * 1000 : value
      if (typeof value !== 'string') return NaN
      const trimmed = value.trim()
      if (!trimmed) return NaN
      if (/^\d+$/.test(trimmed)) {
        const numeric = Number(trimmed)
        return numeric < 1e12 ? numeric * 1000 : numeric
      }
      return Date.parse(trimmed)
    }

    function relativeTimeLabel(value, now, t) {
      const at = timestampMs(value)
      if (!Number.isFinite(at)) return ''
      const MIN = 60000
      const HOUR = 60 * MIN
      const DAY = 24 * HOUR
      const MONTH = 30 * DAY
      const YEAR = 365 * DAY
      const diff = Math.max(0, now - at)
      if (diff < MIN) return t('timeNow')
      let key = 'timeMinutes'
      let n = Math.floor(diff / MIN)
      if (diff >= YEAR) { key = 'timeYears'; n = Math.floor(diff / YEAR) }
      else if (diff >= MONTH) { key = 'timeMonths'; n = Math.floor(diff / MONTH) }
      else if (diff >= DAY) { key = 'timeDays'; n = Math.floor(diff / DAY) }
      else if (diff >= HOUR) { key = 'timeHours'; n = Math.floor(diff / HOUR) }
      return String(t(key)).replace('{n}', String(n))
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
      sort: ['M5 3v10', 'M2.5 10.5L5 13l2.5-2.5', 'M11 13V3', 'M8.5 5.5L11 3l2.5 2.5'],
      up: ['M3.5 10L8 5.5 12.5 10'],
      down: ['M3.5 6L8 10.5 12.5 6'],
      edit: ['M3 13l3.5-.8 6.8-6.8-2.7-2.7L3.8 9.5z', 'M9.6 3.7l2.7 2.7'],
      play: ['M5 3.5l8 4.5-8 4.5z'],
      trash: ['M3 5h10', 'M6 5V3.5h4V5', 'M4.5 5l.6 8h5.8l.6-8', 'M7 7.5v3.5', 'M9 7.5v3.5'],
      copy: ['M6 6h7v7H6z', 'M3.5 10V3.5h7'],
      download: ['M8 2.5v8', 'M5 8l3 3 3-3', 'M3.5 13h9'],
      upload: ['M8 11V3', 'M5 6l3-3 3 3', 'M3.5 13h9'],
      inbox: ['M2.5 9.5h3l1 2h3l1-2h3v3.5h-11z', 'M2.5 9.5l2-6h7l2 6'],
      refresh: ['M13 8a5 5 0 1 1-1.5-3.6', 'M13 2.5v3h-3'],
      expand: ['M6 3l5 5-5 5'],
      session: ['M3 4.5h10v6H7.5L5 12.5v-2H3z'],
      archive: ['M2.5 5.5h11v8h-11z', 'M2 2.5h12v3H2z', 'M6 8.5h4'],
      check: ['M3.5 8.5l3 3 6-7'],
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

    function ColorPalette({ value, onChange, label }) {
      const selected = value || ''
      return h('div', { className: 'wt-color-picker' },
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
            workspaces[id] = cfg.categoryId === target.id
              ? { ...cfg, categoryId: fallbackParent, order: null }
              : cfg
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
            h(ColorPalette, { value: color, onChange: setColor, label: t('color') })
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

    function WorkspaceModal({ workspaceId, initialCategoryId, workspacePath, workspaceTitle: initialWorkspaceTitle, isNew }) {
      const app = useApp()
      const { state, setState, t, setModal, notify, workspaces, appCtx } = app
      const workspace = workspaces.find(item => item.workspaceId === workspaceId)
      const cfg = { ...defaultWorkspaceConfig(), ...(state.workspaces[workspaceId] || {}) }
      const options = useMemo(() => categorySelectOptions(state.categories, null), [state.categories])
      const initialCategory = typeof initialCategoryId === 'string' ? initialCategoryId : (cfg.categoryId || '')
      const [categoryId, setCategoryId] = useState(initialCategory && state.categories.some(category => category.id === initialCategory) ? initialCategory : '')
      const [note, setNote] = useState(cfg.note || '')
      const workspaceService = appCtx.get('workspaces')
      const environmentSource = workspaceService && workspaceService.environments
      const environmentId = workspace && workspace.defaultEnvironmentId
      let environment = null
      if (environmentId && environmentSource && typeof environmentSource.getSnapshot === 'function') {
        try {
          const environments = environmentSource.getSnapshot()
          environment = Array.isArray(environments) ? environments.find(item => item.environmentId === environmentId) : null
        } catch (error) { environment = null }
      }
      const savedFolders = environment && Array.isArray(environment.resources)
        ? environment.resources
          .filter(resource => resource && resource.kind === 'dir' && typeof resource.path === 'string' && resource.path)
          .map(resource => ({ kind: 'dir', path: resource.path }))
        : []
      const fallbackPath = (workspace && workspace.path) || workspacePath || ''
      const initialFolders = savedFolders.length ? savedFolders : (fallbackPath ? [{ kind: 'dir', path: fallbackPath }] : [])
      const initialFolderKey = initialFolders.map(folder => pathKey(folder.path)).join('\n')
      const canEditFolders = Boolean(environmentId && workspaceService && typeof workspaceService.updateEnvironment === 'function')
      const [folders, setFolders] = useState(initialFolders)
      const [saving, setSaving] = useState(false)

      const addFolder = async () => {
        const service = appCtx.get('uiWorkspace')
        if (!service || typeof service.pickDirectory !== 'function') { notify(t('pickerUnavailable'), 'error'); return }
        try {
          const picked = await service.pickDirectory()
          if (!picked) return
          if (folders.some(folder => pathKey(folder.path) === pathKey(picked))) {
            notify(t('folderDuplicate'), 'error')
            return
          }
          setFolders(prev => prev.some(folder => pathKey(folder.path) === pathKey(picked))
            ? prev
            : [...prev, { kind: 'dir', path: picked }])
        } catch (error) {
          notify(t('folderPickFailed') + ': ' + String((error && error.message) || error), 'error')
        }
      }

      const setMainFolder = folderPath => {
        setFolders(prev => {
          const picked = prev.find(folder => pathKey(folder.path) === pathKey(folderPath))
          return picked ? [picked, ...prev.filter(folder => folder !== picked)] : prev
        })
      }

      const removeFolder = folderPath => {
        setFolders(prev => prev.length > 1
          ? prev.filter(folder => pathKey(folder.path) !== pathKey(folderPath))
          : prev)
      }

      const save = async () => {
        if (saving) return
        const nextFolders = folders.map(folder => ({ kind: 'dir', path: folder.path }))
        const foldersChanged = folders.map(folder => pathKey(folder.path)).join('\n') !== initialFolderKey
        if (foldersChanged) {
          if (!canEditFolders) { notify(t('folderUnsupported'), 'error'); return }
          setSaving(true)
          try {
            await workspaceService.updateEnvironment(environmentId, nextFolders)
            const uiService = appCtx.get('uiWorkspace')
            if (uiService && typeof uiService.realignBlank === 'function') uiService.realignBlank(workspaceId)
          } catch (error) {
            setSaving(false)
            notify(t('folderSaveFailed') + ': ' + String((error && error.message) || error), 'error')
            return
          }
          setSaving(false)
        }
        const selectedCategoryId = categoryId || null
        setState(prev => {
          const previousCategoryId = workspaceCategoryId(prev, workspaceId)
          const base = {
            ...prev,
            workspaces: {
              ...prev.workspaces,
              [workspaceId]: {
                ...defaultWorkspaceConfig(),
                ...(prev.workspaces[workspaceId] || {}),
                note: note.trim(),
              },
            },
          }
          const moved = previousCategoryId === selectedCategoryId
            ? { ...base, workspaces: { ...base.workspaces, [workspaceId]: { ...base.workspaces[workspaceId], categoryId: selectedCategoryId } } }
            : moveWorkspaceOrder(base, workspaces, workspaceId, selectedCategoryId, null, 'inside')
          return {
            ...moved,
            categories: selectedCategoryId
              ? moved.categories.map(category => category.id === selectedCategoryId ? { ...category, collapsed: false } : category)
              : moved.categories,
          }
        })
        notify(t('workspaceSaved'))
        setModal(null)
      }

      const title = workspace
        ? workspaceTitle(workspace, initialWorkspaceTitle || t('untitledWorkspace'))
        : (initialWorkspaceTitle || baseName(workspacePath) || t('untitledWorkspace'))
      const displayPath = folders.length ? folders[0].path : ((workspace && workspace.path) || workspacePath || '')
      return h(Modal, {
        title: isNew ? t('newWorkspace') : t('editWorkspace'), onClose: () => { if (!saving) setModal(null) }, width: '460px',
        footer: h(Fragment, null,
          h('span', { className: 'wt-push' }),
          h(Button, { onClick: () => { if (!saving) setModal(null) }, disabled: saving }, t('cancel')),
          h(Button, { variant: 'primary', onClick: save, disabled: saving }, t('save'))
        ),
      },
        h('div', { className: 'wt-form' },
          h('div', { className: 'wt-ws-summary' },
            h('div', { className: 'wt-ws-summary-title' }, title),
            h('div', { className: 'wt-ws-summary-path', title: displayPath }, displayPath)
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
            h('span', { className: 'wt-label' }, t('folders')),
            h('div', { className: 'wt-folder-list', role: 'list' },
              folders.map((folder, index) => {
                const main = index === 0
                const only = folders.length === 1
                return h('div', {
                  className: 'wt-folder-row', role: 'listitem', key: pathKey(folder.path) + ':' + index, title: folder.path,
                },
                  h('span', { className: 'wt-folder-icon', 'aria-hidden': 'true' }, h(Icon, { name: 'folder', size: 14 })),
                  h('span', { className: 'wt-folder-path' }, folder.path),
                  main
                    ? h('span', { className: 'wt-folder-main' }, t('mainFolder'))
                    : h('button', {
                      type: 'button', className: 'wt-folder-action', disabled: saving || !canEditFolders,
                      onClick: () => setMainFolder(folder.path),
                    }, t('makeMainFolder')),
                  h('button', {
                    type: 'button', className: 'wt-folder-remove',
                    'aria-label': t('removeFolder') + ': ' + folder.path,
                    title: only ? t('folderOnlyOne') : t('removeFolder'),
                    disabled: saving || only || !canEditFolders,
                    onClick: () => removeFolder(folder.path),
                  }, h(Icon, { name: 'x', size: 12 }))
                )
              })
            ),
            h('button', {
              type: 'button', className: 'wt-add-folder', disabled: saving || !canEditFolders, onClick: addFolder,
            }, h(Icon, { name: 'plus', size: 13 }), t('addFolder')),
            h('div', { className: 'wt-hint' }, canEditFolders ? t('folderHint') : t('folderUnsupported'))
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
      const [resetConfirm, setResetConfirm] = useState(false)
      const setColorStyle = value => setState(prev => ({
        ...prev, prefs: { ...prev.prefs, categoryColorStyle: value },
      }))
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
          h('div', { className: 'wt-field' },
            h('span', { className: 'wt-label' }, t('categoryColorStyle')),
            h('select', {
              className: 'wt-select', 'aria-label': t('categoryColorStyle'),
              value: state.prefs.categoryColorStyle || 'dot',
              onChange: event => setColorStyle(event.target.value),
            },
              h('option', { value: 'dot' }, t('colorStyleDot')),
              h('option', { value: 'text' }, t('colorStyleText')),
              h('option', { value: 'fill' }, t('colorStyleFill'))
            ),
            h('div', { className: 'wt-hint' }, t('categoryColorStyleHint'))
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

    /* ------------------------------------------------------ category order modal */

    function CategoryOrderModal() {
      const app = useApp()
      const { state, setState, t, setModal } = app
      const tree = useMemo(() => buildTree(state.categories), [state.categories])
      const move = (categoryId, direction) => setState(prev => ({
        ...prev,
        categories: moveCategory(prev.categories, categoryId, direction),
      }))
      const renderNode = (node, depth, siblings, index) => h('div', { key: node.id, className: 'wt-order-group' },
        h('div', { className: 'wt-order-row', style: { paddingLeft: (8 + depth * 16) + 'px' } },
          h('span', { className: 'wt-dot', style: { background: node.color } }),
          h('span', { className: 'wt-order-name', title: node.name }, node.name),
          h('div', { className: 'wt-order-actions' },
            h(IconBtn, {
              icon: 'up', title: t('moveUp'), disabled: index === 0,
              onClick: () => move(node.id, -1),
            }),
            h(IconBtn, {
              icon: 'down', title: t('moveDown'), disabled: index === siblings.length - 1,
              onClick: () => move(node.id, 1),
            })
          )
        ),
        node.children.map((child, childIndex) => renderNode(child, depth + 1, node.children, childIndex))
      )

      return h(Modal, {
        title: t('reorderCategories'), onClose: () => setModal(null), width: '420px',
        footer: h(Button, { onClick: () => setModal(null) }, t('close')),
      },
        h('div', { className: 'wt-hint wt-order-hint' }, t('reorderHint')),
        tree.length === 0
          ? h('div', { className: 'wt-hint' }, t('noCategories'))
          : h('div', { className: 'wt-order-list' },
              tree.map((node, index) => renderNode(node, 0, tree, index))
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
      const { t, currentId, openSession, archivedSet, triggerProps, now } = app
      const title = ((session.displayTitle || session.title) && String(session.displayTitle || session.title).trim())
        || (session.blank ? t('newSessionTitle') : t('untitledSession'))
      const running = session.running === true || session.status === 'running' || session.state === 'running'
      const archived = !!(archivedSet && archivedSet.has(session.id))
      const timeText = running ? '' : relativeTimeLabel(session.updatedAt || session.createdAt, now, t)
      const menuTrigger = triggerProps
        ? triggerProps(session.blank ? undefined : { kind: 'session', value: { sessionId: session.id, displayTitle: title } })
        : undefined
      return h('button', {
        type: 'button',
        className: 'wt-row wt-session'
          + (session.id === currentId ? ' wt-session-current' : '')
          + (archived ? ' wt-session-archived' : ''),
        style: { paddingLeft: (8 + (workspaceDepth + 1) * 14) + 'px' },
        title,
        'aria-current': session.id === currentId ? 'true' : undefined,
        'aria-description': archived ? t('archivedNotOpenable') : undefined,
        onClick: () => openSession(session.id),
        ...(menuTrigger || {}),
      },
        running
          ? h('span', { className: 'wt-running', title: t('running') })
          : h('span', { className: 'wt-session-icon' }, h(Icon, { name: 'session', size: 12 })),
        h('span', { className: 'wt-name' }, title),
        running
          ? h('span', { className: 'wt-running-text' }, t('running'))
          : (timeText ? h('span', { className: 'wt-session-time' }, timeText) : null)
      )
    }

    /* ---------------------------------------------------------- workspace row */

    function WorkspaceRow({ workspace, depth }) {
      const app = useApp()
      const { state, setState, t, sessions, archivedSet, currentId, notify,
        openWorkspace, startSession, setModal, moveWorkspace, dragWorkspaceId, setDragWorkspaceId,
        archivedFilter, triggerProps } = app
      const [dropPos, setDropPos] = useState(null)
      const cfg = { ...defaultWorkspaceConfig(), ...(state.workspaces[workspace.workspaceId] || {}) }
      const sessionList = []
      if (Array.isArray(workspace.sessionIds) && sessions.byId) {
        for (const id of workspace.sessionIds) {
          const session = sessions.byId[id]
          if (sessionVisible(session, archivedSet, currentId, archivedFilter)) sessionList.push(session)
        }
      }
      const shown = cfg.showAll ? sessionList : sessionList.slice(0, SESSION_LIMIT)
      const hiddenCount = sessionList.length - shown.length
      const title = workspaceTitle(workspace, t('untitledWorkspace'))
      const menuTrigger = triggerProps
        ? triggerProps({
            kind: 'workspace',
            value: { workspaceId: workspace.workspaceId, path: workspace.path || '', displayTitle: title },
          })
        : undefined

      const patch = changes => setState(prev => {
        const previous = prev.workspaces[workspace.workspaceId] || defaultWorkspaceConfig()
        return { ...prev, workspaces: { ...prev.workspaces, [workspace.workspaceId]: { ...defaultWorkspaceConfig(), ...previous, ...changes } } }
      })

      const startDrag = event => {
        if (event.target && typeof event.target.closest === 'function' && event.target.closest('button')) {
          event.preventDefault()
          return
        }
        setDragWorkspaceId(workspace.workspaceId)
        try {
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', workspace.workspaceId)
        } catch (error) { /* dataTransfer can be unavailable in synthetic events */ }
      }
      const endDrag = () => { setDragWorkspaceId(null); setDropPos(null) }
      const dragOver = event => {
        if (!dragWorkspaceId || dragWorkspaceId === workspace.workspaceId) return
        event.preventDefault()
        event.stopPropagation()
        try { event.dataTransfer.dropEffect = 'move' } catch (error) { /* ignore */ }
        const rect = event.currentTarget.getBoundingClientRect()
        const next = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
        if (dropPos !== next) setDropPos(next)
      }
      const dragLeave = event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDropPos(null)
      }
      const drop = event => {
        if (!dragWorkspaceId || dragWorkspaceId === workspace.workspaceId) return
        event.preventDefault()
        event.stopPropagation()
        let position = dropPos
        if (!position) {
          const rect = event.currentTarget.getBoundingClientRect()
          position = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
        }
        const targetCategoryId = cfg.categoryId && state.categories.some(category => category.id === cfg.categoryId)
          ? cfg.categoryId : null
        moveWorkspace(dragWorkspaceId, targetCategoryId, workspace.workspaceId, position)
        setDragWorkspaceId(null)
        setDropPos(null)
        notify(t('orderChanged'))
      }

      return h('div', { className: 'wt-ws-group' },
        h('div', {
          className: 'wt-row wt-workspace' + (cfg.collapsed ? '' : ' wt-workspace-open')
            + (dragWorkspaceId === workspace.workspaceId ? ' wt-dragging' : '')
            + (dropPos === 'before' ? ' wt-drop-before' : '')
            + (dropPos === 'after' ? ' wt-drop-after' : ''),
          style: { paddingLeft: (8 + depth * 14) + 'px' },
          title: workspace.path || title,
          draggable: true,
          onDragStart: startDrag,
          onDragEnd: endDrag,
          onDragOver: dragOver,
          onDragLeave: dragLeave,
          onDrop: drop,
          onClick: () => patch({ collapsed: !cfg.collapsed }),
          ...(menuTrigger || {}),
        },
          h('span', { className: 'wt-caret' + (cfg.collapsed ? '' : ' open') }, h(Icon, { name: 'chevron' })),
          h('span', { className: 'wt-folder-icon' }, h(Icon, { name: 'folder' })),
          h('div', { className: 'wt-ws-content' },
            h('span', { className: 'wt-name' }, title)
          ),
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
        dragCategoryId, setDragCategoryId, notify, setModal, addWorkspaceToCategory, moveWorkspace } = app
      const [dropPos, setDropPos] = useState(null)
      const workspaces = grouped.get(node.id) || []
      const count = subtreeCounts.get(node.id) || 0
      if (filterActive && count === 0) return null
      const colorStyle = state.prefs.categoryColorStyle || 'dot'

      const toggle = () => setState(prev => ({
        ...prev,
        categories: prev.categories.map(category => category.id === node.id ? { ...category, collapsed: !category.collapsed } : category),
      }))
      const startDrag = event => {
        if (event.target && typeof event.target.closest === 'function' && event.target.closest('button')) {
          event.preventDefault()
          return
        }
        setDragCategoryId(node.id)
        try {
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', 'category:' + node.id)
        } catch (error) { /* dataTransfer can be unavailable in synthetic events */ }
      }
      const endDrag = () => { setDragCategoryId(null); setDropPos(null) }
      const drop = event => {
        event.preventDefault()
        event.stopPropagation()
        const position = dropPos
        setDropPos(null)
        if (dragWorkspaceId) {
          moveWorkspace(dragWorkspaceId, node.id, null, 'inside')
          setState(prev => ({
            ...prev,
            categories: prev.categories.map(category => category.id === node.id ? { ...category, collapsed: false } : category),
          }))
          setDragWorkspaceId(null)
          notify(t('workspaceMoved') + ' → ' + node.name)
          return
        }
        if (!dragCategoryId || dragCategoryId === node.id) return
        const targetPosition = position || 'inside'
        setState(prev => {
          const categories = moveCategoryRelative(prev.categories, dragCategoryId, node.id, targetPosition)
          if (categories === prev.categories) return prev
          return {
            ...prev,
            categories: categories.map(category => (
              targetPosition === 'inside' && category.id === node.id ? { ...category, collapsed: false } : category
            )),
          }
        })
        setDragCategoryId(null)
        notify(t('orderChanged'))
      }
      const dragOver = event => {
        if (!dragWorkspaceId && !dragCategoryId) return
        if (dragCategoryId === node.id) return
        event.preventDefault()
        event.stopPropagation()
        try { event.dataTransfer.dropEffect = 'move' } catch (error) { /* ignore */ }
        if (dragWorkspaceId) {
          if (dropPos !== 'inside') setDropPos('inside')
          return
        }
        const rect = event.currentTarget.getBoundingClientRect()
        const ratio = rect.height > 0 ? (event.clientY - rect.top) / rect.height : 0.5
        const next = ratio < 0.28 ? 'before' : ratio > 0.72 ? 'after' : 'inside'
        if (dropPos !== next) setDropPos(next)
      }
      const dragLeave = event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDropPos(null)
      }
      const dragClass = dropPos === 'before' ? ' wt-drop-before' : dropPos === 'after' ? ' wt-drop-after' : dropPos === 'inside' ? ' wt-drop-active' : ''

      return h('div', { className: 'wt-cat', 'data-category-id': node.id },
        h('div', {
          className: 'wt-row wt-category' + dragClass,
          style: { paddingLeft: (8 + depth * 14) + 'px' },
          draggable: true,
          onDragStart: startDrag,
          onDragEnd: endDrag,
          onClick: toggle,
          onDragOver: dragOver,
          onDragLeave: dragLeave,
          onDrop: drop,
        },
          h('span', { className: 'wt-caret' + (node.collapsed ? '' : ' open') }, h(Icon, { name: 'chevron' })),
          colorStyle === 'dot' ? h('span', { className: 'wt-dot', style: { background: node.color } }) : null,
          colorStyle === 'text'
            ? h('span', { className: 'wt-name wt-cat-text', style: { color: node.color }, title: node.name }, node.name)
            : colorStyle === 'fill'
              ? h('span', {
                  className: 'wt-name wt-cat-fill',
                  style: { background: node.color, color: readableTextColor(node.color) },
                  title: node.name,
                }, node.name)
              : h('span', { className: 'wt-name', title: node.name }, node.name),
          node.collapsed ? h('span', { className: 'wt-meta' }, String(count)) : null,
          h('div', { className: 'wt-row-actions' },
            h(IconBtn, { icon: 'folderPlus', title: t('addWorkspaceToCategory'), onClick: () => addWorkspaceToCategory(node.id) }),
            h(IconBtn, { icon: 'plus', title: t('addSubcategory'), onClick: () => setModal({ type: 'category', parentId: node.id }) }),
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
      const { state, setState, t, dragWorkspaceId, setDragWorkspaceId, dragCategoryId, setDragCategoryId,
        notify, filterActive, moveWorkspace } = app
      const [dropPos, setDropPos] = useState(null)
      if (filterActive && workspaces.length === 0) return null
      const collapsed = state.prefs.uncategorizedCollapsed === true
      const toggle = () => setState(prev => ({
        ...prev, prefs: { ...prev.prefs, uncategorizedCollapsed: !(prev.prefs.uncategorizedCollapsed === true) },
      }))
      const drop = event => {
        event.preventDefault()
        event.stopPropagation()
        setDropPos(null)
        if (dragWorkspaceId) {
          moveWorkspace(dragWorkspaceId, null, null, 'inside')
          setState(prev => ({ ...prev, prefs: { ...prev.prefs, uncategorizedCollapsed: false } }))
          setDragWorkspaceId(null)
          notify(t('workspaceMoved') + ' → ' + t('uncategorized'))
          return
        }
        if (!dragCategoryId) return
        setState(prev => {
          const categories = moveCategoryToRootEnd(prev.categories, dragCategoryId)
          if (categories === prev.categories) return prev
          return { ...prev, categories, prefs: { ...prev.prefs, uncategorizedCollapsed: false } }
        })
        setDragCategoryId(null)
        notify(t('orderChanged'))
      }
      const dragOver = event => {
        if (!dragWorkspaceId && !dragCategoryId) return
        event.preventDefault()
        event.stopPropagation()
        try { event.dataTransfer.dropEffect = 'move' } catch (error) { /* ignore */ }
        if (dropPos !== 'inside') setDropPos('inside')
      }
      const dragLeave = event => { if (!event.currentTarget.contains(event.relatedTarget)) setDropPos(null) }
      return h('div', { className: 'wt-cat wt-cat-uncategorized' },
        h('div', {
          className: 'wt-row wt-category wt-uncat-row' + (dropPos === 'inside' ? ' wt-drop-active' : ''),
          style: { paddingLeft: '8px' },
          onClick: toggle, onDragOver: dragOver, onDragLeave: dragLeave, onDrop: drop,
        },
          h('span', { className: 'wt-caret' + (collapsed ? '' : ' open') }, h(Icon, { name: 'chevron' })),
          h('span', { className: 'wt-folder-icon' }, h(Icon, { name: 'inbox' })),
          h('span', { className: 'wt-name' }, t('uncategorized')),
          collapsed ? h('span', { className: 'wt-meta' }, String(workspaces.length)) : null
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

    function ArchiveFilterMenu({ value, onChange, t }) {
      const [open, setOpen] = useState(false)
      const rootRef = useRef(null)
      useEffect(() => {
        if (!open) return undefined
        const onPointerDown = event => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
        }
        const onKeyDown = event => {
          if (event.key === 'Escape') { event.stopPropagation(); setOpen(false) }
        }
        document.addEventListener('mousedown', onPointerDown)
        document.addEventListener('keydown', onKeyDown)
        return () => {
          document.removeEventListener('mousedown', onPointerDown)
          document.removeEventListener('keydown', onKeyDown)
        }
      }, [open])
      const options = [
        { value: 'default', label: t('hideArchived') },
        { value: 'show', label: t('showArchived') },
        { value: 'only', label: t('onlyArchived') },
      ]
      const current = options.find(option => option.value === value) || options[0]
      return h('div', { className: 'wt-archive-filter', ref: rootRef },
        h('button', {
          type: 'button',
          className: 'wt-icon-btn wt-archive-filter-btn' + (value !== 'default' ? ' wt-archive-filter-active' : ''),
          title: t('archiveFilter') + ': ' + current.label,
          'aria-label': t('archiveFilter'),
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          onClick: () => setOpen(previous => !previous),
        }, h(Icon, { name: 'archive' })),
        open
          ? h('div', { className: 'wt-menu', role: 'menu' },
              options.map(option => h('button', {
                key: option.value,
                type: 'button',
                role: 'menuitemradio',
                'aria-checked': value === option.value,
                className: 'wt-menu-item' + (value === option.value ? ' wt-menu-item-active' : ''),
                onClick: () => { onChange(option.value); setOpen(false) },
              },
                h('span', { className: 'wt-menu-check' }, value === option.value ? h(Icon, { name: 'check', size: 11 }) : null),
                h('span', null, option.label)
              ))
            )
          : null
      )
    }

    function EmptyState({ mode }) {
      const app = useApp()
      const { t, setModal, addWorkspace, setQuery, setArchivedFilter } = app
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
      if (mode === 'archived') {
        return h('div', { className: 'wt-empty' },
          h('div', { className: 'wt-empty-icon' }, h(Icon, { name: 'archive', size: 22 })),
          h('div', { className: 'wt-empty-title' }, t('noArchived')),
          h('div', { className: 'wt-hint' }, t('noArchivedHint')),
          h('div', { className: 'wt-empty-actions' },
            h(Button, { onClick: () => setArchivedFilter('default') }, t('showAllWorkspaces'))
          )
        )
      }
      return h('div', { className: 'wt-empty' },
        h('div', { className: 'wt-empty-icon' }, h(Icon, { name: 'folder', size: 22 })),
        h('div', { className: 'wt-empty-title' }, t('emptyTitle')),
        h('div', { className: 'wt-hint' }, t('emptyHint')),
        h('div', { className: 'wt-empty-actions' },
          h(Button, { variant: 'primary', icon: 'folderPlus', onClick: addWorkspace }, t('addFirstWorkspace')),
          h(Button, { icon: 'plus', onClick: () => setModal({ type: 'category', parentId: '' }) }, t('addFirstCategory'))
        )
      )
    }

    /* ------------------------------------------------------- native workspace delete */

    function findNativeWorkspaceActions(appCtx) {
      try {
        const slots = appCtx && (appCtx.slots || (typeof appCtx.get === 'function' ? appCtx.get('slots') : null))
        if (!slots || typeof slots.entries !== 'function') return null
        const entries = slots.entries('sidebar.workspaces') || []
        for (const entry of entries) {
          if (!entry || typeof entry.inject !== 'function') continue
          if (entry.options && entry.options.priority === -100) continue
          const moduleName = String(entry.module || '')
          if (moduleName && !moduleName.includes('dsh-client-ui-workspace')) continue
          let injected
          try { injected = entry.inject() } catch (error) { continue }
          const hooks = injected && injected.hooks
          const store = hooks && hooks.workspaceActionRequest
          if (store && typeof store.getSnapshot === 'function'
            && typeof injected.deleteWorkspace === 'function'
            && typeof injected.settleWorkspaceAction === 'function') {
            return {
              requestStore: store,
              deleteWorkspace: injected.deleteWorkspace,
              settleWorkspaceAction: injected.settleWorkspaceAction,
            }
          }
        }
      } catch (error) { /* the native browser may be unavailable in a custom DSH build */ }
      return null
    }

    function NativeWorkspaceDeleteModal({ request, workspaces, actions, t }) {
      const [deleting, setDeleting] = useState(false)
      const [committedId, setCommittedId] = useState(null)
      const [error, setError] = useState(null)
      const settle = actions.settleWorkspaceAction

      useEffect(() => {
        if (committedId === null || workspaces.some(workspace => workspace.workspaceId === committedId)) return
        settle()
      }, [committedId, workspaces, settle])

      const close = useCallback(() => {
        if (deleting) return
        settle()
      }, [deleting, settle])

      const confirm = useCallback(() => {
        if (deleting) return
        setDeleting(true)
        setCommittedId(null)
        setError(null)
        Promise.resolve(actions.deleteWorkspace(request.workspaceId)).then(() => {
          setCommittedId(request.workspaceId)
        }).catch(reason => {
          setDeleting(false)
          setError(String((reason && reason.message) || reason))
        })
      }, [actions, deleting, request.workspaceId])

      const name = request.displayTitle || t('untitledWorkspace')
      return h(Modal, {
        title: t('deleteWorkspace'),
        onClose: close,
        footer: h(Fragment, null,
          h(Button, { onClick: close, disabled: deleting }, t('cancel')),
          h(Button, { variant: 'danger', onClick: confirm, disabled: deleting }, t('delete'))
        ),
      },
        h('p', { className: 'wt-modal-desc' }, String(t('deleteWorkspaceDesc')).replace('{name}', name)),
        deleting ? h('div', { className: 'wt-hint', role: 'status' }, t('deleteWorkspacePending')) : null,
        error ? h('div', { className: 'wt-error', role: 'alert' }, String(t('deleteWorkspaceFailed')) + ': ' + error) : null
      )
    }

    /* ------------------------------------------------------------- main tree */

    const EMPTY_WORKSPACES = { items: [], archivedSessionIds: [], pinnedSessionIds: [], phase: 'ready', state: 'ready' }
    const EMPTY_SESSIONS = { byId: {}, ids: [] }
    const NO_CONTEXT_MENU = () => null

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
      const useContextMenu = typeof props.useContextMenu === 'function' ? props.useContextMenu : NO_CONTEXT_MENU
      const contextMenu = useContextMenu()
      const triggerProps = useCallback((target, handlers, opener) => {
        if (!target || !contextMenu || typeof contextMenu.getTriggerProps !== 'function') return undefined
        return contextMenu.getTriggerProps(target, handlers, opener)
      }, [contextMenu])
      const nativeWorkspaceActions = useMemo(() => findNativeWorkspaceActions(appCtx), [appCtx])
      const [nativeWorkspaceRequest, setNativeWorkspaceRequest] = useState(null)
      useEffect(() => {
        if (!nativeWorkspaceActions) return
        const store = nativeWorkspaceActions.requestStore
        const sync = () => {
          const request = store.getSnapshot()
          setNativeWorkspaceRequest(request && request.action === 'delete' && request.workspaceId ? request : null)
        }
        sync()
        if (typeof store.subscribe !== 'function') return
        const unsubscribe = store.subscribe(sync)
        return () => { if (typeof unsubscribe === 'function') unsubscribe() }
      }, [nativeWorkspaceActions])

      const [state, setState] = useState(loadState)
      const [query, setQuery] = useState('')
      const [modal, setModal] = useState(null)
      const [toast, setToast] = useState(null)
      const [dragWorkspaceId, setDragWorkspaceId] = useState(null)
      const [dragCategoryId, setDragCategoryId] = useState(null)
      const [now, setNow] = useState(() => Date.now())
      const toastTimer = useRef(null)
      const notify = useCallback((message, kind) => {
        setToast({ message, kind: kind || 'ok' })
        if (toastTimer.current) clearTimeout(toastTimer.current)
        toastTimer.current = setTimeout(() => setToast(null), 3600)
      }, [])
      useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current) }, [])
      useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60000)
        return () => clearInterval(timer)
      }, [])
      useEffect(() => {
        try {
          if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        } catch (error) { /* localStorage can be full or unavailable */ }
      }, [state])

      const currentId = useMemo(() => findCurrentSessionId(sessions), [sessions])
      const archivedSet = useMemo(() => new Set(Array.isArray(workspaceSnapshot.archivedSessionIds) ? workspaceSnapshot.archivedSessionIds : []), [workspaceSnapshot.archivedSessionIds])
      const archivedFilter = state.prefs && (state.prefs.archivedFilter === 'show' || state.prefs.archivedFilter === 'only')
        ? state.prefs.archivedFilter : 'default'
      const setArchivedFilter = useCallback(filter => {
        const next = filter === 'show' || filter === 'only' ? filter : 'default'
        setState(prev => ({ ...prev, prefs: { ...prev.prefs, archivedFilter: next } }))
      }, [])

      const openSession = useCallback(sessionId => {
        if (archivedSet.has(sessionId)) { notify(t('archivedNotOpenable'), 'error'); return }
        try {
          const service = appCtx.get('uiWorkspace')
          if (service && typeof service.openSession === 'function') { service.openSession(sessionId); return }
          const sessionsService = appCtx.get('sessions')
          if (sessionsService && typeof sessionsService.open === 'function') { sessionsService.open(sessionId); return }
          notify(t('openFailed'), 'error')
        } catch (error) {
          notify(t('openFailed') + ': ' + String((error && error.message) || error), 'error')
        }
      }, [appCtx, notify, t, archivedSet])

      const startSession = useCallback((workspaceId, options) => {
        try {
          const service = appCtx.get('uiWorkspace')
          if (service && typeof service.startSession === 'function') { service.startSession(workspaceId, options); return }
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

      const createWorkspace = useCallback(async options => {
        const opts = options || {}
        const service = appCtx.get('uiWorkspace')
        if (!service || typeof service.pickDirectory !== 'function') { notify(t('pickerUnavailable'), 'error'); return }
        try {
          const path = await service.pickDirectory()
          if (!path) return
          const workspaceService = appCtx.get('workspaces')
          if (!workspaceService || typeof workspaceService.create !== 'function') {
            notify(t('workspaceServiceUnavailable'), 'error'); return
          }
          const created = await workspaceService.create({ path })
          const workspaceId = created && created.workspaceId
          if (workspaceId) startSession(workspaceId, { clearPreviousDraft: false })
          if (opts.categoryId && workspaceId) {
            setState(prev => {
              if (!prev.categories.some(category => category.id === opts.categoryId)) return prev
              const previous = prev.workspaces[workspaceId] || defaultWorkspaceConfig()
              return {
                ...prev,
                categories: prev.categories.map(category => category.id === opts.categoryId ? { ...category, collapsed: false } : category),
                workspaces: {
                  ...prev.workspaces,
                  [workspaceId]: { ...defaultWorkspaceConfig(), ...previous, categoryId: opts.categoryId },
                },
              }
            })
          } else if (opts.configure && workspaceId) {
            setModal({
              type: 'workspace',
              workspaceId,
              initialCategoryId: opts.categoryId || '',
              workspacePath: (created && created.path) || path,
              workspaceTitle: (created && created.title) || baseName(path),
              isNew: true,
            })
          }
          notify(t('workspaceAdded'))
        } catch (error) {
          notify(String((error && error.message) || error), 'error')
        }
      }, [appCtx, notify, setModal, setState, startSession, t])

      const addWorkspace = useCallback(() => createWorkspace({ configure: true }), [createWorkspace])
      const addWorkspaceToCategory = useCallback(categoryId => createWorkspace({ categoryId }), [createWorkspace])
      const moveWorkspace = useCallback((draggedId, targetCategoryId, targetWorkspaceId, position) => {
        setState(prev => moveWorkspaceOrder(prev, workspaces, draggedId, targetCategoryId, targetWorkspaceId, position))
      }, [workspaces])

      const tree = useMemo(() => buildTree(state.categories), [state.categories])
      const queryNorm = query.trim().toLowerCase()
      const filterActive = queryNorm.length > 0
      const filtered = useMemo(() => workspaces.filter(workspace => {
        if (filterActive && !matchWorkspace(workspace, state.workspaces[workspace.workspaceId], queryNorm)) return false
        if (archivedFilter === 'only') {
          const ids = Array.isArray(workspace.sessionIds) ? workspace.sessionIds : []
          return ids.some(id => sessionVisible(sessions.byId && sessions.byId[id], archivedSet, currentId, archivedFilter))
        }
        return true
      }), [workspaces, state.workspaces, filterActive, queryNorm, archivedFilter, sessions, archivedSet, currentId])

      const grouped = useMemo(() => {
        const map = new Map()
        for (const workspace of filtered) {
          const cfg = state.workspaces[workspace.workspaceId]
          const categoryId = cfg && cfg.categoryId && state.categories.some(category => category.id === cfg.categoryId)
            ? cfg.categoryId : null
          if (!map.has(categoryId)) map.set(categoryId, [])
          map.get(categoryId).push(workspace)
        }
        const nativeIndex = new Map(filtered.map((workspace, index) => [workspace.workspaceId, index]))
        for (const list of map.values()) {
          list.sort((a, b) => {
            const oa = state.workspaces[a.workspaceId] && state.workspaces[a.workspaceId].order
            const ob = state.workspaces[b.workspaceId] && state.workspaces[b.workspaceId].order
            const hasA = Number.isFinite(oa)
            const hasB = Number.isFinite(ob)
            if (hasA && hasB && oa !== ob) return oa - ob
            if (hasA !== hasB) return hasA ? -1 : 1
            return nativeIndex.get(a.workspaceId) - nativeIndex.get(b.workspaceId)
          })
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
      const onlyArchivedEmpty = archivedFilter === 'only' && filtered.length === 0
      const app = {
        state, setState, t, appCtx, workspaces, sessions, archivedSet, currentId, now,
        archivedFilter, setArchivedFilter, triggerProps,
        filterActive: filterActive || archivedFilter === 'only', grouped, subtreeCounts, dragWorkspaceId, setDragWorkspaceId,
        dragCategoryId, setDragCategoryId, moveWorkspace,
        setQuery, query, setModal, notify, openSession, startSession, openWorkspace,
        addWorkspace, addWorkspaceToCategory, wide, expandSidebar,
      }

      const header = h('div', { className: 'wt-header' },
        h('div', { className: 'wt-heading' },
          h('span', { className: 'wt-title' }, t('title'))
        ),
        h('div', { className: 'wt-actions' },
          h(ArchiveFilterMenu, { value: archivedFilter, onChange: setArchivedFilter, t }),
          h(IconBtn, { icon: 'plus', title: t('addCategory'), onClick: () => setModal({ type: 'category', parentId: '' }) }),
          h(IconBtn, { icon: 'folderPlus', title: t('addWorkspace'), onClick: addWorkspace }),
          h(IconBtn, { icon: 'sort', title: t('reorderCategories'), onClick: () => setModal({ type: 'order' }) }),
          h(IconBtn, { icon: 'sliders', title: t('settings'), onClick: () => setModal({ type: 'settings' }) })
        )
      )

      const search = h('div', { className: 'wt-search-wrap' },
        h('div', { className: 'wt-search' },
          h('span', { className: 'wt-search-icon' }, h(Icon, { name: 'search', size: 13 })),
          h('input', {
            className: 'wt-search-input', type: 'search', value: query,
            placeholder: t('searchPlaceholder'), 'aria-label': t('searchHint'), title: t('searchHint'),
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
      } else if (onlyArchivedEmpty) {
        body = h(EmptyState, { mode: 'archived' })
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
            h(IconBtn, { icon: 'plus', title: t('addCategory'), onClick: () => setModal({ type: 'category', parentId: '' }) }),
            h(IconBtn, { icon: 'folderPlus', title: t('addWorkspace'), onClick: addWorkspace }),
            h(IconBtn, { icon: 'sort', title: t('reorderCategories'), onClick: () => setModal({ type: 'order' }) }),
            h(IconBtn, { icon: 'sliders', title: t('settings'), onClick: () => setModal({ type: 'settings' }) }),
            h(IconBtn, { icon: 'expand', title: t('expandSidebar'), onClick: expandSidebar })
          )

      let modalNode = null
      if (modal) {
        if (modal.type === 'category') modalNode = h(CategoryModal, { category: modal.category, parentId: modal.parentId })
        else if (modal.type === 'workspace') modalNode = h(WorkspaceModal, {
          workspaceId: modal.workspaceId,
          initialCategoryId: modal.initialCategoryId,
          workspacePath: modal.workspacePath,
          workspaceTitle: modal.workspaceTitle,
          isNew: modal.isNew,
        })
        else if (modal.type === 'settings') modalNode = h(SettingsModal)
        else if (modal.type === 'order') modalNode = h(CategoryOrderModal)
        else if (modal.type === 'transfer') modalNode = h(TransferModal)
      }
      if (!modalNode && nativeWorkspaceRequest && nativeWorkspaceActions) {
        modalNode = h(NativeWorkspaceDeleteModal, {
          key: nativeWorkspaceRequest.workspaceId,
          request: nativeWorkspaceRequest,
          workspaces,
          actions: nativeWorkspaceActions,
          t,
        })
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
.wt-root { position: relative; display: flex; flex-direction: column; flex: 1 1 auto; height: 100%; min-height: 0; overflow: hidden; color: var(--wt-fg); font-size: 14px; line-height: 1.4; }
.wt-root *, .wt-modal-backdrop * { box-sizing: border-box; }
.wt-root button:focus-visible, .wt-modal-backdrop button:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wt-accent)); outline-offset: 1px; }
.wt-header { flex: none; height: 40px; display: flex; align-items: center; justify-content: space-between; gap: 4px; padding: 0 4px 0 8px; }
.wt-heading { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.wt-title { font-size: 14px; font-weight: 600; letter-spacing: 0; color: var(--wt-fg); white-space: nowrap; }
.wt-actions { display: flex; align-items: center; gap: 0; flex: none; }
.wt-icon-btn { flex: none; width: 32px; height: 32px; padding: 0; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 6px; background: transparent; color: var(--wt-fg2); cursor: pointer; transition: background .12s, color .12s; }
.wt-icon-btn svg { width: 17px; height: 17px; }
.wt-icon-btn:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-icon-btn:disabled { opacity: .4; cursor: default; }
.wt-search-wrap { flex: none; padding: 0 4px 6px; }
.wt-search { position: relative; display: flex; align-items: center; }
.wt-search-icon { position: absolute; left: 8px; top: 50%; transform: translateY(-50%); display: inline-flex; color: var(--wt-fg3); pointer-events: none; }
.wt-search-input { width: 100%; height: 34px; padding: 0 28px 0 27px; background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.08)); border: 1px solid transparent; border-radius: var(--wt-radius); color: var(--wt-fg); font: inherit; font-size: 13.5px; outline: none; }
.wt-search-input::placeholder { color: var(--wt-fg3); opacity: .85; }
.wt-search-input:focus { border-color: var(--wt-accent); background: transparent; }
.wt-search-input::-webkit-search-cancel-button { display: none; }
.wt-search-clear { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 24px; height: 24px; padding: 0; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 5px; background: transparent; color: var(--wt-fg3); cursor: pointer; }
.wt-search-clear:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-body { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 0 4px 12px; scrollbar-width: thin; }
.wt-body::-webkit-scrollbar { width: 6px; }
.wt-body::-webkit-scrollbar-thumb { background: var(--wt-border); border-radius: 3px; }
.wt-row { position: relative; display: flex; align-items: center; gap: 4px; min-height: 33px; padding: 0 4px; border-radius: var(--wt-radius); cursor: pointer; user-select: none; }
.wt-row:hover { background: var(--wt-hover); }
.wt-caret { flex: none; width: 14px; height: 14px; display: inline-flex; align-items: center; justify-content: center; color: var(--wt-fg3); transition: transform .12s ease; }
.wt-caret.open { transform: rotate(90deg); }
.wt-caret svg { width: 12px; height: 12px; }
.wt-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; }
.wt-folder-icon { flex: none; display: inline-flex; color: var(--wt-fg2); }
.wt-name { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-meta { flex: none; display: inline-flex; align-items: center; font-size: 12px; color: var(--wt-fg3); font-variant-numeric: tabular-nums; }
.wt-row-actions { flex: none; margin-left: auto; display: flex; align-items: center; gap: 0; opacity: 0; pointer-events: none; transition: opacity .12s ease; }
.wt-row:hover .wt-row-actions, .wt-row:focus-within .wt-row-actions { opacity: 1; pointer-events: auto; }
.wt-row-actions .wt-icon-btn { width: 30px; height: 30px; }
.wt-row-actions .wt-icon-btn svg { width: 16px; height: 16px; }
.wt-ws-group { display: contents; }
.wt-workspace { align-items: center; padding-top: 2px; padding-bottom: 2px; }
.wt-workspace-open { background: transparent; }
.wt-ws-content { flex: 1; min-width: 0; display: flex; align-items: center; }
.wt-category { font-weight: 500; }
.wt-cat-text { font-weight: 600; }
.wt-cat-fill { padding: 2px 7px; border-radius: 5px; line-height: 1.35; font-weight: 600; }
.wt-cat-body { display: flex; flex-direction: column; }
.wt-drop-hint { margin: 2px 4px 5px 22px; padding: 4px 8px; border: 1px dashed var(--wt-border); border-radius: var(--wt-radius); color: var(--wt-fg3); font-size: 12px; text-align: center; }
    .wt-row.wt-drop-active { background: color-mix(in srgb, var(--wt-accent) 14%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wt-accent) 55%, transparent); }
    .wt-row.wt-drop-before::before, .wt-row.wt-drop-after::after { content: ''; position: absolute; left: 4px; right: 4px; height: 2px; border-radius: 2px; background: var(--wt-accent); pointer-events: none; z-index: 1; }
    .wt-row.wt-drop-before::before { top: -1px; }
    .wt-row.wt-drop-after::after { bottom: -1px; }
    .wt-dragging { opacity: .45; }
.wt-session { min-height: 31px; font-size: 13.5px; color: var(--wt-fg2); background: transparent; border: 0; width: 100%; text-align: left; font-family: inherit; }
.wt-session:hover { color: var(--wt-fg); background: var(--wt-hover); }
.wt-session-current { color: var(--wt-fg); font-weight: 500; background: color-mix(in srgb, var(--wt-accent) 11%, transparent); }
.wt-session-current::before { content: ''; position: absolute; left: 2px; top: 6px; bottom: 6px; width: 2px; border-radius: 1px; background: var(--wt-accent); }
.wt-session-archived { color: var(--wt-fg3); opacity: .72; }
.wt-session-archived:hover { opacity: .9; }
.wt-archive-filter { position: relative; display: inline-flex; }
.wt-archive-filter-active { color: var(--wt-accent); }
.wt-menu { position: absolute; top: calc(100% + 4px); right: 0; z-index: 40; min-width: 168px; padding: 4px; display: flex; flex-direction: column; gap: 1px; border: 1px solid var(--wt-border); border-radius: 8px; background: var(--dsw-alias-bg-layer-1, #232329); box-shadow: 0 10px 30px rgba(0,0,0,.35); }
.wt-menu-item { display: flex; align-items: center; gap: 6px; width: 100%; padding: 7px 9px; border: 0; border-radius: 5px; background: transparent; color: var(--wt-fg); font: inherit; font-size: 13.5px; text-align: left; cursor: pointer; white-space: nowrap; }
.wt-menu-item:hover { background: var(--wt-hover); }
.wt-menu-item-active { color: var(--wt-accent); font-weight: 600; }
.wt-menu-check { width: 12px; height: 12px; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.wt-session-icon { flex: none; width: 14px; height: 14px; display: inline-flex; align-items: center; justify-content: center; color: var(--wt-fg3); }
.wt-running { flex: none; width: 6px; height: 6px; margin: 0 4px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 2px rgba(34,197,94,.18); animation: wt-pulse 1.6s ease-in-out infinite; }
.wt-running-text { flex: none; margin-left: auto; padding-left: 4px; font-size: 11.5px; color: #22c55e; white-space: nowrap; }
.wt-session-time { flex: none; margin-left: auto; padding-left: 4px; font-size: 11.5px; font-weight: 400; line-height: 1; color: var(--wt-fg3); white-space: nowrap; font-variant-numeric: tabular-nums; }
@keyframes wt-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
.wt-more { align-self: flex-start; margin-top: 1px; margin-bottom: 2px; padding: 3px 7px; border: 0; border-radius: 4px; background: transparent; color: var(--wt-fg3); font: inherit; font-size: 12.5px; cursor: pointer; }
.wt-more:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 26px 12px; text-align: center; color: var(--wt-fg2); }
.wt-empty-icon { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; margin-bottom: 2px; border-radius: 10px; background: var(--wt-hover); color: var(--wt-fg2); }
.wt-empty-title { color: var(--wt-fg); font-weight: 600; font-size: 15px; }
.wt-empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 6px; }
.wt-rail { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 6px 0; }
.wt-rail .wt-icon-btn { width: 34px; height: 34px; }
.wt-toast-host { position: absolute; left: 8px; right: 8px; bottom: 8px; display: flex; justify-content: center; pointer-events: none; z-index: 20; }
.wt-toast { max-width: 100%; padding: 7px 11px; border-radius: 8px; border: 1px solid var(--wt-border); background: var(--dsw-alias-bg-layer-1, #26262c); color: var(--wt-fg); font-size: 13px; line-height: 1.45; box-shadow: 0 6px 22px rgba(0,0,0,.28); pointer-events: auto; overflow-wrap: anywhere; }
.wt-toast-error { border-color: rgba(239,68,68,.55); color: var(--dsw-alias-state-error-primary, #f87171); }

.wt-btn { flex: none; height: 32px; padding: 0 11px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; border: 1px solid var(--wt-border); border-radius: var(--wt-radius); background: transparent; color: var(--wt-fg); font: inherit; font-size: 13.5px; cursor: pointer; white-space: nowrap; }
.wt-btn:hover { background: var(--wt-hover); }
.wt-btn:disabled { opacity: .45; cursor: default; }
.wt-btn-primary { background: var(--wt-accent); border-color: transparent; color: #fff; }
.wt-btn-primary:hover { background: var(--wt-accent); filter: brightness(1.08); }
.wt-btn-danger { color: var(--dsw-alias-state-error-primary, #f87171); border-color: rgba(239,68,68,.45); }
.wt-btn-danger:hover { background: rgba(239,68,68,.1); }
.wt-push { margin-right: auto; }

.wt-modal-backdrop { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.44); }
.wt-modal { max-width: calc(100vw - 32px); max-height: min(82vh, 680px); display: flex; flex-direction: column; overflow: hidden; border-radius: 12px; border: 1px solid var(--wt-border); background: var(--dsw-alias-bg-layer-1, #232329); color: var(--wt-fg); font-size: 14px; line-height: 1.45; box-shadow: 0 18px 56px rgba(0,0,0,.4); }
.wt-modal-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px 8px; }
.wt-modal-title { font-size: 16px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-modal-body { min-height: 0; overflow-y: auto; padding: 4px 14px 12px; }
.wt-modal-foot { flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; padding: 10px 14px 12px; border-top: 1px solid var(--wt-border); }
.wt-form { display: flex; flex-direction: column; gap: 11px; }
.wt-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.wt-label { font-size: 13px; color: var(--wt-fg2); }
.wt-input, .wt-select, .wt-textarea { width: 100%; min-width: 0; padding: 7px 9px; border: 1px solid var(--wt-border); border-radius: 6px; background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.08)); color: var(--wt-fg); font: inherit; font-size: 14px; outline: none; }
.wt-input:focus, .wt-select:focus, .wt-textarea:focus { border-color: var(--wt-accent); }
.wt-select { height: 34px; padding-top: 0; padding-bottom: 0; }
.wt-textarea { min-height: 90px; resize: vertical; line-height: 1.45; }
.wt-code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; white-space: pre; }
.wt-hint { font-size: 12.5px; line-height: 1.55; color: var(--wt-fg3); }
.wt-modal-desc { margin: 0 0 6px; color: var(--wt-fg2); line-height: 1.55; }
.wt-order-hint { margin-bottom: 8px; }
.wt-order-list { display: flex; flex-direction: column; gap: 2px; }
.wt-order-row { display: flex; align-items: center; gap: 6px; min-height: 34px; padding-right: 2px; border-radius: var(--wt-radius); }
.wt-order-row:hover { background: var(--wt-hover); }
.wt-order-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-order-actions { flex: none; display: flex; align-items: center; }
.wt-order-actions .wt-icon-btn { width: 28px; height: 28px; }
.wt-order-actions .wt-icon-btn svg { width: 15px; height: 15px; }
.wt-error { padding: 6px 8px; border-radius: 6px; border: 1px solid rgba(239,68,68,.45); background: rgba(239,68,68,.09); color: var(--dsw-alias-state-error-primary, #f87171); font-size: 13px; overflow-wrap: anywhere; }
.wt-color-picker { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.wt-swatch { width: 21px; height: 21px; padding: 0; border: 2px solid transparent; border-radius: 50%; cursor: pointer; }
.wt-swatch.wt-selected { outline: 2px solid var(--wt-fg); outline-offset: 1px; }
.wt-color-input { flex: none; width: 28px; height: 26px; padding: 0; border: 1px solid var(--wt-border); border-radius: 5px; background: transparent; cursor: pointer; }
.wt-divider { height: 1px; background: var(--wt-border); margin: 2px 0; }
.wt-inline-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.wt-section-title { font-size: 14px; font-weight: 600; color: var(--wt-fg); }
.wt-ws-summary { padding: 8px 10px; border: 1px solid var(--wt-border); border-radius: 8px; background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.06)); }
.wt-ws-summary-title { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-ws-summary-path { margin-top: 2px; font-size: 12px; color: var(--wt-fg3); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-folder-list { display: flex; flex-direction: column; gap: 4px; }
.wt-folder-row { display: flex; align-items: center; gap: 6px; min-height: 34px; padding: 4px 6px 4px 8px; border: 1px solid var(--wt-border); border-radius: 7px; background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.06)); }
.wt-folder-row .wt-folder-icon { flex: none; display: inline-flex; color: var(--wt-fg3); }
.wt-folder-path { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; color: var(--wt-fg2); }
.wt-folder-main { flex: none; padding: 1px 6px; border-radius: 999px; background: color-mix(in srgb, var(--wt-accent) 14%, transparent); color: var(--wt-accent); font-size: 11.5px; line-height: 1.5; white-space: nowrap; }
.wt-folder-action { flex: none; height: 24px; padding: 0 7px; border: 0; border-radius: 5px; background: transparent; color: var(--wt-fg2); font: inherit; font-size: 12px; cursor: pointer; white-space: nowrap; }
.wt-folder-action:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-folder-remove { flex: none; width: 24px; height: 24px; padding: 0; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 5px; background: transparent; color: var(--wt-fg3); cursor: pointer; }
.wt-folder-remove:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-folder-action:disabled, .wt-folder-remove:disabled, .wt-add-folder:disabled { opacity: .4; cursor: default; }
.wt-add-folder { align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; height: 28px; padding: 0 8px; border: 1px dashed var(--wt-border); border-radius: 6px; background: transparent; color: var(--wt-fg2); font: inherit; font-size: 12.5px; cursor: pointer; }
.wt-add-folder:hover { background: var(--wt-hover); color: var(--wt-fg); }
.wt-tabs { display: flex; gap: 2px; margin-bottom: 10px; border-bottom: 1px solid var(--wt-border); }
.wt-tab { padding: 7px 11px; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--wt-fg2); font: inherit; font-size: 14px; cursor: pointer; margin-bottom: -1px; }
.wt-tab:hover { color: var(--wt-fg); }
.wt-tab-active { color: var(--wt-fg); border-bottom-color: var(--wt-accent); font-weight: 600; }
.wt-radio-row { display: flex; flex-direction: column; gap: 5px; }
.wt-radio { display: flex; align-items: flex-start; gap: 6px; font-size: 13px; color: var(--wt-fg2); line-height: 1.45; cursor: pointer; }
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
