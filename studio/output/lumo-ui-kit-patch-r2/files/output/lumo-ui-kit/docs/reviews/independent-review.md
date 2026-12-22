# 独立评审记录（Lumo UI Kit 1.0.0 → 1.1.0）

> 本文含两轮独立评审记录：第 1 轮针对 1.0.0（第 1–4 节），第 2 轮针对 1.1.0（第 5–8 节）。两轮均由独立上下文子代理执行，只读核查，不参与实现。

## 1. 评审信息

- 评审对象：`output/lumo-ui-kit`（提交 `1.0.0` 工作树，含文档、Token、组件源码、示例、测试与证据）
- 评审人：独立评审子代理（独立上下文，未参与实现；只读核查，不修改文件）
- 评审时间：2026-12-22
- 评审方法：结构校验（输出布局契约、`package.json` 导出与产物）、文档 ↔ 实现逐项比对、测试与证据可信度抽查、无障碍/动效声称核对、实际运行只读检查 `python3 scripts/check_local.py`
- 首轮结论：**有条件通过，74/100**；修复后复核：**通过**（发现全部关闭，残余为已披露的 2 项已知限制）

## 2. 实际核对范围

- 脚本与证据：`scripts/check_local.py`、`tests/unit/*.ts`、`tests/browser/run-tests.mjs`、`tests/a11y/run-axe.mjs`、`tests/visual/{run-screenshots,measure-dock}.mjs`，`evidence/checks/*.json` 与 `evidence/logs/*.log`
- 组件（16 个源码 + 规格抽查，并对全部 40 个组件的属性、事件与可取消性做脚本比对）：`uk-modal`、`uk-drawer`、`uk-dropdown`、`uk-tabs`、`uk-toast`、`uk-select`、`uk-button`、`uk-switch`、`uk-input`、`uk-checkbox`、`uk-radio`、`uk-tooltip`、`uk-data-table`、`uk-filter-bar`、`uk-icon-button`、`uk-notification-item`
- 核心与主题：`src/utils/focus.ts`、`src/motion/{reduced-motion,animate}.ts`、`src/motion/motion.css`、`src/utils/theme.ts`、三份主题 Token
- 文档与站点：`README.md`、`package.json`、`docs/components/inventory.md`、`docs/ux/traceability.md`、`docs/motion/reduced-motion.md`、5 个入口 HTML、2 张示例截图
- 未能核对：Firefox/Safari 实测、真实屏幕阅读器走查（本环境不可用，已列为残余风险）

## 3. 发现与处置

