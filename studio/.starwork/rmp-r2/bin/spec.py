#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""交付物契约 → 判据 → 冻结。

$E$ 的唯一操作性定义是「提示词能不能稳定产出合格交付物」：

    E_Y(p; X) = E_{y ~ M(p,X)}[ Q_Y(y) ]

所以判据必须定义在交付物上。本模块负责：

  derive   从 output-spec.json 机械派生 criteria.json（程序做的反推，不是模型编的）
  audit    校验契约与判据是否成形，算 rho_C0，给出 FULL/DERIVED/REFUSE 判决
  check    用一个交付物样本跑机械条款，得到 Q_Y(y) 的分
  freeze   把判据哈希锁进 criteria.lock.json（run 内不可改）；
           默认 confirm=True —— 冻结即确认，把 derived 的临时判据转正

用法
  python spec.py audit
  python spec.py derive
  python spec.py freeze
  python spec.py check --artifact sample.md
退出码  0=通过/成形  1=有问题  2=输入错误  3=拒绝执行
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
SPEC = RUN / "output-spec.json"
CRITERIA = RUN / "criteria.json"
LOCK = RUN / "criteria.lock.json"

CARRIERS = {"markdown", "json", "code", "table", "prose", "text"}
MEASURES = {"chars", "words", "lines", "sections"}
OPS = {"<=", ">=", "=="}
JUDGES = {"program", "model", "exec"}


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def read_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8")), None
    except FileNotFoundError:
        return None, f"缺少 {path.name}"
    except json.JSONDecodeError as exc:
        return None, f"{path.name} JSON 语法错误：{exc}"


def sha(o) -> str:
    s = json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]


def _issue(code: str, span: str, msg: str) -> dict:
    return {"code": code, "span": span, "msg": msg}


# ---------------------------------------------------------------- 契约校验

def validate_spec(s: dict) -> tuple:
    errs: list = []
    warns: list = []
    if not isinstance(s, dict):
        return [_issue("Y.ROOT", "$", "契约必须是对象")], warns
    if s.get("carrier") not in CARRIERS:
        errs.append(_issue("Y.CARRIER", "carrier", f"载体须为 {sorted(CARRIERS)} 之一"))
    if not isinstance(s.get("sections", []), list):
        errs.append(_issue("Y.SECTIONS", "sections", "必须是字符串数组"))
    for key in ("include", "exclude"):
        arr = s.get(key, [])
        if not isinstance(arr, list):
            errs.append(_issue("Y.LIST", key, "必须是数组"))
            continue
        for i, c in enumerate(arr):
            span = f"{key}[{i}]"
            if not isinstance(c, dict):
                errs.append(_issue("Y.CLAUSE", span, "必须是对象"))
                continue
            if not c.get("name"):
                errs.append(_issue("Y.CLAUSE", f"{span}.name", "缺少 name"))
            pat = c.get("pattern")
            if not isinstance(pat, str) or not pat:
                errs.append(_issue("Y.CLAUSE", f"{span}.pattern", "缺少 pattern"))
                continue
            try:
                re.compile(pat)
            except re.error as exc:
                errs.append(_issue("Y.REGEX", f"{span}.pattern", f"正则无法编译：{exc}"))
    for i, m in enumerate(s.get("measures", [])):
        span = f"measures[{i}]"
        if not isinstance(m, dict):
            errs.append(_issue("Y.CLAUSE", span, "必须是对象"))
            continue
        if m.get("name") not in MEASURES:
            errs.append(_issue("Y.MEASURE", f"{span}.name", f"须为 {sorted(MEASURES)} 之一"))
        if m.get("op") not in OPS:
            errs.append(_issue("Y.MEASURE", f"{span}.op", f"须为 {sorted(OPS)} 之一"))
        if not isinstance(m.get("value"), (int, float)):
            errs.append(_issue("Y.MEASURE", f"{span}.value", "必须是数值"))
    total = (
        len(s.get("sections", []) or [])
        + len(s.get("include", []) or [])
        + len(s.get("exclude", []) or [])
        + len(s.get("measures", []) or [])
    )
    if total == 0:
        errs.append(_issue("Y.EMPTY", "$", "契约里没有任何可检条款，等于没定义交付物"))
    if not (s.get("exclude") or []):
        warns.append(_issue("WY.NO_EXCLUDE", "exclude", "没有禁含条款，存在 Goodhart 风险（模型会往盲区优化）"))
    return errs, warns


# ---------------------------------------------------------------- 反推

