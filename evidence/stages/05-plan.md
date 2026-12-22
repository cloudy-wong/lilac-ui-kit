# 流程证据 · 05 plan

- 命令：`python3 bin/sw plan create --state ... --complexity complex --request "参考四张UI截图，产出零依赖 HTML/CSS/JS 的 UI Kit 开发套件"`
- 结果：`complexity=complex`，`candidates=2`，`parallel=true`，`independent_review=true`。
- 任务拆解（DAG）：T1 需求与方案确认 → T2 令牌与基础样式 → T3 基础 / 复合组件与图标 → T4 页面模板 → T5 预览站 / 设计工具 / 检查脚本 → T6 验证、独立评审与证据归档。
- 复杂度依据：设计规范、令牌、组件、模板、文档、工具、无障碍与多轮评审并行；高风险处（对比度 / 交互 / 文档一致性）使用外部独立评审。
