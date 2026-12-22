# 组件手册 · Lilac UI Kit

版本 1.0.0 · 实时示例见 `preview/components.html` · 样式来源 `css/components.css` 与 `css/composites.css`

## 1. 约定

- 所有类以 `.uik-` 开头；块 `__元素`，修饰 `--变体`。组件只引用 `--uik-*` 变量。
- 交互行为通过 `data-uik-*` 属性挂载，不需要写 JS；需要编程调用时使用 `window.UIK`。
- 图标：`<svg class="uik-icon" aria-hidden="true"><use href="#i-<name>"></use></svg>`；图标名见 `preview/foundations.html`（47 个）。
- 可访问性：图标按钮必须写 `aria-label`；进度 / 进度环写 `role` + `aria-label`；弹窗写 `role="dialog" aria-modal="true"`。

## 2. 基础组件

### 2.1 操作

| 组件 | 类 | 变体 / 尺寸 | 说明 |
|---|---|---|---|
| 按钮 | `.uik-btn` | `--soft` `--secondary` `--ghost` `--dark` `--danger`；`--sm` `--lg` `--block` `--square` `--rounded` | 默认即主按钮（胶囊 40px）；`disabled` 或 `aria-disabled="true"` |
| 图标按钮 | `.uik-iconbtn` | `--primary` `--soft` `--dark` `--ghost`；`--sm` `--lg` | 圆形 40px，必须带 `aria-label` 或 `data-uik-tip` |
| 链接 | `.uik-link` | `--muted` `--quiet` | 主色文字；悬停出现下划线 |

### 2.2 表单

| 组件 | 类 | 说明 |
|---|---|---|
| 字段容器 | `.uik-field` | 包裹 label + 控件 + 帮助 / 错误文字 |
| 标签 / 帮助 / 错误 | `.uik-label` `.uik-help` `.uik-error` | 错误同时给输入框加 `aria-invalid="true"` 与 `aria-describedby` |
| 输入框 / 文本域 | `.uik-input` `.uik-textarea` | 42px 高、12px 圆角；错误态加 `--error`；focus 有 4px 主色光环 |
| 下拉 | `.uik-select-wrap` > `.uik-select` + 箭头图标 | 外层负责定位箭头 |
| 搜索框 | `.uik-search` > `.uik-search__input` (+ `.uik-search__kbd`) | 胶囊；`--sm` 36px、`--plain` 白底 |
| 复选 / 单选 | `.uik-check` > `input` + `.uik-check__box`；`.uik-radio` > `input` + `.uik-radio__dot` | 原生 input 隐藏但可聚焦，`:focus-visible` 样式转移到可视框 |
| 开关 | `.uik-switch` > `input` + `.uik-switch__track` | 40×24 轨道，选中滑入主色 |

### 2.3 展示

| 组件 | 类 | 变体 | 说明 |
|---|---|---|---|
| 卡片 | `.uik-card` | `--flat` `--soft` `--tint` `--dark` `--pad-lg` `--pad-none` `--interactive` | 内部：`__head` `__title` `__sub` `__foot`；hover 上浮用 `--interactive` |
| 徽标（小号大写） | `.uik-badge` | `--primary` `--mint` `--orange` `--pink` `--yellow` `--red` `--blue` `--violet` `--solid` | 22px 高，用于状态 / 分类 |
| 胶囊标签 | `.uik-chip` | 同上色调 + `--outline` `--lg`；内部 `.uik-chip__dot` | 可带图标；默认不换行（`white-space: nowrap`） |
| 头像 | `.uik-avatar` | `--xs` `--sm` `--lg` `--xl` `--ring` `--solid`；内含 `<img>` 或首字母 | 首字母背景为品牌渐变 |
| 头像组 | `.uik-avatar-group` | 末尾 `.uik-avatar-group__more` | 自动叠放并描边 |
| 进度条 | `.uik-progress` > `.uik-progress__bar` | `--sm` `--lg` `--mint` `--orange` `--pink` `--blue` `--red` `--ink` `--on-color` | 用内联 `style="--uik-progress-value: 72%"` 控制宽度 |
| 进度环 | `.uik-ring` > `.uik-ring__value` | `--sm` `--lg` `--mint` `--red` `--pink` `--orange` `--blue` | 内联 `style="--uik-ring-value: 90"`；可再覆盖 `--uik-ring-size/-thickness/-color` |
| 骨架屏 | `.uik-skeleton` | `--title` `--text` `--block` `--circle` | 微光扫过动画 |
| 分隔线 | `.uik-divider` | `--strong` `--vertical` | |
| 工具提示 | 任意元素加 `data-uik-tip="文字"` | 纯 CSS，`:hover` / `:focus-visible` 显示 | 建议配合 `aria-label` 使用 |
| 图标底 | `.uik-tile` | `--sm` `--lg` `--circle`；`--violet` `--mint` `--orange` `--pink` `--yellow` `--red` `--blue` `--neutral` `--solid` | 40px 圆角方形图标容器 |
| 提示条 | `.uik-alert` | `--success` `--warning` `--danger`；含 `__title` `__text` `__close` | 关闭按钮加 `data-uik-dismiss` |
| 空状态 | `.uik-empty` | `__art` `__title` `__text` | 引导用户下一步 |
| 表格 | `.uik-table-wrap` > `.uik-table` | 表头小写大写灰字；数字列 `.uik-table__num` | 外层负责横向滚动与圆角 |
| 列表 | `.uik-list` > `.uik-listitem` | `__main` `__title` `__meta` `__trail` | |
| 折叠面板 | `details.uik-acc` > `summary` + `.uik-acc__body` | 原生 `<details>`，无 JS | |
| 指标 | `.uik-stat` | `__label` `__value` `__delta`（`--down` `--flat`） | 用于卡片内简单指标 |

