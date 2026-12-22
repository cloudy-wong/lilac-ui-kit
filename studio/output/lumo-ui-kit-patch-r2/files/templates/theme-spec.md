# 主题规格：theme-id

## 1. 定位
- 主题 ID：
- 使用场景：
- 视觉关键词：
- 动效气质：

## 2. 语义 Token 覆盖
| 语义键 | 值 | 对比度 | 使用位置 | 备注 |
|---|---|---|---|---|
| background |  |  |  |  |
| surface |  |  |  |  |
| text |  |  |  |  |
| text-muted |  |  |  |  |
| primary |  |  |  |  |
| on-primary |  |  |  |  |
| border |  |  |  |  |

## 3. 组件差异
| 组件 | 覆盖 Token | 说明 |
|---|---|---|
|  |  |  |

## 4. 切换行为
- 触发：
- 持久化：
- 过渡：
- reduced-motion：

## 5. Do / Don't
**Do**
- 

**Don't**
- 

## 6. 验收
- [ ] 语义键与默认主题一致
- [ ] 文本对比度通过
- [ ] 关键页面截图通过
- [ ] 切换不重建组件/不丢焦点

## 7. 明暗模式（Dark Mode）
- 三主题 × 明暗共 6 套语义 Token：每套包含与浅色相同的 13 个语义键，写入 `modes.dark.semantic`。
- 切换三态：亮 / 暗 / 跟随系统（`data-uk-mode=light|dark|auto`），`auto` 跟随 `prefers-color-scheme`，用户选择写入 `localStorage` 的 `uk-mode`。
- 暗色气质：Lavender 深紫墨黑、Playful 深紫、SaaS Blue 深海蓝；暗色下重算阴影、半透明、页面底纹与卡片边框。
- 渐变/深色表面上的文字使用 `--uk-on-dark`；`--uk-header-dark-bg` 仅用于真实深色栏；禁止用 `--uk-color-surface` 充当白色文字。
- 样式落点：`src/foundations/theme.css` 的 `[data-uk-theme="..."][data-uk-resolved="dark"]` 块，组件不得出现主题或明暗分支。
- 间距与暗色规则同步回写 `scripts/check_tokens.py` 校验（6 套对比度、键集合一致）。

## 8. 明暗模式验收
- [ ] 6 套语义 Token 键一致、对比度通过
- [ ] 亮 / 暗 / 跟随系统三态可切换并持久化
- [ ] 明暗下截图与渐变文字可读

