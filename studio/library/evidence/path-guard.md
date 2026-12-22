# 代码库条目证据：path_guard

- 条目：`library/entries/path_guard.py`
- 来源：自建（self-built）
- 许可证：internal（随本项目分发）
- 版本：0.1.0
- 用途：工作区/项目路径隔离，防止越界读取或修改。
- 适用判断：仅当需要校验目标路径是否位于授权根目录内时使用；不用于权限系统替代品。
- 验证命令与结果（首版记录）：

```bash
python3 library/entries/path_guard.py /tmp/root /tmp/root/child
# 期望退出码 0，ok=true

python3 library/entries/path_guard.py /tmp/root /tmp/other
# 期望退出码 1，ok=false
```

- 已知限制：基于路径解析的静态检查，不替代操作系统沙箱；符号链接按解析后的真实路径判断。
