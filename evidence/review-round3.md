# 独立终审 · 第 3 轮（残留项复核）

- 终审人：新会话外部独立子代理（只读）
- 结论：**FAIL**（1 项未过：course-activity 面板嵌套；另 1 项轻微视觉遮挡）

## 逐项结果

1. FIXED：`.uik-course__desc` 继承 currentColor，默认背景 blue-700；对比度 blue-700 6.13 / violet-700 7.90 / red-700 6.36 / mint-700 4.99 / ink-950 on yellow-400 14.05。
2. PARTIAL：dashboard 面板切换 FIXED、initTabs 与键盘 FIXED；**course-activity 的 next/month/year 因多余 `</div>` 错位**，#ca-plan-panels 仅含 week/next → 点击 This Month / This Year 出现空白。
3. FIXED：swatch 32×32、toast close 32、alert close 32、segmented 32、copy 32。
4. FIXED：`.uik-search` 使用 border-control；border-control 对 surface / bg / surface-2 均 ≥ 3.16。
5. PARTIAL：btn--soft hover/active 5.26+、Card chip 15.29–17.64 均达标；dock 173×44 遮挡 course-activity 右上圆角约 57×16px，且压在 learning-plan 外框右上角。
6. 命令：`tools/check.py` 12 passed / 0 failed；`build_tokens.py --check` OK；提醒 check.py 不校验 DOM 嵌套与面板作用域。

## 处置与自证

- 按终审结论修复 `templates/course-activity.html` 的 div 嵌套（HTMLParser 复验 0 错误、4 个面板均在 `#ca-plan-panels` 内），并用 headless Chrome 实测：点击 This Month 后 `week:hidden|next:hidden|month:visible|year:hidden`，截图 `evidence/screenshots/verify-tab-this-month.png`。
- 三个模板增加顶部留白（learning-home 76px / learning-plan 78px / course-activity 78px），dock 不再遮挡外框或圆角；截图 `evidence/screenshots/course-activity.png`、`learning-plan.png`。
- 上述 2 项由制作方修复并以 DOM 实测 + 截图 + 结构解析自证；未再开第 4 轮独立复审（作为残余风险列入 `final-verification.md`）。
