# 令牌手册 · Lilac UI Kit

令牌唯一来源：`tokens/tokens.json` → 运行 `python tools/build_tokens.py` → 生成 `tokens/tokens.css`。
`tokens.css` 顶部标注"不要手改"；`python tools/build_tokens.py --check` 或 `python tools/check.py` 会校验二者一致。

## 1. 命名约定

- 所有 CSS 变量以 `--uik-` 开头，避免污染宿主项目。
- 原始色板：`--uik-<family>-<step>`（如 `--uik-violet-500`、`--uik-ink-900`）；步数越大越浅（`ink` 相反：`ink-950` 最深）。
- 尺寸与效果：`--uik-text-*`、`--uik-space-*`、`--uik-radius-*`、`--uik-shadow-*`、`--uik-dur-*`、`--uik-ease-*`、`--uik-z-*`。
- 语义令牌：`--uik-bg`、`--uik-surface`、`--uik-text`、`--uik-primary` 等 38 个（见下表），随主题与模式切换。

## 2. tokens.json 结构

```jsonc
{
  "name": "Lilac UI",
  "version": "1.0.0",
  "primitives": { "ink": { "950": "#0B0B1E", "...": "..." }, "violet": { "...": "..." } },
  "scales": { "font-sans": "...", "text-base": "0.9375rem", "space-4": "1rem", "radius-xl": "1.5rem", "shadow-card": "...", "...": "..." },
  "darkScales": { "shadow-card": "..." },
  "shared": {
    "light": { "blue": "...", "blue-soft": "...", "mint": "...", "...": "..." },
    "dark":  { "blue": "...", "blue-soft": "...", "mint": "...", "...": "..." }
  },
  "themes": {
    "lilac": { "label": "Lilac 紫", "light": { "bg": "...", "primary": "...", "accent": "..." }, "dark": { "...": "..." } },
    "azure": { "...": "..." },
    "cream": { "...": "..." }
  }
}
```

生成规则：

| 选择器 | 内容 |
|---|---|
| `:root` | 原始色板 + 通用尺度（字体、字阶、间距、圆角、阴影、动效、层级、断点、图标尺寸） |
| `:root, [data-theme="lilac"]` | lilac 浅色语义令牌（默认） |
| `[data-theme="azure"]` / `[data-theme="cream"]` | azure / cream 浅色语义令牌 |
| `:root[data-mode="dark"], [data-theme="lilac"][data-mode="dark"]` | lilac 深色（含深色阴影覆盖） |
| `[data-theme="azure"][data-mode="dark"]` / `[data-theme="cream"][data-mode="dark"]` | azure / cream 深色 |

`<html>` 上同时设置 `data-theme` 与 `data-mode`；不写 `data-theme` 时默认 `lilac`。脚本切换时会同时写入两个属性。

## 3. 原始色板

| 家族 | 色阶 | 气质与用途 |
|---|---|---|
| `ink` | 0 / 50 / 100 / 200 / 300 / 400 / 500 / 600 / 700 / 800 / 900 / 950 | 墨蓝中性色：正文、边框、深色画框、白（0）= `#FFFFFF` |
| `violet` | 50–700 | Lilac 主色（600 `#5B4BE8`）、紫色装饰与升级卡 |
| `blue` | 50–700 | Azure 主色（600 `#1F6FEB`）、信息、蓝色进度 |
| `mint` | 50–700 | 成功 / 完成、薄荷点缀 |
| `orange` | 50–700 | 提醒、蜜桃进度卡 |
| `pink` | 50–700 | 高优先级、粉紫进度卡、高亮 |
| `yellow` | 50–700 | 中等优先级、黄色课程卡、周日程块 |
| `red` | 50–700 | 错误、危险、逾期、红色课程卡 |

完整取值见 `tokens/tokens.json` 或 `preview/foundations.html` 色板（实时显示计算值）。

## 4. 语义令牌（38 个）