def derive(s: dict) -> dict:
    """从契约机械派生判据。纯函数，不调模型。"""
    crit: list = []
    n = 0

    def add(name: str, clause: str, weight, judge_artifact="program", support=None):
        nonlocal n
        n += 1
        crit.append(
            {
                "id": f"c{n}",
                "name": name,
                "clause": clause,
                "judge_artifact": judge_artifact,
                "judge_prompt": "model",
                "weight": weight,
                "provisional": True,
                # support：这条判据读哪些槽位。null = 未声明，按记录里的 slot 回退
                "support": support,
            }
        )

    for i, sec in enumerate(s.get("sections", []) or []):
        add(f"交付物含章节「{sec}」", f"sections[{i}]", 1)
    for i, c in enumerate(s.get("include", []) or []):
        add(c.get("name", ""), f"include[{i}]", c.get("weight", 1))
    for i, c in enumerate(s.get("exclude", []) or []):
        add(c.get("name", ""), f"exclude[{i}]", c.get("weight", 1))
    for i, m in enumerate(s.get("measures", []) or []):
        add(f"{m.get('name')} {m.get('op')} {m.get('value')}", f"measures[{i}]", m.get("weight", 1))

    total = sum(c["weight"] for c in crit) or 1
    for c in crit:
        c["weight"] = round(c["weight"] / total, 4)
    return {
        "version": 1,
        "frozen": False,
        "source": "derived",
        "spec": "run/output-spec.json",
        "spec_hash": sha(s),
        "criteria": crit,
    }


# ---------------------------------------------------------------- 审计

def rho(criteria: dict) -> float:
    cs = criteria.get("criteria", [])
    total = sum(c.get("weight", 0) for c in cs) or 1
    mech = sum(c.get("weight", 0) for c in cs if c.get("judge_artifact") == "program")
    return round(mech / total, 4)


def audit(spec, criteria) -> dict:
    spec_errs, spec_warns = ([], [])
    if spec is not None:
        spec_errs, spec_warns = validate_spec(spec)

    issues = list(spec_errs)
    warns = list(spec_warns)
    crit_errs: list = []

    if criteria is not None:
        cs = criteria.get("criteria")
        if not isinstance(cs, list) or not cs:
            crit_errs.append(_issue("J.EMPTY", "criteria", "判据为空"))
            cs = []
        for i, c in enumerate(cs):
            span = f"criteria[{i}]"
            if c.get("judge_artifact") not in JUDGES:
                crit_errs.append(_issue("J.JUDGE", f"{span}.judge_artifact", f"须为 {sorted(JUDGES)} 之一"))
            if not isinstance(c.get("weight"), (int, float)) or c.get("weight", 0) <= 0:
                crit_errs.append(_issue("J.WEIGHT", f"{span}.weight", "权重必须为正数"))
            ref = c.get("clause")
            if ref and spec is not None:
                head = ref.split("[")[0]
                if head not in ("sections", "include", "exclude", "measures"):
                    crit_errs.append(_issue("J.CLAUSE", f"{span}.clause", f"引用不存在的条款类型：{head}"))
            if c.get("judge_artifact") == "program" and not ref:
                crit_errs.append(_issue("J.NO_CLAUSE", span, "机械判据必须引用契约条款"))
            sup = c.get("support", None)
            if sup is not None and not (isinstance(sup, list) and all(isinstance(x, str) for x in sup)):
                crit_errs.append(_issue("J.SUPPORT", f"{span}.support", "support 必须是槽位名数组或 null"))
    # 契约-判据一致性：derive 时记下的 spec_hash 对不上，说明 output-spec.json
    # 被绕过 spec.py import 直接改过（任何 harness 都能被这一条查出来）
    if spec is not None and criteria is not None:
        want = criteria.get("spec_hash")
        if isinstance(want, str) and want and sha(spec) != want:
            crit_errs.append(
                _issue(
                    "J.SPEC_DRIFT",
                    "spec_hash",
                    "契约与判据记录的 spec_hash 不一致（契约被外部改过）",
                )
            )

    issues += crit_errs

    r = rho(criteria) if criteria else 0.0
    has_spec = spec is not None and not spec_errs
    has_crit = criteria is not None and not crit_errs

    if has_spec and has_crit:
        verdict = "FULL"
    elif has_spec and criteria is None:
        verdict = "DERIVED"  # 可反推，待确认
    elif criteria is not None and r == 0:
        verdict = "REFUSE"
        issues.append(
            _issue(
                "J.NO_ANCHOR",
                "$",
                "判据里没有任何机械锚点（rho_C0 = 0）且无交付物契约：E 会完全由模型自评，等于没有外部锚",
            )
        )
    elif criteria is not None:
        verdict = "CRITERIA_ONLY"
    else:
        verdict = "REFUSE"
        issues.append(_issue("Y.MISSING", "$", "既没有交付物契约，也没有判据"))

    frozen = bool((criteria or {}).get("frozen"))
    stop_set = [
        c["id"] for c in (criteria or {}).get("criteria", []) if not c.get("provisional")
    ]
    return {
        "verdict": verdict,
        "rho_C0": r,
        "frozen": frozen,
        "spec_ok": has_spec,
        "criteria_ok": has_crit,
        "stop_set": stop_set,
        "issues": issues,
        "warnings": warns,
        "questions": _questions(verdict),
    }


