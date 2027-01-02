# 云岛小屋｜买方 / 授权评测者运行与复验

正式包分角色：答题者只取得 brief.md、答题版RUN及无答案starter。完整评测资料另含reference、独立grader、试玩rubric、来源、真实验证证据；不要向答题者分发完整包。

## 环境与依赖

静态 UTF-8 HTML/CSS/JavaScript 普通脚本，浏览器原生Canvas2D，本地file://。本轮实际Windows11、Chrome159.0.8154.113、Node v24.24.0；Node24仅用于独立自动验收，不是游戏依赖。无需联网、npm、服务器、买方帐号/数据、API密钥、第三方素材或付费依赖。真实Chrome自动QA使用已安装Chrome及隔离临时profile，需许可启动本地进程、使用本机回环CDP、写入测试输出；游戏本身无需这些自动测试条件。已实测完整独立核心及真实Chrome；其他操作系统或浏览器未测。若Chrome安装位置不同，可在新的测试副本依法调整其本机路径并重新核验；纸面/手工核对不能替代未运行的自动测试。

1. 先在两个干净目录分别解包原始评测ZIP与答题ZIP。保留reference/、grader/、证据的相对路径，不打开运行、不添加work、日志、截图或其他文件。若两包放在同一父目录，建议命名evaluator和solver。
2. 先按下方“第一步：严格原件核验”验证原始解包目录，再按“第二步：另建测试副本”操作。下列游玩、开发、测试均在独立工作/测试副本进行。
3. Chrome打开 `reference/index.html`，选择移动/采集/建造/拆除等操作与目标格；可使用键盘Tab、Enter/空格、方向键/WASD和鼠标/触控。手动“结束日”不扣动作；终局仍可重开。
4. 打开 `starter/index.html`，应启动骨架和待实现提示、不含业务答案。仅将答题包给受测者，按答题RUN在其独立工作副本复制starter为work并自行实现；评测者取得其实现后仅放入评测测试副本根目录work/，不改变原件目录。
5. 在测试副本确认Node版本：node --version。

## 第一步：严格原件核验（先做，不产生新文件）

在原始、干净的评测包解包根目录运行。原清单严格核对文件集合及SHA-256；禁止放宽清单或忽略新增项。

```powershell
python -B evidence/verify_delivery.py .
python -B evidence/verify_delivery.py ../solver --kind solver --manifest evidence/SOLVER_MANIFEST.json
python -B evidence/verify_delivery.py . --solver ../solver
```

后两条仅当原始答题包位于同一父目录且名为solver时执行（否则使用其实际原始绝对/相对路径）。使用本机已安装、可用的Python3标准库解释器；若python命令是不可用的系统别名，替换为实际已安装Python解释器的路径。Python仅用于包完整性核验，不是游戏运行依赖。完整性核验失败时先停止、核对原ZIP或重新干净解包，不能以事后新增文件为理由放宽清单。

## 第二步：另建可写测试副本（仅副本产生结果）

在上一步已严格通过的原评测目录根，复制整个目录到同级新目录（例如 evaluator-test）。保留两份原ZIP与原始解包目录不变：

```powershell
$src = (Get-Item -LiteralPath .).FullName
$dst = Join-Path (Get-Item -LiteralPath $src).Parent.FullName 'evaluator-test'
if (Test-Path -LiteralPath $dst) { throw 'evaluator-test 已存在，请改用新的测试目录名' }
Copy-Item -LiteralPath $src -Destination $dst -Recurse
Set-Location -LiteralPath $dst
```

从此在 **evaluator-test测试副本根目录** 运行以下所有逻辑/浏览器命令。JSON结果、截图、回放目录、work等均只写入副本。若需要再次严格核验原包，请回原先保留的干净目录，或重新干净解包；不要向清单核验器传入已经生成额外结果的测试副本。保留这些新增测试输出作为该轮独立验证证据，不将它们冒充原文件集合。

## 独立逻辑验收

在评测测试副本根目录执行：
```powershell
node grader/verify.cjs reference --json evidence/reference-results.json
node grader/verify.cjs starter --json evidence/starter-negative.json
# 有实际独立完成的答题工程work/时才运行：
node grader/verify.cjs work --json evidence/work-results.json
```

另执行 node evidence/independent-core-acceptance.cjs reference 可复跑模拟甲方14/14；实际原件独立裁判40/40、exit0，未完成starter行为3/40、exit1，另一独立实现40/40、9故错均拒绝；当前R4记录详见evidence/R4/r4-core.json、R3-starter-results.json、R3-independent-core.log；另解和故错报告 evidence/INDEPENDENT_GRADE_* 属历史。独立裁判使用冻结期望或自己计算的状态，不以reference源码/哈希当标准；正确实现各必要测试全部PASS、退出0。未完成桩/故意错误行为应明确非0，定位规则及实际偏差；路径或语法错误不能冒充业务负对照。JSON应记录按R编号的输入/期望/实际/结果。

真实浏览器验收按 PLAYTEST.md 从干净本地入口运行、捕获版本、屏幕/Canvas证据、实际键盘/鼠标/触控事件、网络请求和JS异常。若使用桌面Chrome的目标离线及触控/窄视口仿真，应如实标注不是断开操作系统网络或实体手机验证。真实Windows11、Chrome159.0.8154.113、Node24.24.0复跑命令（测试副本根、新证据目录）：node .\evidence\chrome-ui-test-r2.cjs .\evidence\chrome-r2-run-REPLAY；旧17/17记录保留、扩展完整21/21，0 JS异常/console错误/HTTP请求，20张实际PNG及ui-result.json；R4真实最终证据 evidence/R4/baseline/ui-result.json 与 evidence/R4/baseline/RUN_SUMMARY.txt；旧R2摘要和回放报告属于历史，不绑定R4呈现层。R2测试脚本SHA256 114fed13affc73f4235eebfaacdd847dc19ec0accfcf7b92f494ebb68cecd8be。需要本机Chrome默认安装路径或合法调整副本。另执行 node evidence/PLAYTEST_EXACT_FIXTURES.cjs 精确补三条边界实际3/3、exit0。此类命令可能产生证据文件；都只在测试副本执行。若需再次核验原包，使用第一步保留的原始干净解包目录。

所有原始要求、已接受的投标路径及边界必须实际通过；完整客户交件须由独立验收者逐项核对。未测和失败不得填通过。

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
