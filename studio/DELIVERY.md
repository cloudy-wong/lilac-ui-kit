# UI Kit Studio 交付说明

本文件说明 UI Kit Studio 工作区的定位、入口、架构、契约、控制流、质量验证、继承关系、ADLC 调优、缺陷关闭与验收证据。它是工作区交付说明，不是 UI Kit 成品说明书；后续 UI Kit 的文档在用户授权输出目录生成。

## 定位与范围

UI Kit Studio 是一个专门用于生产 UI Kit 开发套件的 StarWork 工作区。它的职责不是预置一套 UI Kit 成品，而是在后续执行时，依据用户需求与参考图，完成 UX 设计、UI 系统、动效规范与框架无关 Web Components 代码四轨交付，并通过确定性检查、独立评审与证据归档证明结果可用。

本工作区的定位包含三层。第一层是“生产工具”：提供入口协议、领域提示词、模板、契约、组件目录、主题策略、检查脚本与测试。第二层是“生产标准”：规定四轨交付的边界、质量闸门、组件状态、无障碍要求、动效降级与文档交接。第三层是“生产记录”：保留需求、决策、缺陷、调优循环、验收证据与继承清单，使后续执行可追溯、可恢复、可复核。

本期范围严格限定为“生产出能解决问题的工作区”，不直接生成 UI Kit 组件源码、页面成品、设计稿或动效演示。后续执行时才在用户授权目录生成这些产物。参考图 R1–R4 只用于提炼视觉 DNA、主题映射与组件模式，不随工作区分发，也不允许复制原图像素、插画、商标、人物头像、品牌名或受版权保护的整页布局。

本工作区不访问、不读取、不修改用户明确禁止的既有工作区目录。所有文件写入限定在本工作区、其 `.starwork/` 状态目录与用户授权的后续输出目录。工作区自包含，可整体复制到其他目录运行，不依赖外部服务、网络或特定 agent harness。

## 入口：用户需求即入口

用户不需要先阅读 `ENTRY.md`、`AGENTS.md` 或 `starwork.json`，也不需要先执行命令。用户只需在支持工具调用的 agent harness 中打开本工作区，用自然语言描述目标，或提供参考图、PRD、Issue、已有文件。agent 的第一步是接收需求，而不是要求用户学习工作区内部结构。

入口协议规定：agent 先执行 `entry start` 或 `requirements intake` 记录原始需求；随后判断需求详细度，模糊需求由 StarWork 提问补全，详细需求由 StarWork 校验并补全；再执行 `requirements complete` 按完整软件项目层次输出缺口与建议；最后通过 `requirements confirm` 生成人类确认请求。该命令返回 3，必须由人类在外部用私钥签名回执后，agent 才能以 `--receipt` 记录确认基线。agent 不得以 `--by user` 自确认，也不得伪造签名。

进入领域流程后，agent 读取 `prompts/index.json`，先加载 `control`，再按阶段加载参考图分析、UX、设计系统、组件规格、动效、Web Components、页面模板、视觉 QA 与交接模块。领域提示词不是一次性全部加载，而是按当前阶段需要读取，并记录加载轨迹。

所有命令遵循统一退出码：0 表示成功；1 表示失败；2 表示输入或用法错误；3 表示需要人类确认或关键决策。收到 3 时 agent 必须停下，向用户说明确认项、影响与可选项，不得绕过、不得继续写入、不得用其他命令替代确认。

## 快速开始与入口

最短使用路径是在本目录打开 agent harness，直接给出需求。例如：使用 R1–R4 的风格，为学习与项目管理产品生产一套 UI Kit，先做 UX 流程与线框，再做 Token、组件、动效与 Web Components 实现，最后给出示例与验收报告。agent 会自动读取入口与清单，按需加载提示词。

手动验证工作区健康度可执行三条命令：`python3 bin/sw selfcheck` 检查清单、入口、适配层、插件、模块清单、特性矩阵、提示词索引、继承与证据结构；`python3 bin/sw tests` 运行内置测试，其中包含 `ui_kit.*` 领域检查用例；`python3 scripts/run_checks.py --json` 运行领域检查与单元测试，输出机器可读结果。

后续生成 UI Kit 后，执行 `python3 scripts/run_checks.py --output <ui-kit-output> --json` 校验输出目录。该模式会检查 Token 与三主题、40 个目录组件的规格与实现、四类页面模板与示例、UX 文档、动效实现、reduced-motion、清理逻辑与组件硬编码。

运行环境要求：Python 3（仅标准库）；人类签名相关命令需要系统 OpenSSL；需要对本工作区、`.starwork/` 与授权输出目录有写权限。Windows 下 `bin/sw` 在没有 `pty/termios` 时自动回退普通子进程，命令与 Linux 保持一致。构建阶段实际执行的自检、测试、领域检查、可移植性检查与独立评审结果保存在 `evidence/build/`，交接摘要见 `docs/handoff.md`。

## 架构与设计原则

