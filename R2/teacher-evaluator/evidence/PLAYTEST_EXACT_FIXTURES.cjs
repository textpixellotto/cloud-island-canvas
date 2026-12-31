'use strict';
const a=require('node:assert/strict');
const c=require('../reference/core.js');
const E={type:'MOVE',dx:1,dy:0},W={type:'MOVE',dx:-1,dy:0},F={type:'GATHER',x:3,y:1},S={type:'GATHER',x:3,y:3},END={type:'END_DAY'};
const SH={type:'BUILD',kind:'shelter',x:1,y:2},DC={type:'BUILD',kind:'dewCup',x:2,y:3},PL={type:'BUILD',kind:'planter',x:2,y:1},DCD={type:'BUILD',kind:'dewCup',x:4,y:2};
function run(actions){let s=c.initial();for(const v of actions){const n=c.step(s,v);a.notStrictEqual(n,s,JSON.stringify(v));s=n}return s}
function terminal(s){return {day:s.day,vitality:s.vitality,ended:s.ended,won:s.won,actions:s.actions,ledger:s.ledger}}
const baseD1=[E,F,F,S,W,SH,DC,END];
const distant=run([E,F,F,S,W,SH,E,DCD,END,END,END]);
a.deepEqual(terminal(distant),{day:3,vitality:0,ended:true,won:false,actions:8,ledger:[
{day:1,before:8,baseDamage:3,weatherExtra:0,damage:3,afterDamage:5,dewHeal:0,plantHeal:0,afterHeal:5},
{day:2,before:5,baseDamage:3,weatherExtra:0,damage:3,afterDamage:2,dewHeal:0,plantHeal:0,afterHeal:2},
{day:3,before:2,baseDamage:3,weatherExtra:3,damage:6,afterDamage:0,dewHeal:0,plantHeal:0,afterHeal:0}]});
console.log('PASS PLAYTEST E07 distant dewCup does not protect dry night',JSON.stringify(terminal(distant)));
const death=run([E,F,S,W,DC,PL,E,END,W,END]);
a.deepEqual(terminal(death),{day:2,vitality:0,ended:true,won:false,actions:7,ledger:[
{day:1,before:8,baseDamage:3,weatherExtra:0,damage:3,afterDamage:5,dewHeal:0,plantHeal:0,afterHeal:5},
{day:2,before:5,baseDamage:3,weatherExtra:2,damage:5,afterDamage:0,dewHeal:0,plantHeal:0,afterHeal:0}]});
console.log('PASS PLAYTEST E08 rain death before adjacent two recovery structures can heal',JSON.stringify(terminal(death)));
const missing=run([...baseD1,END,END]);
a.deepEqual(terminal(missing),{day:3,vitality:5,ended:true,won:false,actions:8,ledger:[
{day:1,before:8,baseDamage:3,weatherExtra:0,damage:3,afterDamage:5,dewHeal:2,plantHeal:0,afterHeal:7},
{day:2,before:7,baseDamage:3,weatherExtra:0,damage:3,afterDamage:4,dewHeal:2,plantHeal:0,afterHeal:6},
{day:3,before:6,baseDamage:3,weatherExtra:0,damage:3,afterDamage:3,dewHeal:2,plantHeal:0,afterHeal:5}]});
console.log('PASS PLAYTEST E10 survival without planter still loses',JSON.stringify(terminal(missing)));
console.log('SUMMARY 3/3 PASS supplemental independent exact contract routes; not real browser');
