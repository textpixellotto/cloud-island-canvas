# #15394《云岛小屋》交付版本与复验摘要（待实际平台提交）

本次交付为原生浏览器 Canvas2D 生存建造中等难度开发训练题，包含公开题面、无答案starter、可复现环境、完整可玩reference、独立执行裁判、Agent试玩rubric、来源授权说明、验收映射及真实开发/测试证据。两个角色请分开使用：

- CloudIsland-Solver-Task.zip：仅答题者使用；6文件（brief.md、答题版RUN.md、starter四文件）；16,222字节，SHA256 d368233cfe90a419c6fffedeaa2a24b56cb2973340ab61fd96e4feecd5c5baaf。
- CloudIsland-Evaluator-Reference.zip：仅授权评测方使用，含参考实现与固定验收夹具；89文件（88项清单及清单自身）；7,978,696字节，SHA256 26aac1176b1811869d46ab79f80645228174b9ca59cd8835b2f1f2de27cce2c1。不要把评测包发给答题者。

实际 Windows Node v24.24.0、已安装 Chrome/159.0.8154.113 环境，最终ZIP全新解压并真实复跑：
- 独立 grader：`node grader/verify.cjs reference`，40/40，退出0；按 R1 6/6、R2 5/5、R3 6/6、R4 4/4、R5 12/12、R6 5/5、R7 2/2（R7模块测试，真实UI另列）。未解答starter通过同一裁判3/40、退出1，是预期行为失败；不是文件缺失或语法错误。另一独立正确实现实跑40/40，9个故意错误实现均针对目标规则失败。
- 原承诺D1七动作、D2五动作、D3留营地免费夜结实际成功；三夜活力7/7/7，材料总8F/5S守恒，无建筑8→5→0失败。另实际检查不同路径、重复拆除、耗尽节点阻挡、额度用尽不自动夜结、雨旱先扣死不救、恢复不重复叠加、营外胜、存活缺建筑仍失败及状态隔离。独立模拟甲方另外14/14；精确边界补例3/3。
- 真Chrome：`node evidence/chrome-ui-test-r2.cjs evidence/chrome-r2-run-REPLAY`（评测包根，新证据目录），最终干净复验21/21，20张实际截图，0页面HTTP/JS异常/控制台错误；真实键鼠、CDP触控模拟、Canvas可视状态、目标级离线模拟和重载、完整胜败交互、starter空桩入口均验证。未冒称实体触屏设备或系统物理断网。
- 文件角色及SHA清单实际一致，无答案/参考隔离；最终测试后原件哈希均不变。请先从未写入测试输出的原始干净解包目录运行 `python -B evidence/verify_delivery.py .`、`python -B evidence/verify_delivery.py ../solver --kind solver --manifest evidence/SOLVER_MANIFEST.json` 及 `python -B evidence/verify_delivery.py . --solver ../solver`。然后用 RUN.md 的 Copy-Item 命令另建可写 evaluator-test，所有带 --json、Chrome及负例生成文件均在测试副本进行，不改变原始清单。本次用最终ZIP实际执行全部三项核验、PowerShell复制及带JSON 40/40；原始目录再验退出0，生成额外文件的测试副本直接用原清单核验按预期退出1。

证据中的5份文本/JSON仅脱敏本机目录，原/新摘要映射见REDACTION_LOG，实际数值、测试动作和原始源码不改。来源为AI辅助原创代码、程序生成Canvas图元、固定合成资源数据，不含用户真实生产数据、未授权第三方素材或有效凭证；系统字体和第三方运行环境不随包分发。有权许可材料可供合同允许的训练、评测、改写加工。此为实测交付准备结果，正式平台提交/真实客户验收/结算须另行核实，目前尚未执行外部上传。