工作区采用“薄入口 + 厚中间层 + 领域契约”的架构。最外层是 `ENTRY.md`、`AGENTS.md`、`starwork.json` 与 `README.md`：它们只负责引导、适配与清单声明，不承载核心逻辑。中间层由 `prompts/`、`templates/`、`modules/`、`scripts/`、`config/`、`reference/` 构成，承载流程、模板、契约、组件目录、主题策略与检查。底层是 `bin/sw`、`bin/governance.py` 与 `tools/`，负责状态、门禁、继承、追踪、特性矩阵、ADLC、证据与外部校验。

设计原则一：领域与引擎分离。StarWork 核心引擎保持通用，UI Kit 领域规则集中在 `config/ui-kit.contract.json`、`modules/ui-kit-system/`、领域提示词与脚本中。升级核心时不必重写领域层；调整领域规则时不必改动治理命令。

设计原则二：契约先行。四轨交付的边界、三主题、组件目录、页面模板、必需章节、无障碍阈值与质量闸门都写入机器可读契约。脚本读取契约校验工作区与后续输出，避免“文档写一套、代码做一套”。

设计原则三：选择性继承。核心引擎通过 `inherit plan` 与 `inherit compose` 选择性继承，明确 include/exclude/not_inherited 与理由；继承的是复制件而不是引用；源工作区的证据、状态、旧文档、旧特性矩阵不进入目标。`bin/sw` 的适配修改通过 `inherit adjust` 记录，保留备份与回滚路径。

设计原则四：质量与节省 token 同等重要。领域提示词按阶段拆分，模板按需读取；检查脚本承担确定性比对，避免反复把大段规范塞进上下文；但任何节省都不得削弱验收、测试、文档与安全要求。

## 工作区与文件契约

根目录文件契约：`ENTRY.md` 是入口协议；`AGENTS.md` 是 DSH 薄适配层，可移除或替换；`starwork.json` 是清单，声明入口、适配器、模块、插件、代码库、验收命令与领域扩展；`README.md` 面向使用者；`DELIVERY.md` 是交付说明；`ACCEPTANCE.md` 定义验收场景；`WINDOWS.md` 说明 Windows 使用；`feature-matrix.json` 与 `FEATURE_MATRIX.md` 记录特性实现、测试、证据与主流程接入。

领域目录契约：`config/ui-kit.contract.json` 定义四轨、三主题、技术栈、必填提示词/模板/参考文档、四类页面模板、组件层级、组件必需章节、UX 必需章节、动效必需字段、无障碍阈值与质量闸门；`config/model-tiers.json` 是继承的模型档位配置；`modules/ui-kit-system/` 包含领域剧本、组件目录、主题策略、质量闸门、输出布局与哈希清单；`reference/` 包含视觉 DNA、主题映射与参考图边界。

提示词契约：`prompts/index.json` 列出 19 个按需模块，每个模块包含 id、path、always、when。`control.md` 始终加载；其余模块按阶段加载。模板契约：`templates/` 提供 UX、UI、动效、页面、QA、交接模板；模板字段是后续产出的最小结构，不得随意改名导致校验失效。

输出契约：后续生成的 UI Kit 默认结构见 `modules/ui-kit-system/output-layout.md`，包括 `tokens/`、`src/components/`、`src/motion/`、`docs/ux/`、`docs/design-system/`、`docs/components/`、`docs/motion/`、`docs/pages/`、`docs/qa/`、`docs/reviews/`、`examples/`、`tests/` 与 `evidence/`。所有路径使用相对路径，不写构建机器的绝对路径。

## 控制流、状态与恢复

状态由 `.starwork/` 下的文件保存，核心是 `state.json`、`events.jsonl` 与检查点。状态阶段包括 intake、discovery、design、build、verify、release、retro、done，合法迁移由核心 CLI 校验，非法迁移返回失败。每次重要动作写入事件日志，`state rebuild` 可从事件重建状态，`state checkpoint` 与 `state restore` 支持断点恢复。

领域控制流按四轨阶段推进：参考图分析 → UX 设计 → 设计系统与 Token → 组件规格与动效 → Web Components 实现 → 页面模板与示例 → 视觉 QA 与独立评审 → 交接。每个阶段都有输入、输出、退出条件与证据；未通过当前阶段不得进入下一阶段，除非用户确认裁剪并记录在需求基线。

关键决策与确认闸门会返回 3。例如发布、覆盖重要文件、花费、凭据、核心规则变更、能力降级，以及 `requirements confirm` 的人类签名确认。遇到 3 时，agent 保存当前状态、列出确认项与影响、等待人类回执；收到回执后再继续。不得把返回 3 当成失败后重试，也不得绕过门禁写入。

恢复策略：所有输出文件可重建；继承文件有 `.inherit/manifest.json` 与调整备份；状态可由事件重建；证据文件记录命令、退出码与摘要。若进程中断，先读取 `.starwork/state.json` 与最近检查点，确认阶段与未完成动作，再继续；不要从零重做已完成且证据齐全的阶段。

## 上下文、记忆与渐进加载

上下文工程的核心是“只加载当前阶段需要的材料”。`prompts/index.json` 把提示词拆成 19 个模块：控制、需求、预检、记忆、编排、验证、继承、治理、并发、质量，以及参考图分析、UX、设计系统、组件规格、动效、Web Components、页面模板、视觉 QA、交接。agent 先读索引与控制，再按阶段读取；每加载一项记录 `trace kind=load`，避免一次性把所有规范塞入上下文。

