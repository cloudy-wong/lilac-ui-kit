# 需求基线确认回执记录

- 需求基线文件：`D:\Test-work\ui-kit-devkit\requirements.md`（v1.0.0 源文档）
- 状态文件：`D:\Test-work\ui-kit-devkit\.starwork\requirements.json`、`.starwork\requirements-confirm-request.json`
- 请求文件：`D:\Test-work\ui-kit-devkit\.starwork\requirements-confirm-request.json`
- 签名回执：`D:\Test-work\ui-kit-receipt.json`（由用户在受控终端用外部私钥生成；私钥未进入工作区）

## 回执载荷（payload_fields）

| 字段 | 值 |
|---|---|
| action | `requirements-confirm` |
| requirements_sha256 | `f44254d3cbca9aa55a545672f7aa02a529471a0064c1610218871b9ed5db405c` |
| scope | `requirements` |
| detail | 确认需求基线（raw/baseline/completion 摘要） |
| requested_at | `2026-12-22T06:35:00+00:00` |
| decision | `approved` |
| approver | `Cloudy` |
| decided_at | `2026-12-22T06:38:53+00:00` |
| signature | SHA256-RSA 签名（base64，已随回执校验，不在本记录展开） |

## 验证命令与结果

```
python3 bin/sw requirements confirm --state D:/Test-work/ui-kit-devkit/.starwork --by Cloudy --receipt D:/Test-work/ui-kit-receipt.json
```

```json
{
  "ok": true,
  "confirmed": true,
  "confirmed_by": "Cloudy",
  "requirements_sha256": "f44254d3cbca9aa55a545672f7aa02a529471a0064c1610218871b9ed5db405c"
}
```

- 首次验签时暴露 Windows 兼容缺口：`bin/governance.py` 的 `_fixed_openssl()` 只检查 POSIX 路径，导致 `缺少 openssl，无法验证签名（fail-closed）`。补齐与 `tools/human_sign_receipt.py` 相同的 Windows 固定绝对候选路径（不走 PATH）后，回执校验通过（`approver=Cloudy` 与 `--by Cloudy` 一致）。详见 `workspace-repair.md`。
- 结论：需求基线已按 StarWork 规则由人类外部签名回执确认；确认哈希绑定到 `.starwork/requirements.json` 中的 `raw/baseline/completion` 摘要。

## 确认后文档修订（不改变已签署范围）

`requirements.md` 在签署后追加的说明性修订，仅用于与最终实现保持一致，均不扩大范围：

1. 顶部标注确认状态与回执摘要。
2. `localStorage` 键名与实现统一为 `uik:theme` / `uik:mode`（原文写为 `uik-theme` / `uik-mode`）。
3. L4 复合组件由"约 16 个"更新为实际交付 21 个（新增 RingStat、Theme Dock、Frame 等，清单见 `COMPONENTS.md`）。
4. 语义令牌数量为 38 个（含 `--uik-border-control`），状态色浅色值按 WCAG AA 调整为 700 阶深色值。
