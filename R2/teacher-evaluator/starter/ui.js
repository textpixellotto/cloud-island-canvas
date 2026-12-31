"use strict";
// Presentation only. The CloudIsland engine in core.js is the single business-rule source.
const core=window.CloudIsland;
const $=id=>document.getElementById(id),canvas=$("island"),ctx=canvas.getContext("2d",{alpha:false});
const spec=typeof core?.getSpec==="function"?core.getSpec():null;
const W=spec?.width||7,H=spec?.height||5,CAMP=spec?.camp||{x:2,y:2},X=49,Y=57,T=94;
const names={shelter:"庇护所",dewCup:"露水杯",planter:"种植器"};
const weathers={clear:"晴朗",rain:"雨夜",dry:"干燥"};
const actions=["move-n","move-w","move-e","move-s","gather","dismantle","build","end-day"];
let state=typeof core?.initial==="function"?core.initial():null,selected={x:CAMP.x,y:CAMP.y};
const pos=(p,x,y)=>p&&p.x===x&&p.y===y;
function round(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function circle(x,y,r,c){ellipse(x,y,r,r,c)}
function line(x1,y1,x2,y2,c,w=3){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function poly(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function label(s,x,y,size=16,c="#315b57",weight="600"){ctx.fillStyle=c;ctx.font=weight+" "+size+"px Segoe UI, Microsoft YaHei, sans-serif";ctx.fillText(String(s),x,y)}
function cloud(x,y,s=1){ellipse(x,y,43*s,13*s,"#f4fbf3");circle(x-19*s,y-6*s,15*s,"#f4fbf3");circle(x+2*s,y-13*s,22*s,"#f4fbf3");circle(x+28*s,y-4*s,13*s,"#f4fbf3")}
function drawCamp(x,y){
 ellipse(x+47,y+68,35,11,"#a4ae75");
 circle(x+47,y+48,24,"#dfc387");circle(x+47,y+48,17,"#f8df9d");
 for(let i=0;i<7;i++){let a=i*Math.PI*2/7;circle(x+47+Math.cos(a)*23,y+48+Math.sin(a)*23,5,"#acb3a2")}
 rect(x+42,y+19,5,30,"#657f72");poly([[x+47,y+20],[x+68,y+23],[x+47,y+33]],"#d3a65d");
 label("营地",x+23,y+87,12,"#516d50");
}
function drawF(x,y,n){
 ellipse(x+48,y+70,27,8,"#7fa56e");
 if(n>0){round(x+39,y+40,12,24,3,"#926f4c");circle(x+44,y+37,18,"#548b5c");circle(x+32,y+44,15,"#5c9b65");circle(x+55,y+45,16,"#74ab68");circle(x+44,y+27,14,"#82b675")}
 else{round(x+36,y+42,22,20,5,"#8b7757");ellipse(x+47,y+42,11,5,"#d7bd88");ellipse(x+47,y+42,5,2,"#ae8b61")}
 round(x+9,y+9,36,18,5,"#f5f8e8");label("F "+n,x+14,y+22,12,"#497956");label(n?"纤木":"耗尽",x+24,y+86,12,"#526c54");
}
function drawS(x,y,n){
 ellipse(x+48,y+69,30,10,"#879b91");
 if(n>0){poly([[x+19,y+63],[x+25,y+38],[x+45,y+25],[x+67,y+39],[x+75,y+65]],"#95a8b9");
 poly([[x+25,y+38],[x+45,y+25],[x+50,y+47],[x+19,y+63]],"#bccbd0");poly([[x+50,y+47],[x+67,y+39],[x+75,y+65],[x+44,y+64]],"#778da5");circle(x+37,y+53,3,"#eff1e2")}
 else{poly([[x+22,y+65],[x+35,y+55],[x+51,y+66],[x+56,y+58],[x+70,y+67]],"#9ba6a2")}
 round(x+9,y+9,36,18,5,"#f2f8f6");label("S "+n,x+14,y+22,12,"#5b7890");label(n?"云石":"耗尽",x+24,y+86,12,"#526c54");
}
function drawBuilding(x,y,kind){
 ellipse(x+47,y+70,31,9,"#a0b190");
 if(kind==="shelter"){
  round(x+25,y+42,44,29,4,"#d8b67e");poly([[x+17,y+44],[x+47,y+19],[x+76,y+44]],"#a77d5d");
  poly([[x+17,y+44],[x+47,y+19],[x+49,y+44]],"#c09470");round(x+43,y+52,11,19,2,"#72938b");rect(x+29,y+51,8,8,"#f8df9a");
 }else if(kind==="dewCup"){
  poly([[x+26,y+34],[x+68,y+34],[x+61,y+65],[x+34,y+65]],"#84bfc0");ellipse(x+47,y+34,21,7,"#d3f0df");ellipse(x+47,y+34,16,4,"#6daeb1");
  poly([[x+47,y+17],[x+41,y+27],[x+47,y+32],[x+53,y+27]],"#7bbacb");rect(x+43,y+65,9,7,"#849f8f");
 }else if(kind==="planter"){
  round(x+18,y+47,57,22,5,"#b48c6c");rect(x+23,y+50,48,10,"#8a795e");
  for(const dx of [31,47,63]){line(x+dx,y+51,x+dx,y+30,"#4b8b5f",3);ellipse(x+dx-6,y+32,7,5,"#80bb79");ellipse(x+dx+6,y+38,7,5,"#679d68")}
 }
 label(names[kind]||kind,x+18,y+86,12,"#536e54");
}
function drawPlayer(x,y){
 ellipse(x+47,y+73,17,5,"#708e7d");
 round(x+33,y+43,28,27,8,"#4b9f9b");circle(x+47,y+36,13,"#e6bd90");poly([[x+34,y+33],[x+47,y+20],[x+61,y+33]],"#527a78");
 circle(x+51,y+37,2,"#3a5956");line(x+39,y+70,x+36,y+77,"#5a7a75",4);line(x+54,y+70,x+58,y+77,"#5a7a75",4);
}
function terrain(x,y){
 if(pos(CAMP,x,y))return"营地";
 const node=state?.nodes.find(n=>pos(n,x,y));if(node)return node.kind+" 节点 · 余"+node.remaining;
 const b=state?.buildings.find(p=>pos(p,x,y));if(b)return names[b.kind]||b.kind;
 return"空格";
}
function draw(){
 const grad=ctx.createLinearGradient(0,0,0,550);grad.addColorStop(0,"#d6eceb");grad.addColorStop(1,"#eaf2de");rect(0,0,760,550,grad);
 cloud(47,25,.72);cloud(716,24,.75);cloud(724,514,.9);cloud(43,519,.65);
 if(!state){round(38,45,684,448,18,"#eff6e9");label("Starter · 业务核心待实现",78,118,30,"#46766c");label("实现 core.js 的 initial / step 后即可在原地图操作。",78,175,17,"#547970");return}
 const weather=spec?.weather?.find(w=>w.day===state.day)?.kind||(["clear","rain","dry"][state.day-1]||"clear");
 if(weather==="rain"){for(let i=0;i<6;i++)line(495+i*19,8,490+i*19,20,"#89b9c4",2)}else if(weather==="dry")circle(660,19,11,"#e8bf6b");
 label("云岛 · D"+state.day+" / "+(spec?.days||3),184,29,19,"#486f69");label(weathers[weather]||weather,625,31,14,"#658075");
 round(X-12,Y-9,W*T+24,H*T+17,20,"#a1bfa0");round(X-9,Y+3,W*T+18,H*T+13,18,"#94ae87");
 for(let x=0;x<W;x++)label(x,X+x*T+43,Y-13,13,"#597d75");
 for(let y=0;y<H;y++)label(y,X-22,Y+y*T+51,13,"#597d75");
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const bx=X+x*T,by=Y+y*T,light=(x+y)%2===0;
  round(bx+2,by+2,T-4,T-4,8,light?"#cde2ad":"#c2d9a5");
  rect(bx+10,by+12,12,2,"#dbeac2");rect(bx+T-16,by+T-12,9,2,"#a8cb8f");
  const node=state.nodes.find(n=>pos(n,x,y)),b=state.buildings.find(n=>pos(n,x,y));
  if(pos(CAMP,x,y))drawCamp(bx,by);
  if(node?.kind==="F")drawF(bx,by,node.remaining);else if(node?.kind==="S")drawS(bx,by,node.remaining);
  if(b)drawBuilding(bx,by,b.kind);
  if(pos(state.player,x,y))drawPlayer(bx,by);
  if(pos(selected,x,y)){ctx.lineWidth=4;ctx.strokeStyle="#f4f5da";ctx.beginPath();ctx.roundRect(bx+3,by+3,T-6,T-6,8);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle="#427c78";ctx.beginPath();ctx.roundRect(bx+5,by+5,T-10,T-10,7);ctx.stroke()}
 }
}
function setStatus(msg,type=""){let p=$("status");p.textContent=msg;p.className="status"+(type?" "+type:"")}
function updateOptionLabels(){
 for(const opt of $("target").options){const [x,y]=opt.value.split(",").map(Number);opt.textContent="("+x+", "+y+") · "+terrain(x,y)}
 $("target").value=selected.x+","+selected.y;
}
function render(){
 $("day").textContent=state?.day??"—";$("vitality").textContent=state?.vitality??"—";$("actions").textContent=state?.actions??"—";
 $("stock-f").textContent=state?.stock.F??"—";$("stock-s").textContent=state?.stock.S??"—";
 $("player-pos").textContent=state?state.player.x+","+state.player.y:"—";
 const weather=state?(spec?.weather?.find(w=>w.day===state.day)?.kind||["clear","rain","dry"][state.day-1]):null;
 $("weather").textContent=weather?weathers[weather]||weather:"—";
 $("outcome").textContent=!state?"核心待实现":state.ended?(state.won?"云岛安稳 · 胜利":"活力不足或目标未达 · 失败"):"守岛进行中";
 $("outcome").className="badge"+(!state?" todo":state.ended?(state.won?" win":" loss"):"");
 $("node-f").textContent=state?state.nodes.find(n=>n.kind==="F")?.remaining??0:"—";$("node-s").textContent=state?state.nodes.find(n=>n.kind==="S")?.remaining??0:"—";
 $("selected-chip").textContent="目标 ("+selected.x+", "+selected.y+") · "+terrain(selected.x,selected.y);updateOptionLabels();
 let list=$("building-list");list.replaceChildren();const bs=state?.buildings||[];
 if(!bs.length){let li=document.createElement("li");li.textContent="尚未建造";list.append(li)}
 for(const b of bs){let li=document.createElement("li");li.textContent=(names[b.kind]||b.kind)+" · ("+b.x+", "+b.y+")";list.append(li)}
 const ld=state?.ledger||[];let jo=$("journal-body");jo.replaceChildren();$("night-count").textContent=ld.length+" / 3";
 if(!ld.length){let p=document.createElement("p");p.className="empty";p.textContent="结束一日后显示实际记录。";jo.append(p)}
 for(const b of ld){let div=document.createElement("div");div.className="night-row";div.dataset.day=String(b.day);
 let bold=document.createElement("b");bold.textContent="第 "+b.day+" 夜 · 活力 "+b.before+" → "+b.afterHeal;
 let p=document.createElement("p");p.textContent="基础伤 "+b.baseDamage+"｜天气额外 "+b.weatherExtra+"｜名义伤 "+b.damage+"｜扣后 "+b.afterDamage+"｜露水 +"+b.dewHeal+"｜种植 +"+b.plantHeal;
 div.append(bold,p);jo.append(div)}
 for(const id of actions)$(id).disabled=!state||!!state.ended;
 $("target").disabled=!state||!!state.ended;$("building-kind").disabled=!state||!!state.ended;
 draw();
 canvas.setAttribute("aria-label",state?"云岛地图。玩家 ("+state.player.x+","+state.player.y+")；目标 ("+selected.x+","+selected.y+")，"+terrain(selected.x,selected.y)+"。方向键移动，点击网格选择目标。":"Starter 地图，业务核心待实现。");
}
function perform(ev){
 if(!state||typeof core?.step!=="function"){setStatus("Starter：请先实现业务核心。","bad");return}
 const before=state;state=core.step(before,ev);
 if(state===before){setStatus("操作未执行：请检查目标、相邻关系、资源或当日额度。经营状态未改变。","bad");render();return}
 if(ev.type==="RESTART"){selected={x:CAMP.x,y:CAMP.y};render();setStatus("已重开，所有三日初始状态恢复。");return}
 render();
 if(ev.type==="END_DAY"){const a=state.ledger.at(-1);
 setStatus("第 "+a.day+" 夜：活力 "+a.before+" → "+a.afterHeal+"，额外天气伤 "+a.weatherExtra+"，露水 +"+a.dewHeal+"，种植 +"+a.plantHeal+"。"+(state.ended?(state.won?" 营地安稳，胜利！":" 本轮失败。"):""),state.ended?(state.won?"good":"bad"):"")}
 else setStatus(({MOVE:"移动成功",GATHER:"采集成功",BUILD:"建造成功",DISMANTLE:"拆除成功"})[ev.type]+"；当日余动作 "+state.actions+"。");
 if(state.ended)$("restart").focus();
}
function select(x,y){if(!state||state.ended)return;selected={x,y};render()}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let o=document.createElement("option");o.value=x+","+y;$("target").append(o)}
$("target").addEventListener("change",()=>{const [x,y]=$("target").value.split(",").map(Number);select(x,y)});
canvas.addEventListener("pointerup",e=>{
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*760/r.width,y=(e.clientY-r.top)*550/r.height;
 const bx=Math.floor((x-X)/T),by=Math.floor((y-Y)/T);
 if(bx>=0&&by>=0&&bx<W&&by<H){select(bx,by);canvas.focus({preventScroll:true})}
});
const moves={"move-n":[0,-1],"move-w":[-1,0],"move-e":[1,0],"move-s":[0,1]};
for(const [id,[dx,dy]] of Object.entries(moves))$(id).addEventListener("click",()=>perform({type:"MOVE",dx,dy}));
$("gather").addEventListener("click",()=>perform({type:"GATHER",...selected}));$("dismantle").addEventListener("click",()=>perform({type:"DISMANTLE",...selected}));
$("build").addEventListener("click",()=>perform({type:"BUILD",kind:$("building-kind").value,...selected}));$("end-day").addEventListener("click",()=>perform({type:"END_DAY"}));
$("restart").addEventListener("click",()=>{if(state)perform({type:"RESTART"});else setStatus("Starter：请先实现 core.js 的 initial / step。")});
document.addEventListener("keydown",e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|SELECT|TEXTAREA|BUTTON)$/i.test(document.activeElement?.tagName||""))return;
 const id=({arrowup:"move-n",w:"move-n",arrowleft:"move-w",a:"move-w",arrowdown:"move-s",s:"move-s",arrowright:"move-e",d:"move-e"})[e.key.toLowerCase()];
 if(id&&state&&!state.ended){e.preventDefault();const [dx,dy]=moves[id];perform({type:"MOVE",dx,dy})}
});
render();setStatus(state?"准备就绪。选择目标格，按资源与天气合理安排动作。":"Starter：界面可用，业务核心等待实现。");
if(document.fonts)document.fonts.ready.then(()=>{draw();document.documentElement.dataset.renderReady="yes"});else document.documentElement.dataset.renderReady="yes";