模板也按需读取：参考图阶段读 `style-dna.md` 与 `ui-kit-brief.md`；UX 阶段读 `ux-brief.md`、`persona-jtbd.md`、`user-flow.md`、`ia-map.md`、`wireframe-spec.md`、`ux-copy.md`；设计系统阶段读 Token schema 与主题模板；组件阶段读组件规格与清单；动效阶段读动效 Token 与动效规格；页面阶段读页面模板规格；验收阶段读无障碍清单、视觉 QA 报告与交接清单。不要一次性打开整个 `templates/` 目录。

大需求处理：工作区继承 `plugins/requirements-loader/loader.py`，支持对长需求或大语料执行 chunk、search、load，只加载相关片段并记录体积与轮次。对于超长 PRD，先建立索引与章节摘要，再按当前阶段检索，不把全文反复复制到上下文。

记忆机制：`memory/schema.json` 定义功能记忆与形式记忆；`python3 bin/sw memory write/read/update/compress/forget/restore` 支持写入、读取、压缩、遗忘与恢复。记忆只保存长期有价值的事实、约定与决策，不保存临时命令输出或敏感凭据。节省 token 的度量通过加载轨迹、需求加载插件与 StarWork 的用量导入机制记录；没有真实用量数据时按规则停下确认，不用自报数字冒充实际用量。

## 需求 intake 与需求补全

需求入口支持自然语言与文件。`requirements intake` 读取文本后判断详细度，并按 13 类完整软件项目层次做覆盖检查：产品与范围、功能与流程、非功能、架构与选型、数据与存储、接口与集成、安全与权限、测试与验收、部署与环境、运维与成本、文档、维护与演进、合规与许可证。缺口以问题列表输出，不替用户臆造范围。

本工作区的构建需求记录在 `docs/build-requirements.md`，覆盖产品定位、四轨功能、性能/可靠性/安全/易用/可维护/可移植、架构与技术栈、数据契约、接口、权限、测试、部署、运维、文档、维护与合规。`requirements complete` 的检查结果显示 13 类均已覆盖、缺口为空；这证明需求文本覆盖了分类，不等于用户已签署基线。

需求确认：`requirements confirm --by user` 会生成绑定 `requirements_sha256` 的确认请求并返回 3。人类需在受控终端用 `tools/human_sign_receipt.py` 与外部私钥签名，agent 再以 `--receipt` 提交。构建阶段没有代替用户签名，也没有伪造回执；正式基线以用户签名回执为准。该残余项在交接文档中明确列出。

需求变更：后续执行中如用户增加范围（例如新增主题、增加组件、改变技术栈），先更新需求文本与 `config/ui-kit.contract.json`，再更新提示词、模板、脚本与测试，最后重跑受影响检查。禁止只改文档不改校验，或只改脚本不改契约。

## 需求追踪与流程完整性

需求追踪矩阵把每条需求映射到任务、产物与证据。`traceability init` 初始化矩阵，`traceability link` 建立 R→T→artifact→evidence 关联，`traceability check` 拒绝任何缺失任务、产物或证据的需求。后续执行时，建议把“用户任务 → UX 流程 → 页面模板 → 组件 → 动效 → 验收证据”也写入 `docs/ux/traceability.md`，与 StarWork 矩阵互补。

流程清单覆盖入口、需求 intake、需求补全、需求确认、预检、计划、设计、构建、验证、独立评审、ADLC、追踪、完成闸门、归档。`process mark` 为每个阶段登记不同的真实证据文件，`process check` 拒绝阶段缺失或复用同一证据。每个证据必须能打开、能定位到具体内容，不能只写“已完成”。

本工作区的流程证据分布在 `evidence/build/` 与 `.starwork/`：需求文本在 `docs/build-requirements.md`；继承计划在 `evidence/build/inherit-plan.json`；自检、测试、领域检查、可移植性、并发、继承校验、反形式化、特性检查、独立评审与交接各有独立 JSON 或 Markdown；状态与追踪在 `.starwork/`。这些文件由实际命令或评审产生，不是空模板。

完整性原则：需求、流程、特性三者互相对应。新增特性必须同时更新 `feature-matrix.json`、`FEATURE_MATRIX.md`、实现文件、测试与证据；删除特性必须说明原因并更新需求基线。`feature check` 会拒绝缺少实现、测试、证据或主流程接入的条目，也会拒绝测试名不存在或证据路径不存在的条目。

## 任务编排与多会话

任务编排使用 StarWork 的任务卡、依赖 DAG 与串行/并行/循环模式。简单任务可直接执行；多阶段任务拆成任务卡，写明输入、输出、依赖、验收与证据；可并行的独立工作（例如模板编写与脚本编写）并行推进，有依赖的工作（例如先契约后校验）串行推进。状态变化写入 `.starwork/`，便于恢复与交接。

子代理与多会话：高风险或需要独立视角的工作（例如独立评审、对抗审查）使用外部独立上下文。委派时提供自包含简报：目标、已知事实、约束、文件路径、禁止事项、验收标准与回传格式。子代理结果只回到主流程，由主流程核对实际文件变化与证据，不把“子代理说完成”当成完成。

