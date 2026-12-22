# RMP 核心流程与工具链模块

本模块是 StarWork 对 RMP（Recursive-Evolver）的**选择性组合继承**：把 RMP 的核心流程工具链与运行骨架拆成组件带入 StarWork，而不是整包复制某次 run 的全部记录。

## 包含（核心流程）

- `bin/`：判据（spec/check/invariant）、P0（init/p0_ack）、单槽位迭代（apply/index）、记录与评分（rec/score/history）、成本守卫（cost）、归档（archive）、会话（session）、运行重置（reset）、schema/config 与启动器。
- `run/schema.json`、`run/runcard.md`、`run/config.json`、`run/invariants.json`：RMP 运行骨架模板。

## 不包含（按理由排除）

- 某次 run 的 `records.jsonl`、`ledger.jsonl`、`history/`、`session.json`、`criteria.json`、`criteria.lock.json`、`output-spec.json`、`prompt.json`、备份与样本。
- 辅助/开发工具：`diff.py`、`render.py`、`doctor.py`、`harness.py`、`selftest.py`、`py.cmd`。

排除理由：运行记录/历史/会话属于特定 run 的私有状态，不应整包复制进产物；辅助/开发工具不属于核心流程，可按需另行选择性继承。

## 使用

在需要 RMP 流程的产物中，用 `inherit plan` + `inherit compose` 选择本模块或其中的组件；复制后自包含，不引用源路径。模块内 `bin/` 的脚本以自身目录为根，运行前按 RMP 流程初始化 `run/`（`reset.py --scope all` 可生成模板）。

## 溯源

- 来源：RMP-Recursive-Evolver 工作区核心工具链。
- 继承方式：选择性组合继承（include/exclude/adjust）。
- 组件清单与哈希：见 `manifest.json`。
