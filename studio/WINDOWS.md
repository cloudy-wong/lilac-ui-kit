# Windows 使用说明

本工作区可在 Windows 上运行，核心脚本仅依赖 Python 3 标准库。构建时在当前 Windows 环境执行了 `selfcheck`、`tests`、领域检查与可移植性检查，证据见 `evidence/build/`。

## 命令

```bat
python bin\sw selfcheck
python bin\sw tests
python scripts\run_checks.py --json
python scripts\run_checks.py --output <ui-kit-output> --json
```

如果 `python` 不可用，使用 `py -3` 替代。

## 兼容性说明

- `bin/sw` 在 Windows 没有 `pty/termios` 时自动回退到普通子进程；门禁仍由外部签名回执与状态校验保证，不依赖伪终端。
- 人类签名命令需要系统安装 OpenSSL；`tools/human_sign_receipt.py` 会在常见安装路径查找，也可通过环境配置指定。
- 路径分隔符由 Python `pathlib` 处理；文档与代码不写死绝对路径。
- 本工作区的 `starwork.json` 仍保留 `windows: sync-code-docs-no-native-acceptance` 策略字段以兼容核心自检；实际 Windows 运行结果以 `evidence/build/` 为准，跨平台发布仍需在目标操作系统重新验收。
- 不依赖符号链接；复制工作区时请保留隐藏目录（`.inherit`、`.starwork`）以维持继承与状态记录。

## 常见问题

**`ModuleNotFoundError: No module named 'termios'`**  
已在本工作区修复：`_run_cli_tty` 在无 `pty` 环境回退普通子进程。若从旧副本运行，请确认使用本工作区的 `bin/sw`。

**脚本输出中文乱码**  
在终端执行 `chcp 65001` 切换 UTF-8；脚本本身以 UTF-8 读写文件。

**`requirements confirm` 返回 3**  
这是人类确认闸门：需要人类在外部用私钥签名回执，再由 agent 以 `--receipt` 提交。agent 不得自行批准。
