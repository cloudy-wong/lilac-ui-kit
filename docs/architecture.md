# 项目架构

本文档说明 Lilac UI Kit 的分层方式、构建管线、主题与明暗机制，以及扩展新组件时应遵循的约定。

## 分层总览

```text
tokens/*.json
    │  scripts/generate_tokens.py
    ▼
src/foundations/theme.css ── CSS 变量（--lilac-*）
    │
    ▼
src/core/lilac-element.ts ── Shadow DOM 渲染基类
    │
    ▼
src/components/lilac-*.ts ── 40 个自定义元素
    │
    ├── src/index.ts ── ESM 库入口（dist/lib/、dist/types/）
    └── site/、examples/ ── 文档站与四个页面模板（dist/）
```

设计 Token 是唯一的设计事实来源。`src/foundations/theme.css` 把 Token 映射为 `--lilac-*` CSS 变量；组件只消费变量，不在 Shadow DOM 中写死颜色或主题分支。

## 设计与 Token 层

- `tokens/design-tokens.json`：色板、语义色、字体、字号、间距、圆角、阴影、层级等基础 Token。
- `tokens/themes/{lavender,playful,saas-blue}.json`：每套主题的名称、语义色、暗色语义层、圆角与密度等元信息。
- `tokens/motion-tokens.json`：时长、缓动、编排与降级约束。
- `scripts/generate_tokens.py`：由内置主题定义生成上述 JSON 和 `src/foundations/theme.css`。
- `scripts/check_local.py`：校验 Token 结构、亮暗语义对比度、主题键一致性、组件与文档配对、必需章节以及组件中的硬编码颜色。

`theme.css` 通过 `[data-lilac-theme="..."]` 切换主题，通过 `[data-lilac-theme="..."][data-lilac-resolved="dark"]` 提供暗色语义层。`data-lilac-mode` 保存用户选择，`data-lilac-resolved` 保存解析后的实际明暗。

## 组件层

`src/core/lilac-element.ts` 提供 `LilacElement` 抽象基类：

1. 构造函数创建开放的 Shadow DOM。
2. 首次 `connectedCallback` 时拼接 `BASE_CSS`、子类 `styles()` 与 `template()`，只渲染一次。
3. 属性变化由子类在局部更新方法中处理，避免重建节点导致焦点与状态丢失；`defineElement()` 会跳过升级完成前的属性回调。
4. 子类通过 `emit()` 派发带 `detail`、可冒泡并穿透 Shadow DOM 的 `lilac-*` 自定义事件。
5. `defineElement()` 在 `customElements` 可用时注册元素，并在重复导入时跳过已注册的标签。

每个组件文件导出对应类（如 `LilacButton`）并在模块末尾注册 `lilac-button`。`src/index.ts` 统一导出所有组件类以及主题、明暗、动效与焦点辅助函数；导入公共入口即完成全部元素的注册。

组件的公开 API 通过以下方式暴露：

- 属性与布尔属性：由 `observedAttributes` 与内部 `update()` 同步到 Shadow DOM 内部节点和 ARIA 状态。
- 插槽与 CSS Part：通过具名插槽扩展内容，通过 `part` 允许外部主题化。
- 事件：使用 `lilac-` 前缀，例如 `lilac-button-press`、`lilac-theme-change`、`lilac-mode-change`。
- 表单：输入类组件使用 `ElementInternals` 参与表单值与校验，不可用时降级为普通自定义元素。

## 主题、明暗与动效

`src/utils/theme.ts` 负责主题与偏好：

- 主题：`THEMES`、`applyTheme()`、`initTheme()`、`isTheme()`；优先级为 URL `?theme=` → `localStorage` 的 `lilac-theme` → 默认 `lavender`。
- 明暗：`MODES`、`applyMode()`、`initMode()`、`currentMode()`、`resolveMode()`、`isMode()`；优先级为 URL `?mode=` → `localStorage` 的 `lilac-mode` → `auto`。`auto` 跟随 `prefers-color-scheme` 并监听系统变化。
- 动效：`applyMotionMode()`、`initMotion()`、`currentMotionMode()`；同时响应系统 `prefers-reduced-motion` 与 `data-lilac-motion="reduced"`。

