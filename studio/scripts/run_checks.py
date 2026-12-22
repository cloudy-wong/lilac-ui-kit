#!/usr/bin/env python3
"""UI Kit Studio 领域检查总入口：契约、Token、UX、动效与单元测试。"""
from __future__ import annotations

import argparse
import io
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_contract  # noqa: E402
import check_motion  # noqa: E402
import check_tokens  # noqa: E402
import check_ux  # noqa: E402


def _unit_tests() -> dict:
    loader = unittest.TestLoader()
    suite = loader.discover(str(ROOT / "tests"), pattern="test_*.py", top_level_dir=str(ROOT))
    stream = io.StringIO()
    res = unittest.TextTestRunner(stream=stream, verbosity=0).run(suite)
    detail = f"run={res.testsRun} failures={len(res.failures)} errors={len(res.errors)}"
    if not res.wasSuccessful():
        msgs = [str(t) + "\n" + tb for t, tb in res.failures + res.errors]
        detail += " | " + " || ".join(m.splitlines()[0] for m in msgs[:3])
    return {"ok": res.wasSuccessful() and res.testsRun > 0, "detail": detail, "run": res.testsRun}


def run(output: str | None = None) -> dict:
    checks = {
        "contract": check_contract.run(output),
        "tokens": check_tokens.run(output),
        "ux": check_ux.run(output),
        "motion": check_motion.run(output),
        "unit_tests": _unit_tests(),
    }
    ok = all(v.get("ok") for v in checks.values())
    return {"ok": ok, "mode": "output" if output else "workspace", "output": output or "", "checks": checks}


def main() -> int:
    ap = argparse.ArgumentParser(description="运行 UI Kit Studio 领域检查")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--output", default=None, help="校验后续生成的 UI Kit 输出目录")
    args = ap.parse_args()
    res = run(args.output)
    if args.json:
        print(json.dumps(res, ensure_ascii=False, indent=2))
    else:
        for group, sub in res["checks"].items():
            if "checks" in sub:
                for k, v in sub["checks"].items():
                    print(("PASS " if v["ok"] else "FAIL ") + f"{group}.{k} | {v['detail']}")
            else:
                print(("PASS " if sub["ok"] else "FAIL ") + f"{group} | {sub['detail']}")
        print("RESULT:", "PASS" if res["ok"] else "FAIL")
    return 0 if res["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
