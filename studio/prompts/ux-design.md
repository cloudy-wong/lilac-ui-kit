# 全链路 UX 设计

## 目标

在写组件代码之前，把“用户是谁、要完成什么、经过哪些步骤、看到哪些状态、文案怎么说、如何验证”定义清楚，并映射到页面模板与组件。

## 输入

- `docs/ui-kit-brief.md`、`docs/style-dna.md`、`config/ui-kit.contract.json`。
- 用户提供的业务约束、目标用户、必须覆盖的场景。

## 步骤

1. **UX 目标与成功指标**：使用 `templates/ux-brief.md` 产出 `docs/ux/ux-brief.md`，写明问题、用户、场景、目标、非目标、指标（任务完成率、步骤数、错误率、查找时间、主观评分）。
2. **用户画像与 JTBD**：使用 `templates/persona-jtbd.md` 产出 `docs/ux/personas-jtbd.md`，至少 2 个角色、每个角色 2–3 个 JTBD。
3. **信息架构**：使用 `templates/ia-map.md` 产出 `docs/ux/ia-map.md`，列出导航、页面层级、内容分组与跨页面关系。
4. **任务流与状态流**：使用 `templates/user-flow.md` 产出 `docs/ux/user-flows.md`。至少覆盖：首次使用、创建项目/课程、查看进度、管理日程、处理通知、空/错/加载/无权限/离线/重复提交。每条流程标明入口、步骤、分支、退出、对应页面与组件。
5. **线框与交互说明**：使用 `templates/wireframe-spec.md` 为四个页面模板各写一份 `docs/ux/wireframes/<page-id>.md`；至少包含布局分区、信息优先级、交互、响应式、边界情况。
6. **UX 文案**：使用 `templates/ux-copy.md` 产出 `docs/ux/ux-copy.md`，覆盖导航、按钮、标签、占位符、空/错/成功/确认/Toast、语气与格式。
7. **可用性验证**：使用 `templates/usability-test-plan.md` 与 `templates/heuristic-review.md` 产出 `docs/ux/usability-test-plan.md` 与 `docs/ux/heuristic-review.md`；写明任务脚本、观察指标、记录表与问题分级。
8. **无障碍要求**：使用 `templates/accessibility-checklist.md` 产出 `docs/ux/accessibility-requirements.md`，覆盖 WCAG 2.2 AA、键盘、焦点、屏幕阅读器、reduced-motion。
9. **追踪**：把“用户任务 → 流程 → 页面模板 → 组件 → 动效 → 验收证据”写入 `docs/ux/traceability.md` 或 StarWork 追踪矩阵。

## 质量要求

- 页面模板的每个状态都要有对应文案与交互说明。
- 不把“用户研究”写成空泛口号；没有真实研究数据时，明确标注为“假设”，并给出验证计划。
- 不遗漏边界：长文本、空数据、超多数据、权限不足、网络失败、重复提交、键盘操作、移动端。
- `scripts/check_ux.py --output <输出目录>` 必须通过。

## 输出

`docs/ux/` 下的 ux-brief、personas-jtbd、ia-map、user-flows、ux-copy、usability-test-plan、heuristic-review、accessibility-requirements、wireframes/ 与 traceability。
