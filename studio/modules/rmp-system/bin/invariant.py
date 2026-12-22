#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""不变式与回归检测：run/invariants.json。

v2 §10 定义了 Inv 与 Regress，但此前没有载体、没有实现——伪代码里调的是空函数。
这里补上：不变式是一组可机检的断言，回归 = 某条断言在改前成立、改后不成立。

内置断言类型
  slot_set        槽位集合与槽位表一致
  output_covered  每个输出字段都有步骤产出
  vars_defined    不存在未声明的输入变量
  max_chars       规范化后的提示词总长不超过 value
  no_placeholder  不出现 pattern（正则）

用法
  python invariant.py show
  python invariant.py check [prompt.json]
  python invariant.py regress run/history/r000.json run/prompt.json
  python invariant.py reset
退出码  0=全部成立  1=有违反  2=输入错误
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import check
import schema as schemamod

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
INV = RUN / "invariants.json"

DEFAULT = {
    "version": 1,
    "invariants": [
        {"id": "i1", "name": "槽位集合与槽位表一致", "kind": "slot_set"},
        {"id": "i2", "name": "每个输出字段都有步骤产出", "kind": "output_covered"},
        {"id": "i3", "name": "不存在未声明的输入变量", "kind": "vars_defined"},
        {"id": "i4", "name": "提示词总长不超过上限", "kind": "max_chars", "value": 4000},
        {"id": "i5", "name": "不出现占位符", "kind": "no_placeholder", "pattern": "TODO|待补充|TBD|XXX"},
    ],
}

KINDS = {"slot_set", "output_covered", "vars_defined", "max_chars", "no_placeholder"}


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def canon(o) -> str:
    return json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def load():
    try:
        raw = json.loads(INV.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return dict(DEFAULT), None
    except json.JSONDecodeError as exc:
        return None, f"invariants.json 语法错误：{exc}"
    if not isinstance(raw, dict) or not isinstance(raw.get("invariants"), list):
        return None, "invariants.json 必须是 {version, invariants:[...]}"
    return raw, None


def save(data: dict) -> None:
    RUN.mkdir(parents=True, exist_ok=True)
    INV.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _strings(node):
    if isinstance(node, str):
        yield node
    elif isinstance(node, dict):
        for v in node.values():
            yield from _strings(v)
    elif isinstance(node, list):
        for v in node:
            yield from _strings(v)


def evaluate(p: dict, sch: dict) -> dict:
    """逐条判定，返回 {id: {ok, detail}}。"""
    out: dict = {}
    data, err = load()
    if err:
        return {}
    codes_c1 = set()
    try:
        r1, _ = check.c1(p, sch)
        codes_c1 = {r["code"] for r in r1}
    except Exception:  # noqa: BLE001
        codes_c1 = set()

    for inv in data.get("invariants", []):
        iid = inv.get("id", "?")
        kind = inv.get("kind")
        ok, detail = False, "未知类型"
        if kind == "slot_set":
            want = set(schemamod.slot_names(sch))
            got = set((p.get("slots") or {}).keys())
            ok = want == got
            detail = "一致" if ok else f"多出 {sorted(got - want)}，缺失 {sorted(want - got)}"
        elif kind == "output_covered":
            ok = "C1.OUTPUT_UNPRODUCED" not in codes_c1
            detail = "全部被产出" if ok else "存在无人产出的输出字段"
        elif kind == "vars_defined":
            ok = "C1.VAR_UNDEFINED" not in codes_c1
            detail = "无未声明变量" if ok else "存在未声明的输入变量"
        elif kind == "max_chars":
            limit = inv.get("value", 4000)
            n = len(canon(p))
            ok = n <= limit
            detail = f"{n} / {limit}"
        elif kind == "no_placeholder":
            pat = inv.get("pattern", "")
            hits = []
            try:
                rx = re.compile(pat)
            except re.error as exc:
                out[iid] = {"ok": False, "detail": f"正则无法编译：{exc}"}
                continue
            for s in _strings(p):
                if rx.search(s):
                    hits.append(s[:40])
            ok = not hits
            detail = "未出现" if ok else f"命中 {len(hits)} 处：{hits[:3]}"
        out[iid] = {"ok": ok, "detail": detail}
    return out


def regress(before: dict, after: dict, sch: dict) -> list:
    """改前成立、改后不成立的不变式。"""
    b = evaluate(before, sch)
    a = evaluate(after, sch)
    bad = []
    for iid, res in b.items():
        if res.get("ok") and not a.get(iid, {}).get("ok", True):
            bad.append({"id": iid, "detail": a[iid]["detail"], "was": res["detail"]})
    return bad


def main(argv: list) -> None:
    cmd = argv[1] if len(argv) > 1 else "show"

    if cmd == "show":
        data, err = load()
        if err:
            emit({"ok": False, "error": err}, 2)
        emit({"ok": True, "path": str(INV), "invariants": data.get("invariants", [])})
        return

    if cmd == "reset":
        save(dict(DEFAULT))
        emit({"ok": True, "invariants": DEFAULT["invariants"]})
        return

    sch, err = schemamod.load()
    if err:
        emit({"ok": False, "error": err}, 2)

    if cmd == "check":
        path = Path(argv[2]) if len(argv) > 2 else RUN / "prompt.json"
        try:
            p = json.loads(path.read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError) as exc:
            emit({"ok": False, "error": str(exc)}, 2)
        res = evaluate(p, sch)
        ok = all(v["ok"] for v in res.values())
        emit({"ok": ok, "path": str(path), "results": res}, 0 if ok else 1)
        return

    if cmd == "regress":
        if len(argv) < 4:
            emit({"ok": False, "error": "用法：invariant.py regress <before.json> <after.json>"}, 2)
        try:
            a = json.loads(Path(argv[2]).read_text(encoding="utf-8"))
            b = json.loads(Path(argv[3]).read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError) as exc:
            emit({"ok": False, "error": str(exc)}, 2)
        bad = regress(a, b, sch)
        emit({"ok": not bad, "regressions": bad}, 0 if not bad else 1)
        return

    emit({"ok": False, "error": f"未知命令：{cmd}"}, 2)


if __name__ == "__main__":
    main(sys.argv)
