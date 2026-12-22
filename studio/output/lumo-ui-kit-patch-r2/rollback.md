# 回滚说明（rollback.md）

补丁包 `lumo-ui-kit-patch-r2` 的每一次应用都会在写入前备份受影响目标，并在 `backup.json` 中记录：

- `backed_up`：被修改的 38 个既有文件（原始内容存放在 `<backup_dir>/files/<相对路径>`，附基线 sha256）；
- `added`：2 个新增文件（`output/lumo-ui-kit/examples/shared/notifications.ts`、`output/lumo-ui-kit/tests/verify-r2.mjs`），回滚时删除；
- 备份目录：`<root>/.patch-backups/lumo-ui-kit-patch-r2/<UTC 时间戳>/`。

## 自动回滚（应用失败时）

`apply.py` 在写入过程中任一步骤失败（IO 异常或写入后哈希校验不一致）会立即调用同一套恢复流程：把 `backed_up` 文件从备份复制回原位置、删除 `added` 文件，并在 `evidence/apply-report.json` 中记录 `rolled_back: true`。此时退出码为 1。

## 手动回滚

在工作区根目录执行：

```bash
# 回滚最近一次应用（按备份目录名排序取最新）
python output/lumo-ui-kit-patch-r2/apply.py --root . --rollback latest

# 或指定备份目录
python output/lumo-ui-kit-patch-r2/apply.py --root . --rollback .patch-backups/lumo-ui-kit-patch-r2/<时间戳>
```

回滚动作：

1. 把备份中的 38 个既有文件逐一复制回 `output/lumo-ui-kit/...`、`templates/`、`prompts/`、`scripts/` 对应位置；
2. 删除 2 个新增文件；
3. 结果写入 `evidence/rollback-report.json`（含 `restored` 与 `removed_added` 列表）。

## 回滚后校验

```bash
python - <<'PY'
import hashlib, json
from pathlib import Path
manifest = json.loads(Path('output/lumo-ui-kit-patch-r2/manifest.json').read_text(encoding='utf-8'))
bad = []
for e in manifest['files']:
    if not e['baseline_sha256']:
        if Path(e['path']).exists(): bad.append(e['path'] + ' (应不存在)')
        continue
    h = hashlib.sha256(Path(e['path']).read_bytes()).hexdigest()
    if h != e['baseline_sha256']: bad.append(e['path'])
print('rollback baseline ok' if not bad else f'回滚不完整: {bad}')
PY
```

## 已知边界

- 回滚只覆盖 `manifest.json` 列出的 40 个文件；构建产物 `output/lumo-ui-kit/dist/` 与 `evidence/`（测试/截图）不参与回滚，回滚后重新 `npm run build` 即可回到基线产物。
- 若同一工作区连续应用多次（幂等 no-op 不会写备份），`--rollback latest` 指向最近一次真正写入的备份；要回到更早状态请直接指定备份目录并用上面的校验脚本确认 `baseline_sha256`。
- 回滚不会撤销 `.patch-backups/` 本身；确认无误后可手动清理该目录。
