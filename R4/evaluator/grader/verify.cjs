"use strict";
/* Independent executable acceptance for ORDER-15394. The fixed expected
   values below come from the accepted commitment/consistent reasoning,
   never from the reference implementation or a shared solution table. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),a=require("node:assert/strict"),crypto=require("node:crypto");
const root=path.resolve(__dirname,".."),dir=path.resolve(root,process.argv[2]||"reference"),target=path.join(dir,"core.js");
const jf=process.argv.indexOf("--json"),jsonPath=jf>=0?path.resolve(root,process.argv[jf+1]):null,skipGlobal=process.argv.includes("--skip-global");
const R={shelter:{F:3,S:2},dewCup:{F:2,S:1},planter:{F:2,S:2}};
const initialNodes=[{kind:"F",x:3,y:1,remaining:6},{kind:"S",x:3,y:3,remaining:4}];
const camp={x:2,y:2};
const E={type:"MOVE",dx:1,dy:0},W={type:"MOVE",dx:-1,dy:0},N={type:"MOVE",dx:0,dy:-1},S={type:"MOVE",dx:0,dy:1};
const GF={type:"GATHER",x:3,y:1},GS={type:"GATHER",x:3,y:3};
const build=(kind,x,y)=>({type:"BUILD",kind,x,y}),dis=(x,y)=>({type:"DISMANTLE",x,y});
const SH=build("shelter",1,2),DC=build("dewCup",2,3),PL=build("planter",2,1);
const END={type:"END_DAY"},RESTART={type:"RESTART"};
const routeD1=[E,GF,GF,GS,W,SH,DC],routeD2=[E,GF,GS,W,PL];
const night=(day,before,weatherExtra,afterDamage,dewHeal,plantHeal,afterHeal)=>({day,before,baseDamage:3,weatherExtra,damage:3+weatherExtra,afterDamage,dewHeal,plantHeal,afterHeal});
const L1=night(1,8,0,5,2,0,7),L2=night(2,7,0,4,2,1,7),L3=night(3,7,0,4,2,1,7);
const clone=x=>JSON.parse(JSON.stringify(x));
const sorted=x=>[...x].sort((a,b)=>a.kind.localeCompare(b.kind)||a.x-b.x||a.y-b.y);
const snap=(s)=>({day:s.day,player:clone(s.player),stock:clone(s.stock),vitality:s.vitality,actions:s.actions,nodes:sorted(clone(s.nodes)),buildings:sorted(clone(s.buildings)),ended:s.ended,won:s.won,ledger:clone(s.ledger)});
const fresh=()=>({day:1,player:{...camp},stock:{F:2,S:1},vitality:8,actions:8,nodes:sorted(clone(initialNodes)),buildings:[],ended:false,won:false,ledger:[]});
let api,loadError=null;
try{api=require(target)}catch(e){loadError=String(e.stack||e)}
function req(x=api){if(!x)throw Error(loadError||"API missing");for(const n of ["getSpec","initial","step"])a.equal(typeof x[n],"function","missing API "+n);return x}
const records=[],matrix={};
function test(r,id,expected,fn){
 let got,error;
 try{got=fn();a.deepEqual(got,expected)}catch(e){error=String(e.message||e)}
 const pass=!error;records.push({rule:r,id,expected,actual:got,pass,...(error?{error}:{})});const v=matrix[r]??={passed:0,failed:0,total:0};v[pass?"passed":"failed"]++;v.total++;
 console.log((pass?"PASS":"FAIL")+" "+r+" "+id+(error?" "+error.split("\n")[0]:""));
}
function assertConserved(s){
 for(const key of ["F","S"]){
  a.ok(Number.isInteger(s.stock[key])&&s.stock[key]>=0,"nonnegative integer stock");
  const remainder=s.nodes.filter(n=>n.kind===key).reduce((n,x)=>n+x.remaining,0);
  const embodied=s.buildings.reduce((n,x)=>n+R[x.kind][key],0);
  a.equal(s.stock[key]+remainder+embodied,key==="F"?8:5,"material conservation "+key);
 }
 a.ok(s.nodes.every(n=>Number.isInteger(n.remaining)&&n.remaining>=0));
 a.ok(Number.isInteger(s.vitality)&&s.vitality>=0&&s.vitality<=8);
 a.ok(Number.isInteger(s.actions)&&s.actions>=0&&s.actions<=8);
 const occupied=[...s.nodes,...s.buildings].map(n=>n.x+","+n.y);
 a.equal(new Set(occupied).size,occupied.length,"no node/building overlaps");
 return s;
}
function next(x,s,k,valid=true){
 const before=clone(s),n=x.step(s,k);
 a.deepEqual(clone(s),before,"prior state mutated");
 if(valid)a.notStrictEqual(n,s,"legal transition did not create new state");
 else a.strictEqual(n,s,"invalid transition not original reference");
 assertConserved(n);return n;
}
function act(x,s,seq){for(const k of seq)s=next(x,s,k,true);return s}
function wonRoute(x){
 let s=x.initial();s=act(x,s,[...routeD1,END,...routeD2,END,END]);return s;
}
function stock(s,F,S){a.deepEqual(s.stock,{F,S})}
function resource(s,kind,n){a.equal(s.nodes.find(x=>x.kind===kind).remaining,n)}
function ledgers(s,expected){a.deepEqual(s.ledger,expected)}
function day(s,d,v,q){a.equal(s.day,d);a.equal(s.vitality,v);a.equal(s.actions,q)}
function invalids(x,s,list){for(const k of list)next(x,s,k,false)}
function freezeDeep(x){if(x&&typeof x==="object"){Object.freeze(x);Object.values(x).forEach(freezeDeep)}return x}
test("R1","public-spec",{width:7,height:5,camp,stock:{F:2,S:1},max:8,quota:8,days:3},()=>{
 const x=req(),s=x.getSpec();
 a.deepEqual(s.camp,camp);a.deepEqual(s.initialStock,{F:2,S:1});
 a.equal(s.initialVitality,8);a.equal(s.maxVitality,8);a.equal(s.actionsPerDay,8);a.equal(s.days,3);
 a.deepEqual(sorted(clone(s.nodes)),sorted(clone(initialNodes)));
 a.deepEqual(clone(s.recipes),R);
 a.deepEqual(clone(s.weather),[{day:1,kind:"clear",extra:0,protectedBy:null},{day:2,kind:"rain",extra:2,protectedBy:"shelter"},{day:3,kind:"dry",extra:3,protectedBy:"dewCup"}]);
 return {width:s.width,height:s.height,camp:clone(s.camp),stock:clone(s.initialStock),max:s.maxVitality,quota:s.actionsPerDay,days:s.days};
});
test("R1","initial-state-and-fresh-independence",fresh(),()=>{
 const x=req(),s=x.initial(),t=x.initial();a.notStrictEqual(s,t);a.notStrictEqual(s.stock,t.stock);a.notStrictEqual(s.nodes,t.nodes);a.notStrictEqual(s.buildings,t.buildings);a.notStrictEqual(s.player,t.player);a.notStrictEqual(s.ledger,t.ledger);return snap(assertConserved(s));
});
test("R1","cardinal-movement-and-camp",{x:2,y:2,actions:6},()=>{
 const x=req(),s=x.initial(),n=act(x,s,[E,W]);return {...n.player,actions:n.actions};
});
test("R1","bounds-west-north",{x:0,y:0,actions:4},()=>{
 const x=req(),s=act(x,x.initial(),[W,W,N,N]);invalids(x,s,[W,N]);return {...s.player,actions:s.actions};
});
test("R1","bounds-east-south",{x:6,y:4,actions:2},()=>{
 const x=req(),s=act(x,x.initial(),[E,E,E,E,S,S]);invalids(x,s,[E,S]);return {...s.player,actions:s.actions};
});
test("R1","reject-diagonal-long-zero-and-node-obstacles",true,()=>{
 const x=req(),s=x.initial();invalids(x,s,[{type:"MOVE",dx:1,dy:1},{type:"MOVE",dx:2,dy:0},{type:"MOVE",dx:0,dy:0},{type:"MOVE",dx:"1",dy:0},{type:"MOVE",dx:.5,dy:0}]);
 const t=act(x,s,[E]);invalids(x,t,[N,S]);return true;
});
test("R2","gather-requires-neighbor",true,()=>{
 const x=req(),s=x.initial();invalids(x,s,[GF,GS,{type:"GATHER",x:2,y:2},{type:"GATHER",x:1,y:2},{type:"GATHER",x:99,y:2}]);return true;
});
test("R2","gather-fiber-exhaustion",{F:8,S:1,Fnode:0,actions:4},()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GF,GF]);invalids(x,s,[GF,N]);return {...s.stock,Fnode:s.nodes.find(n=>n.kind==="F").remaining,actions:s.actions};
});
test("R2","gather-stone-exhaustion",{F:2,S:5,Snode:0,actions:5},()=>{
 const x=req(),s=act(x,x.initial(),[E,GS,GS]);invalids(x,s,[GS,S]);return {...s.stock,Snode:s.nodes.find(n=>n.kind==="S").remaining,actions:s.actions};
});
test("R2","minimum-remaining-one-synthetic-valid-shaped-boundary",{F:8,remaining:0,actions:7},()=>{
 // With even fixed nodes this odd boundary is not reachable by normal
 // actions; explicit synthetic conserved state checks the min rule only.
 const x=req(),s=clone(x.initial());s.player={x:3,y:2};s.stock.F=7;s.nodes.find(n=>n.kind==="F").remaining=1;
 const n=next(x,assertConserved(s),GF);return{F:n.stock.F,remaining:n.nodes.find(q=>q.kind==="F").remaining,actions:n.actions};
});
test("R2","node-remains-blocking-even-empty",true,()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GF,GF,GS]);
 invalids(x,s,[N,build("dewCup",3,1)]);a.equal(s.nodes.length,2);return true;
});
test("R3","build-dew-deducts-exact-recipe",{F:0,S:0,actions:7,buildings:1},()=>{
 const x=req(),s=act(x,x.initial(),[DC]);return{...s.stock,actions:s.actions,buildings:s.buildings.length};
});
test("R3","reject-insufficient-or-invalid-build",true,()=>{
 const x=req(),s=x.initial();invalids(x,s,[SH,PL,build("other",1,2),build("dewCup",0,0),build("dewCup",2,2),build("dewCup",3,1),build("dewCup",2.5,2),build("dewCup",7,2)]);return true;
});
test("R3","blocks-building-and-no-overlap",true,()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GS,W,DC]);
 invalids(x,s,[S,DC]);a.equal(s.buildings.length,1);
 const t=act(x,s,[E]);invalids(x,t,[build("dewCup",2,2)]);return true;
});
test("R3","dismantle-once-full-refund",{F:2,S:1,actions:6,buildings:0},()=>{
 const x=req(),s=act(x,x.initial(),[DC,dis(2,3)]);invalids(x,s,[dis(2,3)]);return{...s.stock,actions:s.actions,buildings:s.buildings.length};
});
test("R3","dismantle-nonadjacent-rejected",true,()=>{
 const x=req(),s=act(x,x.initial(),[DC,E]);invalids(x,s,[dis(2,3),dis(3,1),dis(99,2)]);return true;
});
test("R3","each-material-conserved-through-build-gather-demolition",true,()=>{
 const x=req();let s=act(x,x.initial(),[E,GF,GF,GS,W,SH,DC]);stock(s,1,0);resource(s,"F",2);resource(s,"S",2);
 s=act(x,s,[dis(2,3)]);stock(s,3,1);a.equal(s.buildings.length,1);assertConserved(s);return true;
});
test("R4","exact-eight-actions-no-auto-night",{day:1,actions:0,vitality:8,ledger:0},()=>{
 const x=req(),s=act(x,x.initial(),[E,W,E,W,E,W,E,W]);invalids(x,s,[E,DC,GF,dis(2,3)]);return{day:s.day,actions:s.actions,vitality:s.vitality,ledger:s.ledger.length};
});
test("R4","manual-end-free-next-day-resets-quota",{day:2,actions:8,vitality:5},()=>{
 const x=req(),s=act(x,x.initial(),[E,W,E,W,E,W,E,W,END]);ledgers(s,[night(1,8,0,5,0,0,5)]);return{day:s.day,actions:s.actions,vitality:s.vitality};
});
test("R4","early-end-with-unused-actions",{day:2,actions:8,vitality:5},()=>{
 const x=req(),s=act(x,x.initial(),[END]);return{day:s.day,actions:s.actions,vitality:s.vitality};
});
test("R4","all-malformed-actions-identity",{rejected:15},()=>{
 const x=req(),s=x.initial(),bad=[null,undefined,1,"MOVE",[],{}, {type:"move",dx:1,dy:0},{type:"UNKNOWN"},{type:"MOVE",dx:0,dy:1.5},{type:"GATHER"},{type:"BUILD"},{type:"DISMANTLE"},dis(1,2),{type:"GATHER",x:"3",y:1},{type:"BUILD",kind:"constructor",x:1,y:2}];
 invalids(x,s,bad);return{rejected:bad.length};
});
test("R5","promised-day1-before-and-after-night",{before:{F:1,S:0,Fnode:2,Snode:2,actions:1},after:{day:2,vitality:7,actions:8,ledger:L1}},()=>{
 const x=req(),b=act(x,x.initial(),routeD1);stock(b,1,0);resource(b,"F",2);resource(b,"S",2);a.deepEqual(b.player,camp);
 a.deepEqual(sorted(b.buildings),sorted([{kind:"shelter",x:1,y:2},{kind:"dewCup",x:2,y:3}]));
 const n=next(x,b,END);ledgers(n,[L1]);return{before:{...b.stock,Fnode:2,Snode:2,actions:b.actions},after:{day:n.day,vitality:n.vitality,actions:n.actions,ledger:n.ledger[0]}};
});
test("R5","promised-day2-before-and-after-night",{before:{F:1,S:0,Fnode:0,Snode:0,actions:3},after:{day:3,vitality:7,actions:8,ledger:L2}},()=>{
 const x=req(),b=act(x,x.initial(),[...routeD1,END,...routeD2]);stock(b,1,0);resource(b,"F",0);resource(b,"S",0);a.equal(b.buildings.length,3);a.deepEqual(b.player,camp);
 const n=next(x,b,END);ledgers(n,[L1,L2]);return{before:{...b.stock,Fnode:0,Snode:0,actions:b.actions},after:{day:n.day,vitality:n.vitality,actions:n.actions,ledger:n.ledger[1]}};
});
test("R5","promised-full-three-night-victory",{day:3,vitality:7,actions:8,ended:true,won:true,F:1,S:0,ledger:[L1,L2,L3]},()=>{
 const x=req(),n=wonRoute(x);return{day:n.day,vitality:n.vitality,actions:n.actions,ended:n.ended,won:n.won,...n.stock,ledger:n.ledger};
});
test("R5","no-buildings-two-nights-death",{day:2,vitality:0,actions:8,ended:true,won:false,ledger:[night(1,8,0,5,0,0,5),night(2,5,2,0,0,0,0)]},()=>{
 const x=req(),s=act(x,x.initial(),[END,END]);return{day:s.day,vitality:s.vitality,actions:s.actions,ended:s.ended,won:s.won,ledger:s.ledger};
});
test("R5","weather-protection-is-camp-neighbor-not-player-location",{day:3,vitality:2,ledger:[night(1,8,0,5,0,0,5),night(2,5,0,2,0,0,2)]},()=>{
 const x=req(),s=act(x,x.initial(),[...routeD1,E,END,END]);a.deepEqual(s.player,{x:3,y:2});return{day:s.day,vitality:s.vitality,ledger:s.ledger};
});
test("R5","distant-shelter-does-not-protect-camp-rain",{vitality:0,won:false,ledger:night(2,5,2,0,0,0,0)},()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GF,GS,build("shelter",4,2),W,END,END]);return{vitality:s.vitality,won:s.won,ledger:s.ledger[1]};
});
test("R5","dry-extra-kills-before-plant-heal",{day:3,vitality:0,ended:true,ledger:night(3,4,3,0,0,0,0)},()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GS,W,PL,END,E,GF,GS,W,SH,END,END]);
 return{day:s.day,vitality:s.vitality,ended:s.ended,ledger:s.ledger[2]};
});
test("R5","two-dew-cups-not-stacked",{vitality:7,ledger:night(1,8,0,5,2,0,7)},()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GS,W,build("dewCup",1,2),DC,END]);return{vitality:s.vitality,ledger:s.ledger[0]};
});
test("R5","two-planters-not-stacked",{vitality:6,ledger:night(1,8,0,5,0,1,6)},()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GS,GS,W,build("planter",1,2),PL,END]);return{vitality:s.vitality,ledger:s.ledger[0]};
});
test("R5","healing-order-and-cap-alternative-valid-route",{day:3,vitality:8,won:true,ledger:[night(1,8,0,5,2,1,8),night(2,8,0,5,2,1,8),night(3,8,0,5,2,1,8)]},()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GS,W,DC,PL,END,E,GF,GF,GS,W,SH,END,END]);return{day:s.day,vitality:s.vitality,won:s.won,ledger:s.ledger};
});
test("R5","survive-three-nights-but-missing-shelter-loses",{day:3,vitality:6,ended:true,won:false},()=>{
 const x=req(),s=act(x,x.initial(),[E,GF,GS,W,DC,PL,END,END,END]);return{day:s.day,vitality:s.vitality,ended:s.ended,won:s.won};
});
test("R5","victory-does-not-require-player-at-camp",{day:3,vitality:4,won:true,actions:7},()=>{
 const x=req(),s=act(x,x.initial(),[...routeD1,END,...routeD2,END,E,END]);return{day:s.day,vitality:s.vitality,won:s.won,actions:s.actions};
});
test("R6","terminal-lock-loss-and-win",true,()=>{
 const x=req(),loss=act(x,x.initial(),[END,END]),win=wonRoute(x);
 for(const s of [loss,win])invalids(x,s,[E,W,N,S,GF,GS,DC,dis(1,2),END,null,{type:"UNKNOWN"}]);
 return true;
});
test("R6","restart-active-loss-and-win",true,()=>{
 const x=req(),states=[act(x,x.initial(),[E,GF]),act(x,x.initial(),[END,END]),wonRoute(x)];
 for(const s of states){const n=next(x,s,RESTART);a.deepEqual(snap(n),fresh())}return true;
});
test("R6","freeze-input-fork-determinism",true,()=>{
 const x=req(),s=freezeDeep(x.initial()),east=next(x,s,E),west=next(x,s,W);
 a.deepEqual(snap(s),fresh());a.deepEqual(east.player,{x:3,y:2});a.deepEqual(west.player,{x:1,y:2});
 const t=freezeDeep(east),u=next(x,t,GF);a.equal(t.stock.F,2);a.equal(u.stock.F,4);a.deepEqual(snap(wonRoute(x)),snap(wonRoute(x)));return true;
});
test("R6","null-or-nonstate-does-not-crash",true,()=>{
 const x=req();for(const s of [null,undefined,0,"bad"])a.strictEqual(x.step(s,END),s);return true;
});
test("R6","long-fixed-mixed-conservation",true,()=>{
 const x=req();let seed=20261228;
 const candidates=[E,W,N,S,GF,GS,SH,DC,PL,dis(1,2),dis(2,3),dis(2,1),END,{type:"UNKNOWN"}];
 for(let branch=0;branch<10;branch++){
  let s=x.initial();
  for(let k=0;k<60;k++){
   seed=(seed*1664525+1013904223)>>>0;const action=candidates[seed%candidates.length],before=clone(s),n=x.step(s,action);
   a.deepEqual(clone(s),before);assertConserved(n);s=n;
   if(s.ended)s=next(x,s,RESTART);
  }
 }
 return true;
});
test("R7","CommonJS",true,()=>{req();return true});
if(!skipGlobal)test("R7","browser-global-module-not-rendered-ui",true,()=>{
 const g=vm.createContext({});vm.runInContext(fs.readFileSync(target,"utf8"),g,{timeout:2000});const x=req(g.CloudIsland);
 const s=wonRoute(x);a.equal(s.won,true);a.equal(s.vitality,7);return true;
});
for(const [k,v] of Object.entries(matrix))console.log(k+" "+v.passed+"/"+v.total+" "+(v.failed?"FAIL":"PASS"));
const pass=records.filter(x=>x.pass).length;console.log("SUMMARY "+pass+"/"+records.length+" "+(pass===records.length?"PASS":"FAIL"));
const report={schema:"15394-independent-logic-v1",target:path.relative(root,target).replaceAll("\\","/"),node:process.version,sourceSha256:fs.existsSync(target)?crypto.createHash("sha256").update(fs.readFileSync(target)).digest("hex"):null,summary:{total:records.length,passed:pass,failed:records.length-pass},rules:matrix,cases:records,limits:"Real browser R7 UI/role/pack separately; synthetic odd remainder test explicitly labeled; not official acceptance."};
if(jsonPath)fs.writeFileSync(jsonPath,JSON.stringify(report,null,2)+"\n");
process.exitCode=pass===records.length?0:1;
