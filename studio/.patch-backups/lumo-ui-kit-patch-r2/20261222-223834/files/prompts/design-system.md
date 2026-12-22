# 设计系统与 Token

## 目标

建立一套语义化、可切换三主题、可被 Web Components 直接消费的设计基础。组件只读语义 Token，不读原始色板。

## 输入

- `docs/style-dna.md`、`docs/ux/ux-brief.md`、`reference/theme-mapping.md`。
- `config/ui-kit.contract.json` 的 `themes`、`component_tiers`、`accessibility`。
- `templates/design-tokens.schema.json`。

## 步骤

1. **Token 结构**：建立 `tokens/design-tokens.json`，至少包含：
   - `color`：基础色板 + 语义色（background/surface/surface-alt/text/text-muted/primary/on-primary/border/success/warning/danger/info）
   - `typography`：字体族、字号阶梯、字重、行高、字距
   - `spacing`：4/8 基准阶梯
   - `radius`：小/中/大/胶囊
   - `shadow`：轻/中/浮层
   - `grid`：容器宽度、列数、断点
   - `icon`：尺寸与线宽
   - `motion`：引用 `motion-tokens.json` 的语义名
2. **三主题**：建立 `tokens/themes/lavender.json`、`playful.json`、`saas-blue.json`；只覆盖语义层与必要的组件级 Token；三套主题键集合必须一致。
3. **对比度**：正文/背景 ≥ 4.5:1，大文本 ≥ 3:1；主色按钮文字使用 `on-primary`；渐变区域上的文字单独校验。
4. **设计基础文档**：产出 `docs/design-system/foundations.md`，覆盖色彩、字体、间距、圆角、阴影、网格、图标、插画使用规范；产出 `docs/design-system/theme-spec.md`，覆盖三主题差异、使用场景、Do/Don't、切换行为。
5. **图标与插画**：图标统一线性、圆角端点、24px 网格；插画只作为装饰或空状态，不遮挡主操作，装饰性插画 `aria-hidden="true"`。
6. **校验**：运行 `python3 scripts/check_tokens.py --output <输出目录>`，修复所有结构与对比度问题。

## 质量要求

- 组件 CSS 不出现裸色值、裸时长、裸圆角（除 0/1px 细节）。
- 主题切换不重建组件，不丢失焦点与表单状态。
- 三主题共享同一语义键，缺键或多余键均视为问题。
- Token 命名稳定，变更需记录版本与迁移说明。

## 输出

`tokens/design-tokens.json`、`tokens/themes/*.json`、`docs/design-system/foundations.md`、`docs/design-system/theme-spec.md`。
