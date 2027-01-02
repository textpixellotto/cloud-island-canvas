# 云岛小屋｜Agent 试玩方案、独立验收与评分 Rubric

**目标**：验证原始生存建造开发题和已接受投标全部必要行为、实际Canvas交互、参考可运行、训练题角色隔离及来源。供买方/授权评测者；包含准确通关轨迹和测试预期，不转发给答题Agent。未测试/失败为0，满足完整注明的实际条件且保留可核验记录才为1。每项必要条件均1、官方五条均通过才达到内部合格；加分不抵硬缺项。正式客户及平台验收另计。本文件中预期来自冻结原始要求，不等同于实测；实际栏引用独立QA真实日志/截图；真实Chrome R2总21/21、0JS/console/HTTP、20原始PNG，证据为evidence/WINDOWS_UI_PROOF_R2.txt、chrome-ui-r2-run.log和chrome-r2-run-3b1d455d29ac468da2478874f6fb69ae/ui-result.json（最终包提供路径脱敏证据及清单，数值不改），旧17/17保留；各逻辑证据统一见 evidence/INDEPENDENT_GRADE_REFERENCE.log 及对应JSON、补充PLAYTEST_EXACT_FIXTURES.log。独立grader为覆盖密度将移动/行动预算/天气分组编号细化；本表按冻结题面R及真实test ID对应，不以编号差冒称另一要求。

先记录本机环境、精确源码/包摘要、目录、命令、输入、期望和实际、失败项、退出码；客户证据去个人路径/凭证。测试只运行解包后的本地文件。下面 E=向东，W=向西，F/S=对对应固定节点采集，BUILD按坐标和ID；END=过夜。D1–D3为经营日。

## A. 已接受的竞标真实承诺（完整正常操作轨迹，必须实际跑）

| ID | 输入与操作 | 精确预期（冻结） | 实际/证据/二元分 |
|---|---|---|---|
| P01 / R1 | 初始开始 | day1，玩家(2,2)，F2/S1，vitality8，actions8；F节点(3,1)6、S节点(3,3)4；无建筑、空账本、ended=false/won=false | 实际独立grader initial-state-and-fresh-independence、原生Chrome初态；见INDEPENDENT_GRADE_REFERENCE.log/JSON；UI初态另见真实证据，PASS |
| P02 / R2 R3 | D1：E至(3,2)，F采两次(4F)，S采1次(2S)，W回营地，BUILD shelter(1,2)，BUILD dewCup(2,3)，共7有效动作 | D1过夜前 stock F1/S0，F/S节点余2/2，营地邻庇护与收集器，额度1，活力8；资源守恒 F8/S5 | 实际 grader promised-day1-before-and-after-night 通过；F1/S0、节点2/2、1动作，真实GUI另证，PASS |
| P03 / R4 | 在营地手动END（免费） | D1账本 day1：before8, baseDamage3, weatherExtra0, damage3, afterDamage5, dewHeal2, plantHeal0, afterHeal7。进入day2、actions8、F1/S0、节点2/2，未终止 | 实际 grader D1前后及buyer精确原轨迹通过；夜8→5→7，PASS |
| P04 / R2 R3 | D2：E，F采1次，S采1次，W，BUILD planter(2,1)，共5有效动作 | D2过夜前营地F1/S0，节点0/0，营地三型结构相邻、额度3、vitality7；耗尽两节点仍占格。F8/S5守恒 | 实际 grader promised-day2-before-and-after-night 通过；F1/S0、节点0/0、3动作，PASS |
| P05 / R4 | 营地END | D2雨额外免除；账day2 before7,base3,extra0,damage3,after4,dew2,plant1,after7；进入day3、actions8、未终局 | 实际 grader D2前后夜7→4→7，通过，PASS |
| P06 / R5 | D3留在营地直接END | D3干燥额外免除；账day3 before7,base3,extra0,damage3,after4,dew2,plant1,after7；ended=true、won=true、day3、vitality7、actions8；F1/S0、节点0/0、3行账本，无第4日 | 实际 grader promised-full-three-night-victory：7/胜/三账/额度8，PASS |
| P07 / R5 | 重开，不建不采，D1及D2各END | D1活力8→5，day2；雨夜额外2，总伤5，活力5→0立即失败，day2终局；账本恰2行、没有恢复或第3日 | 实际 grader no-buildings-two-nights-death 8→5→0；2日终局，PASS |
| P08 / R5 R6 | 两组终局各尝试MOVE、GATHER、BUILD、DISMANTLE、END_DAY与未知动作，再RESTART | 除重开原引用/状态/资源/日号/账本/动作完全不变；重开恢复P01初态 | 实际 grader terminal-lock-loss-and-win、restart-active-loss-and-win，PASS |

