# 工程、素材来源与授权说明

范围：本任务#15394《云岛小屋》正式客户新创材料。题面基于平台客户代发的生存建造原始要求及已接受竞标约定，受测者需独立实现；不冒称拥有原平台说明、网站、商标或任何第三方权利。

| 材料/拟交文件 | 来源与生成方式 | 分发及授权边界 |
|---|---|---|
| brief.md、RUN.md、RUN-SOLVER.md、PLAYTEST.md、README.md | 团队AI辅助依据真实#15394任务及原竞标承诺编制的原创需求、操作和验证说明；验收标准源于真实客户任务与冻结规则 | brief及答题RUN可分发答题者；完整验收路线/固定预期仅买方授权评测者；不授予原平台作品权利 |
| starter/index.html、style.css、ui.js、core.js | 本轮AI辅助原创静态Canvas/控件、公开接口空桩（不含答案） | 答题者起始工程，不能包含完整参考规则、裁判或固定答案 |
| reference/index.html、style.css、ui.js、core.js | 本轮团队原创原生Canvas2D、几何程序图元、渐变与缓存草地纹理、视觉动效层和独立规则核心 | 买方/评测者完整参考工程，不向答题者泄露答案 |
| grader/verify.cjs、独立测试脚本、固定期待及测试结果 | 独立AI辅助开发者/审核者按原始需求与接受竞标自写验证和反例；不使用reference计算预期 | 评测者包，包含独立行为验收及真实日志，测试记录须绑定实际源码；不公开私密独立答案/不必要信息 |
| 游戏规则/地图/资源 | 原创虚构合成数据：7×5、固定营地/节点、F/S库存、活力、配方、行动与天气，不采真实客户/个人/生产数据 | 可依题面与实现授权使用；不存在真实交易、地理位置或第三方图像 |
| 图形、图标、字体 | 本轮实际程序绘制的Canvas原创图形、确定性地貌纹理与动作视觉层，系统字体由浏览器本机选择 | 不随包分发第三方字体、库、引擎或浏览器/操作系统；不得使用无许可下载素材 |
| 开发修改/实测反馈、日志及截图 | 本轮真实内部协作、真实独立测试记录；没有真实买家试玩反馈可不虚构 | 最终客户包只保留真实且必要、已去个人路径/凭证记录；旧作品/私有历史不纳包 |

**授权**：对本任务实际有权对外交付的新创程序、文字、合成数据与程序图元，在真实权利人授权和适用法律/平台约定允许范围内，授权买方复制、运行、保存、修改及改写加工，并用于AI模型训练和评测及约定商业用途，无需另付新创材料许可费。该授权不涵盖第三方网站、商标、系统字体、浏览器、操作系统及Node本身；若确有开源/购买材料必须附真实来源和许可证。本轮8个运行时源核查未见第三方外部素材、无付费资源；最终包以实物与清单核查为准。不能保证AI辅助材料在每一法域都有独占版权或作未知第三方权利保证。

最终原件列表、逐文件SHA及实际素材/外部依赖核查见下。不得对外移交真实生产数据、有效凭证、个人隐私或无权第三方内容。正式买家交件前只保留客户需求的必要资料。


## R4 当前实物来源核对（最终实测源）

经实际阅读逻辑、静态页面和Canvas/CSS实现，地图、营地、资源、建筑、玩家图元、状态组件由本轮程序绘制，系统字体本机由浏览器选用。没有采用下载图片、音频、字体文件或第三方引擎。起始与参考共享本轮原创表达层，不复用历史项目答案；起始核心仅公开SPEC和空initial/step，不含完整规则/通关路线。独立裁判、故障注入与另一独立实现只供评测，另一实现源码和私有输入不纳客户正式包。

| 原件 | SHA256 |
|---|---|
| reference/core.js | 763dcca534a1c90f4afaa719619b48be32d7fab74f96b70861e64a4e20414614 |
| starter/core.js | e27625418def8cab7e596ec0511125cbfe5952ed2479ebad061441e7e71a60e2 |
| reference/index.html、starter/index.html | 7c4ef67e6ded9ccbc7d61767752dfabb325f03b0eff5436d58be28832affd130 |
| reference/style.css、starter/style.css | b87e9a5e1952ba8af68a6e28dd2f40f0655df778dfb44ea079c77a16d9bd2b38 |
| reference/ui.js、starter/ui.js | 58f39b09a4e36762fe2edd0197fead49362559edb03b8dd01d275c9414c47a2c |
| grader/verify.cjs | 708410b91726b9fa8af7b68e1a2463cd635554ff0d5ce9459a996072146cd4d7 |

实际扫描 reference/starter 共8份原件，HTTP(S)外链、fetch/XHR/WebSocket/sendBeacon、CSS url()/@font-face、img/iframe/audio/video、常见凭证格式和私钥头全部0匹配。该范围仅限实际代码中的特征，不替代全面权属或隐私核验；R4 实测原Chrome脚本21/21、0页面HTTP/JS/console，真实当前截图和源码摘要见下述索引；原R1/R2的17/17及21/21仅属历史资料。所有测试工具使用本机Node标准库，包校验工具用Python标准库；两者并非游戏运行依赖，不随包分发。测试截图/JSON/日志是真实执行输出，不是外部素材；原始记录若含本机路径，仅在客户复制件中去路径、保留数值及出处并记录前后摘要。禁止附带账户原始记录、旧作品、个人数据或凭证。

本轮客户包正式交付物的最终清单及逐字节摘要由独立打包复验生成，与实际运行版本匹配。若校验发现内容变化，须重新核验，不能沿用本页摘要。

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
