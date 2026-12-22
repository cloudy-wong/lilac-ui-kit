# DSH 薄适配入口

本文件是 UI Kit Studio 的适配层，不承载核心逻辑。核心协议见 `ENTRY.md`、`prompts/control.md` 与 `starwork.json`。

1. **用户需求就是入口**：用户只需给出需求（自然语言、参考图、文件、Issue/PRD），不需要先读文档或执行命令。agent 第一步用 `entry start` / `requirements intake` 接收需求；`ENTRY.md`、`AGENTS.md`、`starwork.json` 只是内部引导。
2. 按 `prompts/index.json` 按需加载：先 `control`，再按阶段加载参考图、UX、设计系统、组件、动效、Web Components、页面模板、视觉 QA、交接模块；每次加载记录 `trace kind=load`。不要一次性倾倒全部内容。
3. 使用 `python3 bin/sw ...` 与 `bin/governance.py` 的治理命令执行确定性步骤；遇到退出码 3（确认闸门/关键决策）立即停下并向用户报告，不得自行批准。`requirements confirm` 必须使用人类外部签名回执（`--receipt`），禁止 `--by user` 自确认；真实用量用 `usage import`，缺失返回 3 停下确认；验收证据保留行号/哈希并可通过 `tools/sampling_review.py` 抽样复核。
4. 领域检查用 `python3 scripts/run_checks.py --json`；后续 UI Kit 输出用 `--output <输出目录>` 校验契约、Token、UX 与动效。
5. 自动能力先探测；缺失或失败先记录并向用户报告，经确认后才显式降级。
6. **继承改为选择性组合继承**：禁止整包复制 StarWork/RMP 本体；用 `inherit plan` 生成组件计划，用 `inherit compose` 按 include/exclude/adjust 选择性继承；选中组件复制而非引用；RMP 使用 `modules/rmp-system` 的选择性子集。本工作区的继承记录见 `.inherit/manifest.json`。
7. 所有评审使用外部独立上下文（子代理或新会话），不得自评；所有缺陷与关键决策记录根因/相似案例/泛化规则/后续行动；ADLC 调优循环与反形式化审计必须执行。
8. 质量是硬底线；质量与节省 token 同等重要；冲突时停下用决策卡确认。D1 外部校验器与 DSH 只读适配层见 `tools/external_verify.py`、`adapters/dsh/readonly.py` 与 `seal` 命令；OS/harness 只读是部署前提。
9. 共享只读核心 + 每会话独立状态/输出；A/B 可同时生产；代码无绝对路径，使用相对路径/占位符；Windows 仅同步代码/文档，不做原生验收（本工作区构建时在 Windows 上运行了自检与领域检查，证据见 `evidence/build/`，跨平台发布仍需目标环境验收）。

## UI Kit Studio 适配要点

- 四轨交付：UX、UI、动效、代码；裁剪任一轨道必须由用户确认并写入需求基线。
- 技术栈：原生 Web Components + TypeScript + CSS Custom Properties + Shadow DOM；三主题：Lavender、Playful、SaaS Blue。
- 参考图只做设计研究，不复制像素、插画、商标或整页布局。
- 领域文档与模板优先使用 `templates/` 下的结构；不要另起一套字段。
