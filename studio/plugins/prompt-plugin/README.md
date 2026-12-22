# RMP 原始提示词插件

- 原始来源：RMP-Recursive-Evolver（提示词演化循环、运行卡 RMP）。
- 插件类型：`prompt-plugin`，通用、文件级，不依赖任何 agent harness 的 profile 或私有接口。
- 使用：agent 执行 StarWork 产物时，可按项目需要加载 `prompts/rmp-core.md` 与 `prompts/rmp-runcard.md`，把它们作为提示词补充。

## 继承

- 继承到 StarWork 产物时：**选择性组合继承**——按组件清单 include/exclude/adjust 选择，去除不合适、继承合适；选中组件复制而非引用，接收方自包含。
- 复制后允许按规则调整（裁剪/覆盖/扩展），必须记录来源、版本、调整内容与理由，并保留回退路径。
- 不得用符号链接、硬链接、路径引用或运行时拉取代替复制。
