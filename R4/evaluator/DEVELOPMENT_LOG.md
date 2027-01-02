# 设计记录与 AI 辅助开发轨迹（如实记录）

- 本任务真实官方记录及原已接受竞标于本机冻结#15394。官方题型是中等生存建造原生Canvas/WebGL，且已真实选中确认托管。真实承诺《云岛小屋》：7×5、固定营地/资源节点、三日、每日8动作、三建筑与天气/恢复、资源守恒及指定胜负示例。未更改原承诺。
- 模拟甲方独立冻结规格：0基坐标；行动耗尽不自动过日；夜先伤后判死、存活玩家在营地才恢复；营地邻结构防护；第三夜只需存活和三型邻营地即胜；同型恢复至多一次；终局保留动作余额；已接受路线及独立边界明确。该冻结是团队可复验验收规格，不冒充实际客户新指令。
- AI辅助团队分工：规则实现、独立Canvas/交互、独立裁判和无答案起始、原始需求/来源/测试文档、独立模拟甲方与专职质量审核。独立期望与参考实现分离；评测者答案与答题包分隔。仅在真实测试失败或修订发生后追加实际记录。
- 实际结果和变化随下列真实记录更新；最终封包与客户实际验收另外核实。内部试玩反馈仅来自实际真实浏览器测试和独立审核，不捏造买家评价、开发工时或不存在的版本更新。


## 本轮实际实现及独立检验（已发生，不是买方反馈）

- 规则核心完成独立静态JS/双环境模块，开发者本机 Node v24.24.0 运行 node evidence/CORE_DEV_15394.cjs，16/16开发组通过，精确原竞标D1/D2/D3与两夜失败；该结果是开发自测，不能替代独立QA。核心源763dcca5…4614。
- 实际实现原生Canvas2D及共享交互壳，starter/core.js仅公开常量与空业务接口，参考核心独立。UI显示真实格、资源、建筑、天气及夜账。根据实际浏览器反馈补充/复核按键和触控路径。
- 独立裁判用已冻结期望检验 reference：Windows Node24，node grader/verify.cjs reference，40/40、exit0；R1…R7各6/6、5/5、6/6、4/4、12/12、5/5、2/2（裁判分组细化与题面R含义由ACCEPTANCE_MAP/PLAYTEST明确映射），600混合动作资源守恒。独立另写不同核心用同一裁判40/40 exit0；未完成真实starter行为3/40、exit1；9种故意错误每种业务目标项被拒绝、exit1，runner总结9/9检测。模块VM browser-global测试不是真Chrome。另写核心只为独立判别，不分发。
- 模拟甲方从真实核心再次独立跑14/14，含已接受精确行动/三夜、无建筑败、远处天气、重复结构不叠加、封顶、终局远离营地仍可胜；真实客户证据副本 evidence/INDEPENDENT_BUYER_CORE.log；复验 node evidence/independent-core-acceptance.cjs reference。
- 文档验收者额外独立编写 node evidence/PLAYTEST_EXACT_FIXTURES.cjs，E07远处收集器D3不保护、E08雨夜伤先到0不能靠邻恢复复活、E10缺种植器活力5仍失败，3/3、exit0。见相应原始日志。这些是实际可达轨迹，非用假状态伪冒UI。
- 真实浏览器第一次回放P01初态过，P02经营状态（玩家/库存/额度/建筑/账本）确切不变，但过严的局部RGB逐字节相等断言失败，观察到最大约5的微差，未声称确认浏览器内部原因。保留原 chrome-ui-run-pixel-failure.log；将测量改为稳定格内RGB差≤8，真实有效移动像素差>20；仍要求经营值/账本完全等值。规则和业务UI原件未因该测量修正改变。不将该修正称为业务程序错误已修。
- 真实Chrome第一次完整回放17/17、0JS/console/HTTP；在模拟甲方独立需求检查发现还需补“活但缺结构失败”等关键实际交互后，追加四条P18–P21，完整R2真实回放21/21、0JS/console/页面HTTP、20张PNG与JSON。P18只有收集器，三夜7/4/3活着却失败；P19营地三结构齐但末夜人在营外，活力4胜；P20西界外拒绝不扣；P21旱耗到0无种植器救活。原17/17及首轮像素测量失败均保留，不覆盖；真触控为Chrome CDP设备仿真而非实体手机。实际回放命令 node evidence/chrome-ui-test-r2.cjs evidence/chrome-r2-run-REPLAY（新目录），不是平台/买家反馈。
- 完整客户包与答题包分别独立核验后交付，证据只在正式授权订单渠道提供，不混入用户账户、旧项目、私有另一实现源码。实际客户接受、平台通过及付款尚需真实官方结果。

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
