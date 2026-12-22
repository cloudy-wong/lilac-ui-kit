# 页面模板与示例

## 目标

把 UX 流程、组件、Token 与动效组合成四个可运行、可复用、可验证的页面模板，作为 UI Kit 的使用示范，而不是一次性样张。

## 必须覆盖的页面模板

1. **project-dashboard 项目看板**（参考 R1）：Bento 网格，包含项目切换、搜索、通知、任务分配、日历、今日任务、升级卡、进度环、会议卡。
2. **learning-home 课程学习首页**（参考 R2）：左侧图标导航、搜索、横幅、学习进度卡、文章卡、右侧课程列表、周日期条。
3. **learning-plan 学习计划时间线**（参考 R3）：黑色顶栏、学习计划时间线卡片、统计卡、右侧事件流、底部悬浮工具条。
4. **course-activity 课程活动与排期**（参考 R4）：左侧导航、彩色课程活动卡、学习进度环、周计划时间网格、升级卡。

## 步骤

1. 读取 `docs/ux/wireframes/<page-id>.md` 与 `docs/ux/user-flows.md`，确认每个页面的目标、用户任务、入口与出口。
2. 用 `templates/page-template-spec.md` 产出 `docs/pages/<page-id>.md`，必须包含：
   - `ux-goal`：页面目标与成功标准
   - `user-tasks`：用户任务与流程引用
   - `layout`：区域划分、网格、断点
   - `states`：默认/加载/空/错误/无权限/长文本/超多数据
   - `components`：使用的组件 ID 与变体
   - `ux-copy`：关键文案与错误/空状态文案
   - `motion`：进入、交互、状态变化、页面切换、降级
   - `responsive`：桌面/平板/移动布局
   - `accessibility`：键盘顺序、焦点、语义、对比度
   - `acceptance`：可验证的验收项
3. 实现 `examples/<page-id>/`：可运行、可切换三主题、可切换关键状态、可切换 reduced-motion。
4. 示例数据使用虚构内容；头像、插画、图标使用原创或已授权素材。
5. 运行 `scripts/check_ux.py --output <输出目录>` 与 `scripts/check_contract.py --output <输出目录>`。

## 质量要求

- 每个页面至少展示 3 个关键状态，不能只做“完美数据”静态稿。
- 响应式不是简单缩放：导航、网格、卡片密度、操作位置要重新编排。
- 页面不直接写死颜色/间距/时长；通过组件与 Token 组合。
- 示例可独立运行，不依赖外部私有服务。

## 输出

`docs/pages/<page-id>.md`、`examples/<page-id>/`、相关截图与验收证据。
