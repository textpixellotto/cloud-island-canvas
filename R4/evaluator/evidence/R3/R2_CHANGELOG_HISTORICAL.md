# R2 补充记录（不覆盖历史）

原固定版本：https://github.com/textpixellotto/cloud-island-canvas/tree/4a31a7af0cd3303d25c69c71c7acdc7c6536f28e
原正式版本提交：2026-12-28 09:40:59 UTC（北京时间17:40），版本1，等待买方验收。此补充仅为私有待审候选，没有修改公开仓库、订单、买方消息或平台验收状态。未取得正式客户验收确认。

## 原版文件（已匿名HTTP 200重新下载并逐字节核验）

- CloudIsland-Solver-Task.zip：16222 bytes，SHA-256 d368233cfe90a419c6fffedeaa2a24b56cb2973340ab61fd96e4feecd5c5baaf
- CloudIsland-Evaluator-Reference.zip：7978696 bytes，SHA-256 26aac1176b1811869d46ab79f80645228174b9ca59cd8835b2f1f2de27cce2c1
- README.md：2022 bytes，SHA-256 ae33c98a86c85c51669e307492460979a707cb303e8217bc9acfc3fe4a86ae1f
- DELIVERY_SUMMARY_FOR_BUYER.md：3453 bytes，SHA-256 a6fc45307ae418fd7bcd56e4f2c34c92c570f75523df5f899dfc055d6a9bea58

## 新增／整理项

- 新 README 和交付摘要公开列出五项直接可浏览入口；原版 README/摘要保留于固定提交，不改动历史。去除候选文案中陈旧的待提交、未外传措辞，明确原版已正式提交、当前R2尚未提交。
- solver-task 逐字节复制原始答题ZIP的6个文件，仅新增说明入口及公开官方原始题面。无参考答案、实际通关策略、评分夹具、测试输出或 evaluator 内容。
- teacher-evaluator 逐字节复制原评测ZIP的题面、验收映射、评分与试玩、来源、运行、开发记录、starter、reference、grader 以及三份关键复验脚本；复制官方题面，并增阅读入口。
- 新 REPRODUCE.md 说明原始ZIP唯一完整复验入口、严格清单优先、另建测试副本；说明参考40/40，starter 3/40负对照、真实Chrome21/21的含义和限制。
- 新 R2_INDEPENDENT_REPLAY.json 收录本轮从原固定提交的字节单独复跑得到的清单校验、测试命令、退出码、实际测试记录、Chrome状态和源SHA；五张浏览器游戏截图来自本次真实隔离复跑，标注触控为仿真。
- 新 R2_MANIFEST_SHA256.json 记载候选每个文件的大小SHA，清单自身不纳入自指校验。

## 不变项

两件原始ZIP**完全不改**；所有镜像 runtime/测试脚本 SHA 与原包对应文件一致；没有重新生成规则或改游戏代码。历史原始投标、回执、官方原始账号记录留在原地址，不纳入本候选。新补充只为提高审查可见性，不宣称一定提升买方接受或证明平台已执行代码。
