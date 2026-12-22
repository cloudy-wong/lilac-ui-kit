# DSH 只读适配层（D1）

本目录提供 DSH 侧的最小只读适配：

- `readonly.py --check --pin <外部 pin>`：校验核心文件哈希；
- `readonly.py --apply`：把核心文件设为只读；`--restore` 恢复可写；
- 真正的信任根是工作区外的 pin 与 `tools/external_verify.py`，以及 OS/harness 只读挂载、异 UID 或 ACL。同一 UID 仍可 chmod 回来，因此部署时必须配置只读挂载或受控账户。

## 建议部署

1. 人类在受控终端运行 `python3 bin/sw seal create --root <工作区> --out <工作区外 pin.json>`。
2. 人类把 pin 放在 agent 不可写的位置；把核心目录只读挂载或设为只读。
3. agent 每次启动前运行 `python3 tools/external_verify.py --root <工作区> --pin <pin.json>`；不一致即拒绝运行。
4. DSH 侧可用 `readonly.py --check --pin <pin.json>`；只读切换只是辅助，不能替代 OS 只读。
