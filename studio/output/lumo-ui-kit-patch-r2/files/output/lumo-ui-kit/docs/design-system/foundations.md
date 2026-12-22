# 设计基础：Lumo Design Foundations

Lumo 采用“统一设计语言 + 三套语义主题”。所有组件只消费 CSS Custom Properties，不读取主题名或原始色值。Token 源文件为 `tokens/design-tokens.json`、`tokens/motion-tokens.json` 与 `tokens/themes/*.json`；运行时变量映射位于 `src/foundations/theme.css`。

## 1. 色彩体系

### 1.1 三层结构
1. **基础色板（palette）**：只存在于 Token JSON 与 `src/foundations/theme.css`，不直接被组件引用。
2. **语义色（semantic）**：13 个跨主题一致的键：`background`、`surface`、`surface-alt`、`text`、`text-muted`、`primary`、`on-primary`、`border`、`border-strong`、`success`、`warning`、`danger`、`info`。
3. **组件 Token**：`--uk-primary-soft`、`--uk-shadow-card`、`--uk-radius-card`、`--uk-gradient-*` 等，由语义层派生。

### 1.2 使用比例
- 画布与表面占 70–80%；文字与中性层占 15–20%；主色与功能色不超过 10%。
- 主色只用于主按钮、选中态、进度、链接和焦点环；`on-primary` 置于主色之上。
- 粉、薄荷、橙、黄、蓝、紫、珊瑚、青用于分类徽标、封面渐变、插画与图表；不承载小号正文，不作为唯一状态线索。
- 渐变只用于强调卡、课程封面、横幅与插画；渐变上只放大号短标题或带纯色叠层的文字。

### 1.3 语义色对照（三主题）

| 语义键 | Lavender | Playful | SaaS Blue | 用途 |
|---|---|---|---|---|
| background | #EEEAFB | #F6F1FF | #F4F7FC | 页面画布 |
| surface | #FFFFFF | #FFFFFF | #FFFFFF | 卡片表面 |
| surface-alt | #F7F5FE | #FBF8FF | #EEF4FF | 分组底条、输入底 |
| text | #17152B | #14121F | #10213A | 标题与正文 |
| text-muted | #5F5B78 | #5D5776 | #52617B | 次要说明 |
| primary | #5B4AD6 | #5546E0 | #1A5FE0 | 主操作、选中 |
| on-primary | #FFFFFF | #FFFFFF | #FFFFFF | 主色上的文字 |
| border | #E1DBF5 | #E8E1FA | #DDE8F7 | 装饰性分割线 |
| border-strong | #776F96 | #776F96 | #627590 | 输入边界等 ≥3:1 边界 |
| success | #157A52 | #157A52 | #157A52 | 成功文本与图标 |
| warning | #8A5100 | #8A5100 | #8A5100 | 警告文本与图标 |
| danger | #B9382B | #B9382B | #B9382B | 错误/危险文本 |
| info | #2F5FD0 | #2F5FD0 | #1A5FE0 | 信息文本与图标 |

对比度由 `scripts/check_local.py`（本目录自检）、`tests/unit/tokens.test.ts` 与 axe 扫描验证：正文组合全部 ≥4.5:1，`border-strong/surface` ≥3:1。成功/警告/危险/信息色作为文本时应放在浅色表面或对应 `-soft` 背景上，不放在高饱和彩色渐变上。

## 2. 字体与排版
- **字体族**：`--uk-font-display` 用于标题（Segoe UI Variable Display / 系统中文无衬线回退），`--uk-font-sans` 用于正文，`--uk-font-mono` 用于计时与代码。
- **字号阶梯**：12 / 13 / 14 / 16 / 18 / 22 / 28 / 34 / 44 / 56px；正文默认 14–16px。
- **字重**：400 正文、500 标签/按钮、600 小标题、700 大标题；Playful 主题标题可用 800。
- **行高**：标题 1.15–1.3，正文 1.5–1.65；中文段落不超过 42 个汉字/行（桌面）。
- **数字**：统计数字使用 display 字体 + `font-variant-numeric: tabular-nums`，字号 34–56px。
- **换行**：长标题最多 2 行截断并提供完整文本；长单词使用 `overflow-wrap:anywhere`。

## 3. 间距与节奏
- 4px 基准，主要使用 4 / 8 / 12 / 16 / 20 / 24 / 28 / 32 / 40 / 48 / 64px。
- 卡片内边距：SaaS Blue 20px，Lavender 24px，Playful 24–28px；卡片间距 20px。
- 区块间距 32–48px；首屏顶部留白 24–32px；内容最大宽度 1440px。

