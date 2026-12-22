# 预检与确认闸门

## 轻量预检（开工前）

检查并记录：

- 目标输出目录是否存在、是否可写、父目录是否可用；
- 需求是否不可行（自相矛盾、缺少必要输入）；
- 权限是否足够；是否存在跨项目访问风险；
- 是否有明显安全风险（危险操作、凭据导出、越权读取）；
- 是否将覆盖已有文件或发布、花费、改动核心规则；
- 是否有关键信息需要决策卡确认。

工具：

```bash
python3 bin/sw preflight --target <output> --request "<摘要>" --state .starwork [--release] [--overwrite] [--spend] [--credentials] [--core-rule]
python3 bin/sw decision request --state .starwork --id D1 --question "<关键问题>" --options "A|B" --impact "<影响>" --critical
```

退出码：0=可以继续；3=需要人工确认/关键决策；1=存在硬性问题。

## 确认闸门

以下动作必须触发闸门并停下等人类确认（不得自行批准）：

- 发布/对外交付；
- 覆盖重要文件或已有工作区；
- 花费（下载、付费调用、超出预算）；
- 凭据的访问、写入或变更；
- 核心规则/契约变更；
- 能力降级。

```bash
python3 bin/sw gate check --state .starwork --action <release|overwrite|spend|credentials|core-rule|capability-fallback> --detail "<说明>"
python3 bin/sw gate approve --state .starwork --id <id> --receipt <人类外部签名回执.json>
```

回执仅验证固定公钥（`config/approval-anchor.pem`，其 SHA256 固定在核心）；agent 没有人类私钥，不能自行生成回执。不得用环境变量、本地信任文件、终端/PTY、或直接向 `gates.jsonl` 追加 approved 事件来绕过；被拒绝或未决时不得继续相关动作。D1 外部校验器与 DSH 只读适配层见 `seal`、`tools/external_verify.py`、`adapters/dsh/readonly.py`；OS/harness 只读是部署前提。把闸门请求、外部签名回执与决定写入轨迹与记录；即使有回执，人类保留决策仍由人类作出。
