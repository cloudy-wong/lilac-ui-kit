#!/usr/bin/env python3
"""lumo-ui-kit-patch-r2 apply.py —— 校验基线、备份、应用、失败自动回滚、dry-run（仅标准库）。

用法：
  python apply.py --dry-run                 # 只校验基线，不写盘
  python apply.py                           # 校验 → 备份 → 应用（失败自动回滚）
  python apply.py --rollback latest         # 回滚最近一次应用
  python apply.py --rollback <backup_dir>   # 回滚指定备份
  --root <工作区根目录>                      # 缺省按补丁包位置推断（<root>/output/<包名> → <root>）

退出码：0 成功；1 校验/应用失败（已回滚）；2 输入错误。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

PKG = Path(__file__).resolve().parent
MANIFEST_PATH = PKG / "manifest.json"
BACKUP_BASE = ".patch-backups"
PACKAGE_ID = "lumo-ui-kit-patch-r2"


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def emit(obj: dict, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def load_manifest() -> dict:
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def find_root(arg: str | None) -> Path | None:
    if arg:
        root = Path(arg).expanduser().resolve()
        return root if root.is_dir() else None
    candidate = PKG.parent.parent
    if (candidate / "output" / "lumo-ui-kit").is_dir():
        return candidate
    return None


def evaluate(root: Path, manifest: dict) -> dict:
    """校验每个目标的基线状态，返回计划（ops）与问题列表。"""
    ops = []
    issues = []
    for entry in manifest["files"]:
        rel = entry["path"]
        target = root / rel
        patchf = PKG / entry["patch"]
        if not patchf.is_file():
            issues.append(f"{rel}: 补丁包缺失文件 {entry['patch']}")
            continue
        patch_sha = sha256(patchf)
        base_sha = entry.get("baseline_sha256")
        if base_sha is None:
            if target.exists():
                if target.is_file() and sha256(target) == patch_sha:
                    ops.append({"path": rel, "kind": "noop", "target": str(target)})
                else:
                    issues.append(f"{rel}: 目标已存在且与补丁内容不同（预计为新增文件）")
            else:
                ops.append({"path": rel, "kind": "add", "target": str(target)})
            continue
        if not target.is_file():
            issues.append(f"{rel}: 目标文件缺失，无法校验基线")
            continue
        cur = sha256(target)
        if cur == patch_sha:
            ops.append({"path": rel, "kind": "noop", "target": str(target)})
        elif cur == base_sha:
            ops.append({"path": rel, "kind": "modify", "target": str(target)})
        else:
            issues.append(f"{rel}: 基线 sha256 不匹配（当前 {cur[:12]}… ≠ 基线 {base_sha[:12]}…）")
    return {"ops": ops, "issues": issues}


def restore(backup_dir: Path, root: Path) -> dict:
    meta_path = backup_dir / "backup.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    restored, removed = [], []
    for item in meta["backed_up"]:
        src = backup_dir / "files" / item["path"]
        dst = root / item["path"]
        if src.is_file():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
            restored.append(item["path"])
    for rel in meta.get("added", []):
        dst = root / rel
        if dst.is_file():
            dst.unlink()
            removed.append(rel)
    return {"restored": restored, "removed_added": removed}


def main() -> int:
    ap = argparse.ArgumentParser(description="lumo-ui-kit-patch-r2 应用器（校验基线、备份、应用、回滚）")
    ap.add_argument("--root", default=None, help="工作区根目录（含 output/lumo-ui-kit、templates、prompts、scripts）")
    ap.add_argument("--dry-run", action="store_true", help="只校验基线并报告计划，不写盘")
    ap.add_argument("--rollback", default=None, help="'latest' 或备份目录路径")
    args = ap.parse_args()

    root = find_root(args.root)
    if root is None:
        return emit({"ok": False, "error": "无法定位工作区根目录，请通过 --root 指定"}, 2)
    manifest = load_manifest()

    if args.rollback:
        base = root / BACKUP_BASE / PACKAGE_ID
        if args.rollback == "latest":
            cands = sorted([p for p in base.iterdir() if (p / "backup.json").is_file()], key=lambda p: p.name) if base.is_dir() else []
            if not cands:
                return emit({"ok": False, "error": "没有可回滚的备份"}, 1)
            backup_dir = cands[-1]
        else:
            backup_dir = Path(args.rollback).expanduser().resolve()
        if not (backup_dir / "backup.json").is_file():
            return emit({"ok": False, "error": f"备份目录无效：{backup_dir}"}, 2)
        try:
            res = restore(backup_dir, root)
        except Exception as exc:  # noqa: BLE001
            return emit({"ok": False, "error": f"回滚失败：{exc}"}, 1)
        report = {"ok": True, "action": "rollback", "at": now(), "root": str(root), "backup_dir": str(backup_dir), **res}
        out = PKG / "evidence" / "rollback-report.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return emit(report, 0)

    plan = evaluate(root, manifest)
    counts = {"modify": 0, "add": 0, "noop": 0}
    for op in plan["ops"]:
        counts[op["kind"]] = counts.get(op["kind"], 0) + 1
    if plan["issues"]:
        return emit({"ok": False, "action": "precheck", "at": now(), "root": str(root), "issues": plan["issues"], "counts": counts}, 1)
    if args.dry_run:
        return emit({"ok": True, "action": "dry-run", "at": now(), "root": str(root), "planned": counts, "changes": [op["path"] for op in plan["ops"] if op["kind"] != "noop"]}, 0)

    todo = [op for op in plan["ops"] if op["kind"] != "noop"]
    if not todo:
        return emit({"ok": True, "action": "apply", "at": now(), "root": str(root), "note": "目标文件已是补丁后状态，无需写入", "written": []}, 0)

    backup_dir = root / BACKUP_BASE / PACKAGE_ID / datetime.now().strftime("%Y%m%d-%H%M%S")
    (backup_dir / "files").mkdir(parents=True, exist_ok=True)
    meta = {"package": PACKAGE_ID, "version": manifest.get("version"), "created_at": now(), "root": str(root), "backed_up": [], "added": []}
    for op in todo:
        if op["kind"] == "modify":
            rel = op["path"]
            dst = backup_dir / "files" / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(root / rel, dst)
            meta["backed_up"].append({"path": rel, "sha256": sha256(root / rel)})
        elif op["kind"] == "add":
            meta["added"].append(op["path"])
    (backup_dir / "backup.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    written = []
    try:
        by_path = {e["path"]: e for e in manifest["files"]}
        for op in todo:
            entry = by_path[op["path"]]
            src = PKG / entry["patch"]
            dst = root / op["path"]
            dst.parent.mkdir(parents=True, exist_ok=True)
            tmp = dst.with_name(dst.name + ".patch-tmp")
            shutil.copyfile(src, tmp)
            os.replace(tmp, dst)
            if sha256(dst) != sha256(src):
                raise RuntimeError(f"写入校验失败：{op['path']}")
            written.append(op["path"])
    except Exception as exc:  # noqa: BLE001
        try:
            restored = restore(backup_dir, root)
            rolled = True
        except Exception as rexc:  # noqa: BLE001
            restored = {"error": str(rexc)}
            rolled = False
        report = {"ok": False, "action": "apply", "at": now(), "root": str(root), "error": str(exc), "rolled_back": rolled, "rollback": restored, "written": written}
        out = PKG / "evidence" / "apply-report.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return emit(report, 1)

    report = {"ok": True, "action": "apply", "at": now(), "root": str(root), "written": written, "counts": counts, "backup_dir": str(backup_dir), "rolled_back": False}
    out = PKG / "evidence" / "apply-report.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return emit(report, 0)


if __name__ == "__main__":
    raise SystemExit(main())
