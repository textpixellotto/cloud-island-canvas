"use strict";
// Independent frozen contract acceptance; no reference-derived expected calculation.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const target=path.resolve(process.argv[2]||"reference"),core=path.join(target,"core.js"),sha=b=>crypto.createHash("sha256").update(b).digest("hex"),before=sha(fs.readFileSync(core));
const {initial,step,getSpec}=require(core);
const REC={shelter:{F:3,S:2},dewCup:{F:2,S:1},planter:{F:2,S:2}};
const F={x:3,y:1},S={x:3,y:3},camp={x:2,y:2},shelter={kind:"shelter",x:1,y:2},dew={kind:"dewCup",x:2,y:3},plant={kind:"planter",x:2,y:1};
const M=(dx,dy)=>({type:"MOVE",dx,dy}),E=M(1,0),W=M(-1,0),N=M(0,-1),Sth=M(0,1),G=p=>({type:"GATHER",...p}),B=p=>({type:"BUILD",...p}),D=p=>({type:"DISMANTLE",x:p.x,y:p.y}),END={type:"END_DAY"},RESET={type:"RESTART"};
const keys=["day","player","stock","vitality","actions","nodes","buildings","ended","won","ledger"];
const view=s=>Object.fromEntries(keys.map(k=>[k,s[k]]));
const clone=x=>JSON.parse(JSON.stringify(x));
function freeze(x){if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x}
const fresh={day:1,player:{...camp},stock:{F:2,S:1},vitality:8,actions:8,nodes:[{kind:"F",...F,remaining:6},{kind:"S",...S,remaining:4}],buildings:[],ended:false,won:false,ledger:[]};
const row=(day,before,extra,afterDamage,dewHeal,plantHeal,afterHeal)=>({day,before,baseDamage:3,weatherExtra:extra,damage:3+extra,afterDamage,dewHeal,plantHeal,afterHeal});
const winRows=[row(1,8,0,5,2,0,7),row(2,7,0,4,2,1,7),row(3,7,0,4,2,1,7)];
const d1=[E,G(F),G(F),G(S),W,B(shelter),B(dew)],d2=[E,G(F),G(S),W,B(plant)];
function conserve(s){let got={...s.stock};for(let n of s.nodes)got[n.kind]+=n.remaining;for(let b of s.buildings){got.F+=REC[b.kind].F;got.S+=REC[b.kind].S}assert.deepEqual(got,{F:8,S:5})}
function act(s,a){const old=clone(view(s));let t=step(freeze(s),a);assert.deepEqual(view(s),old,"old state mutated");conserve(t);return t}
function no(s,a){const t=act(s,a);assert.strictEqual(t,s,"invalid action replaced state");return t}
function seq(s,as){for(let a of as)s=act(s,a);return s}
let ok=0,fail=0;
function run(id,fn){try{fn();ok++;console.log("PASS "+id)}catch(e){fail++;console.error("FAIL "+id+" :: "+e.stack)}}
run("R1 exact public spec and initial",()=>{const k=getSpec();assert.deepEqual([k.width,k.height,k.camp,k.initialStock,k.initialVitality,k.actionsPerDay,k.days],[7,5,camp,{F:2,S:1},8,8,3]);assert.deepEqual(k.recipes,REC);assert.deepEqual(view(initial()),fresh);assert.notStrictEqual(initial().nodes,initial().nodes);conserve(initial())});
run("R2 move and legal/illegal adjacent gathering",()=>{
 let s=initial();for(let x of [M(1,1),M(0,0),M(2,0),G(F),G(S),{type:"unknown"}])no(s,x);
 let t=act(s,E);assert.deepEqual([t.player,t.actions],[{x:3,y:2},7]);
 no(t,N);no(t,Sth);t=act(t,G(F));assert.deepEqual([t.stock,t.nodes[0].remaining,t.actions],[{F:4,S:1},4,6]);t=act(t,G(S));assert.deepEqual([t.stock,t.nodes[1].remaining,t.actions],[{F:4,S:3},2,5]);
 let edge=seq(initial(),[N,N]);assert.deepEqual(edge.player,{x:2,y:0});no(edge,N);
});
run("R2 min1 independent injected boundary and occupied exhausted node",()=>{
 let s={...clone(fresh),player:{x:3,y:2},stock:{F:7,S:1}};s.nodes[0].remaining=1;
 let t=act(s,G(F));assert.deepEqual([t.stock,t.nodes[0],t.actions],[{F:8,S:1},{kind:"F",...F,remaining:0},7]);no(t,G(F));no(t,N);no(t,B({kind:"dewCup",...F}));
});
run("R3 all recipes and no double refund",()=>{
 let s=seq(initial(),[E,G(F),G(F),G(S),G(S),W]);assert.deepEqual(s.stock,{F:6,S:5});
 for(let b of [shelter,dew,plant]){
  let x=act(s,B(b));assert.deepEqual(x.stock,{F:6-REC[b.kind].F,S:5-REC[b.kind].S});assert.equal(x.actions,s.actions-1);assert.deepEqual(x.buildings,[b]);
  no(x,B(b));let y=act(x,D(b));assert.deepEqual(y.stock,{F:6,S:5});assert.equal(y.actions,s.actions-2);assert.deepEqual(y.buildings,[]);no(y,D(b));
 }
 let empty=initial();for(let a of [B(shelter),B(plant),B({kind:"fake",x:2,y:1}),B({kind:"dewCup",...camp}),B({kind:"dewCup",...F}),D(F),D(camp),D({x:2,y:3})])no(empty,a);
 let built=act(empty,B(dew));no(built,Sth);no(built,B(dew));let gone=act(built,D(dew));assert.deepEqual(gone.stock,{F:2,S:1});
});
run("R5 original accepted path every action and all three nights",()=>{
 let s=initial();const steps=[
  [{x:3,y:2},2,1,6,4,7], [{x:3,y:2},4,1,4,4,6],[{x:3,y:2},6,1,2,4,5],[{x:3,y:2},6,3,2,2,4],
  [camp,6,3,2,2,3],[camp,3,1,2,2,2],[camp,1,0,2,2,1]
 ];
 d1.forEach((a,i)=>{s=act(s,a);const exp=steps[i];assert.deepEqual([s.player,s.stock.F,s.stock.S,s.nodes[0].remaining,s.nodes[1].remaining,s.actions],exp)});assert.deepEqual(s.buildings,[shelter,dew]);
 s=act(s,END);assert.deepEqual([s.day,s.vitality,s.actions,s.ledger,s.ended],[2,7,8,[winRows[0]],false]);
 const d2expected=[[3,2,1,0,2,2,7],[3,2,3,0,0,2,6],[3,2,3,2,0,0,5],[2,2,3,2,0,0,4],[2,2,1,0,0,0,3]];
 d2.forEach((a,i)=>{s=act(s,a);assert.deepEqual([s.player.x,s.player.y,s.stock.F,s.stock.S,s.nodes[0].remaining,s.nodes[1].remaining,s.actions],d2expected[i]);if(i===2){no(s,N);no(s,Sth);no(s,G(F));no(s,G(S));no(s,B({kind:"planter",...F}))}});
 assert.deepEqual(s.buildings,[shelter,dew,plant]);s=act(s,END);assert.deepEqual([s.day,s.vitality,s.actions,s.ledger,s.ended,s.won],[3,7,8,winRows.slice(0,2),false,false]);
 s=act(s,END);assert.deepEqual([s.day,s.vitality,s.actions,s.stock,s.ended,s.won,s.ledger],[3,7,8,{F:1,S:0},true,true,winRows]);
 for(let a of [E,G(F),END,D(dew),B(plant),{type:"unknown"}])no(s,a);
 assert.deepEqual(view(act(s,RESET)),fresh);
});
run("R4/R5 early death without buildings and no third day",()=>{
 let s=act(initial(),END);assert.deepEqual([s.day,s.vitality,s.actions,s.ledger],[2,5,8,[row(1,8,0,5,0,0,5)]]);
 s=act(s,END);assert.deepEqual([s.day,s.vitality,s.actions,s.ledger,s.ended,s.won],[2,0,8,[row(1,8,0,5,0,0,5),row(2,5,2,0,0,0,0)],true,false]);no(s,END);
});
run("R4/R5 alive but missing shelter+planter terminal fails",()=>{
 let s=seq(initial(),[B(dew),END,END,END]);assert.deepEqual([s.day,s.vitality,s.ended,s.won,s.ledger],[3,3,true,false,[row(1,8,0,5,2,0,7),row(2,7,2,2,2,0,4),row(3,4,0,1,2,0,3)]]);
});
run("R1/R4 eight actions no auto end; dry death before planter healing",()=>{
 let s=seq(initial(),[E,G(F),G(F),G(S),G(S),W,B(shelter),B(plant)]);
 assert.deepEqual([s.actions,s.day,s.stock,s.vitality,s.ledger],[0,1,{F:1,S:1},8,[]]);for(let a of [E,G(F),D(plant),B(dew)])no(s,a);
 s=act(s,END);assert.deepEqual([s.day,s.actions,s.vitality],[2,8,6]);s=act(s,END);assert.deepEqual([s.day,s.vitality],[3,4]);s=act(s,END);
 assert.deepEqual([s.day,s.vitality,s.ended,s.won,s.ledger],[3,0,true,false,[row(1,8,0,5,0,1,6),row(2,6,0,3,0,1,4),row(3,4,3,0,0,0,0)]]);
});
run("R4 cap of8 and no early win",()=>{let s=seq(initial(),[E,G(F),G(S),W,B(dew),B(plant),END]);assert.deepEqual([s.day,s.vitality,s.ended,s.won,s.stock,s.ledger],[2,8,false,false,{F:0,S:0},[row(1,8,0,5,2,1,8)]])});
run("R4 weather protection independent from player at camp; away no heal",()=>{
 let s=seq(initial(),[...d1,E]);assert.equal(s.actions,0);s=seq(s,[END,END]);assert.deepEqual([s.day,s.player,s.vitality,s.ledger],[3,{x:3,y:2},2,[row(1,8,0,5,0,0,5),row(2,5,0,2,0,0,2)]]);
});
run("R4 remote buildings not camp protection or healing",()=>{
 let s=seq(initial(),[W,B({kind:"dewCup",x:0,y:2}),E,END]);assert.equal(s.vitality,5);
 let t=seq(initial(),[E,G(F),G(S),W,W,B({kind:"shelter",x:0,y:2}),E,END,END]);assert.deepEqual([t.day,t.vitality,t.ended,t.won],[2,0,true,false]);
});
run("R4 duplicate collectors each type once",()=>{let s=seq(initial(),[E,G(F),G(S),W,B(dew),B({kind:"dewCup",x:2,y:1}),END]);assert.deepEqual([s.vitality,s.ledger],[7,[row(1,8,0,5,2,0,7)]])});
run("R5 away at third night but three camp structures win",()=>{let s=seq(initial(),[...d1,END,...d2,END,E,END]);assert.deepEqual([s.day,s.player,s.vitality,s.ended,s.won,s.actions,s.ledger],[3,{x:3,y:2},4,true,true,7,[winRows[0],winRows[1],row(3,7,0,4,0,0,4)]])});
run("R6 deterministic active/restart and branches",()=>{let s=initial(),a=act(s,E),b=act(s,W);assert.deepEqual(view(s),fresh);assert.deepEqual(a.player,{x:3,y:2});assert.deepEqual(b.player,{x:1,y:2});let z=seq(initial(),[...d1,END,...d2,END,END]);assert.deepEqual(view(seq(initial(),[...d1,END,...d2,END,END])),view(z));assert.deepEqual(view(act(a,RESET)),fresh);assert.strictEqual(step(null,END),null)});
assert.equal(sha(fs.readFileSync(core)),before);
console.log("Node="+process.version+" core SHA256="+before);
console.log("BUYER CLOUD CORE "+ok+"/"+(ok+fail)+" PASS; "+fail+" FAIL; R6 true UI and R7 final pack separate; not actual buyer approval.");
if(fail)process.exitCode=1;