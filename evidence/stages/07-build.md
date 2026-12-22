# 流程证据 · 07 build

- 交付文件（不含状态与证据）：27 个，文本行约 7302 行。
- 关键产物：tokens/tokens.json + tokens.css；css/base.css、components.css、composites.css；js/icons.js（47 图标）、components.js；templates/ 5 个页面；preview/ 4 个页面 + preview.css；tools/build_tokens.py、check.py；README / DESIGN / TOKENS / COMPONENTS / CHANGELOG / DELIVERY / LICENSE / requirements.md / feature-matrix.json。
- 构建方式：手写源码 + 脚本生成 tokens.css（12646 字节）；零构建步骤、零运行时依赖。
- 实现要点：6 组主题语义令牌、38 个语义令牌、基础组件 35+、复合组件 21、模板 5、图标 47、主题工作台与对比度检查器、check.py 12 项检查。
