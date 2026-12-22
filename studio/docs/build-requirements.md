# UI Kit Studio 构建需求基线

## 1. 产品定位与范围

构建一个可独立运行的 StarWork 工作区，名称为 **UI Kit Studio**，用于在后续执行时生产一套可长期使用的 UI Kit 开发套件。本次构建只生产“能解决 UI Kit 开发问题的工作区”，不生产 UI Kit 本体、组件源码或页面成品。

目标用户是需要在多个学习、项目管理和 SaaS 后台产品中复用同一套设计语言的前端、设计与产品团队。成功标准是：后续执行该工作区时，能够依据参考图完成 UX 设计、UI 系统、动效规范与 Web Components 代码四轨交付，并能通过确定性检查与独立评审。

范围包括：需求入口、参考图分析、全链路 UX 设计、设计 Token 与主题、设计基础、组件清单与规格、动效系统、框架无关 Web Components 实现规范、页面模板、视觉 QA、文档交接、治理与证据。不包含：本次直接生成 UI Kit 成品；不访问或修改被禁止的既有工作区。

## 2. 功能需求

- 用户只给自然语言需求或参考图即可启动，不需要先阅读内部文档或执行命令。
- 工作区必须能接收并补全需求，输出需求基线、追踪矩阵、流程清单、特性矩阵、决策记录与验收证据。
- 参考图分析必须提炼视觉 DNA、布局模式、组件模式、主题映射与不可照搬的边界。
- UX 设计必须覆盖用户画像、JTBD、信息架构、任务流、状态流、线框、UX 文案、可用性测试计划与启发式评估。
- UI 系统必须覆盖设计 Token、三套主题、色彩、字体、间距、圆角、阴影、网格、图标、插画使用规范、组件清单、组件规格与页面模板。
- 动效系统必须覆盖时长、缓动、编排、组件交互动效、加载与状态反馈、主题切换、降级与 reduced-motion。
- 代码实现规范必须面向原生 Web Components：自定义元素、Shadow DOM、CSS Custom Properties、slot、part、事件、表单关联、无障碍、TypeScript、构建与测试。
- 默认交付四类页面模板：项目看板、课程学习首页、学习计划时间线、课程活动与排期。
- 提供确定性检查脚本，校验契约、Token、UX 产物、动效产物、组件规格完整性与工作区自身健康度。

## 3. 非功能需求

性能：按需加载提示词与模板，避免一次性倾倒全部上下文；检查脚本只读必要文件，单次检查应在可接受时间内完成；后续组件实现优先使用 transform/opacity 动效，避免布局抖动。

可靠性：工作区文件自包含，可复制到其他目录运行；脚本失败时返回非零退出码并给出可定位信息；不依赖网络即可完成工作区自检。

安全：不读取、不修改被禁止的目录；不复制私钥；不伪造人类签名回执；所有写入限定在授权输出目录和状态目录。

易用性：入口清晰，README 提供最短使用路径；模板字段可直接填写；错误信息包含修复建议。

可维护性：核心引擎与领域层分离；领域契约集中在配置文件；提示词按主题拆分，便于替换和升级。

可移植性：代码与文档不使用绝对路径；Windows 与 Linux 均可运行 Python 标准库脚本；不依赖符号链接。

## 4. 架构与技术选型

架构采用“薄入口 + 领域提示词 + 确定性脚本 + 模板 + 契约 + 证据”的分层。核心引擎选择性继承 StarWork 的入口、治理、继承、插件、工具与 RMP 模块；领域层新增 `prompts/ux-design.md`、`prompts/design-system.md`、`prompts/component-spec.md`、`prompts/motion-system.md`、`prompts/web-components.md`、`prompts/page-templates.md`、`prompts/visual-qa.md`、`prompts/handoff.md`。

后续 UI Kit 的技术栈为框架无关 Web Components，使用 TypeScript 编写，CSS Custom Properties 驱动主题，Shadow DOM 隔离样式，slot 组合内容，CustomEvent 通信，支持表单关联与无障碍语义。默认不绑定 React、Vue 或特定运行时；文档可使用 Storybook 或静态示例站。

