# Evaluator-only readable mirror

本目录面向买方及授权评测者，保留原始文档、相同无答案起始文件、完整可玩参考源码、独立测试脚本及本次复验摘要。与 solver-task/ 的角色分离明确；本目录含通关轨迹和固定评分条件，不是答题输入。公开仓库角色标签不是访问控制，组织真实评测时请独立发放答题 ZIP。

- 阅读 ORIGINAL_REQUIREMENTS.md、brief.md、ACCEPTANCE_MAP.md 和 PLAYTEST.md 了解逐项验收。
- 打开 reference/index.html 即可本地试玩；starter/index.html 仅启动未实现的骨架。
- 执行 grader/verify.cjs（Node 24）可检验核心；详细完整复验请按仓库根 REPRODUCE.md 解出原始评测 ZIP 后运行。RUN.md 所引用的原始清单、全部日志及快照在未修改的评测 ZIP 中，并非轻量明文镜像全部重复的文件。
- evidence/R2_INDEPENDENT_REPLAY.json 与证据截图是本次从固定原包单独复跑的结果，不能代表平台或买方正式验收。
