#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""C0/C1 机械门 —— 结构校验与交叉引用校验。纯程序，0 token。

槽位名与数量由 run/schema.json 声明，代码不假设任何具体名字；
代码只认角色：text / input_decl / procedure / output_decl / rules。

C0  结构：槽位集合（对照声明）、成员形状、类型枚举、元数、步骤 id 唯一
C1  引用：模板变量解析、out.* 产出覆盖、步骤顺序、孤儿变量

用法
  python check.py [PATH]                 默认 run/prompt.json
  python check.py --schema S.json [PATH] 换一份槽位表
退出码  0=PASS  1=REJECT  2=输入错误
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import schema as schemamod

TOKEN = re.compile(r"\{([A-Za-z_][A-Za-z0-9_.\-]*)\}")
TYPES = {"text", "string", "number", "integer", "boolean", "array", "object", "enum"}
ROOT = Path(__file__).resolve().parent.parent
DEFAULT = ROOT / "run" / "prompt.json"


def rej(code: str, span: str, msg: str) -> dict:
    return {"code": code, "span": span, "msg": msg}


def load(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8")), None
    except FileNotFoundError:
        return None, f"找不到 {path}"
    except json.JSONDecodeError as exc:
        return None, f"JSON 语法错误：{exc}"


def _extra(obj: dict, span: str, allowed: set, W: list) -> None:
    for k in sorted(set(obj) - allowed):
        W.append(rej("W0.UNKNOWN_KEY", f"{span}.{k}", "未知成员，已忽略"))


def _text(v: dict, span: str, R: list, W: list) -> None:
    _extra(v, span, {"text"}, W)
    t = v.get("text")
    if not isinstance(t, str) or not t.strip():
        R.append(rej("C0.TEXT_BODY", f"{span}.text", "必须是非空字符串"))


def _input_decl(v: dict, span: str, R: list, W: list) -> None:
    _extra(v, span, {"vars"}, W)
    vs = v.get("vars")
    if not isinstance(vs, dict):
        R.append(rej("C0.INPUT_VARS", f"{span}.vars", "必须是对象"))
        return
    for name, d in vs.items():
        s = f"{span}.vars.{name}"
        if not isinstance(d, dict):
            R.append(rej("C0.INPUT_ENTRY", s, "必须是对象"))
            continue
        _extra(d, s, {"type", "required", "desc"}, W)
        if d.get("type") not in TYPES:
            R.append(rej("C0.TYPE", f"{s}.type", f"类型须为 {sorted(TYPES)} 之一"))
        if not isinstance(d.get("required"), bool):
            R.append(rej("C0.INPUT_ENTRY", f"{s}.required", "必须是布尔值"))
        if not isinstance(d.get("desc"), str) or not d["desc"].strip():
            R.append(rej("C0.INPUT_ENTRY", f"{s}.desc", "必须是非空字符串"))


def _procedure(v: dict, span: str, R: list, W: list) -> None:
    _extra(v, span, {"steps"}, W)
    steps = v.get("steps")
    if not isinstance(steps, list) or not steps:
        R.append(rej("C0.STEPS", f"{span}.steps", "必须是非空数组"))
        return
    seen = set()
    for i, st in enumerate(steps):
        s = f"{span}.steps[{i}]"
        if not isinstance(st, dict):
            R.append(rej("C0.STEP", s, "必须是对象"))
            continue
        _extra(st, s, {"id", "text", "uses", "produces"}, W)
        sid = st.get("id")
        if not isinstance(sid, str) or not sid.strip():
            R.append(rej("C0.STEP_ID", f"{s}.id", "必须是非空字符串"))
        elif sid in seen:
            R.append(rej("C0.STEP_ID_DUP", f"{s}.id", f"id 重复：{sid}"))
        else:
            seen.add(sid)
        if not isinstance(st.get("text"), str) or not st["text"].strip():
            R.append(rej("C0.STEP_TEXT", f"{s}.text", "必须是非空字符串"))
        for key in ("uses", "produces"):
            val = st.get(key)
            if not isinstance(val, list) or any(not isinstance(x, str) for x in val):
                R.append(rej("C0.STEP_LIST", f"{s}.{key}", "必须是字符串数组"))


def _output_decl(v: dict, span: str, R: list, W: list) -> None:
    _extra(v, span, {"schema"}, W)
    sc = v.get("schema")
    if not isinstance(sc, dict) or not sc:
        R.append(rej("C0.OUTPUT_SCHEMA", f"{span}.schema", "必须是非空对象"))
        return
    for name, d in sc.items():
        s = f"{span}.schema.{name}"
        if not isinstance(d, dict):
            R.append(rej("C0.OUTPUT_FIELD", s, "必须是对象"))
            continue
        _extra(d, s, {"type", "desc"}, W)
        if d.get("type") not in TYPES:
            R.append(rej("C0.TYPE", f"{s}.type", f"类型须为 {sorted(TYPES)} 之一"))
        if not isinstance(d.get("desc"), str) or not d["desc"].strip():
            R.append(rej("C0.OUTPUT_FIELD", f"{s}.desc", "必须是非空字符串"))


def _rules(v: dict, span: str, R: list, W: list) -> None:
    _extra(v, span, {"rules"}, W)
    rs = v.get("rules")
    if not isinstance(rs, list) or not rs:
        R.append(rej("C0.RULES", f"{span}.rules", "必须是非空数组"))
        return
    for i, r in enumerate(rs):
        if not isinstance(r, str) or not r.strip():
            R.append(rej("C0.RULE", f"{span}.rules[{i}]", "必须是非空字符串"))


ROLE_CHECKS = {
    "text": _text,
    "input_decl": _input_decl,
    "procedure": _procedure,
    "output_decl": _output_decl,
    "rules": _rules,
}


def c0(p: dict, sch: dict):
    R: list = []
    W: list = []
    for k in sorted(set(p) - {"meta", "slots"}):
        W.append(rej("W0.TOP_UNKNOWN", k, "未知的顶层键，已忽略"))
    if "slots" not in p:
        return [rej("C0.SLOT_SET", "$", "缺少 slots")], W
    slots = p["slots"]
    if not isinstance(slots, dict):
        return [rej("C0.SLOT_SET", "slots", "必须是对象")], W

    declared = schemamod.slot_names(sch)
    got, want = set(slots), set(declared)
    for k in sorted(want - got):
        R.append(rej("C0.SLOT_MISSING", f"slots.{k}", "缺少槽位表声明的槽位"))
    for k in sorted(got - want):
        R.append(rej("C0.SLOT_EXTRA", f"slots.{k}", "未在槽位表声明（改结构须显式改 schema.json）"))

    for name in [n for n in declared if n in slots]:
        role = schemamod.role_of(sch, name)
        fn = ROLE_CHECKS.get(role)
        span = f"slots.{name}"
        if fn is None:
            R.append(rej("C0.ROLE_UNKNOWN", span, f"角色未知：{role}"))
            continue
        v = slots[name]
        if not isinstance(v, dict):
            R.append(rej("C0.SHAPE", span, "槽位必须是对象"))
            continue
        fn(v, span, R, W)
    return R, W


def _role_slot(p: dict, sch: dict, role: str):
    names = [n for n in schemamod.names_of_role(sch, role) if n in p["slots"]]
    return p["slots"][names[0]] if names else None


def _iter_texts(p: dict, sch: dict):
    """(span, text) 序列，按声明顺序；过程槽位由调用方单独处理顺序。"""
    for name in schemamod.slot_names(sch):
        if name not in p["slots"]:
            continue
        role = schemamod.role_of(sch, name)
        v = p["slots"][name]
        if role == "text":
            yield f"slots.{name}.text", v["text"]
        elif role == "rules":
            for i, r in enumerate(v["rules"]):
                yield f"slots.{name}.rules[{i}]", r
        elif role == "input_decl":
            for k, d in v["vars"].items():
                yield f"slots.{name}.vars.{k}.desc", d["desc"]
        elif role == "output_decl":
            for k, d in v["schema"].items():
                yield f"slots.{name}.schema.{k}.desc", d["desc"]


def c1(p: dict, sch: dict):
    R: list = []
    W: list = []
    in_decl = _role_slot(p, sch, "input_decl")
    out_decl = _role_slot(p, sch, "output_decl")
    proc = _role_slot(p, sch, "procedure")
    vars_ = set(in_decl["vars"]) if in_decl else set()
    fields = set(out_decl["schema"]) if out_decl else set()
    steps = proc["steps"] if proc else []

    # 1) 产出合法性与首次产出位置
    order: dict = {}
    produced_all = set()
    for i, st in enumerate(steps):
        span = f"steps[{i}].produces"
        for tok in st["produces"]:
            if not tok.startswith("out."):
                R.append(rej("C1.PRODUCES_FORM", span, f"产出须写成 out.<字段>，实际：{tok}"))
                continue
            f = tok[4:]
            if f not in fields:
                R.append(rej("C1.PRODUCES_UNKNOWN", span, f"输出槽位未声明字段：{f}"))
            else:
                produced_all.add(f)
                order.setdefault(f, i)

    # 2) 逐步骤解析 uses 与 text（顺序敏感）
    used = set()
    for i, st in enumerate(steps):
        for u in st["uses"]:
            span = f"steps[{i}].uses"
            if u.startswith("out."):
                f = u[4:]
                if f not in fields:
                    R.append(rej("C1.PRODUCES_UNKNOWN", span, f"输出槽位未声明字段：{f}"))
                elif order.get(f, 0) >= i:
                    R.append(rej("C1.DEP_ORDER", span, f"字段 {f} 在第 {order.get(f, 0) + 1} 步才产出"))
            elif u not in vars_:
                R.append(rej("C1.VAR_UNDEFINED", span, f"未声明的输入变量：{u}"))
            else:
                used.add(u)
        span = f"steps[{i}].text"
        for tok in TOKEN.findall(st["text"]):
            if tok.startswith("out."):
                f = tok[4:]
                if f not in fields:
                    R.append(rej("C1.PRODUCES_UNKNOWN", span, f"输出槽位未声明字段：{f}"))
                elif order.get(f, 0) >= i:
                    R.append(rej("C1.DEP_ORDER", span, f"字段 {f} 在第 {order.get(f, 0) + 1} 步才产出"))
            elif tok not in vars_:
                R.append(rej("C1.VAR_UNDEFINED", span, f"未声明的输入变量：{tok}"))
            else:
                used.add(tok)

    # 3) 其余槽位解析（顺序无关）
    for span, text in _iter_texts(p, sch):
        for tok in TOKEN.findall(text):
            if tok.startswith("out."):
                if tok[4:] not in fields:
                    R.append(rej("C1.PRODUCES_UNKNOWN", span, f"输出槽位未声明字段：{tok[4:]}"))
            elif tok not in vars_:
                R.append(rej("C1.VAR_UNDEFINED", span, f"未声明的输入变量：{tok}"))
            else:
                used.add(tok)

    # 4) 产出覆盖
    for f in sorted(fields - produced_all):
        R.append(rej("C1.OUTPUT_UNPRODUCED", f"out.{f}", "没有任何步骤产出该字段"))

    # 5) 孤儿变量
    for v in sorted(vars_ - used):
        W.append(rej("W1.VAR_ORPHAN", f"vars.{v}", "声明了但从未使用"))

    return R, W


def stats(p: dict, sch: dict) -> dict:
    canon = json.dumps(p, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    in_decl = _role_slot(p, sch, "input_decl")
    out_decl = _role_slot(p, sch, "output_decl")
    proc = _role_slot(p, sch, "procedure")
    return {
        "chars": len(canon),
        "slots": len(p["slots"]),
        "roles": {
            r: len([n for n in schemamod.names_of_role(sch, r) if n in p["slots"]]) for r in schemamod.ROLES
        },
        "vars": len(in_decl["vars"]) if in_decl else 0,
        "steps": len(proc["steps"]) if proc else 0,
        "fields": len(out_decl["schema"]) if out_decl else 0,
    }


def validate(p: dict, sch: dict) -> dict:
    R_schema = schemamod.problems(sch)
    if R_schema:
        return {"ok": False, "level": "SCHEMA", "rejects": R_schema, "warnings": [], "stats": None}
    if not isinstance(p, dict):
        return {"ok": False, "level": "ERR", "rejects": [rej("E.ROOT", "$", "根节点必须是对象")], "warnings": [], "stats": None}
    R, W = c0(p, sch)
    level = "C0"
    if not R:
        R2, W2 = c1(p, sch)
        W += W2
        level = "C1" if R2 else "PASS"
        R = R2
    return {
        "ok": not R,
        "level": level,
        "rejects": R,
        "warnings": W,
        "stats": stats(p, sch) if level != "C0" else None,
    }


def run(path: Path, schema_path: Path | None = None) -> dict:
    sch, err = schemamod.load(schema_path)
    if err:
        return {"ok": False, "level": "ERR", "error": err, "path": str(path)}
    p, err = load(path)
    if err:
        return {"ok": False, "level": "ERR", "error": err, "path": str(path)}
    res = validate(p, sch)
    res["path"] = str(path)
    return res


def emit(obj: dict, code: int) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def main(argv: list) -> None:
    schema_path = None
    rest = []
    i = 1
    while i < len(argv):
        if argv[i] == "--schema" and i + 1 < len(argv):
            schema_path = Path(argv[i + 1])
            i += 2
        elif not argv[i].startswith("--"):
            rest.append(argv[i])
            i += 1
        else:
            i += 1
    path = Path(rest[0]) if rest else DEFAULT
    res = run(path, schema_path)
    code = 0 if res.get("ok") else (2 if res["level"] == "ERR" else 1)
    emit(res, code)


if __name__ == "__main__":
    main(sys.argv)
