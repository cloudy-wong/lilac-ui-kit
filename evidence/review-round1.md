# 独立评审 · 第 1 轮（制作前—构建后，独立上下文）

- 评审人：外部独立子代理 `independent-reviewer`（只读，未参与制作）
- 对象：`D:/Test-work/ui-kit-devkit`（初始构建，check.py 11/11 通过）
- 结论：**FAIL**（交付物齐全、机械检查全部通过，但发现 7 项 major + 3 项 minor 真实缺陷）

## 发现（经制作方确认全部成立）

1. [major] 浅色模式 chip/badge/tile 的状态色文字压在 `-soft` 底部，对比度 2.11–3.87（yellow/orange/mint/pink/blue/red 等）→ 不达 AA 4.5:1。
2. [major] `--uik-text-subtle` 在 bg / surface / surface-2 上仅 2.94–3.57:1（dark 4.13–4.45），却用于表头、帮助文字、面包屑、时间等元信息。
3. [major] azure 浅色 `primary #1F6FEB` 作为文字在 bg（4.20）与 primary-soft（3.96）不足。
4. [major] 深色 / 透明派生文字：progresscard 子文字 68–70% alpha、btn--danger hover red-700、course desc 80%、upgrade text 84%、calstrip active span 78%。
5. [major] `.uik-tile` 与 `.uik-course__link` 未重置 `<button>` UA 样式（默认边框/底色）。
6. [major] Tabs 缺键盘导航（←/→/Home/End）与 roving tabindex；模板声明 tablist 但零 panel，点击只换高亮；组件页缺 tabpanel/aria-controls。
7. [major] `[data-uik-modal-close]` 分支提前 return，同按钮上的 `data-uik-toast` 不触发（确认发布演示）。
8. [minor] 触控目标偏小：swatch 18px、alert close 24、toast close 22、segmented 28、copy 28。
9. [minor] 输入 / 复选 / 单选 / 开关边界对比度 1.28–1.90（需 ≥3:1）。
10. [minor] 文档失真：语义令牌计数（37 vs 38）、图标数（42 vs 47）、"配色审计"宣称、chip 换行描述、基线确认状态、复合组件计数；ringstat/frame 漏录；`ring--on-color` 死代码；`data-uik-tool` 无处理。
11. [minor｜可选] `copyText` 假成功、theme-lab 导出缺 on-primary、基础规范页只展示 22/38 语义令牌、`uik-theme` 键名与实现不一致。
12. 合规提示：模板多处沿用参考图英文文案，与"不复制参考图受版权保护文案"要求存在张力。

## 已验证通过

- tokens.css 与 tokens.json 逐字节一致（12448 字节）；6 组主题/模式 × 37 个语义令牌齐全；无硬编码色、无失效令牌引用。
- 文档类名 / API 与实现可一一落地；`window.UIK` 方法齐全。
- 9 个页面全部相对路径、无外部网络依赖、无内联事件与 eval；核心运行时 97.7 KB / 250 KB。
- localStorage 读写安全降级；Modal 初始焦点 / Esc / Tab 循环 / 焦点归还成立；Toast 用 textContent 防注入。
- 基础可访问性到位（lang/viewport/title、label、aria-label、role=progressbar 等）。

## 证据

- 评审前检查输出：`evidence/check-report.txt`（当时 11 passed / 0 failed）。
- 处置与复核见 `evidence/review-fixes.md`、`review-round2.md`、`review-round3.md`。
