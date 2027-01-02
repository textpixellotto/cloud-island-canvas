# 《云岛小屋》核心规则开发证据（订单15394）

订单已经真实中标且托管；本文件是游戏规则开发者的本机自测证据，不等于独立甲方验收或平台提交回执。基于 ACCEPTED-BID-15394.json 与甲方冻结合同，无随机、无外部资源、原生JS。

## 本机入口

- reference/core.js（SHA256 763dcca534a1c90f4afaa719619b48be32d7fab74f96b70861e64a4e20414614）
- 核心：CommonJS require 与浏览器 global CloudIsland；initial(), step(state,action), getSpec()。
- 项目根目录执行 `node evidence/CORE_DEV_15394.cjs`；只用Node标准库，无npm、网络、账号或付费资源。
- 实际 Windows Node v24.24.0；16组开发测试通过；原始输出见 CORE_DEV_15394_RUN.log。

## 规则实现和接口

地图 7×5，0基x0..6/y0..4；营地/初始玩家(2,2)，F6 节点(3,1)，S4 节点(3,3)。初始库存F2/S1、活力8、每日8剩余动作。

状态：day，player{x,y}，stock{F,S}，vitality，actions，nodes[{kind,x,y,remaining}]，buildings[{kind,x,y}]，ended，won，ledger。getSpec()公开全部固定输入和配方，不含解题轨迹。

MOVE{dx,dy}只允许正交一步、空格或营地；GATHER{x,y}正交邻接且有余量，min(2,剩余)，耗尽节点仍占格；BUILD{kind,x,y}需要邻接空格和足够原料，配方 shelter 3F2S、dewCup 2F1S、planter 2F2S；DISMANTLE{x,y}仅邻现存建筑，退款一次原配方。合法上述动作扣1；拒绝状态/历史/余额不变同引用。actions0仍允许免费END_DAY。RESTART复原初始值。

每夜ledger九字段：day、before、baseDamage、weatherExtra、damage、afterDamage、dewHeal、plantHeal、afterHeal。先扣基础3与实际天气追加（D2雨2由营地邻shelter免除；D3干3由营地邻dewCup免除），clamp到0判死亡，名义damage=3+weatherExtra。未死且玩家身在营地、相应营地邻建筑存在时每类型一次实际恢复dewCup2/planter1（先dew后plant），封顶8。未终局换下一日额度8，玩家位置及资源保存；终局保留当夜前剩余额度（因为END_DAY免费），用ended锁。第三夜存活且三类型均营地邻才胜（不另强加玩家须在营地的胜利条件）；未满足或早死即败。

## 已实际验证的开发结果

- 原投标轨迹D1东、F、F、S、西、建shelter(1,2)、dewCup(2,3)共7动作，库存F1/S0、节点2/2、日结活力7；D2东、F、S、西、建planter(2,1)共5动作，F1/S0、节点0/0、日结活力7；D3在营地免费结束，活力7胜。夜账完整三行：{8,3,0,3,5,2,0,7}，{7,3,0,3,4,2,1,7}，{7,3,0,3,4,2,1,7}（不含日号）。
- 无建筑两夜8→5→0早死败；存活但少一种建筑三夜终局败。
- 逐动作资源守恒F8/S5（库存+节点余额+建筑配方），原料不足/空格占用/远距离/非法移动/重复拆除/额度为0严格拒绝。
- 局部边界夹具：余1采集只得1、空营地外不恢复、营地远结构不保护、同类恢复只一次、先扣伤死后不恢复、两种恢复封顶、第三夜玩家离营但三类型邻营且活着仍胜。夹具用于边界判定、不是宣称正常路径到达每个注入状态。
- 重开、终局锁、相同输入重复完全一致、Node VM全局导出（不是实际Chrome渲染）。

真实浏览器、独立评分器及最终交付包由独立代理另行验收。本文件不以开发者自测冒充模拟甲方、真实买方或平台验收。