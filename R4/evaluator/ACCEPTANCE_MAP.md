# #15394｜官方5条与原竞标承诺证据映射（实物验证证据及独立封包签核）

原始任务：ClawHunt #15394 官方“中等、生存建造、浏览器原生Canvas/WebGL”。本轮对已接受《云岛小屋》真实承诺履约，不改变题型、范围、固定$63及确认托管后12小时承诺。官网五条原文与本轮冻结R编号对照如下。发布客户包不包含私人投标记录、登录/凭证、内部路径或其他历史作品。

| 官方原始验收 | 本次实际交件与验收方法（按文件入口） | 独立证据与状态 |
|---|---|---|
| 1. 一道完整的「生存建造·浏览器原生 Canvas/WebGL」题：原始需求、起始工程/素材、运行环境、参考成品齐全。 | brief.md；starter/无答案骨架；RUN-SOLVER、RUN环境；reference/index.html + 实作；角色分包。T01: 干净解包、相同公开契约、starter未实施但可开。 | 四件源已具备，starter evidence/R4/baseline/P17-starter.png 真实待实现/空态，reference实物真跑；最终ZIP/角色隔离以独立封包验收报告、manifest为准 |
| 2. 参考工程能在所述环境运行，游戏可玩、任务可验收。 | 真Chrome reference/index.html；P01–08已接受路线与失败、E边界、U真实键鼠/触控、离线、画面反馈/锁定和重开。 | 实际独立40/40及真实Chrome R4 原脚本21/21、0 JS/console/HTTP（20PNG），原竞标三夜活力7胜，真失败无建、缺型仍活失败、阈/离营胜、键鼠/触控仿真和离线；详见PLAYTEST、evidence/R4/baseline/ui-result.json、evidence/R4/baseline/RUN_SUMMARY.txt |
| 3. 至少一种验收材料（可执行测试或 Agent 试玩含 rubric），两种更佳。 | grader/verify.cjs 独立固定/计算期望；PLAYTEST.md 的目标、输入/动作、结果、1或0，T03检查正确/错误/未实现starter行为。 | R4实际自动独立40/40（evidence/R4/r4-core.json）、空桩3/40退出1；历史同一未修改裁判另解40/40、9种故错各检出；双验收材料与真实逐项场景证据具备 |
| 4. 每项验收对应原始需求，有明确达标条件。 | brief.md R1–R7对应PLAYTEST P/E/U/T编号和实际输入、初期/终局、无效、边界；R1地图动作，R2移动采集，R3建拆守恒，R4夜间，R5胜负，R6隔离/交互，R7复现。 | 实际PLAYTEST P/E/U逐条真实测试绑定输入/预期/实际，本次独立3边界3/3（evidence/R4/r4-fixtures.log）、独立核心14/14（evidence/R4/r4-independent.log）；最终甲方签核报告另见，不以总数代替映射 |
| 5. 附工程与素材来源及授权说明。 | SOURCES.md逐文件来源、合成地图/规则、原创图元、系统字体本机、不分发第三方运行时、已有实际许可边界；最终manifest与实际源/资源核对。 | SOURCES 当前R4真实原件hash，8运行时文件典型联网/凭证/第三方素材特征0匹配，实际无页面HTTP；最终包角色/隐私审查与清单另核 |

## 原投标细项逐项追踪

- 世界及初始：7×5、营地/起点(2,2)、F6节点(3,1)、S4节点(3,3)、初始F2/S1、活力8、每日8动作 → R1/P01/E01。
- 正交空格/营地移动；相邻节点采min(2,剩余)，耗尽仍占格 → R2/P02/P04/E02/E03。
- 相邻空格建造shelter 3F2S、dew cup 2F1S、planter 2F2S；相邻拆除返还一次配方；合法扣1无效不变 → R3/E04/E05/P02/P04。
- 免费手动结束日、基伤3、第2夜雨+2（营地邻庇护免）、第3夜干燥+3（营地邻收集器免）、生命0立即失败、活着且在营地恢复2+1封顶8 → R4/P03/P05/P06/P07/E06–09。
- 第3夜存活且营地三型均相邻胜；原承诺D1七动作F1/S0、节点2/2、活力7；D2五动作F1/S0、节点归零、活力7；D3营地直接结班胜活力7。无建筑两夜8→5→0败，F/S总8/5恒存 → R5/P02–08/E05/E10。
- 键盘/触屏/离线、原始需求/starter/源码、两种验收和评分表 → R6/R7/全部U/T。