def _questions(verdict: str) -> list:
    if verdict == "REFUSE":
        return [
            "最终产物是什么载体（markdown / json / 代码 / 表格 / 散文）？",
            "合格的产物必须包含哪些部分、不允许出现什么？",
            "有没有一个你认为合格的真实样本，或一个明确不合格的样本？",
        ]
    if verdict == "DERIVED":
        return ["已按契约反推出判据草稿，请先确认 run/criteria.json，再冻结。"]
    if verdict == "CRITERIA_ONLY":
        return ["判据有了但没有交付物契约，建议补一份，否则结构类条款无法机检。"]
    return []


# ---------------------------------------------------------------- 交付物检查

def _count_sections(text: str) -> int:
    return len(re.findall(r"(?m)^#{1,6}\s+\S", text))


def measure(text: str, name: str) -> float:
    if name == "chars":
        return len(text)
    if name == "words":
        return len(re.findall(r"\S+", text))
    if name == "lines":
        return len([ln for ln in text.splitlines() if ln.strip()])
    if name == "sections":
        return _count_sections(text)
    raise ValueError(name)


def check_artifact(spec: dict, criteria: dict, text: str) -> dict:
    """按机械条款给一个交付物样本打分。只跑 judge_artifact == program 的条款。"""
    rows = []
    for c in criteria.get("criteria", []):
        if c.get("judge_artifact") != "program":
            continue
        ref = c.get("clause") or ""
        head = ref.split("[")[0]
        idx = int(ref.split("[")[1].rstrip("]")) if "[" in ref else 0
        ok = False
        detail = ""
        if head == "sections":
            name = (spec.get("sections") or [])[idx]
            ok = bool(re.search(rf"(?m)^(?:#{{1,6}}\s*)?{re.escape(name)}", text))
            detail = f"章节「{name}」{'存在' if ok else '缺失'}"
        elif head == "include":
            cl = (spec.get("include") or [])[idx]
            cnt = len(re.findall(cl["pattern"], text, flags=re.MULTILINE))
            need = cl.get("min", 1)
            ok = cnt >= need
            detail = f"命中 {cnt} 次，要求 ≥ {need}"
        elif head == "exclude":
            cl = (spec.get("exclude") or [])[idx]
            cnt = len(re.findall(cl["pattern"], text, flags=re.MULTILINE))
            ok = cnt == 0
            detail = f"命中 {cnt} 次，要求 0"
        elif head == "measures":
            cl = (spec.get("measures") or [])[idx]
            val = measure(text, cl["name"])
            op, lim = cl["op"], cl["value"]
            ok = {"<=": val <= lim, ">=": val >= lim, "==": val == lim}[op]
            detail = f"{cl['name']} = {val}，要求 {op} {lim}"
        rows.append({"id": c["id"], "name": c["name"], "ok": ok, "detail": detail, "weight": c["weight"]})

    total = sum(r["weight"] for r in rows) or 1
    score = round(sum(r["weight"] for r in rows if r["ok"]) / total, 4)
    return {
        "ok": all(r["ok"] for r in rows) if rows else False,
        "score": score,
        "checked": len(rows),
        "rows": rows,
    }


# ---------------------------------------------------------------- 冻结

def write_spec(data: dict) -> dict:
    """校验并写入交付物契约。agent 不直接编辑 run/output-spec.json。"""
    errs, warns = validate_spec(data)
    if errs:
        return {"ok": False, "issues": errs}
    SPEC.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {"ok": True, "path": str(SPEC), "warnings": warns}


