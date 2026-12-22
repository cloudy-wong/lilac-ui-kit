# 质量、验证与确认

- **契约先于生成**：先明确目标、输入、产出、验收项、写域与风险；没有验收就不生成。
- **独立验证先于交付**：验证由外部独立上下文执行（子代理/新会话/外部评审），编辑者不自评，也不以口头声明代替证据。
- **候选与证伪**：复杂任务保留至少两条真实不同的候选（不同方案/取舍，而非改名）；按验收项/Pareto 择优；由独立视角证伪，能识别注入缺陷并给出理由。
- **局部反馈与最小修补**：失败转成短反馈；只修改失败指向的最小位置；重跑受影响的检查，不盲目全量重跑；记录修改前/后与检查范围。
- **调优飞轮（ADLC）**：评估—优化、maker–checker、ProTeGi/GEPA 式局部反馈；每轮记录分数、缺陷、理由与判据；所有项目和产物强制 ADLC 记录。
- **质量硬底线**：不得以任何理由放宽生成质量；不得削弱验收/跳过测试/文档/安全；质量与节省 token 同等重要，冲突时停下用决策卡确认。
- **反偷懒/反形式化/反流程化**：`substance audit` 检测占位符、空模板、空文件、假测试、空转流程、无证据声明；独立对抗审查与抽样复核；A1 实测。
- **根因/举一反三**：所有缺陷与关键决策记录根因、相似案例、泛化规则、后续行动；`rca check` 检查。
- **D1**：外部校验器（`seal`、`tools/external_verify.py`）与 DSH 只读适配层（`adapters/dsh/readonly.py`）验证核心/锚点信任根；OS/harness 只读是部署前提。
- **脚本接口**：确定性脚本有 `--help`、确定退出码与简短错误；工具职责单一、不重叠。
- **最少轨迹**：记录路由（route）、加载（load）、命令（command）、验收（acceptance）、失败（failure）、修补（repair）。

## 验证命令

```bash
python3 bin/sw --help
python3 bin/sw selfcheck
python3 bin/sw tests
python3 bin/sw preflight --target <output>
python3 bin/sw substance audit --root . --state .starwork
python3 bin/sw quality check --state .starwork --root .
python3 bin/sw completion check --state .starwork --root .
python3 bin/sw portability check --root . --state .starwork
python3 bin/sw concurrency check --root .
```

## 证据

保存命令、退出码、输出摘要、文件清单/哈希、失败与修补记录、独立评审结论。任何“通过”都必须指向可复核证据；未执行项单列，不得写成已通过。最终验收在未修改的 A1 产物副本上重跑 A0–A12；写入型测试使用独立临时副本；Windows 只同步代码/文档，不做原生验收。
