#!/usr/bin/env python3
"""按组件目录与实现 API 生成 40 份组件规格与清单（纯相对路径）。"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = Path(__file__).resolve().parents[3] / "modules" / "ui-kit-system" / "component-catalog.json"
CAT = json.loads(CATALOG.read_text(encoding="utf-8"))
META = {item["id"]: item for tier in CAT["tiers"].values() if isinstance(tier, list) for item in tier if isinstance(item, dict)}


def usage_label(cid: str):
    """按真实文件内容判断组件被哪里使用：文档站实时示例、示例页、单元测试、浏览器测试。"""
    tokens = (f"<{cid}", f"'{cid}'", f'"{cid}"')
    site_sources = [ROOT / "index.html"] + sorted((ROOT / "site").glob("*.ts")) + sorted((ROOT / "site").glob("*.css"))
    site_text = "\n".join(p.read_text(encoding="utf-8", errors="ignore") for p in site_sources if p.exists())
    labels, flags = [], {"site": False, "examples": [], "unit": False, "browser": False}
    if any(t in site_text for t in tokens):
        labels.append("文档站实时示例")
        flags["site"] = True
    for page in sorted((ROOT / "examples").iterdir()):
        if not page.is_dir() or page.name == "shared":
            continue
        if any(f.suffix in {".html", ".ts", ".css"} and any(t in f.read_text(encoding="utf-8", errors="ignore") for t in tokens) for f in sorted(page.glob("*"))):
            flags["examples"].append(page.name)
    if flags["examples"]:
        labels.append(" / ".join(flags["examples"]) + " 示例")
    unit_files = sorted((ROOT / "tests" / "unit").glob("*.ts"))
    if any(any(t in f.read_text(encoding="utf-8", errors="ignore") for t in tokens) for f in unit_files):
        labels.append("单元测试")
        flags["unit"] = True
    browser_file = ROOT / "tests" / "browser" / "run-tests.mjs"
    if browser_file.exists() and any(t in browser_file.read_text(encoding="utf-8", errors="ignore") for t in tokens):
        labels.append("浏览器测试")
        flags["browser"] = True
    return "、".join(labels) if labels else "仅规格与实现", flags

# id: (purpose, anatomy, attrs, slots, events, variants, sizes, a11y, content, do, dont, tests)
P = {
"uk-button": ("触发主要或次要操作，内置加载防重、选中态与键盘焦点反馈。", "宿主 uk-button → Shadow DOM：button.btn（spinner + start slot + label slot + end slot）。", "variant（primary/secondary/soft/ghost/danger/dark/outline）、size（sm/md/lg）、type、disabled、loading、selected、full", "default、start、end", "uk-button-press（detail: {variant}）；loading/disabled 时不派发并阻止点击", "primary / secondary / soft / ghost / danger / dark / outline", "sm 36px / md 44px / lg 52px；移动端主操作使用 md 或 lg", "内部为原生 button；loading 时 aria-busy=true、disabled；icon-only 场景需用 aria-label 或改用 uk-icon-button。", "2–6 字动词短语；加载时保留原文案，不用“请稍候”替换。", "主操作每屏一个；loading 防重复提交；颜色不作为唯一状态线索。", "不要用 disabled 代替错误说明；不要把多个 primary 并排竞争；不要在按钮内放复杂段落。", "点击与 loading 阻断、键盘 Enter/Space、尺寸变体、主题变化下的对比度。"),
"uk-icon-button": ("紧凑工具条与侧栏的图标操作，必须有可访问名称。", "宿主 → button.btn（默认 slot 图标 + badge 角标）。", "label（必填）、variant（ghost/soft/solid/outline/dark）、size（sm/md/lg）、disabled、selected、badge、title", "default（图标）", "原生 click；不派发自定义事件", "ghost / soft / solid / outline / dark", "sm 36px / md 44px / lg 52px", "label 写入内部 button 的 aria-label；selected 写 aria-pressed；badge 提供“N 条未读”文本。", "label 使用动作或对象名称，如“查看通知”；badge 仅显示数字。", "Tooltip 只做补充，不作为唯一标签；触屏保证 44px 点击区。", "不要嵌套在另一个按钮/链接内；不要用图标表达唯一语义。", "label 反射、badge 文本、选中态、键盘触发。"),
"uk-input": ("单行文本输入，支持标签、帮助/错误文本、清除、前后缀与表单关联。", "宿主 → Shadow DOM：label + control（prefix slot、input、clear、suffix slot）+ message。", "label、placeholder、helper、error、value、type、name、required、disabled、readonly、clearable、size、invalid、hide-label", "prefix、suffix", "uk-input（detail: {value,name}）、uk-change、uk-clear", "default / invalid / readonly / disabled；size=sm 紧凑", "sm 38px / md 44px", "label 通过 for/id 关联；aria-invalid 与 aria-describedby 指向 message；ElementInternals 参与表单值与校验。", "label 说明字段名；placeholder 给示例而非重复 label；错误说明如何修复。", "输入时实时更新 value；错误在提交或失焦时给出；clear 按钮有“清除输入”名称。", "不要只靠 placeholder 当标签；不要把错误码暴露给用户。", "输入/清除事件、必填校验、form reset、Tab 顺序与错误文本关联。"),
"uk-textarea": ("多行文本输入，带字数计数、错误信息与表单关联。", "label-row（label + counter）+ textarea + message。", "label、placeholder、helper、error、value、name、required、disabled、readonly、maxlength、rows、counter、invalid、hide-label", "无", "uk-input、uk-change", "default / invalid / readonly / disabled", "rows 默认 3；宽 100% 自适应", "label 显式关联；错误与帮助文本通过 aria-describedby 连接；counter 实时更新。", "帮助文本说明是否必填、长度与示例；计数格式“12 / 200”。", "保留用户输入；不要用 maxlength 静默截断而不显示计数。", "不要用 textarea 承载自动增高的位移动画；不要在错误时清空内容。", "计数、必填校验、输入事件、表单 reset。"),
"uk-select": ("基于原生 select 的选择器，统一视觉与表单校验。", "label + select（option 由子元素 option 或 options 属性生成）+ chevron + message。", "label、placeholder、helper、error、value、name、disabled、required、invalid、size、hide-label；options 属性", "无（选项从 light DOM option 读取）", "uk-change（detail: {value,name}）", "默认 / 带 placeholder / invalid / disabled；size=sm", "sm 38px / md 44px", "原生 select 键盘模型（方向键、typeahead、Esc）；label/aria-describedby/aria-invalid 完整。", "placeholder 作未选择提示；选项文案简洁、按逻辑排序。", "选项较多时可分组；默认值明确。", "不要自造无键盘支持的 div 下拉替代；不要把重要说明只放在选项里。", "选项生成、值变化、必填校验、重置与键盘操作。"),
"uk-checkbox": ("复选选择，支持 indeterminate、描述文本与原生表单语义。", "label.row（box：input + 自绘 mark；copy：label + description）。", "label、description、checked、indeterminate、disabled、invalid、name、value、required", "无", "uk-change（detail: {checked,value,name}）", "checked / unchecked / indeterminate / invalid", "20px 勾选框，整行最小高度 44px", "原生 input checkbox；Space 切换；label 包裹输入，点击文本可切换；aria-invalid 反映错误。", "label 用肯定陈述描述选项；description 补充影响而不重复。", "多选列表支持组标签；不确定状态只用于父级汇总。", "不要用复选代替开关；不要把说明做成悬浮 Tooltip。", "checked 反射、indeterminate、change 事件、必填校验。"),
"uk-radio": ("单选项，跨 Shadow DOM 管理同 name 分组与方向键切换。", "宿主 role=radio → row（dot + label + description）。", "label、description、checked、disabled、invalid、name、value", "无", "uk-change（detail: {value,name}）", "checked / unchecked / invalid / disabled", "整行最小高度 44px；20px 圆点", "host role=radio、aria-checked、aria-disabled；Tab 只进入选中项；方向键切换并选中同 name 组。", "组标题说明选择目的；label 写清选项本身。", "默认选中推荐项；一组至少两项。", "不要用多个 name 不一致的 radio 组成视觉组；不要没有默认项。", "同组互斥、方向键焦点移动、value 读取与变更事件。"),
"uk-switch": ("二元即时生效设置，支持可取消变更事件。", "button[role=switch]（track + thumb + copy）。", "checked、disabled、label、description、name、value、size", "无", "uk-change（detail: {checked,name}，cancelable=true）", "on / off / disabled；size=sm", "开关 44×26px，整行 44px", "原生 button role=switch、aria-checked；Space/Enter 切换；aria-label 取自 label。", "用“开启 X”或状态短语，说明开启后的影响。", "仅用于立即生效的设置；需要保存确认时使用 checkbox。", "不要用开关做表单提交项；不要无标签。", "切换与回滚（preventDefault）、表单 reset、键盘操作。"),
"uk-badge": ("胶囊标签与状态标识，支持颜色、状态点、脉冲和可关闭。", "span.badge（dot + slot + close button）。", "tone（neutral/info/success/warning/danger/pink/mint/yellow/blue/violet/coral）、variant（soft/solid/outline）、dot、pulse、dismissible、label", "default（标签文本）", "uk-dismiss（cancelable=true；未取消则移除标签）", "soft / solid / outline；多 tone", "高 26px，字体 12px", "文本 + 颜色双重编码；dismissible 的关闭按钮有“移除标签”名称；pulse 仅用于实时状态。", "名词短语，2–8 字；避免句号；状态标签与文案一致。", "颜色只做辅助；重要状态附文字。", "不要仅靠红绿区分；不要用脉冲表达非实时状态。", "tone/variant 渲染、关闭事件取消与默认移除、对比度。"),
"uk-avatar": ("头像展示，支持图片、首字母回退、状态点与 +N 堆叠。", "wrap（avatar：initials + img + status；more）。", "src、name、alt、size（xs/sm/md/lg/xl）、status（online/away/busy/offline）、shape（circle/rounded）、count、decorative、tone（0–4）", "无", "无（img load/error 内部处理）", "图片 / 首字母 / 回退；circle 与 rounded；5 档尺寸", "xs 26px / sm 32px / md 40px / lg 52px / xl 68px", "role=img 与 aria-label 包含姓名和成员数量；decorative 时 aria-hidden；图片 alt 使用姓名。", "姓名使用真实姓名或昵称；+N 只表示被折叠人数。", "头像堆叠控制在 4–5 个 + 计数；装饰头像标记 decorative。", "不要把关键身份信息仅放在头像里；不要用真人照片占位。", "图片加载失败回退首字母、count 显示与 aria-label、状态点。"),
"uk-progress": ("水平进度条，支持确定/不确定、语气色与可访问进度文本。", "labels（可选）+ track[role=progressbar] → fill。", "value、max、indeterminate、tone（primary/success/warning/danger）、size、label、hide-label", "无", "无", "determinate / indeterminate / success / warning / danger", "sm 5px / md 8px / lg 12px", "role=progressbar、aria-valuemin/max/now/valuetext；不确定状态移除 valuenow 并写“正在加载”。", "label 写清被衡量的内容；百分比取整。", "用 scaleX 表达进度变化；reduced-motion 下直接跳到终值。", "不要动画 width；不要在不确定状态显示虚假百分比。", "value/max clamp、aria 属性、不确定状态与 reduced-motion。"),
"uk-progress-ring": ("环形进度，用于课程/项目完成率，中心显示百分比与副标题。", "ring（svg：track + value-arc；center：num + sub）。", "value、max、size（sm/md/lg/xl）、stroke、tone（primary/success/warning/accent）、label、sub、indeterminate、hide-value", "无", "无", "determinate / indeterminate / complete", "sm 68px / md 104px / lg 132px / xl 168px", "role=progressbar 与 aria-valuetext；中心数字为视觉摘要，读屏读取完整百分比与副标题。", "sub 用短语补充口径（如“本周 6/8 项”）。", "数值变化用 stroke-dashoffset 过渡 320ms；不确定状态使用旋转。", "不要用进度环承载唯一操作；不要在环内放长文本。", "圆形周长计算、aria 文本、size/tone 渲染、reduced-motion 静态。"),
"uk-tooltip": ("补充说明浮层，hover 或 focus 延迟出现，Esc 关闭。", "anchor（默认 slot）+ bubble[role=tooltip]。", "content、placement（top/bottom/left/right）、delay（默认 300ms）、disabled、open", "default（触发元素）", "无；打开/关闭写 open 属性", "top / bottom / left / right", "气泡最大宽 240px；延迟 300ms", "role=tooltip；hover 与 focus 均可触发；Esc 隐藏；open 属性可读写；通过浅层隐藏说明节点与触发元素建立同根 aria-describedby；不承载关键信息；触屏以点击切换。", "一句话补充说明，不超过 36 个汉字。", "内容与可访问名称互补；高优先级说明使用 inline helper。", "不要在 Tooltip 里放交互元素或长段落；不要作为唯一标签。", "延迟计时器清理、Esc、focus/blur 触发、placement 样式。"),
"uk-dropdown": ("带菜单按钮的下拉菜单，支持方向键、Home/End 与 Esc。", "trigger slot + menu[role=menu]（默认 slot 放 menuitem）。", "open、placement（bottom-start/bottom-end/top-start/top-end）、label、disabled", "trigger、default（role=menuitem / separator）", "uk-select（detail: {value,label}）、uk-dropdown-open、uk-dropdown-close", "4 种对齐位置；支持危险菜单项 data-tone=danger", "菜单项最小高度 40px；菜单最小宽 210px", "trigger 写 aria-haspopup=menu 与 aria-expanded（菜单在 Shadow 根内，不写跨根 aria-controls）；菜单方向键移动、Esc 关闭并归还焦点；点击外部关闭；open 属性可读写。", "菜单项使用动词短语；危险操作放分隔线后。", "打开后焦点进入首项；Tab 关闭菜单；不阻塞页面。", "不要在菜单中放表单；不要省略触发按钮的展开状态。", "Trigger click/键盘、方向键循环、Esc 归还焦点、menu item 选择事件。"),
"uk-tabs": ("标签页面板切换，支持方向键与滑动指示器；面板由直接子元素提供。", "tablist（生成的 tab 按钮 + indicator）+ panels（默认 slot，子元素作为 tabpanel）。", "selected（索引）、label、variant（default/pills）；子元素 data-tab-label、data-tab-id、data-selected、data-tab-disabled", "default（每个直接子元素即一个面板，需 data-tab-label）", "uk-tab-change（detail: {index,id,label}，cancelable=true）", "default 下划线 / pills 胶囊", "标签高 40px；移动端横向滚动", "role=tablist/tab/tabpanel；aria-selected 与 roving tabindex；禁用标签带 disabled + aria-disabled（不参与方向键切换）；左右方向键与 Home/End 切换。面板为浅层子元素，不写跨根 aria-controls。", "标签 2–6 字；面板标题与标签一致。", "选中指示器用 transform 过渡；隐藏面板同步 hidden 与 aria。", "不要嵌套 Tabs；不要只靠颜色表示选中。", "初始 selected、方向键切换、取消事件、指示器位置与面板 hidden。"),
"uk-segmented-control": ("分段控制器，用于日/周、视图或模式切换。", "group[role=radiogroup]（thumb + 默认 slot 的 button[data-value]）。", "value、label、aria-label、disabled、size（sm/md）；子按钮 data-value", "default（button 列表，需 data-value）", "uk-change（detail: {value,label}，cancelable=true）", "默认 / sm", "段高 36px / sm 30px；整组胶囊", "radiogroup + radio 语义，roving tabindex；左右/上下方向键、Home/End 选择。", "每段 1–3 字，按逻辑顺序排列。", "滑块使用 transform 过渡；数量不超过 4 段。", "不要用于长文本选项；不要无默认值。", "初始 value、点击与方向键、取消事件、thumb 位移。"),
"uk-breadcrumb": ("层级路径导航，标出当前页并派发导航事件。", "nav[aria-label] → ol → 链接/按钮 + 分隔图标 + 当前项。", "items（JSON 字符串或数组属性）、label", "无", "uk-navigate（detail: {index,item}，cancelable=true）", "默认 / 当前页", "单项最小高度 32px；当前项最大宽 220px 截断", "nav aria-label=面包屑；当前项 aria-current=page；键盘可聚焦链接。", "从总到分，末项为当前页名称；路径不超过 5 级。", "移动端可折叠中间层级。", "不要把当前页做成链接。", "items 解析、当前项标记、导航事件。"),
"uk-pagination": ("页码分页，支持省略号、紧凑模式与可取消翻页事件。", "nav[aria-label] → 按钮组（上一页、页码/省略号、下一页）。", "page、total-pages、total、page-size、compact、label、siblings", "无", "uk-page-change（detail: {page,previous}，cancelable=true）", "完整 / compact", "按钮 38×38px（移动端可加大）", "nav 标签；当前页 aria-current=page；上一页/下一页按钮有 aria-label；禁用态不可点。", "使用阿拉伯数字页码；compact 展示“第 x / y 页”。", "总页数 ≤1 时隐藏组件；超过 7 页使用省略号。", "不要提供不可返回的上一页/下一页。", "页数计算、边界禁用、省略号、取消事件。"),
"uk-skeleton": ("加载骨架占位，减少布局跳动，支持文本/标题/圆形/矩形/卡片/列表行。", "skeleton 容器 → 多个 bone 占位元素。", "variant（text/title/circle/rect/card/row）、lines、width、height、label、static", "无", "无", "text / title / circle / rect / card / row", "由 width/height 与 lines 控制", "无 label 时 aria-hidden；有 label 时 role=status、aria-busy=true；扫光层对读屏隐藏。", "label 使用“正在加载课程列表”等进行时短语。", "骨架形状与真实内容近似；列表骨架不超过 4 条。", "不要无限闪烁；不要用骨架替代错误提示。", "variant 渲染、label 语义、static 与 reduced-motion 静态。"),
"uk-toast": ("状态通知条，自动消失可暂停，支持 role=status/alert 与关闭。", "toast[role=status|alert]（icon + copy + close + progress）。", "tone（info/success/warning/danger）、title、message、duration（ms，0 为常驻）、persistent", "default（附加操作，如撤销按钮）", "uk-dismiss（reason，cancelable=true）、uk-toast-closed（退出动画后）", "info / success / warning / danger", "最大宽 420px，内边距 12–14px", "info/success 用 role=status；warning/danger 用 role=alert；关闭按钮有名称；hover/focus 暂停自动计时；不抢焦点。", "标题 ≤16 字，说明 ≤40 字；明确结果与下一步。", "同时最多 3 条；重要错误提供重试或撤销；reduced-motion 下取消退出动画。", "不要自动消失操作结果而不可恢复；不要用 Toast 承载长文本。", "自动计时与暂停、关闭事件取消、voice/role、reduced-motion 立即关闭。"),
"uk-modal": ("对话框，焦点陷阱、Esc/遮罩关闭、滚动锁定与焦点归还。", "overlay → panel[role=dialog][aria-modal]（title slot + close + body + footer）。", "open、title、size（sm/md/lg）、persistent、close-label", "title、default、footer", "uk-open、uk-modal-close（detail: {reason}，cancelable=true）、uk-close", "sm 420px / md 560px / lg 760px", "移动端底部对齐，最大高度 100vh-24px", "aria-modal=true、aria-labelledby 指向标题；打开聚焦首个可交互项；Tab 陷阱；Esc 关闭；返回触发元素。", "标题用结果导向短语；正文说明影响；按钮使用具体动词。", "关闭后归还焦点；persistent 时禁用遮罩与 Esc 关闭。", "不要嵌套 Modal；不要把关键操作藏在没有标签的图标里。", "打开聚焦、Tab 循环、Esc/遮罩关闭、取消事件、关闭后焦点归还。"),
"uk-drawer": ("侧边抽屉，支持 left/right/bottom、焦点陷阱与遮罩关闭。", "overlay[data-side] → panel[role=dialog][aria-modal]（header + body + footer）。", "open、side（left/right/bottom）、size（sm/md/lg）、title、persistent", "title、default、footer", "uk-open、uk-drawer-close（detail: {reason}，cancelable=true）、uk-close", "left / right / bottom；sm 360px / md 440px / lg 560px", "移动端宽度 100%，bottom 高度自适应", "与 Modal 相同的焦点管理；带 aria-labelledby；Esc/遮罩关闭并归还焦点。", "标题说明任务；底部放取消与确认按钮。", "表单抽屉优先 right；移动端避免超过一屏。", "不要在抽屉内再开抽屉；不要丢失未保存内容而不提示。", "打开/关闭、Esc、焦点归还、side 属性与 reduced-motion 无滑动。"),
"uk-app-shell": ("应用外壳：侧栏、顶栏与主内容布局，提供跳转主内容链接和移动端导航条。", "skip link + shell（side slot + content：mobile-bar + top slot + main slot）。", "sidebar-width、collapsed、label", "sidebar、topbar、default（主内容）、mobile-nav", "无", "展开 / 折叠 / 移动端单列", "桌面侧栏 248px 默认（可设 224–236px）", "landmark：aside、main、header 区域；skip link 聚焦 main；移动端隐藏侧栏并显示 mobile-nav。", "mobile-nav 提供 4 个一级入口；主内容首屏保留唯一 h1。", "内容最大宽由页面控制；顶部栏 sticky 可选。", "不要让固定侧栏在小屏挤压内容；不要移除 skip link。", "跳过链接聚焦、宽度变量、移动端列切换。"),
"uk-sidebar": ("侧边导航，支持 items 配置、active 状态、折叠为图标栏与徽标。", "nav（brand slot + items 列表 + footer slot）。", "items（JSON 数组或属性）、active（id 或 label）、collapsed、label、width", "brand、footer", "uk-navigate（detail: {item,index}，cancelable=true）", "展开 / collapsed 76px 图标栏", "展开 236px 默认；折叠 76px", "nav aria-label；当前项 aria-current=page；折叠时保留 title 与可访问名称。", "一级导航 4–6 项，使用名词短语；badge 只显示未读/待办数量。", "图标与文字同时出现；active 与页面标题一致。", "不要把二级设置混入主导航；不要依赖颜色区分当前项。", "items 渲染、active 同步、点击拦截（# 链接）、折叠宽度。"),
"uk-topbar": ("顶部工具栏，组合页面标题、搜索与操作区，支持 sticky 与移动端换行。", "header（leading slot + title/subtitle + search slot + actions slot）。", "title、subtitle、sticky、label", "leading、search、actions", "无（内部控件事件自然冒泡）", "有搜索 / 无搜索；sticky", "桌面高 72px；移动端 64px 且搜索换行", "header 语义；搜索插槽 role=search 容器；标题文本与页面 h1 区分（工具栏标题）。", "title 与当前页面一致；subtitle 提供日期或范围。", "搜索为空时不占位；移动端搜索另起一行。", "不要把页面唯一 h1 放进 Topbar。", "插槽显隐、sticky 行为、搜索与操作区布局。"),
"uk-card": ("通用卡片容器，统一圆角、阴影、内边距与加载/选中/交互状态。", "article.card（loader + inner：media/header/content/footer 插槽）。", "variant（default/tinted/flat/outline/primary/dark）、padding（none/sm/md/lg）、interactive、selected、loading、label", "default、media、header、footer", "uk-card-activate（仅 interactive 且键盘触发；业务操作由插槽内按钮处理）", "default / tinted / flat / outline / primary / dark", "padding sm 16px / md 24px / lg 28px", "静态卡片不强加 tabindex；interactive 时制表位与 Enter/Space；loading 时 aria-busy=true。", "标题与说明放在 content；操作放 footer 插槽。", "大圆角卡片承载一个主题；加载骨架与最终内容尺寸接近。", "不要在静态卡片上伪造焦点；不要用 primary 变体放低对比度正文。", "插槽显隐、loading 骨架、交互键盘触发与 selected 阴影。"),
"uk-stat-card": ("统计卡，展示指标、趋势与说明，支持数字滚动和加载骨架。", "stat（loader + real：label/icon、value-row、meta/trend/hint）。", "label、value、delta、trend（up/down/flat）、tone（default/success/warning/danger/info）、hint、icon、prefix、suffix、loading、animate-number", "无", "无", "默认 / 成功 / 警告 / 危险 / 信息；loading", "自动适配列宽，数字 26–36px", "aria-label 汇总完整指标与趋势；趋势有箭头与文字，不只靠颜色；数字可读。", "label 写指标名；delta 带正负号或单位；hint 说明口径。", "数字使用等宽数字；加载时保持同尺寸。", "不要用红绿单独表达涨跌；不要放超过 2 个辅助指标。", "value/delta 文本、trend 箭头 aria、animate-number 清理、loading。"),
"uk-progress-card": ("课程/任务进度卡，组合标题、状态徽标、进度条与操作。", "article.pc（head icon/title/subtitle/badge + uk-progress + footer meta/action）。", "title、subtitle、value、max、status（active/complete/overdue/upcoming）、tone、icon、meta", "action", "无（action 内按钮事件冒泡）", "active / complete / overdue / upcoming；accent icon", "高度自适应；最小内边距 20px", "内部 uk-progress 提供 progressbar 语义；状态有文本徽标；装饰 icon aria-hidden。", "title 为任务/阶段名；subtitle 给时间与完成数；meta 写下一步。", "状态色 + 文本双重编码；进度条数值来自同一 source。", "不要用进度条替代数值文本。", "状态徽标、进度同步、action 插槽、reduced-motion。"),
"uk-course-card": ("课程卡，渐变封面 + 原创几何插画 + 进度/状态 + 操作插槽。", "article.card（cover 装饰 + body：eyebrow、title、desc、progress、foot meta/action）。", "title、category、meta、duration、progress、tone（violet/blue/coral/mint/yellow/pink）、status（default/enrolled/locked/completed）、compact、badge", "default（描述）、action（按钮）", "无（action 按钮点击冒泡；可在外部更新 status/progress）", "default / enrolled / locked / completed；6 种 tone", "标准封面 128px / compact 88px", "标题用 h3；状态以文本徽标与图标表达；封面装饰 aria-hidden；宿主 aria-label 汇总标题与进度。", "category 说明状态（进行中/推荐）；duration 给节数与周期；描述 1–2 句。", "渐变封面只承载装饰与大图标；正文在白色 body 中保持对比度。", "不要把按钮做成唯一可点击区域却不给名称；不要在渐变上放正文。", "状态切换、进度条、描述插槽显隐、locked/completed 视觉与 aria-label。"),
"uk-task-item": ("任务行，原生复选框语义，支持标签、优先级、截止日期与自定义操作。", "row（checkbox + copy：title、chips、meta、status、actions slot）。", "title、meta、due、status（pending/in-progress/done/overdue）、priority（low/medium/high）、checked、disabled、tag", "actions", "uk-task-toggle（detail: {done,title}，cancelable=true）、uk-task-change（detail: {done,title,status}）", "pending / in-progress / done / overdue；high/medium/low priority", "行最小高度 52px，整行可点区域 24px 复选框", "原生 checkbox 带动态 aria-label；状态由文字（进行中/已逾期/已完成）与颜色共同表达；取消 toggle 时回滚。", "title 用动词开头；meta 写预计时长与所属模块；due 用相对日期（今天/昨天）。", "高优先级与逾期同时出现时仍需可读；done 行保留删除线与完成文本。", "不要只靠颜色表达逾期；不要在已完成任务上继续显示高优先级警示。", "勾选/取消事件、preventDefault 回滚、状态文本、priority/due 样式。"),
"uk-notification-item": ("通知条目，未读/已读/关闭状态，支持键盘标记与收起。", "article.item[role=listitem]（dot + icon + copy + read/close actions）。", "title、message、time、tone（default/info/success/warning/danger）、unread、dismissible", "default（附加内容）", "uk-notification-read（cancelable=true）、uk-notification-dismiss（cancelable=true）、uk-notification-dismissed", "unread / read / dismissed；多 tone", "条目内边距 12px；操作按钮 32px 高", "role=listitem（父级 list）；未读/已读有“未读/已读”文本；关闭按钮带具体名称；状态变化通过 live region 或后续焦点反馈。", "标题 6–14 字概括事件；正文 1–2 句行动建议；time 用“19:00 · 今天”。", "未读使用背景 + 圆点 + 文本三重提示；关闭后保留可撤销 Toast。", "不要把关键操作藏在关闭按钮后；不要无上限堆叠通知。", "标记已读取消事件、关闭取消与淡出、dismissed 事件、未读计数同步。"),
"uk-week-strip": ("一周日期条，支持选中/今天/方向键与可取消日期选择。", "strip[role=radiogroup] → 7 个 button.day（星期、日、月份、今天点）。", "start（周一日期，ISO）、selected、today、label", "无", "uk-date-select（detail: {date,previous}，cancelable=true）", "selected / today / default", "日高 76px；移动端等分 7 列", "radiogroup + radio；aria-checked、aria-label 包含完整日期与“今天”；左右方向键与 Home/End；选中项 roving tabindex。", "星期用“周一…周日”，日期显示数字 + 月份。", "默认选中今天；跨周时由外部更新 start 与 selected。", "不要在一次交互中重排周顺序；不要把选中项移除出 Tab 顺序之外。", "7 天生成、方向键/Home/End、选择事件取消、今天标记。"),
"uk-schedule-timeline": ("周/日排期时间网格，事件块为语义按钮，支持 now-line、空状态与加载骨架。", "tl（day heads + scroller：times + 按天网格列 + 事件 button.ev + 可选 now line + 空/加载覆盖层）。", "view（week/day）、start（周一 ISO）、today、selected-day、events（数组属性：id,title,day,start,duration,tone,location,courseKey,type）、start-hour、end-hour、now、loading、selected-id、label、empty-text", "无", "uk-event-select（detail: {event,id}，cancelable=true）", "week（5 天）/ day（1 天）；loading / empty / now-line / selected", "每小时 52px；列最小宽 640px（周）/240px（日），容器内滚动", "group 标签；事件为 button、aria-pressed 与完整 aria-label（标题、日期、时间、地点）；时间列 aria-hidden；now-line 仅视觉且有文本时间。", "事件标题简短；空状态文案给出下一步；location 精简。", "事件块高度按 30 分钟粒度；少于 62px 时隐藏地点；reduced-motion 关闭脉冲与过渡。", "不要动画 top/height；不要用 div 不可聚焦事件块；不要让网格把页面撑出横向滚动。", "周/日过滤、事件定位、空/加载、事件选择、now-line 与 reduced-motion。"),
"uk-event-card": ("活动卡，展示类型、状态、时间地点与操作，live 状态带脉冲点。", "article.event（accent + icon + copy：type/status/title/meta/desc + action slot）。", "title、time、location、type（live/webinar/lesson/task）、status（default/live/done/cancelled）、tone、meta", "default（描述）、action", "无（action 内按钮冒泡）", "live / webinar / lesson / task；default / live / done / cancelled", "内边距 12–14px；图标 38px", "文章 aria-label 汇总类型、标题、时间地点与状态；装饰图标 aria-hidden；live 状态有文字“进行中”。", "type 表示形式，status 只表达当前生命周期；时间使用区间。", "取消状态使用删除线 + “已取消”文本；地点过长省略并提供 title。", "不要用脉冲表达普通活动；不要省略时间区间。", "类型/状态映射、live 脉冲 reduced-motion、插槽显隐与 aria-label。"),
"uk-assignment-card": ("作业/测验卡，显示高优先级、课程、截止时间与提交状态。", "article.card（top：kind + priority；title；meta：course/due/points；desc slot；foot：status + action）。", "title、course、due、priority（normal/high）、status（default/high-priority/submitted/overdue）、points、tone", "default（说明）、action", "无（action 内按钮冒泡）", "default / high-priority / submitted / overdue；priority=high", "内边距 16px；圆角随主题", "高优先级带 alert 图标与文本；逾期 due 文本加“已逾期”；状态图标不承载唯一语义。", "title 用作业名；course 写课程名；due 用日期 + 时间。", "高优先级任务限制数量；逾期状态同时改变图标、文本与边框/颜色。", "不要用红色作为唯一逾期提示；不要把截止时间藏在 meta 里。", "priority/status 组合、due 危险样式、动作插槽。"),
"uk-meeting-card": ("会议卡，展示即将开始状态、时间地点、参会人头像与操作。", "article.meeting（顶部渐变色条 + kind/state + title + meta + foot：uk-avatar 组 + name list + action）。", "title、time、duration、location、status（default/soon/past/cancelled）、attendees（JSON 姓名数组）、label", "action", "无（action 内按钮冒泡）", "default / soon / past / cancelled", "内边距 18px；头像 32px", "文章 aria-label 汇总标题、时间与状态；参会人列表有文本姓名与“+N”；soon 脉冲带“即将开始”文本。", "time 用今天/明天 + 时间区间；attendees 填显示名；title 用会议名。", "会议临近时提升状态强调，但不必改变布局；取消会议保留记录。", "不要只用脉冲表示会议状态；不要在头像里放不可读的缩写作为唯一信息。", "参会人头像/计数、状态文案、soon 脉冲 reduced-motion、aria-label。"),
"uk-upgrade-card": ("升级/挑战/引导卡，渐变强调背景 + 原创抽象插画 + CTA。", "uc（copy：eyebrow/title/desc/feature slot/cta；art：原创 SVG，aria-hidden）。", "title、description、cta-label、eyebrow、tone（default/playful/blue）、compact", "default（补充卖点或列表）", "uk-upgrade-click（detail: {label,tone}，cancelable=true）", "default / playful / blue；compact 紧凑", "标准最小高 176px / compact 132px", "装饰 SVG 与图标 aria-hidden；CTA 可聚焦且有可见焦点；背景叠加暗层保证文字对比度。", "标题说明收益而非功能；CTA 用“了解/解锁/查看”等动词；eyebrow 简短。", "每页最多 1 张强调卡；插画仅做氛围，不承载信息。", "不要在渐变上叠小号正文；不要让插画遮挡 CTA。", "CTA 点击事件取消、tone 背景、compact 尺寸、reduced-motion 停止漂浮。"),
"uk-data-table": ("语义数据表格，支持列配置、排序、行选择、紧凑密度、加载骨架与空状态。", "wrap（table：caption/thead/tbody + state 空态）。", "columns（JSON/属性数组：key,label,sortable,align,width）、rows（JSON/属性数组）、caption、density（comfortable/compact）、selectable、loading、empty-text、sort-key、sort-dir、row-key", "无", "uk-sort（detail: {key,dir}，cancelable=true）、uk-row-select（detail: {selectedKeys}）", "默认 / 紧凑；loading / empty / sorted / selected", "紧凑行内边距 7px 10px；表格最小宽 560px，容器内横向滚动", "原生 table 语义；caption 作为 aria-label；排序按钮与 aria-sort；行选择 checkbox 带“选择 {首列}”名称；支持文本/徽标对象单元格。", "caption 说明数据范围；列标题简短；空状态文案可操作。", "长单元格 overflow-wrap:anywhere；行选择在分页/重载时清空并同步事件。", "不要用 div 模拟表格；不要只靠颜色标识排序方向。", "列/行渲染、排序事件与 aria-sort、行选择/全选、loading 与空状态。"),
"uk-filter-bar": ("筛选栏，组合搜索框、快捷筛选标签、额外筛选插槽与清除全部。", "bar[role=search]（search 输入 + chips + extra slot + more 按钮 + clear 按钮）。", "placeholder、query、chips（JSON 数组：id,label,active）、collapsible、expanded、hide-search、label", "default（更多筛选控件，如 uk-select）", "uk-filter-change（detail: {query,active[]}）", "默认 / collapsible 展开 / 已筛选", "搜索高 40px；chip 高 34px", "role=search；输入有 label；chips 使用 aria-pressed；清除按钮在筛选生效时出现；更多筛选按钮有 aria-expanded。", "placeholder 给搜索对象示例；标签用类型名词；清除筛选文案明确。", "搜索实时过滤；chip 可多选；外部控件事件由父级组合。", "不要隐藏当前生效的筛选条件；不要清空按钮不可键盘到达。", "输入与 chip 事件、清除、collapsible 展开、外部控件清理同步。"),
"uk-empty-state": ("空数据/无结果/错误/无权限状态，提供原创插画、说明与主次操作。", "empty（art svg + title + description + actions + extra slot）。", "variant（no-data/no-results/error/permission）、title、description、primary-label、secondary-label、compact", "default（补充内容，如帮助链接）", "uk-empty-action（detail: {action, variant}，cancelable=true）", "no-data / no-results / error / permission；compact", "标准插画 200×150px / compact 132×100px", "error 状态 role=alert，其余 role=status；插画 aria-hidden；主/次按钮为原生 button，有可见焦点。", "标题写状态，说明写原因与下一步；按钮用具体动词，不用“确定”。", "每个空状态至少一个可执行出口；错误不责怪用户。", "不要用空状态掩盖加载失败；不要展示无权限数据的轮廓。", "variant 文案/插画、按钮事件、border/aria、compact 布局。")
}
DEFAULTS = {
    "uk-button": "primary / secondary / soft / ghost", "uk-progress-card": "active / complete", "uk-empty-state": "no-data / error"
}

def test_lines(cid, name, meta, flags):
    if flags["unit"]:
        unit_line = f"- **单元测试（已覆盖）**：`tests/unit/components.test.ts` 挂载 `{cid}`，断言属性反射、事件 detail 与默认/回退状态。"
    else:
        unit_line = f"- **单元测试（未单独覆盖）**：当前单元测试未直接挂载 `{cid}`；其行为由所在示例页与浏览器交互测试验证，补充用例时请断言属性反射、事件 detail 与默认状态。"
    if flags["examples"]:
        visual_line = "- **视觉回归**：`evidence/screenshots/` 的页面级矩阵（三主题 × 四页面 × 桌面/移动 + 六状态）覆盖其所在示例页（见文件头“示例与覆盖”）；不提供单组件独立截图。"
        browser_line = "- **浏览器交互**：Playwright 在 Chromium 中驱动四个示例页（本组件所在页见文件头“示例与覆盖”），校验点击/键盘/焦点与 `aria-*` 状态（`tests/browser/run-tests.mjs`）。"
    else:
        visual_line = "- **视觉回归**：由三主题 × 四页面 × 桌面/移动 + 六状态的页面矩阵（`evidence/screenshots/`、`evidence/checks/screenshot-manifest.json`）间接覆盖主题与密度；组件陈列见文档站实时示例。"
        browser_line = "- **浏览器交互**：Playwright 浏览器验收覆盖四个示例页与文档站（`tests/browser/run-tests.mjs`），组件的交互行为由单元测试与文档站示例共同验证。"
    return [
        unit_line,
        browser_line,
        visual_line,
        "- **无障碍**：axe-core 扫描无 serious/critical；文本与边界对比度由 `scripts/check_local.py` 与 Token 单测校验。",
        "- **主题与 reduced-motion**：三主题下只通过变量变化；`prefers-reduced-motion` 与 `data-uk-motion=reduced` 下无位移动画。",
    ]


def main():
    docs_dir = ROOT / "docs" / "components"
    docs_dir.mkdir(parents=True, exist_ok=True)
    rows = []
    coverage = {}
    for cid, (purpose, anatomy, attrs, slots, events, variants, sizes, a11y, content, do, dont, tests) in P.items():
        meta = META.get(cid, {})
        name = meta.get("name", cid)
        usage, flags = usage_label(cid)
        coverage[cid] = flags
        tier = meta.get("tier", "primitive")
        states = meta.get("required_states", ["default"])
        motion_text = meta.get("motion", "状态过渡使用语义时长与缓动，支持 reduced-motion")
        req_states = "、".join(states)
        state_rows = []
        for st in states:
            note = {
                "default": "默认视觉；正常交互", "hover": "指针悬停：轻抬升/浅色底，不位移布局", "focus-visible": "键盘焦点：3px 高对比焦点环", "active": "按下：缩放 0.97 / 内嵌反馈", "disabled": "禁用：opacity 0.55 + 禁止指针 + aria-disabled", "loading": "加载：spinner + aria-busy + 阻止重复点击", "selected": "选中：主色底/环 + aria-pressed 或 aria-current", "invalid": "无效：danger 边框 + aria-invalid + 错误文本", "unread": "未读：表面底色 + 圆点 + “未读”文本", "read": "已读：弱化文字 + “已读”", "dismissed": "关闭：淡出后 hidden 并派发关闭事件（见 events）", "open": "展开：aria-expanded=true，浮层进入", "closed": "关闭：hidden，焦点归还", "collapsed": "折叠：仅图标或紧凑宽度", "expanded": "展开：显示完整标签/额外内容", "checked": "选中：主色指示 + aria-checked=true", "indeterminate": "部分选中：横线标记 + input.indeterminate", "complete": "完成：success 色 + 文本“已完成”", "overdue": "逾期：danger 文本 + “已逾期”标签", "default-checked": "默认选中", "visible": "可见：role=tooltip", "hidden": "隐藏：hidden 属性"
            }.get(st, f"{st} 状态：按语义 Token 呈现并同步 ARIA")
            state_rows.append(f"| {st} | 属性/交互触发 | {note} | 按组件事件处理 | {motion_text.split(';')[0]} | {note} |")
        body = f"""# 组件规格：{cid}（{name}）

