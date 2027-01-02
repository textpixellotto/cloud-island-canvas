'use strict';
/* Developer checks; independent frozen grader and real-browser tests are separate. */
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {initial,step,getSpec}=require('../reference/core.js');
let count=0;
function test(name,fn){fn();count++;console.log('PASS',name)}
function frozen(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))frozen(x);Object.freeze(v)}return v}
const MOVE=(dx,dy)=>({type:'MOVE',dx,dy}),GATHER=(x,y)=>({type:'GATHER',x,y});
const BUILD=(kind,x,y)=>({type:'BUILD',kind,x,y}),DISMANTLE=(x,y)=>({type:'DISMANTLE',x,y});
const E={type:'END_DAY'},R={type:'RESTART'};
const day1=[MOVE(1,0),GATHER(3,1),GATHER(3,1),GATHER(3,3),MOVE(-1,0),BUILD('shelter',1,2),BUILD('dewCup',2,3)];
const day2=[MOVE(1,0),GATHER(3,1),GATHER(3,3),MOVE(-1,0),BUILD('planter',2,1)];
const base=()=>({day:1,player:{x:2,y:2},stock:{F:2,S:1},vitality:8,actions:8,
 nodes:[{kind:'F',x:3,y:1,remaining:6},{kind:'S',x:3,y:3,remaining:4}],buildings:[],ended:false,won:false,ledger:[]});
const receipt=(day,before,weatherExtra,afterDamage,dewHeal,plantHeal,afterHeal)=>
 ({day,before,baseDamage:3,weatherExtra,damage:3+weatherExtra,afterDamage,dewHeal,plantHeal,afterHeal});
function same(s,act){const before=JSON.stringify(s);a.strictEqual(step(frozen(s),act),s);a.equal(JSON.stringify(s),before)}
const fixedRecipes={shelter:{F:3,S:2},dewCup:{F:2,S:1},planter:{F:2,S:2}};
function conserved(s){let total={...s.stock};for(const n of s.nodes)total[n.kind]+=n.remaining;
 for(const b of s.buildings){const c=fixedRecipes[b.kind];total.F+=c.F;total.S+=c.S}a.deepEqual(total,{F:8,S:5})}