## B. 独立规则和边界夹具（R1–R5，不将人为注入冒充正常UI轨迹）

| ID | 输入/实际动作 | 判定1的精确标准 | 实际/证据/二元分 |
|---|---|---|---|
| E01 / R1 | 初态交替E,W共8次后尝试第9次移动，再END | 前8次合法扣1、最终在营地actions0；第9次拒绝且所有值/引用不变，不自动过日。END仍免费合法，day2动作8、活力5 | 实际 grader exact-eight-actions-no-auto-night、manual-end-free-next-day-resets-quota，PASS |
| E02 / R2 | 斜移(1,1)、零位移、长跳、越界；靠近节点与建筑后试进入占用格 | 均拒绝且完整状态/引用不变；正交空格、营地可合法移动；耗尽资源节点仍阻挡移动 | 实际 grader cardinal-movement-and-camp/bounds/reject-diagonal-long-zero-and-node-obstacles/node-remains-blocking-even-empty/blocks-building-and-no-overlap，PASS |
| E03 / R2 | 邻F时采集，原余6→4，库存+2；邻S余4→2，库存+2；人不邻时采失败；合法夹具中F余1且stock F7、玩家(3,2)，GATHER F | 分别正确独立取2；F余1时只取1→F0、库存F8、额度减1；耗尽后再次采不变，不能创造额外资源 | 实际 grader gather-requires-neighbor、F/S耗尽、minimum-remaining-one-synthetic-valid-shaped-boundary：余1取1得F8、余0、动作7，PASS |
| E04 / R3 | 初营地F2/S1余额不足BUILD shelter；BUILD dewCup到(2,3)合法；重复建到同处、远格/营地/节点/未知类型；拆回合法dewCup，再重复拆 | 不足/非法不变；合法建库存0/0、额度-1、格占用；首次拆原配方F2/S1退回、格空、额度-1；第二次拆不变。F8/S5守恒 | 实际 grader build-dew-deducts-exact-recipe/reject-insufficient-or-invalid-build/dismantle-once-full-refund/blocks-building-and-no-overlap，PASS |
| E05 / R3 | 正常胜利路径与独立建拆序列，逐有效/无效动作检查总资源；非相邻/越界拆除尝试 | 每一状态 inventory+节点余额+建筑配方占用恒为F8、S5；无负资源或节点/建筑重叠。非相邻/非法拆不变 | 实际 grader each-material-conserved-through-build-gather-demolition/dismantle-nonadjacent-rejected/600混合动作long-fixed-mixed-conservation，PASS |
| E06 / R4 | D2无营地邻shelter，包括远处已有shelter；反之有营地邻shelter但玩家不在营地 | 无邻保护:weatherExtra2；有邻保护:0，不依赖玩家位置。未在营地时dewHeal=plantHeal=0；账本精确 | 实际 grader weather-protection-is-camp-neighbor-not-player-location、distant-shelter-does-not-protect-camp-rain，PASS |
| E07 / R4 | D3收集器远离营地/相邻两情况，玩家可不在营地 | 无相邻dewCup额外3；相邻免0。回营地才能恢复；非相邻相同结构不能保护/恢复 | 实际 grader dry-extra-kills-before-plant-heal/原获胜轨迹，补充 PLAYTEST_EXACT_FIXTURES.log E07远dew额外3/死亡，PASS |
| E08 / R4 | 低生命边界：D2活力5、有营地邻dewCup/planter但无shelter，玩家在营地；END | 扣伤3+2到0，ended=true/won=false，恢复为0，不能复活，即使恢复条件本可满足 | 实际 PLAYTEST_EXACT_FIXTURES.log E08：D2生命5→0，dewHeal0/plantHeal0；原独立grader亦证干燥伤先到0不能复活，PASS |
| E09 / R4 | 同型多结构/生命上限夹具：营地邻多个同类（按资源约束设计有效夹具），玩家在营地且存活 | 每类每夜只恢复一次，dew实际≤2，plant实际≤1，先dew再plant且≤8。天气保护只判存在相邻同型，不叠加 | 实际 grader two-dew-cups-not-stacked/two-planters-not-stacked/healing-order-and-cap-alternative-valid-route，PASS |
| E10 / R5 | 原正常路线D1建庇护和收集器后D2不建planter，持续至D3；另一条原3结构胜利轨迹在D3离开营地后END | 第一条虽存活 (D3活力5) 但缺种植器，失败。第二条三型均邻营地且玩家离开，D3活力7→4不恢复、仍胜，不能错误加玩家在营地的胜利条件 | 实际 PLAYTEST_EXACT_FIXTURES.log E10缺planter活5但负、grader victory-does-not-require-player-at-camp 活4胜，PASS |
| E11 / R6 | 两次同序列；在任意状态RESTART；保留旧数组/账本并对新分支操作；非法动作及null状态 | 全状态确定一致，输入快照旧值不变化；重开清建筑/资源/日/活力/动作/终局/账本；无状态或非法输入不崩溃，且合法拒绝原引用 | 实际 grader freeze-input-fork-determinism/restart-active-loss-and-win/null-or-nonstate-does-not-crash/terminal-lock-loss-and-win，PASS |

