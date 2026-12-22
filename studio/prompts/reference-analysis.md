# 参考图分析与风格 DNA

## 目标

把用户提供的参考图转化为可执行的设计规则，而不是逐像素复制。输出必须能指导 Token、组件、主题、页面模板与动效。

## 输入

- 参考图（1–4 张或更多），用户对风格、品牌、目标产品的约束。
- `reference/visual-dna.md`、`reference/theme-mapping.md`、`config/ui-kit.contract.json`。

## 步骤

1. **逐图观察**：为每张图记录布局结构、画布/表面/文字/主色/功能色、圆角与阴影、字体气质、核心组件、状态线索、插画语言、动效线索。
2. **找共同点**：提炼 5–8 条跨图共同 DNA，区分“必须继承”与“可选借鉴”。
3. **找差异**：说明每张图的独特气质，并映射到 Lavender / Playful / SaaS Blue 三主题；若某图无法归入，记录原因并请求用户确认新主题。
4. **组件映射**：把图中的 UI 模式映射到 `modules/ui-kit-system/component-catalog.json` 的组件；缺失的组件列入“新增候选”，不要假装已存在。
5. **动效推断**：只写静态图能支持的动效线索，明确这是推断，后续以 `prompts/motion-system.md` 的规范为准。
6. **边界**：列出不可照搬的插画、商标、文案、人物、价格、整页布局与版权风险。
7. **产出**：`docs/style-dna.md`（可基于 `templates/style-dna.md`）与 `docs/ui-kit-brief.md` 的范围/假设部分。

## 质量要求

- 每个结论尽量指向具体参考图或用户约束。
- 颜色只给方向与种子色，不直接当作最终 Token；最终 Token 需经过语义化与对比度校验。
- 不复制原图像素、插画或品牌元素。
- 四张图都必须有拆解，不能只分析一张。

## 输出模板

使用 `templates/style-dna.md` 与 `templates/ui-kit-brief.md`。
