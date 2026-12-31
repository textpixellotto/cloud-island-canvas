# Cloud Island | 云岛小屋 — #15394 補充 R2

**当前状态：私有待审补充候选。** 原始正式交付已于 2026-12-28 提交，平台仍需买方验收；本补充未对外上传或提交、不替代原订单或任何真实付款记录。

修订目的：让平台及买方能够先直接阅读题面、参考、可执行验收、逐条评分、授权，减少全部信息藏在 ZIP 内造成的读取问题。不改变游戏规则、代码、测试、原始交付的两个 ZIP 或固定原 commit。

| 官方五项 | 可直接阅读入口 | 本次独立复验结果 |
|---|---|---|
| 1 生存建造 Canvas/WebGL 完整开发题 | [官方任务](solver-task/ORIGINAL_REQUIREMENTS.md) · [题面](solver-task/brief.md) · [运行](solver-task/RUN.md) · [起始工程](solver-task/starter/index.html) · [可玩参考](teacher-evaluator/reference/index.html) | 角色原包6/89文件及三项严格核验通过；三夜、生存、建造、采集、资源约束、失败和胜利行为齐备 |
| 2 参考能运行且可玩、任务可验收 | [参考核心](teacher-evaluator/reference/core.js) · [复验说明](REPRODUCE.md) | 新隔离Chrome真实交互21/21、核心40/40，原承诺三夜活力7/7/7胜、无建筑8→5→0败 |
| 3 可执行测试和Agent试玩rubric | [裁判源码](teacher-evaluator/grader/verify.cjs) · [试玩与rubric](teacher-evaluator/PLAYTEST.md) · [独立复跑](teacher-evaluator/evidence/R2_INDEPENDENT_REPLAY.json) | 参考40/40；未解答starter以3/40退出1，另独立核心14/14、精确边界3/3；双验收材料 |
| 4 每条对应原始需求、量化达标条件 | [验收映射](teacher-evaluator/ACCEPTANCE_MAP.md) · [冻结R1–R7题面](solver-task/brief.md) · [P/E/U/T可观察步骤](teacher-evaluator/PLAYTEST.md) | 试玩表保留R编号，裁判细化分组虽编号不同但实际测试名称一致；不得把总数代替逐条检查 |
| 5 工程材料来源及授权 | [来源和授权](teacher-evaluator/SOURCES.md) | 原创AI辅助代码／合成资源及原生图元，系统字体不分发；有权材料按约许可训练、评测、改写；原件清单与权限边界检查 |

## 文件分工

- 原答题 ZIP：CloudIsland-Solver-Task.zip，仅答题者使用；solver-task/ 为无答案明文入口。
- 原评测 ZIP：CloudIsland-Evaluator-Reference.zip，仅买方授权评测者使用；teacher-evaluator/含真参考和评分条件，**不发给答题者**。若将本候选用于公开交付，需由买方按角色独立分发；角色标签不构成公开仓库访问控制。
- [交付摘要](DELIVERY_SUMMARY_FOR_BUYER.md)、[原版与差异记录](R2_CHANGELOG.md)、[复验方法](REPRODUCE.md)、[补充材料SHA清单](R2_MANIFEST_SHA256.json)。

本报告为真实内部复验，不是平台自动预检、正式评审、买方接受或资金释放。
