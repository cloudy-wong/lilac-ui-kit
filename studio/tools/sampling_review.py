#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""抽样复核：从特性矩阵确定性抽样，核对测试存在与证据文件真实非空可解析。

退出码：0=抽样全部通过；1=存在缺口；2=输入错误。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import random
import re
import sys
from datetime import datetime, timezone
from pathlib import Path


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser(description="特性矩阵抽样复核（独立于生成器）")
    ap.add_argument("--root", default="", help="StarWork 根目录（含 feature-matrix.json）")
    ap.add_argument("--out", default="", help="报告输出路径")
    ap.add_argument("--sample", type=int, default=12, help="抽样条数")
    ap.add_argument("--seed", type=int, default=20261222, help="确定性随机种子")
    args = ap.parse_args()
    root = Path(args.root).expanduser().resolve() if args.root else Path(__file__).resolve().parent.parent
    fm = root / "feature-matrix.json"
    if not fm.is_file():
        print(json.dumps({"ok": False, "error": f"缺少 feature-matrix.json：{fm}"}, ensure_ascii=False))
        return 2
    try:
        obj = json.loads(fm.read_text(encoding="utf-8"))
        features = obj.get("features", []) if isinstance(obj, dict) else obj
        sw_text = (root / "bin" / "sw").read_text(encoding="utf-8")
        test_names = set(re.findall(r'case\("([^"]+)"', sw_text)) | set(re.findall(r'check\("([^"]+)"', sw_text))
    except Exception as exc:  # noqa: BLE001
        print(json.dumps({"ok": False, "error": f"输入不可读：{exc}"}, ensure_ascii=False))
        return 2
    if not isinstance(features, list) or not features:
        print(json.dumps({"ok": False, "error": "特性矩阵为空"}, ensure_ascii=False))
        return 2
    n = max(1, min(int(args.sample), len(features)))
    rng = random.Random(int(args.seed))
    picked = rng.sample(features, n)
    sampled, issues = [], []
    for f in sorted(picked, key=lambda x: str(x.get("id", ""))):
        test = str(f.get("test", ""))
        ev = str(f.get("evidence", ""))
        evp = (root / ev).resolve() if ev else None
        row = {"id": f.get("id"), "name": f.get("name"), "test": test,
               "test_exists": test in test_names, "evidence": ev,
               "evidence_exists": bool(evp and evp.is_file())}
        if not row["test_exists"]:
            issues.append({"id": f.get("id"), "issue": "unknown-test", "test": test})
        if not row["evidence_exists"]:
            issues.append({"id": f.get("id"), "issue": "missing-evidence", "evidence": ev})
        else:
            raw = evp.read_bytes()
            row["evidence_bytes"] = len(raw)
            row["evidence_sha256"] = hashlib.sha256(raw).hexdigest()
            if not raw.strip():
                issues.append({"id": f.get("id"), "issue": "empty-evidence", "evidence": ev})
            if evp.suffix.lower() == ".json":
                try:
                    parsed = json.loads(raw.decode("utf-8"))
                    row["evidence_json_parses"] = True
                    row["evidence_ok_field"] = parsed.get("ok") if isinstance(parsed, dict) else None
                except Exception:  # noqa: BLE001
                    row["evidence_json_parses"] = False
                    issues.append({"id": f.get("id"), "issue": "invalid-json", "evidence": ev})
        sampled.append(row)
    report = {"ok": not issues, "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
              "root": str(root), "seed": int(args.seed), "total_features": len(features),
              "sample_size": len(sampled), "sampled": sampled, "issues": issues,
              "method": "确定性随机抽样；核对 test 名存在于 bin/sw、evidence 文件存在/非空/JSON 可解析并记录 sha256"}
    if args.out:
        outp = Path(args.out).expanduser()
        outp.parent.mkdir(parents=True, exist_ok=True)
        outp.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
