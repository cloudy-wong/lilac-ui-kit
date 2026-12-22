# 需求基线 · UI Kit 开发套件工作区（ui-kit-devkit）

版本：1.0（已确认 · 2026-12-22 · 确认人 Cloudy · 人类外部签名回执，签署哈希 `f44254d3…`，记录见 `evidence/requirements-confirmation.md`）
日期：2026-12-22
约束：本工作区与 `ui-kit-workspace` 完全隔离，全程不读取、不修改、不引用该目录任何内容。

## 一、产品 / 范围 / 目标用户 / 成功标准

- 产品名称：UI Kit 开发套件（工作区 `D:\Test-work\ui-kit-devkit`，设计系统代号暂定 **Lilac**，可改）
- 定位：一套"拿来即用"的静态 UI 开发套件与设计规范，把四张参考图的设计语言沉淀为可复用的令牌、组件、页面模板、文档预览站和设计工具。
- 目标用户：需要快速搭建 Web 界面的开发者与设计师；后续用本套件持续开发各类项目的人。
- 核心场景：参考四张 UI 参考图，抽象出统一视觉语言；用套件组件拼装覆盖参考图场景的整页模板，验证套件覆盖度；用预览站和工具检查主题、对比度与设计一致性。
- 参考图设计基因（四张图的共同点）：
  - 画布与卡片：淡紫 / 浅蓝灰 / 米白画布 + 大圆角白卡（16–32px）+ 柔和投影，留白充足
  - 色彩：紫罗兰 / 电光蓝主色；薄荷绿、蜜桃橙、糖果粉、柠檬黄为辅色；深墨蓝正文
  - 控件：胶囊按钮与标签、圆形图标钮、头像堆叠、进度条 / 进度环、分段 Tab、日历条、周时间块、虚线添加区
  - 版式：图标侧轨或侧栏 + 顶栏（搜索、头像）+ 卡片栅格 / 列表 + 日历 / 时间轴
  - 字与插画：粗黑几何无衬线标题 + 小号灰字说明；扁平线描小人、色块点缀
  - 四图差异：图1 紫调项目管理仪表盘；图2 粉紫学习平台；图3 黑框米白 + 糖果色学习计划；图4 蓝调课程活动
- 成功标准：
  1. 底座（设计令牌 + 纯 CSS 样式）零框架依赖，任何项目可直接复制使用
  2. 组件齐全、令牌驱动、多主题可切换、深浅模式可用、可访问性达 WCAG 2.1 AA
  3. 预览站可直接双击打开运行，无需构建步骤，无控制台错误
  4. 四张参考图各有一套整页模板，全部由套件组件拼出
  5. 文档齐全（设计规范 / 令牌 / 组件 / 主题定制 / 变更记录），他人照文档即可复用与扩展
  6. 机械检查与独立评审通过，证据归档可复核

## 二、功能需求 / 用户故事 / 流程

- 作为开发者，我要引用 `tokens/tokens.css` 与 `css/*.css`，让项目样式与套件一致
- 作为开发者，我要复制组件 HTML 片段与所需 JS 行为，快速拼出页面
- 作为开发者，我要通过 `data-theme` / `data-mode` 切换主题与深浅色，无需改组件代码
- 作为设计师，我要在规范文档中查到色彩、字体、间距、圆角、阴影、动效、图标的定义与 Do & Don't
- 作为使用者，我要打开预览站看到组件总览、各状态示例、主题切换与模板画廊
- 作为使用者，我要用主题工作台实时调色并导出 tokens.css / tokens.json
- 作为使用者，我要用对比度检查器验证任意前景/背景组合是否达 AA
- 套件内容清单：
  - L1 设计令牌：primitive + semantic 色彩、字阶、间距、圆角、阴影、动效、层级、断点；3 套主题预设 `lilac`（紫，融合图1/图2）、`azure`（蓝，图4）、`cream`（米白 + 糖果色，图3），各支持 light / dark
  - L2 基础样式：reset、排版、焦点样式、工具类
  - L3 基础组件（约 35 个）：Button（变体/尺寸/图标）、IconButton、Link、Input、Textarea、Select、SearchBar、Checkbox、Radio、Switch、Card、Badge、Chip/Tag、Avatar、AvatarGroup、ProgressBar、ProgressRing、Skeleton、Divider、Tooltip、Alert、Tabs、SegmentedControl、Breadcrumb、Pagination、DropdownMenu、Sidebar/NavRail、Topbar、Modal、Toast、EmptyState、Table、Accordion、ListItem、StatTile
  - L4 复合组件（21 个）：AppShell、Sidebar、Rail、Topbar、PageHead、Banner、StatCard、ProgressCard、RingStat、CourseCard、ArticleCard、EventCard、Notification、AddZone、UpgradeCard、CalendarStrip、WeekGrid、TimelinePlan、Palette、Theme Dock、Frame
  - L5 页面模板：`project-dashboard`（图1）、`learning-home`（图2）、`learning-plan`（图3）、`course-activity`（图4）
  - L6 预览与文档站：首页总览、规范页、组件页（实时示例 + 复制片段）、模板画廊、主题工作台、对比度检查器
  - L7 图标与插画：原创内联 SVG 图标集（约 40 个）与 CSS/SVG 几何装饰，不复制参考图受版权保护的插画
  - L8 工具：`tools/check.py` 机械检查（令牌一致性、硬编码色值、资源路径、无障碍属性、体积预算）
