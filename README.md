<div align="center">

# Lilac UI Kit × UI Kit Studio

**一套复制即用的零依赖 UI 开发套件，外加一个能持续生产 UI Kit 的 Agent 工作区。**

从四张参考图出发，Lilac 沉淀了可复用的设计令牌、组件与页面模板；UI Kit Studio 则把这套生产方法固化为提示词、模板、契约与检查脚本，让下一套 UI Kit 的交付同样可复现。

[![Lilac UI Kit](https://img.shields.io/badge/Lilac%20UI%20Kit-1.0.0-5B4BE8?style=flat-square)](CHANGELOG.md)
[![UI Kit Studio](https://img.shields.io/badge/UI%20Kit%20Studio-StarWork%20%C2%B7%2019%20prompts-A82C7E?style=flat-square)](studio/README.md)
[![Lumo UI Kit](https://img.shields.io/badge/Lumo-Web%20Components%20%C2%B7%2040-155CCB?style=flat-square)](studio/output/lumo-ui-kit/README.md)
[![License](https://img.shields.io/badge/license-MIT-12A67A?style=flat-square)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-0-5B4BE8?style=flat-square)](#-为什么是-lilac-ui-kit)
[![WCAG](https://img.shields.io/badge/WCAG-2.1%20AA-12A67A?style=flat-square)](#-质量与可访问性)
[![CI](https://github.com/cloudy-wong/lilac-ui-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/cloudy-wong/lilac-ui-kit/actions/workflows/ci.yml)

[🌐 在线预览](https://cloudy-wong.github.io/lilac-ui-kit/preview/) · [设计规范](DESIGN.md) · [令牌手册](TOKENS.md) · [组件手册](COMPONENTS.md) · [Studio 工作区](studio/README.md) · [Lumo 样例](studio/output/lumo-ui-kit/README.md)

<img src="docs/screenshots/preview-overview.jpg" alt="Lilac UI Kit 预览站总览" width="100%">

</div>

## 🗂️ 仓库里有什么

这个仓库把「成品」和「生产线」放在一起：

| 部分 | 位置 | 它是什么 |
|---|---|---|
| **Lilac UI Kit** | 仓库根目录 | 零依赖 HTML / CSS / JS 设计系统：38 个语义令牌、3 套主题 × 浅深模式、35+ 基础 + 21 个复合组件、5 套页面模板、离线预览站与 Theme Lab。 |
| **UI Kit Studio** | [`studio/`](studio/README.md) | StarWork 工作区：19 个提示词模块、23 个模板、领域契约、40 组件目录、5 个校验脚本、质量闸门 G1–G8，按 UX / UI 系统 / 动效 / Web Components 四轨交付。 |
| **Lumo UI Kit** | [`studio/output/lumo-ui-kit/`](studio/output/lumo-ui-kit/README.md) | Studio 的参考产出：原生 Web Components + TypeScript，40 个组件、3 主题 × 明暗、4 个可运行页面模板，附单元、浏览器、axe 与截图证据。 |

**怎么选？**

- 想马上写页面、只要现成的 Token / 组件 / 模板 → 直接用根目录的 **Lilac UI Kit**。
- 想从新需求或参考图出发，生成一套带 UX、设计系统、动效规范与 Web Components 实现的新 UI Kit → 打开 [`studio/`](studio/README.md)。
- 想先看 Studio 能产出什么 → 从 [`studio/output/lumo-ui-kit/`](studio/output/lumo-ui-kit/README.md) 开始。

## ✨ 为什么是 Lilac UI Kit

- **零依赖、零构建**：纯静态 HTML / CSS / JS，无框架、无打包器、无 CDN、无远程字体；`file://` 双击即可打开全部页面。
- **一套语言，三套主题**：`lilac` 紫 / `azure` 蓝 / `cream` 米白，每套均含独立的 light / dark 语义令牌，切换属性即可换肤。
- **完整的组件层**：35+ 基础组件 + 21 个业务复合组件（AppShell、进度卡、课程卡、周日程、时间线、Theme Dock 等），统一 `.uik-` 命名与 `data-uik-*` 行为挂载。
- **五套整页模板**：四张参考场景各一套高保真整页模板 + 一个可复制的 AppShell 起始页，全部由套件组件拼装。
- **自带设计工作流**：离线预览文档站、实时调色的 Theme Lab、CSS 覆盖片段导出、WCAG 对比度检查器、47 个原创 SVG 图标。
- **令牌驱动、可校验**：`tokens/tokens.json` 单一来源生成 `tokens.css`；组件与内联样式零硬编码颜色，`tools/check.py` 12 项自动检查 + 186 组 WCAG AA 对比度审计。
- **可访问性内置**：语义化结构、键盘可达、`:focus-visible` 焦点环、Modal 焦点循环与归还、ARIA 状态、`prefers-reduced-motion` 降级。

## 🚀 5 分钟上手

**1）先逛预览站**：直接打开[在线预览](https://cloudy-wong.github.io/lilac-ui-kit/preview/)，或双击本地 `preview/index.html`（无需服务器、无需安装）。右上角 Theme Dock 可随时切换主题与深浅模式；主题工作台可实时调色并复制 CSS 覆盖片段。

**2）复制到你的项目**：把 `tokens/`、`css/`、`js/` 复制进工程，按固定顺序引入：

```html
<!DOCTYPE html>
<html lang="zh-CN" data-theme="lilac" data-mode="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="tokens/tokens.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/composites.css">
  <script src="js/icons.js" defer></script>
  <script src="js/components.js" defer></script>
</head>
<body>
  <main class="uik-container" style="padding-block: 40px;">
    <div class="uik-card">
      <div class="uik-card__head">
        <h2 class="uik-card__title">Hello, Lilac</h2>
        <span class="uik-chip uik-chip--mint"><span class="uik-chip__dot"></span>On track</span>
      </div>
      <p class="uik-small uik-muted">零依赖、令牌驱动、主题可切换。</p>
      <div class="uik-card__foot">
        <button type="button" class="uik-btn">主要按钮</button>
        <button type="button" class="uik-btn uik-btn--soft">次要按钮</button>
      </div>
    </div>
  </main>
</body>
</html>
```

**3）开始拼页面**：从 [`templates/starter.html`](templates/starter.html) 或场景模板复制结构，查 [COMPONENTS.md](COMPONENTS.md) 替换组件；图标用 `<svg class="uik-icon"><use href="#i-home"></use></svg>`。

## 🎨 主题与深浅模式

| 主题 | 气质 | 主色 light / dark | 适合场景 |
|---|---|---|---|
| `lilac` 紫（默认） | 柔和薰衣草 + 糖果色点缀 | `#5B4BE8` / `#9C90FF` | 项目管理、学习平台（参考图 1、2） |
| `azure` 蓝 | 清爽电光蓝 + 浅蓝画布 | `#155CCB` / `#5FA0FF` | 课程活动、数据工作台（参考图 4） |
| `cream` 米白 | 黑框米白 + 高饱和糖果色 | `#1C1B22` / `#F5F2EA` | 学习计划、内容型应用（参考图 3） |

- **属性切换**：`<html data-theme="lilac|azure|cream" data-mode="light|dark">`
- **脚本切换**：`UIK.setTheme("azure")`、`UIK.setMode("dark")`、`UIK.toggleMode()`，偏好自动存入 `localStorage`（`uik:theme`、`uik:mode`），并派发 `uik:themechange`。
- **组件无感**：组件只消费语义令牌，换主题不改任何一行组件代码；深色模式不是简单反色，而是单独校准过的深底与提亮主色。

## 🧩 组件与页面模板

**基础组件 35+**（`.uik-` 前缀，变体用 `--modifier`）：Button / IconButton / Link、Field / Input / Textarea / Select / Search / Checkbox / Radio / Switch、Card / Badge / Chip / Avatar / AvatarGroup / Progress / Ring / Skeleton / Divider / Tooltip / Alert / Empty / Tile、Tabs / Segmented / Breadcrumb / Pagination / Dropdown / Accordion、Table / List / Stat、Modal、Toast。

**复合组件 21 个**：AppShell、Sidebar、Rail、Topbar、PageHead、Banner、StatCard、ProgressCard、RingStat、CourseCard、ArticleCard、EventCard、Notification、AddZone、UpgradeCard、CalendarStrip、WeekGrid、TimelinePlan、Palette、Theme Dock、Frame。

**页面模板**：

| 模板 | 参考场景 | 亮点 |
|---|---|---|
| [项目仪表盘](templates/project-dashboard.html) | 参考图 1 · 紫调看板 | 通知、任务分配、周日历、待办进度、进度环、升级卡、会议卡；阶段按钮真实切换 6 个面板 |
| [学习平台首页](templates/learning-home.html) | 参考图 2 · 粉紫学习平台 | 图标侧轨 + 搜索顶栏、Banner、三色进度卡、文章卡、选课日历、课程购买卡 |
| [学习计划](templates/learning-plan.html) | 参考图 3 · 黑框米白 + 糖果色 | 统计胶囊、虚线连接时间线、糖果色 My Events、底部 Palette 工具条 |
| [课程活动](templates/course-activity.html) | 参考图 4 · 蓝调工作台 | 渐变课程卡、环形进度列表、Planning 周时间块（4 个周面板） |
| [起始页](templates/starter.html) | — | 标准 AppShell + 指标卡 + 表格 + 活动流，复制后替换内容即可开始新页面 |

> 完整类名、属性、API 与可复制片段见 [COMPONENTS.md](COMPONENTS.md)；全部可交互示例见 [`preview/components.html`](preview/components.html)。

## 🎛️ 预览站与主题工作台

预览站是完全离线的静态文档站，`file://` 直接打开即可：

| 页面 | 内容 |
|---|---|
| [`preview/index.html`](preview/index.html) | 套件总览、特性、5 分钟上手、模板画廊、目录结构 |
| [`preview/foundations.html`](preview/foundations.html) | 设计规范：实时色板（当前主题计算值）、字阶、间距、圆角、阴影、动效、47 个图标、Do & Don't |
| [`preview/components.html`](preview/components.html) | 组件图鉴：全部基础与复合组件示例，可直接点击、切换、弹窗、Toast |
| [`preview/theme-lab.html`](preview/theme-lab.html) | **主题工作台**：实时覆盖主色 / 画布 / 卡片 / 文字 / 圆角 → 预览区即时生效 → 复制 CSS 覆盖片段；内置 WCAG 2.1 对比度检查器（AA / AAA） |

<p align="center">
  <img src="docs/screenshots/preview-theme-lab.jpg" alt="主题工作台页面" width="100%" loading="lazy">
</p>
<p align="center"><strong>主题工作台</strong> — 实时调色、导出 CSS 覆盖片段与 WCAG 对比度检查</p>

## 🔧 令牌定制与质量

令牌唯一来源是 `tokens/tokens.json`，`tokens/tokens.css` 由脚本生成（不要手改）：

```bash
python tools/build_tokens.py            # tokens.json -> tokens.css
python tools/build_tokens.py --check    # 校验 tokens.css 与 tokens.json 一致
python tools/check.py                   # 12 项质量检查（含 186 组 WCAG 对比度）
```

**临时覆盖**（写在本页样式或 Theme Lab 导出的片段里）：

```css
:root {
  --uik-primary: #6D4AFF;
  --uik-radius-xl: 20px;
}
```

**永久定制**：改 `tokens/tokens.json`（色值、圆角、阴影或新增一套 `themes.<name>`）→ 重新生成 → 运行检查。字段含义与 38 个语义令牌的完整对照见 [TOKENS.md](TOKENS.md)。

### 质量与可访问性

- `python tools/check.py` → **12 passed / 0 failed**：令牌同步、6 组主题 × 38 个语义令牌完整、**186 组 WCAG 对比度**（正文与状态文字 ≥ 4.5:1、控件边框 ≥ 3:1）、组件与内联样式零硬编码颜色、令牌引用全部有效、HTML 中 `.uik-*` 类全部有定义、全部 Lilac 页面相对链接可达且无外部网络依赖、47 个图标 253 处引用有效、基础可访问性（`lang` / viewport / 按钮可访问名称 / 表单标签 / 唯一 id）、无内联事件与 `eval`、核心运行时 97.7 KB（预算 250 KB）。
- **WCAG 2.1 AA 校准**：浅色状态色采用 700 阶深色值、深色模式使用提亮值；新增 `--uik-border-control` 专用于输入控件边界；Theme Lab 可随时复验任意前景 / 背景组合。
- **多轮独立评审**：经过 3 轮外部独立评审与修复闭环，问题覆盖对比度、触控目标、键盘导航、ARIA、按钮默认样式、面板嵌套与文案合规。
- **浏览器实测**：Chrome 159 headless 打开全部 9 个页面与 3 种主题变体；Tabs 切换、面板显隐、主题持久化均经 DOM 实测（截图见 `docs/screenshots/`）。

## 🛠️ UI Kit Studio

[`studio/`](studio/README.md) 是一个专门用来生产 UI Kit 的 **StarWork 工作区**。它不预置 UI Kit 成品，而是在你给出需求与参考图后，按四轨交付：

| 轨道 | 交付内容 | 关键文件 |
|---|---|---|
| **UX 设计** | 用户画像、JTBD、信息架构、任务流与状态流、线框、UX 文案、可用性测试、启发式评估、无障碍要求 | `templates/`、[`prompts/ux-design.md`](studio/prompts/ux-design.md) |
| **UI 系统** | 语义 Token、三套主题、组件清单与规格、四类页面模板 | [`config/ui-kit.contract.json`](studio/config/ui-kit.contract.json)、[`component-catalog.json`](studio/modules/ui-kit-system/component-catalog.json) |
| **动效规范** | 动效 Token、状态动效、进入/退出、页面与主题切换、编排、reduced-motion、性能与清理 | `prompts/motion-system.md`、`scripts/check_motion.py` |
| **Web Components 代码** | `uk-` 前缀自定义元素、Shadow DOM、CSS Custom Properties、slot/part、CustomEvent、表单关联、无障碍、TypeScript、Vite 构建、测试与示例 | `prompts/web-components.md` |

**已确认基线**：原生 Web Components + TypeScript + CSS Custom Properties + Shadow DOM；主题为 Lavender（默认）/ Playful / SaaS Blue；页面模板为项目看板、学习首页、学习计划时间线、课程活动与排期；参考图 R1–R4，视觉 DNA 见 [`studio/reference/visual-dna.md`](studio/reference/visual-dna.md)。

### 最短使用路径

在支持工具调用的 Agent Harness 中打开 `studio/`，直接给需求即可，例如：

> 用 R1–R4 的风格，为我的学习与项目管理产品生产一套 UI Kit：先做 UX 流程和线框，再做 Token、组件、动效和 Web Components 实现，最后给出示例与验收报告。

Agent 会读取 `ENTRY.md`、`starwork.json` 与 `prompts/index.json`，按需加载领域提示词，并调用脚本完成检查。也可以手动运行：

```bash
cd studio
python3 bin/sw selfcheck                               # 工作区自检
python3 bin/sw tests                                   # 内置测试（需要 openssl）
python3 scripts/run_checks.py --json                   # 契约 / Token / UX / 动效检查
python3 scripts/run_checks.py --output <ui-kit-output> --json   # 校验生成出的 UI Kit
```

> Windows 上可运行 `selfcheck` 与领域检查；`bin/sw tests` 依赖 `openssl`，完整验收建议在 Linux / macOS 或 CI 中执行。详见 [`studio/WINDOWS.md`](studio/WINDOWS.md)。

### 质量闸门

[`quality-gates.json`](studio/modules/ui-kit-system/quality-gates.json) 定义 G1–G8，每个闸门必须指向真实产物与证据，不能只写“已完成”：

1. 参考图与风格 DNA
2. UX 设计完整性
3. Token 与三主题
4. 组件规格与实现
5. 动效系统
6. 页面模板
7. 视觉与无障碍验收
8. 独立评审与交接

工作区当前包含 **19 个提示词模块、23 个模板、5 个校验脚本、1 个总入口、12 个单元测试、40 个组件目录条目**；构建证据在 [`studio/evidence/`](studio/evidence/)（含自检、内置测试、领域检查、可移植性、独立评审与交接），残余风险见 [`studio/docs/handoff.md`](studio/docs/handoff.md) 与 [`studio/DELIVERY.md`](studio/DELIVERY.md)。

### Studio 目录地图

```text
studio/
├─ ENTRY.md / AGENTS.md / starwork.json     入口与工作区清单
├─ README.md / DELIVERY.md / ACCEPTANCE.md  使用说明、交付说明、验收场景
├─ prompts/                                 基础治理 + 领域提示词（19 个模块）
├─ templates/                               UX / UI / 动效 / 页面 / QA / 交接模板（23 个）
├─ config/ui-kit.contract.json              领域契约
├─ modules/ui-kit-system/                   领域剧本、组件目录、主题策略、质量闸门
├─ reference/                               参考图视觉 DNA、主题映射、使用边界
├─ scripts/                                 契约、Token、UX、动效检查与总入口
├─ tests/                                   领域单元测试（含正反用例）
├─ bin/                                     StarWork 确定性 CLI 与治理命令
├─ tools/ adapters/ plugins/ library/ memory/ 继承的 StarWork 核心能力
├─ evidence/                                构建与验收证据
├─ output/                                  参考产出（Lumo UI Kit 及 R2 补丁）
├─ .starwork/ / .inherit/                   构建状态与选择性继承清单
└─ .patch-backups/                          补丁备份
```

## 🧪 Lumo UI Kit：Studio 的参考产出

[`studio/output/lumo-ui-kit/`](studio/output/lumo-ui-kit/README.md) 展示了 Studio 走完四轨后的完整结果：

- **40 个框架无关 Web Components**（22 个 primitives + 18 个 composites），原生 Custom Elements + Shadow DOM + TypeScript + Vite。
- **3 主题 × 明暗**：Lavender / Playful / SaaS Blue，共 6 套语义配色；支持 `light / dark / auto` 与 `prefers-color-scheme`。
- **4 个可运行页面模板**：项目看板、课程首页、学习计划时间线、课程活动与排期；每个页面支持 7 种状态与 `?motion=reduced`。
- **可复核的交付证据**：25 个单元测试、20 个浏览器测试、axe 无障碍扫描、截图与日志，位于 `studio/output/lumo-ui-kit/evidence/`。
- **可直接作为库使用**：`dist/lib/lumo-ui-kit.js`（约 241 KB，gzip 约 48 KB）与 `dist/types/` 已随仓库构建；组件文档见 [`docs/components/inventory.md`](studio/output/lumo-ui-kit/docs/components/inventory.md)。

```bash
cd studio/output/lumo-ui-kit
npm install          # 首次运行需要；node_modules 不入库
npm run dev          # http://127.0.0.1:5173
npm run build        # 类型检查 + 示例站 + ESM 库
npm test             # 单元测试 + 构建 + 浏览器交互测试
npm run test:a11y    # axe 无障碍扫描（可选）
```

> Lumo 的 `package.json` 版本为 1.1.0（包含 R2 修复），其 README 中仍保留 1.0.0 的方案描述；如果需要重新运行浏览器测试，请确保本机有 Chrome。

## 📁 完整目录结构

```text
lilac-ui-kit/
├─ tokens/ · css/ · js/ · templates/ · preview/ · tools/    Lilac UI Kit 本体
├─ docs/screenshots/                  README 与文档配图
├─ evidence/ · requirements.md · DELIVERY.md · feature-matrix.json   根工作区交付与验收记录
├─ studio/                            UI Kit Studio 工作区（详见上一节）
├─ .github/workflows/ci.yml           三套检查的 CI
├─ README.md · DESIGN.md · TOKENS.md · COMPONENTS.md · CHANGELOG.md · LICENSE
└─ index.html · .nojekyll             GitHub Pages 入口（跳转至 preview/）
```

## 📚 文档索引

| 文档 | 读它了解 |
|---|---|
| [DESIGN.md](DESIGN.md) | Lilac 设计定位、四图映射、色彩 / 字体 / 间距 / 圆角 / 阴影 / 动效、组件设计约定、可访问性、Do & Don't |
| [TOKENS.md](TOKENS.md) | 令牌命名、`tokens.json` 结构、原始色板、38 个语义令牌、三套主题、定制流程与深色适配 |
| [COMPONENTS.md](COMPONENTS.md) | 全部组件类名、变体、尺寸、`data-uik-*` 行为、`window.UIK` API、可复制片段、扩展清单 |
| [CHANGELOG.md](CHANGELOG.md) | 版本记录（Keep a Changelog 风格） |
| [`studio/README.md`](studio/README.md) | Studio 的四轨交付、使用路径、目录地图与边界 |
| [`studio/DELIVERY.md`](studio/DELIVERY.md) · [`studio/ACCEPTANCE.md`](studio/ACCEPTANCE.md) | Studio 的交付说明、验收场景与残余风险 |
| [`studio/output/lumo-ui-kit/README.md`](studio/output/lumo-ui-kit/README.md) | Lumo 的快速开始、组件用法、测试命令与证据索引 |
| [LICENSE](LICENSE) | MIT 许可证 |

## 🌐 浏览器支持

- **Lilac UI Kit**：面向近两年的 Chrome / Edge / Firefox（使用 CSS 变量、`color-mix()`、`:focus-visible`、`<details>` 与 `<use href>`）。不支持 IE11。样式层无 JS 依赖；交互为渐进增强，禁用 JS 时内容与布局仍可读。
- **Lumo UI Kit**：依赖 Custom Elements、Shadow DOM、CSS Custom Properties 与 ESM，面向现代常青浏览器。

## 🤝 参与贡献

1. Fork 并新建分支（`feat/xxx` 或 `fix/xxx`）。
2. 修改 Lilac 时：颜色只引用 `--uik-*` 令牌；样式用 `.uik-` 前缀、令牌驱动；交互走 `data-uik-*` 事件委托，不写内联 `onclick`；同步更新 [COMPONENTS.md](COMPONENTS.md)、预览示例与 [CHANGELOG.md](CHANGELOG.md)，提交前运行 `python tools/check.py`。
3. 修改 Studio 时：遵循 [`studio/AGENTS.md`](studio/AGENTS.md) 与 [`studio/ENTRY.md`](studio/ENTRY.md)，不要绕过治理命令或伪造人类确认回执；提示词、模板、契约与检查脚本需同步更新。
4. 修改 Lumo 时：保持组件只消费 `--uk-*` 语义变量、不硬编码主题分支或原始色值；提交前运行 `npm test`。
5. 推送前可参考 [`.github/workflows/ci.yml`](.github/workflows/ci.yml) 在本地跑完对应检查；CI 在 Ubuntu 上运行 Lilac、Studio 与 Lumo 三组任务。

## 📄 许可证与素材

- 代码与文档采用 [MIT License](LICENSE)。
- Lilac 的设计语言参考了四张 UI 设计截图，仅作风格参考；模板中的英文文案已全部原创改写，图标与插画均为原创几何 SVG / CSS 绘制，**不包含参考图中受版权保护的素材**。
- Studio 工作区代码与文档为本次构建产出；参考图不随工作区分发，后续使用的字体、图标、插画与第三方库需记录来源与许可证。
