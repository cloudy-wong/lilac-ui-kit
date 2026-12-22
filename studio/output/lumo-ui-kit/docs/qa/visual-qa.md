# 视觉 QA 报告

## 1. 范围

- 版本：`lumo-ui-kit@1.1.0`
- 主题：Lavender（默认）/ Playful / SaaS Blue；每主题含亮 / 暗两态，共 **6 套语义配色**
- 明暗模式：`data-uk-mode=light|dark|auto`（auto 跟随 `prefers-color-scheme`），生效值写入 `data-uk-resolved`
- 页面模板：`project-dashboard`、`learning-home`、`learning-plan`、`course-activity`、文档站 `index.html`
- 状态：默认 + 六种页面状态（`loading` / `empty` / `error` / `no-permission` / `long-content` / `many-items`）
- 视口：桌面 1440×960、移动 360×800（截图矩阵）；遮挡审计另测页尾滚动位置
- 浏览器：Chrome 159（Chromium，Windows 11，headless）+ `playwright-core`
- 产物：**71 张截图**（55 张亮色 + **16 张暗色**）在 `evidence/screenshots/`，逐张尺寸、字节数、SHA-256、模式解析、控制台错误与溢出检查见 `evidence/checks/screenshot-manifest.json` 与 `evidence/logs/screenshots.log`（`SCREENSHOTS: 71; errors: 0`）

## 2. 截图矩阵

| 主题 | 页面 | 状态 | 视口 | 截图路径 | 结果 | 问题 ID |
|---|---|---|---|---|---|---|
| Lavender / Playful / SaaS Blue | 四个示例页（4） | default | 1440×960、360×800 | `evidence/screenshots/<theme>-<page>-<desktop\|mobile>.png`（24 张） | 通过：0 控制台错误、0 页面级横向溢出 | — |
| Lavender | 四个示例页（4） | loading / empty / error / no-permission / long-content / many-items | 1440×960 | `evidence/screenshots/<page>-state-<state>.png`（24 张） | 通过：状态面板、骨架与空状态完整，无报错 | VQ-01 |
| 三主题 | 文档站 | default | 1440×960（+ Lavender 360×800） | `evidence/screenshots/landing-<theme>-desktop.png`、`evidence/screenshots/landing-lavender-mobile.png`（4 张） | 通过：三主题实时示例与页面模板入口正常 | — |
| Playful | learning-plan | default（`motion=reduced`） | 1440×960 | `evidence/screenshots/learning-plan-reduced-motion.png`（1 张） | 通过：装饰停止漂浮，信息完整 | — |
| Playful | learning-home、course-activity | default | 1440×960 | `evidence/screenshots/learning-home-playful-desktop.png`、`evidence/screenshots/course-activity-playful-desktop.png`（2 张） | 通过 | — |
| 三主题 × 暗色 | 四个示例页（4） | default（`mode=dark`） | 1440×960 | `evidence/screenshots/<theme>-<page>-desktop-dark.png`（12 张） | 通过：`data-uk-resolved` 均为 `dark`，0 控制台错误、0 横向溢出 | — |
| 三主题 × 暗色 | 文档站 | default（`mode=dark`） | 1440×960 | `evidence/screenshots/landing-<theme>-desktop-dark.png`（3 张） | 通过 | — |
| Lavender × 暗色 | learning-home | default（`mode=dark`） | 360×800 | `evidence/screenshots/lavender-learning-home-mobile-dark.png`（1 张） | 通过 | — |

合计 **71 张**（亮色 55 + 暗色 16）；完整 71 行矩阵（含每张图的 `docWidth` / `docHeight` / `sha256` / `mode` / `resolvedMode`）以 `evidence/checks/screenshot-manifest.json` 为准。

## 3. Token 漂移

