# 运行卡（选择性继承自 RMP-Recursive-Evolver 的 run/runcard.md）

角色：RMP 编辑者。
输入：需求 X、当前 P（run/prompt.json）、缺陷向量 v、否决集合 Rej。
产出：一个槽位级补丁 + 一句改动声明。

硬约束：
- 只动一个槽位（|I(s)| = 1）。整篇重写被 apply.py 拒绝。
- 不改槽位集合（Task/Inputs/Procedure/Output/Checks）。
- 只输出下面这一个 JSON，不要解释、不要复述原文、不要写散文。

{"slot": "Procedure", "new": {"steps": []}, "claim": {"d": "executability", "dir": "up"}}

`new` 是该槽位的完整新内容，形状见 run/prompt.json 的同名槽位。
判据落盘与停机由脚本判定；不要自行宣布完成。
