/* 无答案开发起始工程：只提供公开题面常量、模块接口和共享显示层。
 * 在这里独立实现 initial() 及 step(state, action)。
 * Do not import reference or the private grader. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.CloudIsland=api;
})(globalThis,function(){
 "use strict";
 const SPEC={
  width:7,height:5,camp:{x:2,y:2},initialStock:{F:2,S:1},
  initialVitality:8,maxVitality:8,actionsPerDay:8,days:3,
  nodes:[{kind:"F",x:3,y:1,remaining:6},{kind:"S",x:3,y:3,remaining:4}],
  recipes:{shelter:{F:3,S:2},dewCup:{F:2,S:1},planter:{F:2,S:2}},
  weather:[{day:1,kind:"clear",extra:0,protectedBy:null},{day:2,kind:"rain",extra:2,protectedBy:"shelter"},{day:3,kind:"dry",extra:3,protectedBy:"dewCup"}]
 };
 function getSpec(){return JSON.parse(JSON.stringify(SPEC));}
 function initial(){ // TODO: return the starting state per brief.md
  return null;
 }
 function step(state,action){ // TODO: independently implement legal actions and day/night transitions
  return state;
 }
 return {getSpec,initial,step};
});
