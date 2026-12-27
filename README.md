# TreeWorks 树工坊（DSH 侧边栏工作区层级树）

一个纯客户端的 DeepSeek Harness 侧边栏插件，用来替换内置的「工作区」列表区域：

- **虚拟分类树**：任意层级的分类；分类可折叠，可拖入工作区，删除分类时子分类与工作区自动上移，不会丢数据。
- **拖拽排序**：分类可直接拖到另一个分类的上部 / 中部 / 下部，分别变成同级前、同级后或它的子分类（不能拖进自己的子孙分类）；工作区可在分类内拖动排序、跨分类拖动，或拖到分类 / 未分类标题上归入，分类行会显示插入线或高亮提示。
- **颜色配置**：只有分类需要配置颜色（预设色板 + 自定义取色器）；设置中可选择颜色样式：圆点、分类文字颜色、分类文字填充底色。文字填充底色会自动选用对比度足够的深色或浅色文字；工作区行不显示颜色。
- **分类排序**：除直接拖拽外，标题栏的上下箭头按钮仍可打开「调整分类顺序」，在同一层级内上下移动分类；不同层级独立排序。
- **搜索**：按工作区标题、路径、备注搜索。
- **原生右键菜单**：工作区行和工作区下的会话行都接入了 DSH 原生 `useContextMenu`，右键（或聚焦后按菜单键 / Shift+F10）即可使用原生的归档 / 取消归档、重命名、固定、分叉、复制会话 ID、批量归档工作区会话等操作；「删除工作区」的确认弹窗也由插件接管显示，并调用 DSH 原生删除服务（只移除工作区注册，不删除磁盘文件与会话记录）。
- **归档会话筛选**：标题栏的归档按钮提供「隐藏已归档 / 显示已归档 / 仅看已归档」三种视图，归档会话以灰色显示且不能直接打开，需要先取消归档；子代理和侧边会话仍然隐藏。
- **会话快捷操作**：工作区默认折叠，点击展开；工作区行悬停可新建会话 / 打开最近会话 / 编辑配置；展开后可点击会话打开，当前会话有高亮；每个会话行右侧显示相对更新时间（与原生样式一致，运行中则显示状态），每分钟自动刷新。
- **添加工作区**：每个分类行悬停有「添加工作区到此分类」按钮，选完目录后工作区直接归入该分类并自动展开；标题栏 / 空状态的「添加工作区」选完目录后会自动打开工作区配置弹窗，可在添加时直接选择分类并填写备注。无论从哪个入口添加，创建成功后都会像原生一样自动进入新工作区的空白会话，不会停留在旧会话。
- **工作区文件夹**：编辑工作区（或添加工作区后的配置弹窗）会列出该工作区的文件夹，首个为主文件夹；可添加文件夹、设为主文件夹、移除文件夹（至少保留一个）。保存通过 DSH 原生 `workspaces.updateEnvironment` 写回，并调用 `uiWorkspace.realignBlank` 让空白会话跟随新的主文件夹。
- **导入 / 导出**：入口统一放在「设置」弹窗中，JSON 格式；导出包含分类、工作区配置、偏好和 `workspacePaths` 路径映射。导入支持「合并」或「替换」，跨配置时按路径重新映射工作区 ID，未匹配到本机的工作区配置会被跳过并提示。
- **本地持久化**：分类、工作区归类、备注与偏好保存在 Web 客户端的 `localStorage`（键 `dsh.workspace-tree.v1`）；工作区文件夹列表则通过 DSH 原生工作区服务保存，属于原生工作区数据。

## 截图

> 截图由仓库内的演示脚本使用 mock 数据渲染，不包含真实工作区信息。

深色主题：分类树、会话相对时间与运行中状态。

![深色主题下的分类树](assets/screenshots/workspace-tree-dark.png)

浅色主题：分类文字填充底色样式。

![浅色主题下的分类文字填充底色](assets/screenshots/workspace-tree-light-fill.png)

设置弹窗：分类颜色样式与导入 / 导出入口。

