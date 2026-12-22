#!/usr/bin/env python3
"""lumo-ui-kit-patch-r2 verify.py —— 补丁应用后的可复核验收（仅标准库；调度 node/npm 子进程）。

覆盖：构建、单测、本地 Token/组件检查、浏览器交互测试、R2 专项验收
（间距实测 20px、通知 1280/1024/760 可点、6 组合对比度 AA、明暗切换、tooltip 夹紧）；
--full 追加 axe 无障碍扫描、截图矩阵与浮层遮挡审计。

用法：
  python verify.py --root <工作区根目录> [--skip-build] [--full] [--out <报告路径>]
退出码：0 全部通过；1 存在失败；2 输入/环境错误。
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

PKG = Path(__file__).resolve().parent


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def tool(name: str) -> str | None:
    found = shutil.which(name)
    if found:
        return found
    if os.name == "nt":
        return shutil.which(name + ".cmd") or shutil.which(name + ".exe")
    return None


def find_root(arg: str | None) -> Path | None:
    if arg:
        root = Path(arg).expanduser().resolve()
        return root if (root / "output" / "lumo-ui-kit").is_dir() else None
    cand = PKG.parent.parent
    return cand if (cand / "output" / "lumo-ui-kit").is_dir() else None


def run_step(name: str, cmd: list[str], cwd: Path, log_dir: Path, timeout: int = 900) -> dict:
    started = now()
    try:
        proc = subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
        rc = proc.returncode
        out = (proc.stdout or "") + ("\n" + proc.stderr if proc.stderr else "")
    except Exception as exc:  # noqa: BLE001
        rc = 1
        out = f"EXECUTION ERROR: {exc}"
    log_dir.mkdir(parents=True, exist_ok=True)
    log_path = log_dir / f"{name}.log"
    log_path.write_text(out, encoding="utf-8")
    tail = "\n".join([line for line in out.strip().splitlines()[-3:]])
    return {"id": name, "ok": rc == 0, "rc": rc, "started_at": started, "cmd": " ".join(cmd), "log": f"evidence/logs/{name}.log", "summary": tail[-400:]}


def main() -> int:
    ap = argparse.ArgumentParser(description="lumo-ui-kit-patch-r2 验证器")
    ap.add_argument("--root", default=None, help="工作区根目录")
    ap.add_argument("--skip-build", action="store_true", help="跳过 npm run build")
    ap.add_argument("--full", action="store_true", help="追加 axe、截图矩阵与浮层遮挡审计")
    ap.add_argument("--out", default=None, help="报告输出路径（默认补丁包 evidence/verify-r2.json）")
    args = ap.parse_args()

    root = find_root(args.root)
    if root is None:
        print(json.dumps({"ok": False, "error": "无法定位工作区根目录（需要 --root 指向包含 output/lumo-ui-kit 的目录）"}, ensure_ascii=False))
        return 2
    kit = root / "output" / "lumo-ui-kit"
    node = tool("node")
    npm = tool("npm")
    py = sys.executable
    if not node or not npm:
        print(json.dumps({"ok": False, "error": "缺少 node/npm，无法执行构建与浏览器验收"}, ensure_ascii=False))
        return 2

    log_dir = PKG / "evidence" / "logs"
    steps: list[dict] = []
    if not args.skip_build:
        steps.append(run_step("build", [npm, "run", "build"], kit, log_dir))
    steps.append(run_step("unit-tests", [npm, "run", "test:unit"], kit, log_dir))
    steps.append(run_step("local-checks", [py, "scripts/check_local.py", "--json"], kit, log_dir))
    steps.append(run_step("browser-tests", [node, "tests/browser/run-tests.mjs"], kit, log_dir))
    steps.append(run_step("r2-verify", [node, "tests/verify-r2.mjs"], kit, log_dir))
    if args.full:
        steps.append(run_step("axe", [node, "tests/a11y/run-axe.mjs"], kit, log_dir, timeout=1200))
        steps.append(run_step("dock-overlap", [node, "tests/visual/measure-dock.mjs"], kit, log_dir, timeout=900))
        steps.append(run_step("screenshots", [node, "tests/visual/run-screenshots.mjs"], kit, log_dir, timeout=1800))

    r2_path = kit / "evidence" / "checks" / "r2-verify.json"
    r2 = None
    if r2_path.is_file():
        try:
            data = json.loads(r2_path.read_text(encoding="utf-8"))
            r2 = {"ok": data.get("ok"), "passed": sum(1 for c in data.get("checks", []) if c.get("ok")), "total": len(data.get("checks", [])), "checks": data.get("checks", [])}
        except Exception:  # noqa: BLE001
            r2 = {"ok": False, "error": "r2-verify.json 不可读"}

    report = {
        "package": "lumo-ui-kit-patch-r2",
        "version": "1.1.0",
        "verified_at": now(),
        "root": str(root),
        "ok": all(s["ok"] for s in steps) and bool(r2 and r2.get("ok")),
        "steps": steps,
        "r2": r2,
    }
    out = Path(args.out).expanduser() if args.out else (PKG / "evidence" / "verify-r2.json")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for s in steps:
        print(f"{'PASS' if s['ok'] else 'FAIL'} {s['id']} rc={s['rc']}")
    if r2:
        print(f"R2 VERIFY {r2.get('passed')}/{r2.get('total')} checks ok={r2.get('ok')}")
    print(f"VERIFY RESULT: ok={report['ok']} → {out}")
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
