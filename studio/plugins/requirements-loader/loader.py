#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""大需求加载插件：切割、分类、建索引、按需检索/加载。

子命令：
  chunk  --source FILE --out DIR [--max-chars 1200]
  search --index DIR --query TEXT [--category CAT] [--limit 5]
  load   --index DIR --id ID
  stats  --index DIR

退出码：0=成功；1=失败（如未知 id）；2=输入/用法错误。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import zlib
from datetime import datetime, timezone
from pathlib import Path

CATEGORY_KEYWORDS = [
    ("security", ["认证", "登录", "权限", "凭据", "安全", "加密", "audit", "token"]),
    ("reporting", ["报表", "导出", "统计", "CSV", "dashboard", "图表"]),
    ("performance", ["性能", "缓存", "延迟", "吞吐", "并发", "latency"]),
    ("data", ["数据", "存储", "迁移", "备份", "schema", "索引"]),
]


def class_scores(text: str) -> dict:
    low = text.lower()
    scores = {}
    for cat, kws in CATEGORY_KEYWORDS:
        s = 0
        for kw in kws:
            k = kw.lower()
            c = low.count(k)
            if not c:
                continue
            s += c * max(1, min(4, len(k)))
        if s:
            scores[cat] = s
    return scores


def classify_all(text: str) -> list:
    scores = class_scores(text)
    if not scores:
        return ["general"]
    top = max(scores.values())
    # 多主题交错片段：保留所有达到最高分一半以上的主题，主类标为 mixed，避免误归为单一安全类。
    primary = sorted(scores, key=lambda k: (-scores[k], k))
    if len(primary) > 1 and scores[primary[1]] * 2 >= top:
        return primary
    return [primary[0]]


def classify(text: str) -> str:
    cats = classify_all(text)
    return cats[0] if len(cats) == 1 else "mixed"


def primary_category(text: str, seed: int = 0) -> str:
    """主类别：按加权出现次数取最高；接近时按固定语义优先级与主题名稳定裁决。"""
    low = text.lower()
    scores = {}
    for cat, kws in CATEGORY_KEYWORDS:
        s = 0
        for kw in kws:
            k = kw.lower()
            c = low.count(k)
            if not c:
                continue
            s += c * max(1, min(4, len(k)))
        if s:
            scores[cat] = s
    if not scores:
        return "general"
    top = max(scores.values())
    near = sorted(cat for cat, s in scores.items() if s * 10 >= top * 9)
    if len(near) > 1:
        # 固定语义优先级：安全 > 数据 > 性能 > 报表 > 其他；同分再按主题名。
        priority = {"security": 0, "data": 1, "performance": 2, "reporting": 3, "general": 9}
        return sorted(near, key=lambda c: (-scores.get(c, 0), priority.get(c, 8), c))[0]
    return sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]


def emit(obj, code: int = 0) -> int:
    print(json.dumps(obj, ensure_ascii=False, indent=2))
    return code


def split_sections(text: str) -> list:
    lines = text.splitlines()
    secs, cur = [], {"title": "未分类", "lines": []}
    for line in lines:
        m = re.match(r"^\s{0,3}#{1,6}\s+(.+?)\s*$", line)
        if m:
            if cur["lines"]:
                secs.append(cur)
            cur = {"title": m.group(1).strip(), "lines": []}
        else:
            cur["lines"].append(line)
    if cur["lines"] or not secs:
        secs.append(cur)
    return secs


def split_long(par: str, max_chars: int) -> list:
    out, buf = [], ""
    for line in par.splitlines() or [par]:
        if not line.strip():
            continue
        if len(buf) + len(line) + 1 <= max_chars:
            buf = (buf + "\n" + line).strip()
        else:
            if buf:
                out.append(buf)
            while len(line) > max_chars:
                out.append(line[:max_chars])
                line = line[max_chars:]
            buf = line
    if buf:
        out.append(buf)
    return out


