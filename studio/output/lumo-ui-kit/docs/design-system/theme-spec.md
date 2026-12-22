# 三主题规范：Lavender / Playful / SaaS Blue

Lumo 只有一套组件实现与一套语义键。三主题通过根元素 `data-uk-theme="lavender|playful|saas-blue"` 覆盖 CSS Custom Properties 实现，不复制组件、不重建 DOM、不丢失焦点与表单状态。

## 1. 主题定位

| 项目 | Lavender（默认） | Playful | SaaS Blue |
|---|---|---|---|
| 参考来源 | R1 项目看板、R2 课程首页 | R3 学习计划时间线 | R4 课程活动与排期 |
| 核心场景 | 学习平台、项目协作、友好型桌面面板 | 学习计划、激励成长、游戏化路径 | 课程运营、团队后台、数据排期 |
| 画布 | 浅紫 `#EEEAFB` | 明亮浅紫 `#F6F1FF` + 点阵纹理 | 浅灰蓝 `#F4F7FC` + 淡蓝顶晕 |
| 主色 | 紫 `#5B4AD6` | 紫 `#5546E0` + 粉/黄/青功能色 | 蓝 `#1A5FE0` |
| 卡片圆角 | 26px | 30px | 20px |
| 阴影 | 柔和、冷紫扩散 | 中等、带彩色底边投影 | 极轻、克制 |
| 信息密度 | 舒适 | 中等，留白更多 | 紧凑（间距与内边距略小） |
| 标题字重 | 700 | 800 | 700 |
| 插画倾向 | 细线抽象几何 + 紫蓝渐变 | 贴纸、虚线路径、3D 渐变块 | 扁平图标 + 渐变课程封面 |
| 动效气质 | 轻柔、短促、低弹性（standard） | 允许轻量 spring 与 50ms stagger | 线性、快速（fast / standard） |
| 典型页面 | project-dashboard、learning-home | learning-plan | course-activity |

## 2. 语义键与主题覆盖

三套主题文件 `tokens/themes/lavender.json`、`playful.json`、`saas-blue.json` 均只包含同一组 13 个语义键：

`background`、`surface`、`surface-alt`、`text`、`text-muted`、`primary`、`on-primary`、`border`、`border-strong`、`success`、`warning`、`danger`、`info`。

主题级附加 Token（不进入语义集合，避免键集合不一致）：
- `accents`：`pink`、`mint`、`peach`、`yellow`、`blue`、`violet`、`coral`、`cyan`。
- `shape`：`card_radius`、`control_radius`。
- `motion`：通过 `tokens/motion-tokens.json` 的 `themes.<id>` 描述默认时长、缓动与 stagger。

运行时映射在 `src/foundations/theme.css`：

```css
:root, [data-uk-theme="lavender"] { --uk-color-background: #EEEAFB; --uk-radius-card: 26px; ... }
[data-uk-theme="playful"] { --uk-color-background: #F6F1FF; --uk-radius-card: 30px; ... }
[data-uk-theme="saas-blue"] { --uk-color-background: #F4F7FC; --uk-radius-card: 20px; ... }
```

## 3. 对比度策略

- 所有主题正文/背景组合 ≥ 4.5:1；`on-primary/primary` 均 ≥ 5.5:1。
- `border-strong` 与表面 ≥ 4.6:1，用于输入框、复选框等需要 3:1 非文本对比的边界；`border` 仅用于装饰性分隔。
- 功能色文本（success / warning / danger / info）在表面色上均 ≥ 4.5:1；放置于 `-soft` 背景时仍通过验证。
- 渐变不承载小号正文。课程封面与横幅上的文字使用纯白标题 + 深色半透明渐变叠层，或使用纯色块承载标题。
- 验证：`python3 scripts/check_local.py`（本目录自检）、`tests/unit/tokens.test.ts`、工作区 `scripts/run_checks.py --output output/lumo-ui-kit --json` 与 axe 扫描报告 `docs/qa/accessibility-report.md`。

## 4. 主题切换行为
1. 首次加载优先读取 `localStorage` 的 `uk-theme` 值；其次 URL 参数 `?theme=`；最后默认 `lavender`。
2. 切换只更新根元素 `data-uk-theme`，CSS 变量随之变化；不重建自定义元素、不修改表单值、不移动焦点。
3. 颜色过渡使用 200ms（Playful 主题可 200ms spring 之外的 standard），`prefers-reduced-motion: reduce` 或 `[data-uk-motion="reduced"]` 下瞬时时切换。
4. 切换后应保持：输入光标、已选日期、展开的菜单、滚动位置、卡片选中态、通知未读计数。
5. 若 `localStorage` 不可用，静默回退到默认主题，不阻断页面。

## 5. 各主题 Do / Don't

### Lavender
- **Do**：白色大圆角卡片叠在浅紫画布上；主按钮使用紫色；粉/薄荷仅做标签与进度点缀；卡片间距 20px。
- **Don't**：不要把所有卡片都染成紫色；不要大面积铺高饱和渐变；不要用黑色重阴影。

