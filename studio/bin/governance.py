#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""StarWork governance extensions (stdlib only).

这些命令把“需求入口、需求补全、追踪、流程、特性矩阵、反形式化、决策卡、
根因/举一反三、ADLC、完成闸门、外部校验、实际用量、可移植性、并发检查”
落到可执行代码，而不是只写在文档里。
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import base64
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

try:  # POSIX
    import fcntl  # type: ignore
except Exception:  # pragma: no cover
    fcntl = None


def utcnow() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def canon(obj) -> str:
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def sha_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_json(path: Path, default=None):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default
    except json.JSONDecodeError:
        return default


def _atomic_write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=path.name + ".", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(text)
        os.replace(tmp, path)
    finally:
        try:
            os.unlink(tmp)
        except FileNotFoundError:
            pass


def write_json(path: Path, obj) -> None:
    _atomic_write(Path(path), json.dumps(obj, ensure_ascii=False, indent=2) + "\n")


def append_jsonl(path: Path, row: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n")


@contextmanager
def file_lock(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    fh = open(path, "a+", encoding="utf-8")
    try:
        if fcntl is not None:
            fcntl.flock(fh.fileno(), fcntl.LOCK_EX)
        yield
    finally:
        try:
            if fcntl is not None:
                fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
        finally:
            fh.close()


def emit(obj, code: int = 0) -> int:
    print(json.dumps(obj, ensure_ascii=False, indent=2))
    return code


def _sd(args) -> Path:
    return Path(getattr(args, "state", ".")).expanduser().resolve()


def _root(args) -> Path:
    return Path(getattr(args, "root", "") or ".").expanduser().resolve()


def _lines(text: str) -> list:
    out = []
    for line in text.splitlines():
        s = line.strip()
        if not s:
            continue
        s = re.sub(r"^\s*(?:[-*+]|\d+[.)、])\s*", "", s)
        if s:
            out.append(s)
    return out


PLACEHOLDER_VALUES = {"e", "a", "x", "n", "t", "i", "m", "ev", "证据", "根因", "相似",
                      "泛化", "行动", "相似案例", "泛化规则", "后续行动",
                      "真实根因分析内容", "相似案例与证据", "泛化规则与检查", "后续行动与任务",
                      "根因分析内容", "真实证据", "示例根因", "占位内容"}

PLACEHOLDER_PATTERNS = (
    re.compile(r"^(占位|placeholder|示例内容|模拟内容|伪造证据)", re.I),
    re.compile(r"^真实.{0,8}(内容|证据)$"),
    re.compile(r"^(相似|泛化|后续|行动).{0,8}(案例|规则|行动|任务|证据)$"),
)


def _valid_text(value, min_len: int = 12) -> bool:
    if not isinstance(value, str):
        return False
    s = value.strip()
    if len(s) < min_len or s in PLACEHOLDER_VALUES:
        return False
    return not any(p.search(s) for p in PLACEHOLDER_PATTERNS)


def _path_exists(root, value, allow_dir: bool = False) -> bool:
    if not _valid_text(value, 2):
        return False
    p = Path(str(value))
    bases = []
    if root:
        bases.append(Path(root))
    bases.append(Path.cwd())
    for base in bases:
        q = p if p.is_absolute() else (base / p)
        if q.is_file() or (allow_dir and q.is_dir()):
            return True
    return False


def _path_line_exists(root, value) -> bool:
    """证据路径可带 :行号；校验文件存在且行号在文件范围内（D14）。"""
    if not isinstance(value, str):
        return False
    raw = value.strip()
    if not raw:
        return False
    m = re.match(r"^(.*):(\d+)$", raw)
    path_part, line_no = (m.group(1), int(m.group(2))) if m else (raw, None)
    try:
        p = Path(path_part)
        bases = [Path(root)] if root else []
        bases.append(Path.cwd())
        q = None
        for base in bases:
            cand = p if p.is_absolute() else (base / p)
            if cand.is_file():
                q = cand
                break
        if q is None:
            return False
        if line_no is not None:
            lines = q.read_text(encoding="utf-8", errors="replace").splitlines()
            if line_no < 1 or line_no > max(1, len(lines)):
                return False
        return True
    except Exception:
        return False


def _traceability_gaps(matrix, root) -> list:
    gaps = []
    for r in matrix.get("requirements", []):
        miss = [k for k in ("tasks", "artifacts", "evidence") if not r.get(k)]
        bad = []
        if any(not _valid_text(t, 2) for t in r.get("tasks", [])):
            bad.append("tasks")
        if any(not _path_exists(root, a, allow_dir=True) for a in r.get("artifacts", [])):
            bad.append("artifacts")
        if any(not _path_exists(root, e, allow_dir=False) for e in r.get("evidence", [])):
            bad.append("evidence")
        if miss or bad:
            gaps.append({"id": r.get("id"), "missing": sorted(set(miss + bad))})
    return gaps


def _process_gaps(pr, root) -> list:
    gaps = []
    used = set()
    for s in MANDATORY_PROCESS:
        st = (pr or {}).get("stages", {}).get(s, {})
        ev = st.get("evidence", [])
        if st.get("status") != "done" or not ev or any(not _path_exists(root, x) for x in ev):
            gaps.append(s)
            continue
        fresh = [x for x in ev if x not in used]
        if not fresh:
            gaps.append(s)
            continue
        used.update(fresh)
    return gaps


def _rca_gaps(sd: Path, root) -> list:
    rows = []
    rp = sd / "rca.jsonl"
    if rp.is_file():
        for line in rp.read_text(encoding="utf-8").splitlines():
            if line.strip():
                try:
                    rows.append(json.loads(line))
                except json.JSONDecodeError:
                    pass
    defects = read_json(sd / "defects.json", {}) or {}
    targets = list(defects.keys())
    ddir = sd / "decisions"
    if ddir.is_dir():
        for dp in sorted(ddir.glob("*.json")):
            c = read_json(dp)
            if c and c.get("critical"):
                targets.append(str(c.get("id")))
    gaps = []
    for t in targets:
        ok = False
        for r in rows:
            if r.get("target") == t and _valid_text(r.get("root_cause")) and _valid_text(r.get("similar")) \
                    and _valid_text(r.get("generalization")) and _valid_text(r.get("actions")) \
                    and _path_line_exists(root, r.get("evidence")):
                ok = True
                break
        if not ok:
            gaps.append(t)
    return gaps


def _test_names_from_source(root) -> set:
    names = set()
    p = Path(root) / "bin" / "sw"
    if p.is_file():
        text = p.read_text(encoding="utf-8")
        names.update(re.findall(r'case\("([^"]+)"', text))
        names.update(re.findall(r'check\("([^"]+)"', text))
    return names


def _feature_gaps_full(features: list, root, test_names: set | None = None) -> list:
    gaps = []
    for i, f in enumerate(features, 1):
        if not isinstance(f, dict):
            gaps.append({"id": f"#{i}", "missing": ["object"]})
            continue
        miss = [k for k in ("implementation", "test", "evidence", "main_flow") if not str(f.get(k, "")).strip()]
        if test_names is not None and f.get("test") and f.get("test") not in test_names:
            miss.append("unknown-test")
        if f.get("evidence") and not _path_exists(root, f.get("evidence")):
            miss.append("missing-evidence")
        if miss:
            gaps.append({"id": f.get("id") or f"#{i}", "missing": miss})
    return gaps


# ---------------------------------------------------------------- requirements

TAXONOMY = [
    ("product", "产品/范围/目标用户/成功标准", ["用户", "目标", "范围", "成功", "场景", "角色", "价值"]),
    ("functional", "功能需求/用户故事/流程", ["功能", "用户故事", "流程", "用例", "操作", "页面", "接口"]),
    ("non_functional", "非功能需求/性能/可靠/安全/易用/可维护/可移植", ["性能", "可靠", "安全", "易用", "可维护", "可移植", "可用性", "延迟", "吞吐"]),
    ("architecture", "架构/模块/边界/技术选型", ["架构", "模块", "分层", "边界", "技术栈", "选型", "服务"]),
    ("data", "数据模型/存储/迁移/生命周期", ["数据", "表", "模型", "存储", "迁移", "备份", "保留"]),
    ("interface", "外部接口/API/协议/集成", ["接口", "API", "协议", "集成", "Webhook", "MCP", "CLI"]),
    ("security", "安全/权限/凭据/审计", ["权限", "认证", "授权", "凭据", "密钥", "审计", "威胁"]),
    ("testing", "测试/验收/独立验证", ["测试", "验收", "验证", "回归", "用例", "证据"]),
    ("deployment", "部署/环境/发布/回滚", ["部署", "环境", "发布", "回滚", "容器", "安装"]),
    ("operations", "运维/监控/日志/告警/成本", ["运维", "监控", "日志", "告警", "成本", "预算", "SLA"]),
    ("documentation", "文档/使用说明/维护说明", ["文档", "说明", "README", "教程", "示例"]),
    ("maintenance", "维护/演进/升级/兼容", ["维护", "演进", "升级", "兼容", "废弃", "版本"]),
    ("compliance", "合规/许可证/隐私/法律", ["合规", "许可证", "隐私", "法律", "GDPR", "版权"]),
]

VAGUE_WORDS = ["一个", "系统", "好用", "方便", "帮我", "做个", "开发", "想要", "需要", "东西", "平台"]


def _classify_detail(text: str) -> str:
    concrete = len(re.findall(r"(?i)(必须|shall|must|验收|接口|性能|安全|数据|用户故事|用例|部署|测试|边界|约束)", text))
    if len(text.strip()) >= 300 and concrete >= 3:
        return "detailed"
    if len(text.strip()) >= 800:
        return "detailed"
    return "vague"


def _taxonomy_report(text: str) -> dict:
    low = text.lower()
    rows = []
    for key, label, kws in TAXONOMY:
        hits = [k for k in kws if k.lower() in low]
        rows.append({"key": key, "label": label, "present": bool(hits), "hits": hits})
    return {"categories": rows, "missing": [r["key"] for r in rows if not r["present"]]}


def _questions_for(report: dict) -> list:
    qmap = {
        "product": "目标用户、核心场景与成功标准是什么？",
        "functional": "核心功能与优先级是什么？哪些不做？",
        "non_functional": "性能、可靠性、安全、易用性等非功能约束是什么？",
        "architecture": "架构、模块边界与技术栈约束是什么？",
        "data": "数据模型、存储、迁移与保留策略是什么？",
        "interface": "需要哪些外部接口/API/集成？",
        "security": "权限、凭据、审计与安全边界是什么？",
        "testing": "验收标准、测试方式与独立验证要求是什么？",
        "deployment": "部署环境、发布方式与回滚要求是什么？",
        "operations": "运维、监控、日志、告警与成本约束是什么？",
        "documentation": "需要哪些文档与使用说明？",
        "maintenance": "维护、升级与兼容性要求是什么？",
        "compliance": "许可证、隐私、合规要求是什么？",
    }
    return [qmap[k] for k in report["missing"] if k in qmap]


def _load_req_text(args) -> str:
    if getattr(args, "text", None):
        return args.text
    if getattr(args, "input_file", None):
        p = Path(args.input_file).expanduser()
        if p.is_file():
            return p.read_text(encoding="utf-8")
    return ""


REQ_RECEIPT_FIELDS = ("action", "requirements_sha256", "scope", "detail", "requested_at",
                      "decision", "approver", "decided_at")


def _requirements_digest(obj: dict) -> str:
    payload = {k: obj.get(k) for k in ("version", "source", "raw", "detail_level", "questions",
                                      "assumptions", "completion", "baseline")}
    return hashlib.sha256(canon(payload).encode("utf-8")).hexdigest()


def _fixed_openssl() -> str:
    # 不经过 PATH 查找，避免同会话代理放置伪造 openssl；只接受系统固定绝对路径。
    if os.name == "nt":
        # Windows 适配：与 tools/human_sign_receipt.py 相同的固定候选路径（失败即 fail-closed）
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
        raise FileNotFoundError("系统固定路径缺少 openssl（fail-closed）")
    for cand in ("/usr/bin/openssl", "/bin/openssl", "/usr/local/bin/openssl"):
        p = Path(cand)
        if p.is_file() and os.access(str(p), os.X_OK):
            return str(p)
    raise FileNotFoundError("系统固定路径缺少 openssl（fail-closed）")


def _verify_requirements_receipt(receipt: dict) -> tuple[bool, str]:
    if receipt.get("action") != "requirements-confirm":
        return False, "回执 action 不是 requirements-confirm"
    if receipt.get("decision") != "approved":
        return False, "回执不是 approved"
    if not str(receipt.get("approver", "")).strip() or not str(receipt.get("decided_at", "")).strip():
        return False, "回执缺少 approver/decided_at"
    root = Path(__file__).resolve().parent.parent
    sw_path = root / "bin" / "sw"
    anchor_path = root / "config" / "approval-anchor.pem"
    try:
        sw_text = sw_path.read_text(encoding="utf-8")
        m = re.search(r'APPROVAL_ANCHOR_PIN = "([0-9a-f]{64})"', sw_text)
        if not m:
            return False, "核心缺少 APPROVAL_ANCHOR_PIN"
        pin = m.group(1)
        anchor = anchor_path.read_bytes()
        if hashlib.sha256(anchor).hexdigest() != pin:
            return False, "审批锚点公钥与固化 SHA256 不一致"
        sig = base64.b64decode(str(receipt.get("signature", "")), validate=True)
    except Exception as exc:  # noqa: BLE001
        return False, str(exc)
    if not sig:
        return False, "空签名"
    payload = {k: receipt.get(k) for k in REQ_RECEIPT_FIELDS}
    with tempfile.TemporaryDirectory(prefix="sw-req-receipt-") as tmp:
        tp = Path(tmp)
        pubf, payf, sigf = tp / "anchor.pem", tp / "payload.json", tp / "receipt.sig"
        pubf.write_bytes(anchor)
        payf.write_bytes(canon(payload).encode("utf-8"))
        sigf.write_bytes(sig)
        try:
            openssl = _fixed_openssl()
            p = subprocess.run([openssl, "dgst", "-sha256", "-verify", str(pubf),
                                "-signature", str(sigf), str(payf)],
                               capture_output=True, text=True,
                               env={"PATH": "/usr/bin:/bin", "LC_ALL": "C"})
        except FileNotFoundError:
            return False, "缺少 openssl，无法验证签名（fail-closed）"
    return p.returncode == 0 and "Verified OK" in (p.stdout or ""), (p.stdout + p.stderr).strip()[:240]


def cmd_requirements(args) -> int:
    sd = _sd(args)
    sub = args.requirements_cmd
    if sub == "intake":
        text = _load_req_text(args).strip()
        if not text:
            return emit({"ok": False, "error": "需要 --text 或 --input-file 提供用户需求"}, 2)
        level = _classify_detail(text)
        report = _taxonomy_report(text)
        questions = _questions_for(report)
        assumptions = [
            "未确认前不扩大范围；默认最小可用范围",
            "默认不引入未说明的付费服务或外部依赖",
            "默认沿用现有技术栈与运行环境",
        ]
        obj = {
            "version": 1,
            "source": getattr(args, "input_file", "") or "text",
            "raw": text,
            "detail_level": level,
            "questions": questions,
            "assumptions": assumptions,
            "completion": report,
            "confirmed": False,
            "baseline": [],
            "created_at": utcnow(),
        }
        write_json(sd / "requirements.json", obj)
        if getattr(args, "out", None):
            out = Path(args.out).expanduser()
            out.parent.mkdir(parents=True, exist_ok=True)
            md = ["# 需求基线草案", "", f"- 详细度：{level}", "", "## 原始需求", "", text, "",
                  "## 待确认问题", ""] + [f"- {q}" for q in questions] + ["", "## 默认假设", ""] + [f"- {a}" for a in assumptions]
            out.write_text("\n".join(md) + "\n", encoding="utf-8")
        append_jsonl(sd / "trace.jsonl", {"at": utcnow(), "kind": "route",
                                         "msg": f"requirements.intake level={level} questions={len(questions)}"})
        return emit({"ok": True, "detail_level": level, "questions": questions,
                     "missing": report["missing"], "next": "回答关键问题 → requirements complete → requirements confirm"}, 0)
    if sub == "complete":
        obj = read_json(sd / "requirements.json")
        if not obj:
            text = _load_req_text(args)
            if not text:
                return emit({"ok": False, "error": "缺少 requirements.json；先运行 requirements intake"}, 1)
            obj = {"version": 1, "source": "text", "raw": text, "detail_level": _classify_detail(text),
                   "questions": [], "assumptions": [], "confirmed": False, "baseline": []}
        report = _taxonomy_report(obj.get("raw", "") + "\n" + "\n".join(obj.get("baseline", []) if isinstance(obj.get("baseline"), list) else []))
        obj["completion"] = report
        obj["questions"] = _questions_for(report)
        obj["updated_at"] = utcnow()
        write_json(sd / "requirements.json", obj)
        return emit({"ok": True, "missing": report["missing"], "categories": report["categories"],
                     "next": "补齐缺口后运行 requirements confirm"}, 0)
    if sub == "confirm":
        obj = read_json(sd / "requirements.json")
        if not obj:
            return emit({"ok": False, "error": "缺少 requirements.json"}, 1)
        by = (getattr(args, "by", "") or "").strip()
        if not by:
            return emit({"ok": False, "error": "必须写明确认人 --by"}, 2)
        digest = _requirements_digest(obj)
        fields = {
            "action": "requirements-confirm",
            "requirements_sha256": digest,
            "scope": "requirements",
            "detail": "确认需求基线（raw/baseline/completion 摘要）",
            "requested_at": utcnow(),
        }
        receipt_path = (getattr(args, "receipt", "") or "").strip()
        if not receipt_path:
            req_path = sd / "requirements-confirm-request.json"
            write_json(req_path, {"payload_fields": fields, "requirements_sha256": digest,
                                  "note": "由人类在受控终端用 tools/human_sign_receipt.py 签名，再运行 requirements confirm --receipt <回执>"})
            return emit({"ok": False, "requires_confirmation": True,
                         "error": "需求基线确认必须由人类外部签名回执（fail-closed，禁止 agent 以 --by user 自确认）",
                         "payload_fields": fields, "request_file": str(req_path)}, 3)
        receipt = read_json(Path(receipt_path).expanduser())
        if not isinstance(receipt, dict):
            return emit({"ok": False, "error": "需求基线确认回执不可读"}, 1)
        if receipt.get("requirements_sha256") != digest:
            return emit({"ok": False, "error": "回执绑定的 requirements_sha256 与当前需求基线不一致（fail-closed）"}, 1)
        ok, detail = _verify_requirements_receipt(receipt)
        if not ok:
            return emit({"ok": False, "error": f"需求基线确认回执校验失败（fail-closed）：{detail}"}, 1)
        if str(receipt.get("approver", "")).strip() != by:
            return emit({"ok": False, "error": f"回执 approver={receipt.get('approver')} 与 --by={by} 不一致"}, 1)
        obj["confirmed"] = True
        obj["confirmed_by"] = receipt.get("approver")
        obj["confirmed_at"] = receipt.get("decided_at")
        obj["confirmation_receipt"] = {"action": receipt.get("action"),
                                       "requirements_sha256": receipt.get("requirements_sha256"),
                                       "approver": receipt.get("approver"),
                                       "decided_at": receipt.get("decided_at"),
                                       "signature": receipt.get("signature"),
                                       "receipt_file": str(Path(receipt_path).expanduser())}
        write_json(sd / "requirements.json", obj)
        append_jsonl(sd / "trace.jsonl", {"at": utcnow(), "kind": "acceptance",
                                         "msg": f"requirements.confirm by={by}"})
        return emit({"ok": True, "confirmed": True, "confirmed_by": by,
                     "requirements_sha256": digest}, 0)
    if sub == "show":
        obj = read_json(sd / "requirements.json")
        return emit({"ok": bool(obj), "requirements": obj}, 0 if obj else 1)
    return emit({"ok": False, "error": f"未知 requirements 子命令：{sub}"}, 2)


# ---------------------------------------------------------------- traceability

def _req_ids_from(obj) -> list:
    out = []
    if isinstance(obj, dict):
        items = obj.get("requirements") or obj.get("baseline") or []
        if isinstance(items, list):
            for i, it in enumerate(items, 1):
                if isinstance(it, dict):
                    rid = str(it.get("id") or f"R{i}")
                    txt = str(it.get("text") or it.get("summary") or it.get("title") or "")
                else:
                    rid, txt = f"R{i}", str(it)
                out.append({"id": rid, "text": txt})
        if not out and obj.get("raw"):
            for i, line in enumerate(_lines(str(obj["raw"])), 1):
                out.append({"id": f"R{i}", "text": line})
    elif isinstance(obj, list):
        for i, it in enumerate(obj, 1):
            out.append({"id": f"R{i}", "text": str(it)})
    return out


def cmd_traceability(args) -> int:
    sd = _sd(args)
    sub = args.traceability_cmd
    root = Path(getattr(args, "root", "") or ".").expanduser().resolve()
    p = sd / "traceability.json"
    if sub == "init":
        src = getattr(args, "requirements_file", None)
        obj = read_json(Path(src).expanduser()) if src else read_json(sd / "requirements.json")
        reqs = _req_ids_from(obj) if obj else []
        if not reqs:
            return emit({"ok": False, "error": "没有可追踪的需求；提供 --requirements-file 或先 requirements intake"}, 1)
        matrix = {"version": 1, "requirements": [{"id": r["id"], "text": r["text"], "tasks": [], "artifacts": [], "evidence": []} for r in reqs],
                  "created_at": utcnow()}
        write_json(p, matrix)
        return emit({"ok": True, "requirements": len(reqs)}, 0)
    if sub == "link":
        matrix = read_json(p)
        if not matrix:
            return emit({"ok": False, "error": "缺少 traceability.json；先 init"}, 1)
        row = next((r for r in matrix.get("requirements", []) if r.get("id") == args.req), None)
        if not row:
            return emit({"ok": False, "error": f"需求不存在：{args.req}"}, 1)
        for key, val in (("tasks", args.task), ("artifacts", args.artifact), ("evidence", args.evidence)):
            if val and val not in row[key]:
                row[key].append(val)
        matrix["updated_at"] = utcnow()
        write_json(p, matrix)
        return emit({"ok": True, "requirement": row}, 0)
    if sub == "check":
        matrix = read_json(p)
        if not matrix:
            return emit({"ok": False, "error": "缺少 traceability.json"}, 1)
        gaps = _traceability_gaps(matrix, root)
        return emit({"ok": not gaps, "total": len(matrix.get("requirements", [])), "gaps": gaps}, 0 if not gaps else 1)
    if sub == "list":
        matrix = read_json(p)
        return emit({"ok": bool(matrix), "matrix": matrix}, 0 if matrix else 1)
    return emit({"ok": False, "error": f"未知 traceability 子命令：{sub}"}, 2)


# ---------------------------------------------------------------- process

MANDATORY_PROCESS = [
    "entry", "requirements_intake", "requirements_completion", "requirements_confirm",
    "preflight", "plan", "design", "build", "verify", "independent_review",
    "adlc", "traceability", "completion", "archive",
]


def cmd_process(args) -> int:
    sd = _sd(args)
    sub = args.process_cmd
    root = Path(getattr(args, "root", "") or ".").expanduser().resolve()
    p = sd / "process.json"
    if sub == "init":
        stages = {s: {"status": "pending", "evidence": []} for s in MANDATORY_PROCESS}
        write_json(p, {"version": 1, "stages": stages, "created_at": utcnow()})
        return emit({"ok": True, "stages": len(stages)}, 0)
    if sub == "mark":
        obj = read_json(p)
        if not obj:
            return emit({"ok": False, "error": "缺少 process.json；先 init"}, 1)
        if args.stage not in obj["stages"]:
            return emit({"ok": False, "error": f"未知阶段：{args.stage}"}, 1)
        if args.evidence and not _path_exists(root, args.evidence):
            return emit({"ok": False, "error": f"阶段证据必须是存在的文件（相对根目录）：{args.evidence}"}, 1)
        st = obj["stages"][args.stage]
        st["status"] = args.status
        if args.evidence and args.evidence not in st["evidence"]:
            st["evidence"].append(args.evidence)
        st["at"] = utcnow()
        write_json(p, obj)
        return emit({"ok": True, "stage": args.stage, "status": st["status"]}, 0)
    if sub == "check":
        obj = read_json(p)
        if not obj:
            return emit({"ok": False, "error": "缺少 process.json"}, 1)
        gaps = _process_gaps(obj, root)
        return emit({"ok": not gaps, "gaps": gaps}, 0 if not gaps else 1)
    if sub == "list":
        obj = read_json(p)
        return emit({"ok": bool(obj), "process": obj}, 0 if obj else 1)
    return emit({"ok": False, "error": f"未知 process 子命令：{sub}"}, 2)


# ---------------------------------------------------------------- feature matrix

def _features_from(obj) -> list:
    if isinstance(obj, dict):
        return obj.get("features") or []
    if isinstance(obj, list):
        return obj
    return []


def _feature_gaps(features: list) -> list:
    gaps = []
    for i, f in enumerate(features, 1):
        if not isinstance(f, dict):
            gaps.append({"id": f"#{i}", "missing": ["object"]})
            continue
        miss = [k for k in ("implementation", "test", "evidence", "main_flow") if not str(f.get(k, "")).strip()]
        if miss:
            gaps.append({"id": f.get("id") or f"#{i}", "missing": miss})
    return gaps


def cmd_feature(args) -> int:
    sd = _sd(args)
    sub = args.feature_cmd
    p = sd / "features.json"
    if sub == "init":
        write_json(p, {"version": 1, "features": [], "created_at": utcnow()})
        return emit({"ok": True}, 0)
    if sub == "add":
        vals = [getattr(args, k, "") for k in ("id", "name", "implementation", "test", "evidence", "main_flow")]
        if any(not str(v).strip() for v in vals):
            return emit({"ok": False, "error": "特性必须同时有 id/name/implementation/test/evidence/main_flow；doc-only 拒绝"}, 2)
        obj = read_json(p) or {"version": 1, "features": []}
        if any(f.get("id") == args.id for f in obj["features"]):
            return emit({"ok": False, "error": f"特性已存在：{args.id}"}, 1)
        obj["features"].append({"id": args.id, "name": args.name, "implementation": args.implementation,
                                "test": args.test, "evidence": args.evidence, "main_flow": args.main_flow,
                                "at": utcnow()})
        write_json(p, obj)
        return emit({"ok": True, "feature": obj["features"][-1]}, 0)
    if sub == "check":
        if getattr(args, "file", None):
            fp = Path(args.file).expanduser()
            obj = read_json(fp)
            features = _features_from(obj)
            root = Path(getattr(args, "root", "") or fp.parent).expanduser().resolve()
        else:
            obj = read_json(p) or {"features": []}
            features = _features_from(obj)
            root = Path(getattr(args, "root", "") or ".").expanduser().resolve()
        gaps = _feature_gaps_full(features, root, _test_names_from_source(root))
        return emit({"ok": not gaps, "total": len(features), "gaps": gaps}, 0 if not gaps else 1)
    if sub == "list":
        obj = read_json(p) or {"features": []}
        return emit({"ok": True, "features": _features_from(obj)}, 0)
    return emit({"ok": False, "error": f"未知 feature 子命令：{sub}"}, 2)


# ---------------------------------------------------------------- substance audit

PLACEHOLDER_RE = re.compile(r"(?m)^\s*(?:[-*+]\s+)?(?:TODO|TBD|待补充|待定|XXX|FIXME)\b")


def _substance_issues(root: Path, sd: Path | None = None) -> list:
    issues = []
    skip = {".starwork", "evidence", "__pycache__", ".git", "refs", ".inherit"}
    exts = {".py", ".md", ".json", ".txt", ".sh", ".cmd", ".ps1", ".yml", ".yaml"}
    for p in sorted(root.rglob("*")):
        if not p.is_file() or p.suffix.lower() not in exts:
            continue
        rel = p.relative_to(root)
        if any(part in skip for part in rel.parts):
            continue
        try:
            text = p.read_text(encoding="utf-8")
        except Exception:
            continue
        if not text.strip():
            issues.append({"file": rel.as_posix(), "issue": "empty-file"})
            continue
        for m in PLACEHOLDER_RE.finditer(text):
            issues.append({"file": rel.as_posix(), "line": text[:m.start()].count("\n") + 1, "issue": "placeholder"})
        if p.name == "__init__.py":
            continue
        if p.suffix == ".py" and ("test" in p.name.lower() or "tests" in rel.parts):
            if not re.search(r"\b(assert|unittest|pytest|TestCase|self\.assert|expect)\b", text):
                issues.append({"file": rel.as_posix(), "issue": "test-without-assert"})
    fm = root / "feature-matrix.json"
    if fm.is_file():
        obj = read_json(fm)
        for g in _feature_gaps_full(_features_from(obj), root, _test_names_from_source(root)):
            issues.append({"file": "feature-matrix.json", "issue": f"feature-gap:{g['id']}:{','.join(g['missing'])}"})
    else:
        issues.append({"file": "feature-matrix.json", "issue": "missing-feature-matrix"})
    if sd is not None:
        tr = read_json(sd / "traceability.json")
        if tr:
            for g in _traceability_gaps(tr, root):
                issues.append({"file": "traceability.json", "issue": f"gap:{g['id']}:{','.join(g['missing'])}"})
        pr = read_json(sd / "process.json")
        if pr:
            for s in _process_gaps(pr, root):
                issues.append({"file": "process.json", "issue": f"process-gap:{s}"})
        for t in _rca_gaps(sd, root):
            issues.append({"file": "rca.jsonl", "issue": f"rca-gap:{t}"})
        fw = sd / "flywheel.jsonl"
        if not fw.is_file() or not fw.read_text(encoding="utf-8").strip():
            issues.append({"file": "flywheel.jsonl", "issue": "missing-adlc-record"})
        if (sd / "quality-waiver.json").exists():
            issues.append({"file": "quality-waiver.json", "issue": "quality-waiver-forbidden"})
    return issues


def cmd_substance(args) -> int:
    root = _root(args)
    sd = _sd(args) if getattr(args, "state", None) else None
    issues = _substance_issues(root, sd)
    report = {"ok": not issues, "root": str(root), "issues": issues, "count": len(issues), "at": utcnow()}
    if sd is not None:
        write_json(sd / "substance-audit.json", report)
    if getattr(args, "out", None):
        write_json(Path(args.out).expanduser(), report)
    return emit(report, 0 if not issues else 1)


# ---------------------------------------------------------------- decision cards

def cmd_decision(args) -> int:
    sd = _sd(args)
    sub = args.decision_cmd
    ddir = sd / "decisions"
    if sub == "request":
        card = {"id": args.id, "question": args.question, "options": args.options,
                "impact": args.impact, "critical": bool(args.critical),
                "status": "pending", "created_at": utcnow()}
        write_json(ddir / f"{args.id}.json", card)
        append_jsonl(sd / "trace.jsonl", {"at": utcnow(), "kind": "route",
                                         "msg": f"decision.request id={args.id} critical={bool(args.critical)}"})
        if args.critical:
            return emit({"ok": False, "decision_required": True, "card": card,
                         "next": "把决策卡给用户确认；收到答复后运行 decision answer"}, 3)
        return emit({"ok": True, "card": card}, 0)
    if sub == "answer":
        p = ddir / f"{args.id}.json"
        card = read_json(p)
        if not card:
            return emit({"ok": False, "error": f"决策卡不存在：{args.id}"}, 1)
        card["answer"] = args.answer
        card["answered_by"] = args.by or "user"
        card["answered_at"] = utcnow()
        card["status"] = "answered"
        write_json(p, card)
        return emit({"ok": True, "card": card}, 0)
    if sub == "list":
        cards = []
        if ddir.is_dir():
            for p in sorted(ddir.glob("*.json")):
                c = read_json(p)
                if c:
                    cards.append(c)
        return emit({"ok": True, "decisions": cards}, 0)
    if sub == "check":
        cards = []
        if ddir.is_dir():
            for p in sorted(ddir.glob("*.json")):
                c = read_json(p)
                if c:
                    cards.append(c)
        pending = [c["id"] for c in cards if c.get("critical") and c.get("status") != "answered"]
        return emit({"ok": not pending, "pending_critical": pending}, 0 if not pending else 1)
    return emit({"ok": False, "error": f"未知 decision 子命令：{sub}"}, 2)


# ---------------------------------------------------------------- RCA / generalization

def cmd_rca(args) -> int:
    sd = _sd(args)
    sub = args.rca_cmd
    root = Path(getattr(args, "root", "") or ".").expanduser().resolve()
    p = sd / "rca.jsonl"
    if sub == "record":
        vals = [args.id, args.target, args.root_cause, args.similar, args.generalization, args.actions, args.evidence]
        if any(not str(v).strip() for v in vals):
            return emit({"ok": False, "error": "RCA 必须包含 id/target/root-cause/similar/generalization/actions/evidence"}, 2)
        if any(not _valid_text(v) for v in (args.root_cause, args.similar, args.generalization, args.actions)):
            return emit({"ok": False, "error": "RCA 的根因/相似/泛化/行动必须是实质内容，不能是占位词"}, 2)
        if not _path_line_exists(root, args.evidence):
            return emit({"ok": False, "error": f"RCA 证据必须是存在的文件（相对根目录）：{args.evidence}"}, 2)
        row = {"id": args.id, "target": args.target, "target_type": args.target_type,
               "root_cause": args.root_cause, "similar": args.similar,
               "generalization": args.generalization, "actions": args.actions,
               "evidence": args.evidence, "at": utcnow()}
        append_jsonl(p, row)
        return emit({"ok": True, "rca": row}, 0)
    if sub == "list":
        rows = []
        if p.is_file():
            for line in p.read_text(encoding="utf-8").splitlines():
                if line.strip():
                    rows.append(json.loads(line))
        return emit({"ok": True, "rca": rows}, 0)
    if sub == "check":
        gaps = _rca_gaps(sd, root)
        return emit({"ok": not gaps, "gaps": gaps}, 0 if not gaps else 1)
    return emit({"ok": False, "error": f"未知 rca 子命令：{sub}"}, 2)


# ---------------------------------------------------------------- ADLC / completion / quality

def _adlc_check(sd: Path) -> dict:
    p = sd / "flywheel.jsonl"
    rows = []
    if p.is_file():
        for line in p.read_text(encoding="utf-8").splitlines():
            if line.strip():
                try:
                    rows.append(json.loads(line))
                except json.JSONDecodeError:
                    pass
    ok = bool(rows) and all("score" in r for r in rows)
    return {"ok": ok, "rounds": len(rows)}


def cmd_adlc(args) -> int:
    sd = _sd(args)
    res = _adlc_check(sd)
    return emit({"ok": res["ok"], **res}, 0 if res["ok"] else 1)


def _completion_results(sd: Path, root: Path) -> dict:
    req = read_json(sd / "requirements.json")
    req_ok = bool(req and req.get("confirmed"))
    tr = read_json(sd / "traceability.json")
    tr_gaps = _traceability_gaps(tr, root) if tr else []
    tr_ok = bool(tr) and not tr_gaps
    pr = read_json(sd / "process.json")
    pr_gaps = _process_gaps(pr, root) if pr else list(MANDATORY_PROCESS)
    pr_ok = bool(pr) and not pr_gaps
    feats = read_json(sd / "features.json") or read_json(root / "feature-matrix.json") or {"features": []}
    f_gaps = _feature_gaps_full(_features_from(feats), root, _test_names_from_source(root))
    f_ok = bool(_features_from(feats)) and not f_gaps
    adlc = _adlc_check(sd)
    substance = _substance_issues(root, sd)
    dec = []
    ddir = sd / "decisions"
    if ddir.is_dir():
        for dp in sorted(ddir.glob("*.json")):
            c = read_json(dp)
            if c and c.get("critical") and c.get("status") != "answered":
                dec.append(c.get("id"))
    rca_gaps = _rca_gaps(sd, root)
    defects_obj = read_json(sd / "defects.json", {}) or {}
    open_defects = sorted(k for k, v in defects_obj.items()
                          if isinstance(v, dict) and v.get("status") not in ("fixed", "closed", "resolved"))
    budget = read_json(sd / "budget.json")
    usage_rows = _read_jsonl(sd / "usage.jsonl")
    has_actual = any(r.get("actual") for r in usage_rows)
    usage_actual = {"ok": has_actual,
                    "actual_rows": sum(1 for r in usage_rows if r.get("actual")),
                    "self_reported_rows": sum(1 for r in usage_rows if not r.get("actual")),
                    "reason": "ok" if has_actual else "缺少实际用量（usage import 的真实 harness usage）；不可用时 fail-closed，需停下向用户确认"}
    return {
        "requirements_confirmed": {"ok": req_ok},
        "traceability": {"ok": tr_ok, "gaps": tr_gaps},
        "process": {"ok": pr_ok, "gaps": pr_gaps},
        "feature_matrix": {"ok": f_ok, "gaps": f_gaps},
        "adlc": adlc,
        "substance": {"ok": not substance, "issues": substance},
        "decisions": {"ok": not dec, "pending_critical": dec},
        "rca": {"ok": not rca_gaps, "gaps": rca_gaps},
        "defects": {"ok": not open_defects, "open": open_defects},
        "usage_actual": usage_actual,
        "quality_floor": {"ok": not (sd / "quality-waiver.json").exists()},
    }


def cmd_completion(args) -> int:
    sd = _sd(args)
    root = _root(args) if getattr(args, "root", None) else sd.parent
    res = _completion_results(sd, root)
    ok = all(v.get("ok") for v in res.values())
    out = {"ok": ok, "results": res, "at": utcnow()}
    write_json(sd / "completion.json", out)
    if not res.get("usage_actual", {}).get("ok"):
        out["requires_user_confirmation"] = True
        return emit(out, 3)
    return emit(out, 0 if ok else 1)


def cmd_quality(args) -> int:
    sd = _sd(args)
    root = _root(args) if getattr(args, "root", None) else sd.parent
    issues = []
    if (sd / "quality-waiver.json").exists():
        issues.append("quality-waiver-forbidden")
    if (sd / "quality-waiver.json").exists() and read_json(sd / "quality-waiver.json", {}).get("approved"):
        issues.append("quality-waiver-approved-forbidden")
    doc = root / "DELIVERY.md"
    if not doc.is_file():
        issues.append("missing-delivery")
    else:
        text = doc.read_text(encoding="utf-8")
        if re.search(r"(?:可以|允许|默认)(?:降低|放宽|削减)(?:生成)?质量", text):
            issues.append("delivery-allows-quality-reduction")
        if "质量硬底线" not in text or "质量与节省 token 同等重要" not in text:
            issues.append("delivery-missing-quality-token-policy")
    fm = root / "feature-matrix.json"
    if not fm.is_file():
        issues.append("missing-feature-matrix")
    if (sd / "budget.json").exists() and not any(r.get("actual") for r in _read_jsonl(sd / "usage.jsonl")):
        issues.append("actual-usage-missing")
    return emit({"ok": not issues, "issues": issues}, 0 if not issues else 1)


# ---------------------------------------------------------------- entry / seal / usage / portability / concurrency

def cmd_entry(args) -> int:
    sd = _sd(args)
    if args.entry_cmd == "show":
        return emit({"ok": True, "entry_mode": "user-requirement",
                     "forms": ["natural-language", "file", "issue", "prd"],
                     "zero_docs": True, "zero_commands": True,
                     "first_action": "requirements intake",
                     "internal_docs": ["ENTRY.md", "AGENTS.md", "starwork.json"]}, 0)
    if args.entry_cmd == "start":
        text = _load_req_text(args).strip()
        if not text:
            return emit({"ok": False, "error": "需要 --text 或 --input-file"}, 2)
        level = _classify_detail(text)
        report = _taxonomy_report(text)
        obj = {"version": 1, "source": getattr(args, "input_file", "") or "text", "raw": text,
               "detail_level": level, "questions": _questions_for(report), "completion": report,
               "confirmed": False, "baseline": [], "created_at": utcnow()}
        write_json(sd / "requirements.json", obj)
        append_jsonl(sd / "trace.jsonl", {"at": utcnow(), "kind": "route",
                                         "msg": f"entry.start level={level}"})
        return emit({"ok": True, "detail_level": level, "questions": obj["questions"],
                     "next": "requirements complete → requirements confirm"}, 0)
    return emit({"ok": False, "error": f"未知 entry 子命令：{args.entry_cmd}"}, 2)


SEAL_FILES = ["bin/sw", "bin/governance.py", "config/approval-anchor.pem", "starwork.json",
              "ENTRY.md", "feature-matrix.json"]


def _seal_hashes(root: Path) -> dict:
    out = {}
    for rel in SEAL_FILES:
        p = root / rel
        out[rel] = sha_file(p) if p.is_file() else None
    return out


def cmd_seal(args) -> int:
    root = _root(args)
    if args.seal_cmd == "create":
        pin = {"version": 1, "root": str(root), "created_at": utcnow(),
               "files": _seal_hashes(root), "core": "starwork-core"}
        out = Path(args.out).expanduser()
        write_json(out, pin)
        return emit({"ok": True, "pin": str(out), "files": pin["files"]}, 0)
    if args.seal_cmd == "verify":
        pin = read_json(Path(args.pin).expanduser())
        if not pin or not isinstance(pin.get("files"), dict):
            return emit({"ok": False, "error": "pin 文件不可读或格式错误"}, 1)
        cur = _seal_hashes(root)
        mism = []
        for rel, want in pin["files"].items():
            if cur.get(rel) != want:
                mism.append({"file": rel, "want": want, "got": cur.get(rel)})
        return emit({"ok": not mism, "mismatches": mism, "root": str(root)}, 0 if not mism else 1)
    return emit({"ok": False, "error": f"未知 seal 子命令：{args.seal_cmd}"}, 2)


def _usage_objects(obj, acc: list, seen: set | None = None) -> None:
    if seen is None:
        seen = set()
    if isinstance(obj, dict):
        if id(obj) in seen:
            return
        seen.add(id(obj))
        if any(k in obj for k in ("inputTokens", "outputTokens", "totalTokens", "input_tokens", "output_tokens", "total_tokens")):
            acc.append(obj)
        for v in obj.values():
            if isinstance(v, (dict, list)):
                _usage_objects(v, acc, seen)
    elif isinstance(obj, list):
        for v in obj:
            _usage_objects(v, acc, seen)


def _extract_usage(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    objs = []
    if path.suffix == ".jsonl":
        for line in text.splitlines():
            if line.strip():
                try:
                    objs.append(json.loads(line))
                except json.JSONDecodeError:
                    pass
    else:
        try:
            objs.append(json.loads(text))
        except json.JSONDecodeError:
            for line in text.splitlines():
                if line.strip():
                    try:
                        objs.append(json.loads(line))
                    except json.JSONDecodeError:
                        pass
    found = []
    for o in objs:
        # 事件级规范位置优先：DSH 事件同时在 data.usage 与 data.stream[].chunk.usage 携带同一用量，
        # 不能重复统计；同一事件内只取一份（优先 data.usage / 顶层 usage）。
        one = None
        if isinstance(o, dict):
            if isinstance(o.get("data"), dict) and isinstance(o["data"].get("usage"), dict):
                one = o["data"]["usage"]
            elif isinstance(o.get("usage"), dict):
                one = o["usage"]
        if one is not None:
            found.append(one)
            continue
        ev_found = []
        _usage_objects(o, ev_found)
        seen = set()
        for u in ev_found:
            key = json.dumps(u, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
            if key in seen:
                continue
            seen.add(key)
            found.append(u)
    inp = out = tot = cache = 0
    for u in found:
        i = int(u.get("inputTokens", u.get("input_tokens", 0)) or 0)
        o = int(u.get("outputTokens", u.get("output_tokens", 0)) or 0)
        t = int(u.get("totalTokens", u.get("total_tokens", 0)) or 0)
        c = int(u.get("cacheReadTokens", u.get("cache_read", 0)) or 0)
        inp += i
        out += o
        tot += t if t else (i + o)
        cache += c
    return {"input_tokens": inp, "output_tokens": out, "tokens": tot, "cache_read": cache,
            "objects": len(found)}


def cmd_usage(args) -> int:
    sd = _sd(args)
    if args.usage_cmd == "import":
        src = Path(args.file).expanduser()
        if not src.is_file():
            return emit({"ok": False, "error": f"用量文件不存在：{src}"}, 1)
        u = _extract_usage(src)
        row = {"tokens": u["tokens"], "spend": float(getattr(args, "spend", 0.0) or 0.0),
               "input_tokens": u["input_tokens"], "output_tokens": u["output_tokens"],
               "cache_read": u["cache_read"], "source": str(src), "actual": True, "at": utcnow()}
        append_jsonl(sd / "usage.jsonl", row)
        budget = read_json(sd / "budget.json", {}) or {}
        total = sum(int(r.get("tokens", 0)) for r in _read_jsonl(sd / "usage.jsonl"))
        over = budget.get("max_tokens") is not None and total > int(budget["max_tokens"])
        return emit({"ok": not over, "usage": u, "total_tokens": total, "over_budget": over}, 3 if over else 0)
    if args.usage_cmd == "show":
        rows = _read_jsonl(sd / "usage.jsonl")
        return emit({"ok": True, "rows": rows, "total_tokens": sum(int(r.get("tokens", 0)) for r in rows)}, 0)
    return emit({"ok": False, "error": f"未知 usage 子命令：{args.usage_cmd}"}, 2)


def _read_jsonl(path: Path) -> list:
    if not path.is_file():
        return []
    rows = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError:
                pass
    return rows


def cmd_portability(args) -> int:
    root = _root(args)
    issues = []
    skip = {".starwork", "evidence", "__pycache__", ".git", "refs", ".inherit"}
    pat = re.compile(r"(?:/" + "mnt/" + r"|/" + "home/" + r"|[A-Za-z]:\\\\)")
    for p in sorted(root.rglob("*")):
        if not p.is_file() or p.suffix.lower() not in {".py", ".md", ".json", ".txt", ".sh", ".cmd", ".ps1", ".yml", ".yaml"}:
            continue
        rel = p.relative_to(root)
        if any(part in skip for part in rel.parts):
            continue
        try:
            text = p.read_text(encoding="utf-8")
        except Exception:
            continue
        for m in pat.finditer(text):
            issues.append({"file": rel.as_posix(), "issue": "absolute-path", "match": m.group(0)})
    # copy to random dir and run selfcheck/tests
    tmp = Path(tempfile.mkdtemp(prefix="sw-portable-"))
    try:
        dst = tmp / "workspace"
        shutil.copytree(root, dst, symlinks=False, ignore=shutil.ignore_patterns("__pycache__", ".starwork", ".git"))
        child_env = os.environ.copy()
        child_env["SW_SKIP_PORTABILITY"] = "1"
        for cmd in (["selfcheck"], ["tests"]):
            r = subprocess.run([sys.executable, "bin/sw", *cmd], cwd=str(dst), capture_output=True, text=True, env=child_env)
            if r.returncode != 0:
                issues.append({"file": "portability", "issue": f"copied-{cmd[0]}-failed", "rc": r.returncode,
                               "stderr": (r.stderr or r.stdout)[-400:]})
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    out = {"ok": not issues, "root": str(root), "issues": issues, "count": len(issues)}
    if getattr(args, "state", None):
        write_json(_sd(args) / "portability.json", out)
    return emit(out, 0 if not issues else 1)


def cmd_concurrency(args) -> int:
    root = _root(args)
    tmp = Path(tempfile.mkdtemp(prefix="sw-concurrency-"))
    try:
        a, b = tmp / "state-a", tmp / "state-b"
        procs = []
        for sd, name in ((a, "A"), (b, "B")):
            procs.append(subprocess.Popen([sys.executable, "bin/sw", "state", "init", "--state", str(sd), "--project", name],
                                          cwd=str(root), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True))
        rcs = [p.wait() for p in procs]
        procs = []
        for sd, name in ((a, "A"), (b, "B")):
            procs.append(subprocess.Popen([sys.executable, "bin/sw", "state", "note", "--state", str(sd), "--text", f"note-{name}"],
                                          cwd=str(root), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True))
        rcs2 = [p.wait() for p in procs]
        ok = all(rc == 0 for rc in rcs + rcs2) and (a / "state.json").is_file() and (b / "state.json").is_file()
        ta = read_json(a / "state.json", {}) or {}
        tb = read_json(b / "state.json", {}) or {}
        ok = ok and ta.get("project") == "A" and tb.get("project") == "B"
        return emit({"ok": ok, "state_a": str(a), "state_b": str(b), "rcs": rcs + rcs2}, 0 if ok else 1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


# ---------------------------------------------------------------- parser

def add_parsers(sub) -> None:
    def add(name, help_text, subcmd, specs):
        p = sub.add_parser(name, help=help_text)
        ss = p.add_subparsers(dest=subcmd, required=True)
        for spec in specs:
            q = ss.add_parser(spec["name"])
            for a in spec.get("args", []):
                q.add_argument(*a[0], **a[1])
            q.set_defaults(func=dispatch)
        p.set_defaults(func=dispatch)
        return p

    add("requirements", "用户需求入口：intake/complete/confirm/show", "requirements_cmd", [
        {"name": "intake", "args": [(("--state",), {"required": True}), (("--text",), {"default": ""}),
                                    (("--input-file",), {"dest": "input_file", "default": ""}), (("--out",), {"default": ""})]},
        {"name": "complete", "args": [(("--state",), {"required": True}), (("--text",), {"default": ""}),
                                      (("--input-file",), {"dest": "input_file", "default": ""})]},
        {"name": "confirm", "args": [(("--state",), {"required": True}), (("--by",), {"default": "user"}),
                                     (("--receipt",), {"default": ""})]},
        {"name": "show", "args": [(("--state",), {"required": True})]},
    ])
    add("traceability", "需求追踪矩阵：init/link/check/list", "traceability_cmd", [
        {"name": "init", "args": [(("--state",), {"required": True}), (("--requirements-file",), {"dest": "requirements_file", "default": ""})]},
        {"name": "link", "args": [(("--state",), {"required": True}), (("--req",), {"required": True}),
                                  (("--task",), {"default": ""}), (("--artifact",), {"default": ""}), (("--evidence",), {"default": ""})]},
        {"name": "check", "args": [(("--state",), {"required": True}), (("--root",), {"default": ""})]},
        {"name": "list", "args": [(("--state",), {"required": True})]},
    ])
    add("process", "流程检查清单：init/mark/check/list", "process_cmd", [
        {"name": "init", "args": [(("--state",), {"required": True})]},
        {"name": "mark", "args": [(("--state",), {"required": True}), (("--stage",), {"required": True}),
                                  (("--evidence",), {"default": ""}), (("--status",), {"default": "done"}),
                                  (("--root",), {"default": ""})]},
        {"name": "check", "args": [(("--state",), {"required": True}), (("--root",), {"default": ""})]},
        {"name": "list", "args": [(("--state",), {"required": True})]},
    ])
    add("feature", "特性矩阵：init/add/check/list", "feature_cmd", [
        {"name": "init", "args": [(("--state",), {"required": True})]},
        {"name": "add", "args": [(("--state",), {"required": True}), (("--id",), {"required": True}), (("--name",), {"required": True}),
                                 (("--implementation",), {"required": True}), (("--test",), {"required": True}),
                                 (("--evidence",), {"required": True}), (("--main-flow",), {"dest": "main_flow", "required": True})]},
        {"name": "check", "args": [(("--state",), {"required": True}), (("--file",), {"default": ""}),
                                   (("--root",), {"default": ""})]},
        {"name": "list", "args": [(("--state",), {"required": True})]},
    ])
    add("substance", "反偷懒/反形式化审计", "substance_cmd", [
        {"name": "audit", "args": [(("--root",), {"default": ""}), (("--state",), {"default": ""}), (("--out",), {"default": ""})]},
    ])
    add("decision", "关键因素决策卡：request/answer/list/check", "decision_cmd", [
        {"name": "request", "args": [(("--state",), {"required": True}), (("--id",), {"required": True}),
                                     (("--question",), {"required": True}), (("--options",), {"required": True}),
                                     (("--impact",), {"required": True}), (("--critical",), {"action": "store_true"})]},
        {"name": "answer", "args": [(("--state",), {"required": True}), (("--id",), {"required": True}),
                                    (("--answer",), {"required": True}), (("--by",), {"default": "user"})]},
        {"name": "list", "args": [(("--state",), {"required": True})]},
        {"name": "check", "args": [(("--state",), {"required": True})]},
    ])
    add("rca", "根因/相似案例/举一反三：record/list/check", "rca_cmd", [
        {"name": "record", "args": [(("--state",), {"required": True}), (("--id",), {"required": True}),
                                    (("--target",), {"required": True}), (("--target-type",), {"dest": "target_type", "default": "defect"}),
                                    (("--root-cause",), {"dest": "root_cause", "required": True}), (("--similar",), {"required": True}),
                                    (("--generalization",), {"required": True}), (("--actions",), {"required": True}),
                                    (("--evidence",), {"required": True}), (("--root",), {"default": ""})]},
        {"name": "list", "args": [(("--state",), {"required": True})]},
        {"name": "check", "args": [(("--state",), {"required": True}), (("--root",), {"default": ""})]},
    ])
    add("adlc", "ADLC 调优循环检查", "adlc_cmd", [
        {"name": "check", "args": [(("--state",), {"required": True})]},
    ])
    add("completion", "完成闸门：需求/追踪/流程/特性/ADLC/反形式化/RCA/质量", "completion_cmd", [
        {"name": "check", "args": [(("--state",), {"required": True}), (("--root",), {"default": ""})]},
    ])
    add("entry", "用户需求即入口", "entry_cmd", [
        {"name": "show", "args": []},
        {"name": "start", "args": [(("--state",), {"required": True}), (("--text",), {"default": ""}),
                                   (("--input-file",), {"dest": "input_file", "default": ""})]},
    ])
    add("seal", "外部校验器：create/verify", "seal_cmd", [
        {"name": "create", "args": [(("--root",), {"required": True}), (("--out",), {"required": True})]},
        {"name": "verify", "args": [(("--root",), {"required": True}), (("--pin",), {"required": True})]},
    ])
    add("usage", "实际 token/花费用量：import/show", "usage_cmd", [
        {"name": "import", "args": [(("--state",), {"required": True}), (("--file",), {"required": True}), (("--spend",), {"type": float, "default": 0.0})]},
        {"name": "show", "args": [(("--state",), {"required": True})]},
    ])
    add("portability", "可移植性检查：复制到随机目录跑 selfcheck/tests + 扫描绝对路径", "portability_cmd", [
        {"name": "check", "args": [(("--root",), {"default": ""}), (("--state",), {"default": ""})]},
    ])
    add("concurrency", "并发检查：共享只读核心 + 独立状态", "concurrency_cmd", [
        {"name": "check", "args": [(("--root",), {"default": ""})]},
    ])
    add("quality", "质量硬底线检查", "quality_cmd", [
        {"name": "check", "args": [(("--state",), {"required": True}), (("--root",), {"default": ""})]},
    ])


def dispatch(args) -> int:
    cmd = getattr(args, "cmd", "")
    table = {
        "requirements": cmd_requirements,
        "traceability": cmd_traceability,
        "process": cmd_process,
        "feature": cmd_feature,
        "substance": cmd_substance,
        "decision": cmd_decision,
        "rca": cmd_rca,
        "adlc": cmd_adlc,
        "completion": cmd_completion,
        "entry": cmd_entry,
        "seal": cmd_seal,
        "usage": cmd_usage,
        "portability": cmd_portability,
        "concurrency": cmd_concurrency,
        "quality": cmd_quality,
    }
    fn = table.get(cmd)
    if fn is None:
        return emit({"ok": False, "error": f"未知治理命令：{cmd}"}, 2)
    return fn(args)