function run(s,actions){for(const act of actions){const old=JSON.stringify(s),t=step(frozen(s),act);a.notStrictEqual(t,s);a.equal(JSON.stringify(s),old);conserved(t);s=t}return s}
function route(){return run(initial(),[...day1,E,...day2,E,E])}
test('initial 7x5, camp, fixed resources, independent arrays',()=>{
 const s=initial(),t=initial(),p=getSpec();a.deepEqual(s,base());a.notStrictEqual(s.nodes,t.nodes);a.notStrictEqual(s.stock,t.stock);
 a.equal(p.width,7);a.equal(p.height,5);a.deepEqual(p.recipes,fixedRecipes);a.equal(p.days,3);a.ok(Object.isFrozen(p.nodes));conserved(s)
});
test('orthogonal movement only; camp allowed; node and OOB blocked',()=>{
 let s=run(initial(),[MOVE(1,0)]);a.deepEqual(s.player,{x:3,y:2});a.equal(s.actions,7);
 for(const act of [MOVE(0,-1),MOVE(0,1),MOVE(1,1),MOVE(0,0),MOVE(2,0),MOVE('1',0)])same(s,act);
 s=run(s,[MOVE(-1,0),MOVE(-1,0),MOVE(-1,0)]);a.deepEqual(s.player,{x:0,y:2});
 same(s,MOVE(-1,0));same(s,{type:'MOVE',dx:0.5,dy:0});
});
test('gather adjacent min2, exhaust stays blocked, no invalid debit',()=>{
 let s=initial();same(s,GATHER(3,1));same(s,GATHER(3,3));
 s=run(s,[MOVE(1,0),GATHER(3,1),GATHER(3,1),GATHER(3,1)]);
 a.equal(s.stock.F,8);a.equal(s.nodes[0].remaining,0);a.equal(s.actions,4);
 same(s,GATHER(3,1));same(s,MOVE(0,-1));same(s,GATHER(5,4));
 // Valid local boundary fixture for min(2,1), even though the normal initial stock is even.
 const w={...initial(),player:{x:3,y:2},stock:{F:7,S:1},nodes:[{kind:'F',x:3,y:1,remaining:1},{kind:'S',x:3,y:3,remaining:4}]};
 s=run(w,[GATHER(3,1)]);a.equal(s.stock.F,8);a.equal(s.nodes[0].remaining,0);a.equal(s.actions,7);
});
test('build cost, occupied blockers, dismantle exact single refund',()=>{
 let s=initial();same(s,BUILD('shelter',1,2));same(s,BUILD('dewCup',2,2));same(s,BUILD('dewCup',5,4));
 s=run(s,[BUILD('dewCup',2,3)]);a.deepEqual(s.stock,{F:0,S:0});a.equal(s.actions,7);
 a.deepEqual(s.buildings,[{kind:'dewCup',x:2,y:3}]);same(s,BUILD('dewCup',2,3));same(s,MOVE(0,1));
 same(s,DISMANTLE(0,0));s=run(s,[DISMANTLE(2,3)]);
 a.deepEqual(s.stock,{F:2,S:1});a.equal(s.actions,6);a.deepEqual(s.buildings,[]);
 same(s,DISMANTLE(2,3));same(s,BUILD('unknown',1,2));
});
test('exactly eight actions; manual free END_DAY allowed at zero',()=>{
 let s=run(initial(),Array(4).fill([MOVE(1,0),MOVE(-1,0)]).flat());a.equal(s.actions,0);
 for(const act of [MOVE(1,0),BUILD('dewCup',2,3),GATHER(3,1),DISMANTLE(2,3)])same(s,act);
 const t=run(s,[E]);a.equal(t.day,2);a.equal(t.actions,8);a.equal(t.vitality,5);
 a.deepEqual(t.ledger,[receipt(1,8,0,5,0,0,5)]);
});
test('accepted D1 exact seven actions, stock 1/0, nodes 2/2, vitality 7',()=>{
 const s=run(initial(),day1);a.equal(s.actions,1);a.deepEqual(s.stock,{F:1,S:0});a.equal(s.vitality,8);
 a.deepEqual(s.nodes.map(n=>n.remaining),[2,2]);a.deepEqual(s.player,{x:2,y:2});
 a.deepEqual(s.buildings,[{kind:'shelter',x:1,y:2},{kind:'dewCup',x:2,y:3}]);
 const t=run(s,[E]);a.equal(t.day,2);a.equal(t.vitality,7);a.equal(t.actions,8);
 a.deepEqual(t.ledger,[receipt(1,8,0,5,2,0,7)]);
});
test('accepted D2 exact five actions, node 0/0, storm protection, vitality 7',()=>{
 let s=run(initial(),[...day1,E,...day2]);a.equal(s.actions,3);a.deepEqual(s.stock,{F:1,S:0});
 a.deepEqual(s.nodes.map(n=>n.remaining),[0,0]);a.equal(s.buildings.length,3);
 s=run(s,[E]);a.equal(s.day,3);a.equal(s.vitality,7);a.equal(s.actions,8);
 a.deepEqual(s.ledger,[receipt(1,8,0,5,2,0,7),receipt(2,7,0,4,2,1,7)]);
});
test('accepted D3 victory 7, all three camp neighbours, terminal free balance',()=>{
 const s=route();a.equal(s.day,3);a.equal(s.ended,true);a.equal(s.won,true);a.equal(s.vitality,7);a.equal(s.actions,8);
 a.deepEqual(s.ledger,[receipt(1,8,0,5,2,0,7),receipt(2,7,0,4,2,1,7),receipt(3,7,0,4,2,1,7)]);
 a.deepEqual(s.stock,{F:1,S:0});conserved(s);
});
test('no building: two free nights 8 -> 5 -> 0, immediate loss',()=>{
 let s=run(initial(),[E]);a.equal(s.vitality,5);s=run(s,[E]);a.equal(s.day,2);
 a.equal(s.vitality,0);a.equal(s.ended,true);a.equal(s.won,false);a.equal(s.actions,8);
 a.deepEqual(s.ledger,[receipt(1,8,0,5,0,0,5),receipt(2,5,2,0,0,0,0)]);
});
test('surviving third night without three types still loses',()=>{
 const s=run(initial(),[...day1,E,E,E]);a.equal(s.day,3);a.equal(s.ended,true);a.equal(s.won,false);a.equal(s.vitality,5);
 a.deepEqual(s.ledger,[receipt(1,8,0,5,2,0,7),receipt(2,7,0,4,2,0,6),receipt(3,6,0,3,2,0,5)]);
});
test('player away: no recovery, weather protected by camp neighbour; final win independent of player position',()=>{
 let s=run(initial(),[...day1,E,...day2,E,MOVE(1,0),E]);a.equal(s.ended,true);a.equal(s.won,true);
 a.equal(s.vitality,4);a.equal(s.actions,7);a.deepEqual(s.player,{x:3,y:2});
 a.deepEqual(s.ledger[2],receipt(3,7,0,4,0,0,4));
});
test('death before recovery despite collector; camp-neighbour types count once',()=>{
 const dead={...initial(),day:2,vitality:1,stock:{F:0,S:0},buildings:[{kind:'dewCup',x:2,y:3}]};
 // This fixture checks local night semantics, with standard resource accounting.
 const stop=run(dead,[E]);a.equal(stop.ended,true);a.equal(stop.vitality,0);a.equal(stop.won,false);
 a.deepEqual(stop.ledger,[receipt(2,1,2,0,0,0,0)]);
 const twice={...initial(),stock:{F:4,S:3},nodes:[{kind:'F',x:3,y:1,remaining:0},{kind:'S',x:3,y:3,remaining:0}],
  buildings:[{kind:'dewCup',x:1,y:2},{kind:'dewCup',x:2,y:3}]};
 const t=run(twice,[E]);a.equal(t.vitality,7);a.deepEqual(t.ledger,[receipt(1,8,0,5,2,0,7)]);
});
test('camp-distant shelter not protective; camp-distant collector not healing',()=>{
 const s={...initial(),day:2,stock:{F:3,S:2},nodes:[{kind:'F',x:3,y:1,remaining:0},{kind:'S',x:3,y:3,remaining:0}],
  buildings:[{kind:'shelter',x:0,y:0},{kind:'dewCup',x:5,y:4}]};
 const t=run(s,[E]);a.equal(t.vitality,3);a.deepEqual(t.ledger,[receipt(2,8,2,3,0,0,3)]);
});
test('both camp recoveries cap 8; valid local fixture',()=>{
 const s={...initial(),stock:{F:4,S:2},nodes:[{kind:'F',x:3,y:1,remaining:0},{kind:'S',x:3,y:3,remaining:0}],
  buildings:[{kind:'dewCup',x:2,y:3},{kind:'planter',x:2,y:1}]};
 const t=run(s,[E]);a.equal(t.vitality,8);a.deepEqual(t.ledger,[receipt(1,8,0,5,2,1,8)]);
});
test('terminal immutable except restart; unknown/invalid actions strict identity',()=>{
 let s=route();
 for(const act of [MOVE(1,0),GATHER(3,1),BUILD('dewCup',2,3),DISMANTLE(1,2),E,{type:'X'},null])same(s,act);
 a.deepEqual(step(s,R),base());
 s=initial();for(const act of [null,{},'MOVE',{type:'MOVE',dx:1,dy:1},
  GATHER(9,9),BUILD('dewCup',2.5,3),DISMANTLE(-1,2),{type:'X'}])same(s,act);
 a.strictEqual(step(null,R),null);
});
test('deterministic repeat and global browser-like VM export, not real browser',()=>{
 a.deepEqual(route(),route());a.deepEqual(step(run(initial(),day1),R),base());
 const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../reference/core.js'),'utf8'),ctx);
 a.deepEqual(JSON.parse(JSON.stringify(ctx.CloudIsland.initial())),base());
});
console.log('PASS',count,'developer groups; accepted path and resource conservation checked');