| 令牌 | 含义 | lilac light 示例 |
|---|---|---|
| `--uik-bg` | 页面画布 | `#F2F0FA` |
| `--uik-bg-subtle` | 画布上的轻微分区 | `#E9E6F7` |
| `--uik-surface` | 卡片 / 弹层 / 输入框底 | `#FFFFFF` |
| `--uik-surface-2` | 卡片内嵌浅底、次级区域 | `#F8F7FD` |
| `--uik-surface-3` | 轨道、禁用底、悬浮底 | `#EFEDF9` |
| `--uik-surface-inverse` | 反色面（深色按钮、Toast 反向） | `#17162E` |
| `--uik-text` | 正文与标题 | `#17162E` |
| `--uik-text-muted` | 次要说明 | `#5F5E82` |
| `--uik-text-subtle` | 元信息、表头、占位符（≥ 4.5:1） | `#67668C` |
| `--uik-text-inverse` | 反色面上的文字 | `#FFFFFF` |
| `--uik-text-on-primary` | 主色面上的文字 | `#FFFFFF` |
| `--uik-border` | 控件边框 | `#E4E1F2` |
| `--uik-border-strong` | 强调边框、虚线添加区（装饰） | `#CBC7E1` |
| `--uik-border-subtle` | 分割线、卡片描边 | `#EFEDF8` |
| `--uik-border-control` | 输入框 / 下拉 / 复选 / 开关边界（surface 上 ≥ 3:1） | `#8D8AAE` |
| `--uik-primary` / `-hover` / `-active` | 主色与交互态 | `#5B4BE8` / `#4B3BD6` / `#3F31BC` |
| `--uik-primary-soft` | 主色浅底（选中态、柔和按钮） | `#ECE9FE` |
| `--uik-primary-contrast` | 主色对比色 | `#FFFFFF` |
| `--uik-accent` / `--uik-accent-soft` | 主题强调色（lilac / azure 为深玫红，cream 为深薄荷） | `#A82C7E` / `#FDEBF7` |
| `--uik-blue` / `--uik-blue-soft` | 信息、蓝色点缀 | `#155CCB` / `#E8F1FF` |
| `--uik-mint` / `--uik-mint-soft` | 成功、完成 | `#0A7A58` / `#E2FAF0` |
| `--uik-orange` / `--uik-orange-soft` | 警告、提醒 | `#A8530A` / `#FFF3E0` |
| `--uik-pink` / `--uik-pink-soft` | 高亮、粉色点缀 | `#A82C7E` / `#FDEBF7` |
| `--uik-yellow` / `--uik-yellow-soft` | 中等优先级、黄色点缀（深琥珀文字） | `#7A5A00` / `#FFF7DA` |
| `--uik-red` / `--uik-red-soft` | 错误、危险、逾期 | `#B23632` / `#FEEDEC` |
| `--uik-violet` / `--uik-violet-soft` | 紫色点缀 | `#5B4BE8` / `#ECE9FE` |
| `--uik-focus` | 焦点环颜色（4px 扩散） | `rgba(91,75,232,.45)` |
| `--uik-overlay` | Modal 遮罩 | `rgba(15,14,40,.48)` |

深色模式下 `text-on-primary` 会随主题主色亮度取深色或白色（例如 lilac 深色主色为 `#9C90FF`，其上文字为 `#131226`），组件无需关心。

> 对比度约定：浅色模式下状态色（`blue` / `mint` / `orange` / `pink` / `yellow` / `red`）取 700 阶深色值，保证在各自 `-soft` 底与 `surface` 上的文字、图标对比度 ≥ 4.5:1；亮色原始值（如 `--uik-mint-400`、`--uik-orange-400`）只用于进度卡粉彩底、装饰与日程色块。

## 5. 三套主题

| 主题 | 主色 light / dark | 画布 light / dark | 适用场景 |
|---|---|---|---|
| `lilac` | `#5B4BE8` / `#9C90FF` | `#F2F0FA` / `#0F0E1C` | 默认主风格：项目管理、学习平台（参考图 1、2） |
| `azure` | `#155CCB` / `#5FA0FF` | `#F0F4FB` / `#0B1220` | 蓝调工作台、课程活动（参考图 4） |
| `cream` | `#1C1B22` / `#F5F2EA` | `#F6F3EC` / `#131210` | 黑框米白 + 糖果色（参考图 3）；cream 的主色是墨黑，深色下翻转为米白 |

