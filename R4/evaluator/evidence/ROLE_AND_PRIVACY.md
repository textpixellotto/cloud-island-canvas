# 分包完整性、证据与脱敏说明

本项目为《云岛小屋》原生 Canvas2D 生存建造开发训练题。正式两份 ZIP 角色不同：

- **CloudIsland-Solver-Task.zip**：仅 brief.md、答题版 RUN.md、starter/ 四文件。公开题面、房间数据、接口、共享展示层及业务空桩均可提供答题者；没有参考实现、固定获胜序列、独立裁判私有预期或验收截图。答题者复制 starter 为 work，自主实现。
- **CloudIsland-Evaluator-Reference.zip**：供授权客户/评测方保存，包含题面、starter、可运行 reference、独立 grader、运行说明、PLAYTEST、来源与验收映射、开发记录及实际证据。不要将这个评测者包或其 grader/答案传给答题者。

两者可从全新目录解压，评测者在评测包根目录运行：
```
python -B evidence/verify_delivery.py .
node grader/verify.cjs reference
node grader/verify.cjs starter
```
参考应全部正确，未解答 starter 应按行为失败（这是预期负对照）。答题者成果放入 work 后运行同一 `node grader/verify.cjs work`，不能按代码哈希判断正确性。

评测包含实际两个角色的 SHA-256、原始大小及精确成员清单。答题包不含该清单以保持最小角色；从评测包根且两包相邻解压的示例（答题目录名 solver）：
```
python -B evidence/verify_delivery.py ../solver --kind solver --manifest evidence/SOLVER_MANIFEST.json
python -B evidence/verify_delivery.py . --solver ../solver
```
可额外加 `--zip` 指向对应原 ZIP 核验成员安全与内容。校验工具仅结构/文件SHA，不证明所有版权或自动认证平台验收。两包角色还由真实Node空桩及浏览器独立复验。

实际日志/JSON 如包含制作环境的绝对用户目录，将在交件副本中仅脱敏路径（保留真实操作、版本、数值、状态、退出码、截图与源文件哈希；原始证据本地独立保留）。`evidence/REDACTION_LOG.json` 记录实际改动的相对证据文件名与原始/脱敏字节摘要，原始参考/答题源文件不作脱敏或功能改写。评测者可在自己的环境从新解包复跑。历史失败记录明示失败、其后实际通过，不拿未测项目冒称通过。浏览器CDP的触屏/离线模拟、窄桌面视口与实体移动设备、物理断网不同。

开发者自测、独立裁判、独立模拟客户测试、真实浏览器验收与实际平台/真实买方验收不可混同。其他独立正确实现及故意错误版本曾实际测试，附必要原日志/结果，不发送多余替代答案和测试临时改错源码。项目仅交有权材料，不披露用户私人数据、凭据、旧作品或平台内部记录。