# 大需求加载插件（requirements-loader）

把大规模需求文本切割、分类、建索引，再按当前任务检索并只加载需要的片段；不要把全部需求一次性塞进上下文。

```bash
python3 plugins/requirements-loader/loader.py chunk --source requirements.md --out .starwork/req-index --max-chars 1200
python3 plugins/requirements-loader/loader.py search --index .starwork/req-index --query "报表 导出" --limit 3
python3 plugins/requirements-loader/loader.py load --index .starwork/req-index --id c003
python3 plugins/requirements-loader/loader.py stats --index .starwork/req-index
```

- 退出码：0=成功；1=失败；2=输入错误。
- 分类：security / reporting / performance / data / general。
- 索引与片段都落盘；加载动作应记入轨迹（`kind=load`），并只取需要的片段。
