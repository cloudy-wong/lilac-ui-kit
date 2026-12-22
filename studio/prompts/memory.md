# 上下文、记忆与渐进加载

## 渐进加载

- 先读 `starwork.json`、`ENTRY.md` 与 `prompts/index.json`，再按任务需要加载模块；每次加载写 `trace kind=load`。
- 大需求用 `plugins/requirements-loader/loader.py`：`chunk` 切割分类建索引，`search` 找相关片段，`load` 只读需要的片段。
- 上下文增长时用摘要/压缩（compaction）与结构化笔记；保留来源与可复核证据，不丢弃关键约束。

## 子代理隔离边界

- 子代理适合广度优先、可并行的检索或调查；隔离上下文并把结论摘要回传主上下文。
- 不要过度使用子代理；不要让其各自做出未记录的隐含决策，以免合并出互相矛盾的产物。
- 合并前检查冲突与重复；有冲突时回到证据裁决。

## 记忆

采用“写—管—读”（write–manage–read）循环，并与感知/行动耦合：

- **形式记忆**（记忆基质/substrate）：记忆以什么形式存在，如外部文件中的 text-record、structured-store、index；
- **功能记忆**（认知机制/cognitive mechanism）：working / episodic / semantic / procedural；
- **主体（subject）**：agent / user。

操作覆盖：存储与索引、加载与检索、更新与刷新、压缩与摘要、遗忘与保留。

```bash
python3 bin/sw memory write --state .starwork --key <key> --content "<文本>" --function episodic --form text-record --subject agent --tags <a,b>
python3 bin/sw memory read --state .starwork --key <key>
python3 bin/sw memory list --state .starwork --function semantic
python3 bin/sw memory forget --state .starwork --key <key>
```

不让记忆替代权威文件；记忆内容要标明来源与时间，可重建、可审计。
