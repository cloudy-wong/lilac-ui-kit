# StarWork 工作区修复记录

日期：2026-12-22 · 范围：`D:\Test-work\starwork-output`（StarWork v0.12.0 工作区副本）· 目标：开工前让 `selfcheck` 恢复通过（用户确认"先修复再开工"），不绕过任何闸门。

## 1. 初始体检

`python3 bin/sw selfcheck`（修复前）：

- 总项 83，失败 2 项：
  - `approval.anchor`：`config/approval-anchor.pem` 实际 SHA256 `48564fef…` 与 `bin/sw` 固化值 `c6b39ffa0ed72a99c72fdf97ba1f4541a6d0e211459f43eec8437c3bb871bc52` 不一致（fail-closed）。
  - `rmp.module_manifest_hashes`：`modules/rmp-system` 清单内多个文件哈希不匹配。
- 额外发现：`python3 bin/sw tests` 在 Windows 原生环境失败（内置测试依赖 POSIX 专用 `pty/termios`，`ModuleNotFoundError: No module named 'termios'`）。属 `WINDOWS.md` 已声明的平台限制，未伪装修复。

## 2. 根因

`selfcheck` 以**原始字节**计算 SHA256。上述文件在 Windows 同步/解压时被写入了 CRLF 换行：

- 对 `config/approval-anchor.pem` 做 CRLF→LF 后，SHA256 恰好等于固化值 `c6b39ffa…`（与 `.inherit/manifest.json` 记录一致），内容（公钥）未变。
- `modules/rmp-system` 清单 23 个文件中 22 个存在同样情况：LF 规范化后哈希与 `manifest.json` 全部一致。结论：纯换行符同步差异，非锚点替换或内容篡改。

## 3. 处理

| 文件 | 处理 | 验证 |
|---|---|---|
| `config/approval-anchor.pem` | 仅将 CRLF 写回 LF（字节级规范化，无内容改动） | SHA256 = `c6b39ffa0ed72a99c72fdf97ba1f4541a6d0e211459f43eec8437c3bb871bc52`，`approval-anchor show` 返回 ok |
| `modules/rmp-system/**`（22 个文件） | 仅将 CRLF 写回 LF | 与 `modules/rmp-system/manifest.json` 哈希逐一一致 |
| `bin/sw` | 修复 Windows 兼容缺陷：`_fixed_openssl()` 在 `os.name == "nt"` 时按固定绝对候选路径查找 `openssl.exe`（Git for Windows / OpenSSL-Win64 / OpenSSL / chocolatey / msys64 / cygwin64 / System32），仍**不经 PATH**、找不到即 fail-closed | `selfcheck` 通过；验签仍要求真实私钥签名回执 |
| `bin/governance.py` | 同上：`_fixed_openssl()` 补齐相同 Windows 固定候选路径（`requirements confirm` 回执验签使用） | 需求基线回执验签通过（见 `requirements-confirmation.md`） |

未改动：`bin/sw` 中的 `APPROVAL_ANCHOR_PIN`、`config/approval-anchor.pem` 内容、`bin/sw` 任何闸门/校验逻辑、`modules/rmp-system` 任何文件内容。

## 4. 修复后验证

- `python3 bin/sw selfcheck` → `ok=True`，83 项全部通过（修复记录见 `evidence/check-report.txt` 的对应项）。
- `python3 bin/sw approval-anchor show` → ok，`anchor_sha256 = c6b39ffa…`。
- `python3 bin/sw requirements confirm --state D:/Test-work/ui-kit-devkit/.starwork --by Cloudy --receipt D:/Test-work/ui-kit-receipt.json` → `ok=true, confirmed=true, confirmed_by=Cloudy`。

## 5. 须披露的偏差与残余风险

1. `bin/sw` 与 `bin/governance.py` 因 Windows 兼容修复，哈希已不同于 `.inherit/manifest.json` 的记录（`bin/sw`: `db8a988d…` → `b2aac23e…`；`bin/governance.py`: `06e77442…` → `27c4025a…`）。这是本次修复引入的已知偏差；修复仅涉及固定路径查找，不改变闸门语义与 fail-closed 行为。继承清单未重新签名。
2. `bin/sw tests` 在 Windows 原生仍不可运行（缺 `termios`），Windows 原生验收仍未完成；需要时可到 Linux 环境补跑。
3. 本次修复未建立 `protect baseline`；核心文件当前依赖外部 pin / 只读挂载等部署手段保护（与工作区既有声明一致）。
