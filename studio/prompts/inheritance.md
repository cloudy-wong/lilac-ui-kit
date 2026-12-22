# 选择性组合继承、提示词插件与 RMP

## 继承语义：选择性组合继承（不是整包复制，也不是引用）

- **禁止整包复制 StarWork/RMP 本体**；把源对象拆分为组件清单，按 include/exclude/adjust 选择，去除不合适、继承合适。
- 被选中的组件**复制而非引用**：不得使用路径引用、符号链接、硬链接、外部服务或运行时拉取指向源对象；接收方自包含、可独立运行。
- 每次继承记录：来源、版本、included、excluded、not_inherited、adjust（含理由）、证据与回退。
- 旧“继承=全部复制”规则被替换；`inherit copy` 对整包 StarWork/RMP 本体拒绝，只允许组件级复制。

## 命令

```bash
python3 bin/sw inherit plan --source <源> --kind <类型> --out plan.json
python3 bin/sw inherit compose --source <源> --dest <目标> --plan plan.json --kind <类型> --version <版本> --reason "<理由>"
python3 bin/sw inherit verify --dest <目标>
python3 bin/sw inherit adjust --dest <目标> --file <相对路径> --content-file <新内容> --reason "<理由>"
python3 bin/sw inherit rollback --dest <目标> --adjust-id <id>
```

## 提示词插件

- 本工作区自带 `plugins/prompt-plugin`：以 **RMP 为原始提示词插件**（来源与版本见其 `plugin.json`）。
- 提示词插件是通用、文件级、可继承的：不依赖任何 harness 的 profile 或私有接口；agent 执行产物时可加载它来补充项目需要的提示词。
- 继承到 StarWork 产物时按选择性组合继承：只取适合的提示词/规则/版本元信息，裁剪/覆盖/扩展，记录来源、版本、调整内容、理由与回退路径。

## RMP 继承

- `modules/rmp-system` 是 RMP 全流程+工具链的选择性继承模块：包含 RMP 工具链脚本与运行骨架模板（schema、runcard、config、invariants），不包含某次 run 的 records、ledger、history、session、criteria、output-spec、prompt、备份与样本。
- 组件清单、哈希与排除理由见 `modules/rmp-system/manifest.json`。
- StarWork 可按需继承 RMP 的判据、P0、单槽位迭代、记录、评分、改稿史、成本守卫、归档、提示词与脚本；继承时只取适合组件，不整包复制运行记录。

## 继承范围

- StarWork 的提示词插件可被 StarWork 产出的工作区/产物选择性继承；
- StarWork 的产物可选择性继承 StarWork 的特性、机制与插件（适合即可）；
- StarWork 可选择性继承 RMP 的机制与资产（交付物契约、判据、确认闸门、单槽位迭代、记录/评分/改稿史、成本守卫、归档、提示词模板与脚本等）。

## 版本与回退

每次继承/调整保留原版快照或可重建记录，并给出回退方法；调整后的插件/模块不得退化为对源对象的引用。
