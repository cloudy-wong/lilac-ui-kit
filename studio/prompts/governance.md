# 治理：特性矩阵、决策卡、根因、ADLC 与完成闸门

## 特性矩阵

```bash
python3 bin/sw feature init --state .starwork
python3 bin/sw feature add --state .starwork --id F1 --name "<特性>" \
  --implementation "<代码/命令>" --test "<测试>" --evidence "<证据>" --main-flow "<主流程接入>"
python3 bin/sw feature check --state .starwork --file feature-matrix.json
```

每条特性必须有 implementation、test、evidence、main_flow；只有文档、提示词或评审声明不算通过。特性矩阵覆盖前一会话全部声明机制、21 条原始需求、补充需求、D1–D14、新增 13 条、入口/质量 token/落地深度。

## 关键决策卡

```bash
python3 bin/sw decision request --state .starwork --id D1 --question "<关键问题>" \
  --options "A|B" --impact "<影响输出产物>" --critical
python3 bin/sw decision answer --state .starwork --id D1 --answer "A" --by user
python3 bin/sw decision check --state .starwork
```

关键因素（范围、架构、数据、安全、成本、不可逆动作）用决策卡阻塞确认；非关键不打扰。`--critical` 返回 3，agent 必须停下报告，不得自行答复。

## 根因与举一反三

```bash
python3 bin/sw rca record --state .starwork --id RCA1 --target D1 --target-type defect \
  --root-cause "<根因>" --similar "<相似案例>" --generalization "<泛化规则>" \
  --actions "<后续行动>" --evidence "<证据>"
python3 bin/sw rca check --state .starwork
```

所有缺陷与关键决策强制记录根因、相似案例、泛化规则、后续行动；可使用 5 Whys、鱼骨图、故障树、对照实验；区分症状与根因；不得用“流程已走”代替根因证据。

## ADLC 调优循环

```bash
python3 bin/sw flywheel record --state .starwork --round 1 --score 0.8 --defects D1 --summary "第一轮"
python3 bin/sw flywheel show --state .starwork
python3 bin/sw adlc check --state .starwork
```

所有项目和产物必须有 ADLC 记录；简单任务用轻量版，复杂任务用完整版；记录评分、缺陷、理由、delta 与是否改进；完成闸门检查。

## 反形式化与完成闸门

```bash
python3 bin/sw substance audit --root . --state .starwork
python3 bin/sw quality check --state .starwork --root .
python3 bin/sw completion check --state .starwork --root .
```

`substance audit` 检测占位符、空模板、空文件、假测试、空转流程、无证据声明、特性矩阵缺口、需求/流程缺口、缺失 ADLC 记录、质量豁免文件；`quality check` 检查质量硬底线；`completion check` 汇总所有检查，任一不通过则完成闸门拒绝。