### Playful
- **Do**：黑顶栏与白色/浅紫内容区形成对比；用虚线路径、贴纸、进度节点组织学习路径；功能色块区分节点类型；底部工具条可轻微悬浮。
- **Don't**：不要让所有元素同时弹跳；不要让贴纸遮挡文字与主操作；不要使用过多 3D 渐变块竞争注意力；不要依赖 hover 才能操作。

### SaaS Blue
- **Do**：蓝白为主，渐变只用于课程封面和强调卡；进度环与时间网格使用统一线宽；信息密度可高于 Lavender，表格使用斑马纹与清晰对齐。
- **Don't**：不要用大量装饰插画；不要让渐变上的文字对比不足；不要使用过大的圆角与厚阴影削弱数据感。

## 6. 组件 Token 的派生关系
组件只读取语义变量，例如：
```css
.uk-card { background: var(--uk-card-bg); border-radius: var(--uk-radius-card); box-shadow: var(--uk-shadow-card); }
.uk-button[data-variant="primary"] { background: var(--uk-color-primary); color: var(--uk-color-on-primary); }
```
主题差异只出现在 `src/foundations/theme.css`，组件代码中不存在 `if (theme === 'playful')` 或 `[data-uk-theme="..."]` 选择器。

## 7. 验收
- [x] 三主题语义键集合一致、对比度通过（`scripts/check_local.py` 与 `scripts/run_checks.py --output`）。
- [x] 四类页面 × 三主题 × 桌面/移动截图（`evidence/screenshots/`）。
- [x] 主题切换后焦点、选择、输入值保持（浏览器测试）。
- [x] reduced-motion 下主题切换瞬时完成。
- [ ] 真实用户对三主题的偏好与可读性评分（见可用性测试计划，待执行）。

## 8. 明暗模式（Dark Mode）

三主题各自提供暗色语义层，共 6 套语义 Token（三主题 × 明 / 暗）。暗色值位于 `tokens/themes/<theme>.json` 的 `modes.dark.semantic`（与 `tokens/design-tokens.json` 的 `modes.dark.<theme>.semantic` 保持一致），由 `src/foundations/theme.css` 的 `[data-uk-theme="<id>"][data-uk-resolved="dark"]` 变量块落地。

| 主题 | 暗色背景 | 暗色表面 | 暗色主色 | 暗色气质 |
|---|---|---|---|---|
| Lavender | `#12101F` | `#1C1832` | `#A99BFF` | 深紫墨黑，保留紫色主操作与柔和冷紫阴影 |
| Playful | `#1A1326` | `#261C40` | `#B7A0FF` | 深紫，保留粉/黄/青点缀与贴纸感 |
| SaaS Blue | `#0B1626` | `#13233C` | `#79B6FF` | 深海蓝，保持高信息密度与克制阴影 |

### 切换与持久化
- 三态：`亮 (light)` / `暗 (dark)` / `跟随系统 (auto)`；`data-uk-mode` 记录用户选择，`data-uk-resolved` 记录解析后的生效值（`light|dark`）供 CSS 使用。
- `auto` 监听 `prefers-color-scheme`，系统切换时实时更新；用户选择写入 `localStorage` 的 `uk-mode`；URL 参数 `?mode=light|dark|auto` 可覆盖。
- API：`initMode()`、`applyMode(mode, { persist })`、`currentMode()`、`resolveMode(mode)`；事件 `uk-mode-change`（detail: `{ mode, resolved }`）。主题切换 API `applyTheme` 保持不变。
- 入口：文档站头部 `.site-mode` 三态按钮；每个示例页预览面板的「明暗 MODE」三按钮。`index.html` 顶部与示例预览器均受 `uk-mode` 驱动，切换主题不重建组件、不丢焦点。

### 暗色规则
- 渐变与深色表面上的文字统一使用 `--uk-on-dark`（原先把 `--uk-color-surface` 当白色文字的位置已改掉）；`--uk-header-dark-bg` 只用于真实深色栏与 tooltip，不再用于遮罩/阴影着色。
- 暗色下重算：`--uk-shadow-*`（加深）、`--uk-primary-soft` / `--uk-*-soft` / `--uk-neutral-soft`、`--uk-border-subtle`、`--uk-card-border`、`--uk-page-pattern`；文档站演示卡片的间距与悬浮阴影随主题变量适配。
- 布局间距统一走 4 的倍数 token 阶梯（`--uk-space-3/4/5`），演示区网格改为多列瀑布列流消除空洞。
- 验收：6 套语义键与对比度由 `scripts/check_local.py` 校验；明暗组合在视觉与浏览器测试中复测。

## 9. 明暗模式验收
- [x] 6 套语义 Token 键集合一致，13 组对比度通过（`scripts/check_local.py`：`theme.*.dark.*`）。
- [x] 亮 / 暗 / 跟随系统三态可切换、写入 `uk-mode` 并可经 `?mode=` 覆盖。
- [x] 文档站与四个示例页的预览面板均提供明暗切换；暗色下渐变文字改用 `--uk-on-dark`。
- [x] `--uk-header-dark-bg` 仅保留给深色栏与 tooltip。