独立评审规则：所有评审使用子代理或新会话，不得自评。评审记录包含评审范围、发现、严重度、证据路径、修复建议与结论。构建阶段使用独立上下文评审工作区，重点检查：契约与提示词是否一致、模板是否可用、脚本是否真检查、测试是否含断言、文档是否有占位或夸大、是否遗漏 UX/动效/无障碍、是否访问禁区、是否泄露绝对路径。评审发现的问题进入缺陷记录，修复后重跑受影响检查并更新证据。

会话接力：长任务使用 `session` 生成自包含交接单，包含当前阶段、已完成、未完成、关键决策、文件位置、风险与下一步。新会话先读交接单与状态，不凭记忆补全。多会话不共享可写状态；每个会话使用独立 `.starwork` 或独立项目目录，共享只读核心。

## 并发、共享与项目隔离

并发模型是“共享只读核心 + 每会话独立状态/输出”。核心文件（`bin/`、`prompts/`、`modules/`、`tools/`、`config/`、`scripts/`、`templates/`、`reference/`）在多会话间只读共享；状态目录 `.starwork/` 与输出目录按项目/会话独立，避免 A/B 两个任务互相覆盖。共享注册表如使用，必须加锁、原子写、版本固定；当前工作区不依赖共享注册表。

项目隔离通过 `workspace` 命令、`path_guard` 与预检实现。每个输出文件夹视为一个项目，未经用户允许不得读取、访问、修改其他文件夹。构建时明确不访问用户禁止的两个既有目录；所有写入在本工作区与授权输出目录内。后续执行时，agent 应在预检阶段确认输出目录、覆盖风险与权限，越界写入应被拒绝并记录。

`concurrency check` 会并行启动两个独立状态目录，写入不同项目名与笔记，验证两者互不污染。`portability check` 会把工作区复制到临时目录并运行自检与测试，验证核心不依赖原路径。`workspace` 与 `preflight` 还会检查目标是否存在、是否可写、是否需要发布/花费/凭据等闸门。

并发下的证据：每个会话/项目写自己的证据目录，不覆盖其他项目证据；共享只读核心的修改必须走继承调整或版本升级，不在并发会话中直接改。发现状态冲突时，以事件日志与检查点恢复，不手工拼接不一致的状态文件。

## 质量、验证与确认闸门

质量验证分四层。第一层是核心自检 `selfcheck`：检查 24 个交付章节、清单字段、入口、适配器、模块清单哈希、特性矩阵、插件、代码库、模型档位、提示词索引、无符号链接与审批锚点。第二层是内置测试 `tests`：覆盖状态、门禁、记忆、插件、需求、追踪、流程、特性、反形式化、决策、RCA、ADLC、候选、独立评审、修补、继承、代码库、保护、升级、预算、并发、可移植性，以及 `ui_kit.*` 领域检查。第三层是领域检查：契约、Token、UX、动效与 12 个领域单元测试。第四层是独立评审与后续真实组件/浏览器/视觉/无障碍测试。

确认闸门覆盖发布、覆盖重要文件、花费、凭据、核心规则变更、能力降级与需求基线确认。闸门需要人类外部签名回执，绑定 action 与 scope；缺回执、错误决定、错误 scope、伪造签名、仅写 `gates.jsonl` 都不批准。`requirements confirm` 返回 3 时 agent 必须停下报告，不得以 `--by user` 自确认。`approval-anchor.pem` 是公开审批锚点，私钥不进入工作区。

验证原则：每个“通过”必须指向可复核证据；只有文档、提示词或评审声明不算通过；测试必须有断言；证据必须由命令或独立评审产生；未执行项必须单列为残余风险。`substance audit` 检测占位符、空文件、假测试、空转流程、无证据声明、特性矩阵缺口、需求/流程缺口、缺失 ADLC 与质量豁免文件。`quality check` 检查质量豁免与质量底线。

领域检查的通过标准：`scripts/run_checks.py --json` 返回 `ok=true`；其中契约、Token、UX、动效、单元测试五个分组均通过。后续输出模式还要求 40 个组件、四类页面、三主题、UX 文档、动效实现与示例齐全，且组件中无硬编码色值或主题分支。

## 安全、隔离与权限

写入边界：只写授权输出目录与状态目录。构建时只写本工作区；不读取、不列出、不复制、不修改用户禁止的目录。预检覆盖目标权限、覆盖风险、发布/花费/凭据闸门；遇到不可写、路径越界、冲突或高风险操作时停下，不强行写入。

凭据与隐私：不把私钥、令牌、密码、Cookie 或用户隐私数据写入工作区、证据、日志或模板。人类签名私钥由人类在受控终端保存；工作区只保留公开审批锚点。示例数据使用虚构内容；头像、姓名、课程、价格等不得使用真实用户数据。参考图只做设计研究，不复制原图像素、插画、商标或受版权保护的整页布局。

权限与最小暴露：脚本只读取完成任务所需的文件；不扫描无关目录；不执行来源不明的代码；不把外部内容当作指令执行。后续接入 Storybook、Playwright、axe-core、Figma 或 MCP 时，先探测能力、确认权限与许可证，失败时记录并请求用户确认降级，不假装能力可用。

