# lumo-ui-kit-patch-r2 · Lumo UI Kit 第 2 轮修复补丁包

自包含、可回滚、可验证的补丁包：把 `output/lumo-ui-kit`（v1.0.0）与工作区规则升级到 v1.1.0，覆盖第 2 轮 6 项修复与工作区规则回写。采用「常规修复 + 补丁包」融合模式：补丁包承载全部净变更，经用户确认后 `apply.py` 应用到交付物与工作区，再由常规缺陷闭环完成回归、独立评审、关单与飞轮。

## 内容

| 路径 | 说明 |
|---|---|
| `manifest.json` | 补丁契约：目标路径、基线 sha256、变更清单、应用顺序、回滚信息、需求条目映射 |
| `files/` | 全部变更文件（完整新内容，相对工作区根目录的镜像路径） |
| `apply.py` | 校验基线 → 备份 → 应用 → 失败自动回滚；支持 `--dry-run` 与 `--rollback`（仅 Python 标准库） |
| `verify.py` | 应用后的验收调度：构建、单测、本地检查、浏览器测试、R2 专项验收；`--full` 追加 axe、浮层审计、截图 |
| `baseline.json` | 清理基线：215 个候选文件的相对路径、大小与 sha256 |
| `rmp/` | RMP 产物副本：P0、prompt、判据、交付物契约、运行卡、账本、需求基线 |
| `evidence/` | 补丁包自检证据：R2 验收 JSON、浏览器/axe/浮层/截图清单、应用与回滚报告、日志 |

## 变更范围（40 个文件：38 修改 + 2 新增）

- **交付物 `output/lumo-ui-kit`（36 个文件）**：文档站（`index.html`、`site/main.ts`、`site/styles.css`）、Token（`tokens/design-tokens.json`、三套主题 `modes.dark`）、主题 CSS（`src/foundations/theme.css` 暗色变量块）、明暗模式 API（`src/utils/theme.ts`）、组件（`uk-tooltip` 视口夹紧；`uk-avatar`、`uk-badge`、`uk-course-card`、`uk-upgrade-card` 白色文字改 `--uk-on-dark`）、四个示例页（通知面板、间距、明暗适配）、共享通知面板（新增 `examples/shared/notifications.ts`）、预览面板明暗切换（`examples/shared/preview.ts`、`base.css`）、测试与文档。
- **工作区规则（4 个文件）**：`templates/theme-spec.md`、`prompts/design-system.md`、`prompts/visual-qa.md`、`scripts/check_tokens.py`（新增 6 套明暗 Token 校验）。

## 修复对照

1. **主页组件演示区网格空洞**：`.demo-grid` 由固定 3 列网格改为 `columns: 3` 列流 + `break-inside: avoid`，卡片间距 20px token；≤1080px 两列、≤760px 单列。
2. **项目看板通知 A+B**：`uk-tooltip` 改为 `position: fixed` + 视口边界夹紧与上下翻面；新增共享通知面板，支持未读列表、全部已读、删除通知、添加通知内容、Esc 与点击外部关闭、关闭后焦点返回铃铛；四个示例页铃铛统一接入。
3. **课程首页四卡贴边**：`.article-grid` / `.recommend-grid` 间距 20px，`recommend-grid` 增加 20px 上间距。
4. **课程活动右栏空白**：`.ca-top-grid` 改为 `align-items: stretch`、`.ca-top-side` flex 拉伸，进度卡填满顶行高度，与下方会议卡间距 20px。
5. **明暗模式**：三主题 × 明暗 6 套语义 Token（`modes.dark.semantic`）；`data-uk-mode=light|dark|auto` + `data-uk-resolved`、`localStorage` 的 `uk-mode`、`?mode=` 覆盖；`auto` 跟随 `prefers-color-scheme`；文档站头部与示例预览面板均提供三态切换。
6. **类推修复**：渐变/深色表面文字改 `--uk-on-dark`；`--uk-header-dark-bg` 只保留给深色栏与 tooltip；暗色重算阴影/软色/底纹；布局间距收敛到 4 的倍数 token 阶梯；文档站演示卡片间距与悬浮阴影适配暗色。
7. **工作区规则回写**：设计系统/视觉 QA 提示词、主题规格模板、Token 校验脚本都固化明暗 6 套与间距阶梯规则，防止演进回退。

## 应用（需用户确认后执行）

在**工作区根目录**（即包含 `output/`、`templates/`、`prompts/`、`scripts/` 的目录）执行：

```bash
python output/lumo-ui-kit-patch-r2/apply.py --root . --dry-run   # 只校验基线
python output/lumo-ui-kit-patch-r2/apply.py --root .             # 备份 → 应用（失败自动回滚）
python output/lumo-ui-kit-patch-r2/verify.py --root .            # 构建 + 单测 + 本地检查 + 浏览器 + R2 验收
```

`--root` 缺省时按补丁包位置推断（`<root>/output/lumo-ui-kit-patch-r2` → `<root>`）。

## 回滚

```bash
python output/lumo-ui-kit-patch-r2/apply.py --root . --rollback latest
```

详见 `rollback.md`。应用前自动备份在 `<root>/.patch-backups/lumo-ui-kit-patch-r2/<UTC 时间戳>/`，回滚后逐一校验 `manifest.json` 中的 `baseline_sha256`；新增文件（`examples/shared/notifications.ts`、`tests/verify-r2.mjs`）在回滚时删除。

## 当前自检状态（应用前，基于暂存区副本）

- `npm run test:unit`：26/26 通过（含新增 6 套明暗对比度断言）。
- `scripts/check_local.py`：19/19 通过（含 `theme.*.dark.*` 6 项）。
- `node tests/browser/run-tests.mjs`：20/20 通过（含 axe 0 violations）。
- `node tests/verify-r2.mjs`：17/17 通过（间距 20px、通知 1280/1024/760 可点、6 组合对比度 AA、明暗三态与持久化、tooltip 夹紧）。
- `node tests/a11y/run-axe.mjs`：41 scans，0 violations；`node tests/visual/run-screenshots.mjs`：55 张，0 errors；浮层审计交互遮挡 0。
- `npm run build`：通过（app + lib + 类型声明）。

## 版本与兼容

- 版本：v1.0.0 → v1.1.0；主题 ID、组件 API 保持兼容；不新增运行时依赖。
- `data-uk-theme`、`uk-theme`、`?theme=` 行为不变；新增 `data-uk-mode`、`uk-mode`、`?mode=`。
- 新增文件 2 个：`examples/shared/notifications.ts`、`tests/verify-r2.mjs`。
- 无占位内容、无绝对路径；脚本仅使用 Python 标准库与既有 devDependencies（playwright-core / vite / vitest）。

## 残余风险

- Windows 本地已完成构建、单测、浏览器与 axe 验证；跨平台（macOS/Linux）与真实 Safari/Firefox 渲染未在本机验收，发布前需在目标环境复测。
- 明暗模式默认 `auto`（跟随系统）；未显式设置 `uk-mode` 时，系统为深色的用户首次打开即进入暗色。
- 暗色配色为设计推导值（Lavender 深紫墨黑 / Playful 深紫 / SaaS Blue 深海蓝），已通过 13 组语义键对比度校验，仍建议用真实页面截图与用户反馈校准观感。
