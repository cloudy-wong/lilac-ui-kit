# Changelog

本文件记录 Lumo UI Kit 的版本变更。格式参考 Keep a Changelog，版本号遵循语义化版本。

## 1.0.0 — 2026-12-22

首个完整版本：UX、UI 系统、动效与 Web Components 四轨交付。

### 新增

- **设计系统与 Token**
  - `tokens/design-tokens.json`（色板、13 个语义色、字体、间距、圆角、阴影、网格、层级）与 `tokens/motion-tokens.json`（时长、缓动、编排、降级契约）。
  - 三主题 `tokens/themes/{lavender,playful,saas-blue}.json`，共用同一套语义键；正文与表面组合对比度全部 ≥ 4.5:1。
  - `src/foundations/{reset,typography,theme}.css`：语义 Token 映射为 `--uk-*` 变量，组件零主题分支。
- **40 个框架无关 Web Components**（22 primitives + 18 composites）
  - 表单：`uk-input`、`uk-textarea`、`uk-select`、`uk-checkbox`、`uk-radio`、`uk-switch`（`ElementInternals` 参与表单值与校验）。
  - 反馈与导航：`uk-button`、`uk-icon-button`、`uk-badge`、`uk-avatar`、`uk-progress`、`uk-progress-ring`、`uk-tooltip`、`uk-dropdown`、`uk-tabs`、`uk-segmented-control`、`uk-breadcrumb`、`uk-pagination`、`uk-skeleton`、`uk-toast`、`uk-modal`、`uk-drawer`。
  - 复合业务块：`uk-app-shell`、`uk-sidebar`、`uk-topbar`、`uk-card`、`uk-stat-card`、`uk-progress-card`、`uk-course-card`、`uk-task-item`、`uk-notification-item`、`uk-week-strip`、`uk-schedule-timeline`、`uk-event-card`、`uk-assignment-card`、`uk-meeting-card`、`uk-upgrade-card`、`uk-data-table`、`uk-filter-bar`、`uk-empty-state`。
  - 公共入口 `src/index.ts` 导出全部组件类与 `applyTheme`、`applyMotionMode`、`animateElement`、`runStagger`、`withViewTransition`、`trapTabKey` 等辅助；产物为 `dist/lib/lumo-ui-kit.js` + `dist/types/`。
- **动效系统**
  - `src/motion/` 下的 `motion.css`、`animate.ts`、`reduced-motion.ts`、`view-transition.ts`：只对 `transform` / `opacity` / 颜色 / 阴影 / `stroke-dashoffset` 做过渡，WAAPI 动画与计时器在组件卸载时清理。
  - `prefers-reduced-motion` 与 `data-uk-motion="reduced"` 双通道降级：移除位移、缩放、弹跳与无限循环，保留即时状态变化。
- **四个页面模板与示例**
  - `examples/project-dashboard`（项目看板）、`examples/learning-home`（课程首页）、`examples/learning-plan`（学习计划时间线）、`examples/course-activity`（课程活动与排期）。
  - 示例页共享预览面板：三主题切换、七种页面状态（默认 / 加载中 / 空数据 / 加载失败 / 无权限 / 超长内容 / 超多数据）、动效偏好、页面互链。
- **文档与 UX**
  - `docs/ux/`：画像与 JTBD、信息架构、任务流、四个线框、UX 文案、可用性计划、启发式评审、可访问性需求、追踪矩阵。
  - `docs/design-system/`、`docs/components/`（`inventory.md` + 40 份 13 章节规格）、`docs/motion/`、`docs/pages/`。
  - 文档站 `index.html`：三主题实时演示 23 个组件、四个页面模板入口、质量与交接索引。
- **测试与证据**
  - 单元测试 25 条（组件行为 15 / Token 6 / 动效 4）；Playwright 浏览器验收 20 条（交互、键盘、主题与 URL 状态、reduced-motion、axe、固定浮层遮挡与焦点安全区）。
  - 独立 axe 扫描 41 次（三主题 × 四页、六状态、文档站、移动视口），0 violations。
  - 截图矩阵 55 张（三主题 × 四页 × 桌面/移动、六状态、reduced-motion、文档站），附尺寸与 SHA-256 清单。
  - `scripts/check_local.py` 13 项本地自检；`tests/visual/measure-dock.mjs` 固定浮层遮挡审计。

### 变更（相对初稿的收敛）

- 示例页预览入口由右下角圆形浮钮改为右侧边缘停靠标签，并新增 `html { scroll-padding-bottom }`，避免遮挡卡片文字、顶栏控件与被聚焦元素。
- `docs/components/inventory.md` 的“示例与覆盖”列改为扫描真实引用生成，不再硬编码；`docs/components/*.md` 头部同步标注真实覆盖位置。
- 文档中失效的脚本/测试路径引用（旧工作区校验脚本名与不存在的对比度测试文件）修正为仓库内真实存在的 `scripts/check_local.py`、`tests/unit/tokens.test.ts` 与工作区 `scripts/run_checks.py`。
- 文档站新增面包屑、活动卡、分页、统计卡与课程卡实时示例，组件文档覆盖率达到 40/40。
- 修复组件属性与规格不一致：`uk-input` 监听 `invalid`、`uk-button` 监听 `type`、`uk-icon-button` 监听 `title`、`uk-switch` 监听 `value`、`uk-filter-bar` 监听 `expanded` 并同步 `aria-expanded`；移除未实现的 `uk-notification-item` `readable` 属性。
- 修复 `uk-dropdown` / `uk-tooltip` 无法通过 `open` 属性外部控制的问题；移除指向 Shadow 根的跨根 `aria-controls`，`uk-tooltip` 改用同根隐藏说明节点建立 `aria-describedby`；`uk-tabs` 禁用项补充 `aria-disabled` 并统一透明度 0.55。
- 组件规格的测试章节改为按真实引用生成（区分“已覆盖 / 未单独覆盖”），不再声称每个组件都有独立单元测试。

### 已知限制

- 仅 Chromium（Chrome 159 / Windows）实测，Firefox 与 Safari 需在目标环境回归。
- 可用性测试计划已定义但未执行真实用户测试。
- 移动端 360px 下，右侧边缘停靠的预览标签会压住卡片右缘（约 10–26px，不与可交互元素重叠）。
- 学习计划页底部悬浮工具条按设计固定居中，滚动时经过内容上方（桌面首屏会压住第三个节点卡的标题区，移动端首屏压住图例与徽标）；已用 `scroll-padding-bottom` 保证焦点不被遮挡。见 `docs/qa/visual-qa.md`。
