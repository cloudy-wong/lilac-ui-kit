# UI Kit Studio 入口协议（内部引导）

**用户需求就是入口。** 用户只需给出自然语言需求、参考图、文件或 Issue/PRD；不需要先读本文件，也不需要执行命令。本文件、`AGENTS.md`、`starwork.json` 都只是 agent 内部引导与适配层。

## Agent 第一步

1. 接收并解析需求：`python3 bin/sw entry start --state .starwork --input-file <需求文件>`，或 `entry start --text "<需求>"`。
2. 判断需求详细度：模糊需求由 StarWork 提问并补全；详细需求由 StarWork 校验并补全。
3. 运行 `requirements complete`，按完整软件项目开发层次补全缺口；`requirements confirm` 生成确认请求并返回 3，由人类在外部用私钥签名后以 `--receipt <回执>` 确认。agent 不得以 `--by user` 自确认。
4. 读取 `config/ui-kit.contract.json`、`reference/visual-dna.md`、`reference/theme-mapping.md`、`modules/ui-kit-system/playbook.md`，确定四轨范围与三主题策略。
5. 按 `prompts/index.json` 渐进加载：先 `control`，再按阶段加载 `reference-analysis`、`ux-design`、`design-system`、`component-spec`、`motion-system`、`web-components`、`page-templates`、`visual-qa`、`handoff`。每次加载记录 `trace kind=load`。
6. 建立 `traceability`、`process`、`feature`、`decision`、`rca`、`flywheel`；用 `scripts/run_checks.py --json` 做领域验收。

## 最短命令

```bash
python3 bin/sw selfcheck
python3 bin/sw tests
python3 scripts/run_checks.py --json

python3 bin/sw state init --state .starwork --project <name>
python3 bin/sw entry start --state .starwork --text "<需求>"
python3 bin/sw requirements complete --state .starwork
python3 bin/sw requirements confirm --state .starwork --by user   # 缺回执返回 3，不得自确认
# 人类外部签名后：
python3 bin/sw requirements confirm --state .starwork --by user --receipt <外部回执.json>

python3 bin/sw traceability init --state .starwork
python3 bin/sw process init --state .starwork
python3 bin/sw feature init --state .starwork
python3 bin/sw decision request --state .starwork --id D1 --question "<问题>" --options "A|B" --impact "<影响>" --critical
python3 bin/sw flywheel record --state .starwork --round 1 --score 0.8 --defects D1 --summary "<摘要>"
python3 bin/sw substance audit --root . --state .starwork
python3 bin/sw quality check --state .starwork --root .
python3 bin/sw completion check --state .starwork --root .
```

退出码：0=成功；1=失败；2=输入错误；3=需要人工确认或关键决策。收到 3 必须停下并向用户报告，不得绕过。

## 领域工作流

1. **参考图分析** → `docs/style-dna.md`、`docs/ui-kit-brief.md`。
2. **UX 设计** → `docs/ux/`：ux-brief、personas-jtbd、ia-map、user-flows、wireframes、ux-copy、usability-test-plan、heuristic-review、accessibility-requirements、traceability。
3. **设计系统** → `tokens/design-tokens.json`、`tokens/themes/*.json`、`docs/design-system/`。
4. **组件规格** → `docs/components/<id>.md`、`docs/components/inventory.md`。
5. **动效系统** → `tokens/motion-tokens.json`、`docs/motion/`、`src/motion/`。
6. **Web Components 实现** → `src/components/uk-*.ts`、测试、示例、文档。
7. **页面模板** → `docs/pages/<id>.md`、`examples/<id>/`，覆盖 project-dashboard、learning-home、learning-plan、course-activity。
8. **验证与交接** → 三主题视觉 QA、无障碍、独立评审、`docs/handoff.md`、`evidence/`。

## 边界与安全

- 只写授权输出目录与状态目录；不读取、不修改其他项目/工作区，尤其是用户明确禁止的目录。
- 预检和确认闸门覆盖：发布、覆盖重要文件、花费、凭据访问/变更、核心规则变更、能力降级。
- 高风险或高模糊环节使用最高推理档位；其余按任务需要调节。
- 人类保留决策不可由 agent 自行批准；所有评审使用外部独立上下文（子代理或新会话），不得自评。
- 质量是硬底线：不得以任何理由放宽生成质量；质量与节省 token 同等重要，冲突时停下确认。
- 代码与文档使用相对路径；参考图只做设计研究，不复制原图像素、插画、商标或受版权保护的完整页面。

## 能力缺失时

若当前环境缺少子代理、MCP、自动新会话、浏览器截图或设计工具能力：先实际探测并记录尝试结果；失败时向用户报告，经用户确认后才采用显式降级路径（例如人工评审记录、手工截图清单），不得假装能力存在。