- 主流程：打开 README → 打开 `preview/index.html` 选主题 → 从文档复制组件片段 → 拼页面 → 跑 `tools/check.py` 自检

## 三、非功能需求（性能 / 可靠 / 安全 / 易用 / 可维护 / 可移植）

- 性能：零依赖、零构建、零外部网络请求（无 CDN / 远程字体 / 远程图片）；套件 CSS+JS 未压缩总量目标 < 250KB；系统字体栈，无阻塞加载
- 可靠性：离线可用；无 JS 时核心内容仍可读（渐进增强）；所有交互脚本无控制台错误；SVG 图标内联
- 安全：无凭据、无第三方脚本、无 `eval`、无内联事件属性；静态示例数据，不接收不可信输入
- 易用 / 可访问：语义化 HTML；键盘可达、可见焦点；交互组件带 ARIA 属性；文本对比度达 WCAG 2.1 AA；尊重 `prefers-reduced-motion`；触控目标 ≥ 32px（主操作 40px）
- 可维护：令牌单一来源（`tokens/tokens.css` 与 `tokens/tokens.json` 由脚本校验一致）；组件只引用 `--uik-*` 变量，不写死色值；类名统一 `.uik-` 前缀
- 可移植：全部相对路径；复制到任意目录可打开；在 Windows 10/11 的 Edge / Chrome 实测
- 响应式：在 1440 / 1200 / 768 / 375 宽度下布局可用

## 四、架构 / 模块边界 / 技术选型

- 技术栈：原生 HTML + CSS + JavaScript（ES6+），零依赖、零构建（已确认）
- 分层：L1 令牌层 `tokens/` → L2 基础样式 `css/base.css` → L3 组件层 `css/components.css` + `js/components.js` → L4 复合组件与模板 `templates/` → L5 预览文档站 `preview/` → L6 工具 `tools/`
- 边界：令牌层不引用组件；组件只引用令牌与基础样式；模板与页面只组合组件；工具只读检查不修改套件文件
- 命名：CSS 类 `.uik-<block>__<elem>--<mod>`；变量 `--uik-*`；JS 行为用 `data-uik-*` 属性挂载；全局 API `window.UIK`
- 目录：`tokens/ css/ js/ templates/ preview/ tools/ docs 文件（README / DESIGN / TOKENS / COMPONENTS / CHANGELOG）/ evidence/`

## 五、数据模型 / 存储 / 迁移 / 生命周期

- 本套件无后端、无数据库；模板示例数据为页面内静态 JSON
- 主题偏好（`uik:theme`、`uik:mode`）存 `localStorage`，可一键重置；不收集任何用户数据
- 令牌数据模型：`tokens.json` 为单一结构源（primitive / semantic / theme / mode），脚本校验其与 `tokens.css` 一致
- 生命周期：草案 → 基线确认 → 实现 → 验证 → 发布；无历史数据迁移需求

## 六、外部接口 / API / 协议 / 集成

- 无外部 API / 远程资源依赖，离线可用
- 对外集成接口：CSS 变量（`--uik-*`）、类名约定、`data-uik-*` 行为属性、`window.UIK`（`setTheme` / `setMode` / `toast` / `openModal` 等）与自定义事件 `uik:themechange`
- 最低集成方式：浏览器直接打开 `preview/index.html`，或复制 `tokens/ + css/ + js/` 到宿主项目

## 七、安全 / 权限 / 凭据 / 审计