| 文件 | 行号 | 硬编码值 | 应使用 Token | 处理 |
|---|---|---|---|---|
| `src/components/*.ts` | — | 0 处 `#hex` / `rgb()` / `hsl()`（`scripts/check_local.py` 的 `components.no_hardcoded_hex` 通过） | `--uk-*` 语义变量 | 无需处理 |
| `examples/**/*.css` | — | 无原始色值；渐变与透明度使用 `color-mix(in srgb, var(--uk-*) …)` | `--uk-gradient-*`、`--uk-accent-*` 等 | 无需处理 |
| `src/motion/motion.css` | — | 时长/缓动全部引用 `--uk-duration-*` / `--uk-ease-*`；降级分支使用 `0.01ms !important` | 动效 Token | 无需处理（降级关键字） |
| `docs/components/inventory.md` | — | 旧版“示例”列硬编码“文档站实时示例”，与实际陈列不符 | — | 已修复：由 `scripts/generate_component_docs.py` 扫描真实引用生成，见 VQ-05 |

三主题差异只存在于 `tokens/themes/*.json` 与 `src/foundations/theme.css`；组件代码无 `theme === '…'` 分支。

## 4. 对比度

由 `scripts/check_local.py`（`theme.*.contrast` 13 组 × 3 主题全部通过）与 `tests/unit/tokens.test.ts` 校验：

| 组合 | Lavender | Playful | SaaS Blue | 要求 | 结果 |
|---|---|---|---|---|---|
| 组合 | 亮 Lavender | 亮 Playful | 亮 SaaS Blue | 暗 Lavender | 暗 Playful | 暗 SaaS Blue | 要求 | 结果 |
|---|---|---|---|---|---|---|---|---|
| text / background | 15.1 | 16.68 | 15.04 | 16.86 | 16.5 | 16.28 | ≥ 4.5:1 | 通过 |
| text / surface | 17.82 | 18.49 | 16.15 | 15.39 | 14.53 | 14.12 | ≥ 4.5:1 | 通过 |
| text / surface-alt | 16.5 | 17.58 | 14.62 | 13.59 | 12.68 | 12.34 | ≥ 4.5:1 | 通过 |
| text-muted / surface | 6.45 | 6.8 | 6.26 | 9.45 | 8.9 | 8.72 | ≥ 4.5:1 | 通过 |
| text-muted / background | 5.47 | 6.13 | 5.83 | 10.35 | 10.1 | 10.05 | ≥ 4.5:1 | 通过 |
| on-primary / primary | 6.18 | 6.29 | 5.59 | 7.63 | 7.85 | 8.57 | ≥ 4.5:1 | 通过 |
| primary / surface | 6.18 | 6.29 | 5.59 | 7.19 | 7.17 | 7.46 | ≥ 4.5:1 | 通过 |
| primary / background | 5.24 | 5.67 | 5.21 | 7.88 | 8.14 | 8.6 | ≥ 4.5:1 | 通过 |
| danger / surface | 5.73 | 5.73 | 5.73 | 7.99 | 7.63 | 7.15 | ≥ 4.5:1 | 通过 |
| success / surface | 5.33 | 5.33 | 5.33 | 9.84 | 9.59 | 8.81 | ≥ 4.5:1 | 通过 |
| warning / surface | 6.45 | 6.45 | 6.45 | 10.16 | 10.33 | 9.27 | ≥ 4.5:1 | 通过 |
| info / surface | 5.72 | 5.72 | 5.59 | 8.81 | 9.04 | 7.99 | ≥ 4.5:1 | 通过 |
| border-strong / surface | 4.67 | 4.67 | 4.7 | 5.16 | 5.47 | 5.58 | ≥ 3.0:1 | 通过 |

渐变上的文字（Hero、课程封面、挑战卡）只使用白色/深色大字并叠加纯色遮罩，见 `src/foundations/theme.css` 的 `--uk-gradient-*` 与各示例页样式。

### 4.1 组件级配对（语义色背景 × 配套前景）

语义色作背景时，前景必须用配套的 `--uk-color-on-<key>`：暗色模式下 `success` / `warning` / `danger` / `info` / `primary` 均为浅色，若沿用固定浅前景 `--uk-on-dark`，对比度会掉到 1.5–2.4:1，违反 AA。本轮为此新增 `--uk-color-on-{primary,danger,success,warning,info}`，并在 `scripts/check_local.py` 的 `COMPONENT_PAIRS` 与 `tests/unit/tokens.test.ts` 中固化为自动化断言。