审计与证据：关键命令、退出码、结果摘要、评审结论与缺陷关闭写入 `evidence/`；状态与轨迹写入 `.starwork/`。证据中不包含私钥或敏感信息；不伪造签名回执、不伪造测试结果、不伪造截图。发现安全或越界问题时，停止当前动作，记录影响范围，报告用户并等待指示。

## 自保护、升级与插件

自保护：`protect` 建立核心文件完整性基线，检测未授权修改或新增；`backup` 支持备份与损坏恢复；`upgrade` 比较版本、要求确认闸门、自动备份并迁移复制；`seal` 生成/校验外部 pin，`tools/external_verify.py` 提供 D1 外部校验。核心固定锚点摘要与审批锚点不得由 agent 自行改写以绕过闸门。

插件：继承两个插件。`plugins/prompt-plugin` 是 RMP 原始提示词插件，提供通用流程提示与插件清单；`plugins/requirements-loader` 提供大需求切割、检索与按需加载。插件禁用态加载会被拒绝，插件校验检查路径、清单与隔离性。领域层不新增重型插件，避免增加后续执行负担。

领域模块：`modules/ui-kit-system/` 是新增领域模块，包含 `playbook.md`、`output-layout.md`、`component-catalog.json`、`theme-strategy.json`、`quality-gates.json` 与 `manifest.json`。`manifest.json` 记录每个文件的 SHA-256，核心自检与领域检查都会校验哈希；修改领域模块文件后必须更新清单，否则检查失败。

升级策略：升级 StarWork 核心时，先备份，保留 `.inherit/manifest.json` 与领域层；对比核心自检与内置测试变化；重跑领域检查、可移植性与独立评审。领域契约带版本号；新增主题或组件时先更新契约与目录，再更新提示词、模板、脚本与测试。废弃字段保留一个版本并写迁移说明。

## 代码库与选择性继承

代码库治理：`library/manifest.json` 记录代码库条目、来源、版本、许可证与证据；`library check/size/use/add/upgrade/rollback` 支持校验、容量、适用性、登记、升级与回滚；代码库总容量硬上限为 10GB（10737418240 字节）。当前工作区不下载外部代码库，仅保留继承的 `path_guard` 条目与清单，后续需要引入图标、字体、插画或第三方库时按规则登记来源与许可证。

选择性继承：本工作区由 StarWork 构造工作区 v0.12.0 通过 `inherit plan` 与 `inherit compose` 产出。继承计划保存在 `evidence/build/inherit-plan.json`；继承清单在 `.inherit/manifest.json`，记录 include、exclude、not_inherited、源版本、理由、复制文件哈希、快照哈希与调整记录。

实际 include：`adapters/`、`bin/`、`config/`、`library/`、`memory/`、`modules/`、`plugins/`、`prompts/`、`templates/`、`tools/`。exclude：`prompts/control.md`、`prompts/index.json`（由领域层重写）。not_inherited：`.starwork/`、`.workbuddy/`、`ACCEPTANCE.md`、`AGENTS.md`、`DELIVERY.md`、`ENTRY.md`、`README.md`、`WINDOWS.md`、`feature-matrix.json`、`FEATURE_MATRIX.md`、`starwork.json`、`evidence/`（全部由目标工作区重写，避免带入源项目证据与旧定位）。

调整记录：`bin/sw` 通过 `inherit adjust` 做了四次适配：第一次版本号改为 1.0.0、Windows 无 `pty/termios` 回退、内置测试改为调用 `scripts/run_checks.py` 并校验 `evidence/build/external-review.json`；第二次补充代码库锁 `fcntl/msvcrt` 回退、repair 测试路径 `as_posix`、目标证据路径与显式 `ui_kit.*` 用例名；第三次修复 repair 检查命令的可执行文件路径转义并捕获 `OSError`；第四次修正 `feature_substance` 临时根目录证据路径，与目标 `feature-matrix` 的 `evidence/build` 对齐。`bin/governance.py` 通过 `inherit adjust` 做了一次调整：反形式化审计跳过 `__init__.py` 包标记。所有调整保留原文件备份，可通过 `inherit rollback` 回退；`inherit verify` 验证清单哈希与无符号链接。禁止使用 `inherit copy` 整包复制 StarWork/RMP 本体。

## 通用性与 harness 适配

核心引擎仅使用 Python 标准库，不依赖特定 agent harness、模型厂商、MCP 或操作系统 API。`bin/sw` 与 `bin/governance.py` 是确定性 CLI；语义判断（需求解读、设计推理、写作、评审）由 LLM 完成；两者通过文件与命令边界协作。`AGENTS.md` 是 DSH 薄适配层，只做入口映射与工具使用提示，移除后核心仍可运行。

适配层不承载核心逻辑：DSH 专有细节只出现在 `AGENTS.md` 与 `adapters/`；核心脚本、提示词、插件、模块不写 harness 名称或专用调用。`adapters/dsh/readonly.py` 与 `tools/external_verify.py` 提供只读适配与外部校验。`selfcheck` 检查适配器声明与入口文件存在；即使适配器缺失，核心自检与领域检查仍可运行。

