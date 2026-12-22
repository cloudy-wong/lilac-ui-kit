<p align="center">
  <img src=".github/assets/logo.png" alt="Lilac UI Kit 图标" width="96" height="96" />
</p>

<h1 align="center">Lilac UI Kit</h1>

<p align="center"><strong>把设计系统，变成可以立刻搭起来的界面。</strong></p>

<p align="center">面向学习与项目管理工作台的开源 UI Kit：40 个原生 Web Components、三套可切换主题、一套语义化 Token 和四个可直接运行的页面模板。</p>

<p align="center">
  <a href="https://github.com/cloudy-wong/lilac-ui-kit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/cloudy-wong/lilac-ui-kit/ci.yml?branch=main&style=flat-square&label=CI&logo=github" alt="CI" /></a>
  <a href="https://github.com/cloudy-wong/lilac-ui-kit/actions/workflows/pages.yml"><img src="https://img.shields.io/github/actions/workflow/status/cloudy-wong/lilac-ui-kit/pages.yml?branch=main&style=flat-square&label=Pages&logo=github" alt="Deploy Pages" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/cloudy-wong/lilac-ui-kit?style=flat-square&color=8b5cf6" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A520-5fa04e?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js >= 20" />
  <a href="docs/components/inventory.md"><img src="https://img.shields.io/badge/Web%20Components-40-6d5bd0?style=flat-square" alt="40 Web Components" /></a>
</p>

<p align="center">
  <a href="https://cloudy-wong.github.io/lilac-ui-kit/"><strong>在线预览</strong></a> ·
  <a href="#页面模板">页面模板</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#组件与架构">组件与架构</a> ·
  <a href="docs/components/inventory.md">组件清单</a>
</p>

