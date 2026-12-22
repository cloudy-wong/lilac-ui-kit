# run/ · 运行态工作区

这里只放**一次会话的运行态**。产出不在这里——产出一律去 `output/<slug>/`。

## 允许放的文件（白名单）

| 文件 | 谁写 | 说明 |
|---|---|---|
| `prompt.json` | 人 / agent | 当前提示词 $P_n$，唯一可整篇生成的一步 |
| `schema.json` | 人 | 槽位表 |
| `runcard.md` | 仓库自带 | 每轮进上下文的运行卡 |
| `config.json` | `config.py` | 迭代参数（B / r / q / ε / μ） |
| `invariants.json` | `invariant.py` | 不变式清单 |
| `output-spec.json` | 人（第 0 步） | 交付物契约 |
| `criteria.json` | `spec.py derive` | 判据，冻结后不可改 |
| `criteria.lock.json` | `spec.py freeze` | 判据哈希锁 |
| `index.json` | `index.py` | 索引，`apply.py` 后需重建 |
| `session.json` | `session.py` | 会话身份 slug 与 K（不入库） |
| `records.jsonl` | `rec.py append` | 评审记录，只追加（不入库） |
| `ledger.jsonl` | `apply.py` / `score.py` / `p0_ack.py` | 事件流，只追加（不入库） |
| `p0.pending` | `init.py`（删于 `p0_ack.py`） | P0 待用户确认标记；存在时 `apply.py` / `score.py --write` 拒绝迭代 |
| `cost.json` | `cost.py check` | 成本快照：代理指标 / 阈值 / status |
| `cost.pause` | `cost.py check` / `apply.py`（删于 `cost.py ack`） | 消耗超限暂停标记；`apply.py` 写盘前自动检查超限时也会落它；存在时 `apply.py` / `score.py --write` / `archive.py` 退出码 4 |
| `cost-limits.json` | 人 / `cost.py` | 可选阈值覆盖；缺省用 `cost.py` 内置默认 |
| `history/` | `apply.py` | 逐轮快照 `r000.json…` |

`run_layout` 检查就是比对这份清单：多出任何文件，`doctor.py` 会报。

## 不属于这里的

渲染稿（`prompt.md`）、笔记、样例数据、验证脚本的输出、临时实验文件——**全部去 `output/<slug>/`**，需要跟着项目走就用 `archive.py --include`。

这条不是洁癖：`run/` 一旦混入不认识的产物，索引重建、归档、复位都会漏掉它们，最后 `output/` 与 `run/` 各留半份，谁也说不清哪个是准的。

## 会话结束

```bash
./bin/py bin/archive.py --slug <slug>     # 产出归位到 output/
./bin/py bin/reset.py --scope all         # run/ 回出厂模板，等下一个需求
```

`archive.py` 不会删 `run/`；`reset.py --scope all` 只清运行态与第 0 步产物，不碰 `output/`。
