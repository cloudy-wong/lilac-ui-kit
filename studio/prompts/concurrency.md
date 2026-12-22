# 并发、共享只读核心与可移植性

## 多会话同时使用

- 共享只读核心：`bin/sw`、`bin/governance.py`、`prompts/`、`plugins/`、`modules/`、`config/`、`templates/`、`library/` 等核心文件在运行期只读共享。
- 每会话/项目独立状态与输出：使用不同的 `--state` 与输出目录；A/B 同时生产互不污染。
- 共享注册表（代码库、插件、版本）使用文件锁、原子写与版本固定；运行中的项目不随共享注册表变化而漂移。
- 多个会话可以同时打开同一个 StarWork 项目；不写核心、不共享可变状态、不互相覆盖状态/输出。

```bash
python3 bin/sw concurrency check --root .
python3 bin/sw portability check --root . --state .starwork
```

## 项目隔离

- 每个输出文件夹视为一个项目/工作区；一个项目未经用户允许无权读取、访问、修改其他文件夹。
- `workspace create/list/show/guard` 与 `path_guard` 拒绝越界；预检也会检查授权范围。
- 读隔离同时依赖 harness/OS 权限与沙箱；部署时配置只读/ACL。

## 可移植性

- 代码中不允许绝对路径硬编码；文档使用相对路径或占位符；文件夹通过清单/相对路径引用，不依赖固定工作目录。
- `portability check` 把工作区复制到随机临时目录并运行 `selfcheck`/`tests`，同时扫描挂载根、用户主目录、盘符等绝对路径前缀。
- 外部私钥、外部 pin、外部证据由人类在受控位置持有，不写进工作区。
- Windows 适配副本同步代码/文档，但不做原生验收；必须标注未原生验证。

## D1 与 D3

- D1：`seal create` 由人类在受控环境生成外部 pin；`seal verify`、`tools/external_verify.py` 与 `adapters/dsh/readonly.py` 验证核心/锚点信任根；OS/harness 只读是部署前提；不得只靠文档披露。
- D3：`usage import` 从 DSH 会话事件等实际用量文件导入 token；预算守卫接入实际用量，不可用时 fail-closed 并停下确认；不得只靠自报。
