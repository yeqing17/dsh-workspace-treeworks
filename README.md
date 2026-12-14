# Workspace Tree（DSH 侧边栏工作区层级树）

一个纯客户端的 DeepSeek Harness 侧边栏插件，用来替换内置的「工作区」列表区域：

- **虚拟分类树**：任意层级的分类；分类可折叠、可拖入工作区，删除分类时子分类与工作区自动上移，不会丢数据。
- **工作区标签**：为每个工作区分配多个标签；标签在「设置」中统一改名、调色、删除，删除标签会从所有工作区移除。
- **颜色配置**：分类和每个工作区都有独立颜色（预设色板 + 自定义取色器），用于圆点、标签边框与拖放高亮。
- **搜索**：按工作区标题、路径、备注、标签搜索；点击标签或输入 `#标签` 可直接按标签过滤。
- **会话快捷操作**：工作区默认折叠，点击展开；工作区行悬停可新建会话 / 打开最近会话 / 编辑配置；展开后可点击会话打开，当前会话有高亮。归档、子代理和侧边会话默认隐藏。
- **导入 / 导出**：JSON 格式；导出包含分类、标签、工作区配置、偏好和 `workspacePaths` 路径映射。导入支持「合并」或「替换」，跨配置时按路径重新映射工作区 ID，未匹配到本机的工作区配置会被跳过并提示。
- **本地持久化**：数据保存在 Web 客户端的 `localStorage`（键 `dsh.workspace-tree.v1`），不修改 DSH 原生工作区数据。

## 目录

```
package.json
cordis.patch.yml
index.js        主机侧空插件（仅用于挂载）
client.js       全部 UI / 状态 / 导入导出逻辑
test/          无头 SSR 与 DOM 交互测试
locale/         插件详情页本地化
icon.svg
```

## 安装（本机 desktop profile）

```powershell
dsh plugin --profile desktop add link:D:/DSHplugins/工作区优化插件
```

确认 profile 的 `package.json` 的 `dsh.profile.bundles` 中出现 `@local/workspace-tree`，然后重启/刷新 DSH。插件通过覆盖 `sidebar.workspaces` 槽位渲染自己的树；内置工作区插件仍然运行，因此会话打开、新建会话、目录选择等原生能力照常可用。

## 数据格式

```json
{
  "app": "dsh-workspace-tree",
  "version": 1,
  "categories": [{ "id": "c_...", "name": "工作", "parentId": null, "color": "#3b82f6", "collapsed": false, "order": 0 }],
  "tags": { "重要": { "color": "#ef4444" } },
  "workspaces": {
    "<workspaceId>": { "categoryId": "c_...", "tags": ["重要"], "color": "#22c55e", "note": "", "collapsed": true, "showAll": false }
  },
  "workspacePaths": { "<workspaceId>": "D:/project" },
  "prefs": { "uncategorizedCollapsed": false }
}
```

`workspacePaths` 只在导出文件中提供，用于导入时按路径匹配本机工作区；运行时不需要它。

## 测试

需要 Node.js 22 或更高版本：

```powershell
npm install
npm run check
npm test
```

测试覆盖模块加载、slot 注册、渲染、分类创建、工作区归类与标签编辑、设置页标签管理、导出、无效导入拦截、按路径合并导入，以及 Esc 关闭弹窗。

## 开发提示

`client.js` 是不经构建的 `window.__ModuleLoader__` 模块，使用 `React.createElement`（无 JSX）。修改后重新加载 DSH 或刷新页面即可；状态结构变更时请递增 `STORAGE_KEY` 版本或增加迁移。