def cmd_chunk(args) -> int:
    src = Path(args.source)
    if not src.is_file():
        return emit({"ok": False, "error": f"需求文件不存在：{src}"}, 2)
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    chunks_dir = out_dir / "chunks"
    chunks_dir.mkdir(parents=True, exist_ok=True)
    max_chars = max(20, int(args.max_chars))
    text = src.read_text(encoding="utf-8")
    chunks, n = [], 0
    for sec in split_sections(text):
        title = sec["title"]
        body = "\n".join(sec["lines"]).strip()
        if not body:
            continue
        for par in re.split(r"\n\s*\n", body):
            par = par.strip()
            if not par:
                continue
            for piece in split_long(par, max_chars):
                n += 1
                cid = f"c{n:03d}"
                content = f"# {title}\n\n{piece}\n"
                (chunks_dir / f"{cid}.txt").write_text(content, encoding="utf-8")
                cats = classify_all(title + "\n" + piece)
                primary = primary_category(title + "\n" + piece, n)
                chunks.append({"id": cid, "title": title,
                               "category": primary,
                               "categories": sorted(set(cats + [primary])),
                               "mixed": len(set(cats)) > 1,
                               "chars": len(content), "file": f"chunks/{cid}.txt",
                               "sha256": hashlib.sha256(content.encode("utf-8")).hexdigest()[:16]})
    if not chunks:
        return emit({"ok": False, "error": "没有可切割的需求内容"}, 1)
    index = {"version": 1, "source": str(src), "max_chars": max_chars, "chunks": chunks}
    (out_dir / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    cats = {}
    for c in chunks:
        cats[c["category"]] = cats.get(c["category"], 0) + 1
    mixed_n = sum(1 for c in chunks if c.get("mixed"))
    return emit({"ok": True, "index": str(out_dir / "index.json"), "chunks": len(chunks),
                 "categories": cats, "mixed_chunks": mixed_n}, 0)


def _load_index(index_dir: str):
    p = Path(index_dir) / "index.json"
    if not p.is_file():
        return None, f"索引不存在：{p}"
    try:
        return json.loads(p.read_text(encoding="utf-8")), None
    except json.JSONDecodeError as exc:
        return None, f"索引无效：{exc}"


def cmd_search(args) -> int:
    index, err = _load_index(args.index)
    if err:
        return emit({"ok": False, "error": err}, 1)
    terms = [t for t in re.split(r"[\s,，。；;、]+", args.query.strip()) if t]
    if not terms:
        return emit({"ok": False, "error": "查询为空"}, 2)
    scored, base = [], Path(args.index)
    for c in index.get("chunks", []):
        cats = set(c.get("categories") or [])
        if c.get("category"):
            cats.add(c.get("category"))
        if args.category and args.category not in cats:
            continue
        text = (base / c["file"]).read_text(encoding="utf-8")
        score = 0
        for t in terms:
            if t in text or t in c.get("title", ""):
                score += 3 * len(t)
            for ch in set(t):
                if ch in text:
                    score += 1
        if score > 0:
            scored.append({"id": c["id"], "title": c["title"], "category": c["category"],
                           "categories": sorted(cats),
                           "chars": c["chars"], "file": c["file"], "score": score})
    scored.sort(key=lambda x: (-x["score"], x["id"]))
    hits = scored[: max(1, int(args.limit))]
    category_counts = {}
    for s in scored:
        for cat in s.get("categories", []):
            category_counts[cat] = category_counts.get(cat, 0) + 1
    return emit({"ok": True, "query": args.query, "hits": hits, "total_matches": len(scored),
                 "category_counts": dict(sorted(category_counts.items()))}, 0)


def cmd_load(args) -> int:
    index, err = _load_index(args.index)
    if err:
        return emit({"ok": False, "error": err}, 1)
    hit = next((c for c in index.get("chunks", []) if c.get("id") == args.id), None)
    if not hit:
        return emit({"ok": False, "error": f"未知片段 id：{args.id}"}, 1)
    p = Path(args.index) / hit["file"]
    if not p.is_file():
        return emit({"ok": False, "error": f"片段文件缺失：{hit['file']}"}, 1)
    if getattr(args, "state", ""):
        state_dir = Path(args.state)
        state_dir.mkdir(parents=True, exist_ok=True)
        row = {"at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "kind": "load",
               "msg": f"requirements.load id={args.id} chars={hit.get('chars', 0)}"}
        with (state_dir / "trace.jsonl").open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n")
    sys.stdout.write(p.read_text(encoding="utf-8"))
    return 0


def cmd_stats(args) -> int:
    index, err = _load_index(args.index)
    if err:
        return emit({"ok": False, "error": err}, 1)
    chunks = index.get("chunks", [])
    cats = {}
    for c in chunks:
        cats[c.get("category", "general")] = cats.get(c.get("category", "general"), 0) + 1
    return emit({"ok": True, "chunks": len(chunks), "chars": sum(c.get("chars", 0) for c in chunks),
                 "categories": cats, "source": index.get("source")}, 0)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="大需求加载插件：切割/分类/索引/按需检索", epilog="退出码：0=成功；1=失败；2=输入错误")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("chunk", help="把需求切割成带分类索引的片段")
    p.add_argument("--source", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--max-chars", type=int, default=1200)
    p.set_defaults(func=cmd_chunk)
    p = sub.add_parser("search", help="按查询检索相关片段（不加载全文）")
    p.add_argument("--index", required=True)
    p.add_argument("--query", required=True)
    p.add_argument("--category", default="")
    p.add_argument("--limit", type=int, default=5)
    p.set_defaults(func=cmd_search)
    p = sub.add_parser("load", help="加载指定片段原文")
    p.add_argument("--index", required=True)
    p.add_argument("--id", required=True)
    p.add_argument("--state", default="", help="可选：状态目录，用于记录 load 轨迹")
    p.set_defaults(func=cmd_load)
    p = sub.add_parser("stats", help="查看索引统计")
    p.add_argument("--index", required=True)
    p.set_defaults(func=cmd_stats)
    args = ap.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    sys.exit(main())