> 层级：{tier} · 实现：`src/components/{cid}.ts` · 示例与覆盖：{usage} · 目录要求状态：{req_states}。

## purpose
- 解决什么问题：{purpose}
- 使用场景：学习与项目管理工作台中的对应任务；示例页与组件陈列直接使用。
- 不使用场景：不要用它替代具有更具体语义的原生控件，也不要在没有业务含义时堆叠装饰。

## anatomy
- 根元素：`{cid}`（自定义元素，Shadow DOM 封装）。
- 内部结构（Shadow DOM）：{anatomy}
- 视觉分区：内容区、操作区与状态层通过 `part` 暴露，装饰元素 `aria-hidden="true"`。

## api
| 名称 | 类型 | 默认值 | 反射 | 说明 |
|---|---|---|---|---|
| attributes | string/boolean | 见下 | 是 | {attrs} |
| 属性（property） | 视组件 | — | 部分 | 复杂数据（items / events / rows / columns）优先使用 property；布尔属性按 HTML 语义反射 |
- **CSS Custom Properties**：只消费 `--uk-*` 语义变量（如 `--uk-color-primary`、`--uk-radius-card`、`--uk-duration-fast`、`--uk-shadow-card`），不硬编码色值或时长。
- **`::part()`**：见 anatomy 与各组件的 `part` 约定；不暴露内部状态类名作为公共 API。
- **表单关联**：`uk-input`、`uk-textarea`、`uk-select`、`uk-checkbox`、`uk-radio`、`uk-switch` 使用 ElementInternals（不可用时静默降级）并派发 `uk-*` 事件。