## C. 实际浏览器 Agent 试玩（R6；R4同脚本全量重放）

**R4 当轮证据：** 每项 P/U 的实际结果与截图以 evidence/R4/baseline/ui-result.json、evidence/R4/baseline/RUN_SUMMARY.txt、evidence/R4/baseline/ 下同名PNG为准；R2记录仅作为历史基线。以下原固定判据、ID与期望未改动。

在真实桌面Chrome新隔离profile中从干净本地file://入口，使用真实键鼠或触控事件（模拟触控需注明）。截图/日志应一路对应真实原生Canvas画面、玩家格、F/S节点、建筑图元、资源、动作/活力、日、反馈及账本，不直接调用core替代交互。桌面目标触屏仿真不等于实体手机实测。

| ID | 真实交互 | 目标/通过条件 | 实际/证据/二元分 |
|---|---|---|---|
| U01 | 打开reference/index.html，观察初态 | 可见7×5、营地、玩家、节点F6/S4、F2/S1、活力8、日1/8动作；原生Canvas非空；控件有可读标签和操作提示 | PASS：R4 同脚本复验 P01-initial-offline-file-and-map，实际Canvas7×5、F2/S1/节点6/4，初态核对；P01-start.png。 |
| U02 | 完整P02–P06获胜路线，通过真实鼠标及键盘完成，触控单独U03实际验证 | 7、5、0耗动作，D1/D2/D3夜活力分别7，末胜7；两类节点耗尽、三型建筑邻营地、每日报表与原始条件匹配 | PASS：R4 同脚本复验 P03–08 原竞标实际路线，D1/2耗7/5、余1/3，三夜活力7，第三夜胜；P05-rain-day2/P07-dry-day3/P08-victory。 |
| U03 | 单独使用键盘方向键/WASD与Tab/Enter/Space操作（至少一次成功过夜、重开），合法触控执行一次实际移动/选择/操作 | 位置/动作/库存实变，拒绝反馈清楚，不改业务状态；画面图元/像素实际改变，键鼠/触控路径语义一致（如Chrome事件仿真明确限制） | PASS：R4 同脚本复验 P03键盘移动、P04键盘目标/Space采集、P05 Space过夜、P09 Enter重开、P15实际CDP触控移、采、建，P16触控重开；状态确变、像素变化阈值>20。触控为Chrome设备仿真非实体手机。 |
| U04 | 错误/不合法位置建拆、资源不足、额度耗尽；重开后P07两夜失败 | 无效不扣/不搬移，终局锁；不建两夜8→5→0，一键重开恢复原图与原状态 | PASS：R4 同脚本复验 P02非法/不足、P03/P06占格与耗尽、P10两夜败、P11拆返还、P12八动作无自动夜、P13干旱败；P18仅收集器三夜7/4/3存活但败，P19第三夜人在营地外活4三型齐仍胜，P20越界拒、P21旱死不恢复。 |
| U05 | 修改过状态后设置浏览器目标离线，实际Page.reload；再走完整胜路径 | 原始入口重置，完整可玩并胜；仅本地file资源、页面HTTP(S)请求0、JS异常0，捕获真实Chrome版本、JSON和原始PNG。目标离线不声称禁用系统网卡 | PASS：R4 同脚本复验 P14 真实状态改变后目标离线Page.reload恢复初态，完整原承诺路线终局胜7、3账；实际0HTTP(S)页面请求、0JS/console，PNG/JSON。 |
| U06 | 如支持窄屏/触控模拟，390×844桌面视口实际操作 | 控件能读、能滚动/触控选格，实际状态变更且无关键控件遮挡；注明非实体手机 | PASS：R4 同脚本复验 P15/P16 Chrome390×844触控仿真，多项实际触控移采建、重开，无横向溢出；非实体手机。 |

