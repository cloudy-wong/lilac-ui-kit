# 后续 UI Kit 输出目录契约

后续执行 UI Kit Studio 时，默认在用户授权目录生成以下结构。该结构是建议契约，允许按项目规模裁剪，但裁剪必须记录在需求基线与交接文档中。

```text
<ui-kit-output>/
  package.json
  tsconfig.json
  vite.config.ts
  README.md
  CHANGELOG.md
  LICENSE
  tokens/
    design-tokens.json
    motion-tokens.json
    themes/
      lavender.json
      playful.json
      saas-blue.json
  src/
    index.ts
    components/
      uk-button.ts
      uk-input.ts
      ...
    foundations/
      reset.css
      typography.css
      theme.css
    motion/
      motion.css
      animate.ts
      reduced-motion.ts
    utils/
      focus.ts
      events.ts
  docs/
    ui-kit-brief.md
    style-dna.md
    ux/
      ux-brief.md
      personas-jtbd.md
      ia-map.md
      user-flows.md
      ux-copy.md
      usability-test-plan.md
      heuristic-review.md
      wireframes/
    design-system/
      foundations.md
      theme-spec.md
    components/
      uk-button.md
      ...
    motion/
      motion-system.md
      reduced-motion.md
    pages/
      project-dashboard.md
      learning-home.md
      learning-plan.md
      course-activity.md
    qa/
      visual-qa.md
      accessibility-report.md
    reviews/
      independent-review.md
    handoff.md
  examples/
    project-dashboard/
    learning-home/
    learning-plan/
    course-activity/
  tests/
    unit/
    browser/
    visual/
    a11y/
  evidence/
    ...
```

## 硬性要求

- `tokens/` 中所有主题使用同一语义键；主题文件只覆盖值，不复制结构。
- 每个 `src/components/` 文件必须对应 `docs/components/` 规格与至少一个示例/测试。
- `docs/pages/` 的四个页面模板必须覆盖 `config/ui-kit.contract.json` 规定的章节。
- `docs/qa/` 与 `docs/reviews/` 的证据必须来自实际运行，不得只写结论。
- 所有路径使用相对路径；不在产物中写入构建机器的绝对路径。
