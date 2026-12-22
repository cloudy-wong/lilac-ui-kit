# Changelog

本文件记录 Lilac UI Kit 的版本变更，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

## [1.0.0] - 2026-12-22

### Added

- **设计令牌**：`tokens/tokens.json` 单一来源，`tools/build_tokens.py` 生成 `tokens/tokens.css`；含原始色板 8 族、38 个语义令牌、字阶 / 间距 / 圆角 / 阴影 / 动效 / 层级 / 断点。
- **主题与模式**：3 套主题预设 `lilac`（紫，默认）、`azure`（蓝）、`cream`（米白 + 糖果色），各含 light / dark 两套语义令牌。
- **基础样式**：`css/base.css`（reset、排版、焦点环、布局与文字工具类、图标尺寸、`prefers-reduced-motion`）。
- **基础组件**：`css/components.css` — 按钮 / 图标按钮 / 链接、徽标 / 标签 / 头像组、卡片、表单（输入框 / 文本域 / 下拉 / 搜索 / 复选 / 单选 / 开关）、进度条 / 进度环 / 骨架屏 / 分隔线 / 工具提示、提示条 / 空状态 / 图标底、Tabs / 分段控件 / 面包屑 / 分页 / 下拉菜单、表格 / 列表 / 折叠面板 / 指标、Modal / Toast。
- **复合组件**：`css/composites.css` — AppShell / Sidebar / Rail / Topbar / PageHead、Banner、StatCard、ProgressCard、RingStat、CourseCard、ArticleCard、EventCard、Notification、AddZone、UpgradeCard、CalendarStrip、WeekGrid、TimelinePlan、Palette、Theme Dock、深色设备框。
- **交互行为**：`js/components.js` — 主题 / 模式切换与持久化、下拉菜单、Tabs、Modal（焦点循环 / Esc / 焦点归还）、Toast、关闭提示、复制；`js/icons.js` — 47 个原创内联 SVG 图标。
- **页面模板**：`templates/` — `project-dashboard.html`（图 1）、`learning-home.html`（图 2）、`learning-plan.html`（图 3）、`course-activity.html`（图 4）、`starter.html`（起始模板）。
- **预览与文档站**：`preview/index.html`、`foundations.html`、`components.html`、`theme-lab.html`（实时调色、导出 CSS、WCAG 对比度检查）。
- **工具**：`tools/build_tokens.py`、`tools/check.py`（令牌一致性、硬编码颜色、令牌引用、链接、图标引用、可访问性属性、体积预算等）。
- **文档**：`README.md`、`DESIGN.md`、`TOKENS.md`、`COMPONENTS.md`、`README` 与 `LICENSE`（MIT）。

### Known limitations

- 仅在 Chrome / Edge 桌面端与窄屏视口做视觉验证；Safari 未单独验证。
- 交互脚本使用 `color-mix()` 与 `:focus-visible`，需要较新的浏览器；不支持 IE11。
- 未提供打包构建（按设计即零构建静态文件）。
