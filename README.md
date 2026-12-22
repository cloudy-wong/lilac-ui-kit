<div align="center">

# Lilac UI Kit

**为仪表盘、学习平台与工作台而生的零依赖 UI 开发套件**

从四张 UI 设计参考图提炼出的统一设计语言：紫调主视觉、大圆角卡片、柔和投影、胶囊控件与糖果色点缀。
纯 HTML / CSS / JS，零依赖、零构建、可离线运行——复制文件即可并入任何项目。

[![Version](https://img.shields.io/badge/version-1.0.0-5B4BE8?style=flat-square)](CHANGELOG.md)
[![License](https://img.shields.io/badge/license-MIT-12A67A?style=flat-square)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-0-5B4BE8?style=flat-square)](#-为什么是-lilac-ui-kit)
[![Themes](https://img.shields.io/badge/themes-3%20%C3%97%202-FFB454?style=flat-square)](#-主题与深浅模式)
[![Components](https://img.shields.io/badge/components-56%2B-A82C7E?style=flat-square)](#-组件一览)
[![WCAG](https://img.shields.io/badge/WCAG-2.1%20AA-12A67A?style=flat-square)](#-质量与可访问性)
[![Runtime](https://img.shields.io/badge/core%20runtime-97.7%20KB-155CCB?style=flat-square)](#-质量与可访问性)

[🌐 在线预览](https://cloudy-wong.github.io/lilac-ui-kit/preview/) · [设计规范](DESIGN.md) · [令牌手册](TOKENS.md) · [组件手册](COMPONENTS.md) · [更新日志](CHANGELOG.md)

<img src="docs/screenshots/preview-overview.jpg" alt="Lilac UI Kit 预览站总览" width="100%">

</div>

## ✨ 为什么是 Lilac UI Kit

- **零依赖、零构建**：纯静态 HTML / CSS / JS，无框架、无打包器、无 CDN、无远程字体；`file://` 双击即可打开全部页面。
- **一套语言，三套主题**：`lilac` 紫 / `azure` 蓝 / `cream` 米白，每套均含独立的 light / dark 语义令牌，切换属性即可换肤。
- **完整的组件层**：35+ 基础组件 + 21 个业务复合组件（AppShell、进度卡、课程卡、周日程、时间线、Theme Dock 等），统一 `.uik-` 命名与 `data-uik-*` 行为挂载。
- **五套整页模板**：四张参考场景各一套高保真整页模板 + 一个可复制的 AppShell 起始页，全部由套件组件拼装。
- **自带设计工作流**：离线预览文档站、实时调色的 Theme Lab、CSS 覆盖片段导出、WCAG 对比度检查器、47 个原创 SVG 图标。
- **令牌驱动、可校验**：`tokens/tokens.json` 单一来源生成 `tokens.css`；组件与内联样式零硬编码颜色，`tools/check.py` 12 项自动检查 + 186 组 WCAG AA 对比度审计。
- **可访问性内置**：语义化结构、键盘可达、`:focus-visible` 焦点环、Modal 焦点循环与归还、ARIA 状态、`prefers-reduced-motion` 降级。

## 📦 套件里有什么

| 模块 | 位置 | 说明 |
|---|---|---|
| 设计令牌 | `tokens/tokens.json` → `tokens/tokens.css` | 原始色板 8 族、38 个语义令牌、字阶 / 间距 / 圆角 / 阴影 / 动效 / 层级 / 断点 |
| 基础样式 | `css/base.css` | Reset、排版、焦点环、布局与文字工具类、减少动态效果 |
| 基础组件 | `css/components.css` | 按钮、表单、Card、Chip、头像、进度、Tabs、菜单、Modal、Toast、表格等 35+ |
| 外壳与复合组件 | `css/composites.css` | AppShell、Sidebar、统计卡、进度卡、课程卡、活动卡、周日程、时间线等 21 个 |
| 交互行为 | `js/icons.js` · `js/components.js` | 47 个原创线性 SVG 图标；主题 / 模式切换、下拉、Tabs、Modal、Toast、复制 |
| 页面模板 | `templates/` | 四张参考图对应整页模板 + `starter.html` 起始页 |
| 文档与预览站 | `preview/` | 总览、设计规范、组件图鉴、主题工作台（`preview.css` 为文档站私有样式） |
| 工具 | `tools/` | `build_tokens.py` 生成令牌、`check.py` 质量检查 |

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

**3）开始拼页面**：从 `templates/starter.html` 或场景模板复制结构，查 [COMPONENTS.md](COMPONENTS.md) 替换组件；图标用 `<svg class="uik-icon"><use href="#i-home"></use></svg>`。

## 🎨 主题与深浅模式

| 主题 | 气质 | 主色 light / dark | 适合场景 |
|---|---|---|---|
| `lilac` 紫（默认） | 柔和薰衣草 + 糖果色点缀 | `#5B4BE8` / `#9C90FF` | 项目管理、学习平台（参考图 1、2） |
| `azure` 蓝 | 清爽电光蓝 + 浅蓝画布 | `#155CCB` / `#5FA0FF` | 课程活动、数据工作台（参考图 4） |
| `cream` 米白 | 黑框米白 + 高饱和糖果色 | `#1C1B22` / `#F5F2EA` | 学习计划、内容型应用（参考图 3） |

- **属性切换**：`<html data-theme="lilac|azure|cream" data-mode="light|dark">`
- **脚本切换**：`UIK.setTheme("azure")`、`UIK.setMode("dark")`、`UIK.toggleMode()`，偏好自动存入 `localStorage`（`uik:theme`、`uik:mode`），并派发 `uik:themechange`。
- **组件无感**：组件只消费语义令牌，换主题不改任何一行组件代码；深色模式不是简单反色，而是单独校准过的深底与提亮主色。

<p align="center">
  <img src="docs/screenshots/theme-lilac-dark.jpg" alt="Lilac 深色主题界面" width="100%" loading="lazy">
</p>
<p align="center"><strong>Lilac · Dark</strong> — 柔和薰衣草紫 × 深色画布，主色提亮为 #9C90FF</p>

<p align="center">
  <img src="docs/screenshots/theme-azure-dark.jpg" alt="Azure 深色主题界面" width="100%" loading="lazy">
</p>
<p align="center"><strong>Azure · Dark</strong> — 清爽电光蓝 × 深海蓝底，适合课程活动与数据工作台</p>

<p align="center">
  <img src="docs/screenshots/theme-cream.jpg" alt="Cream 浅色主题界面" width="100%" loading="lazy">
</p>
<p align="center"><strong>Cream · Light</strong> — 黑框米白画布 × 高饱和糖果色，适合学习计划与内容型应用</p>

## 🧩 组件一览

**基础组件 35+**（`.uik-` 前缀，变体用 `--modifier`）：

- **操作**：Button（primary / soft / secondary / ghost / dark / danger × 3 尺寸）、IconButton、Link
- **表单**：Field、Label / Help / Error、Input、Textarea、Select、Search、Checkbox、Radio、Switch
- **展示**：Card、Badge、Chip、Avatar / AvatarGroup、Progress、Ring、Skeleton、Divider、Tooltip、Alert、Empty、Tile
- **导航**：Tabs（含键盘导航）、Segmented、Breadcrumb、Pagination、Dropdown / Menu、Accordion
- **数据**：Table、List、Stat
- **浮层**：Modal（焦点循环 / Esc / 焦点归还）、Toast（悬停暂停计时）

**复合组件 21 个**：AppShell、Sidebar、Rail、Topbar、PageHead、Banner、StatCard、ProgressCard、RingStat、CourseCard、ArticleCard、EventCard、Notification、AddZone、UpgradeCard、CalendarStrip、WeekGrid、TimelinePlan、Palette、Theme Dock、Frame。

> 完整类名、属性、API 与可复制片段见 [COMPONENTS.md](COMPONENTS.md)；实时示例见 `preview/components.html`。

## 🖼️ 页面模板

点击任意截图可打开对应模板源码。

<p align="center">
  <a href="templates/project-dashboard.html"><img src="docs/screenshots/template-project-dashboard.jpg" alt="项目仪表盘模板" width="100%" loading="lazy"></a>
</p>
<p align="center"><strong>项目仪表盘</strong> · 参考图 1<br>紫调多栏看板：通知、任务分配、周日历、待办进度、进度环、升级卡、会议卡；阶段按钮真实切换 6 个面板</p>

<p align="center">
  <a href="templates/learning-home.html"><img src="docs/screenshots/template-learning-home.jpg" alt="学习平台首页模板" width="100%" loading="lazy"></a>
</p>
<p align="center"><strong>学习平台首页</strong> · 参考图 2<br>图标侧轨 + 搜索顶栏：Banner、三色进度卡、文章卡、选课日历、课程购买卡</p>

<p align="center">
  <a href="templates/learning-plan.html"><img src="docs/screenshots/template-learning-plan.jpg" alt="学习计划模板" width="100%" loading="lazy"></a>
</p>
<p align="center"><strong>学习计划</strong> · 参考图 3<br>黑框米白画布：统计胶囊、虚线连接时间线、糖果色 My Events、底部 Palette 工具条</p>

<p align="center">
  <a href="templates/course-activity.html"><img src="docs/screenshots/template-course-activity.jpg" alt="课程活动工作台模板" width="100%" loading="lazy"></a>
</p>
<p align="center"><strong>课程活动</strong> · 参考图 4<br>三段式蓝色工作台：渐变课程卡、环形进度列表、Planning 周时间块（4 个周面板）</p>

另附 [starter.html](templates/starter.html)：标准 AppShell + 指标卡 + 表格 + 活动流，复制后替换内容即可开始新页面（预览见 `docs/screenshots/template-starter.jpg`）。

## 🎛️ 预览站与设计工具

预览站是完全离线的静态文档站，`file://` 直接打开即可：

| 页面 | 内容 |
|---|---|
| [`preview/index.html`](preview/index.html) | 套件总览、特性、5 分钟上手、模板画廊、目录结构 |
| [`preview/foundations.html`](preview/foundations.html) | 设计规范：实时色板（当前主题计算值）、字阶、间距、圆角、阴影、动效、47 个图标、Do & Don't |
| [`preview/components.html`](preview/components.html) | 组件图鉴：全部基础与复合组件示例，可直接点击、切换、弹窗、Toast |
| [`preview/theme-lab.html`](preview/theme-lab.html) | **主题工作台**：实时覆盖主色 / 画布 / 卡片 / 文字 / 圆角 → 预览区即时生效 → 复制 CSS 覆盖片段；内置 WCAG 2.1 对比度检查器（AA / AAA） |

<p align="center">
  <img src="docs/screenshots/preview-components.jpg" alt="组件图鉴页面" width="100%" loading="lazy">
</p>
<p align="center"><strong>组件图鉴</strong> — 全部基础与复合组件的可交互示例</p>

<p align="center">
  <img src="docs/screenshots/preview-theme-lab.jpg" alt="主题工作台页面" width="100%" loading="lazy">
</p>
<p align="center"><strong>主题工作台</strong> — 实时调色、导出 CSS 覆盖片段与 WCAG 对比度检查</p>

## 🔧 设计令牌与定制

令牌唯一来源是 `tokens/tokens.json`，`tokens/tokens.css` 由脚本生成（不要手改）：

```bash
python tools/build_tokens.py            # tokens.json -> tokens.css
python tools/build_tokens.py --check    # 校验 tokens.css 与 tokens.json 一致
python tools/check.py                   # 12 项质量检查
```

**临时覆盖**（写在本页样式或 Theme Lab 导出的片段里）：

```css
:root {
  --uik-primary: #6D4AFF;
  --uik-radius-xl: 20px;
}
```

**永久定制**：改 `tokens/tokens.json`（色值、圆角、阴影或新增一套 `themes.<name>`）→ 重新生成 → 运行检查。字段含义与 38 个语义令牌的完整对照见 [TOKENS.md](TOKENS.md)。

## ✅ 质量与可访问性

- `python tools/check.py` → **12 passed / 0 failed**：令牌同步、6 组主题 × 38 个语义令牌完整、**186 组 WCAG 对比度**（正文与状态文字 ≥ 4.5:1、控件边框 ≥ 3:1）、组件与内联样式零硬编码颜色、令牌引用全部有效、HTML 中 `.uik-*` 类全部有定义、9 个页面相对链接可达且无外部网络依赖、47 个图标 253 处引用有效、基础可访问性（`lang` / viewport / 按钮可访问名称 / 表单标签 / 唯一 id）、无内联事件与 `eval`、核心运行时 97.7 KB（预算 250 KB）。
- **WCAG 2.1 AA 校准**：浅色状态色采用 700 阶深色值、深色模式使用提亮值；新增 `--uik-border-control` 专用于输入控件边界；Theme Lab 可随时复验任意前景 / 背景组合。
- **多轮独立评审**：经过 3 轮外部独立评审与修复闭环，问题覆盖对比度、触控目标、键盘导航、ARIA、按钮默认样式、面板嵌套与文案合规。
- **浏览器实测**：Chrome 159 headless 打开全部 9 个页面与 3 种主题变体；Tabs 切换、面板显隐、主题持久化均经 DOM 实测（截图见 `docs/screenshots/`）。

## 📁 目录结构

```
lilac-ui-kit/
├─ tokens/            tokens.json（单一来源）· tokens.css（生成物）
├─ css/               base.css · components.css · composites.css
├─ js/                icons.js（47 个原创 SVG 图标）· components.js
├─ templates/         project-dashboard · learning-home · learning-plan · course-activity · starter
├─ preview/           index.html · foundations.html · components.html · theme-lab.html · preview.css
├─ tools/             build_tokens.py · check.py
├─ docs/screenshots/  README 与文档配图
├─ README.md · DESIGN.md · TOKENS.md · COMPONENTS.md · CHANGELOG.md · LICENSE
```

## 📚 文档索引

| 文档 | 读它了解 |
|---|---|
| [DESIGN.md](DESIGN.md) | 设计定位、四图映射、色彩 / 字体 / 间距 / 圆角 / 阴影 / 动效、组件设计约定、可访问性、Do & Don't |
| [TOKENS.md](TOKENS.md) | 令牌命名、`tokens.json` 结构、原始色板、38 个语义令牌、三套主题、定制流程与深色适配 |
| [COMPONENTS.md](COMPONENTS.md) | 全部组件类名、变体、尺寸、`data-uik-*` 行为、`window.UIK` API、可复制片段、扩展清单 |
| [CHANGELOG.md](CHANGELOG.md) | 版本记录（Keep a Changelog 风格） |
| [LICENSE](LICENSE) | MIT 许可证 |

## 🌐 浏览器支持

面向近两年的 Chrome / Edge / Firefox（使用 CSS 变量、`color-mix()`、`:focus-visible`、`<details>` 与 `<use href>`）。不支持 IE11。样式层无 JS 依赖；交互为渐进增强，禁用 JS 时内容与布局仍可读。

## 🤝 参与贡献

1. Fork 并新建分支（`feat/xxx` 或 `fix/xxx`）。
2. 新增 / 修改组件时：颜色只引用 `--uik-*` 令牌；样式用 `.uik-` 前缀、令牌驱动；交互走 `data-uik-*` 事件委托，不写内联 `onclick`。
3. 同步更新 [COMPONENTS.md](COMPONENTS.md)、预览示例与 [CHANGELOG.md](CHANGELOG.md)。
4. 提交前运行 `python tools/check.py`，确保 12 项全部通过。

## 📄 许可证与版权说明

- 代码与文档采用 [MIT License](LICENSE)。
- 设计语言参考了四张 UI 设计截图，仅作风格参考；模板中的英文文案已全部原创改写，图标与插画均为原创几何 SVG / CSS 绘制，**不包含参考图中受版权保护的素材**。
