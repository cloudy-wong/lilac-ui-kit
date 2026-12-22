# 流程证据 · 04 preflight

- 命令：`python3 bin/sw preflight --target D:/Test-work/ui-kit-devkit --workspace D:/Test-work/ui-kit-devkit --state ... --request "UI Kit 开发套件"`
- 结果：`issues=[]`；`gates_required=["overwrite"]`（heuristic：workspace create 已生成 `.starwork/workspace.json` 与需求基线 requirements.md，目录非空）。
- 处置：本工作区由 `workspace create --base D:/Test-work --name ui-kit-devkit` 新建并仅由制作方写入，未覆盖任何用户既有文件；目标位于 workspace.json 授权根内。按"仅新增产物"继续，并在本记录与最终报告中披露。
