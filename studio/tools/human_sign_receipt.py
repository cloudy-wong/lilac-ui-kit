#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""由人类在自己的受控终端中运行：把 `bin/sw gate check` 的输出签成回执 JSON。

Windows 适配：按平台固定查找 openssl 可执行文件，不使用代理 PATH；
私钥与人类终端应位于 agent 可读写范围之外。
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path


def fixed_openssl() -> str:
    if os.name == "nt":
        bases = []
        for key in ("ProgramFiles", "ProgramFiles(x86)"):
            v = os.environ.get(key)
            if v:
                bases.append(Path(v))
        bases.extend([Path(r"C:\Program Files"), Path(r"C:\Program Files (x86)")])
        cands = []
        for base in bases:
            cands.extend([
                base / "Git" / "usr" / "bin" / "openssl.exe",
                base / "OpenSSL-Win64" / "bin" / "openssl.exe",
                base / "OpenSSL" / "bin" / "openssl.exe",
            ])
        cands.extend([
            Path(r"C:\ProgramData\chocolatey\bin\openssl.exe"),
            Path(r"C:\msys64\usr\bin\openssl.exe"),
            Path(r"C:\cygwin64\bin\openssl.exe"),
            Path(r"C:\Windows\System32\openssl.exe"),
        ])
        seen = set()
        for p in cands:
            if str(p) in seen:
                continue
            seen.add(str(p))
            if p.is_file():
                return str(p)
        raise FileNotFoundError("Windows 固定路径缺少 openssl.exe；请安装 Git for Windows/OpenSSL 到标准路径")
    for cand in ("/usr/bin/openssl", "/bin/openssl", "/usr/local/bin/openssl"):
        p = Path(cand)
        if p.is_file() and os.access(str(p), os.X_OK):
            return str(p)
    raise FileNotFoundError("系统固定路径缺少 openssl")


def main() -> int:
    ap = argparse.ArgumentParser(description="人类外部私钥签批闸门回执")
    ap.add_argument("--gate-check-json", required=True)
    ap.add_argument("--private-key", required=True)
    ap.add_argument("--approver", required=True)
    ap.add_argument("--decision", choices=["approved", "rejected"], default="approved")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    req = json.loads(Path(args.gate_check_json).expanduser().read_text(encoding="utf-8"))
    fields = req.get("payload_fields")
    if not isinstance(fields, dict):
        print("缺少 payload_fields", file=sys.stderr)
        return 2
    payload = {**fields, "decision": args.decision, "approver": args.approver,
               "decided_at": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    key = Path(args.private_key).expanduser()
    if not key.is_file():
        print(f"私钥文件不存在：{key}", file=sys.stderr)
        return 2
    try:
        openssl = fixed_openssl()
    except FileNotFoundError as exc:
        print(str(exc), file=sys.stderr)
        return 1
    with tempfile.TemporaryDirectory() as td:
        pf = Path(td) / "payload.json"
        sf = Path(td) / "receipt.sig"
        pf.write_bytes(raw)
        p = subprocess.run([openssl, "dgst", "-sha256", "-sign", str(key),
                            "-out", str(sf), str(pf)], capture_output=True, text=True)
        if p.returncode != 0:
            print(p.stderr or p.stdout, file=sys.stderr)
            return 1
        sig = base64.b64encode(sf.read_bytes()).decode("ascii")
    receipt = {**payload, "signature": sig}
    Path(args.out).expanduser().write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"回执已写入：{args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