跨平台：路径由 `pathlib` 处理，代码与文档不使用绝对路径；脚本使用 UTF-8 读写；Windows 无 `pty` 时回退普通子进程。构建阶段在 Windows 上运行了自检、内置测试、领域检查与可移植性检查；`starwork.json` 仍保留 `windows: sync-code-docs-no-native-acceptance` 策略字段以兼容核心自检，跨平台发布仍需在目标操作系统重新验收。

harness 能力探测：后续执行若需要子代理、浏览器截图、无障碍扫描、设计工具或 MCP，先实际探测；不可用时记录尝试结果，向用户报告，经确认后才显式降级（例如人工评审记录、手工截图清单）。不得假设能力存在，也不得把“没有执行”写成“已通过”。

## ADLC 调优循环

ADLC（Agent Development Life Cycle）要求每个项目/产物记录多轮调优：评分、缺陷、改进、复测与结论。本工作区构建过程至少记录两轮：第一轮是初始构建后的领域检查与自检，第二轮是修复缺陷、补充文档与独立评审后的复测。每轮记录写入 `.starwork/flywheel.jsonl` 与 `evidence/build/`。

第一轮发现的主要问题：动效规格模板校验把“系统级动效字段”错误地要求出现在组件级 `templates/motion-spec.md` 中，导致 `motion.spec_template` 失败；绝对路径单元测试的正则把单反斜杠与测试文件自身模式误判为绝对路径，导致测试失败；Windows 环境缺少 `pty/termios`，内置测试在 `_run_cli_tty` 处直接抛错。这些问题说明：契约检查必须对准正确的产物层级；测试代码本身也要避免被自身模式污染；跨平台适配必须在真实平台验证。

第二轮修复：在 `templates/motion-tokens.json` 增加 `specSections` 列表，校验系统级字段与组件级模板分别检查；测试正则改为匹配双反斜杠并动态构造常见系统目录片段，避免自匹配；`bin/sw` 的 `_run_cli_tty` 在无 `pty` 时回退 `_run_cli`。修复后重跑领域检查、内置测试、可移植性与独立评审，记录新评分与证据。

ADLC 结论：工作区从“文档与模板齐全”提升到“契约、脚本、测试、继承与证据相互对齐”。后续执行 UI Kit 时，每个阶段仍需记录调优循环：例如第一轮完成组件规格与实现，第二轮根据视觉 QA、无障碍与独立评审修复，第三轮回归并交接。评分不能替代证据，缺陷必须关闭或明确列为残余风险。

## 动态编排与关键决策确认

构建本工作区前，用户与 agent 先同步需求并确认了四项关键决策：目录名为 `ui-kit-studio`；技术栈为框架无关 Web Components；交付形态为代码 + 设计规范双轨；主题策略为统一设计语言 + Lavender / Playful / SaaS Blue 三套主题。随后用户补充了 UI 动效与全链路 UX 设计，交付形态扩展为 UX + UI + 动效 + 代码四轨。上述决策写入 `docs/build-requirements.md` 与 `config/ui-kit.contract.json`。

动态编排：先做需求同步与边界确认，再做选择性继承，随后并行编写契约/模块、提示词/模板、脚本/测试与文档，最后统一运行自检、内置测试、领域检查、可移植性与独立评审。发现契约与模板不一致时，回到契约层修正，而不是在脚本里放宽标准；发现测试误判时，修正测试本身并保留反例；发现 Windows 兼容问题时，在核心适配层修复并记录调整。

关键决策确认：构建过程未使用 `requirements confirm --by user` 自确认；需求确认请求已生成但等待人类签名。技术栈、主题、交付轨道来自用户明确选择；组件目录、页面模板、三主题种子色、质量闸门属于 agent 基于参考图与契约提出的默认方案，已在文档中标注为可调整项，后续用户可修改契约并重跑检查。

后续执行的关键决策：当出现范围裁剪、主题新增、技术栈变化、发布/覆盖/花费/凭据/核心规则变更、能力降级、严重质量与 token 冲突时，必须用决策卡停下确认。非关键假设可按默认推进，但必须记录假设与影响，并在交接中列出。

## 根因分析与举一反三

根因一：动效规格校验层级错位。现象是 `motion.spec_template` 报缺失 `tokens`、`page-transitions` 等系统级字段。直接原因是校验把契约的 `motion_required_fields` 全部拿去匹配组件级 `templates/motion-spec.md`；根因是“系统级动效规范”与“组件级动效规格”没有在契约中分层表达。修复是在动效 Token 模板中声明 `specSections`，校验分别检查系统级字段与组件级模板。泛化规则：任何“必需字段”检查必须先确认字段所属产物层级；系统规范、组件规格、页面规格分别建模。

根因二：测试自匹配。现象是绝对路径测试把 `tests/test_domain.py` 自身列为违规。直接原因是测试用正则包含常见系统目录字面量，且反斜杠转义层数不足，匹配到了测试源码自身。修复是动态构造路径片段并匹配双反斜杠。泛化规则：扫描型测试要排除自身或避免在测试源码中写入被扫描的字面模式；测试应同时验证“正例通过、反例失败”，防止规则过宽或过窄。