![设置弹窗](assets/screenshots/workspace-settings.png)

添加工作区时直接配置分类、备注并管理文件夹。

![工作区配置弹窗](assets/screenshots/workspace-config.png)

原生归档会话筛选菜单。

![归档筛选菜单](assets/screenshots/archive-filter.png)

## 目录

```
package.json
cordis.patch.yml
index.js        主机侧空插件（仅用于挂载）
client.js       全部 UI / 状态 / 导入导出逻辑
test/          无头 SSR 与 DOM 交互测试
scripts/        README 截图生成脚本（mock 数据）
assets/         截图等展示资源
locale/         插件详情页本地化
icon.svg
LICENSE
```

## 安装

从 npm 安装：

```powershell
dsh plugin --profile desktop add dsh-workspace-treeworks
```

从本地源码安装（开发用）：

```powershell
dsh plugin --profile desktop add link:D:/DSHplugins/工作区优化插件
```

兼容性：需要 DSH `^0.4.0-rc.1`（见 `package.json` 的 `engines.dsh`）。工作区文件夹编辑依赖 0.4 的 `workspaces.environments` / `updateEnvironment` 与 `uiWorkspace.realignBlank`；若运行环境缺少这些能力，文件夹编辑入口会显示不可用提示，其余功能不受影响。

确认 profile 的 `package.json` 的 `dsh.profile.bundles` 中出现 `dsh-workspace-treeworks`，然后重启/刷新 DSH。插件通过覆盖 `sidebar.workspaces` 槽位渲染自己的树；内置工作区插件仍然运行，因此会话打开、新建会话、目录选择等原生能力照常可用。

## 数据格式

```json
{
  "app": "dsh-workspace-tree",
  "version": 1,
  "categories": [{ "id": "c_...", "name": "工作", "parentId": null, "color": "#3b82f6", "collapsed": false, "order": 0 }],
  "workspaces": {
    "<workspaceId>": { "categoryId": "c_...", "note": "", "collapsed": true, "showAll": false, "order": 0 }
  },
  "workspacePaths": { "<workspaceId>": "D:/project" },
  "prefs": { "uncategorizedCollapsed": false, "archivedFilter": "default", "categoryColorStyle": "dot" }
}
```

`workspacePaths` 只在导出文件中提供，用于导入时按路径匹配本机工作区；运行时不需要它。工作区不再单独保存颜色，旧配置或导入文件中残留的 `workspace.color` 会被忽略。工作区的 `order` 为拖拽排序后的顺序值，尚未手动排序时可以是 `null`（按原生工作区顺序显示）。`categoryColorStyle` 支持 `dot` / `text` / `fill`，缺失或未知值回退为 `dot`。工作区文件夹列表属于原生工作区数据，不包含在本插件的导出文件中。

## 测试

需要 Node.js 22 或更高版本：

```powershell
npm install
npm run check
npm test
```

测试覆盖模块加载、slot 注册、渲染、标题栏按钮、分类排序、分类颜色样式切换与持久化、会话相对时间、原生右键菜单目标接线、归档会话筛选与打开保护、分类创建、分类行直接添加工作区、添加后配置分类与备注、工作区文件夹添加 / 设为主文件夹 / 保存与空白会话重对齐、工作区归类与备注编辑、工作区与分类拖拽排序（含跨分类、嵌套和循环保护）、导出、无效导入拦截、按路径合并导入，以及 Esc 关闭弹窗。

## 开发提示

`client.js` 是不经构建的 `window.__ModuleLoader__` 模块，使用 `React.createElement`（无 JSX）。修改后重新加载 DSH 或刷新页面即可；状态结构变更时请递增 `STORAGE_KEY` 版本或增加迁移。

重新生成 README 截图（需要本机安装 Chrome 或 Edge）：

```powershell
npm install
npm run screenshots
```

## 发布到 npm

npm 发布需要人工在交互式终端完成 2FA 验证，详细手动步骤见 [PUBLISH.md](PUBLISH.md)。

## 许可

MIT，见 [LICENSE](LICENSE)。