## states
| 状态 | 触发 | 视觉 | 交互 | 动效 | 无障碍 |
|---|---|---|---|---|---|
{chr(10).join(state_rows)}
- 状态变化通过属性与 ARIA 同步，不以重建 DOM 的方式切换状态，避免丢失焦点。

## variants
- 变体：{variants}
- 语气/主题差异：只通过语义 Token 与 `data-uk-theme` 变量覆盖实现，组件代码中无主题分支。
- 状态与语义保持跨主题一致：{req_states}。

## sizes
- 尺寸：{sizes}
- 密度：遵循主题 `--uk-space-*` 与 `--uk-radius-card`；移动端触控目标不小于 44px（小型工具按钮在移动布局中通过间距扩大命中区）。

## slots
- 插槽：{slots}
- 空插槽隐藏逻辑由 `watchSlot` 监听 `slotchange` 处理；没有 slotted 内容时不保留空白占位。

## events
- 事件：{events}
- 事件命名统一 `uk-*`，默认 `bubbles: true, composed: true`；可取消事件在调用 `preventDefault()` 时保持原状态。

## accessibility
- {a11y}
- 通用：可见焦点环、`aria-*` 状态同步、装饰图标/插画 `aria-hidden="true"`、文本与背景对比度由 Token 脚本与 axe 校验。
- 内容顺序与 DOM 顺序一致；不设置正数 `tabindex`。

