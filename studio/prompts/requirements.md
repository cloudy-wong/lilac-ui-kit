# 用户需求入口、需求补全与追踪

## 用户需求就是入口

- 用户只需给出需求（自然语言/文件/Issue/PRD）；不需要先读文档或执行命令。
- agent 第一步：`entry start` 或 `requirements intake` 接收并解析需求；`ENTRY.md`/`AGENTS.md`/`starwork.json` 只是内部引导。
- 需求是唯一事实源；需求基线、任务、产物、验收都从它派生并可追溯。

## 流程

```bash
python3 bin/sw entry start --state .starwork --text "<用户需求>"
# 或
python3 bin/sw requirements intake --state .starwork --input-file request.md
python3 bin/sw requirements complete --state .starwork
python3 bin/sw requirements confirm --state .starwork --by user   # 返回 3，生成 payload_fields/请求文件
# 人类外部签名后：python3 bin/sw requirements confirm --state .starwork --by user --receipt <外部回执.json>
python3 bin/sw traceability init --state .starwork
python3 bin/sw traceability link --state .starwork --req R1 --task T1 --artifact <相对路径> --evidence <相对路径>
python3 bin/sw process init --state .starwork
python3 bin/sw process mark --state .starwork --stage entry --evidence <相对路径>
python3 bin/sw traceability check --state .starwork
python3 bin/sw process check --state .starwork
```

## 需求补全

需求基线确认必须由人类外部私钥签名回执校验（绑定 requirements_sha256 与 approver/decided_at）；缺回执返回 3，agent 不得以 `--by user` 自确认。`requirements complete` 按完整软件项目开发层次补全：产品/范围/目标用户/成功标准、功能/用户故事/流程、非功能（性能/可靠性/安全/易用/可维护/可移植）、架构/模块/边界/技术选型、数据/存储/迁移、接口/API/集成、安全/权限/凭据/审计、测试/验收/独立验证、部署/环境/发布/回滚、运维/监控/日志/告警/成本、文档、维护/演进/兼容、合规/许可证/隐私。输出缺口清单与建议；由用户确认需求基线，不替用户臆造范围。

## 不遗漏

- `traceability check`：每条需求必须有任务、产物、证据；缺任一项失败。
- `process check`：入口、需求 intake、需求补全、需求确认、预检、计划、设计、构建、验证、独立评审、ADLC、追踪、完成闸门、归档；缺任一阶段或证据失败，且每个阶段必须提供不同的真实证据文件（禁止全流程复用同一文件）。
- `completion check` 汇总需求确认、追踪、流程、特性矩阵、ADLC、反形式化、关键决策、根因、实际用量与质量底线；任一不通过则完成闸门拒绝；缺少真实实际用量返回 3 停下确认。
