# 三主题映射规范

UI Kit Studio 采用“统一设计语言 + 三套语义主题”。组件实现只消费语义 Token，不直接消费主题名或原始色值。

## 1. 主题定位

| 主题 | 默认 | 适用场景 | 视觉关键词 | 动效气质 |
|---|---|---|---|---|
| Lavender | 是 | 学习平台、项目协作、友好型桌面面板 | 浅紫画布、白卡片、紫主色、柔和阴影 | 轻柔、短促、低弹性 |
| Playful | 否 | 学习计划、激励成长、游戏化路径 | 黑顶栏、贴纸、连接线、3D 渐变、功能色块 | 有弹性、允许 stagger、轻量 spring |
| SaaS Blue | 否 | 课程运营、团队后台、数据排期 | 蓝白、渐变强调卡、清晰网格、较高密度 | 线性、快速、克制 |

## 2. 语义 Token 分层

1. **基础色板**：原始色阶，只允许出现在主题定义与 Token 源文件。
2. **语义色**：`background`、`surface`、`surface-alt`、`text`、`text-muted`、`primary`、`on-primary`、`border`、`border-strong`、`success`、`warning`、`danger`、`info`。
3. **组件 Token**：`--uk-button-bg`、`--uk-card-radius`、`--uk-badge-bg` 等，由语义 Token 派生。
4. **主题覆盖**：只覆盖第 2 层与必要的第 3 层，不复制组件样式。

## 3. 种子色与约束

种子色见 `config/ui-kit.contract.json` 的 `themes[].seed`。种子色只用于起步，最终 Token 必须：

- 文本/背景对比度 ≥ 4.5:1，大文本 ≥ 3:1；
- 主色上的文字使用 `on-primary`，不得默认白色；
- 功能色不作为正文色；
- 渐变只用于强调卡、封面或装饰，不承载小号正文；
- 三套主题共享同一组语义键，缺键视为不完整。

## 4. 切换行为

- 通过根元素 `data-uk-theme="lavender|playful|saas-blue"` 切换。
- 切换只更新 CSS Custom Properties；不重建组件树，不丢失焦点与表单状态。
- 默认过渡 200ms；`prefers-reduced-motion: reduce` 下瞬时切换。
- 首次加载优先读取用户持久化偏好，其次系统偏好，最后默认 `lavender`。

## 5. Do / Don't

**Do**
- 用语义 Token 写组件样式。
- 为每个主题提供至少一张关键页面截图与对比度报告。
- 在 Playful 主题中保留足够留白，避免功能色互相竞争。
- 在 SaaS Blue 主题中控制渐变数量，保持数据可读。

**Don't**
- 不要在组件里写 `if (theme === 'playful')` 分支。
- 不要把某个主题的色值硬编码进 Shadow DOM。
- 不要用降低透明度来“凑”对比度。
- 不要让主题切换触发页面重排或动画阻塞。
