# 云岛小屋｜Cloud Island

原生 Canvas2D 浏览器游戏开发训练题（生存建造，中等难度）。交付一题完整可运行、可复验的静态项目；无需账号、服务器、网络或 npm。

## 交付文件

- [答题包 CloudIsland-Solver-Task.zip](CloudIsland-Solver-Task.zip)：6个文件，含原始需求、运行说明、无答案起始工程。SHA-256 `d368233cfe90a419c6fffedeaa2a24b56cb2973340ab61fd96e4feecd5c5baaf`
- [参考与评测包 CloudIsland-Evaluator-Reference.zip](CloudIsland-Evaluator-Reference.zip)：89个文件，含完整参考源码、独立自动裁判、试玩评分表、验收映射、来源授权、测试证据与清单。SHA-256 `26aac1176b1811869d46ab79f80645228174b9ca59cd8835b2f1f2de27cce2c1`
- [完整交付与复验摘要](DELIVERY_SUMMARY_FOR_BUYER.md)

本仓库依交付平台的公开仓库要求提供可下载文件。组织评测时仅将答题包交给受测者；参考与评测包包含答案及固定验证条件，不作为答题输入。

## 快速使用

1. 分别下载、核验并解压两个 ZIP；建议目录名为 `solver` 和 `evaluator`。
2. 打开 `evaluator/reference/index.html` 即可在浏览器本地试玩；`solver/starter/index.html` 为待实现骨架。
3. 按评测包中的 `RUN.md` 先验证未修改的原件清单，再创建独立测试副本执行 `node grader/verify.cjs reference`、试玩及真实浏览器检查。游戏不依赖 Node；裁判使用 Node 24，文件清单验证使用 Python 3 标准库。
4. 实际 Windows / Chrome 环境参考行为 40/40，独立模拟买方 14/14，额外边界 3/3，浏览器 21/21；未实现 starter 3/40 是预期的负对照。9种人为错误实现被拒绝。完整可复现证据、验收条件及命令在评测包内。
5. 素材及代码为本任务原创 AI 辅助材料，来源和可供训练、评测、改写加工的授权范围详见评测包 `SOURCES.md`。无真实生产数据、凭据或外部素材下载。正式买方验收以订单平台为准。

