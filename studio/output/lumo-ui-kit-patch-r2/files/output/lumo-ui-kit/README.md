# Lumo UI Kit

面向**学习与项目管理工作台**的 UI Kit：一套语义 Token、三套视觉主题 × 明暗 6 套语义配色、40 个框架无关的原生 Web Components，以及四个可运行的页面模板。四条轨道——UX 设计、UI 系统、动效规范、组件代码——同时交付，并附带可复核的测试与截图证据。

- 技术栈：原生 Web Components（Custom Elements + Shadow DOM）+ TypeScript + CSS Custom Properties，Vite 构建，**零强制运行时依赖**。
- 三主题：`Lavender`（默认）、`Playful`、`SaaS Blue`；三主题共用同一套 13 个语义色键，每套主题各含 `modes.dark` 暗色语义层，共 6 套语义配色。
- 明暗三态：亮 / 暗 / 跟随系统（`data-uk-mode=light|dark|auto`，`auto` 跟随 `prefers-color-scheme`，选择写入 `localStorage` 的 `uk-mode`）。
- 组件：22 个 primitives + 18 个 composites = **40 个**，每个都有规格、实现、至少一处示例/测试覆盖与无障碍扫描。
- 页面模板：`project-dashboard`（项目看板）、`learning-home`（课程首页）、`learning-plan`（学习计划时间线）、`course-activity`（课程活动与排期）。
- 示例页支持三主题 × 明暗 × 七状态（默认 / 加载中 / 空数据 / 加载失败 / 无权限 / 超长内容 / 超多数据）切换，右下角停靠钮可打开预览面板。

## 快速开始

环境：Node.js 20+、npm；Python 3（仅运行本地自检时需要，纯标准库）。

```bash
cd output/lumo-ui-kit        # 本目录即 UI Kit 项目根目录
npm install                  # 仅开发依赖：vite / typescript / vitest / playwright-core / axe-core
npm run dev                  # 开发服务器 http://127.0.0.1:5173
npm run build                # tsc --noEmit + 构建示例站(dist/) + 构建 ESM 库与类型声明(dist/lib, dist/types)
npm run preview              # 预览构建产物 http://127.0.0.1:4173
```

示例页入口（`npm run preview` 或 `npm run dev` 后访问）：

| 页面 | 路径 |
|---|---|
| 文档与组件总览（文档站） | `/index.html` |
| 项目看板 | `/examples/project-dashboard/index.html` |
| 课程首页 | `/examples/learning-home/index.html` |
| 学习计划时间线 | `/examples/learning-plan/index.html` |
| 课程活动与排期 | `/examples/course-activity/index.html` |

URL 参数：`?theme=lavender|playful|saas-blue`、`?mode=light|dark|auto`、`?state=default|loading|empty|error|no-permission|long-content|many-items`、`?motion=reduced`；主题、明暗与动效偏好会写入 `localStorage`（`uk-theme` / `uk-mode` / `uk-motion`）。

## 作为库使用

```ts
// 方式一：全量注册 40 个自定义元素
import 'lumo-ui-kit';

// 方式二：按需引入（只注册需要的组件，并设置主题）
import { applyTheme } from 'lumo-ui-kit';
import { UkButton } from 'lumo-ui-kit'; // 公共入口同时导出 40 个类
applyTheme('playful');
```

发布产物（已随仓库构建）：

- ESM 库：`dist/lib/lumo-ui-kit.js`（约 241 KB，gzip 约 48 KB）与 `dist/types/index.d.ts` 类型声明。
- Token：`tokens/design-tokens.json`、`tokens/motion-tokens.json`、`tokens/themes/{lavender,playful,saas-blue}.json`。
- 运行时应答：`src/foundations/theme.css` 将语义 Token 映射为 `--uk-*` CSS 变量；组件只消费 `--uk-*`，不含 `#hex` 与主题分支。

```html
<link rel="stylesheet" href="./src/foundations/theme.css" />
<script type="module">
  import { applyTheme } from './dist/lib/lumo-ui-kit.js';
  applyTheme('lavender');
</script>
<uk-button variant="primary">保存计划</uk-button>
```

## 目录结构