- 纯静态前端：无凭据、无登录、无服务端权限、无 Cookie
- 隔离边界：只写授权输出目录 `D:\Test-work\ui-kit-devkit` 与状态目录；不读取、不修改 `ui-kit-workspace`
- 审计：StarWork 轨迹、缺陷、评审、证据记录于工作区 `.starwork/` 与 `evidence/`

## 八、测试 / 验收 / 独立验证

- 机械检查：`python3 tools/check.py`（令牌一致性、硬编码色值、相对路径与断链、图片 alt、表单标签、体积预算、重复 id）
- 浏览器验收：预览站与 4 个模板页在 Edge / Chrome 打开无控制台错误；主题 / 深浅模式切换生效；键盘可操作 Modal / Tabs / Dropdown
- StarWork 治理检查：`selfcheck`、`requirements confirm`（人类外部签名回执）、`traceability check`、`process check`、`feature check`、`completion check`、`quality check`
- 独立验证：外部独立上下文（子代理 / 新会话）评审组件覆盖度、文档一致性、参考图还原度，不自评；结论入 `evidence/`
- 证据：命令输出、退出码、缺陷与修复记录、独立评审结论均归档

## 九、部署 / 环境 / 发布 / 回滚

- 部署：纯静态文件，直接双击 `preview/index.html` 或任意静态服务器托管
- 环境：现代 Chrome / Edge / Firefox；工具脚本需 Python 3（仅标准库）
- 发布：目录整体复制或打包；回滚：保留上一版本副本或按 CHANGELOG 回退
- 无需构建、无需安装依赖

## 十、运维 / 监控 / 日志 / 告警 / 成本

- 无服务端运维、无监控告警；浏览器控制台仅输出必要错误
- 成本：零云服务、零依赖成本；token 消耗通过 StarWork 渐进加载、按需模块与批量生成控制

## 十一、文档 / 使用说明 / 维护说明

- `README.md`：工作区总览、5 分钟上手、目录结构、如何复用与扩展
- `DESIGN.md`：设计规范（色彩、字体、间距、圆角、阴影、动效、图标、插画、Do & Don't）
- `TOKENS.md`：令牌对照表、主题定制与导出说明
- `COMPONENTS.md`：组件清单、变体、类名 / 属性 / API 与用法示例
- `CHANGELOG.md`：语义化版本记录

## 十二、维护 / 演进 / 升级 / 兼容

- 版本化：语义化版本；令牌 / 组件变更写入 CHANGELOG
- 扩展：新增组件须令牌驱动、`.uik-` 前缀、补文档与示例，并通过 `tools/check.py`
- 兼容：令牌与类名保持向后兼容或提供迁移说明；不绑定任何框架版本

## 十三、合规 / 许可证 / 隐私 / 法律

- 许可证：MIT（可商用、可修改、保留声明）
- 隐私：不收集任何用户数据；localStorage 仅存主题偏好且可清除
- 版权：参考图仅作风格参考，不复制其中受版权保护的插画、图标、Logo 或文案；插画与图标均为原创 CSS/SVG 几何绘制

## 关键决策记录

- D1 输出位置：`D:\Test-work\ui-kit-devkit` 新建独立工作区；`ui-kit-workspace` 全程禁读禁改（已确认）
- D2 技术栈：原生 HTML + CSS + JS，零依赖零构建（已确认）
- D3 主题组织：统一主风格 + 多主题预设 `lilac` / `azure` / `cream`，各支持 light / dark（已确认）
- D4 工作区异常：先修复 StarWork 自检（2 项 CRLF 同步导致的哈希不一致，已恢复 LF 字节并使 83/83 通过）再开工（已确认）
- D5 需求基线确认：2026-12-22 由确认人 Cloudy 以外部私钥签名回执确认（sha256 `f44254d3cbca9aa55a545672f7aa02a529471a0064c1610218871b9ed5db405c`）
- D6 模板范围：四张参考图各 1 个整页模板 + 一个空白起始模板（随基线确认）
- D7 真实用量与闸门降级方式：待用户确认（见交接说明）

## 确认后修订记录（不改变已签署范围）

- 顶部状态更新为"已确认"，补充确认人与签署哈希；回执校验记录见 `evidence/requirements-confirmation.md`。
- `localStorage` 键名统一为 `uik:theme` / `uik:mode`。
- L4 复合组件数量由"约 16 个"更新为实际交付的 21 个（新增 RingStat、Theme Dock、Frame 等）。
- 语义令牌 38 个（含 `--uik-border-control`）；浅色状态色按 WCAG AA 调整为 700 阶深色值；模板文案全部改写为原创表述。