## D. 训练题完整与独立复现（R7/官方全部）

| ID | 检查/方法 | 通过条件 | 实际/证据/二元分 |
|---|---|---|---|
| T01 / criterion_0 | 干净解包；读取brief、starter、RUN、reference；核对两角色包文件 | 四件套完整；starter可开但无完成业务答案、无参考或固定裁判；相同公开题面和接口；原生Canvas参考可玩 | 实际源四件已齐、原型starter P17真实提示待实现，全部八业务值为空、禁用业务控件；最终ZIP角色隔离/原件hash见独立封包验收报告，不能凭文件名签核。 |
| T02 / criterion_1 | 执行P01–P08以及E/U全部必要用例 | 正反、边界、三夜、毁建守恒、键盘/触控及离线实际通过，可复验运行 | PASS：独立40/40、额外3/3、模拟甲方14/14（evidence/INDEPENDENT_BUYER_CORE.log）、真实R2 21/21；原承诺P01–P08、必要E/U均实测，据真实日志/JSON。 |
| T03 / criterion_2 | 执行独立grader对reference、另一正确实现（如独立实跑）及未实现starter、故意错误行为；使用此PLAYTEST | 正确完成实现全部通过，空桩/错误非0并定位具体业务偏离，不能以文件缺失/语法错误冒充业务拒绝；操作、目标及二元rubric可复用 | PASS：独立grader reference40/40 exit0、另解40/40 exit0、未实现starter 3/40 exit1、9故意错误各目标项拒绝；PLAYTEST真实证据与二元rubric。 |
| T04 / criterion_3 | 核对brief R1–R7、全部冻结输入预期、实测与验收映射 | 每项都映射原始要求、具体步骤/预期/失败标准与实测证据，答题者可独立实现；必需缺任一项即FAIL | 实际R1–R7逐项已映射本表、ACCEPTANCE_MAP、INDEPENDENT_GRADE_*及浏览器证据；由独立甲方最终签核，非平台。 |
| T05 / criterion_4 | 逐文件来源、材料、授权、包清单及实际资源检查 | 仅实际有权材料供训练/评测/改写；无生产数据、个人隐私、凭证或无许可第三方，系统字体不分发；包与证据对应最终版本 | 实际8运行时源扫描典型外链/素材/凭证0匹配，人工核程序图元、合成规则及SOURCES许可；独立包清单/隐私复验另见最终报告。 |

### 内部签核

独立评测者填实际结果、证据路径、命令、版本/摘要与PASS/FAIL。所有必需项完成方可内部签核；若实际浏览器/硬件未验证的范围须在报告明确，不把仿真作实体实测。正式客户验收、资金释放和实际付款单独确认。未有客户反馈，不将内部试玩写成客户推荐。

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
