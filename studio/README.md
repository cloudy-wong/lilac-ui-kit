# UI Kit Studio

**一个专门用来生产 UI Kit 开发套件的 StarWork 工作区。** 它不预置 UI Kit 成品，而是在你后续给出需求与参考图时，按 **UX 设计 + UI 系统 + 动效规范 + 框架无关 Web Components 代码** 四轨交付。

## 这套工作区解决什么问题

参考图通常只告诉我们“看起来不错”，但真正开发时会遇到：

- 风格停留在截图里，没有可复用的 Token 与主题；
- 只有组件外观，没有状态、交互、无障碍与微文案；
- 动效靠临场发挥，时长/缓动/降级不统一；
- 组件与框架绑定，换技术栈就要重写；
- 设计、前端、测试各自一套说法，验收靠主观感觉。

UI Kit Studio 把这些工作拆成可执行的阶段、模板、契约与检查脚本，让后续执行有稳定产出。

## 已确认的基线

| 项目 | 选择 |
|---|---|
| 技术栈 | 原生 Web Components + TypeScript + CSS Custom Properties + Shadow DOM |
| 交付轨道 | UX 设计 / UI 系统 / 动效规范 / 代码 |
| 主题 | 统一设计语言 + Lavender（默认）/ Playful / SaaS Blue |
| 页面模板 | 项目看板、课程学习首页、学习计划时间线、课程活动与排期 |
| 参考图 | R1–R4，视觉 DNA 见 `reference/visual-dna.md` |
| 质量策略 | 质量硬底线；质量与节省 token 同等重要；冲突时停下确认 |

## 最短使用路径

在支持工具调用的 agent harness 中打开本目录，直接给需求即可，例如：

> 用 R1–R4 的风格，为我的学习与项目管理产品生产一套 UI Kit：先做 UX 流程和线框，再做 Token、组件、动效和 Web Components 实现，最后给出示例与验收报告。

agent 会读取 `ENTRY.md`、`starwork.json` 与 `prompts/index.json`，按需加载领域提示词，并调用脚本完成检查。你也可以手动运行：

```bash
python3 bin/sw selfcheck
python3 bin/sw tests
python3 scripts/run_checks.py --json
```

后续生成 UI Kit 后，校验输出目录：

```bash
python3 scripts/run_checks.py --output <ui-kit-output> --json
```

## 四轨交付

### 1. UX 设计

用户画像、JTBD、信息架构、任务流与状态流、线框、UX 文案、可用性测试计划、启发式评估、无障碍要求。模板位于 `templates/`，提示词见 `prompts/ux-design.md`。

### 2. UI 系统

语义化 Token、三套主题、色彩/字体/间距/圆角/阴影/网格/图标/插画规范、组件清单与规格、四类页面模板。契约见 `config/ui-kit.contract.json`，组件目录见 `modules/ui-kit-system/component-catalog.json`。

### 3. 动效规范

动效 Token、组件状态动效、进入/退出、页面与主题切换、编排、reduced-motion、性能与清理。提示词见 `prompts/motion-system.md`，检查脚本见 `scripts/check_motion.py`。

### 4. Web Components 代码

`uk-` 前缀自定义元素、Shadow DOM、CSS Custom Properties、slot/part、CustomEvent、表单关联、无障碍、TypeScript、Vite 构建、测试与示例。规范见 `prompts/web-components.md`。

## 目录地图

```text
ui-kit-studio/
  ENTRY.md / AGENTS.md / starwork.json     入口与清单
  README.md / DELIVERY.md / ACCEPTANCE.md  使用说明、交付说明、验收场景
  prompts/                                  基础治理提示词 + 领域提示词
  templates/                                UX / UI / 动效 / 页面 / QA / 交接模板
  config/ui-kit.contract.json              领域契约
  modules/ui-kit-system/                    领域剧本、组件目录、主题策略、质量闸门
  modules/rmp-system/                       选择性继承的 RMP 模块
  reference/                                参考图视觉 DNA、主题映射、使用边界
  scripts/                                  契约、Token、UX、动效检查与总入口
  tests/                                    领域单元测试（含正反用例）
  bin/                                      StarWork 确定性 CLI 与治理命令
  tools/ adapters/ plugins/ library/ memory/ 继承的 StarWork 核心能力
  evidence/                                 构建与验收证据
  .starwork/                                构建状态
  .inherit/                                 选择性继承清单与调整记录
```

## 后续执行时的输出

默认输出结构见 `modules/ui-kit-system/output-layout.md`，核心包括：

- `tokens/`：设计 Token、动效 Token、三主题；
- `src/components/`：Web Components 实现；
- `docs/ux/`、`docs/design-system/`、`docs/components/`、`docs/motion/`、`docs/pages/`、`docs/qa/`、`docs/reviews/`；
- `examples/`：四个可运行页面模板；
- `tests/`：单元、浏览器交互、视觉与无障碍测试；
- `evidence/`：命令、截图、评审与验收记录。

## 质量闸门

`modules/ui-kit-system/quality-gates.json` 定义 G1–G8：

1. 参考图与风格 DNA
2. UX 设计完整性
3. Token 与三主题
4. 组件规格与实现
5. 动效系统
6. 页面模板
7. 视觉与无障碍验收
8. 独立评审与交接

每个闸门必须指向真实产物与证据，不能只写“已完成”。

## 边界

- 不访问、不修改用户明确禁止的目录。
- 不复制参考图的像素、插画、商标或受版权保护的完整页面。
- 不伪造人类签名回执；`requirements confirm` 等人类确认闸门需要外部签名。
- 组件不硬编码主题分支或原始色值；主题只覆盖语义 Token。
- 文档与代码不使用绝对路径，工作区可复制到其他目录运行。

## 当前状态

- 核心引擎：选择性继承自 StarWork 构造工作区 v0.12.0，继承清单见 `.inherit/manifest.json`。
- 领域层：已包含 19 个提示词模块、23 个模板、领域契约、组件目录、三主题策略、5 个校验脚本、1 个总入口与 12 个单元测试。
- 验证证据：见 `evidence/build/`（自检、内置测试、领域检查、可移植性、独立评审、交接）。
- 未完成/残余风险：见 `docs/handoff.md` 与 `DELIVERY.md` 的验收章节。

## 许可证与素材

工作区代码与文档为本次构建产出。参考图不随工作区分发；后续使用的字体、图标、插画与第三方库必须记录来源与许可证。