| 配对 | 亮 Lavender | 亮 Playful | 亮 SaaS Blue | 暗 Lavender | 暗 Playful | 暗 SaaS Blue | 要求 | 结果 |
|---|---|---|---|---|---|---|---|---|
| on-primary / primary | 6.18 | 6.29 | 5.59 | 7.63 | 7.85 | 8.57 | ≥ 4.5:1 | 通过 |
| on-danger / danger | 5.73 | 5.73 | 5.73 | 8.48 | 8.35 | 8.22 | ≥ 4.5:1 | 通过 |
| on-success / success | 5.33 | 5.33 | 5.33 | 10.44 | 10.5 | 10.12 | ≥ 4.5:1 | 通过 |
| on-warning / warning | 6.45 | 6.45 | 6.45 | 10.77 | 11.31 | 10.65 | ≥ 4.5:1 | 通过 |
| on-info / info | 5.72 | 5.72 | 5.59 | 9.34 | 9.9 | 9.18 | ≥ 4.5:1 | 通过 |

由 `scripts/check_local.py`（`theme.*.component_contrast`）与 `tests/unit/tokens.test.ts` 校验：三主题亮暗各 5 组，最低 5.33:1。

### 4.2 恒定前景 `--uk-on-accent`

`--uk-accent-ink` 随明暗翻转（暗色下为浅色），用于「深色强调底 + 浅字」；而「亮黄贴纸底 + 深字」「深色渐变卡上的白底按钮 + 深字」这类底色不随模式翻转的场景，需要恒定深色前景 `--uk-on-accent`（#241A3A）。若混用，暗色下会出现浅底浅字（实测 1.30:1）。


## 5. 键盘与屏幕阅读器

| 场景 | 结果 | 问题 | 证据 |
|---|---|---|---|
| 全局 axe-core（WCAG 2.0/2.1 A/AA） | 0 violations；独立扫描 **57 次**（亮色 41：三主题 × 四页 + 四页 × 六状态 + 文档站 × 三主题 + 2 个移动视口；**暗色 16**：三主题 × 四页 + 文档站 × 三主题 + 1 个移动视口），serious/critical 0 | — | `evidence/checks/axe-full.json`、`evidence/logs/axe.log` |
| 通知面板（A+B 方案） | 铃铛气泡在 1280 / 1024 / 760 三视口均不越出视口（tooltip 夹紧 + 翻面）；面板实现未读列表、全部已读、删除、自行新增、Esc 关闭、点击外部关闭、关闭后焦点归还触发按钮；四示例页铃铛统一复用 `examples/shared/notifications.ts` | — | `evidence/checks/r2-r2-verify.json`（`notifications.viewport-*`、`notifications.interaction`） |
| 浏览器回归内 axe（8 个代表状态，含弹窗、表格、错误态） | 0 violations | — | `evidence/checks/axe-report.json` |
| 下拉菜单键盘 | Enter 打开并聚焦首项、ArrowDown 移至第二项、Esc 关闭并归还焦点 | — | `evidence/checks/browser-tests.json`「home: dropdown keyboard…」 |
| Tabs 方向键 | ArrowRight 切换并同步 `aria-selected` | — | 同上 |
| 项目看板 Modal | 标题必填校验、阻止重复提交、新增任务后焦点归还触发按钮 | — | 「dashboard: modal validates…」 |
| 学习计划 Drawer | 校验 → 新增节点 → 焦点归还；Esc 关闭 | — | 「learning-plan: drawer validates…」 |
| 周条 / 列表键盘 | 周条 ArrowRight / End 切换日期并更新摘要；表格分页与排序同步 `aria-sort` | — | 「dashboard: week strip arrow keys…」「course-activity: tabs, table rows, pagination and sorting」 |
| 固定浮层与焦点 | `html { scroll-padding-bottom: 140px }`（移动 176px）；聚焦节点内链接后元素底边 754px ≤ 工具条顶边 878px | VQ-02（已修复） | `evidence/checks/browser-tests.json`「focused controls scroll clear of fixed docks」 |

## 6. reduced-motion