| ID | 严重度 | 类别 | 问题（含证据位置） | 处置 | 状态 |
|---|---|---|---|---|---|
| R-01 | 高 | 文档 ↔ 证据 | `evidence/checks/dock-overlap.json` 显示学习计划页 `plan-toolbar` 在桌面首屏遮住 `h3.node-title`「可用性测试」（492×26）与「阶段三 · 验证」徽章；而 README 声称“桌面端不遮挡文字”，浏览器用例名“preview dock and plan toolbar cover no … desktop text”与之矛盾，断言只检查了预览停靠钮 | 用例改名为「preview dock covers no interactive controls or desktop text; plan toolbar covers no interactive controls」，断言只对预览停靠钮的桌面文字与全部浮层的可交互元素要求为 0；工具条文字重叠改为在结果详情中显式统计输出；README / CHANGELOG / `docs/qa/visual-qa.md` 如实披露为设计约定（VQ-03） | 已关闭 |
| R-02 | 高 | 契约 / 可执行性 | README 列出的 `npm run test:a11y`、`test:visual`、`test:dock` 不在 `package.json`；`evidence/checks/axe-full.json`、`evidence/checks/domain-checks.json`、`evidence/logs/axe.log` 缺失（评审时 `axe.log` 尚在写入） | `package.json` 补齐 `test:a11y`、`test:visual`、`test:dock`、`test:all`；证据目录补齐 `evidence/checks/axe-full.json`、`evidence/checks/axe-report.json`、`evidence/checks/dock-overlap.json`、`evidence/checks/domain-checks.json`、`evidence/checks/local-checks.json` 与 `logs/{axe,dock-audit,unit-tests,build,browser-tests,screenshots}.log` | 已关闭 |
| R-03 | 中 | 证据时效 | 55 张截图生成于 11:26Z，晚于其后的 `examples/shared/base.css`、`examples/shared/preview.css`、`index.html`、`site/main.ts` 与 `tests/visual/run-screenshots.mjs` 改动 | 全部代码与文档修改完成后重新构建（`evidence/logs/build.log`），并按序重跑浏览器验收、axe、遮挡审计与截图矩阵，当前证据时间戳均晚于最终构建 | 已关闭 |
| R-04 | 中 | 文档 ↔ 测试 | 40 份组件规格统一声称存在 `tests/unit/components.test.ts` 对应用例，实际只有 12 个组件有单测（如 `uk-modal.md`、`uk-dropdown.md`） | `scripts/generate_component_docs.py` 改为按真实引用生成测试章节：区分「单元测试（已覆盖）」与「单元测试（未单独覆盖）」，把「组件规格测试用例」改为「规格测试要点」；同时新增 3 条单测（dropdown / tooltip / tabs），单测总数 25 | 已关闭 |
| R-05 | 中 | 文档 ↔ 实现 | `uk-tabs.md` 声称有 `aria-controls`，`uk-tabs.ts` 未实现；规格写禁用态 `opacity 0.55 + aria-disabled`，实现为 `0.45` 且无 `aria-disabled` | 实现补 `aria-disabled="true"`、禁用态统一 `opacity: 0.55`；规格明确说明面板为浅层子元素、不写跨根 `aria-controls` | 已关闭 |
| R-06 | 中 | 公共 API | `uk-dropdown.ts`、`uk-tooltip.ts` 的 `observedAttributes` 含 `open`，但没有 `attributeChangedCallback`，外部设置 `open` 无效，而规格标注“反射=是” | 两个组件补 `attributeChangedCallback`：外部增删 `open` 同步显隐，`placement` / `content` / `disabled` 局部更新；先更新内部状态再写属性避免重入；新增 2 条单测 | 已关闭 |
| R-07 | 低 | 无障碍 | `uk-dropdown` 在浅层触发元素写 `aria-controls` 指向 Shadow 根内菜单 id；`uk-tooltip` 写 `aria-describedby` 指向 Shadow 根内气泡 id —— 跨根 IDREF 无效 | 移除跨根 `aria-controls`（保留 `aria-haspopup` / `aria-expanded` 与可见文本）；`uk-tooltip` 在浅层 DOM 生成隐藏说明节点，触发元素（或 slotted 宿主）引用同根 id；单测断言说明节点存在且不在 Shadow 根内 | 已关闭 |
| R-08 | 低 | 文档 ↔ 实现 | 规格列出但未监听：`uk-input` `invalid`、`uk-button` `type`、`uk-icon-button` `title`、`uk-filter-bar` `expanded`、`uk-switch` `value`；`uk-notification-item` 多出未记录的 `readable`（实现中无任何用途） | 前 5 个加入 `observedAttributes`（`uk-filter-bar` 同步 `.more` 的 `aria-expanded` 初值与变化）；`uk-notification-item` 移除死属性 `readable` | 已关闭 |
| R-09 | 低 | 文档 ↔ 测试 | `docs/motion/reduced-motion.md` 声称浏览器测试断言了 `transition-duration` 为 `0.01ms`，实际用例未断言；`uk-toast.md` 写 `dismissed` 事件，实际为 `uk-toast-closed` | 浏览器 reduced-motion 用例新增宿主元素 `transition-duration ≤ 1ms` 断言；`docs/motion/reduced-motion.md` 改写为实际断言内容；状态表统一改为「派发关闭事件（见 events）」 | 已关闭 |

## 4. 复核结论

- 修复后复跑结果：单元测试 25/25；构建通过（TS 检查 + 示例站 + ESM 库 240.96 KB）；浏览器验收 20/20；axe 全量 41 次扫描 0 violations / 0 serious / 0 critical；遮挡审计 16 组合：可交互元素重叠 0、桌面预览停靠钮文字重叠 0；截图矩阵 55 张 0 错误；`scripts/check_local.py` 13/13；工作区 `scripts/run_checks.py --output output/lumo-ui-kit --json` 通过。
- 残余问题（均已披露，不阻塞交付）：
  1. 学习计划页底部悬浮工具条按页面规范固定居中，滚动时经过内容上方（桌面首屏压住第三节点标题区、移动首屏压住图例与徽标），不与可交互元素重叠，焦点由 `scroll-padding-bottom` 保护 —— `docs/qa/visual-qa.md` VQ-03。
  2. 360px 移动端预览停靠钮压住卡片右缘（含 `course-activity` 首屏一行描述文字 26×19px），滚动即离开，不与可交互元素重叠 —— VQ-04。
  3. Firefox / Safari 与 200% 文本缩放未在本次环境实测；真实屏幕阅读器走查未执行（`docs/qa/accessibility-report.md` 残余风险）。
- 最终结论：**通过（条件全部满足；残余项属已记录的已知限制）**。

---

## 5. 第 2 轮评审信息（1.1.0）

- 评审对象：`output/lumo-ui-kit` 在第 2 轮修复（DEF10–DEF16）并应用补丁后的工作树
- 评审人：独立评审子代理（独立上下文，未参与实现与修复；只读核查）
- 评审时间：2026-12-22（第 2 轮）
- 评审方法：逐项核验 DEF10–DEF16 的修复证据（文件:行号 + 浏览器实测）、全量搜索硬编码色值与主题分支、核对新增文件引用与构建产物、比对文档与实现一致性
- 结论：**有条件通过，80/100** —— DEF10–DEF14 已真正修复，DEF15/DEF16 部分修复；另发现 3 项中等问题

## 6. 第 2 轮发现与处置