`src/motion/` 提供 `animate.ts`（WAAPI 动画、错峰与计数）、`reduced-motion.ts`（降级判定与订阅）、`view-transition.ts`（View Transitions API 封装）与 `motion.css`（公共动效类）。动画在组件卸载时清理，降级模式移除位移、缩放、弹跳与无限循环。

## 文档站与页面模板

- `index.html` + `site/` 构成文档与组件总览站：实时组件示例、主题切换、组件检索与页面模板入口。
- `examples/` 包含四个页面模板，每个模板有 `index.html`、`main.ts`、`styles.css`，共享 `examples/shared/` 中的预览面板、通知逻辑和基础样式。
- 预览面板通过 URL 参数与 DOM 属性切换主题、明暗、七种页面状态和 reduced-motion，便于验收与截图。
- 文档站与 `examples/` 只在演示层使用 `localStorage` 和 URL 参数；组件本身不依赖它们。

## 构建管线

`vite.config.ts` 负责文档站和四个示例页的多页面构建，输出到 `dist/`，使用相对 `base: './'`，因此可部署到 GitHub Pages 的子路径。

`vite.lib.config.ts` 将 `src/index.ts` 构建为 `dist/lib/lilac-ui-kit.js`（ESM，带 sourcemap）；`tsconfig.build.json` 生成 `dist/types/` 类型声明。`npm run build` 依次执行 `tsc --noEmit`、站点构建和库构建。

`package.json` 的 `exports` 暴露库入口、Token、基础 CSS 与动效 CSS；`prepack` 在打包前重新构建。`dist/` 与 `evidence/` 不纳入版本控制。

## 测试布局

- `tests/unit/`：Vitest，在 `happy-dom` 中验证组件行为、Token 对比度与动效辅助。
- `tests/browser/`：Playwright 驱动本机 Chrome，验证交互、键盘操作、主题/明暗/状态切换与 axe 断言。
- `tests/a11y/`：独立的 axe-core 扫描，覆盖三主题、四个页面、页面状态、文档站与移动视口。
- `tests/visual/`：生成截图矩阵与 `evidence/screenshots/` 清单。
- `tests/visual/measure-dock.mjs`：检查预览停靠钮与底部工具条对文字及可交互元素的遮挡。

测试脚本以 `vite preview` 启动构建产物，写入 `evidence/` 的报告不提交版本库。CI 运行 Token 校验、单元测试、构建、浏览器与无障碍测试；`test:visual` 与 `test:dock` 供本地视觉回归使用。

## 扩展组件

新增组件时建议按以下顺序修改：

1. 在 `src/components/` 新建 `lilac-<name>.ts`，继承 `LilacElement`，实现 `styles()`、`template()` 与必要的属性更新。
2. 在文件末尾调用 `defineElement('lilac-<name>', Lilac<Name>)`，并从 `src/index.ts` 导出该类。
3. 在 `docs/components/` 增加 `lilac-<name>.md`，包含 `purpose`、`anatomy`、`api`、`states`、`variants`、`sizes`、`slots`、`events`、`accessibility`、`motion`、`content`、`do_dont`、`testing` 章节；同步更新 `inventory.md`。
4. 在 `index.html`、一个或多个页面模板以及 `tests/` 中补充使用与覆盖。
5. 运行 `npm run check:tokens`、`npm run test:unit`、`npm run build` 与相关浏览器测试。

Token 调整应修改 `scripts/generate_tokens.py` 后重新生成，不要直接手改生成的 `theme.css` 或主题 JSON。

## 发布与部署

- `.github/workflows/ci.yml`：在推送到 `main` 和 Pull Request 时执行校验、单测、构建、浏览器与无障碍测试。
- `.github/workflows/pages.yml`：在推送到 `main` 时构建 `dist/` 并部署到 GitHub Pages。
- 公开页面地址为 `https://cloudy-wong.github.io/lilac-ui-kit/`；由于使用相对 `base`，站点可部署在任意子路径。
