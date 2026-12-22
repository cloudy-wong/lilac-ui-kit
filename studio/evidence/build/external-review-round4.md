# 独立评审第四轮（最终复核）

- 评审方式：独立上下文只读评审（评审员未使用本会话历史，未修改源码；仅运行只读命令，按命令设计更新了 `.starwork/substance-audit.json`、`.starwork/completion.json`，抽样报告输出到临时目录）。未访问禁区目录。
- 评审范围：`docs/handoff.md`、`DELIVERY.md`、`ACCEPTANCE.md`、`FEATURE_MATRIX.md`、`evidence/build/*`、`.starwork/*`、`bin/sw`、`bin/governance.py`、`templates/motion-tokens.json`、`tests/test_domain.py`、`scripts/*`。
- 评分：**0.91 / 1**。
- 结论：**pass（通过）**，无高/中严重度问题；剩余 7 项低级别文档精度/证据收尾项与 9 项提示。

## 一、只读验证结果

| 命令 | 预期 | 实测 |
|---|---|---|
| `python3 bin/sw selfcheck` | rc=0 | rc=0，`ok=true`，83/83 通过 |
| `python3 scripts/run_checks.py --json` | rc=0、ok=true | rc=0，`ok=true`；contract 15、tokens 4、ux 3、motion 7 子项通过；`unit_tests: run=12 failures=0 errors=0` |
| `python3 bin/sw inherit verify --dest .` | rc=0 | rc=0，`ok=true`，files=58，issues=[]，self_contained=true |
| `python3 bin/sw feature check --state .starwork --file feature-matrix.json --root .` | rc=0 | rc=0，`ok=true`，20/20，gaps=[] |
| `python3 bin/sw traceability check --state .starwork --root .` | rc=0 | rc=0，`ok=true`，44/44，gaps=[] |
| `python3 bin/sw rca check --state .starwork` | rc=0 | rc=0，`ok=true`，gaps=[]（12 条 RCA） |
| `python3 bin/sw adlc check --state .starwork` | rc=0 | rc=0，`ok=true`（评测时 rounds=3） |
| `python3 bin/sw substance audit --root . --state .starwork` | rc=1，仅 3 项人类闸门 | 符合预期：仅 `process-gap:requirements_confirm/completion/archive`，count=3 |
| `python3 bin/sw completion check --state .starwork --root .` | rc=3 | rc=3；`requirements_confirmed.ok=false`、`usage_actual.actual_rows=0`、`defects.open=[]`、`rca.ok=true`、`quality_floor.ok=true` |
| `python3 tools/sampling_review.py --root . --sample 5 --seed 20261222` | ok | `ok=true`；抽到 F03/F07/F16/F17/F19，test 均存在、evidence 可解析，issues=[] |

证据文件完整性核对：

- `evidence/build/tests.json`：`ok=true`、`passed=97`、`total=97`，97 条全部 `ok=true`、无重名，含 `ui_kit.domain_checks/contract/tokens/ux/motion/unit_tests`、`governance.portability`、`acceptance.external_review`；修改时间晚于最后一次代码改动。未重跑 `tests`/`portability check`，按结果文件内容自洽性核对。
- `evidence/build/portability.json`：`ok=true, issues=[], count=0`，与 `.starwork/portability.json` 一致。
- `evidence/build/feature-check.json`、`substance.json`、`completion-report.json`：与实跑一致。
- `.inherit/manifest.json`：source 已脱敏，无绝对路径；5 条 adjustment 记录（`bin/sw` 四次、`bin/governance.py` 一次），备份与哈希一致。

## 二、第三轮条件逐条核对

