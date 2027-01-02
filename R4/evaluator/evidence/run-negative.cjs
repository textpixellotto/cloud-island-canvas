"use strict";
/* Deliberately wrong wrappers test grader discrimination. Never replace original. */
const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),cp=require("node:child_process"),a=require("node:assert/strict");
const root=path.resolve(__dirname,".."),core=path.join(root,"reference","core.js");
fs.mkdirSync(path.join(root,"integration"),{recursive:true});
const scratch=fs.mkdtempSync(path.join(root,"integration","negative-"));
const cases=[
 ["R1-diagonal","reject-diagonal-long-zero-and-node-obstacles",'step(s,k){if(s&&!s.ended&&k?.type==="MOVE"&&k.dx===1&&k.dy===1)return {...s,player:{x:s.player.x+1,y:s.player.y+1},actions:s.actions-1};return raw.step(s,k)}'],
 ["R2-gather-three","gather-fiber-exhaustion",'step(s,k){if(s&&!s.ended&&k?.type==="GATHER"&&s.actions>0){const idx=s.nodes.findIndex(n=>n.x===k.x&&n.y===k.y&&n.remaining>0&&Math.abs(n.x-s.player.x)+Math.abs(n.y-s.player.y)===1);if(idx>=0){const n=JSON.parse(JSON.stringify(s)),q=n.nodes[idx],amount=Math.min(3,q.remaining);q.remaining-=amount;n.stock[q.kind]+=amount;n.actions--;return n}}return raw.step(s,k)}'],
 ["R3-refund-twice","dismantle-once-full-refund",'step(s,k){if(s&&!s.ended&&k?.type==="DISMANTLE"&&k.x===2&&k.y===3&&!s.buildings.some(b=>b.x===2&&b.y===3))return {...s,stock:{F:s.stock.F+2,S:s.stock.S+1},actions:s.actions-1};return raw.step(s,k)}'],
 ["R4-auto-night","exact-eight-actions-no-auto-night",'step(s,k){const n=raw.step(s,k);return n!==s&&!n.ended&&n.actions===0&&k?.type!=="END_DAY"?raw.step(n,{type:"END_DAY"}):n}'],
 ["R5-revive-after-death","dry-extra-kills-before-plant-heal",'step(s,k){const n=raw.step(s,k);if(k?.type==="END_DAY"&&n.ended&&n.vitality===0&&s.buildings.some(b=>b.kind==="planter"))return {...n,ended:false,vitality:1};return n}'],
 ["R5-stacked-dew","two-dew-cups-not-stacked",'step(s,k){const n=raw.step(s,k);if(k?.type==="END_DAY"&&s.buildings.filter(b=>b.kind==="dewCup").length>1&&n.vitality>0){const z=JSON.parse(JSON.stringify(n));z.vitality=Math.min(8,n.vitality+2);return z}return n}'],
 ["R6-terminal-lock-broken","terminal-lock-loss-and-win",'step(s,k){if(s?.ended&&k?.type==="MOVE")return {...s,actions:s.actions-1};return raw.step(s,k)}'],
 ["R6-reset-stale","restart-active-loss-and-win",'step(s,k){if(s&&k?.type==="RESTART")return {...s};return raw.step(s,k)}'],
 ["R7-missing-spec","CommonJS",'getSpec:undefined']
];
const reports=[];
for(const [id,caseId,bad] of cases){
 const d=path.join(scratch,id);fs.mkdirSync(d);fs.writeFileSync(path.join(d,"core.js"),"const raw=require("+JSON.stringify(core)+");module.exports={...raw,"+bad+"};\n","utf8");
 const result=path.join(d,"result.json");
 const pr=cp.spawnSync(process.execPath,[path.join(root,"grader","verify.cjs"),d,"--skip-global","--json",result],{cwd:root,encoding:"utf8",maxBuffer:12*1024*1024});
 const j=JSON.parse(fs.readFileSync(result,"utf8"));const expectedFail=j.cases.find(c=>c.id===caseId);
 a.equal(pr.status,1);a.ok(expectedFail&&!expectedFail.pass,id+" should fail specifically "+caseId);
 reports.push({id,expectedFailure:caseId,exit:pr.status,summary:j.summary,observedFailure:expectedFail,allFailed:j.cases.filter(c=>!c.pass).map(({rule,id,error,expected,actual})=>({rule,id,error,expected,actual}))});
 console.log(id+" exit="+pr.status+" expected="+caseId+" actual=FAIL "+j.summary.passed+"/"+j.summary.total);
}
fs.writeFileSync(path.join(root,"evidence","INDEPENDENT_GRADE_NEGATIVE.json"),JSON.stringify({schema:"15394-independent-negative-v1",node:process.version,target:"original reference wrapped, behavior only",results:reports},null,2)+"\n");
console.log("FAULTS "+reports.length+"/"+cases.length+" DETECTED");