### 2.4 导航

| 组件 | 类 / 属性 | 说明 |
|---|---|---|
| 标签页 / 切换组 | `.uik-tabs` > `.uik-tab`（`.is-active`） | 容器加 `data-uik-tabs`；带面板时用 `role="tablist"` + `role="tab"` + `aria-selected` + `aria-controls`，面板 `role="tabpanel"` + `data-uik-panel="key"`（默认隐藏用 `hidden`），支持 ←/→/Home/End 键盘导航；无面板的筛选组用 `role="group"` + `aria-pressed`；`--soft` 为浅底胶囊样式 |
| 分段控件 | `.uik-segmented` > `.uik-segmented__item`（`.is-active`） | 视觉切换；需要联动时自行监听点击 |
| 面包屑 | `.uik-breadcrumb` + `.uik-breadcrumb__sep` | 末项 `aria-current="page"` |
| 分页 | `.uik-pagination` > `.uik-page`（`.is-active`） | 上下页用图标按钮样式 |
| 下拉菜单 | `.uik-dropdown` > 触发按钮 `data-uik-dropdown-toggle` + `.uik-menu`（`__label` `__item` `__sep`，`--left` `--danger`） | 需要 `aria-haspopup="menu"`、`aria-expanded="false"` |

### 2.5 浮层

| 组件 | 类 / 属性 | 说明 |
|---|---|---|
| 弹窗 | `.uik-modal`（`hidden`）> `.uik-modal__backdrop` + `.uik-modal__dialog`（`__head` `__title` `__text` `__foot`） | 打开：`data-uik-modal-open="#modal-id"`；关闭：`data-uik-modal-close`；`[data-uik-autofocus]` 指定初始焦点；Esc / 遮罩 / 焦点循环已内置 |
| Toast | `.uik-toast-region` + `.uik-toast`（`--success` `--danger`） | 自动创建区域；也可给按钮加 `data-uik-toast="消息"` `${data-uik-toast-tone}` `data-uik-toast-title` |

## 3. 复合组件

