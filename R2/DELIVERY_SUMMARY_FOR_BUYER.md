# #15394 Cloud Island 交付补充说明（R2，私有待审）

原始R1正式提交记录：2026-12-28 17:40 北京时间（09:40:59 UTC），已进入等待买方验收状态；原始公开仓库 [固定版本](https://github.com/textpixellotto/cloud-island-canvas/tree/4a31a7af0cd3303d25c69c71c7acdc7c6536f28e) 保留不改。此R2候选未上传、未重交，不宣称官方验收或到账。

本题是浏览器原生Canvas2D和平生存建造开发题（中等难度）。玩家在7×5格内三天收集和建造，资源F/S总量8/5守恒，每日8动作，按雨夜、干燥天气维持活力并建齐三类营地结构。实际胜利路径三夜活力7/7/7，失败路径无建筑8→5→0。

## 五项直接查看

1. 本单原始公开要求（生存建造／中等）和详细开发题包含在 [ORIGINAL_REQUIREMENTS.md](solver-task/ORIGINAL_REQUIREMENTS.md) 与 [brief.md](solver-task/brief.md)。无答案[起始工程](solver-task/starter/index.html)、[运行环境](solver-task/RUN.md)、[可玩参考](teacher-evaluator/reference/index.html)皆可直接读。
2. 本轮在不修改源码、只隔离解包的Windows/Node和真实Chrome环境完成核心40/40以及单独Chrome21/21：交互含移动、采集、建造、拆除、过夜、重开及键鼠/触控仿真，HTTP/JS/console错误均0；详见[复跑证据](teacher-evaluator/evidence/R2_INDEPENDENT_REPLAY.json)。
3. [可执行独立测试](teacher-evaluator/grader/verify.cjs)和[Agent试玩rubric](teacher-evaluator/PLAYTEST.md)都完整保留。未解答starter 3/40退出1（预期负对照），独立模拟甲方14/14和边界3/3。
4. [映射](teacher-evaluator/ACCEPTANCE_MAP.md)逐条绑定官方五项与原始R1–R7及真实 P/E/U/T 步骤和预期。原 grader 为密度将部分分组编号细化；以 PLAYTEST 的真实测试名称关联实际条件。
5. [来源授权](teacher-evaluator/SOURCES.md)说明原创AI辅助代码、合成资源、Canvas图元、无第三方素材、系统字体不分发，有权部分可用于训练、评测、改写加工。

## 原始交付包（字节完全不变）

- [CloudIsland-Solver-Task.zip](CloudIsland-Solver-Task.zip)：16222 bytes，SHA-256 d368233cfe90a419c6fffedeaa2a24b56cb2973340ab61fd96e4feecd5c5baaf。只发给答题者。
- [CloudIsland-Evaluator-Reference.zip](CloudIsland-Evaluator-Reference.zip)：7978696 bytes，SHA-256 26aac1176b1811869d46ab79f80645228174b9ca59cd8835b2f1f2de27cce2c1。仅给授权评测方。
- 本轮对四个固定提交件重新匿名下载 HTTP 200 并核对SHA，全新解包三项结构检查通过。
- [复验命令](REPRODUCE.md)；[本轮浏览器胜局](teacher-evaluator/evidence/screens/P08-victory.png)、[败局](teacher-evaluator/evidence/screens/P10-rain-failure.png)、[starter 未实现界面](teacher-evaluator/evidence/screens/P17-starter.png)。

仅新增明文辅助和本次独立复跑证据。旧版摘要中“待实际提交”的历史文字不适用于此新候选，原固定版本历史仍保留；不修改原订单或既有提交时间。