def freeze(criteria: dict, round_no: int = 0, confirm: bool = True) -> dict:
    criteria = dict(criteria)
    criteria["frozen"] = True
    if confirm:
        # 冻结 = 用户确认：derived 的临时判据转正，才进停机集（v2 §9）。
        # 不做这一步，score.py 的 stop_set 永远为空，停机条件①无法计算。
        criteria["criteria"] = [
            dict(c, provisional=False) for c in criteria.get("criteria", [])
        ]
    CRITERIA.write_text(json.dumps(criteria, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    lock = {"hash": sha(criteria), "round": round_no}
    LOCK.write_text(json.dumps(lock, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return lock


def lock_hash() -> str | None:
    if not LOCK.exists():
        return None
    try:
        return json.loads(LOCK.read_text(encoding="utf-8")).get("hash")
    except json.JSONDecodeError:
        return None


def drift() -> str | None:
    """判据与锁不一致时返回当前哈希，否则 None。"""
    if not CRITERIA.exists():
        return None
    want = lock_hash()
    if want is None:
        return None
    try:
        cur = json.loads(CRITERIA.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return "invalid"
    got = sha(cur)
    return None if got == want else got


# ---------------------------------------------------------------- CLI

def main(argv: list) -> None:
    cmd = argv[1] if len(argv) > 1 else "audit"
    spec, spec_err = read_json(SPEC)
    criteria, crit_err = read_json(CRITERIA)

    if cmd == "audit":
        if spec_err and crit_err:
            emit(
                {
                    "verdict": "REFUSE",
                    "rho_C0": 0.0,
                    "issues": [_issue("Y.MISSING", "$", spec_err), _issue("J.MISSING", "$", crit_err)],
                    "questions": _questions("REFUSE"),
                },
                3,
            )
        res = audit(spec, criteria)
        code = {"FULL": 0, "DERIVED": 1, "CRITERIA_ONLY": 1, "REFUSE": 3}[res["verdict"]]
        if res["verdict"] == "FULL" and res["issues"]:
            code = 1
        emit(res, code)
        return

    if cmd == "import":
        src = None
        i = 2
        while i < len(argv):
            if argv[i] == "--file" and i + 1 < len(argv):
                src = Path(argv[i + 1])
                i += 2
            else:
                emit({"ok": False, "error": f"无法识别的参数：{argv[i]}"}, 2)
                return
        if src is None:
            emit({"ok": False, "error": "用法：spec.py import --file output-spec.json"}, 2)
            return
        try:
            data = json.loads(src.read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError) as exc:
            emit({"ok": False, "error": str(exc)}, 2)
            return
        res = write_spec(data)
        if not res["ok"]:
            emit({"ok": False, "error": "契约不合法，未写入", "issues": res["issues"]}, 1)
        res["next"] = "bin/spec.py audit → derive → freeze"
        emit(res)
        return

    if cmd == "derive":
        if spec_err:
            emit({"ok": False, "error": spec_err}, 2)
        errs, _ = validate_spec(spec)
        if errs:
            emit({"ok": False, "error": "契约不合法", "issues": errs}, 1)
        out = derive(spec)
        CRITERIA.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        emit(
            {
                "ok": True,
                "file": str(CRITERIA),
                "criteria": len(out["criteria"]),
                "rho_C0": rho(out),
                "provisional": True,
                "next": "人工确认后运行 spec.py freeze",
            }
        )
        return

    if cmd == "freeze":
        if crit_err:
            emit({"ok": False, "error": crit_err}, 2)
        res = audit(spec, criteria)
        if res["verdict"] == "REFUSE":
            emit({"ok": False, "error": "拒绝冻结：没有机械锚点", "audit": res}, 3)
        lock = freeze(criteria, 0)
        emit({"ok": True, "locked": lock, "rho_C0": res["rho_C0"], "verdict": res["verdict"]})
        return

    if cmd == "check":
        art = None
        for i, a in enumerate(argv):
            if a == "--artifact" and i + 1 < len(argv):
                art = Path(argv[i + 1])
        if art is None or not art.exists():
            emit({"ok": False, "error": "需要 --artifact FILE"}, 2)
        if spec_err or crit_err:
            emit({"ok": False, "error": spec_err or crit_err}, 2)
        res = check_artifact(spec, criteria, art.read_text(encoding="utf-8"))
        emit(res, 0 if res["ok"] else 1)
        return

    emit({"ok": False, "error": f"未知命令：{cmd}"}, 2)


if __name__ == "__main__":
    main(sys.argv)