三套主题共享同一组 8 个辅助状态色（原始色板 `violet` / `blue` / `mint` / `orange` / `pink` / `yellow` / `red` 与 `ink`），主题之间只替换表面、文字、边框、主色与 `accent`。

糖果色语义（`mint` / `orange` / `pink` / `yellow` / `red` / `blue` / `violet`）在三套主题中保持一致，只随 light / dark 调整明度。

## 6. 尺度类令牌

| 类别 | 令牌 |
|---|---|
| 字体 | `--uik-font-sans`、`--uik-font-mono` |
| 字阶 | `--uik-text-2xs` … `--uik-text-6xl`（共 11 档） |
| 字重 | `--uik-weight-regular` 400 … `--uik-weight-extrabold` 800 |
| 行高 / 字距 | `--uik-leading-tight/snug/normal/relaxed`、`--uik-tracking-tight/normal/wide` |
| 间距 | `--uik-space-0` … `--uik-space-12`（4px 递进：0,.25,.5,.75,1,1.25,1.5,2,2.5,3,4,5,6 rem） |
| 圆角 | `--uik-radius-xs/sm/md/lg/xl/2xl/3xl/pill` |
| 阴影 | `--uik-shadow-sm/md/lg/xl/card`（深色模式覆盖为更深投影） |
| 动效 | `--uik-dur-fast` 120ms、`--uik-dur` 200ms、`--uik-dur-slow` 320ms、`--uik-ease`、`--uik-ease-spring` |
| 层级 | `--uik-z-sticky` 20、`--uik-z-dropdown` 30、`--uik-z-modal` 60、`--uik-z-toast` 70 |
| 断点 | `--uik-bp-sm/md/lg/xl`（480 / 768 / 1024 / 1280px，供 JS 与文档使用） |
| 图标 | `--uik-icon-sm` 16px、`--uik-icon` 20px、`--uik-icon-lg` 24px |

## 7. 定制流程

1. 修改 `tokens/tokens.json`（改色值、增删主题、调整圆角 / 阴影）。
2. 运行 `python tools/build_tokens.py` 重新生成 `tokens/tokens.css`。
3. 运行 `python tools/build_tokens.py --check` 与 `python tools/check.py`，确认一致且无硬编码颜色、无失效引用。
4. 在 `preview/theme-lab.html` 里实时试色并点"复制"导出 CSS 覆盖片段，可快速粘贴到临时页面验证。

**仅临时改某几个页面**：直接在页面内写覆盖块（放在 `tokens.css` 之后）：

```css
:root {
  --uik-primary: #7C3AED;
  --uik-radius-xl: 20px;
}
```

**让新主题永久生效**：在 `tokens.json` 的 `themes` 下新增一个键（如 `"sunset": { "label": "Sunset", "light": {...}, "dark": {...} }`），重新生成；如需在页面右上角 Dock 或 `UIK.setTheme` 中可选，把主题名加入 `js/components.js` 的 `THEMES` 数组，并在模板 Dock 里加一个色点按钮。

**深色模式适配注意**：

- 深色主色通常更亮（`#9C90FF`），对应 `--uik-text-on-primary` 应改为深色文字，保证按钮对比度。
- 糖果色的 `-soft` 版本在深色下为深色底（如 `#1A2C4C`），`--uik-*-soft` 文案色提亮（如 `#7DB3FF`），所以在 `.uik-chip--mint` 等组件里直接组合即可，无需单独写深色样式。
- 覆盖 `--uik-shadow-*` 为更深的投影，避免浅底阴影在深色画布上"发灰"。

## 8. 常见问题

- **为什么我不能在组件里直接写颜色？** 写死颜色会让主题 / 深浅模式失效，`tools/check.py` 会报 FAIL。确实需要新色时，先加进 `tokens.json`。
- **`color-mix()` 能用吗？** 可以。套件用它从语义令牌派生半透明 / 混合色（如 `--uik-progresscard` 的粉彩底），避免新增令牌。
- **令牌文件可以只拷 CSS 吗？** 可以。`tokens.css` 自包含全部变量；`tokens.json` 是给构建 / 生成与跨平台消费（如 Tailwind、Figma Tokens、原生端）使用的源数据。