```text
lumo-ui-kit/
├── index.html                 # 文档与组件总览站（三主题、实时组件示例、页面模板入口）
├── site/                      # 文档站脚本与样式
├── src/
│   ├── index.ts               # 公共入口：注册并导出 40 个组件 + 主题/动效辅助
│   ├── core/                  # UkElement 基类、原创内联 SVG 图标库（71 行）
│   ├── foundations/           # reset.css / typography.css / theme.css（语义 Token → --uk-*）
│   ├── components/            # 40 个 uk-*.ts（每个组件一个文件，与文档一一对应）
│   ├── motion/                # motion.css、animate.ts、reduced-motion.ts、view-transition.ts
│   └── utils/                 # theme.ts（主题/动效偏好）、focus.ts（焦点陷阱与归还）
├── tokens/                    # design-tokens.json、motion-tokens.json、themes/*.json
├── docs/
│   ├── ui-kit-brief.md        # 范围、目标、成功标准、约束与决策
│   ├── style-dna.md           # R1–R4 视觉 DNA 提炼与主题映射
│   ├── ux/                    # 画像/JTBD、IA、任务流、线框、UX 文案、可用性计划、启发式评审、可访问性需求、追踪矩阵
│   ├── design-system/         # foundations.md、theme-spec.md
│   ├── components/            # inventory.md + 40 份组件规格（13 个必需章节）
│   ├── motion/                # motion-system.md、reduced-motion.md
│   ├── pages/                 # 四类页面模板规格
│   ├── qa/                    # visual-qa.md、accessibility-report.md
│   ├── reviews/               # independent-review.md
│   └── handoff.md             # 交接清单
├── examples/                  # 四个可运行页面模板 + shared（预览面板、共享样式）
├── tests/
│   ├── unit/                  # Vitest：组件行为、Token/对比度、动效（25 条）
│   ├── browser/               # Playwright：交互、键盘、主题/状态、axe（20 条）
│   ├── a11y/                  # 独立 axe 扫描（三主题 × 四页 + 六状态 + 文档站 + 移动端）
│   └── visual/                # 截图矩阵（55 张）与固定浮层遮挡审计
├── scripts/                   # 生成脚本（Token/UX/组件/页面文档）与 check_local.py 自检
└── evidence/                  # 截图、检查结果 JSON、运行日志
```

## 文档导航

| 想了解 | 入口 |
|---|---|
| 产品范围、目标与非目标 | `docs/ui-kit-brief.md` |
| 视觉 DNA 与参考图边界 | `docs/style-dna.md` |
| UX 研究、流程、线框与文案 | `docs/ux/`（含 `wireframes/` 四个低保真线框） |
| 颜色/字体/间距/圆角/阴影/断点 | `docs/design-system/foundations.md` |
| 三主题语义键、对比度与切换行为 | `docs/design-system/theme-spec.md` |
| 40 个组件清单与覆盖情况 | `docs/components/inventory.md` |
| 单个组件 API、状态、事件、无障碍 | `docs/components/uk-*.md` |
| 动效 Token、编排、降级与清理 | `docs/motion/motion-system.md`、`docs/motion/reduced-motion.md` |
| 四个页面的布局、状态与响应式 | `docs/pages/{project-dashboard,learning-home,learning-plan,course-activity}.md` |
| 视觉 QA 与无障碍报告 | `docs/qa/visual-qa.md`、`docs/qa/accessibility-report.md` |
| 独立评审与交接 | `docs/reviews/independent-review.md`、`docs/handoff.md` |
| 证据索引 | `evidence/`（见下） |

## 主题与 Token

- 13 个语义色键（`background`、`surface`、`surface-alt`、`text`、`text-muted`、`primary`、`on-primary`、`border`、`border-strong`、`success`、`warning`、`danger`、`info`）在三主题中键集合完全一致，另附 8 个强调色（`pink`、`mint`、`peach`、`yellow`、`blue`、`violet`、`coral`、`cyan`）。
- 正文与表面组合对比度全部 ≥ 4.5:1（`border-strong/surface` ≥ 3:1），由 `scripts/check_local.py`、`tests/unit/tokens.test.ts` 与 axe 扫描共同验证。
- 切换方式：`applyTheme(theme)` / `data-uk-theme` 属性 / 示例页预览面板；动效开关：`applyMotionMode('reduced')` 或系统 `prefers-reduced-motion`。

## 测试与校验

