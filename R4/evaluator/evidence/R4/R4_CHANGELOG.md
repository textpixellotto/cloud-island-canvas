# Cloud Island R4: interactive finish / 原创成品精修候选

原R3 DocFix ZIP不变，原正式交付与R2历史不变。本次只改共享呈现层 index.html/style.css/ui.js；参考core.js、starter空桩、原题、原评分、原浏览器脚本及固定验收夹具均保持逐字节。原来的P/R规则编号不变。无外部网络、库、素材和付费依赖。

改动：方向光照、确定性草地纹理、柔和丘陵色层、原创野花/草丛/石块、远处小岛与岩壁深度、木色步道；角色放大24%、建筑17%、资源14%以提高清晰度。新增实时营地三结构客观进度、当前相邻/目标/库存提示、移动平滑插值、采集材料飘字、建拆粒子、雨夜及终局过渡、尊重 prefers-reduced-motion。独立装饰Canvas不拦截鼠标或触控，动作即时由原核心判断，取消或禁用动效不改变任何经营状态。原地图7×5逻辑、全部选择器和原按键保留；装饰悬崖不作为格点。无音频或第三方图形；系统字体仅引用不分发。所有截图均真实浏览器运行，动态证据记录两个实际不同相位与像素SHA，且附真实浏览器截图。R1/R2/R3证据仅历史。

当前最终 SHA256：
- reference/index.html: 7c4ef67e6ded9ccbc7d61767752dfabb325f03b0eff5436d58be28832affd130
- reference/style.css: b87e9a5e1952ba8af68a6e28dd2f40f0655df778dfb44ea079c77a16d9bd2b38
- reference/ui.js: 58f39b09a4e36762fe2edd0197fead49362559edb03b8dd01d275c9414c47a2c
- reference/core.js: 763dcca534a1c90f4afaa719619b48be32d7fab74f96b70861e64a4e20414614
- starter/core.js: e27625418def8cab7e596ec0511125cbfe5952ed2479ebad061441e7e71a60e2
- grader/verify.cjs: 708410b91726b9fa8af7b68e1a2463cd635554ff0d5ce9459a996072146cd4d7
- evidence/chrome-r4-cpu.cjs: a4c03d1a73df88e7ba03043821834aba1344f28182a463c92173d72cd09eba1f
- evidence/chrome-r4-dynamic.cjs: 717499210b0535abc420af1eb6d7658276dc5d4e876ae2f3d0662c0cae0e9c6f

## R4 当前成品精修与实际复验

**R4 是本次待审核候选，不表示已重交、买方已验收或平台已付款。** 业务核心、原始题面、7×5 规则、三日行动/资源/天气、原评分和原真实浏览器断言未改变；R4 仅加强原创地貌、角色与建筑可读性、指引、活动反馈、跨日动效与终局。原来 R1/R2/R3 的评测记录及美术图保留作历史依据，不当作当前 R4 画面的证据。

### 当前 R4 入口及结果
- [客户既有原始需求](../../evidence/R3/ORIGINAL_REQUIREMENTS.md) / brief.md，起始 starter/index.html（业务空桩），参考 reference/index.html。
- [原21项浏览器真实测试 JSON](../../evidence/R4/baseline/ui-result.json) 与 [摘要](../../evidence/R4/baseline/RUN_SUMMARY.txt)：原脚本副本仅追加 --disable-gpu，未修改任何断言；21/21、0 JS异常/console错误/HTTP请求。
- [新增真实动效测试 JSON](../../evidence/R4/motion/ui-result.json) 与 [摘要](../../evidence/R4/motion/RUN_SUMMARY.txt)：同21项加5项共26/26；实际CDP事件和两个不同动画Canvas相位/像素SHA，采集、建造、拆除、天气变换、降低动画偏好。实际运行不是生成静态样机。动画是视觉层，业务状态与主Canvas始终即时更新；快速后续选择可取消装饰动画。触控为390×844 CDP仿真，非实体手机。
- [原始核心40/40](../../evidence/R4/r4-core.json)，[未实现 starter 3/40预期负对照](../../evidence/R4/r4-starter.json)，[独立14/14](../../evidence/R4/r4-independent.log)，[精确边界3/3](../../evidence/R4/r4-fixtures.log)。
- [初态](../../evidence/R4/baseline/P01-start.png)、[第三天成品](../../evidence/R4/baseline/P07-dry-day3.png)、[胜利](../../evidence/R4/baseline/P08-victory.png)、[窄屏触控](../../evidence/R4/baseline/P15-touch-narrow.png)、[起始空壳](../../evidence/R4/baseline/P17-starter.png)。
- [移动帧1](../../evidence/R4/motion/R4-MOVE-frame1.png) / [移动帧2](../../evidence/R4/motion/R4-MOVE-frame2.png)、[采集反馈](../../evidence/R4/motion/R4-GATHER-frame1.png)、[建造反馈](../../evidence/R4/motion/R4-BUILD-frame1.png)、[拆除反馈](../../evidence/R4/motion/R4-DISMANTLE-frame1.png)、[跨日天气](../../evidence/R4/motion/R4-WEATHER-frame1.png)、[降低动画偏好实际截图](../../evidence/R4/motion/R4-Reduced-motion.png)。
- [当前R4变更和完整实际源SHA](../../evidence/R4/R4_CHANGELOG.md)、[当前逐文件清单](../../evidence/MANIFEST.json)、[答题包清单](../../evidence/SOLVER_MANIFEST.json)。

当前运行源以 SOURCES.md、evidence/R4/baseline/ui-result.json 和 evidence/R4/motion/ui-result.json 的 files 数组为准。旧 UI_SHA256_MANIFEST_R2 和 evidence/R3/ 仅供历史追溯。复跑请在干净包的测试副本执行（真实 Windows Chrome、Node24）：

```powershell
node evidence/chrome-r4-cpu.cjs evidence/r4-baseline-REPLAY
node evidence/chrome-r4-dynamic.cjs evidence/r4-motion-REPLAY
```

原 chrome-ui-test-r2.cjs 文件仍逐字节保留；CPU版只变更启动参数，动态版在相同测试后增加独立案例。硬件物理手机未测试，实际客户/官方签核另行确认。
