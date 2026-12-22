# 流程证据 · 10 archive

- 归档清单：源码与文档位于工作区根；截图位于 `evidence/screenshots/`；检查输出 `evidence/check-report.txt` / `.json`；评审 `evidence/review-round1..3.md`；修复对照 `evidence/review-fixes.md`；最终验证 `evidence/final-verification.md`；需求回执 `evidence/requirements-confirmation.md`；StarWork 修复 `evidence/workspace-repair.md`；流程证据 `evidence/stages/`；治理状态 `.starwork/`。
- 归档原则：相对路径、无外部依赖；未触碰 `ui-kit-workspace`；`.starwork` 仅存治理状态，不进入套件运行时。
- 校验：`python tools/check.py` 12/12；`build_tokens.py --check` 一致；文件清单与哈希见最终交付回复与 `.starwork/traceability.json`。