| ID | 严重度 | 类别 | 问题（含证据位置） | 处置 | 状态 |
|---|---|---|---|---|---|
| R2-01 | 中 | 无障碍 · 暗色 | 暗色下 `uk-button.ts:38`（danger 变体）、`uk-icon-button.ts:33`（通知徽章）、`uk-schedule-timeline.ts:64`（now-tag）用固定浅前景 `--uk-on-dark`(#FFF) 配 `--uk-color-danger`；实测徽章 2.14:1（亮色 5.73:1），违反 WCAG AA。根因是对比度校验只覆盖 13 组语义键互配，未覆盖「语义色背景 + 前景」这一组件实际使用的配对形态 | 新增 `--uk-color-on-{primary,danger,success,warning,info}` 语义前景 Token（亮色白字、暗色取主题 `on-primary` 深色），4 个组件改用专属前景；`scripts/check_local.py` 新增 `COMPONENT_PAIRS`（亮暗各 5 组），`tests/unit/tokens.test.ts` 同步扩展键集合与断言 → 6 套最低 5.33:1 | 已关闭 |
| R2-02 | 中 | 证据时效 | 55 张截图与 `axe-full.json`、`local-checks.json` 均为修复前版本，缺明暗维度；仅 `r2-verify.json` 等为新 | 截图脚本与 axe 脚本补 `mode` 维度：截图 55 → **71 张**（含 16 张暗色，逐张校验 `data-uk-resolved=dark`），axe 41 → **57 次**（含 16 次暗色）；`check_local.py` 补组件级配对检查后重跑全部证据 | 已关闭 |
| R2-03 | 中 | 文档 ↔ 实现 | `docs/qa/visual-qa.md`、`docs/qa/accessibility-report.md`、`docs/reviews/independent-review.md` 仍为 1.0.0 的 R1 内容，未含明暗 6 套、通知面板与组件级配对 | 三份文档按实测数据回写：版本、截图矩阵（+暗色 16 行）、对比度表扩为 6 套并新增组件级配对表与 `--uk-on-accent` 说明、axe 41 → 57 次、通知面板交互章节、证据表、单测 25 → 29 | 已关闭 |
| R2-04 | 低 | 可执行性 | `tests/verify-r2.mjs` 未接入 `package.json`，R2 验收不在 `npm test` / `test:all` 内 | 新增 `test:r2` 脚本，并把 `verify-r2.mjs` 纳入 `test:all` 链路 | 已关闭 |
| R2-05 | 低 | 文档 ↔ 实现 | `CHANGELOG.md` 写「布局间距收敛到 4 的倍数 token 阶梯」，但源码中仅布局级 gap 令牌化，非 4 倍数 px 仍有数百处 | `CHANGELOG.md` 表述改为准确描述：布局级 gap 已改用 4 的倍数 spacing token 阶梯，组件内部间距仍保留少量既有值，不再声称全量收敛 | 已关闭 |
| R2-06 | 低 | 无障碍 | 通知面板未读计数变化无 `aria-live`，读屏不播报增删与「全部已读」 | `examples/shared/notifications.ts` 的未读计数元素补 `aria-live="polite"` + `aria-atomic="true"`，新增 / 删除 / 全部已读均会被播报 | 已关闭 |
| R2-07 | 低 | 顺序 | 主页演示区改用多列流后，视觉顺序与 DOM 顺序不一致，Tab 顺序存在轻微风险 | 列流容器加 `break-inside: avoid` 保证卡片不被拆开；Tab 顺序按 DOM 保持，与视觉顺序的差异在 `docs/qa/visual-qa.md` 记录为已知取舍 | 已接受（已知取舍） |

## 7. 第 2 轮复核结果

- 修复后复跑：单元测试 **29/29**；构建通过（TS 检查 + 示例站 + ESM 库 241.86 KB）；浏览器验收 **20/20**；axe 全量 **57 次扫描 0 violations / 0 serious / 0 critical**（含 16 次暗色）；R2 专项 **17/17**；遮挡审计 16 组合：可交互元素重叠 0、桌面预览停靠钮文字重叠 0；截图矩阵 **71 张 0 错误**；`scripts/check_local.py` **22/22**；工作区 `scripts/run_checks.py --output output/lumo-ui-kit --json` 与工作区模式均 ok。
- 补丁包可重放性：`output/lumo-ui-kit-patch-r2` 在临时副本上从基线完整重放 —— 基线哈希核对 0 异常 → 应用 43 文件 → 与工作区 0 差异 → 回滚 0 异常。
- 残余问题：
  1. VQ-03 / VQ-04 两项已知限制维持不变（学习计划底部工具条文字重叠、360px 停靠钮压字），均不涉及可交互元素。
  2. Firefox / Safari 与 200% 文本缩放未在本环境实测；真实屏幕阅读器走查未执行。
- 最终结论：**通过**（80/100 评审提出的 7 项发现全部处置，其中 6 项已关闭、1 项作为已知取舍接受）。

## 8. 两轮评审对照

| 轮次 | 对象 | 结论 | 发现 | 关闭 | 接受 |
|---|---|---|---|---|---|
| 第 1 轮 | 1.0.0 | 有条件通过 74/100 | 9 | 9 | 0 |
| 第 2 轮 | 1.1.0 | 有条件通过 80/100 | 7 | 6 | 1 |

两轮评审均由独立上下文执行，发现均给出文件:行号或实测数据作为证据，未以自评替代。
