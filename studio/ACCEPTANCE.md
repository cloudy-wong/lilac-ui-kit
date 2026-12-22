# UI Kit Studio 验收场景

本文件定义工作区构建验收与后续 UI Kit 输出验收的场景。每条场景必须有命令、预期退出码与证据路径。

## A. 工作区构建验收

| 编号 | 场景 | 命令 | 预期 | 证据 |
|---|---|---|---|---|
| A0 | 核心自检 | `python3 bin/sw selfcheck` | 退出码 0，83+ 项检查通过 | `evidence/build/selfcheck.json` |
| A1 | 内置测试 | `python3 bin/sw tests` | 退出码 0，包含 `ui_kit.*` 用例 | `evidence/build/tests.json` |
| A2 | 领域检查 | `python3 scripts/run_checks.py --json` | `ok=true`，契约/Token/UX/动效/单元测试通过 | `evidence/build/domain-checks.json` |
| A3 | 契约校验 | `python3 scripts/check_contract.py` | 退出码 0 | `evidence/build/domain-checks.json` |
| A4 | Token 校验 | `python3 scripts/check_tokens.py` | 退出码 0，三主题种子对比度通过 | `evidence/build/domain-checks.json` |
| A5 | UX 校验 | `python3 scripts/check_ux.py` | 退出码 0，页面模板章节齐全 | `evidence/build/domain-checks.json` |
| A6 | 动效校验 | `python3 scripts/check_motion.py` | 退出码 0，降级/性能/清理契约齐全 | `evidence/build/domain-checks.json` |
| A7 | 领域单元测试 | `python3 -m unittest discover -s tests -p "test_*.py"` | 12 个测试通过，含正向/反向用例 | `evidence/build/domain-checks.json` |
| A8 | 可移植性 | `python3 bin/sw portability check --root .` | 退出码 0，无绝对路径，复制目录后自检/测试通过 | `evidence/build/portability.json` |
| A9 | 并发隔离 | `python3 bin/sw concurrency check --root .` | 退出码 0，两状态互不污染 | `evidence/build/concurrency.json` |
| A10 | 继承校验 | `python3 bin/sw inherit verify --dest .` | 退出码 0，清单哈希一致 | `evidence/build/inherit-verify.json` |
| A11 | 反形式化审计 | `python3 bin/sw substance audit --root . --state .starwork` | 无占位符/空文件/无断言测试/特性缺口；构建期仅允许人类闸门阶段（`requirements_confirm`/`completion`/`archive`）pending | `evidence/build/substance.json` |
| A12 | 特性矩阵 | `python3 bin/sw feature check --state .starwork --file feature-matrix.json` | 退出码 0，无缺口 | `evidence/build/feature-check.json` |
| A13 | 独立评审 | 独立上下文评审工作区 | 无未关闭高严重度问题 | `evidence/build/external-review.json` |
| A14 | 交接 | 阅读 `docs/handoff.md` 与 `evidence/build/handoff.md` | 已执行/未执行/残余风险清晰 | `evidence/build/handoff.md` |

## B. 后续 UI Kit 输出验收

后续执行工作区时，除 A2/A3 的领域检查外，还需对输出目录运行：

```bash
python3 scripts/run_checks.py --output <ui-kit-output> --json
```

输出模式会校验：

- `tokens/design-tokens.json`、三主题文件、`tokens/motion-tokens.json`；
- 40 个目录组件（22 基础 + 18 复合）的规格与 `src/components/uk-*.ts`；
- 四个页面模板的规格章节与 `examples/<id>/`；
- UX 文档、线框、任务流、文案、可用性计划与可追溯性；
- 动效文档、`src/motion/` 的 reduced-motion 与清理、组件/页面规格的 motion 章节；
- 组件中不出现硬编码色值或主题分支。

此外必须执行真实组件测试、构建、浏览器/视觉/无障碍检查与独立评审，不能只用静态脚本替代。

## C. 未执行项与残余风险

- 尚未执行后续 UI Kit 的实际实现、组件构建、浏览器截图与真实用户可用性测试；这些属于后续执行阶段。
- 尚未对 StarWork 核心的全部升级/备份/人类签名场景做跨平台验收；本工作区只验证构建所需路径。
- 人类签名需求基线：构建阶段已生成确认请求，但未代替用户签名；正式基线以用户外部签名回执为准。因此 `requirements_confirm`、`completion`、`archive` 三个阶段保持 pending，`completion check` 退出码 3、`substance audit` 仅余这 3 项缺口。
- 实际 harness 用量：`.starwork/` 无真实 usage 记录，未导入自报数字；完成闸门按 fail-closed 停下等待用户确认。
- 最终回归事实：内置测试 97/97、特性矩阵 20/20、追踪矩阵 44/44、可移植性与领域检查通过；DEF1–DEF8 已关闭并附证据；独立评审第四轮最终复核通过（0.91，无高/中严重度问题），见 `evidence/build/external-review.json` 与 `external-review-round1..4.md`。低级别残余（traceability 少数映射偏宽、RCA9–12 行号已修正、证据字段表述）见第四轮报告，不影响交付。
