# UI Kit Studio 领域剧本

本剧本是后续执行工作区时生产 UI Kit 的主流程。它不替代 StarWork 的需求、治理与验证协议，而是把领域步骤接入该协议。

## 0. 执行前提

- 用户提供参考图、目标产品类型、必须覆盖的组件/页面与品牌约束。
- 读取 `config/ui-kit.contract.json`、`reference/visual-dna.md`、`reference/theme-mapping.md` 与 `modules/ui-kit-system/component-catalog.json`。
- 先确认交付轨道：`ux`、`ui`、`motion`、`code` 四轨默认全开；任何裁剪都必须写入需求基线并经用户确认。

## 1. 需求与参考图分析

输入：用户需求、四张参考图或新参考图、品牌资产。

动作：
1. 用 `prompts/reference-analysis.md` 逐图拆解布局、色彩、字体、组件、状态、动效线索与插画语言。
2. 产出 `docs/style-dna.md`：共同 DNA、四图差异、可借鉴规则、不可照搬边界。
3. 产出 `docs/ui-kit-brief.md`：目标用户、产品场景、范围、非目标、成功标准、风险与假设。
4. 用 `prompts/ux-design.md` 产出 UX 基线：用户、JTBD、成功指标。

退出条件：四张图全部有拆解；共同 DNA 与主题映射一致；范围与非目标明确。

## 2. UX 设计

输入：UI Kit brief、风格 DNA、参考图。

动作：
1. 用户画像与 JTBD：`docs/ux/personas-jtbd.md`。
2. 信息架构：`docs/ux/ia-map.md`，列出导航、页面层级、内容分组。
3. 核心任务流与状态流：`docs/ux/user-flows.md`，覆盖首次使用、创建、查看进度、管理日程、学习课程、处理通知。
4. 低保真线框：`docs/ux/wireframes/`，每个页面模板至少一张线框与交互说明。
5. UX 文案：`docs/ux/ux-copy.md`，覆盖导航、按钮、空/错/成功/确认/Toast。
6. 可用性计划：`docs/ux/usability-test-plan.md` 与 `docs/ux/heuristic-review.md`。
7. 无障碍要求：`docs/ux/accessibility-requirements.md`，按 WCAG 2.2 AA 与 `templates/accessibility-checklist.md`。

退出条件：每个页面模板都有用户任务、流程、状态、文案、响应式、无障碍与验收标准；`scripts/check_ux.py --output <输出目录>` 通过。

## 3. 设计系统与 Token

输入：风格 DNA、UX 基线、主题策略。

动作：
1. 建立 `tokens/design-tokens.json`：颜色、字体、字号、行高、间距、圆角、阴影、层级、网格、断点、图标尺寸、动效引用。
2. 建立三套主题：`tokens/themes/lavender.json`、`playful.json`、`saas-blue.json`，只覆盖语义层。
3. 产出 `docs/design-system/foundations.md`：色彩、字体、间距、圆角、阴影、网格、图标、插画使用规范。
4. 产出 `docs/design-system/theme-spec.md`：三主题差异、使用场景、Do/Don't、切换行为。
5. 运行 `scripts/check_tokens.py --output <输出目录>` 校验结构、主题完整性与对比度。

退出条件：三套主题均通过对比度与结构检查；组件不直接硬编码颜色/间距/时长。

## 4. 组件清单与规格

输入：Token、UX 流程、组件目录。

动作：
1. 从 `modules/ui-kit-system/component-catalog.json` 选择并确认本期范围；未实现组件标记为 `planned`，不得伪装为已交付。
2. 为每个组件写 `docs/components/<id>.md`，必须包含：目的、解剖、API、状态、变体、尺寸、slot、事件、无障碍、动效、文案、Do/Don't、测试。
3. 为每个组件建立 Story/示例：默认、所有状态、所有尺寸、主题切换、reduced-motion。
4. 组件命名统一 `uk-` 前缀；自定义元素名、属性、事件、CSS Custom Properties 写入规格。