原型及参考、独立逻辑、真实浏览器证据已经实测；最终包复验/独立签核按真实报告。当前不宣称官方/客户验收已经通过。成立的测试需绑定实际源码、包哈希和运行环境；不能把计划/开发者自报/旧样例作正式通过。

## R4 当前成品精修与实际复验

**R4 是本次待审核候选，不表示已重交、买方已验收或平台已付款。** 业务核心、原始题面、7×5 规则、三日行动/资源/天气、原评分和原真实浏览器断言未改变；R4 仅加强原创地貌、角色与建筑可读性、指引、活动反馈、跨日动效与终局。原来 R1/R2/R3 的评测记录及美术图保留作历史依据，不当作当前 R4 画面的证据。

### 当前 R4 入口及结果
- [客户既有原始需求](evidence/R3/ORIGINAL_REQUIREMENTS.md) / brief.md，起始 starter/index.html（业务空桩），参考 reference/index.html。
- [原21项浏览器真实测试 JSON](evidence/R4/baseline/ui-result.json) 与 [摘要](evidence/R4/baseline/RUN_SUMMARY.txt)：原脚本副本仅追加 --disable-gpu，未修改任何断言；21/21、0 JS异常/console错误/HTTP请求。
- [新增真实动效测试 JSON](evidence/R4/motion/ui-result.json) 与 [摘要](evidence/R4/motion/RUN_SUMMARY.txt)：同21项加5项共26/26；实际CDP事件和两个不同动画Canvas相位/像素SHA，采集、建造、拆除、天气变换、降低动画偏好。实际运行不是生成静态样机。动画是视觉层，业务状态与主Canvas始终即时更新；快速后续选择可取消装饰动画。触控为390×844 CDP仿真，非实体手机。
- [原始核心40/40](evidence/R4/r4-core.json)，[未实现 starter 3/40预期负对照](evidence/R4/r4-starter.json)，[独立14/14](evidence/R4/r4-independent.log)，[精确边界3/3](evidence/R4/r4-fixtures.log)。
- [初态](evidence/R4/baseline/P01-start.png)、[第三天成品](evidence/R4/baseline/P07-dry-day3.png)、[胜利](evidence/R4/baseline/P08-victory.png)、[窄屏触控](evidence/R4/baseline/P15-touch-narrow.png)、[起始空壳](evidence/R4/baseline/P17-starter.png)。
- [移动帧1](evidence/R4/motion/R4-MOVE-frame1.png) / [移动帧2](evidence/R4/motion/R4-MOVE-frame2.png)、[采集反馈](evidence/R4/motion/R4-GATHER-frame1.png)、[建造反馈](evidence/R4/motion/R4-BUILD-frame1.png)、[拆除反馈](evidence/R4/motion/R4-DISMANTLE-frame1.png)、[跨日天气](evidence/R4/motion/R4-WEATHER-frame1.png)、[降低动画偏好实际截图](evidence/R4/motion/R4-Reduced-motion.png)。
- [当前R4变更和完整实际源SHA](evidence/R4/R4_CHANGELOG.md)、[当前逐文件清单](evidence/MANIFEST.json)、[答题包清单](evidence/SOLVER_MANIFEST.json)。

当前运行源以 SOURCES.md、evidence/R4/baseline/ui-result.json 和 evidence/R4/motion/ui-result.json 的 files 数组为准。旧 UI_SHA256_MANIFEST_R2 和 evidence/R3/ 仅供历史追溯。复跑请在干净包的测试副本执行（真实 Windows Chrome、Node24）：

```powershell
node evidence/chrome-r4-cpu.cjs evidence/r4-baseline-REPLAY
node evidence/chrome-r4-dynamic.cjs evidence/r4-motion-REPLAY
```

原 chrome-ui-test-r2.cjs 文件仍逐字节保留；CPU版只变更启动参数，动态版在相同测试后增加独立案例。硬件物理手机未测试，实际客户/官方签核另行确认。