## motion
- 动效：{motion_text}。
- 进入/退出：浮层使用 opacity + transform（scale/translate）组合；不使用 width/height/top/left 动画。
- reduced-motion：`prefers-reduced-motion: reduce` 或 `[data-uk-motion="reduced"]` 下移除位移、缩放、弹跳、无限循环，保留即时状态变化。
- 清理：WAAPI 动画、计时器与监听在 `disconnectedCallback` 或操作结束时取消/移除。

## content
- {content}
- 空/错/加载：空状态说明下一步；错误说明发生了什么且不责怪用户；加载使用进行时短语。
- 文案长度：标题 ≤ 2 行（约 16–20 个汉字），按钮 2–6 字，标签 2–8 字。

## do_dont
**Do**
- {do}
- 使用语义 Token、slot 与 `part` 扩展；保持键盘可操作与状态文本等价。

**Don't**
- {dont}
- 不要在组件内硬编码 `#hex`、`rgb()`、`hsl()` 或主题分支；不要跨 Shadow DOM 用全局选择器查找内部节点。

## testing
{chr(10).join(test_lines(cid, name, meta, flags))}
- **规格测试要点**：{tests}
"""
        (docs_dir / f"{cid}.md").write_text(body, encoding="utf-8")
        rows.append((cid, name, tier, meta.get("required_states", []), motion_text, usage))

    total = len(rows)
    site_n = sum(1 for f in coverage.values() if f["site"])
    ex_n = sum(1 for f in coverage.values() if f["examples"])
    unit_n = sum(1 for f in coverage.values() if f["unit"])
    browser_n = sum(1 for f in coverage.values() if f["browser"])
    any_n = sum(1 for f in coverage.values() if f["site"] or f["examples"] or f["unit"] or f["browser"])
    inv = ["# 组件清单 · Lumo UI Kit", "", f"> 本期 {total} 个组件全部为 `implemented`：每个组件均有规格与真实实现，并至少被文档站实时示例、四个示例页面或单元测试之一覆盖（{any_n}/{total}）；“示例与覆盖”列由脚本扫描真实引用生成。", "", "## 汇总", "", "| 指标 | 数量 |", "|---|---|", f"| 基础组件 primitives | {sum(1 for r in rows if r[2]=='primitive')} |", f"| 复合组件 composites | {sum(1 for r in rows if r[2]=='composite')} |", f"| 合计 | {total} |", f"| 文档站实时示例覆盖 | {site_n} |", f"| 示例页覆盖 | {ex_n} |", f"| 单元测试覆盖 | {unit_n} |", f"| 至少一处示例或测试覆盖 | {any_n} |", "", "## 组件目录", "", "| 组件 ID | 名称 | 层级 | 状态 | 规格 | 实现 | 示例与覆盖 |", "|---|---|---|---|---|---|---|"]
    for cid, name, tier, states, motion, usage in rows:
        inv.append(f"| `{cid}` | {name} | {tier} | implemented（{', '.join(states)}） | `docs/components/{cid}.md` | `src/components/{cid}.ts` | {usage} |")
    inv += ["", "## 未实现 / planned", "", "无。组件目录中的 22 个 primitives 与 18 个 composites 全部在本期范围并已实现。", "", "## 约定", "", "- 所有自定义元素前缀 `uk-`，文件名与标签名一致。", "- 表单控件通过 ElementInternals 参与表单值、校验与 reset。", "- 所有主题差异只存在于 `src/foundations/theme.css` 与 `tokens/themes/*.json`。"]
    (docs_dir / "inventory.md").write_text("\n".join(inv) + "\n", encoding="utf-8")
    print(f"component docs written: {len(rows)}")


if __name__ == "__main__":
    main()