退出条件：`scripts/check_contract.py --output <输出目录>` 与 `scripts/check_ux.py` 通过；组件规格无缺节。

## 5. 动效系统

输入：Token、组件规格、主题策略。

动作：
1. 建立 `tokens/motion-tokens.json`：时长、缓动、delay、stagger、spring、距离、缩放、透明度。
2. 产出 `docs/motion/motion-system.md`：动效原则、编排、组件动效表、页面过渡、主题切换。
3. 产出 `docs/motion/reduced-motion.md`：降级策略与验收。
4. 实现 `src/motion/`：CSS 变量、关键帧、WAAPI 辅助、清理函数、View Transitions 渐进增强。
5. 为每个组件写 `docs/motion/components/<id>.md` 或合并到组件规格的“动效”节。

退出条件：`scripts/check_motion.py --output <输出目录>` 通过；所有动效有 reduced-motion 降级；无布局属性动画。

## 6. Web Components 实现

输入：组件规格、Token、动效规范。

动作：
1. 使用 TypeScript 与原生 Custom Elements；每个组件独立文件，按需注册。
2. Shadow DOM 内使用 `:host` 与 CSS Custom Properties；通过 `::part()` 暴露必要样式钩子。
3. 使用 slot 组合内容；使用 `CustomEvent` 通信；表单控件使用 ElementInternals 或原生表单关联。
4. 无障碍：语义角色、键盘模型、焦点管理、ARIA 状态、屏幕阅读器文本。
5. 测试：单元测试 + 浏览器交互测试 + 视觉回归 + 无障碍检查；至少覆盖默认、状态、主题、reduced-motion。
6. 构建：Vite 库模式或等价方案，输出 ESM 与类型声明；不强制运行时依赖。

退出条件：组件构建通过；测试通过；文档站/示例可运行；`scripts/check_contract.py` 通过。

## 7. 页面模板与示例

输入：UX 线框、组件、Token、动效。

动作：
1. 按 `config/ui-kit.contract.json` 的四个页面模板实现：项目看板、课程学习首页、学习计划时间线、课程活动与排期。
2. 每个页面提供 `docs/pages/<id>.md`，包含目标、用户任务、布局、状态、组件、UX 文案、动效、响应式、无障碍、验收。
3. 提供可运行示例 `examples/<id>/`，覆盖三主题切换与关键状态。
4. 提供空、加载、错误、无权限、长文本、超多数据等状态演示。

退出条件：四个页面模板规格齐全；示例可运行；`scripts/check_ux.py` 与 `scripts/check_contract.py` 通过。

## 8. 视觉 QA、无障碍与独立评审

动作：
1. 生成三主题 × 关键页面 × 关键状态的截图；对照 Token 与风格 DNA 检查漂移。
2. 运行对比度、键盘、焦点、reduced-motion、屏幕阅读器语义检查。
3. 使用独立上下文评审（子代理或新会话），不得自评；记录问题、严重度、修复与回归。
4. 产出 `docs/qa/visual-qa.md`、`docs/qa/accessibility-report.md`、`docs/reviews/independent-review.md`。

退出条件：无未关闭高严重度问题；中低严重度问题有处理计划；证据可复核。

## 9. 文档与交接

动作：
1. 产出 `docs/handoff.md`：安装、运行、构建、测试、主题定制、组件扩展、版本与许可证。
2. 产出组件文档站或静态示例站；确保离线可构建。
3. 归档命令、退出码、截图、评审与验收证据到 `evidence/`。

退出条件：交接清单全部勾选；用户可按文档独立运行与扩展。

## 10. 质量闸门与证据

每个闸门必须指向真实产物与证据文件，禁止只写“已完成”。`modules/ui-kit-system/quality-gates.json` 定义 G1–G8；未通过的闸门不得进入下一阶段，除非用户明确确认裁剪并记录在需求基线中。