| 组件 | 类 | 关键结构 | 说明 |
|---|---|---|---|
| 应用外壳 | `.uik-app` | `--rail`；`.uik-sidebar` + `.uik-app__main`（可用 `--uik-app-sidebar` `--uik-app-padx` 调宽） | `<= 960px` 侧栏自动变为顶部横向导航 |
| 侧栏 | `.uik-sidebar` | `.uik-brand`（`__mark`）、`.uik-nav`（`__label` `__item` `.is-active`、`__badge`）、`.uik-sidebar__foot` | 建议 `nav` 带 `aria-label` |
| 图标侧轨 | `.uik-rail` | `__brand`、`__btn`（`.is-active`）、`__spacer` | 宽 88px，需配合 `.uik-app--rail` 或放在自定义框架内 |
| 顶栏 | `.uik-topbar` | `__title` `__sub` `__actions` | |
| 页头 | `.uik-pagehead` | `__title` `__sub` `__actions` | 页面主标题 + 主操作 |
| Banner | `.uik-banner` | `__title` `__text` `__actions` `__art`；`--pink` `--mint` `--blue` `--yellow` | 默认主色浅底；插画放 `__art` |
| 统计卡 | `.uik-statcard` | `__head` `__label` `__value` `__unit` `__meta` `__trend`（`--down`） | |
| 进度卡 | `.uik-progresscard` | `__head` `__icon` `__title` `__sub` `__foot`；`--orange` `--pink` `--mint` `--blue` `--yellow` | 默认 lilac 粉彩；内部进度条与文字自动跟随当前文字色 |
| 环形统计卡 | `.uik-ringstat` | `__label` `__caption`，内放 `.uik-ring` | 与进度卡配合组成仪表盘指标区；文字对比度按整卡继承 |
| 课程卡 | `.uik-course` | `--blue` `--violet` `--coral` `--mint` `--yellow`；`__head` `__title` `__desc` `__count` `__art` `__foot` `__link` | 实色卡片；黄色卡自动用深色文字 |
| 文章卡 | `.uik-article` | `__cover`（`--accent` `--mint` `--orange`）`__body` `__title` `__meta` | 封面放任意 SVG / 图片 |
| 活动卡 | `.uik-event` | `--blue`(默认) `--violet` `--yellow` `--mint` `--pink` `--primary`；`__head` `__type` `__date` `__title` `__text` `__btn` | |
| 通知条目 | `.uik-notif` | `--active`；`__title` `__text` `__time` | 配合 `.uik-tile` 图标 |
| 添加区 | `.uik-addzone` | `__plus` | 虚线按钮，用于"新建 / 添加"占位 |
| 升级卡 | `.uik-upgrade` | `__art` `__title` `__text` + `.uik-btn` | 深紫渐变推广卡 |
| 日历条 | `.uik-calstrip` | `__head` `__month` `__nav` `__days` > `.uik-calstrip__day`（`.is-active`，`aria-current="date"`） | 7 列日期选择条 |
| 周日程 | `.uik-week` | `__head` `__body` `__times` `__canvas` > `.uik-week__block`（`--mint` `--violet` `--pink` `--yellow` `--blue` `--red`） | 色块用内联 `grid-column` / `grid-row` 定位 |
| 时间线计划 | `.uik-plan` | `__item` > `__rail` + `__card`（`--tint` `--accent`）`__title` `__text` `__foot` | 虚线连接 + 圆点节点 |
| Palette 工具条 | `.uik-palette` | `__btn`（`--pink` `--blue` `--yellow` `--mint` `--add`） | 深色圆角浮动工具条 |
| Theme Dock | `.uik-dock` | `__swatch`（`--lilac` `--azure` `--cream`）、`__sep` | 固定右上角的主题 / 模式切换器；也可加在头部内并覆盖 `position: static` |
| 深色设备框 | `.uik-frame` > `.uik-frame__screen` | 外框 40px 圆角 + 10px 深色边；内屏 32px 圆角 | 用于参考图 3 的"黑框米白"场景，内屏背景由模板覆盖 |

## 4. 交互行为清单（js/components.js）

| 行为 | 挂载方式 | 说明 |
|---|---|---|
| 主题切换 | `data-uik-theme-btn="lilac|azure|cream"`；`data-uik-theme-select` | 写 `data-theme`、存 `localStorage`、触发 `uik:themechange` |
| 深浅模式 | `data-uik-mode-toggle` | 切换 `data-mode`；按钮内 `[data-uik-mode-label]` 文案、`<use>` 图标自动从 sun 切到 moon |
| 下拉菜单 | `data-uik-dropdown-toggle` | 点击外部 / Esc / 点击菜单项自动收起；切换 `aria-expanded` |
| 标签页 | `data-uik-tabs`（值可选：面板容器选择器）+ `data-uik-tab` + `data-uik-panel` | 切换 `.is-active`、`aria-selected` 与 `hidden` |
| 弹窗 | `data-uik-modal-open="#id"`、`data-uik-modal-close`、`data-uik-autofocus` | 锁定页面滚动、Esc 关闭、Tab 焦点循环、关闭后焦点归还触发按钮 |
| Toast | `data-uik-toast="消息"` + `data-uik-toast-tone` + `data-uik-toast-title`，或 `UIK.toast()` | 3.2s 自动消失，悬停暂停计时 |
| 关闭提示 | `data-uik-dismiss` | 关闭最近的 `.uik-alert` 或 `.uik-toast` |
| 复制 | `data-uik-copy`（可填目标选择器） | 复制范围：`[data-uik-copy-scope]` 内的 `pre/code`；成功后按钮加 `.is-copied` 并弹 Toast |

