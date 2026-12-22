# 需求（第 2 轮）：由 RMP 产出可执行补丁包（本轮不直接修复）

## 背景与目标
用户针对 `output/lumo-ui-kit` 交付物（文档总览站与四个示例页）提出 6 项修复需求，并补充：通知面板可增删通知内容、修复范围同时回写工作区规则。
本轮目标不是直接修改交付物，而是由 RMP 产出一个自包含、可回滚、可验证的补丁包；后续执行补丁包即可解决用户提出的全部需求。补丁包内的具体实现细节由补丁包自行决定，本轮的验收对象是补丁包本身。
成功标准：补丁包结构完整、基线哈希可校验、可 dry-run、可应用与回滚、覆盖全部需求条目、通过 RMP 判据与用户确认；本轮 `output/lumo-ui-kit` 与工作区目标文件保持不变。

## 范围
- 本轮交付物：一个自包含补丁包（`manifest.json` + 变更文件/`unified diff` + `apply.py` + `verify.py` + `README.md` + `rollback.md` + RMP 产物）。
- 补丁包应用后应修改：`output/lumo-ui-kit` 的文档站 `index.html` / `site/`、`tokens/`、主题 CSS、Web Components、四个示例页（项目看板、课程首页、学习计划、课程活动）、文档、测试与证据；以及工作区 `templates/`、`prompts/`、`scripts/` 的间距与明暗规则。
- 本轮不做：直接修改上述目标文件、重做既有视觉风格、引入运行时框架、复制参考图像素。

## 功能需求（用户故事 / 用例 / 流程 / 页面，均为补丁包应用后的目标状态）
1. 主页组件演示区间距失衡：修复演示区固定列布局与高度差大卡片造成的单元格空洞，使列与卡片间距平衡、统一使用 spacing token。
2. 项目看板右上角通知：A+B —— 修复 `uk-tooltip` 气泡越出视口不可点击的问题，并实现点击铃铛打开真正的通知面板（未读列表、全部已读、用户取消 / 删除通知、自行增加通知内容、Esc 与点击外部关闭、焦点返回）；示例页所有铃铛一致处理。
3. 课程首页下方四张卡片贴合：修复卡片间贴边问题，补足 token 间距。
4. 课程活动右栏间隙过大：修复右栏进度卡与下方会议卡之间的大块空白。
5. 明暗模式：三主题 × 明 / 暗共 6 套语义 Token；切换为「亮 / 暗 / 跟随系统」三态（`data-uk-mode=light|dark|auto`），auto 跟随 `prefers-color-scheme` 并记住用户选择；文档站头部与示例预览器提供切换；暗色气质按 Lavender 深紫墨黑、Playful 深紫、SaaS Blue 深海蓝推导。
6. 类推问题：修复把 `--uk-color-surface` 当白色文字用在渐变上的问题（改用 `--uk-on-dark`）；清理 `--uk-header-dark-bg` 语义误用；暗色下重算阴影 / 半透明 / 页面底纹；示例页硬编码间距收敛到 4 的倍数 token 阶梯；文档站演示卡片间距与悬浮阴影适配暗色。

## 非功能需求
- 可用性 / 无障碍：WCAG 2.2 AA（正文 4.5、边框 3.0），键盘可操作，支持 reduced-motion。
- 性能：不新增运行时依赖。
- 可靠性 / 可维护性：组件只消费语义 Token，不硬编码色值或主题分支；补丁包应用失败必须自动回滚。
- 可移植性：相对路径，不写绝对路径，可复制到其他目录运行。

## 架构与技术栈
原生 Web Components + TypeScript + CSS Custom Properties + Shadow DOM + Vite；补丁包脚本仅使用 Python 标准库；模块边界：`tokens/`、`src/foundations`、`src/components`、`src/utils/theme.ts`、`examples/`、`site/`、`docs/`、`tests/`。

## 数据模型与迁移
- Token 数据模型：`tokens/design-tokens.json` 与 `tokens/themes/*.json` 增加 `modes.dark`；主题文件兼容旧结构。
- 补丁包 `manifest.json`：目标路径、基线文件 sha256、变更文件清单、前置条件、应用顺序、回滚信息、需求条目映射。
- 用户偏好存储键 `uk-mode`（localStorage），迁移不破坏 `uk-theme`。

## 接口
- 补丁包接口：`apply.py`（校验基线、备份、应用、失败回滚、支持 dry-run）、`verify.py`（应用后自检）、`manifest.json` 契约。
- 主题 / 模式 API：`applyMode` / `initMode`、`uk-mode-change` 事件、`data-uk-mode` 属性；URL 参数 `mode=light|dark|auto`。
- CLI：`scripts/check_local.py`、`npm scripts`、工作区 `scripts/run_checks.py --json`。

## 安全与权限
仅本地运行，不新增外部服务 / 凭据 / 密钥；补丁包不访问用户禁止目录；不包含绝对路径；治理确认闸门由人类外部签名回执，不伪造；不复制版权素材。

## 测试与验收
- 本轮验收对象为补丁包：结构完整、manifest 基线哈希正确、`apply.py --dry-run` 通过、无占位内容、覆盖全部需求条目、通过 RMP 判据与独立子代理评审（非自评）。
- 补丁包内 `verify.py` 需覆盖：间距实测 20px、通知在 1280 / 1024 / 760 视口内可点击、6 组合对比度达 AA、构建与单测 / 浏览器 / a11y / 截图检查。
- 后续执行补丁包时以 Playwright 截图与间距测量作为验收证据；证据归档 `evidence/`。
- 工作区 `scripts/run_checks.py --json` 与 `bin/sw tests` 通过。

## 部署与回滚
补丁包在本地应用；应用前自动备份，失败自动回滚；保留 git 可回滚；发布由用户决定。

## 运维与监控
本地构建日志与 `evidence/` 记录；无付费成本与预算。

## 文档
补丁包包含 `README.md` 与 `rollback.md`；应用后更新 `docs/design-system/foundations.md`、`theme-spec.md`、`docs/qa/*`、`docs/reviews/independent-review.md`、`CHANGELOG.md`、`README.md`；工作区模板与提示词说明。

## 维护与兼容
补丁包版本化（v1.1.0）；保持现有主题 ID 与组件 API 兼容；新增规则写入 `templates/`、`prompts/`、`scripts/` 防止演进回退。

## 合规
沿用 MIT 许可证；字体 / 图标 / 插画记录来源；不复制参考图。

## 流程与 RMP
以本需求为输入，加载 RMP 提示词插件（`plugins/prompt-plugin/prompts/rmp-core.md` 与 `rmp-runcard.md`），先定义补丁包交付物契约与判据，再按单槽位迭代、外部独立评审、达停机条件即停；P0 提示词与判据需与用户确认后再产出补丁包；本轮不直接修改交付物。
