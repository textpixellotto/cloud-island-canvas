"use strict";
// Presentation only. The CloudIsland engine in core.js is the single business-rule source.
const core=window.CloudIsland;
const $=id=>document.getElementById(id),canvas=$("island");let ctx=canvas.getContext("2d",{alpha:false,willReadFrequently:true});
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
function shade(x,y,w,h,a,b){const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function ring(x,y,rx,ry,c,w=1){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.stroke()}
function cloud(x,y,s=1){ 
 const c=shade(x-40*s,y-25*s,0,50*s,"#ffffff","#b4d8d8"); 
 ctx.save();ctx.globalAlpha=.78;ellipse(x,y,54*s,15*s,c);circle(x-27*s,y-6*s,18*s,c);circle(x-5*s,y-15*s,23*s,c);circle(x+20*s,y-8*s,18*s,c);ctx.restore();
}
function seed(x,y,i){return ((Math.sin(x*29.33+y*91.7+i*17.15)*43758.5453)%1+1)%1}
function grass(x,y,k){
 const green=["#e8e9a3","#a0c582","#558e78","#b8d491"][k%4];
 line(x,y,x-3,y-5,green,1.5);line(x,y,x,y-7,green,1.5);line(x,y,x+4,y-4,green,1.5);
}
function stone(x,y,s,c="#708e9e"){
 poly([[x-s,y],[x-s*.6,y-s*.7],[x+s*.2,y-s],[x+s,y-s*.3],[x+s*.65,y+s*.25]],c);
 poly([[x-s,y],[x-s*.6,y-s*.7],[x+s*.2,y-s],[x+s*.1,y-s*.2]],"#c2cfce");
 poly([[x+s*.1,y-s*.2],[x+s*.2,y-s],[x+s,y-s*.3],[x+s*.65,y+s*.25]],"#78949b");
}
function tree(x,y,s){
 ellipse(x+7*s,y+3*s,31*s,10*s,"#274f4940");
 poly([[x-6*s,y],[x-3*s,y-48*s],[x+5*s,y-48*s],[x+8*s,y]],shade(x,y-50*s,10*s,40*s,"#9a744d","#584e3e"));
 line(x,y-19*s,x-12*s,y-39*s,"#76583e",4*s);line(x+3*s,y-24*s,x+15*s,y-43*s,"#76583e",3*s);
 for(const [dx,dy,r] of [[-14,-36,20],[12,-37,21],[-1,-50,23],[0,-30,24]]){
  circle(x+dx*s,y+dy*s,r*s,shade(x+dx*s-r*s,y+dy*s-r*s,r*s*1.6,r*s*1.9,"#8aba65","#307c60"));
  ellipse(x+(dx-5)*s,y+(dy-8)*s,r*s*.62,r*s*.39,"#d1db8b66");
 }
 for(const [dx,dy] of [[-17,-39],[16,-42],[-2,-59],[4,-31],[-9,-24]])ellipse(x+dx*s,y+dy*s,4*s,2*s,"#b8d17d");
}
function drawCamp(x,y){
 ellipse(x+47,y+66,38,20,"#9cba83");ellipse(x+47,y+64,34,16,"#d8ca91");ring(x+47,y+64,35,17,"#779a74",2);
 // Original campsite details: stone hearth and expedition pennant.
 ellipse(x+49,y+56,18,9,"#695f50");ellipse(x+49,y+54,10,5,"#554c40");
 for(let i=0;i<9;i++){let a=i*Math.PI*2/9;ellipse(x+49+Math.cos(a)*17,y+55+Math.sin(a)*7,4.8,3.7,"#c0c2ae");}
 line(x+42,y+58,x+54,y+52,"#af7e4d",4);line(x+43,y+52,x+55,y+58,"#8c613f",4);
 poly([[x+48,y+54],[x+42,y+44],[x+49,y+31],[x+54,y+46],[x+57,y+50]],"#d87849");
 poly([[x+48,y+53],[x+46,y+45],[x+51,y+39],[x+54,y+50]],"#ffe5a1");
 line(x+22,y+65,x+22,y+24,"#6b6651",3);circle(x+22,y+23,3,"#e8cf86");
 poly([[x+24,y+26],[x+44,y+29],[x+35,y+35],[x+24,y+39]],"#f1b85f");
 ellipse(x+73,y+66,8,4,"#779b77");round(x+68,y+54,10,11,2,"#997850");line(x+68,y+58,x+78,y+58,"#d6ad6b",2);
 tag("营地",x,y,"#596e49");
}
function tag(s,x,y,c){
 ctx.save();ctx.font="700 12px Segoe UI, Microsoft YaHei, sans-serif";const w=ctx.measureText(s).width+14;round(x+47-w/2,y+77,w,16,6,"#fbf2d9e8");label(s,x+47-w/2+7,y+89,12,c,"700");ctx.restore();
}
function amount(s,x,y,c){round(x+7,y+5,37,18,6,"#fff5d8");label(s,x+12,y+18,12,c,"700")}
function drawF(x,y,n){
 if(n>0){tree(x+48,y+69,.89);tree(x+72,y+69,.42);ellipse(x+18,y+66,8,3,"#a0bd73");}
 else {ellipse(x+48,y+66,23,8,"#66926d");round(x+36,y+46,24,20,5,"#82623f");ellipse(x+48,y+46,13,5,"#dfbb7b");ring(x+48,y+46,8,3,"#b38456");ring(x+48,y+46,4,1.5,"#b38456");poly([[x+43,y+65],[x+22,y+71],[x+38,y+58]],"#8d6b48");}
 amount("F "+n,x,y,"#407357");tag(n?"纤木":"耗尽",x,y,"#407357");
}
function drawS(x,y,n){
 ellipse(x+48,y+68,35,11,"#426d6550");
 if(n>0){stone(x+34,y+61,14);stone(x+58,y+62,18);poly([[x+26,y+54],[x+41,y+23],[x+55,y+29],[x+62,y+59],[x+44,y+70]],shade(x+30,y+23,30,45,"#d6f3e9","#78c1ce"));poly([[x+41,y+23],[x+45,y+43],[x+44,y+70],[x+26,y+54]],"#c7e0db");poly([[x+41,y+23],[x+55,y+29],[x+62,y+59],[x+45,y+43]],"#8db4c4");line(x+42,y+26,x+31,y+50,"#fffae3",2);poly([[x+45,y+43],[x+62,y+59],[x+44,y+70]],"#6fa2ab");line(x+44,y+48,x+44,y+64,"#eff7de",1);circle(x+38,y+38,1.4,"#fffbe4");line(x+36,y+38,x+40,y+38,"#fffbe4",1);stone(x+71,y+67,8);}
 else{stone(x+34,y+65,10);stone(x+52,y+68,8);stone(x+68,y+65,6)}
 amount("S "+n,x,y,"#486b83");tag(n?"云石":"耗尽",x,y,"#486b83");
}
function drawBuilding(x,y,kind){
 ellipse(x+50,y+68,34,12,"#345f4c40");
 if(kind==="shelter"){
  poly([[x+20,y+48],[x+59,y+46],[x+76,y+54],[x+76,y+68],[x+34,y+72],[x+20,y+64]],"#9e7552");
  round(x+32,y+40,37,29,3,shade(x+32,y+40,30,25,"#f0dbac","#bc9b6d"));
  poly([[x+14,y+45],[x+37,y+19],[x+66,y+17],[x+84,y+44],[x+49,y+48]],"#8a5250");
  poly([[x+14,y+45],[x+37,y+19],[x+49,y+48]],"#cb805d");
  poly([[x+37,y+19],[x+66,y+17],[x+84,y+44],[x+49,y+48]],shade(x+40,y+18,30,27,"#db9a65","#9a594a"));
  for(let i=0;i<5;i++)line(x+42+i*6,y+22,x+54+i*6,y+43,"#754d44",1);for(let i=0;i<3;i++){line(x+40+i*4,y+26+i*7,x+71+i*6,y+24+i*7,"#f1b47e70",1.4)}line(x+14,y+45,x+49,y+48,"#774c42",3);line(x+49,y+48,x+84,y+44,"#774c42",3);
  for(let i=0;i<3;i++)line(x+36,y+50+5*i,x+68,y+49+5*i,"#c0a176",1);
  round(x+57,y+51,10,18,3,"#42645e");rect(x+37,y+51,12,11,"#624f43");rect(x+39,y+53,8,7,"#ffd783");line(x+43,y+52,x+43,y+61,"#95704b",1);round(x+56,y+69,15,3,1,"#b79b6e");line(x+32,y+48,x+32,y+68,"#856e4f",2);line(x+69,y+47,x+69,y+68,"#856e4f",2);circle(x+64,y+61,1.7,"#eed095");line(x+36,y+62,x+50,y+62,"#8b6a4a",2);round(x+23,y+63,8,6,2,"#ad7452");for(let k=0;k<3;k++)circle(x+24+k*3,y+62,2,"#7ea36c");
 }else if(kind==="dewCup"){
  ellipse(x+47,y+69,21,8,"#7b9788");round(x+43,y+42,9,23,2,"#bba07a");ellipse(x+47,y+65,16,4,"#d9bf92");
  poly([[x+21,y+34],[x+73,y+34],[x+60,y+54],[x+34,y+54]],shade(x+21,y+32,48,22,"#c6dfd7","#6096a3"));
  ellipse(x+47,y+33,27,8,"#e5eee2");ellipse(x+47,y+34,22,5,"#599eac");ellipse(x+44,y+33,12,2,"#c9eee3");
  poly([[x+47,y+12],[x+40,y+23],[x+47,y+29],[x+54,y+23]],"#bce0e3");line(x+46,y+15,x+42,y+22,"#fff9eb",1.7);
 }else if(kind==="planter"){
  poly([[x+16,y+45],[x+79,y+45],[x+72,y+69],[x+23,y+70]],shade(x+16,y+45,55,25,"#d6a36d","#8e674e"));
  poly([[x+16,y+45],[x+25,y+38],[x+73,y+38],[x+79,y+45]],"#dfb480");ellipse(x+47,y+44,27,5,"#665640");
  line(x+24,y+53,x+74,y+53,"#efc68c",2);line(x+25,y+64,x+70,y+64,"#775442",2);
  for(const dx of [28,47,63]){line(x+dx,y+46,x+dx,y+24,"#376f56",3);ellipse(x+dx-6,y+29,8,4.5,"#83af66");ellipse(x+dx+6,y+34,8,5,"#60995f");circle(x+dx,y+22,4,"#e9b96b");circle(x+dx,y+22,1.6,"#af6c4c")}
 }
 tag(names[kind]||kind,x,y,"#596e49");
}
function drawPlayer(x,y){
 ellipse(x+49,y+72,16,6,"#254a4777");line(x+43,y+60,x+40,y+72,"#3f5456",6);line(x+52,y+60,x+57,y+72,"#3f5456",6);
 round(x+36,y+39,24,25,9,shade(x+36,y+39,20,25,"#569e9b","#285d68"));round(x+31,y+44,9,18,4,"#b98353");
 line(x+57,y+44,x+63,y+53,"#568d8c",7);circle(x+63,y+54,3.8,"#e8b78c");circle(x+47,y+33,13,"#e4b58b");
 round(x+35,y+25,24,10,5,"#3b666a");ellipse(x+47,y+28,17,5,"#64949a");ellipse(x+45,y+22,10,7,"#8fb1a6");line(x+37,y+27,x+53,y+27,"#314f59",2);
 circle(x+51,y+35,2,"#31434b");circle(x+55,y+35,1.6,"#31434b");line(x+49,y+40,x+53,y+40,"#a96752",1.4);
 round(x+38,y+48,17,4,2,"#e7ba6a");line(x+45,y+49,x+45,y+61,"#d7a45b",2);round(x+32,y+47,5,10,2,"#e4b37c");line(x+35,y+48,x+38,y+56,"#8e5e42",2);ellipse(x+40,y+72,5,2,"#364c52");ellipse(x+58,y+72,5,2,"#364c52");line(x+51,y+22,x+54,y+25,"#d9d8a8",1.2);line(x+50,y+27,x+54,y+27,"#e7ba6a",2);
}
function terrain(x,y){
 if(pos(CAMP,x,y))return"营地";
 const node=state?.nodes.find(n=>pos(n,x,y));if(node)return node.kind+" 节点 · 余"+node.remaining;
 const b=state?.buildings.find(p=>pos(p,x,y));if(b)return names[b.kind]||b.kind;
 return"空格";
}
function petal(x,y,c){
 for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ellipse(x+Math.cos(a)*2.4,y+Math.sin(a)*1.9,2.3,1.7,c)}
 circle(x,y,1.5,"#d49c4d");
}
function grassTuft(x,y,s=1){
 for(const [dx,dy] of [[-8,-9],[-4,-14],[1,-16],[5,-12],[8,-7]]){line(x,y,x+dx*s,y+dy*s,"#467c5d",1.9*s);line(x+1,y-3,x+dx*s,y+dy*s,"#8daf68",1*s)}
 ellipse(x,y,9*s,3*s,"#8cbb7240");
}
function meadow(x,y,s=1,flowers=false){
 ellipse(x+2*s,y+3*s,26*s,9*s,"#456c4842");ellipse(x-3*s,y-1*s,24*s,9*s,shade(x-25*s,y-10*s,45*s,20*s,"#d5dc8a","#83b16c"));
 for(const [dx,dy,q] of [[-16,1,.72],[-4,-3,.95],[9,1,.8],[18,-2,.5]])grassTuft(x+dx*s,y+dy*s,q*s);
 if(flowers){petal(x-15*s,y-5*s,"#f9e3a6");petal(x+8*s,y-8*s,"#f2c7a9");petal(x+16*s,y-1*s,"#fff2c8")}
}
function terrainDetail(bx,by,x,y,h){
 let q=seed(x,y,88),r=seed(x,y,7),edge=x===0||x===W-1||y===0||y===H-1;
 const py=by+(h<85?22:35),cx=bx+25+seed(x,y,5)*38;
 if(edge){
   if(q<.4)meadow(cx,py+3*r,.68+r*.3,true);
   else if(q<.72){meadow(cx,py,.65+r*.3,false);stone(cx+15,py+10,6,"#8b9f85");stone(cx-14,py+12,4,"#8b9f85")}
   else{ellipse(cx,py+6,20,8,"#365f4b40");stone(cx-8,py+1,13,"#849d8a");stone(cx+9,py+7,10,"#9fa787");grassTuft(cx+19,py+11,.65)}
 }else if(q>.64){meadow(bx+19,by+20,.54,true)}
 else if(q>.40){ellipse(bx+73,by+62,13,5,"#84a96a66");for(let i=0;i<3;i++)petal(bx+62+i*8,by+55+i%2*4,"#f9e2a8")}
}
function cloudIsland(x,y,s){
 ctx.save();ctx.globalAlpha=.66;
 ellipse(x,y+5*s,51*s,11*s,"#467e8044");poly([[x-43*s,y-2*s],[x-19*s,y+19*s],[x+8*s,y+29*s],[x+37*s,y+8*s]],shade(x-45*s,y-5*s,72*s,35*s,"#b59b76","#648a87"));
 ellipse(x,y-4*s,44*s,10*s,shade(x-44*s,y-18*s,88*s,24*s,"#b4d3a2","#689e88"));ellipse(x-7*s,y-8*s,28*s,6*s,"#d1dfa877");ctx.restore();
}
function shoreDetail(){
 // Decorative edge flora/wall textures are outside logical occupied tiles.
 for(let i=0;i<27;i++){let x=55+i*24,y=512+seed(i,2,2)*24;line(x,y,x+12,y-4,"#d7bd8c44",1.5);if(i%3===0)line(x+7,y+4,x+18,y-1,"#304e4b44",2)}
 for(let i=0;i<16;i++){const x=52+i*42;ellipse(x,53,10+seed(i,3,2)*5,3,"#d7dd96");ellipse(x,55,8,2,"#6eaa70")}
}
const landCache=new Map();
function organicPatch(x,y,rx,ry,color,n=0){
 ctx.fillStyle=color;ctx.beginPath();const pts=[];for(let i=0;i<18;i++){let a=i*Math.PI*2/18,r=.88+seed(n,i,33)*.18;pts.push([x+rx*r*Math.cos(a),y+ry*r*Math.sin(a)])};for(let i=0;i<pts.length;i++){let p=pts[i],q=pts[(i+1)%pts.length],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(i===0)ctx.moveTo(mx,my);else ctx.quadraticCurveTo(p[0],p[1],mx,my)}ctx.closePath();ctx.fill();
}
function landTexture(weather,night){
 const key=weather+":"+night;if(landCache.has(key))return landCache.get(key);
 const c=document.createElement("canvas");c.width=760;c.height=550;const old=ctx;ctx=c.getContext("2d",{alpha:true});
 try{
  const cold=weather==="rain"||night,dry=weather==="dry";
  rect(0,0,760,550,shade(0,0,760,520,cold?"#b4cba0":dry?"#ded39a":"#dde6a7",cold?"#59887e":dry?"#879a64":"#6fa174"));
  let rad=ctx.createRadialGradient(220,108,12,220,108,390);rad.addColorStop(0,"#fff2bb88");rad.addColorStop(.62,"#efdc9625");rad.addColorStop(1,"#245c4930");rect(0,0,760,550,rad);
  let patches=[[96,134,115,45],[260,105,109,41],[600,172,108,66],[115,433,78,75],[592,446,120,70],[523,327,90,60],[311,464,134,49]];
  for(let i=0;i<patches.length;i++){let [x,y,rx,ry]=patches[i];organicPatch(x,y,rx+8,ry+8,"#457d6028",i+2);organicPatch(x-4,y-9,rx*.82,ry*.82,"#a7c77b42",i+2);organicPatch(x-13,y-17,rx*.54,ry*.62,"#e5e6a32b",i+2);}
  // Natural footpaths: broad shallow shading first, then warm compacted earth.
  ctx.lineCap="round";ctx.lineJoin="round";
  function footpath(points){for(const [w,col] of [[30,"#6e955c55"],[25,"#c5bd79"],[19,"#e3d398"],[11,"#dbc48a55"]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.stroke()}}
  footpath([[X+1.5*T,Y+2.5*T],[X+1.9*T,Y+2.47*T],[X+2.5*T,Y+2.5*T],[X+3.06*T,Y+2.53*T],[X+3.5*T,Y+2.5*T]]);
  footpath([[X+2.5*T,Y+1.5*T],[X+2.47*T,Y+2.04*T],[X+2.5*T,Y+2.5*T],[X+2.55*T,Y+2.95*T],[X+2.5*T,Y+3.5*T]]);
  for(let i=0;i<2200;i++){
   const x=40+seed(i,23,7)*688,y=52+seed(i,41,8)*450,shadeId=i%4,w=.55+seed(i,9,3)*1.45;
   ctx.fillStyle=["#40684c26","#fbf2bd55","#487c5440","#e4d99844"][shadeId];ctx.fillRect(Math.floor(x),Math.floor(y),w,w*.66);
   if(i%6===0){ctx.strokeStyle=i%2?"#527e5350":"#edf2bd70";ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-1.8,y-3.5);ctx.stroke()}
  }
  // Hand-painted contour strokes around small rolling meadow patches.
  for(let i=0;i<36;i++){let x=65+seed(i,2,13)*620,y=80+seed(i,4,4)*402;ctx.strokeStyle=i%2?"#487d5628":"#f3e7ad4a";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-14,y);ctx.quadraticCurveTo(x,y-3,x+15,y+1);ctx.stroke()}
 }finally{ctx=old}landCache.set(key,c);return c;
}
function spriteScale(fn,x,y,s,...args){ctx.save();ctx.translate(x+47,y+47);ctx.scale(s,s);ctx.translate(-x-47,-y-47);fn(x,y,...args);ctx.restore()}
function draw(showPlayer=true){
 if(!state){rect(0,0,760,550,"#deece6");round(38,45,684,448,18,"#eff6e9");label("Starter · 业务核心待实现",78,118,30,"#46766c");label("实现 core.js 的 initial / step 后即可在原地图操作。",78,175,17,"#547970");return}
 const weather=spec?.weather?.find(w=>w.day===state.day)?.kind||(["clear","rain","dry"][state.day-1]||"clear");
 const rain=weather==="rain",dry=weather==="dry",night=state.ended;
 const colors=night?["#253c59","#759ba8"]:rain?["#557284","#a6b9be"]:dry?["#c89971","#f4d8a6"]:["#6aabaa","#e6e7bc"];
 rect(0,0,760,550,shade(0,0,0,550,...colors));
 if(rain){for(let i=0;i<44;i++){let xx=seed(i,5,1)*760,yy=seed(i,7,2)*530;line(xx,yy,xx-8,yy+15,"#dae8e644",1.4)}}
 else{circle(698,37,night?14:24,night?"#deeedc":"#fff1bd");if(night)circle(706,30,12,colors[0]);for(let i=0;i<12&&night;i++)circle(24+i*58,12+seed(i,2,0)*31,1.5,"#eef4dc")}
 cloudIsland(24,42,.62);cloudIsland(738,275,.60);cloud(12,124,.88);cloud(742,190,.74);cloud(14,391,.85);cloud(732,443,.95);cloud(70,530,.35);cloud(700,537,.45);
 // A thick floating land mass, sculpted sides and a waterfall. The logical map remains a rectangular 7×5 board.
 ellipse(380,540,318,9,"#274d5a38");
 poly([[36,466],[62,514],[133,531],[208,524],[289,541],[382,531],[462,545],[570,523],[677,528],[722,472]],"#4b7268");
 poly([[37,479],[59,512],[122,534],[160,525],[206,537],[234,529],[291,546],[316,532],[363,542],[408,537],[440,549],[486,533],[522,538],[587,525],[633,532],[701,512],[725,489]],shade(40,480,0,66,"#996e53","#445f5a"));
 for(let i=0;i<20;i++){const xx=55+i*34,yy=515+seed(i,2,3)*20;poly([[xx,484],[xx+31,484],[xx+16,yy],[xx+5,yy+5]],i%2?"#ad9270":"#806b57");line(xx+4,yy-6,xx+18,yy-2,"#c7ac7855",2)}
 poly([[620,506],[650,506],[647,536],[652,548],[624,550],[627,530]],shade(620,505,30,45,"#b0e8de","#6cacbe"));line(632,509,634,546,"#d8f6e8",3);line(642,512,640,544,"#daefde",1.5);shoreDetail();
 round(X-13,Y-10,W*T+26,H*T-13,22,"#466d5d");round(X-9,Y-7,W*T+18,H*T-16,18,"#b6ca84");
 const grd=shade(42,50,0,470,rain?"#80a98a":dry?"#b8bf79":"#bed189",rain?"#5c8f81":dry?"#9eae69":"#83a674");
 round(X-4,Y-4,W*T+8,H*T-22,15,grd);ctx.save();ctx.beginPath();ctx.roundRect(X-4,Y-4,W*T+8,H*T-22,15);ctx.clip();ctx.drawImage(landTexture(weather,night),0,0);ctx.restore();
 // The subtle orthogonal lattice is always legible and the original pointer coordinate mapping is unchanged.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const bx=X+x*T,by=Y+y*T;
  const cellH=y===H-1?T-30:T; if((x+y)%2===0)round(bx+1,by+1,T-2,cellH-2,7,"#edf5cb09");
  ctx.strokeStyle="#365d5055";ctx.lineWidth=1;ctx.setLineDash([2,6]);ctx.beginPath();ctx.roundRect(bx+1,by+1,T-2,cellH-2,7);ctx.stroke();ctx.setLineDash([]);
  const openTile=!pos(CAMP,x,y)&&!state.nodes.some(n=>pos(n,x,y))&&!state.buildings.some(n=>pos(n,x,y));if(openTile){terrainDetail(bx,by,x,y,cellH)}
  if(pos(CAMP,x,y)||Math.abs(x-CAMP.x)+Math.abs(y-CAMP.y)===1){ellipse(bx+47,by+47,43,23,"#e5d0a16a");ellipse(bx+47,by+45,36,18,"#e9ddb160");}
 }
 for(let x=0;x<W;x++)label(x,X+x*T+43,Y-14,12,"#f9f8df");
 for(let y=0;y<H;y++)label(y,X-24,Y+y*T+51,12,"#f9f8df");
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const bx=X+x*T,by=Y+y*T;
  const node=state.nodes.find(n=>pos(n,x,y)),b=state.buildings.find(n=>pos(n,x,y));
  if(pos(CAMP,x,y))spriteScale(drawCamp,bx,by,1.13);
  if(node?.kind==="F")spriteScale(drawF,bx,by,1.14,node.remaining);else if(node?.kind==="S")spriteScale(drawS,bx,by,1.14,node.remaining);
  if(b)spriteScale(drawBuilding,bx,y===H-1?by-20:by,y===H-1?1.08:1.17,b.kind);
  if(showPlayer&&pos(state.player,x,y))spriteScale(drawPlayer,bx,y===H-1?by-20:by,1.24);
  if(pos(selected,x,y)){
   ctx.lineWidth=3;ctx.strokeStyle="#fff3b2";ctx.beginPath();ctx.roundRect(bx+3,by+3,T-6,(y===H-1?T-30:T)-6,8);ctx.stroke();
   ctx.lineWidth=1.5;ctx.strokeStyle="#28594e";ctx.beginPath();ctx.roundRect(bx+6,by+6,T-12,(y===H-1?T-30:T)-12,6);ctx.stroke();
   for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1]])circle(bx+(dx?T-7:7),by+(dy?(y===H-1?T-30:T)-7:7),3,"#fdf0b2");
  }
 }
 // Header is outside the interactive grid; no decorative overlays intercept inputs.
 round(45,6,174,27,13,"#204e52ce");label("云岛 · D"+state.day+" / "+(spec?.days||3),59,25,15,"#fff6d1","700");
 round(562,6,150,27,13,"#204e52ce");label(night?(state.won?"守岛成功":"守岛结束"):(weathers[weather]||weather),579,25,15,"#fff6d1","700");
 if(night){round(242,6,276,27,13,state.won?"#477b58":"#864c46");label(state.won?"第三夜结束 · 新的家园":"守岛未达成 · 可重开",264,25,15,"#fff7d8","700")}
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
 updateGuidance();draw();
 canvas.setAttribute("aria-label",state?"云岛地图。玩家 ("+state.player.x+","+state.player.y+")；目标 ("+selected.x+","+selected.y+")，"+terrain(selected.x,selected.y)+"。方向键移动，点击网格选择目标。":"Starter 地图，业务核心待实现。");
}
function perform(ev){
 if(!state||typeof core?.step!=="function"){setStatus("Starter：请先实现业务核心。","bad");return}
 const before=state;state=core.step(before,ev);
 if(state===before){animateAction(before,state,ev,true);setStatus("操作未执行：请检查目标、相邻关系、资源或当日额度。经营状态未改变。","bad");render();return}
 if(ev.type==="RESTART"){cancelEffect();selected={x:CAMP.x,y:CAMP.y};render();setStatus("已重开，所有三日初始状态恢复。");return}
 render();animateAction(before,state,ev,false);
 if(ev.type==="END_DAY"){const a=state.ledger.at(-1);
 setStatus("第 "+a.day+" 夜：活力 "+a.before+" → "+a.afterHeal+"，额外天气伤 "+a.weatherExtra+"，露水 +"+a.dewHeal+"，种植 +"+a.plantHeal+"。"+(state.ended?(state.won?" 营地安稳，胜利！":" 本轮失败。"):""),state.ended?(state.won?"good":"bad"):"")}
 else setStatus(({MOVE:"移动成功",GATHER:"采集成功",BUILD:"建造成功",DISMANTLE:"拆除成功"})[ev.type]+"；当日余动作 "+state.actions+"。");
 if(state.ended)$("restart").focus();
}
function select(x,y){if(!state||state.ended)return;selected={x,y};cancelEffect();render()}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let o=document.createElement("option");o.value=x+","+y;$("target").append(o)}
$("target").addEventListener("change",()=>{const [x,y]=$("target").value.split(",").map(Number);select(x,y)});
canvas.addEventListener("pointerup",e=>{
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*760/r.width,y=(e.clientY-r.top)*550/r.height;
 const bx=Math.floor((x-X)/T),by=Math.floor((y-Y)/T);
 if(bx>=0&&by>=0&&bx<W&&by<H&&y<Y+H*T-30){select(bx,by);canvas.focus({preventScroll:true})}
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
/* R4 visual-only effects. Core and the authoritative canvas do not depend on animation. */
const fxCanvas=$("island-fx"),fx=fxCanvas.getContext("2d"),motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
let animId=0,animSerial=0;
function cancelEffect(){if(animId)cancelAnimationFrame(animId);animId=0;fx.clearRect(0,0,760,550);fxCanvas.hidden=true;fxCanvas.dataset.effect="idle"}
motionPreference.addEventListener?.("change",()=>{if(motionPreference.matches)cancelEffect()});
function updateGuidance(){
 const objs=["shelter","dewCup","planter"];let count=0;for(const k of objs){const done=!!state?.buildings.some(b=>b.kind===k&&Math.abs(b.x-CAMP.x)+Math.abs(b.y-CAMP.y)===1);$("objective-"+k).classList.toggle("complete",done);if(done)count++}
 $("objective-progress").textContent=count+" / 3";const hint=$("next-hint");
 if(!state){hint.textContent="业务待实现。请按题面完成核心后探索小岛。";return}
 if(state.ended){hint.textContent=state.won?"三日建设与生存目标完成。可重开探索另一条路线。":"本轮已经结束。查看夜间记录，调整资源与防护后再试。";return}
 if(state.actions<=0){hint.textContent="今天的动作已用完。可以免费结束本日。";return}
 const distance=Math.abs(selected.x-state.player.x)+Math.abs(selected.y-state.player.y),node=state.nodes.find(n=>pos(n,selected.x,selected.y)),b=state.buildings.find(n=>pos(n,selected.x,selected.y));
 if(distance!==1){hint.textContent="先移动到目标的正交相邻格。选择目标本身不耗动作。";return}
 if(node){hint.textContent=node.remaining>0?"目标有可采资源；每次最多2份，成功扣1动作。":"该节点已耗尽，但仍占用此格。";return}
 if(b){hint.textContent="目标已有建筑，拆除可返还一次完整配方。";return}
 if(pos(CAMP,selected.x,selected.y)){hint.textContent="营地可以进入，不可建造；营地相邻建筑才满足目标。";return}
 const cost=spec?.recipes?.[$("building-kind").value];
 hint.textContent=cost&&state.stock.F>=cost.F&&state.stock.S>=cost.S?"当前空格可建造，所选配方库存足够。":"库存不足，先采集资源再建造。";
}
$("building-kind").addEventListener("change",updateGuidance);
function animationAvatar(x,y){let old=ctx;ctx=fx;try{spriteScale(drawPlayer,x,y,1.24)}finally{ctx=old}}
function effectText(msg,x,y,alpha=1){fx.save();fx.globalAlpha=alpha;fx.font="700 15px Segoe UI, Microsoft YaHei,sans-serif";fx.textAlign="center";fx.lineJoin="round";fx.lineWidth=4;fx.strokeStyle="#224a4b";fx.strokeText(msg,x,y);fx.fillStyle="#fff0c2";fx.fillText(msg,x,y);fx.restore()}
function animateAction(before,after,ev,invalid=false){
 cancelEffect();if(motionPreference.matches||!state)return;
 const type=invalid?"invalid":ev.type,dur=type==="MOVE"?220:type==="END_DAY"?520:430;
 const move=type==="MOVE",weather=type==="END_DAY";
 const target=move||weather?after.player:{x:ev.x??selected.x,y:ev.y??selected.y};
 const px=X+target.x*T+47,py=Y+target.y*T+(target.y===H-1?36:51);
 const base=document.createElement("canvas");base.width=760;base.height=550;
 if(move){draw(false);base.getContext("2d").drawImage(canvas,0,0);draw(true)}
 fxCanvas.hidden=false;fxCanvas.dataset.effect=type;fxCanvas.dataset.serial=String(++animSerial);
 const start=performance.now();
 function frame(now){
  let t=Math.min(1,(now-start)/dur),ease=t*t*(3-2*t),alpha=1-t;
  fx.clearRect(0,0,760,550);fxCanvas.dataset.phase=t.toFixed(3);
  if(move){
   fx.drawImage(base,0,0);let ix=before.player.x+(after.player.x-before.player.x)*ease,iy=before.player.y+(after.player.y-before.player.y)*ease,x=X+ix*T,y=Y+iy*T-20*Math.max(0,iy-(H-2));
   fx.save();for(let i=0;i<3;i++){fx.globalAlpha=alpha*(.28-i*.06);fx.fillStyle="#f8ecd0";fx.beginPath();fx.ellipse(x+47-i*3,y+71+i*2,7-i,3,0,0,Math.PI*2);fx.fill()}fx.restore();
   animationAvatar(x,y-Math.sin(t*Math.PI)*6);
  }else if(weather){
   fx.fillStyle="rgba("+(after.ended?(after.won?"124,199,109":"203,129,99"):"33,59,78")+","+(.29*Math.sin(t*Math.PI))+")";fx.fillRect(0,0,760,550);
   const wk=spec?.weather?.find(w=>w.day===after.day)?.kind;
   if(wk==="rain"&&!after.ended){fx.strokeStyle="rgba(226,246,245,"+(.6*alpha)+")";fx.lineWidth=2;for(let i=0;i<20;i++){let xx=(i*73+now*.15)%770,yy=(i*31+now*.45)%550;fx.beginPath();fx.moveTo(xx,yy);fx.lineTo(xx-8,yy+22);fx.stroke()}}
   if(after.ended&&after.won){for(let i=0;i<20;i++){fx.fillStyle=i%2?"#f7d888":"#91d5b3";fx.globalAlpha=alpha;fx.fillRect(100+(i*67)%580,55+((i*39+now*.15)%330),5,9)}fx.globalAlpha=1}
   effectText(after.ended?(after.won?"守岛成功":"守岛结束"):"第 "+after.day+" 日",380,62+12*t,Math.sin(t*Math.PI));
  }else{
   fx.strokeStyle=invalid?"rgba(255,151,123,"+alpha+")":"rgba(255,226,125,"+alpha+")";fx.lineWidth=3;fx.beginPath();fx.ellipse(px,py,13+26*ease,8+18*ease,0,0,Math.PI*2);fx.stroke();
   for(let i=0;i<7;i++){let a=i*Math.PI*2/7;fx.fillStyle=i%2?"#fff1ad":"#e1a76e";fx.globalAlpha=alpha;fx.beginPath();fx.arc(px+Math.cos(a)*(10+28*ease),py+Math.sin(a)*(8+18*ease),2.5,0,Math.PI*2);fx.fill()}fx.globalAlpha=1;
   const f=after.stock.F-before.stock.F,s=after.stock.S-before.stock.S;
   effectText(invalid?"未执行 · 不耗动作":type==="GATHER"?"+"+(f||s)+" "+(f?"F":"S"):type==="BUILD"?"建造完成":type==="DISMANTLE"?"已返还材料":"",px,Math.max(22,py-16-22*ease),alpha);
  }
  if(t<1)animId=requestAnimationFrame(frame);else cancelEffect();
 }
 animId=requestAnimationFrame(frame);
}
render();setStatus(state?"准备就绪。选择目标格，按资源与天气合理安排动作。":"Starter：界面可用，业务核心等待实现。");
if(document.fonts)document.fonts.ready.then(()=>{draw();document.documentElement.dataset.renderReady="yes"});else document.documentElement.dataset.renderReady="yes";