```bash
npm run test:unit            # Vitest：25 条（组件行为 15 / Token 对比度 6 / 动效 4）
npm run build                # 先构建，浏览器类测试读取 dist/
npm run test:browser         # Playwright：20 条交互 / 键盘 / 主题 / axe 断言，需本机 Chrome 或设置 CHROME_PATH
npm run test:a11y            # 独立 axe 扫描：3 主题 × 4 页 + 4 页 × 6 状态 + 文档站 × 3 主题 + 2 个移动视口
npm run test:visual          # 截图矩阵：55 张（含三主题 × 四页 × 桌面/移动、六状态、reduced-motion）
npm run test:dock            # 固定浮层遮挡审计（桌面 1440×960 / 移动 360×800，页首与页尾）
npm run test:all             # 全链路：单测 → 构建 → 浏览器验收 → axe → 遮挡审计 → 截图矩阵
npm run check:tokens         # python3 scripts/check_local.py：Token、三主题对比度、组件覆盖、无硬编码色值（13 项）
```

完整领域校验在工作区根目录执行（检查 Token、契约、UX 文档、动效、组件与单元测试）：

```bash
python3 scripts/run_checks.py --output output/lumo-ui-kit --json
```

浏览器类脚本使用 `playwright-core` 驱动**本机已安装的 Chrome**（失败时回退 Edge），不下载浏览器；如需指定路径请设置环境变量 `CHROME_PATH`。已实测环境：Node.js 22、Windows 11、Chrome 159（Chromium 内核）。

## 证据索引

| 证据 | 路径 | 内容 |
|---|---|---|
| 截图矩阵清单 | `evidence/screenshots/`、`evidence/checks/screenshot-manifest.json` | 55 张截图，含尺寸、字节数、SHA-256、控制台错误与横向溢出检查结果 |
| 浏览器验收 | `evidence/checks/browser-tests.json`、`evidence/logs/browser-tests.log` | 20 条断言明细与耗时 |
| axe 扫描 | `evidence/checks/axe-report.json`（浏览器回归内）、`evidence/checks/axe-full.json`（独立全量扫描） | 每次扫描的 violations / passes / incomplete |
| 浮层遮挡审计 | `evidence/checks/dock-overlap.json`、`evidence/logs/dock-audit.log` | 预览停靠钮与底部工具条对文字、可交互元素的遮挡统计 |
| 单元测试 | `evidence/logs/unit-tests.log` | Vitest 输出（3 个文件 25 条） |
| 构建日志 | `evidence/logs/build.log` | TypeScript 检查、示例站与库构建输出 |
| 领域检查 | `evidence/checks/domain-checks.json` | `scripts/run_checks.py --output` 的机器可读结果 |
| 本地自检 | `python3 scripts/check_local.py --json` | Token / 对比度 / 组件覆盖 / 无硬编码色值 |

## 浏览器与平台说明

- 交互、键盘、axe 与截图均在 Chromium（Chrome 159，Windows）实测通过；Firefox / Safari 未在本次环境实测，使用前请在目标浏览器回归 `tests/browser/run-tests.mjs`。
- 表单控件通过 `ElementInternals` 参与表单值与校验，不可用时静默降级为普通自定义元素。
- 本目录包含已安装的 `node_modules/` 以便离线复跑测试；`dist/` 已随仓库构建。交付给外部仓库时可按需排除 `node_modules/` 与 `evidence/screenshots/`。

## 已知限制

- 示例数据为虚构演示数据；未接入真实后端、登录、支付或内容 CMS。
- 可用性测试计划已定义（`docs/ux/usability-test-plan.md`），但尚未执行真实用户测试。
- 深色模式、RTL、多语言未纳入本期；三主题均为浅色系。
- 示例页右侧的预览停靠钮是演示外壳控件：桌面端停靠在页面 32px 右侧留白内，不遮挡文字；360px 移动端没有侧边留白，会压住卡片右缘（滚动即离开），但与任何可交互元素的重叠为 0。
- 学习计划页的底部悬浮工具条按页面规范固定居中（`docs/pages/learning-plan.md`），滚动时会经过内容上方（桌面首屏 1440×960 会压住第三个节点卡的标题区，移动端首屏压住图例与徽标）；它不与可交互元素重叠，并通过 `scroll-padding-bottom` 保证被聚焦元素滚动到工具条上方。详见 `docs/qa/visual-qa.md`。

## 许可与素材

- 代码与文档以 MIT 许可发布，见 `LICENSE`。
- 所有图标、插画与装饰图形为原创内联 SVG（`src/core/icons.ts` 与示例页内联 SVG），不使用外部图片、参考图徽标或人物形象。
- R1–R4 参考图仅做视觉 DNA 研究，不复制像素、插画、商标或整页布局。

## 版本

当前版本 `1.0.0`，变更见 `CHANGELOG.md`。
