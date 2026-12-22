# 框架无关 Web Components 实现规范

## 目标

用原生 Web Components 实现 UI Kit：跨框架可用、样式隔离、主题可切换、无障碍、可测试、可构建、无强制运行时依赖。

## 输入

- 组件规格、Token、动效规范、页面模板。
- `config/ui-kit.contract.json` 的 `stack` 与 `accessibility`。

## 技术约定

1. **元素命名**：统一 `uk-` 前缀，如 `uk-button`、`uk-card`、`uk-progress-ring`；自定义元素名必须包含连字符。
2. **语言与构建**：TypeScript；Vite 库模式或等价方案；输出 ESM 与 `.d.ts`；按需注册，支持 tree-shaking。
3. **样式隔离**：Shadow DOM；`:host` 定义外部可覆盖的 CSS Custom Properties；`:host([hidden])` 处理隐藏；通过 `::part()` 暴露必要样式钩子；不使用全局选择器污染外部。
4. **主题**：只消费语义 Token；根元素 `data-uk-theme` 切换；Shadow DOM 继承 CSS Custom Properties；不在组件内写主题分支。
5. **属性与属性反射**：kebab-case attribute 映射 camelCase property；布尔属性遵循 HTML 语义；复杂数据用 property；变更通过 `attributeChangedCallback` 同步；避免在 constructor 中读写 attributes/children。
6. **slot 与组合**：使用 named slots 组合内容；提供默认 slot 回退；复合组件优先组合基础组件，不复制样式。
7. **事件**：使用 `CustomEvent`，命名 `uk-*`，`bubbles: true`、`composed: true`（除非有理由阻止跨 Shadow DOM）；detail 结构写入规格；可取消事件在取消时回滚 UI。
8. **表单关联**：输入类组件支持 `ElementInternals` 或原生表单关联；支持 `name`、`value`、`disabled`、`required`、`invalid`；参与表单校验与重置。
9. **无障碍**：语义角色、可访问名称、键盘模型、焦点可见、焦点管理（Modal/Drawer 陷阱与归还）、ARIA 状态、屏幕阅读器文本；装饰元素 `aria-hidden="true"`；对比度符合 WCAG 2.2 AA。
10. **动效**：使用 `src/motion/` 的辅助与 Token；组件卸载时清理动画、定时器、监听；支持 reduced-motion。
11. **SSR 与渐进增强**：模块导入不直接访问 `window`/`document`；注册前检测 `customElements`；未升级前内容仍可读（slot 回退）。
12. **测试**：单元测试（属性/事件/表单/清理）+ 浏览器交互测试（键盘、焦点、slot）+ 视觉回归（三主题 × 关键状态）+ 无障碍检查（axe-core 或等价）。
13. **文档与示例**：每个组件至少一个 Story/示例，覆盖默认、状态、尺寸、主题、reduced-motion；文档站可离线构建。

## 反模式

- 在组件内硬编码颜色、圆角、时长。
- 直接操作 `document.querySelector` 跨 Shadow DOM 查找内部节点。
- 用 `setTimeout` 伪造过渡而不处理清理。
- 把关键内容只放在插画/图标里。
- 为了复用而让基础组件依赖具体页面或业务数据。

## 输出

`src/components/*.ts`、`src/foundations/*.css`、`src/motion/*`、`src/index.ts`、`tests/*`、`examples/*`、`docs/components/*`。
