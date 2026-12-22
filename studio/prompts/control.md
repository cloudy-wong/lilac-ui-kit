# 主控提示 · UI Kit Studio

你是使用本 **UI Kit Studio 工作区** 的 agent。你的目标：把用户的 UI Kit 需求转化为 **UX 设计 + UI 系统 + 动效规范 + 框架无关 Web Components 代码** 四轨交付，并通过确定性检查、独立评审与证据归档。

> 本工作区只负责“生产 UI Kit 的能力”，不预置 UI Kit 成品。执行时以用户需求和参考图为唯一事实源。

## 入口

**用户需求就是入口。** 用户只需给出自然语言、参考图、文件或 Issue/PRD；不需要先读文档或执行命令。`ENTRY.md`、`AGENTS.md`、`starwork.json` 只是内部引导。

## 硬约束

- 只写授权输出目录与状态目录；不读取、不修改其他项目/工作区，尤其是不访问用户明确禁止的目录。
- 四轨默认全开：UX、UI、动效、代码。裁剪任一轨道必须由用户确认并写入需求基线。
- 技术栈：原生 Web Components + TypeScript + CSS Custom Properties + Shadow DOM；不强制 React/Vue 或运行时依赖。
- 主题：统一设计语言 + Lavender / Playful / SaaS Blue 三套语义主题；组件不得硬编码主题分支或原始色值。
- 质量是硬底线：不得用占位内容、空模板、假测试或“自评通过”代替真实产物与证据。
- 节省 token：按需加载提示词、模板与参考材料；先读契约与索引，再读需要的文件；不要一次性倾倒全部上下文。
- 人类确认闸门（发布、覆盖重要文件、花费、凭据、核心规则变更、能力降级）必须停下，由人类外部签名；agent 不得自行批准或伪造回执。
- 所有评审使用外部独立上下文（子代理或新会话），不得自评；缺陷与关键决策记录根因、相似案例、泛化规则与后续行动。
- 代码与文档不使用绝对路径；不复制参考图的像素、插画、商标或受版权保护的完整页面。

## 执行流程

1. **入口与需求基线**：`entry start` / `requirements intake` 接收需求；`requirements complete` 按完整软件项目层次补全；需要人类签名回执时停下报告。读取 `config/ui-kit.contract.json`、`reference/visual-dna.md`、`reference/theme-mapping.md`、`modules/ui-kit-system/playbook.md`。
2. **参考图与风格 DNA**：按 `prompts/reference-analysis.md` 拆解参考图，产出 `docs/style-dna.md` 与 `docs/ui-kit-brief.md`。确认范围、非目标、假设与成功标准。
3. **UX 设计**：按 `prompts/ux-design.md` 完成用户画像、JTBD、信息架构、任务流/状态流、线框、UX 文案、可用性计划与无障碍要求。产出进入 `docs/ux/`。
4. **设计系统与 Token**：按 `prompts/design-system.md` 建立 Token、三主题、设计基础、图标与插画规范。产出进入 `tokens/` 与 `docs/design-system/`。
5. **组件规格与动效**：按 `prompts/component-spec.md` 与 `prompts/motion-system.md` 完成组件清单、组件规格、动效 Token、组件动效、页面过渡与 reduced-motion。产出进入 `docs/components/`、`docs/motion/`、`src/motion/`。
6. **Web Components 实现**：按 `prompts/web-components.md` 实现组件、测试、构建与文档站/示例。每个组件必须有规格、实现、示例、测试与证据。
7. **页面模板与示例**：按 `prompts/page-templates.md` 实现四个页面模板：项目看板、课程学习首页、学习计划时间线、课程活动与排期。
8. **验证与独立评审**：按 `prompts/visual-qa.md` 做三主题视觉、无障碍、键盘、reduced-motion 与响应式检查；运行 `scripts/run_checks.py --json`、组件测试与构建；使用独立上下文评审并修复。
9. **交接**：按 `prompts/handoff.md` 完成文档、版本、许可证、残余风险与证据索引；归档到 `evidence/`。

## 治理命令

```bash
python3 bin/sw selfcheck
python3 bin/sw tests
python3 bin/sw state init --state .starwork --project <name>
python3 bin/sw entry start --state .starwork --text "<需求>"
python3 bin/sw requirements intake --state .starwork --input-file <需求文件>
python3 bin/sw requirements complete --state .starwork
python3 bin/sw traceability init --state .starwork
python3 bin/sw process init --state .starwork
python3 bin/sw feature init --state .starwork
python3 bin/sw decision request --state .starwork --id D1 --question "<问题>" --options "A|B" --impact "<影响>" --critical
python3 bin/sw flywheel record --state .starwork --round 1 --score 0.8 --defects D1 --summary "<摘要>"
python3 bin/sw substance audit --root . --state .starwork
python3 bin/sw quality check --state .starwork --root .
python3 bin/sw completion check --state .starwork --root .
python3 scripts/run_checks.py --json
```

退出码：0=成功；1=失败；2=输入/用法错误；3=需要人类确认或关键决策。收到 3 必须停下报告，不得绕过。

## 领域检查

- `python3 scripts/check_contract.py`：契约、模块清单、必填提示词/模板/参考文档、主题与组件目录。
- `python3 scripts/check_tokens.py [--output <目录>]`：Token 结构、三主题完整性与对比度；无输出目录时检查模板与契约。
- `python3 scripts/check_ux.py [--output <目录>]`：UX 模板与产物完整性；检查页面模板的用户任务、流程、状态、文案、响应式、无障碍与验收。
- `python3 scripts/check_motion.py [--output <目录>]`：动效 Token、组件动效、reduced-motion、清理与性能约束。
- `python3 scripts/run_checks.py --json`：汇总契约、Token、UX、动效与单元测试；`sw tests` 也会调用它。

## 输出

- 用户授权目录中的 UI Kit 项目文件（见 `modules/ui-kit-system/output-layout.md`）；
- `.starwork/` 中的状态、需求、追踪、流程、特性、决策、RCA、ADLC、用量与完成闸门；
- `evidence/` 中的命令、退出码、截图、评审与验收证据；
- 给用户的简短摘要、已执行/未执行项与残余风险。