[![Lilac UI Kit 文档首页](.github/assets/preview.webp)](https://cloudy-wong.github.io/lilac-ui-kit/)

<p align="center"><sub>Lilac UI Kit 文档首页 · 浅紫主题，可在线切换主题与明暗模式</sub></p>

**目录**　[亮点](#亮点) · [页面模板](#页面模板) · [快速开始](#快速开始) · [使用组件](#使用组件) · [主题与明暗](#主题与明暗) · [组件与架构](#组件与架构) · [文档导航](#文档导航) · [测试与质量](#测试与质量) · [参与贡献](#参与贡献)

<a name="亮点"></a>
## ✨ 亮点

- **40 个原生 Web Components**：22 个基础组件加 18 个业务复合组件，使用 Custom Elements、Shadow DOM 与 CSS Custom Properties 实现，不绑定 React、Vue 或其他框架。
- **三套主题，明暗皆宜**：`Lavender`、`Playful`、`SaaS Blue` 三套主题各含亮色与暗色，共 6 套语义配色，切换时无需改组件代码。
- **一套语义化 Token**：颜色、字号、间距、圆角、阴影和动效统一在 `tokens/` 中定义，再映射为 `--lilac-*` 变量；组件内部不硬编码颜色值。
- **四个开箱即用的页面模板**：项目看板、课程首页、学习计划时间线、课程活动与排期，覆盖常见学习与项目管理场景。
- **无障碍与动效规范**：字体对比度由脚本校验，组件支持键盘操作与焦点管理，并遵循 `prefers-reduced-motion` 设置。
- **可验证的工程**：TypeScript 检查、Vitest 单元测试、Playwright 交互与无障碍测试、截图矩阵均随仓库提供，由 GitHub Actions 持续集成。

> **40** 个组件 · **3** 套主题 · **6** 套语义配色 · **4** 个页面模板 · **0** 运行时依赖

<a name="页面模板"></a>
## 🧩 页面模板

每个示例都内置预览面板，可以直接切换主题、明暗、动效与页面状态。下面四种页面由同一套组件和 Token 搭建：

![四个页面模板：项目看板、课程首页、学习计划、课程活动](.github/assets/templates.webp)

在线体验：[项目看板](https://cloudy-wong.github.io/lilac-ui-kit/examples/project-dashboard/) · [课程首页](https://cloudy-wong.github.io/lilac-ui-kit/examples/learning-home/) · [学习计划](https://cloudy-wong.github.io/lilac-ui-kit/examples/learning-plan/) · [课程活动](https://cloudy-wong.github.io/lilac-ui-kit/examples/course-activity/)

<details>
<summary>支持的 URL 参数</summary>

| 参数 | 可选值 |
|---|---|
| `theme` | `lavender` · `playful` · `saas-blue` |
| `mode` | `light` · `dark` · `auto` |
| `motion` | `reduced` |
| `state` | `default` · `loading` · `empty` · `error` · `no-permission` · `long-content` · `many-items` |

</details>

<a name="快速开始"></a>
## 🚀 快速开始

需要 Node.js 20+ 与 npm。只有运行 `npm run check:tokens` 时才额外需要 Python 3，且仅使用标准库。

```bash
git clone https://github.com/cloudy-wong/lilac-ui-kit.git
cd lilac-ui-kit
npm install
npm run dev        # 文档站与示例：http://127.0.0.1:5173
npm run build      # 类型检查 + 文档站（dist/）+ ESM 库（dist/lib/）+ 类型声明
npm run preview    # 预览构建产物：http://127.0.0.1:4173
```

构建完成后，`dist/` 就是一份可直接部署的静态站点，包含首页和四个页面模板。

<a name="使用组件"></a>
## 💻 使用组件

npm 包尚未发布，目前可通过仓库构建产物或打包器别名接入：

```ts
import 'lilac-ui-kit/reset.css';
import 'lilac-ui-kit/typography.css';
import 'lilac-ui-kit/theme.css';
import { applyTheme, initMode, initTheme } from 'lilac-ui-kit';

initTheme(); // 读取 URL 或 localStorage 中的主题偏好，默认 lavender
initMode();  // 读取 URL 或 localStorage 中的明暗偏好，默认跟随系统

// 需要时手动切换主题
applyTheme('lavender'); // 'lavender' | 'playful' | 'saas-blue'
```

```html
<lilac-button variant="primary">保存计划</lilac-button>
<lilac-progress value="72" label="课程进度"></lilac-progress>
```

`package.json` 已声明 `exports`，通过工作区链接或打包器导入 `lilac-ui-kit` 时会解析到 `dist/lib/lilac-ui-kit.js`；主题与基础样式可通过 `theme.css`、`reset.css`、`typography.css`、`motion.css` 引入。组件在模块加载时自动注册，重复导入不会重复定义。

<a name="主题与明暗"></a>
## 🎨 主题与明暗

三套主题共享同一套语义键，因此切换主题时组件结构不需要改动：

- **Lavender**：浅紫画布、白色大圆角卡片，安静友好，是默认主题。
- **Playful**：明亮活泼，加入贴纸感装饰、连接线与更有弹性的动效。
- **SaaS Blue**：蓝白克制，信息密度更高，适合课程运营与数据看板。

![三套主题的语义色、字体与圆角对比](.github/assets/themes.webp)

明暗模式并不是简单反色，而是同一语义 Token 的另一层取值：

![Lavender 主题浅色与深色首页对照](.github/assets/dark-mode.webp)

- HTML 中使用 `data-lilac-theme` 与 `data-lilac-mode` 切换主题和明暗。
- 代码中可以使用 `applyTheme(theme, { persist })`、`applyMode(mode, { persist })`；初始化使用 `initTheme()`、`initMode()`。
- 辅助 API 包括 `currentMode()`、`resolveMode(mode)`、`isTheme()`、`isMode()`。
- 三套主题的对比度由 `npm run check:tokens` 和单元测试共同校验，正文对比度均达到 WCAG AA。

<a name="组件与架构"></a>
## 🧭 组件与架构

从 Token 到页面，各层保持单向依赖，便于替换其中任意一层：

![Lilac UI Kit 组件展示：基础组件、复合组件与交互状态](.github/assets/components.webp)

```mermaid
flowchart LR
    T["tokens/*.json"] --> G["Token 生成脚本"]
    G --> C["theme.css / --lilac-*"]
    C --> E["LilacElement 基类"]
    E --> K["40 个 Web Components"]
    K --> P["4 个页面模板"]
    K --> L["ESM 库与类型声明"]
    P --> S["Vite 文档站"]
```

- **组件层**：`src/components/lilac-*.ts` 提供 40 个组件，全部基于 `src/core/lilac-element.ts`。
- **样式层**：`src/foundations/` 提供 reset、typography、theme 三类基础 CSS，以及 `src/motion/` 中的动效规则。
- **Token 层**：`tokens/design-tokens.json`、`tokens/motion-tokens.json` 与 `tokens/themes/*.json` 是主题的唯一数据源。
- **文档站**：`index.html`、`site/` 与 `examples/` 由 Vite 构建，Tokens 与 CSS 由同一份源文件生成，确保文档和实现同步。

<details>
<summary>查看目录结构</summary>

```text
lilac-ui-kit/
├── index.html              # 文档与组件总览站
├── site/                   # 文档站脚本与样式
├── src/
│   ├── index.ts            # 公共入口：导出 40 个组件与主题/动效辅助
│   ├── core/               # LilacElement 基类、内联 SVG 图标、基础样式
│   ├── foundations/        # reset / typography / theme CSS
│   ├── components/         # 40 个 lilac-*.ts 组件
│   ├── motion/             # 动效 Token、动画辅助与 reduced-motion
│   └── utils/              # 主题/明暗/动效偏好与焦点工具
├── tokens/                 # design-tokens.json、motion-tokens.json、themes/*.json
├── docs/                   # 设计系统、组件规格、动效规范与页面规格
├── examples/               # 四个页面模板 + shared（预览面板与共享样式）
├── tests/                  # 单元、浏览器、无障碍与视觉测试
├── scripts/                # Token 生成与本地校验脚本
└── .github/workflows/      # CI 与 GitHub Pages 部署
```

</details>

<a name="文档导航"></a>
## 📚 文档导航

| 想了解 | 入口 |
|---|---|
| 项目架构、渲染方式与扩展指南 | [docs/architecture.md](docs/architecture.md) |
| 颜色、字体、间距、圆角与阴影 | [docs/design-system/foundations.md](docs/design-system/foundations.md) |
| 三套主题、对比度与切换行为 | [docs/design-system/theme-spec.md](docs/design-system/theme-spec.md) |
| 40 个组件清单与覆盖情况 | [docs/components/inventory.md](docs/components/inventory.md) |
| 单个组件的属性、插槽与事件 | `docs/components/lilac-*.md` |
| 动效系统与减少动效 | [docs/motion/motion-system.md](docs/motion/motion-system.md)、[docs/motion/reduced-motion.md](docs/motion/reduced-motion.md) |
| 四个页面的布局、状态与响应式 | `docs/pages/{project-dashboard,learning-home,learning-plan,course-activity}.md` |
| 变更记录 | [CHANGELOG.md](CHANGELOG.md) |

<a name="测试与质量"></a>
## ✅ 测试与质量

```bash
npm run check:tokens   # Token、主题对比度、组件/文档覆盖、无硬编码色值
npm run test:unit      # Vitest：组件行为、Token 对比度与动效
npm run build          # TypeScript 类型检查 + 构建站点与库
npm run test:browser   # Playwright：交互、键盘、主题/状态与 axe 断言
npm run test:a11y      # 独立的 axe 无障碍扫描
npm run test:visual    # 三主题、明暗、状态与视口的截图矩阵
npm run test:dock      # 预览停靠钮与底部工具条的遮挡审计
npm run test:all       # 一键运行单元、构建、浏览器、无障碍与截图测试
```

| 检查 | 本地验收结果 |
|---|---|
| Token、对比度与文档覆盖 | 22 / 22 通过 |
| Vitest 单元测试 | 29 / 29 通过 |
| Playwright 浏览器验收 | 20 / 20 通过（含 8 次 axe 扫描，0 违规） |
| 独立 axe 无障碍扫描 | 57 次扫描，0 违规 |
| 截图矩阵 | 71 张截图，0 错误 |

上述结果来自 2026-12-23 的本地全量验收。CI 会在 Ubuntu、Node.js 22 上运行 Token 检查、单元测试、构建、浏览器测试与无障碍扫描。

浏览器类脚本使用 `playwright-core` 驱动本机已安装的 Chrome，找不到时回退到 Edge，不额外下载浏览器二进制。如使用其他 Chromium，可设置 `CHROME_PATH`。运行浏览器测试前需要先执行 `npm run build`。测试产物写入 `evidence/`，该目录不提交到版本库。

## 🚧 已知限制

- 示例使用虚构演示数据，未连接真实后端、登录、支付或内容管理系统。
- 交互与无障碍测试主要在 Chromium 上验证；Firefox、Safari 需要在目标环境中回归验证。
- 暂不支持 RTL 与多语言界面切换，当前界面文案为中文。
- 示例页右侧的预览停靠钮是演示外壳控件，在 360px 宽度下可能压住卡片右缘，但不会遮挡可交互元素。
- 当前版本尚未发布 npm 包，请从仓库构建或通过 Git 依赖使用。

<a name="参与贡献"></a>
## 🤝 参与贡献

欢迎提交 Issue 和 Pull Request 来完善组件、文档与页面模板。开始之前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)；提交改动前建议运行 `npm run test:all`。

<a name="许可证"></a>
## 📄 许可证

代码与文档以 [MIT License](LICENSE) 发布。图标与装饰图形均为项目内原创 SVG，不包含第三方品牌素材。

<a name="stillac"></a>
## 🪻 Stillac · 静紫

Stillac 是 Lilac UI Kit 的前身：以紫色为主色，保持静态、无动效的交互风格。名字取 **Still**（静止、无动效）与 **Lilac**（紫丁香、紫色主题）的组合，让它在名字上就能与现在的 Lilac UI Kit 区分开。

完整的代码与 Studio 工作流保留在独立引用中，不混入 main 的发布内容：

- [Stillac 源码（legacy/studio-devkit 分支）](https://github.com/cloudy-wong/lilac-ui-kit/tree/legacy/studio-devkit)
- [Stillac 归档快照（archive/studio-devkit 标签）](https://github.com/cloudy-wong/lilac-ui-kit/tree/archive/studio-devkit)

---

<p align="center"><sub>当前版本 1.0.0 · 用 Lilac UI Kit 搭建你的下一个学习与工作台界面</sub></p>
