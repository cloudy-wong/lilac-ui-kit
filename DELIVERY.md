# 交付说明 · Lilac UI Kit（ui-kit-devkit）

交付日期：2026-12-22 · 版本：1.0.0 · 工作区：`D:\Test-work\ui-kit-devkit`

## 1. 交付内容

- **设计令牌**：`tokens/tokens.json`（单一来源）→ `tokens/tokens.css`（生成物，12646 字节）；8 族原始色板、38 个语义令牌、字阶 / 间距 / 圆角 / 阴影 / 动效 / 层级 / 断点。
- **主题**：`lilac`（紫，默认）、`azure`（蓝）、`cream`（米白 + 糖果色），各含 light / dark，共 6 组语义令牌。
- **样式层**：`css/base.css`、`css/components.css`（基础组件 35+）、`css/composites.css`（外壳与复合组件 21 个）。
- **交互层**：`js/icons.js`（47 个原创线性 SVG 图标，sprite 注入）、`js/components.js`（主题 / 模式、下拉、Tabs 键盘导航、Modal 焦点循环、Toast、复制、关闭提示）。
- **页面模板**：`templates/project-dashboard.html`（图 1）、`learning-home.html`（图 2）、`learning-plan.html`（图 3）、`course-activity.html`（图 4）、`starter.html`（起始模板）。
- **文档与预览站**：`preview/index.html`、`foundations.html`、`components.html`、`theme-lab.html`；说明文档 `README.md`、`DESIGN.md`、`TOKENS.md`、`COMPONENTS.md`、`CHANGELOG.md`、`LICENSE`（MIT）。
- **工具**：`tools/build_tokens.py`、`tools/check.py`（12 项机械检查）。
- **证据**：`evidence/`（检查输出、截图、评审与修复记录、工作区修复记录、需求确认记录、最终验证记录）。

## 2. 质量与过程

- 质量硬底线：不以任何理由放宽生成质量；质量与节省 token 同等重要，冲突时停下向用户确认。
- 需求基线：`requirements.md` 经人类外部私钥签名回执确认（确认人 Cloudy，2026-12-22，签署哈希 `f44254d3…`）。
- StarWork 修复：开工前修复 `selfcheck` 2 项失败（CRLF 换行导致的锚点 / 模块清单哈希不一致，恢复 LF 后 83/83 通过）与 Windows 固定 openssl 路径缺口；详见 `evidence/workspace-repair.md`。
- 独立评审：3 轮外部独立上下文评审（失败 → 修复 → 复审 → 修复 → 终审），结论与处置见 `evidence/review-round1.md`、`review-round2.md`、`review-round3.md`、`review-fixes.md`。
- 机械检查：`python tools/check.py` → 12 passed / 0 failed；`build_tokens.py --check` 一致；JS 语法通过 `node --check`。
- 浏览器验证：Chrome 159 headless 打开全部 9 个页面并截图；实测主题 / 深浅模式、Tabs 切换与面板显隐（`evidence/final-verification.md`）。

## 3. 使用方式

1. 双击 `preview/index.html` 浏览套件（离线可用，无需服务器 / 构建）。
2. 复用：复制 `tokens/`、`css/`、`js/` 到你的项目，按 `README.md` 的顺序引入。
3. 换肤：`<html data-theme="lilac|azure|cream" data-mode="light|dark">`，或 `UIK.setTheme()` / `UIK.setMode()`。
4. 定制令牌：改 `tokens/tokens.json` → `python tools/build_tokens.py` → `python tools/check.py`。
5. 新页面：从 `templates/starter.html` 复制。

## 4. 治理状态与残余风险（如实披露）

- `completion check` 的 `usage_actual` 子项：本环境无 harness 会话事件文件，无法导入真实 token 用量；StarWork 按 fail-closed 返回 3，需用户确认处理方式（不伪造用量）。
- `feature check` 的 `test` 字段：StarWork v0.12.0 要求测试名注册于 `<root>/bin/sw`；本产物是隔离的 UI 套件工作区，根目录不含 StarWork 核心，因此 `tools/check.py:<id>` 会被判 `unknown-test`。未复制 / 伪造 `bin/sw` 规避。
- `requirements.md` 经确认后做了说明性修订（确认状态、键名、组件计数等），当前 MD 哈希 `cb256dc6…` 与签署哈希 `f44254d3…` 不同；签署对象是 `.starwork/requirements.json` 的规范化摘要。
- StarWork 工作区 `bin/sw` 与 `bin/governance.py` 因 Windows 固定 openssl 路径修复，哈希已不同于 `.inherit/manifest.json` 记录；`bin/sw tests` 在 Windows 原生因缺 `termios` 无法运行。
- 终审后的最后 2 处修复（course-activity 面板嵌套、dock 顶部留白）由制作方以 HTMLParser、headless DOM 实测与截图自证，未再开第 4 轮独立复审。
- 未做 Safari / Firefox 实机验证；未做真实屏幕阅读器测试。

## 5. 版权与许可

- 代码与文档：MIT（`LICENSE`）。
- 参考图仅作风格参考；模板文案为原创改写，图标与插画均为原创 CSS / SVG 几何绘制，不含参考图受版权保护的素材。
