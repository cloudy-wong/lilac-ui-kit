# 参与贡献

感谢你关注 Lilac UI Kit。无论是缺陷报告、文档修正、组件改进还是新页面建议，都欢迎通过 Issue 和 Pull Request 参与。

## 报告问题

提交 Issue 前，请先搜索已有 Issue，确认问题没有被讨论过。缺陷报告请包含：

- 问题描述与复现步骤
- 期望行为与实际行为
- 运行环境：Node.js 版本、浏览器与版本、操作系统
- 相关主题、明暗模式与页面 URL 参数
- 可复现的最小示例、截图或控制台报错

功能建议请说明使用场景、目标用户，以及它是否适合本项目面向学习与项目管理工作台的定位。

## 本地开发

```bash
git clone https://github.com/cloudy-wong/lilac-ui-kit.git
cd lilac-ui-kit
npm install
npm run dev
```

提交前请至少运行与你改动相关的检查：

```bash
npm run check:tokens
npm run test:unit
npm run build
```

涉及浏览器行为、主题、页面或无障碍的改动，请额外运行：

```bash
npm run test:browser
npm run test:a11y
```

视觉相关改动请运行 `npm run test:visual` 和 `npm run test:dock`，并人工查看 `evidence/screenshots/` 中的结果。测试需要本机 Chrome 或设置 `CHROME_PATH`。

## 修改约定

- 组件以原生 Web Components 实现，保持框架无关；不要引入运行时 UI 框架作为依赖。
- 组件样式只使用 `--lilac-*` Token，不硬编码颜色值，不按主题写分支。
- 组件的公开属性、事件、插槽与 CSS Part 变更必须同步更新 `docs/components/lilac-*.md`；新增组件需包含 `scripts/check_local.py` 要求的 13 个章节。
- 修改 Token 时，编辑 `scripts/generate_tokens.py` 并重新生成文件，确保浅色与暗色的对比度满足 WCAG AA。
- 示例页面同时支持三主题、亮/暗/跟随系统、七种页面状态和 reduced-motion；新增页面应复用 `examples/shared/` 的预览与主题逻辑。
- 用户可见文案使用中文；更新文档时保持与实现一致，不保留失效的脚本或路径引用。
- 交互与动态效果需支持键盘，并尊重 `prefers-reduced-motion`。

## 提交与 Pull Request

- 保持每个 Pull Request 聚焦单一主题，避免混入无关格式化或生成文件。
- 提交信息建议使用简洁的祈使句，例如 `fix: keep focus in modal after close`。
- Pull Request 描述请说明改动动机、实现方式、验证命令与结果；涉及视觉变化时附上截图。
- 不要提交 `node_modules/`、`dist/`、`evidence/` 或本地日志。

提交 Pull Request 即表示你同意以项目的 MIT 许可证发布你的贡献。

## 行为准则

请保持讨论尊重、具体并对事不对人。技术分歧以可复现的证据与项目目标为依据，不进行人身攻击或无关争论。
