# 云岛小屋｜生存建造开发训练题

一题完整原生Canvas2D游戏开发任务，固定虚构地图和资源，三日内生存并建造营地。客户需求的玩法、边界、资源与原已接受竞标遵循 brief.md；原已确认托管后12小时一题承诺不改变。用户从原始需求和基础起始工程独立开发；买方另有参考与客观验收。

## 角色包

- **答题包**：brief.md、答题版RUN.md、starter/（可启动无答案壳、公开常量及接口桩）。只把此包交给受测Agent。
- **买方/评测包**：完整题面、运行说明、参考游戏reference/、独立自动裁判grader/、PLAYTEST.md、SOURCES.md、ACCEPTANCE_MAP.md、真实开发记录、证据清单和复验材料。包含通关轨迹与固定期待，勿转给答题Agent。

参考运行：Chrome打开 reference/index.html；本地 Canvas 原生静态网页，不需联网、npm或账号。评测者按RUN.md从干净解包目录执行独立测试及真实浏览器与试玩检查。源码、路径、运行版本、结果、素材来源须对应最终封包。

这是受托客户完整开发题的交件材料。R4实际参考独立40/40、原真Chrome脚本21/21与补充边界均已复验；历史同一裁判另一正确实现40/40、错误版9/9检出；最终双角色包与清单以独立封包复验为准。通过内部验收不等于实际买方接受、官方质量判定或结算；实际验收与最终交付状态以平台和真实客户为准。未签核项不能称通过。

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
