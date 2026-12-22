# UI Kit Studio 特性矩阵

每条特性必须有实现、测试、证据与主流程接入；`feature check` 与 `substance audit` 会校验缺口。

| ID | 特性 | 实现 | 测试 | 证据 | 主流程接入 |
|---|---|---|---|---|---|
| F01 | 用户需求即入口 | ENTRY.md；prompts/control.md；prompts/requirements.md | governance.entry_requirements | evidence/build/selfcheck.json | control.md 第1步；entry start / requirements intake |
| F02 | 参考图分析与风格 DNA | prompts/reference-analysis.md；reference/visual-dna.md；templates/style-dna.md | ui_kit.contract | evidence/build/domain-checks.json | control.md 第2步；reference-analysis |
| F03 | 全链路 UX 设计 | prompts/ux-design.md；templates/ux-brief.md；templates/persona-jtbd.md | ui_kit.ux | evidence/build/domain-checks.json | control.md 第3步；ux-design |
| F04 | 信息架构与任务流 | prompts/ux-design.md；templates/ia-map.md；templates/user-flow.md | ui_kit.ux | evidence/build/domain-checks.json | ux-design 第3-4步 |
| F05 | 线框、状态与微文案 | templates/wireframe-spec.md；templates/ux-copy.md；templates/page-template-spec.md | ui_kit.ux | evidence/build/domain-checks.json | ux-design 第5-6步 |
| F06 | 可用性与无障碍验证 | templates/usability-test-plan.md；templates/heuristic-review.md；templates/accessibility-checklist.md | ui_kit.contract | evidence/build/domain-checks.json | ux-design 第7-8步；visual-qa |
| F07 | 设计 Token 与三主题 | config/ui-kit.contract.json；templates/design-tokens.schema.json；modules/ui-kit-system/theme-strategy.json | ui_kit.tokens | evidence/build/domain-checks.json | control.md 第4步；design-system |
| F08 | 设计基础规范 | prompts/design-system.md；reference/theme-mapping.md；templates/theme-spec.md | ui_kit.contract | evidence/build/domain-checks.json | design-system 第4步 |
| F09 | 组件清单与组件规格 | modules/ui-kit-system/component-catalog.json；prompts/component-spec.md；templates/component-spec.md | ui_kit.contract | evidence/build/domain-checks.json | control.md 第5步；component-spec |
| F10 | 动效系统与动效 Token | prompts/motion-system.md；templates/motion-tokens.json；templates/motion-spec.md | ui_kit.motion | evidence/build/domain-checks.json | control.md 第5步；motion-system |
| F11 | reduced-motion 与动效性能 | prompts/motion-system.md；scripts/check_motion.py；templates/motion-tokens.json | ui_kit.motion | evidence/build/domain-checks.json | motion-system 第5-8步；check_motion.py |
| F12 | 框架无关 Web Components 规范 | prompts/web-components.md；config/ui-kit.contract.json | ui_kit.contract | evidence/build/domain-checks.json | control.md 第6步；web-components |
| F13 | 四类页面模板 | prompts/page-templates.md；templates/page-template-spec.md；config/ui-kit.contract.json | ui_kit.ux | evidence/build/domain-checks.json | control.md 第7步；page-templates |
| F14 | 视觉 QA 与一致性检查 | prompts/visual-qa.md；templates/visual-qa-report.md；scripts/run_checks.py | ui_kit.domain_checks | evidence/build/domain-checks.json | control.md 第8步；visual-qa |
| F15 | 文档、示例与交接 | prompts/handoff.md；templates/handoff-checklist.md；docs/handoff.md | ui_kit.unit_tests | evidence/build/handoff.md | control.md 第9步；handoff |
| F16 | 选择性继承与来源追溯 | .inherit/manifest.json；evidence/build/inherit-plan.json；bin/sw | inherit.selective_compose | evidence/build/inherit-verify.json | inherit plan/compose/adjust/verify |
| F17 | 确定性检查与证据链 | scripts/run_checks.py；scripts/check_contract.py；scripts/check_tokens.py；scripts/check_ux.py；scripts/check_motion.py | ui_kit.domain_checks | evidence/build/domain-checks.json | control.md 领域检查；sw tests |
| F18 | 质量底线与节省 token | prompts/quality.md；prompts/index.json；scripts/run_checks.py | ui_kit.unit_tests | evidence/build/domain-checks.json | control.md 硬约束；substance audit |
| F19 | 独立评审与 ADLC 调优 | docs/handoff.md；.starwork/flywheel.jsonl；evidence/build/external-review.md | acceptance.external_review | evidence/build/external-review.json | control.md 第8步；ADLC |
| F20 | 可移植性与 Windows 兼容 | bin/sw；WINDOWS.md；scripts/common.py | governance.portability | evidence/build/portability.json | portability check；Windows 使用说明 |

## 测试与证据说明

- `ui_kit.domain_checks`、`ui_kit.contract`、`ui_kit.tokens`、`ui_kit.ux`、`ui_kit.motion`、`ui_kit.unit_tests` 由 `scripts/run_checks.py` 产生，并在 `python3 bin/sw tests` 中作为用例执行。
- `evidence/build/` 中保存实际命令输出与独立评审结果；`evidence/build/domain-checks.json` 包含契约、Token、UX、动效与 12 个单元测试的详细结果。
- 后续 UI Kit 输出的 40 个组件、四类页面模板、三主题与动效实现由 `scripts/run_checks.py --output <输出目录>` 继续校验。
