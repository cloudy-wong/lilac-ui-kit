# Lilac UI Kit 交付说明

本文件说明 Lilac UI Kit 第 3 轮用户视觉反馈修订的交付内容、需求基线、实现要点、验证证据与残余风险。它是本仓库的交付说明文档，面向使用者与后续维护者。

## 定位与范围

Lilac UI Kit 是面向学习与项目管理工作台的开源 UI Kit：40 个框架无关 Web Components、三套主题（Lavender / Playful / SaaS Blue）、每套主题各自的亮色与暗色语义层、四个可直接运行的页面模板（项目看板、课程首页、学习计划时间线、课程活动）。

本轮（第 3 轮）范围严格限定为用户基于实际渲染页面标注的三处视觉问题：周节奏日期条「今天」小点与月份文字贴合、今日专注卡片按钮与进度条贴合、顶部搜索框过宽。本轮不新增组件、不改主题配色体系、不改信息架构、不引入运行时依赖，也不调整与反馈无关的既有视觉决策。

## 需求基线

需求基线记录于 `.starwork/requirements-input-r3.md`，并由人类外部私钥签名确认（`.starwork/requirements-confirm-receipt.json`，签名绑定 `requirements_sha256`）。基线共 12 类开发层次条目齐备，三条功能需求与验收标准如下：

| 编号 | 需求 | 验收标准 | 修复前 | 修复后 |
|---|---|---|---|---|
| R3-F1 | 周节奏「今天」圆点与「N月」文字留出垂直间距，选中态圆点仍可见 | 间距 ≥4px，不贴合不重叠 | **-3px（重叠）** | **9px** |
| R3-F2 | 今日专注卡片「开始专注」按钮与进度条轨道留出明确间距 | ≥8px 且为 4 的倍数 | **0px** | **12px** |
| R3-F3 | 顶栏搜索框宽度收窄，不与下方长条 banner 争抢横向空间 | 桌面 ≤320px，不重叠，搜索行为不变 | **440px** | **320px** |

## 实现要点

**F1 · 周节奏日期条（`src/components/lilac-week-strip.ts`）**
根因是「今天」圆点用 `position: absolute; bottom: 6px` 脱离文档流，而 `.day` 采用 `justify-content: center` 的 flex 列，内容居中后末尾元素紧贴格子底边，绝对定位的圆点直接压在「12月」文字上。修复把圆点改为流内 flex 项，间距以 `var(--lilac-space-1)` 表达；非今天格渲染同尺寸透明占位，保证一周七天高度一致。

**F2 · 今日专注卡片（`examples/learning-home/styles.css`）**
根因是原先写在宿主 `.focus-card` 上的 `display: flex; gap: 10px` 属死规则：`lilac-card` 的 Shadow DOM 中，宿主唯一的 flex 子节点是内部的 `.card` 元素，`gap` 根本作用不到插槽内容；插槽内容实际由 `.content` 以 block 布局承载，导致所有段落贴合。修复删除该死规则，改用 `.focus-card > * + * { margin-top: var(--lilac-space-3) }` 直接作用于插槽子元素。

**F3 · 顶部搜索框（`src/components/lilac-topbar.ts`）**
`.search` 的 `max-width` 由 440px 收窄为 320px。≤860px 断点的整行搜索分支（`flex-basis: 100%; max-width: none`）不受影响。

三处修复均只消费既有语义 Token 与 spacing token 阶梯，未引入裸色值、未新增公开 API、未改变任何事件契约。

## 验证与证据

| 检查 | 命令 | 结果 |
|---|---|---|
| 单元测试 | `npm run test:unit` | 29/29 通过 |
| 构建 | `npm run build` | 通过（ESM 库 + 类型声明） |
| 浏览器验收 | `npm run test:browser` | 23/23 通过（含 3 条 R3 专项断言） |
| 无障碍扫描 | `npm run test:a11y` | 57 次扫描 0 violations |
| 截图矩阵 | `npm run test:visual` | 71 张 0 错误 |
| 遮挡审计 | `npm run test:dock` | 可交互元素遮挡数 0 |
| Token 自检 | `npm run check:tokens` | 22/22 通过 |
| 专项实测 | `node tests/visual/measure-r3.mjs` | `evidence/checks/r3-measure.json` |

R3 专项断言已固化进 `tests/browser/run-tests.mjs`，覆盖：圆点与月份文字间距、选中态圆点与主色底可区分、七格等高、按钮与轨道间距及段落间距一致性、三页顶栏搜索宽度与操作区不重叠、移动端不横向溢出。

独立评审由外部上下文子代理执行，结论 92/100 通过、无阻塞项。评审提出的三条建议（圆点改流内布局、清理宿主死规则、补强跨页与选中态断言）已全部采纳并落实。

## 残余风险与已知限制

- 圆点改为流内布局后，周节奏日期格高度由 79.5px 增至约 94px。实测三个示例页无横向溢出、无布局错位，页面滚动高度变化在 1% 以内。
- `npm run test:dock` 报告的 9 处「工具条压文本」属学习计划页既有的浮动工具条设计（历史已登记为 VQ-03），本轮未触碰该页面，非本轮引入。
- `.starwork/` 与 `tests/visual/measure-r3.mjs` 为本轮治理与专项实测产物，建议纳入 `.gitignore` 以免混入发布包。

## 质量硬底线

质量是硬底线：不得以任何理由放宽生成质量；质量与节省 token 同等重要，冲突时停下确认。本轮全部验收项均以真实浏览器实测数据为依据，未执行的检查项已在上文明确列出，不得以占位内容、假测试或「自评通过」替代真实产物与证据。