## 4. 圆角
| Token | 值 | 用途 |
|---|---|---|
| `--uk-radius-xs` | 8px | 小标签、迷你进度条 |
| `--uk-radius-sm` | 12px | 小按钮、列表行内元素 |
| `--uk-radius-md` | 16px | 输入、内嵌小卡 |
| `--uk-radius-lg` | 24px | 中等卡片 |
| `--uk-radius-xl` | 28px | 大卡片（Lavender 26 / Playful 30 / SaaS Blue 20 通过 `--uk-radius-card`） |
| `--uk-radius-pill` | 999px | 按钮、徽标、选中指示器 |

组件统一消费 `--uk-radius-card`、`--uk-radius-control`、`--uk-radius-pill`，不硬编码主题圆角。

## 5. 阴影与层级
- `--uk-shadow-sm/md/lg`：轻冷色扩散阴影；`--uk-shadow-card` 用于白卡；`--uk-shadow-card-hover` 用于 hover 轻抬升。
- `--uk-shadow-overlay`：Modal、Drawer、Dropdown、Toast 浮层。
- z-index 语义：sticky 20、dropdown 40、overlay 60、modal 70、drawer 80、toast 90。
- 阴影不承载唯一边界信息，卡片同时具备底色差或语义边框。

## 6. 网格与断点
- 12 列网格，gap 20px，容器 1440px；内容区边距 32px（桌面）/20px（平板）/16px（移动）。
- 断点：`<768px` 移动、`768–1023px` 平板、`1024–1279px` 小桌面、`≥1280px` 桌面。
- 桌面使用不等宽 Bento（3/4/5/8 列 span）；平板重排为 2 列；移动为单列或容器内横向滚动（课程卡、时间网格）。

## 7. 图标
- 24×24 网格，线宽 1.8px，圆角端点与连接；颜色 `currentColor`。
- 内联 SVG 位于 `src/core/icons.ts`，全部原创几何路径；仅装饰的 SVG 标记 `aria-hidden="true"`。
- 图标按钮必须提供 `label`/`aria-label`，图标不能作为唯一标签。

## 8. 插画与装饰
- 语言：抽象几何与学习物件（书页、路径节点、星芒、圆环、对话气泡），不画具体人物、不模仿参考图角色。
- 色彩来自 `--uk-gradient-*` 与 `--uk-accent-*`；不引入外部图片。
- 插画只做装饰或空状态情绪，不遮挡主操作；装饰性插画 `aria-hidden="true"`。
- 所有 SVG 带 `viewBox` 与明确宽高，避免布局偏移。

## 9. 组件消费规则
- 组件 Shadow DOM 样式只使用 `var(--uk-*)`；禁止 `#hex`、`rgb()`、`hsl()` 与 `theme === '...'` 分支。
- 状态通过 `:state`、ARIA 与 `part` 暴露；主题覆盖只作用于 `src/foundations/theme.css` 中的变量。
- 组件规格位于 `docs/components/<id>.md`，API、状态、动效与无障碍以规格为契约。

## 10. 校验
```bash
python3 scripts/check_local.py
# 在工作区根目录执行完整领域检查（契约 / Token / UX / 动效 / 单元测试）：
python3 scripts/run_checks.py --output output/lumo-ui-kit --json
```
三主题对比度与语义键一致性由脚本自动校验，浏览器端由 axe 与计算样式测试补充验证。

## 11. 明暗模式与间距阶梯
- 明暗模式：三主题 × 明暗 6 套语义 Token（见 `docs/design-system/theme-spec.md` 第 8 节）；`data-uk-mode=light|dark|auto` + `uk-mode` 持久化，`auto` 跟随 `prefers-color-scheme`。
- 渐变上的白字只使用 `--uk-on-dark`；`--uk-header-dark-bg` 仅服务深色栏与 tooltip；组件不得硬编码主题/明暗分支。
- 间距阶梯：布局级间距统一 4 的倍数 `--uk-space-*` token（4/8/12/16/20/24/…）；本轮把文档站演示卡、示例页网格与右栏间距中的 18px 等非阶梯值收敛为 20px，并给演示区引入按列平衡的列流布局消除空洞。
- 暗色下重新计算阴影、半透明软色与底纹变量；文档站演示卡片 hover 使用 `--uk-shadow-card-hover`。

