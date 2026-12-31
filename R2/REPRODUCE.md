# #15394 原始版本复验指引（R2补充）

以下复验保持原始两 ZIP 不变。本候选为**私有待审**补充材料；不能将其解释成已通过正式买方或平台验收。

## A. 浏览正文（无须下载ZIP）
- 原始任务与开发题面：[官方原始需求](solver-task/ORIGINAL_REQUIREMENTS.md)、[完整题面](solver-task/brief.md)
- 环境与起始工程：[答题运行](solver-task/RUN.md)、[起始入口](solver-task/starter/index.html)
- 参考工程：[完整可玩入口](teacher-evaluator/reference/index.html)、[核心实作](teacher-evaluator/reference/core.js)
- 本地测试与试玩评分：[可执行裁判](teacher-evaluator/grader/verify.cjs)、[独立验收映射](teacher-evaluator/ACCEPTANCE_MAP.md)、[逐条试玩rubric](teacher-evaluator/PLAYTEST.md)
- 来源授权：[工程与素材许可](teacher-evaluator/SOURCES.md)
- 复验结果：[本次独立实测记录](teacher-evaluator/evidence/R2_INDEPENDENT_REPLAY.json)

## B. 原始 ZIP 真复验（Windows PowerShell）

已实测 Windows 11 / Chrome 159.0.8154.113 / Node v24.24.0；Python 3 标准库仅用于完整性核验。游戏正常运行不需要 Node 或 Python；Chrome 只用于已测环境。触控为桌面 Chrome CDP 仿真，不声称是实体手机，离线为浏览器目标离线，不声称物理断网。

第一步，在全新目录解出原始 ZIP（不修改 ZIP 或解压后的原件）。用可用 Python 解释器替换系统无效别名：

    Get-FileHash -Algorithm SHA256 CloudIsland-Solver-Task.zip
    Get-FileHash -Algorithm SHA256 CloudIsland-Evaluator-Reference.zip
    Expand-Archive -LiteralPath CloudIsland-Solver-Task.zip -DestinationPath solver
    Expand-Archive -LiteralPath CloudIsland-Evaluator-Reference.zip -DestinationPath evaluator
    Set-Location evaluator
    python -B evidence/verify_delivery.py .
    python -B evidence/verify_delivery.py ../solver --kind solver --manifest evidence/SOLVER_MANIFEST.json
    python -B evidence/verify_delivery.py . --solver ../solver

三个结果都必须为 STRUCTURE_PASS。普通游戏可用 Chrome 本地打开 reference/index.html；未解答 starter/index.html 启动外壳且业务尚不可用。

第二步，另建测试副本运行，不将生成物写入原件目录：

    Set-Location ..
    Copy-Item -LiteralPath evaluator -Destination evaluator-test -Recurse
    Set-Location evaluator-test
    node grader/verify.cjs reference
    node grader/verify.cjs starter
    node evidence/independent-core-acceptance.cjs reference
    node evidence/PLAYTEST_EXACT_FIXTURES.cjs
    node evidence/chrome-ui-test-r2.cjs evidence/chrome-r2-run-REPLAY

参考40/40退出0；starter 3/40非0（负对照预期未实施，不能冒充已完成答案）；独立核心14/14、边界3/3均退出0；Chrome21/21、0 HTTP/JS/console。第三夜胜局活力7，每天7/7/7；无建设第二夜活力5→0败；非营地玩家在第三夜三建筑齐全仍胜。这些须真实运行才算证据。若 Chrome 安装位置不同，在测试副本调整测试脚本本机路径；若未实测其他系统或硬件，写明未验证。

## C. 本轮记录与范围

[精简证据](teacher-evaluator/evidence/R2_INDEPENDENT_REPLAY.json)的测试输出和核心 hash 来自固定原件的本次独立复跑；浏览器截图仅为隔离本地页面，不包含浏览器用户账户或桌面个人信息。完整既有开发与验收记录仍留在原评测 ZIP。普通明文镜像仅便于阅读，不冒称等于89文件原评测包或其角色清单。原始ZIP为唯一完整复验件。