| 条件 | 结论 | 依据 |
|---|---|---|
| 1. 生成最终回归证据 | 已落实 | `tests.json` 97/97、`portability.json ok`、`feature-check.json 20/20`、`substance.json` 仅 3 项人类闸门 |
| 2. DEF1–DEF8 全部 closed 且证据行真实 | 已落实 | `.starwork/defects.json` 8 条均 `closed`；证据行逐一核实：`templates/motion-tokens.json:98`、`tests/test_domain.py:162`、`bin/sw:2555`、`bin/sw:2052`、`bin/sw:2841`、`bin/sw:3186`、`bin/sw:3417`、`bin/governance.py:732`；`completion` 的 `defects.open=[]` |
| 3a. process 语义：requirements_confirm 保持 pending，archive 不早于 completion | 已落实 | `requirements_confirm=pending`、`completion=pending`、`archive=pending`；`requirements.json` `confirmed=false` |
| 3b. state.json 同步 | 已落实 | `phase=verify, revision=4`，与 `events.jsonl`、process 进度一致 |
| 3c. traceability 语义映射 | 已落实（少数偏宽） | 44 条按需求语义重映射（非机械循环），R17/R19/R21/R28/R31/R33/R34 映射偏宽（见 L4） |
| 3d. RCA 证据定位 | 已落实（RCA9–12 略粗） | RCA1–RCA8 指向具体修复行；RCA9–12 指向 `D1–D4.json:1`（见 L5） |
| 3e. handoff 补列实际用量缺失残余 | 已落实 | `docs/handoff.md`、`evidence/build/handoff.md`、`ACCEPTANCE.md` 均已列明 |

## 三、发现的问题

高：无。中：无。

低：

- **L1** `evidence/build/selfcheck.json` 早于终稿文档（记录 `delivery.chars` 小于当前 `DELIVERY.md`）。修复：文档定稿后重跑 `python3 bin/sw selfcheck > evidence/build/selfcheck.json`。
- **L2** 继承调整次数表述与清单不符：`DELIVERY.md` 与 `evidence/build/build-log.md` 写“`bin/sw` 三次”，清单实为四次。修复：改为四次并补记第四次。
- **L3** 第四轮产物待收尾：需写入 `external-review-round4.md`、`external-review.md`、覆盖 `external-review.json`（round=4、pass、0.91），并追加 flywheel 第 4 轮。修复：本轮结论落盘后处理。
- **L4** traceability 少数映射偏宽：R17、R19、R21、R28、R31、R33、R34。修复建议：后续按 T-F11/F17/F18/F15/F14 等进一步细化。
- **L5** RCA9–RCA12 证据指向 `D1–D4.json:1`（`{`），实际答案在第 9 行。修复建议：改为 `D1.json:9` 等。
- **L6** `process.json` 中 `requirements_completion` 证据 `domain-checks.json` 不含 13 类覆盖结论；pending 阶段仍带 `at` 与 evidence，易误读为已执行。
- **L7** `DELIVERY.md` 称证据记录“命令、退出码与时间”，多数证据 JSON 仅含 `ok`/摘要字段。建议弱化表述或增补 `at`。
- **L8（提示）** 可移植性扫描正则只匹配双反斜杠；核心中 OpenSSL 探测路径为继承兼容代码，不是构建机路径。
- **L9（提示）** `selfcheck` 83 项中 9 个 id 重复（字段存在/值各一次），系继承核心既有行为，不影响判定。

## 四、结论与评分

- 评分：**0.91 / 1**；结论：**pass（通过）**。
- 第三轮三条条件均已实质落实：最终回归证据齐全且与实跑一致；DEF1–DEF8 全部关闭且证据行对应真实修复位置；process/state/traceability/RCA/handoff 语义已修正；程序化核验结果与文档声明一致，无高/中严重度问题。
- 落盘前收尾项：写入第四轮评审产物并追加 flywheel 第 4 轮；文档定稿后重跑 `selfcheck` 刷新 `evidence/build/selfcheck.json`；修正继承调整次数表述。

## 五、仍保留的人类闸门残余（不得伪造）

1. **需求基线人类签名回执缺失**：`requirements_confirm` 保持 `pending`；`requirements.json` `confirmed=false, baseline=[]`；需用户用私钥经 `tools/human_sign_receipt.py` 生成回执，再由 `requirements confirm --receipt` 提交。
2. **真实 harness 用量缺失**：无实际 usage 行，`completion check` 按 fail-closed 返回 3，等待用户导入真实用量或确认。
3. **completion / archive 阶段保持 pending**：依赖上述两项，`substance audit` 恒列这 3 项缺口，属于治理设计。
4. **范围外未执行项**：UI Kit 本体、真实浏览器/视觉/无障碍/可用性测试、StarWork 全治理场景跨平台验收均未执行，已在 `docs/handoff.md` 与 `ACCEPTANCE.md` 如实列明。
