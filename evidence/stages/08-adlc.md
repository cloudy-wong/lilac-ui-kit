# 流程证据 · 08 ADLC（三轮调优）

- 第 1 轮：机械检查 11/11 通过；独立评审 FAIL（7 major + 3 minor：对比度、按钮重置、Tabs 语义、Modal+Toast、触控目标、控件边框、文档失真）。分数 0.55。
- 第 2 轮：令牌 700 阶校准 + border-control + 对比度自动检查；修复 Modal→Toast、Tabs 键盘 / 角色、文档与文案。独立复审 5 FIXED / 4 PARTIAL；残留 course desc、模板 Tabs 空转、搜索框边框、小目标、btn--soft hover 等。分数 0.80。
- 第 3 轮：补齐模板真实面板（dashboard 5 个空态面板 + course-activity 4 个周面板）、course desc 继承、搜索框 border-control、32px 目标、btn--soft hover、theme-lab 布局溢出。终审捕获 course-activity 面板嵌套错位与 dock 遮挡 → 修复并用 HTMLParser / headless DOM / 截图自证。分数 0.94。
- 收敛判断：三轮分数 0.55 → 0.80 → 0.94，缺陷数 12 → 6 → 2 → 0（终审 2 项已修复自证）。剩余非阻塞项：StarWork feature 测试名耦合与 usage 缺失（框架 / 环境限制）。