## 5. 数据与契约

领域契约使用 JSON：`config/ui-kit.contract.json` 描述轨道、主题、技术栈、必填提示词、模板、页面模板、组件层级、无障碍与动效要求；`templates/design-tokens.schema.json` 描述 Token 结构；`templates/motion-tokens.json` 描述动效 Token 示例；`modules/ui-kit-system/component-catalog.json` 描述组件目录；`modules/ui-kit-system/theme-strategy.json` 描述三套主题的语义映射。

不建立数据库。状态由 `.starwork/` 下的 JSON 与 JSONL 文件保存；证据由 `evidence/` 下的 JSON 与 Markdown 文件保存；迁移通过文件复制与版本清单完成，不涉及远程存储。

## 6. 接口与集成

内部接口为命令行：`python3 bin/sw ...` 执行 StarWork 治理命令，`python3 scripts/run_checks.py` 执行领域检查。领域脚本接受 `--json` 输出机器可读结果，接受 `--output` 校验未来生成的 UI Kit 目录。外部集成保持可选：后续实现可接入 Storybook、Playwright、axe-core、Figma 或其他设计工具，但工作区本身不强制依赖这些工具，缺失时按 StarWork 规则探测并报告。

## 7. 安全、权限与审计

只写授权目录。被禁止的 `ui-kit-workspace` 与 `ui-kit-devkit` 目录不得读取、列出、复制或修改。人类确认闸门必须使用外部签名回执，agent 不得以 `--by user` 代替需求确认签名。证据文件保留命令、退出码、时间与摘要；独立评审使用独立上下文，不得自评。私钥、令牌、凭据不进入工作区。

## 8. 测试与验收

验收命令：`python3 bin/sw selfcheck`、`python3 bin/sw tests`、`python3 scripts/run_checks.py --json`、`python3 bin/sw portability check --root .`、`python3 bin/sw substance audit --root . --state .starwork`。领域测试使用 Python 标准库 unittest，包含正向与反向用例，必须有断言。验收标准：核心自检通过；内置测试通过；领域检查通过；可移植性检查通过；独立评审未关闭的高严重度问题为零；特性矩阵每条都有实现、测试、证据与主流程接入。

## 9. 部署与环境

无需部署服务。工作区可复制到任意可写目录运行。要求 Python 3 标准库；人类签名相关命令需要系统 OpenSSL。Windows 下使用 `python3` 或 `py` 启动，Linux 下使用 `python3`。发布方式为目录复制与版本清单，回滚通过继承清单与备份完成。

## 10. 运维、监控与成本

运维以自检与领域检查为主，不依赖常驻进程。日志写入 `.starwork/trace.jsonl` 与证据文件。成本控制通过渐进加载、按需读取模板、确定性脚本替代重复人工比对实现；token 用量通过 StarWork `usage` 机制导入真实会话事件，缺失时按规则停下确认。告警方式为命令退出码与 JSON 错误信息。

## 11. 文档与交接

必须提供 README、ENTRY、AGENTS、DELIVERY、ACCEPTANCE、WINDOWS、FEATURE_MATRIX，以及参考图视觉 DNA、主题映射、输出目录契约、交接清单与证据索引。文档不使用占位符，不夸大验收状态。交接时说明已执行项、未执行项、残余风险与后续执行入口。

## 12. 维护、升级与兼容

核心引擎与领域层分离，升级核心时保留领域提示词、模板与脚本；领域契约带版本号；新增主题或组件类别时先更新契约与目录，再更新提示词和检查脚本。兼容原则：不破坏已有模板字段；废弃字段保留一个版本并在 DELIVERY 中记录迁移方式。

## 13. 合规、许可证与隐私

参考图仅用于提炼设计原则，不直接复制原图像素、插画、商标或受版权保护的完整页面。后续实现使用原创或已授权素材；字体、图标、插画与第三方库必须记录许可证。工作区不收集用户个人数据；若后续示例使用头像或姓名，使用虚构或已授权内容。
