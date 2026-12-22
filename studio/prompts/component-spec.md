# 组件规格与清单

## 目标

让每个组件在实现前就有清晰的契约：解决什么问题、由哪些部分组成、暴露什么 API、有哪些状态与变体、如何无障碍、如何动、如何测试。

## 输入

- `config/ui-kit.contract.json`、`modules/ui-kit-system/component-catalog.json`。
- Token、UX 流程与页面模板需求。

## 步骤

1. **确认范围**：从组件目录选择本期实现组件；未实现组件标记 `planned`，不得写成已交付。
2. **写组件规格**：每个组件一份 `docs/components/<id>.md`，使用 `templates/component-spec.md`，必须包含：
   - 目的与使用场景
   - 解剖（anatomy）与 slot
   - 属性/特性（attributes/properties）、CSS Custom Properties、part
   - 状态：default/hover/focus-visible/active/disabled + 组件特有状态
   - 变体、尺寸、密度
   - 事件（CustomEvent 名称、detail、取消语义）
   - 无障碍：角色、键盘模型、焦点管理、ARIA、屏幕阅读器文本、对比度
   - 动效：进入/退出/状态过渡/编排/reduced-motion
   - 内容与 UX 文案
   - Do/Don't
   - 测试：单元、浏览器交互、视觉、无障碍
3. **组件清单**：产出 `docs/components/README.md` 或 `docs/components/inventory.md`，列出组件 ID、层级、状态（implemented/planned）、负责人、规格与实现链接。
4. **API 一致性**：所有组件统一 `uk-` 前缀；属性命名 kebab-case；事件命名 `uk-*`；布尔属性遵循 HTML 语义；避免同名属性与 property 冲突。
5. **校验**：`python3 scripts/check_contract.py --output <输出目录>` 检查每个目录组件是否有规格与实现；`check_ux.py` 检查使用场景与文案。

## 质量要求

- 每个状态都能在 Story/示例中看到，不只写在文档里。
- 组件不直接依赖某个页面；复合组件只组合基础组件与共享模式。
- 无障碍与动效是规格的必填章节，不能省略。
- 规格与实现不一致时，以规格为契约先修复实现；若需改契约，记录决策。

## 输出

`docs/components/<id>.md`、`docs/components/inventory.md`、`src/components/<id>.ts`（后续执行时）。