## 5. JS API（window.UIK）

| 方法 | 说明 |
|---|---|
| `UIK.setTheme(name, persist = true)` | 切换主题（`lilac` / `azure` / `cream`） |
| `UIK.setMode("light" | "dark", persist = true)` | 切换深浅模式 |
| `UIK.toggleMode()` | 深浅模式互换 |
| `UIK.theme()` / `UIK.mode()` | 读取当前值 |
| `UIK.toast(message, { title, tone, duration })` | 弹 Toast；`tone`: `info` / `success` / `danger` |
| `UIK.openModal(selectorOrEl, opener)` / `UIK.closeModal(selector?)` | 程序化打开 / 关闭弹窗 |
| `UIK.icon(name, className?)` | 返回图标 SVG 字符串（仅用于可信的静态名称） |
| `UIK.icons` | 图标名数组（47 个） |
| 事件 `uik:themechange` | `document` 上派发，`event.detail = { theme, mode }` |

## 6. 可复制片段

按钮 + 图标：

```html
<button type="button" class="uik-btn uik-btn--soft">
  <svg class="uik-icon" aria-hidden="true"><use href="#i-plus"></use></svg>
  新建项目
</button>
```

卡片 + 进度：

```html
<article class="uik-card">
  <div class="uik-card__head">
    <h3 class="uik-card__title">Design system v1.0</h3>
    <span class="uik-chip uik-chip--mint"><span class="uik-chip__dot"></span>On track</span>
  </div>
  <div class="uik-progress" role="progressbar" aria-label="Design system v1.0 进度"
       aria-valuemin="0" aria-valuemax="100" aria-valuenow="72"
       style="--uik-progress-value: 72%;">
    <div class="uik-progress__bar"></div>
  </div>
</article>
```

下拉菜单：

```html
<div class="uik-dropdown">
  <button type="button" class="uik-btn uik-btn--secondary" data-uik-dropdown-toggle aria-haspopup="menu" aria-expanded="false">
    更多操作
  </button>
  <div class="uik-menu" role="menu">
    <button type="button" class="uik-menu__item" role="menuitem">编辑</button>
    <div class="uik-menu__sep"></div>
    <button type="button" class="uik-menu__item uik-menu__item--danger" role="menuitem">删除</button>
  </div>
</div>
```

弹窗：

```html
<button type="button" class="uik-btn" data-uik-modal-open="#demo-modal">打开弹窗</button>

<div class="uik-modal" id="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title" hidden>
  <div class="uik-modal__backdrop" data-uik-modal-close></div>
  <div class="uik-modal__dialog">
    <div class="uik-modal__head">
      <h2 class="uik-modal__title" id="demo-modal-title">标题</h2>
    </div>
    <p class="uik-modal__text">弹窗正文。</p>
    <div class="uik-modal__foot">
      <button type="button" class="uik-btn uik-btn--secondary" data-uik-modal-close>取消</button>
      <button type="button" class="uik-btn" data-uik-modal-close data-uik-autofocus>确定</button>
    </div>
  </div>
</div>
```

## 7. 扩展组件检查清单

1. 颜色 / 圆角 / 间距只引用 `--uik-*`；需要新值时改 `tokens/tokens.json` 并重新生成。
2. 类名 `.uik-<name>`，修饰 `--variant`，元素 `__part`。
3. 交互用 `data-uik-*` 并在 `components.js` 用事件委托实现；不要内联 `onclick`。
4. 语义化标签 + 键盘可达 + ARIA；装饰性 SVG 加 `aria-hidden="true"`。
5. 在 `preview/components.html` 添加示例，更新 `COMPONENTS.md`、`CHANGELOG.md`。
6. 运行 `python tools/check.py`，全部通过后提交。
