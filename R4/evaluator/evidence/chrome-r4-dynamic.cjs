"use strict";
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||path.join(__dirname,'chrome-run-'+Date.now()));
assert.equal(path.dirname(out),__dirname);fs.mkdirSync(out);
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'cloud-island-chrome-'));
const executable='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const proc=spawn(executable,['--headless=new','--disable-gpu','--remote-debugging-port=0','--remote-debugging-address=127.0.0.1','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--window-size=1366,900','about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws,id=0;
const pending=new Map(),requests=[],errors=[],consoleErrors=[],results=[];
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
async function wait(f,label,limit=25000){let e,t=Date.now();while(Date.now()-t<limit){try{let x=await f();if(x)return x}catch(x){e=x}await sleep(60)}throw Error('Timeout '+label+' '+(e||''))}
function cdp(method,params={}){let n=++id;return new Promise((resolve,reject)=>{const t=setTimeout(()=>{pending.delete(n);reject(Error('CDP timeout '+method))},20000);pending.set(n,{resolve:x=>{clearTimeout(t);resolve(x)},reject:x=>{clearTimeout(t);reject(x)}});ws.send(JSON.stringify({id:n,method,params}))})}
async function evaluate(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value}
async function snap(){
 const s=await evaluate("(()=>{const d=id=>document.getElementById(id),c=d('island'),ctx=c.getContext('2d'),ints=t=>(t.match(/-?\\d+/g)||[]).map(Number);return {fields:['day','player-pos','stock-f','stock-s','vitality','actions','node-f','node-s'].map(k=>d(k).textContent),weather:d('weather').textContent,outcome:d('outcome').textContent,status:d('status').textContent,feedbackClass:d('status').className,selected:d('target').value,targetLabel:d('selected-chip').textContent,buildings:[...d('building-list').children].map(el=>el.textContent),ledger:[...d('journal-body').querySelectorAll('.night-row')].map(el=>{let a=ints(el.querySelector('b').textContent),z=ints(el.querySelector('p').textContent);return [a[0],a[1],...z,a[2]]}),disabled:['move-n','move-w','move-e','move-s','gather','dismantle','build','end-day','target','building-kind','restart'].map(k=>d(k).disabled),focus:document.activeElement.id||'',canvasSize:[c.width,c.height],pixels:Array.from({length:35},(_,i)=>{const x=i%7,y=Math.floor(i/7);return [[49+x*94+47,57+y*94+35],[49+x*94+47,57+y*94+51],[49+x*94+40,57+y*94+63]].map(([x,y])=>[...ctx.getImageData(x,y,1,1).data]);}),image:c.toDataURL(),viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.clientWidth],touchPoints:navigator.maxTouchPoints,url:location.href};})()");
 s.canvasSha=sha(s.image);s.canvasBytes=s.image.length;delete s.image;
 s.vector=s.fields.flatMap(t=>t.split(',').map(Number));return s;
}
const B=(name,x,y)=>name+' · ('+x+', '+y+')',shelter=B('庇护所',1,2),dew=B('露水杯',2,3),planter=B('种植器',2,1);
const INIT=[1,2,2,2,1,8,8,6,4];
const WIN='云岛安稳 · 胜利',LOSS='活力不足或目标未达 · 失败',ACTIVE='守岛进行中';
const N1=[1,8,3,0,3,5,2,0,7],N2=[2,7,3,0,3,4,2,1,7],N3=[3,7,3,0,3,4,2,1,7];
const weather=['晴朗','雨夜','干燥'];
function eq(a,v,bs=[],led=[],outcome=ACTIVE){
 assert.deepEqual(a.vector,v);assert.deepEqual(a.buildings,bs.length?bs:['尚未建造']);assert.deepEqual(a.ledger,led);assert.equal(a.outcome,outcome);
 assert.equal(a.weather,weather[v[0]-1]);assert.deepEqual(a.canvasSize,[760,550]);assert.ok(a.canvasBytes>9000);
 assert.deepEqual(a.disabled,[...Array(10).fill(outcome!==ACTIVE),false]);
 let f=v[3]+v[7],s=v[4]+v[8];
 for(let b of bs){if(b.startsWith('庇护所')){f+=3;s+=2}else if(b.startsWith('露水杯')){f+=2;s+=1}else if(b.startsWith('种植器')){f+=2;s+=2}else throw Error('Unknown structure '+b)}
 assert.equal(f,8);assert.equal(s,5);return a;
}
function pixelDelta(a,b){const x=a.pixels.flat(2),y=b.pixels.flat(2);assert.equal(x.length,y.length);return Math.max(...x.map((n,i)=>Math.abs(n-y[i])))}
function same(a,b){for(let k of ['vector','weather','outcome','buildings','ledger'])assert.deepEqual(a[k],b[k],k);assert.ok(pixelDelta(a,b)<=8,'stable interior sample RGB tolerance 8; no material tile change')}
async function shot(n){await sleep(80);let r=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false}),b=Buffer.from(r.data,'base64');assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');fs.writeFileSync(path.join(out,n+'.png'),b,{flag:'wx'});return{file:n+'.png',sha256:sha(b)}}
async function open(dir='reference'){const u=pathToFileURL(path.join(root,dir,'index.html')).href;await cdp('Page.navigate',{url:u});await wait(async()=>await evaluate('document.readyState==="complete" && document.documentElement.dataset.renderReady==="yes" && !!document.getElementById("actions")'),'local entry open');assert.equal(await evaluate('location.href'),u);return await snap()}
async function press(key,code,n,text,modifiers=0){await cdp('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:n,nativeVirtualKeyCode:n,modifiers,...(text?{text,unmodifiedText:text}:{})});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n,nativeVirtualKeyCode:n,modifiers})}
async function key(key,code,n,text){await press(key,code,n,text);return await snap()}
async function focus(target){let id=await evaluate('document.activeElement.id');for(let i=0;id!==target&&i<25;i++){await press('Tab','Tab',9);id=await evaluate('document.activeElement.id')}assert.equal(id,target)}
async function point(id,xFrac=.5,yFrac=.5,touch=false){const [x,y]=await evaluate("(()=>{let e=document.getElementById("+JSON.stringify(id)+");e.scrollIntoView({block:'center',inline:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width*"+xFrac+",r.y+r.height*"+yFrac+"]})()");
 if(touch){await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,radiusX:4,radiusY:4,force:1,id:0}]});await sleep(45);await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 else {await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await cdp('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x,y});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x,y})}
 await sleep(touch?160:25);return await snap();
}
async function cell(x,y,touch=false){let a=await point('island',(49+x*94+47)/760,(57+y*94+47)/550,touch);assert.equal(a.selected,x+','+y);return a}
async function choose(target,v){
 await focus(target);const opts=await evaluate("[...document.getElementById("+JSON.stringify(target)+").options].map(o=>o.value)");const n=opts.indexOf(v);assert.ok(n>=0,target+' option '+v);
 await press(' ','Space',32,' ');await press('Home','Home',36);for(let k=0;k<n;k++)await press('ArrowDown','ArrowDown',40);await press('Enter','Enter',13,'\r');await sleep(35);return await snap()
}
async function record(n,fn){const value=await fn();results.push({name:n,status:'PASS',...value});console.log(n+' PASS '+JSON.stringify(value))}
async function g(x,y,touch=false){await cell(x,y,touch);return point('gather',.5,.5,touch)}
async function b(kind,x,y,touch=false){if(await evaluate("document.getElementById('building-kind').value")!==kind)await choose('building-kind',kind);await cell(x,y,touch);return point('build',.5,.5,touch)}
async function normalMouse(beforeFinal=false){
 let z=eq(await point('move-e'),[1,3,2,2,1,8,7,6,4]);
 z=eq(await g(3,1),[1,3,2,4,1,8,6,4,4]);z=eq(await point('gather'),[1,3,2,6,1,8,5,2,4]);
 z=eq(await g(3,3),[1,3,2,6,3,8,4,2,2]);z=eq(await point('move-w'),[1,2,2,6,3,8,3,2,2]);
 z=eq(await b('shelter',1,2),[1,2,2,3,1,8,2,2,2],[shelter]);z=eq(await b('dewCup',2,3),[1,2,2,1,0,8,1,2,2],[shelter,dew]);
 z=eq(await point('end-day'),[2,2,2,1,0,7,8,2,2],[shelter,dew],[N1]);
 z=eq(await point('move-e'),[2,3,2,1,0,7,7,2,2],[shelter,dew],[N1]);
 z=eq(await g(3,1),[2,3,2,3,0,7,6,0,2],[shelter,dew],[N1]);z=eq(await g(3,3),[2,3,2,3,2,7,5,0,0],[shelter,dew],[N1]);
 z=eq(await point('move-w'),[2,2,2,3,2,7,4,0,0],[shelter,dew],[N1]);z=eq(await b('planter',2,1),[2,2,2,1,0,7,3,0,0],[shelter,dew,planter],[N1]);
 z=eq(await point('end-day'),[3,2,2,1,0,7,8,0,0],[shelter,dew,planter],[N1,N2]);
 if(beforeFinal)return z;
 z=eq(await point('end-day'),[3,2,2,1,0,7,8,0,0],[shelter,dew,planter],[N1,N2,N3],WIN);return z
}
(async()=>{try{
 const port=await wait(()=>{const f=path.join(profile,'DevToolsActivePort');if(fs.existsSync(f))return fs.readFileSync(f,'utf8').split(/\r?\n/)[0]},'fresh isolated profile');
 const target=await wait(async()=>{const r=await fetch('http://127.0.0.1:'+port+'/json/list');return(await r.json()).find(t=>t.type==='page'&&t.webSocketDebuggerUrl)},'local browser target');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,no)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',no,{once:true})});
 ws.addEventListener('message',evt=>{let m=JSON.parse(String(evt.data));if(m.id){let q=pending.get(m.id);if(q){pending.delete(m.id);if(m.error)q.reject(Error(JSON.stringify(m.error)));else q.resolve(m.result)}}else if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')consoleErrors.push(m.params.args.map(a=>a.description||a.value))});
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1366,height:900,deviceScaleFactor:1,mobile:false});await cdp('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 const version=await cdp('Browser.getVersion');console.log('BROWSER '+JSON.stringify(version));console.log('OS '+os.version()+' NODE '+process.version);
 let init;
 await record('P01-initial-offline-file-and-map',async()=>{init=eq(await open(),INIT);return{actual:init,shot:await shot('P01-start')}});
 await record('P02-nonadjacent-and-insufficient-reject',async()=>{let a=await g(3,1);same(init,a);assert.ok(a.feedbackClass.includes('bad'));let a2=await b('shelter',1,2);same(init,a2);assert.ok(a2.feedbackClass.includes('bad'));return{actual:a2,shot:await shot('P02-rejection')}});
 await record('P03-keyboard-east-blocked-node',async()=>{await focus('island');let a=eq(await key('ArrowRight','ArrowRight',39),[1,3,2,2,1,8,7,6,4]);assert.ok(pixelDelta(a,init)>20,'actual player pixel change');
 let bad=await key('ArrowUp','ArrowUp',38);same(a,bad);assert.ok(bad.feedbackClass.includes('bad'));bad=await key('ArrowDown','ArrowDown',40);same(a,bad);return{actual:bad,shot:await shot('P03-node-block')}});
 await record('P04-keyboard-target-and-gather-space',async()=>{let s=await choose('target','3,1');assert.equal(s.selected,'3,1');await focus('gather');let a=eq(await key(' ','Space',32,' '),[1,3,2,4,1,8,6,4,4]);await focus('gather');let b0=eq(await key('Enter','Enter',13,'\r'),[1,3,2,6,1,8,5,2,4]);return{actual:b0,shot:await shot('P04-gather')}});
 await record('P05-win-route-D1-build-and-weather',async()=>{eq(await g(3,3),[1,3,2,6,3,8,4,2,2]);eq(await point('move-w'),[1,2,2,6,3,8,3,2,2]);
 eq(await b('shelter',1,2),[1,2,2,3,1,8,2,2,2],[shelter]);let pre=eq(await b('dewCup',2,3),[1,2,2,1,0,8,1,2,2],[shelter,dew]);
 await focus('end-day');let a=eq(await key(' ','Space',32,' '),[2,2,2,1,0,7,8,2,2],[shelter,dew],[N1]);return{prior:pre,actual:a,shot:await shot('P05-rain-day2')}});
 await record('P06-building-block-and-D2-exhausted-nodes',async()=>{let before=await snap();let bad=await point('move-w');same(before,bad);assert.ok(bad.feedbackClass.includes('bad'));
 eq(await point('move-e'),[2,3,2,1,0,7,7,2,2],[shelter,dew],[N1]);eq(await g(3,1),[2,3,2,3,0,7,6,0,2],[shelter,dew],[N1]);
 let after=eq(await g(3,3),[2,3,2,3,2,7,5,0,0],[shelter,dew],[N1]);
 for(let id of ['move-n','move-s','gather']){let z=await point(id);same(after,z);assert.ok(z.feedbackClass.includes('bad'))}
 let a=eq(await point('move-w'),[2,2,2,3,2,7,4,0,0],[shelter,dew],[N1]);return{exhausted:after,actual:a,shot:await shot('P06-exhausted-map')}});
 await record('P07-win-route-D2-planter-rain-exempt',async()=>{let prior=eq(await b('planter',2,1),[2,2,2,1,0,7,3,0,0],[shelter,dew,planter],[N1]);
 let a=eq(await point('end-day'),[3,2,2,1,0,7,8,0,0],[shelter,dew,planter],[N1,N2]);return{prior,actual:a,shot:await shot('P07-dry-day3')}});
 await record('P08-win-route-third-night-and-lock',async()=>{let a=eq(await point('end-day'),[3,2,2,1,0,7,8,0,0],[shelter,dew,planter],[N1,N2,N3],WIN);assert.equal(a.focus,'restart');
 for(let id of ['move-e','gather','build','dismantle','end-day'])same(a,await point(id));
 return{actual:a,shot:await shot('P08-victory')}});
 await record('P09-keyboard-restart',async()=>{await focus('restart');let a=eq(await key('Enter','Enter',13,'\r'),INIT);return{actual:a}});
 await record('P10-no-build-rain-defeat-and-lock',async()=>{let d1=[1,8,3,0,3,5,0,0,5],d2=[2,5,3,2,5,0,0,0,0];
 eq(await point('end-day'),[2,2,2,2,1,5,8,6,4],[],[d1]);let a=eq(await point('end-day'),[2,2,2,2,1,0,8,6,4],[],[d1,d2],LOSS);same(a,await point('end-day'));same(a,await point('move-e'));return{actual:a,shot:await shot('P10-rain-failure')}});
 await record('P11-dismantle-refunds-once',async()=>{eq(await point('restart'),INIT);eq(await point('move-e'),[1,3,2,2,1,8,7,6,4]);eq(await g(3,1),[1,3,2,4,1,8,6,4,4]);eq(await g(3,3),[1,3,2,4,3,8,5,4,2]);eq(await point('move-w'),[1,2,2,4,3,8,4,4,2]);
 eq(await b('shelter',1,2),[1,2,2,1,1,8,3,4,2],[shelter]);let a=eq(await point('dismantle'),[1,2,2,4,3,8,2,4,2]);let bad=await point('dismantle');same(a,bad);assert.ok(bad.feedbackClass.includes('bad'));return{actual:bad,shot:await shot('P11-dismantle')}});
 await record('P12-eight-actions-limit-manual-end',async()=>{eq(await point('restart'),INIT);let a;
 for(let i=0;i<8;i++)a=eq(await point(i%2===0?'move-w':'move-e'),[1,i%2===0?1:2,2,2,1,8,7-i,6,4]);
 assert.equal(a.vector[0],1);let bad=await point('move-e');same(a,bad);assert.ok(bad.feedbackClass.includes('bad'));let before=await shot('P12-zero-actions');let b0=eq(await point('end-day'),[2,2,2,2,1,5,8,6,4],[],[[1,8,3,0,3,5,0,0,5]]);return{zero:a,actual:b0,shot:before}});
 await record('P13-dry-weather-extra-without-dew',async()=>{eq(await point('restart'),INIT);eq(await point('move-e'),[1,3,2,2,1,8,7,6,4]);eq(await g(3,1),[1,3,2,4,1,8,6,4,4]);eq(await g(3,3),[1,3,2,4,3,8,5,4,2]);eq(await point('move-w'),[1,2,2,4,3,8,4,4,2]);eq(await b('shelter',1,2),[1,2,2,1,1,8,3,4,2],[shelter]);
 const l=[[1,8,3,0,3,5,0,0,5],[2,5,3,0,3,2,0,0,2],[3,2,3,3,6,0,0,0,0]];
 eq(await point('end-day'),[2,2,2,1,1,5,8,4,2],[shelter],l.slice(0,1));eq(await point('end-day'),[3,2,2,1,1,2,8,4,2],[shelter],l.slice(0,2));let a=eq(await point('end-day'),[3,2,2,1,1,0,8,4,2],[shelter],l,LOSS);return{actual:a,shot:await shot('P13-dry-failure')}});
 await record('P14-offline-reload-full-committed-win',async()=>{eq(await point('restart'),INIT);eq(await point('move-e'),[1,3,2,2,1,8,7,6,4]);
 await cdp('Page.reload',{ignoreCache:true});let fresh=await wait(async()=>{if(!await evaluate('document.readyState==="complete" && document.documentElement.dataset.renderReady==="yes"'))return false;let a=await snap();return a.vector.join(',')===INIT.join(',')?a:false},'target-offline page reload resets state');
 eq(fresh,INIT);let a=await normalMouse();return{fresh,actual:a,shot:await shot('P14-offline-victory')}});
 await record('P18-alive-but-missing-structures-loss',async()=>{
 eq(await point('restart'),INIT);eq(await b('dewCup',2,3),[1,2,2,0,0,8,7,6,4],[dew]);
 const l=[[1,8,3,0,3,5,2,0,7],[2,7,3,2,5,2,2,0,4],[3,4,3,0,3,1,2,0,3]];
 eq(await point('end-day'),[2,2,2,0,0,7,8,6,4],[dew],l.slice(0,1));eq(await point('end-day'),[3,2,2,0,0,4,8,6,4],[dew],l.slice(0,2));
 const a=eq(await point('end-day'),[3,2,2,0,0,3,8,6,4],[dew],l,LOSS);return{actual:a,shot:await shot('P18-alive-missing-fail')}});
 await record('P19-off-camp-third-night-still-win',async()=>{
 eq(await point('restart'),INIT);const ready=await normalMouse(true);
 const a=eq(await point('move-e'),[3,3,2,1,0,7,7,0,0],[shelter,dew,planter],[N1,N2]);
 const last=[3,7,3,0,3,4,0,0,4];
 const fin=eq(await point('end-day'),[3,3,2,1,0,4,7,0,0],[shelter,dew,planter],[N1,N2,last],WIN);
 return{prior:a,actual:fin,shot:await shot('P19-off-camp-win')}});
 await record('P20-boundary-outside-rejected',async()=>{
 eq(await point('restart'),INIT);eq(await point('move-w'),[1,1,2,2,1,8,7,6,4]);
 const edge=eq(await point('move-w'),[1,0,2,2,1,8,6,6,4]);let a=await point('move-w');same(edge,a);assert.ok(a.feedbackClass.includes('bad'));
 return{actual:a,shot:await shot('P20-outside-rejected')}});
 await record('P21-lethal-dry-no-planter-revival',async()=>{
 eq(await point('restart'),INIT);eq(await point('move-e'),[1,3,2,2,1,8,7,6,4]);eq(await g(3,1),[1,3,2,4,1,8,6,4,4]);
 eq(await point('gather'),[1,3,2,6,1,8,5,2,4]);eq(await g(3,3),[1,3,2,6,3,8,4,2,2]);eq(await point('gather'),[1,3,2,6,5,8,3,2,0]);
 eq(await point('move-w'),[1,2,2,6,5,8,2,2,0]);eq(await b('shelter',1,2),[1,2,2,3,3,8,1,2,0],[shelter]);eq(await b('planter',2,1),[1,2,2,1,1,8,0,2,0],[shelter,planter]);
 const l=[[1,8,3,0,3,5,0,1,6],[2,6,3,0,3,3,0,1,4],[3,4,3,3,6,0,0,0,0]];
 eq(await point('end-day'),[2,2,2,1,1,6,8,2,0],[shelter,planter],l.slice(0,1));eq(await point('end-day'),[3,2,2,1,1,4,8,2,0],[shelter,planter],l.slice(0,2));
 let fin=eq(await point('end-day'),[3,2,2,1,1,0,8,2,0],[shelter,planter],l,LOSS);return{actual:fin,shot:await shot('P21-no-revival')}});

 await record('P15-touch-emulated-real-events-390x844',async()=>{
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});let fresh=eq(await open(),INIT);assert.deepEqual(fresh.viewport,[390,844]);assert.ok(fresh.scroll[0]<=fresh.scroll[1]+1);assert.ok(fresh.touchPoints>0);
  let a=eq(await point('move-e',.5,.5,true),[1,3,2,2,1,8,7,6,4]);assert.ok(pixelDelta(a,fresh)>20,'actual touch move pixel change');
  eq(await g(3,1,true),[1,3,2,4,1,8,6,4,4]);eq(await g(3,3,true),[1,3,2,4,3,8,5,4,2]);eq(await point('move-w',.5,.5,true),[1,2,2,4,3,8,4,4,2]);
  let end=eq(await b('shelter',1,2,true),[1,2,2,1,1,8,3,4,2],[shelter]);assert.ok(end.scroll[0]<=end.scroll[1]+1);return{actual:end,shot:await shot('P15-touch-narrow')}});
 await record('P16-touch-restart',async()=>{let a=eq(await point('restart',.5,.5,true),INIT);return{actual:a,shot:await shot('P16-touch-restart')}});
 await record('P17-starter-unimplemented-entry',async()=>{await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp('Emulation.setDeviceMetricsOverride',{width:1366,height:900,deviceScaleFactor:1,mobile:false});let a=await open('starter');
  assert.deepEqual(a.fields,Array(8).fill('—'));assert.equal(a.outcome,'核心待实现');assert.deepEqual(a.ledger,[]);assert.deepEqual(a.disabled,[...Array(10).fill(true),false]);return{actual:a,shot:await shot('P17-starter')}});
 async function clickNow(id,xFrac=.5,yFrac=.5){
  const [x,y]=await evaluate("(()=>{let e=document.getElementById("+JSON.stringify(id)+");e.scrollIntoView({block:'center',inline:'nearest'});let r=e.getBoundingClientRect();return [r.x+r.width*"+xFrac+",r.y+r.height*"+yFrac+"]})()");
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await cdp('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x,y});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x,y});
 }
 async function visual(){const a=await evaluate("(()=>{let c=document.getElementById('island-fx');return {kind:c.dataset.effect,phase:Number(c.dataset.phase||0),hidden:c.hidden,serial:c.dataset.serial||'',img:c.toDataURL(),hint:document.getElementById('next-hint').textContent,progress:document.getElementById('objective-progress').textContent}})()");a.sha256=sha(a.img);delete a.img;return a;}
 async function actualShot(n){let r=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false}),b=Buffer.from(r.data,'base64');fs.writeFileSync(path.join(out,n+'.png'),b,{flag:'wx'});return{file:n+'.png',sha256:sha(b)}}
 async function frames(kind,control,name){
  await clickNow(control); const a=await wait(async()=>{let v=await visual();return !v.hidden&&v.kind===kind&&v.phase>0&&v.phase<.90?v:false},kind+' active frame',1500);
  const first=await actualShot(name+'-frame1'); let b=await visual();
  if(b.hidden||b.kind!==kind||b.phase<=a.phase||b.sha256===a.sha256){b=await wait(async()=>{let v=await visual();return !v.hidden&&v.kind===kind&&v.phase>a.phase&&v.sha256!==a.sha256?v:false},kind+' next frame',1200)}
  assert.ok(b.phase>a.phase&&b.sha256!==a.sha256,kind+' different actual canvas frame');
  const second=await actualShot(name+'-frame2');
  const idle=await wait(async()=>{let v=await visual();return v.hidden&&v.kind==='idle'?v:false},kind+' effect settled',1500);
  return{a,b,idle,first,second,actual:await snap()};
 }
 await record('R4-D01-move-real-overlay-continuity',async()=>{eq(await open(),INIT);const r=await frames('MOVE','move-e','R4-MOVE');eq(r.actual,[1,3,2,2,1,8,7,6,4]);return r});
 await record('R4-D02-gather-resource-particles',async()=>{await cell(3,1);const r=await frames('GATHER','gather','R4-GATHER');eq(r.actual,[1,3,2,4,1,8,6,4,4]);return r});
 await record('R4-D03-build-demolish-objectives',async()=>{await g(3,3);await point('move-w');await choose('building-kind','shelter');await cell(1,2);let r=await frames('BUILD','build','R4-BUILD');eq(r.actual,[1,2,2,1,1,8,3,4,2],[shelter]);assert.equal(r.idle.progress,'1 / 3');let k=await frames('DISMANTLE','dismantle','R4-DISMANTLE');eq(k.actual,[1,2,2,4,3,8,2,4,2]);assert.equal(k.idle.progress,'0 / 3');return{build:r,dismantle:k}});
 await record('R4-D04-reduced-motion-and-state',async()=>{await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await wait(async()=>await evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"),'reduce media');eq(await open(),INIT);await clickNow('move-e');await sleep(55);let a=await visual();assert.equal(a.hidden,true);let m=eq(await snap(),[1,3,2,2,1,8,7,6,4]);await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});return{actual:m,visual:a,shot:await actualShot('R4-Reduced-motion')}});
 await record('R4-D05-weather-day-transition',async()=>{eq(await open(),INIT);const r=await frames('END_DAY','end-day','R4-WEATHER');eq(r.actual,[2,2,2,2,1,5,8,6,4],[],[[1,8,3,0,3,5,0,0,5]]);return r});
 const remote=requests.filter(u=>/^https?:/i.test(u));assert.equal(remote.length,0);assert.equal(errors.length,0);assert.equal(consoleErrors.length,0);
 const files={};for(let dir of ['reference','starter'])for(let n of ['index.html','style.css','ui.js','core.js'])files[dir+'/'+n]=sha(fs.readFileSync(path.join(root,dir,n)));
 for(let n of ['index.html','style.css','ui.js'])assert.equal(files['reference/'+n],files['starter/'+n]);assert.notEqual(files['reference/core.js'],files['starter/core.js']);
 const result={time:new Date().toISOString(),os:os.version(),browser:version,node:process.version,method:'real installed Chrome headless clean temporary profile, native CDP mouse/keyboard and Chrome CDP touch events with touch-emulation enabled, local file only, target offline emulation, 390x844 viewport emulation, no physical touch phone or account access',total:results.length,results,requests,remote,jsExceptions:errors,consoleErrors,files,script_sha256:sha(fs.readFileSync(__filename))};
 fs.writeFileSync(path.join(out,'ui-result.json'),JSON.stringify(result,null,2),{flag:'wx'});
 console.log('TOTAL '+results.length+'/'+results.length+' PASS; JS='+errors.length+' CONSOLE='+consoleErrors.length+' HTTP='+remote.length);
 }finally{if(ws&&ws.readyState===WebSocket.OPEN){try{await cdp('Browser.close')}catch{}ws.close()}else proc.kill()}
})().catch(e=>{console.error(e);process.exitCode=1;try{proc.kill()}catch{}});