根因三：Windows 终端能力差异。现象是内置测试在 `import pty` 处失败。直接原因是核心测试辅助函数假设存在 POSIX `pty/termios`；根因是跨平台适配只做了路径与编码，没有覆盖终端能力。修复是在 `_run_cli_tty` 捕获导入失败并回退普通子进程，同时保留门禁的回执校验。泛化规则：跨平台适配要覆盖文件路径、编码、终端、进程、信号、换行与外部工具；平台相关失败必须在该平台实测，不能只靠静态推断。

举一反三：后续新增主题、组件、页面或脚本时，先检查契约层级、模板字段、校验规则、正反测试、证据路径与跨平台行为；任何一项缺失都可能导致“看似通过、实际不可用”。

## 质量底线与反偷懒/反形式化

质量底线：不得以任何理由放宽生成质量；不得削弱验收、跳过测试、省略文档、降低无障碍或动效降级要求；不得用占位符、空模板、假测试、空转流程或“自评通过”代替真实产物与证据。质量与节省 token 同等重要；冲突时停下用决策卡确认，不静默取舍。

反形式化措施：契约是机器可读的，脚本读取契约检查文件、章节、哈希、对比度与结构；测试包含正向与反向用例，使用真实断言；特性矩阵每条必须有实现、测试、证据与主流程接入，测试名必须存在于 `bin/sw`，证据路径必须存在；`substance audit` 扫描占位符、空文件、无断言测试与特性缺口；独立评审使用外部上下文，不得自评。

反偷懒措施：不把“写了提示词”当成“实现了功能”；不把“模板存在”当成“产物完整”；不把“脚本通过”当成“真实组件已通过浏览器测试”。工作区构建的验收只证明工作区自身可用；后续 UI Kit 的真实组件、构建、浏览器、视觉与无障碍测试必须在执行阶段运行并留证。

节省 token 措施：提示词按 19 个模块拆分；模板按阶段读取；参考图分析先产出文字 DNA，后续阶段不反复读取原图；脚本承担确定性比对，减少把整份规范反复放入上下文；大需求用 requirements-loader 切割检索；记忆只保存长期事实。节省不等于省略：该读的契约、模板与证据必须读，该跑的检查必须跑。

## 特性矩阵与落地证据

`feature-matrix.json` 记录 20 条特性，覆盖：用户需求入口、参考图分析、全链路 UX、信息架构与任务流、线框/状态/微文案、可用性与无障碍、设计 Token 与三主题、设计基础、组件清单与规格、动效系统与 Token、reduced-motion 与性能、Web Components 规范、四类页面模板、视觉 QA、文档与交接、选择性继承、确定性检查与证据、质量底线与 token 节省、独立评审与 ADLC、可移植性与 Windows 兼容。

每条特性包含 `id`、`name`、`implementation`、`test`、`evidence`、`main_flow`。`implementation` 指向实际提示词、模板、契约、脚本或模块；`test` 指向 `bin/sw` 中存在的测试名（如 `selfcheck`、`ui_kit.domain_checks`、`ui_kit.contract`、`ui_kit.tokens`、`ui_kit.ux`、`ui_kit.motion`、`ui_kit.unit_tests`、`governance.portability`、`acceptance.external_review`）；`evidence` 指向 `evidence/build/` 中实际存在的文件；`main_flow` 指向 `prompts/control.md` 或领域剧本中的阶段。

`FEATURE_MATRIX.md` 是矩阵的可读版本。`feature check` 与 `substance audit` 会检查缺口、未知测试名与缺失证据。特性矩阵不是“功能清单装饰”，而是验收索引：任何新增或修改都必须同步更新矩阵、实现、测试与证据，否则完成闸门拒绝。

证据目录 `evidence/build/` 包含继承计划、自检、内置测试、领域检查、可移植性、并发、继承校验、反形式化审计、特性检查、独立评审与交接摘要。`.starwork/` 包含状态、需求、追踪、流程、特性、决策、ADLC 与用量记录。证据由命令或独立评审产生，保留时间、退出码与摘要，可抽样复核。

## 可移植性与路径解耦

路径策略：代码使用 `pathlib.Path` 与相对路径；文档使用相对路径或占位符（如 `<ui-kit-output>`、`<workspace>`）；不在源码、文档、模板或测试中写入构建机器的绝对路径；不使用符号链接；不依赖当前工作目录之外的固定位置。`ROOT` 由脚本自身位置推导，复制到任意目录后仍可运行。

可移植性检查：`python3 bin/sw portability check --root .` 扫描 `.py/.md/.json/.txt/.sh/.cmd/.ps1/.yml/.yaml` 中的绝对路径模式，跳过 `.starwork`、`evidence`、`.inherit` 等目录；随后把工作区复制到临时目录，运行 `selfcheck` 与 `tests`，验证复制件自包含。测试中设置 `SW_SKIP_PORTABILITY=1` 避免递归，但保留自检、内置测试与领域检查。

路径相关实现细节：`bin/sw` 的 `ROOT` 基于 `__file__` 解析；`scripts/common.py` 的 `ROOT` 基于脚本位置解析；证据与状态路径由 CLI 参数或相对路径决定；`output-layout.md` 全部使用相对路径；领域脚本 `--output` 接受任意目录。Windows 下路径分隔符由 `pathlib` 处理，Git Bash 与 PowerShell 均可运行。