| 页面/组件 | 结果 | 问题 | 证据 |
|---|---|---|---|
| 全局（`reducedMotion: reduce` 上下文） | `data-uk-motion="reduced"`；`.uk-decor-float` 的 `animationName === 'none'`；宿主元素 `transition-duration ≤ 1ms`；预览面板动效开关 `aria-pressed="true"` | — | `evidence/checks/browser-tests.json`「reduced motion disables…」 |
| 单测 | `prefersReducedMotion()`、`countUp` 直接写终值、`animateElement` / `runStagger` 在 reduced 下为 no-op、订阅清理生效 | — | `tests/unit/motion.test.ts`（4 条） |
| 视觉 | `evidence/screenshots/learning-plan-reduced-motion.png` 与默认态信息一致，无位移动画残留 | — | `evidence/screenshots/learning-plan-reduced-motion.png` |
| 组件内降级 | 脉冲点、浮层进出、指示器滑动在 `prefers-reduced-motion` 下移除；`uk-tabs`、`uk-dropdown`、`uk-modal` 等有对应媒体查询 | — | `docs/motion/reduced-motion.md` |

## 7. 响应式

| 视口 | 结果 | 问题 | 证据 |
|---|---|---|---|
| 1440×960（桌面） | 5 个页面 0 控制台/页面错误；`docWidth = 1440` 无横向溢出；页面文档高度 1185–1459px | — | `evidence/checks/screenshot-manifest.json`、`evidence/checks/browser-tests.json` |
| 360×800（移动） | 5 个页面无页面级横向溢出（课程卡与排期网格在容器内横向滚动）；无控制台错误 | — | 「mobile 360px pages have no page-level horizontal overflow」 |
| 360px 固定浮层 | 预览停靠钮宽 26px，紧贴右缘；`course-activity` 首屏会压住右侧露出卡片的描述文字一行（26×19px），滚动即离开；可交互元素重叠 0 | VQ-04（已记录，接受） | `evidence/checks/dock-overlap.json` |
| 桌面固定浮层 | 预览停靠钮 32×46px 位于页面 32px 右侧留白内，覆盖文字 0、可交互元素 0 | VQ-01（已修复） | `evidence/checks/dock-overlap.json`（`dockTextDesktop = 0`、`dockInteractive = 0`） |
| 学习计划底部工具条 | 桌面首屏覆盖第三个节点卡标题区（`h3.node-title` 492×26）与 1 个徽章；移动首屏覆盖「本周节点」标题、图例与 2 个徽章；两视口均不覆盖可交互元素 | VQ-03（设计约定，已缓解） | `evidence/checks/dock-overlap.json`、`evidence/logs/dock-audit.log` |

## 8. 问题清单

