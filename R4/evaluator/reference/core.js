/* Cloud Island Cottage — original deterministic, peaceful survival-building rules. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  else root.CloudIsland = api;
})(globalThis, function () {
  'use strict';

  function deepFreeze(v) {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) {
      for (const child of Object.values(v)) deepFreeze(child);
      Object.freeze(v);
    }
    return v;
  }
  // The public spec contains only input constants, not a winning action path.
  const SPEC = deepFreeze({
    width:7,height:5,camp:{x:2,y:2},
    initialStock:{F:2,S:1},initialVitality:8,maxVitality:8,
    actionsPerDay:8,days:3,
    nodes:[{kind:'F',x:3,y:1,remaining:6},{kind:'S',x:3,y:3,remaining:4}],
    recipes:{
      shelter:{F:3,S:2},
      dewCup:{F:2,S:1},
      planter:{F:2,S:2}
    },
    weather:[
      {day:1,kind:'clear',extra:0,protectedBy:null},
      {day:2,kind:'rain',extra:2,protectedBy:'shelter'},
      {day:3,kind:'dry',extra:3,protectedBy:'dewCup'}
    ]
  });
  function getSpec(){return SPEC}

  function initial(){
    return {
      day:1,player:{...SPEC.camp},stock:{...SPEC.initialStock},
      vitality:SPEC.initialVitality,actions:SPEC.actionsPerDay,
      nodes:SPEC.nodes.map(n=>({...n})),buildings:[],
      ended:false,won:false,ledger:[]
    };
  }
  const coord = (x,y) => Number.isInteger(x) && Number.isInteger(y) &&
    x>=0 && x<SPEC.width && y>=0 && y<SPEC.height;
  const same = (a,b) => a.x===b.x && a.y===b.y;
  const adjacent = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1;
  const nodeAt = (s,p) => s.nodes.find(n=>same(n,p));
  const buildingAt = (s,p) => s.buildings.find(b=>same(b,p));
  const isEmpty = (s,p) => !same(p,SPEC.camp) && !nodeAt(s,p) && !buildingAt(s,p);
  const knownRecipe = k => typeof k==='string' && Object.hasOwn(SPEC.recipes,k);
  function validState(s){
    return !!s && typeof s==='object' && s.player && coord(s.player.x,s.player.y) &&
      s.stock && typeof s.stock.F==='number' && typeof s.stock.S==='number' &&
      Number.isInteger(s.day) && s.day>=1 && s.day<=SPEC.days &&
      Number.isFinite(s.vitality) && Number.isInteger(s.actions) &&
      Array.isArray(s.nodes) && Array.isArray(s.buildings) && Array.isArray(s.ledger);
  }
  function move(s,a){
    if(!Number.isInteger(a.dx)||!Number.isInteger(a.dy)||Math.abs(a.dx)+Math.abs(a.dy)!==1) return s;
    const p={x:s.player.x+a.dx,y:s.player.y+a.dy};
    if(!coord(p.x,p.y) || nodeAt(s,p) || buildingAt(s,p))return s;
    return {...s,player:p,actions:s.actions-1};
  }
  function gather(s,p){
    const n=nodeAt(s,p);
    if(!n || n.remaining<=0)return s;
    const taken=Math.min(2,n.remaining),stock={...s.stock,[n.kind]:s.stock[n.kind]+taken};
    return {...s,stock,actions:s.actions-1,
      nodes:s.nodes.map(other=>other===n?{...n,remaining:n.remaining-taken}:other)};
  }
  function build(s,p,kind){
    if(!knownRecipe(kind) || !isEmpty(s,p))return s;
    const c=SPEC.recipes[kind];
    if(s.stock.F<c.F||s.stock.S<c.S)return s;
    return {...s,actions:s.actions-1,stock:{F:s.stock.F-c.F,S:s.stock.S-c.S},
      buildings:[...s.buildings,{kind,x:p.x,y:p.y}]};
  }
  function dismantle(s,p){
    const b=buildingAt(s,p);
    if(!b)return s;
    const c=SPEC.recipes[b.kind];
    return {...s,actions:s.actions-1,stock:{F:s.stock.F+c.F,S:s.stock.S+c.S},
      buildings:s.buildings.filter(other=>other!==b)};
  }
  function endDay(s){
    const nearCamp=new Set(s.buildings.filter(b=>adjacent(b,SPEC.camp)).map(b=>b.kind));
    const today=SPEC.weather[s.day-1],before=s.vitality,baseDamage=3;
    const weatherExtra=today.protectedBy!==null&&nearCamp.has(today.protectedBy)?0:today.extra;
    const damage=baseDamage+weatherExtra,afterDamage=Math.max(0,before-damage);
    let dewHeal=0,plantHeal=0,afterHeal=afterDamage;
    // Zero is terminal immediately; no resurrection. Benefits count once per type.
    if(afterDamage>0&&same(s.player,SPEC.camp)){
      if(nearCamp.has('dewCup')){
        dewHeal=Math.min(2,SPEC.maxVitality-afterHeal);
        afterHeal+=dewHeal;
      }
      if(nearCamp.has('planter')){
        plantHeal=Math.min(1,SPEC.maxVitality-afterHeal);
        afterHeal+=plantHeal;
      }
    }
    const ledger=[...s.ledger,{day:s.day,before,baseDamage,weatherExtra,damage,
      afterDamage,dewHeal,plantHeal,afterHeal}];
    const ended=afterDamage===0||s.day===SPEC.days;
    const won=ended&&s.day===SPEC.days&&afterHeal>0&&
      nearCamp.has('shelter')&&nearCamp.has('dewCup')&&nearCamp.has('planter');
    // END_DAY is free; a terminal state retains its pre-night action balance.
    return {...s,vitality:afterHeal,ledger,ended,won,
      day:ended?s.day:s.day+1,actions:ended?s.actions:SPEC.actionsPerDay};
  }
  function step(s,a){
    if(!validState(s)||!a||typeof a!=='object'||Array.isArray(a))return s;
    if(a.type==='RESTART')return initial();
    if(s.ended)return s;
    if(a.type==='END_DAY')return endDay(s);
    if(s.actions<=0)return s;
    if(a.type==='MOVE')return move(s,a);
    if(!['GATHER','BUILD','DISMANTLE'].includes(a.type))return s;
    const p={x:a.x,y:a.y};
    if(!coord(p.x,p.y)||!adjacent(s.player,p))return s;
    if(a.type==='GATHER')return gather(s,p);
    if(a.type==='BUILD')return build(s,p,a.kind);
    return dismantle(s,p);
  }
  return Object.freeze({initial,step,getSpec});
});
