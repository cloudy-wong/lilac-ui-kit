# Changelog

本文件记录 Lilac UI Kit 的公开版本变更。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

## [未发布]

### 修复

- **周节奏日期条**：「今天」圆点标记原本与「N月」文字重叠 3px，现改为独占底部间距带，实测垂直间距 9px，选中态圆点仍保持可见。
- **课程首页「今日专注」卡片**：插槽内容原本贴在进度条轨道上（间距 0px），现按 `--lilac-space-3` 均分段落间距，按钮与进度条间距 12px。
- **顶部工具栏搜索框**：搜索槽宽度上限由 440px 收窄为 320px，不再与下方长条 banner 争抢横向空间；移动端整行搜索行为不变。

## [1.0.0] - 2026-12-23

Lilac UI Kit 的首次公开发布，以原有的 Lumo UI Kit 1.1.0 为基础重新命名与整理。

### 新增

- **设计 Token 与主题**
  - 三套主题：Lavender、Playful、SaaS Blue，共用语义色键。
  - 三主题各自的亮色/暗色语义层，共 6 套语义配色；支持 `light`、`dark`、`auto` 三种明暗偏好。
  - `applyTheme()`、`applyMode()`、`initTheme()`、`initMode()` 等主题辅助函数，以及 `lilac-theme-change`、`lilac-mode-change` 事件。
  - 颜色、字体、字号、间距、圆角、阴影与动效的 JSON Token，`--lilac-*` CSS 变量和生成脚本。
- **40 个框架无关 Web Components**
  - 22 个基础组件与 18 个业务复合组件，覆盖按钮、表单、反馈、导航、布局、卡片、任务、课程、排期、表格与空状态等。
  - 基于 Custom Elements 与 Shadow DOM；仅使用 `--lilac-*` 变量进行主题化，不依赖前端框架。
  - 提供 ESM 库构建、TypeScript 类型声明、公共入口导出、属性监听与 `lilac-*` 自定义事件。
- **页面模板与文档站**
  - 项目看板、课程首页、学习计划时间线、课程活动与排期四个可运行示例。
  - 页面支持三主题、明暗模式、七种页面状态与 reduced-motion 的切换，可通过 URL 参数直达。
  - 文档与组件总览站，包含实时组件示例、主题切换与页面模板入口。
- **动效与无障碍**
  - 动效 Token、WAAPI 与 View Transitions 辅助，组件卸载时清理动画。
  - 响应 `prefers-reduced-motion` 与 `data-lilac-motion="reduced"`。
  - 键盘操作、可见焦点、焦点陷阱与归还，表单控件通过 `ElementInternals` 参与表单。
  - Token 对比度校验、axe-core 扫描与固定浮层遮挡审计。
- **工程与发布**
  - Vitest 单元测试、Playwright 浏览器测试、独立无障碍扫描、截图矩阵与遮挡审计脚本。
  - GitHub Actions 持续集成与 GitHub Pages 自动部署。
  - 贡献指南、Issue 模板、Pull Request 模板、MIT 许可证与重新编写的 README。

### 变更

- 将原 Lumo UI Kit 1.1.0 的名称、包名、CSS 前缀、事件前缀和文档统一迁移为 Lilac，公开版本号从 `1.0.0` 开始。
- 移除交付过程中的本地证据、内部评审与工作区专用脚本，只保留产品源码、文档与可复现的测试脚本。
- 修正文档中的旧脚本与路径引用，补充库导出、主题与明暗 API 的说明。

### 已知限制

- 暂未发布 npm 包，需从仓库构建或通过 Git 依赖使用。
- 自动化浏览器与无障碍测试主要在 Chromium 上验证，Firefox 与 Safari 需要目标环境回归。
- 暂不支持 RTL 与多语言界面。