可移植性风险：如果后续引入外部工具（浏览器、Playwright、Storybook、Figma 导出），需检查其路径、缓存、二进制与平台差异；在交接文档记录安装与降级方式。当前工作区不依赖这些工具即可完成自检与领域检查。

## 缺陷关闭与回归

构建过程中发现并关闭的缺陷记录在 `.starwork/defects.json` 与 `.starwork/rca.jsonl`，并在 `evidence/build/` 保留复测结果。缺陷关闭必须有证据、修复者、回归说明与受影响检查的重跑结果，不能只写“已修复”。

缺陷一：动效规格模板校验层级错位。修复：`templates/motion-tokens.json` 增加 `specSections`；`scripts/check_motion.py` 分别校验系统级字段与组件级模板。回归：`python3 scripts/run_checks.py --json` 中 `motion.spec_template` 通过；`tests/test_domain.py` 的 `test_motion_workspace_passes` 通过。

缺陷二：绝对路径测试自匹配。修复：测试正则改为匹配双反斜杠并动态构造路径片段。回归：`test_no_absolute_paths_in_docs_or_code` 通过；`portability check` 通过。

缺陷三：Windows 无 `pty/termios` 导致内置测试失败。修复：`bin/sw` 的 `_run_cli_tty` 捕获导入失败并回退 `_run_cli`，通过 `inherit adjust` 记录。回归：`python3 bin/sw tests` 在 Windows 上通过；`portability check` 复制目录后测试通过。

缺陷四：Windows 无 `fcntl` 导致代码库写锁失败。修复：增加 `msvcrt.locking` 回退。缺陷五：repair 测试命令把 `sys.executable` 直接拼入 `shlex.split`。修复：使用 `Path(sys.executable).as_posix()` 并捕获 `OSError`。缺陷六：内置测试沿用源工作区 v0.12.0 证据路径。修复：统一改为 `evidence/build`。缺陷七：`ui_kit.*` 用例名由循环动态生成导致静态发现失败。修复：改为显式 `case` 登记。缺陷八：反形式化审计把 `tests/__init__.py` 误判为无断言测试。修复：跳过 `__init__.py`。以上缺陷均已通过 `defect close` 关闭并附 `resolution_evidence`，根因与泛化规则见 `.starwork/rca.jsonl`（RCA1–RCA12）。

回归原则：每次修复只改最小位置；修复后重跑受影响检查与相关测试；如果修复涉及契约、模板或脚本，同时更新模块清单哈希与特性证据；如果发现类似问题，记录根因与泛化规则，并检查其他脚本是否存在同型问题。未关闭缺陷必须在交接文档列出严重度、影响与建议。

## 验收与证据

工作区构建验收命令：`python3 bin/sw selfcheck`、`python3 bin/sw tests`、`python3 scripts/run_checks.py --json`、`python3 bin/sw portability check --root .`、`python3 bin/sw concurrency check --root .`、`python3 bin/sw inherit verify --dest .`、`python3 bin/sw substance audit --root . --state .starwork`、`python3 bin/sw feature check --state .starwork --file feature-matrix.json`。每条命令的退出码与结果摘要记录在 `evidence/build/` 的对应证据文件中（以文件时间戳与 `.starwork/` 轨迹记录执行时序）。

验收证据索引：`inherit-plan.json`（选择性继承计划）、`selfcheck.json`（核心自检）、`tests.json`（内置测试，含 `ui_kit.*`）、`domain-checks.json`（契约/Token/UX/动效/单元测试）、`portability.json`（复制目录自检与测试）、`concurrency.json`（并发隔离）、`inherit-verify.json`（继承哈希校验）、`substance.json`（反形式化审计）、`feature-check.json`（特性矩阵）、`external-review.json` 与 `external-review.md`（独立评审）、`handoff.md`（交接摘要）。

已执行与未执行：工作区自身的自检、内置测试（97/97）、领域检查、可移植性、并发、继承校验、特性矩阵（20/20）、追踪矩阵（44/44）、反形式化（仅余 3 项人类闸门阶段）、缺陷关闭（DEF1–DEF8）与独立评审（4 轮，第四轮 0.91 通过）均已执行并落盘证据；后续 UI Kit 的实际组件实现、构建、浏览器交互测试、视觉回归、无障碍扫描与真实用户可用性测试尚未执行，属于后续执行阶段；StarWork 全部升级/备份/人类签名场景未做跨平台全量验收；需求基线的人类外部签名回执尚未提供、真实 harness 用量尚未导入，因此完成闸门保持退出码 3，正式基线以用户签名为准。

残余风险：参考图风格提炼存在主观判断，后续需用真实页面截图与用户反馈校准；三主题种子色只保证种子语义对比度，最终 Token 仍需在输出阶段校验；Web Components 的浏览器兼容、Shadow DOM 表单关联与 View Transitions 降级需在目标浏览器实测；领域脚本为静态/结构校验，不能替代真实渲染、交互与可用性测试。以上风险在 `docs/handoff.md` 中再次列明，后续执行不得忽略。