| ID | 严重度 | 页面/组件 | 问题 | 证据 | 修复 | 状态 |
|---|---|---|---|---|---|---|
| VQ-01 | 中 | 四个示例页 · 预览浮钮 | 旧版 38×38 圆形浮钮固定右下（`right:8px; bottom:12px`），桌面压住「下一场 16:30」「今日提示」「去完成」等卡片文字 14×38px；移动端位于 `top:72px` 压住学习计划页顶栏「课程活动」链接 | 修复前基线（`tests/visual/measure-dock.mjs` 记录）：23 处重叠（含 2 处交互）；排查用临时截图已清理，未纳入交付 | 改为右侧边缘停靠标签：桌面 32×46、移动 26×44，`right:0; bottom:84/78px`；面板改为向左展开；新增遮挡审计脚本与 2 条浏览器断言 | 已关闭 |
| VQ-02 | 中 | 学习计划页 / 全部示例页 | 固定浮层（工具条、停靠钮）可能遮住键盘聚焦元素 | `tests/browser/run-tests.mjs` 修复前无滚动安全区设置 | `html { scroll-padding-bottom: 140px }`（≤767px 为 176px）；新增浏览器断言「focused controls scroll clear of fixed docks」 | 已关闭 |
| VQ-03 | 低 | learning-plan · 底部悬浮工具条 | 按页面规范固定居中（`docs/pages/learning-plan.md:16`），滚动时经过内容上方：桌面 1440×960 首屏压住节点 3 标题与 1 个徽章，移动首屏压住图例与徽章 | `evidence/checks/dock-overlap.json`：`toolbarText = 9`（桌面 2、移动 7），`toolbarInteractive = 0` | 保留设计；由 VQ-02 的滚动安全区保证焦点不被遮挡；浏览器断言显式统计该重叠量并在详情中输出，不伪装为 0 | 已接受（已知限制） |
| VQ-04 | 低 | course-activity · 360px 移动端 | 360px 无侧边留白，停靠钮压住右侧露出卡片的描述文字一行（26×19px） | `evidence/checks/dock-overlap.json`：`dockTextMobile = 1`，`dockInteractive = 0` | 不可交互、滚动即离开；已在 README 与 CHANGELOG 的已知限制中说明 | 已接受（已知限制） |
| VQ-05 | 中 | `docs/components/inventory.md` | “示例”列硬编码“文档站实时示例”，而文档站当时只陈列 16 个组件；`uk-breadcrumb`、`uk-event-card` 无任何示例或测试引用 | 引用扫描结果；独立评审发现 | 文档站新增路径与活动、分页、统计卡与课程卡实时示例；生成器改为扫描真实引用；补充 2 个组件单测；覆盖率 40/40 | 已关闭 |
| VQ-06 | 中 | 文档引用 | `docs/` 旧稿引用了本目录不存在的校验脚本名（`check_tokens.py`、`check_motion.py` 为工作区脚本名）与不存在的对比度测试文件（`contrast.test.*`），并裸写 `theme.css` | 文档路径扫描；独立评审发现 | 改为 `scripts/check_local.py`、`tests/unit/tokens.test.ts`、工作区 `scripts/run_checks.py`、`src/foundations/theme.css` | 已关闭 |
| VQ-07 | 高 | 暗色模式 · 组件级前景 | 暗色下语义色为浅色，组件仍用固定浅前景 `--uk-on-dark` 叠加：`uk-button` danger 变体、`uk-icon-button` 徽章、`uk-schedule-timeline` now-tag 实测 2.08–2.20:1，违反 WCAG AA | 独立评审（外部子代理）发现；`scripts/check_local.py` 审计复算 | 新增 `--uk-color-on-{primary,danger,success,warning,info}` 语义前景 Token（亮色白字、暗色取主题 `on-primary` 深色），4 个组件改用专属前景；`COMPONENT_PAIRS`（亮暗各 5 组）与单测同步断言，最低 5.33:1 | 已关闭 |
| VQ-08 | 高 | 暗色模式 · `--uk-accent-ink` | `--uk-accent-ink` 只在亮色段定义一次，暗色下仍为深紫 `#241A3A`，与深色底（`--uk-warning-soft #382B12`、事件卡 `color-mix` 深底）叠加仅 1.19–1.22:1 | 补暗色 axe 扫描后暴露（`.ring-streak` serious violation） | 三个主题暗色段补 `--uk-accent-ink` 浅色取值；另新增恒定深色前景 `--uk-on-accent` 供「亮黄贴纸底」「白底按钮」等底色不翻转的场景使用 | 已关闭 |

修复后的遮挡审计终值（`evidence/checks/dock-overlap.json`，16 个「页面 × 视口 × 滚动位置」组合）：

| 指标 | 数值 |
|---|---|
| 预览停靠钮覆盖的可交互元素 | 0 |
| 底部工具条覆盖的可交互元素 | 0 |
| 预览停靠钮桌面覆盖文字 | 0 |
| 预览停靠钮移动覆盖文字 | 1（VQ-04） |
| 底部工具条覆盖文字（设计约定） | 9（VQ-03） |

## 9. 结论

- 是否通过：**通过（带 2 项已记录的已知限制 VQ-03 / VQ-04）**。
- 未关闭高严重度问题数：0（VQ-07 / VQ-08 为本轮新发现并已修复的高严重度问题）。
- 覆盖范围：亮色 55 张截图 + 暗色 16 张截图；axe 57 次扫描（亮 41 + 暗 16）0 violations；对比度覆盖三主题 × 明暗 6 套的 13 组语义配对 + 5 组组件级配对。
- 中低严重度处理计划：
  - VQ-03：若后续允许调整页面规范，可在 1280–1366 高度区间让工具条自动收起或移到时间线上方；当前以 `scroll-padding-bottom` 保证焦点安全，并在 README / CHANGELOG / 本报告披露。
  - VQ-04：360px 下如需完全避免压字，可在 <480px 将停靠钮改为底部安全区内的小尺寸入口或收入页面顶栏；当前保留并披露。
- 复跑命令：`npm run build && npm run test:visual && npm run test:dock && npm run test:r2`（截图 71 张、遮挡审计 16 组合、R2 专项 17 项）。
