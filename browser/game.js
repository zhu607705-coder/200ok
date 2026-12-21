'use strict';

// One late press, in simulation time. Releasing a tap should not erase it.
// Holding the key still repeats on its normal cooldown. The short lifetime
// prevents an old click coming out after a cutscene or landing much later.
function attackBuffer(){
  let pending=null;
  const maxAge=6/60;
  return {
    press(wait,action){
      pending=null;
      if(wait<=1e-6)action();
      else if(wait<=maxAge+1e-6)pending={action,remaining:maxAge};
    },
    tick(dt,ready){
      if(!pending)return false;
      const token=pending;
      token.remaining-=dt;
      if(token.remaining < -1e-6){pending=null;return false}
      if(!ready())return false;
      pending=null;token.action();return true;
    },
    clear(){pending=null},
    get armed(){return !!pending}
  };
}
const meleeBuffer=attackBuffer();
let tileCut=null;
const dt = 1/60;
const pressed = new Set();
const OPENED_KEY = '200ok.opened-levels.v1';
const openedLevels = (() => {
  const set = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(OPENED_KEY) || '[]');
    if (Array.isArray(saved)) saved.forEach(k => { if (typeof k === 'string') set.add(k); });
  } catch {}
  function save() {
    try { localStorage.setItem(OPENED_KEY, JSON.stringify([...set])); } catch {}
  }
  return {
    has(k) { return set.has(k); },
    unlock(k) {
      if (!k || set.has(k)) return;
      set.add(k);
      save();
    },
    list() { return [...set]; },
  };
})();
let player, tiles, waves, sparks, gameTime, searchReached, drag = 0;
let guideToast = '', guideToastUntil = 0, showKeyHelp = false;
function showGuideToast(text, duration = 2.0) {
  guideToast = text;
  guideToastUntil = gameTime + duration;
}
const actorScale = () => clamp(layout.scale,.58,1);
// Four designated elements drop into fixed mid-air staircase slots leading to the search bar:
// 1 & 2 (two shortcuts below search), 26 (long address bar at top), 16 (top-right avatar).
const STAIR_IDS = [1, 2, 26, 16];
function isStairTile(id) { return STAIR_IDS.includes(id); }
function stairSlot(id) {
  if (!layout) return null;
  const r = dropRadius();
  const w = layout.width;
  const i=STAIR_IDS.indexOf(id);
  if(i<0)return null;
  const iconsBottom=layout.anchors[0].y+layout.radius;
  const rowBottom=iconsBottom+Math.max(15,22*layout.scale)+15;
  // Keep the avatar clear of the last shortcut. On short screens there is
  // space beside the row. On tall ones the avatar fits below the labels.
  const beside=W>=700&&rowBottom-layout.searchTop>3.75*r;
  const finalTop=W<590||beside?layout.searchTop+layout.searchHeight+16*layout.scale:
    Math.min(rowBottom,layout.searchTop+3.8*r);
  const span=Math.max(32,layout.floor-finalTop);
  let topY=layout.floor-span*[.28,.56,.80,1][i];
  if(id===26){
    // Do not lay the detached address over a caption.
    const clearY=layout.short?iconsBottom+2:rowBottom;
    topY=Math.max(topY,Math.min(clearY,layout.floor-span*.56-26*layout.scale));
  }
  const radius=Math.max(7,Math.min(r,w*.085,span*.115));
  const hw=id===26?Math.min(pieceHalf({id},r),w*.135):radius;
  let hh=radius;
  if(id===26){
    const address=layout.anchors.find(a=>a.id===id);
    hh=hw*address.halfH/Math.min(137.5,address.halfW);
    // Where the two footprints overlap, keep enough headroom on the lower icon.
    if(W<590)topY=Math.min(topY,layout.floor-span*.56-70*actorScale()-2*hh-1);
  }
  // Phones spawn just right of the thumb pad. Approach the first piece
  // from the inside instead of spawning under its solid underside.
  const offsets=W<590?[-.35,-.01,.17,-.167]:beside?[-.31,-.095,.16,.36]:[-.35,-.14,.11,.36];
  const offset=beside&&id===16?Math.min(W/2-radius-4,2.5*layout.tileSize+layout.radius+radius+14):w*offsets[i];
  const x=W/2+offset;
  return {step:i+1,x,topY,y:topY+hh,hw,hh};
}
function detachTile(tile, vx, vy) {
  undoStack.push(tile.id);
  if (isStairTile(tile.id)) {
    tile.phase = 'docking';
    tile.startX = tile.x;
    tile.startY = tile.y;
    tile.elapsed = 0;
    tile.vx = 0;
    tile.vy = 0;
    tile.spin = 0;
  } else {
    tile.phase = 'falling';
    tile.vx = vx;
    tile.vy = vy;
    spawnPiece(tile);
  }
  burst(tile.x, tile.y, '#4285f4');
  notify('shortcut-hit', tile);
}
function flyToStair(t) {
  const slot = stairSlot(t.id);
  if (!slot) return;
  const k = clamp((t.elapsed += dt) / 0.42, 0, 1);
  const ease = 1 - (1 - k) ** 3;
  t.x = t.startX + (slot.x - t.startX) * ease;
  t.y = t.startY + (slot.y - t.startY) * ease - 28 * Math.sin(k * Math.PI);
  t.spin = 0;
  if (k < 1) return;
  t.x = slot.x;
  t.y = slot.y;
  t.phase = 'docked';
  anchorPiece(t);
  tone(520 + slot.step * 70, 740 + slot.step * 90, .11);
  notify('shortcut-land', t);
}
function reset() {
  meleeBuffer.clear();tileCut=null;
  pressed.clear();
  drag = 0;
  gameTime = 0;boss=null;
  searchReached = false;
  undoStack=[];charging=null;cutTime=null;entered=false;pointer=null;
  player = {
    x:(W<650||navigator.maxTouchPoints?Math.min(133,W*.35):clamp(W*.07,38,108)), y:layout.floor, vx:0, vy:0,
    face:1, on:'floor', walk:0, cast:0, coyote:0, jumpBuffer:0, recovery:0, diveTime:0
  };
  tiles = layout.anchors.map(anchor => ({
    ...anchor, phase:'attached', vx:0, vy:0, spin:0
  }));
  waves = [];
  sparks = [];
  buildWorld();
  tabCursor.init();
  bladeFx.clear();
}

// Page text and the search bar are one-way. Docked objects have solid sides
// and undersides. A loose element keeps its moving top
// until it becomes part of a pile. Use the actual artwork bounds while attached.
function dockedSurface(id){
  const slot=stairSlot(id);
  return {id,x:slot.x,y:slot.topY,w:slot.hw*2,bottom:slot.y+slot.hh};
}
function surfaces(x=player.x) {
  const result=[
    {id:'floor',x:W/2,y:layout.floor,w:W},
    {id:'toolbar-edge',x:W/2,y:layout.shell-1,w:W,bar:true},
    ...bossTracks().ledges,
    {id:'search',x:W/2,y:layout.searchTop,w:layout.width-layout.searchHeight*.55}
  ];
  for(const t of tiles){
    if(t.phase==='returning'||t.phase==='docking'||(t.phase==='attached'&&tabFrame.hidden(t.id)))continue;
    if(t.phase==='docked'){
      result.push(dockedSurface(t.id));
      continue;
    }
    if(loose(t)){result.push(pieceSurface(t,x));continue;}
    if(t.id===31||t.id===32){
      result.push({id:t.id,x:t.x,y:t.y+9,w:t.halfW*2,bar:true});continue;
    }
    const size=t.id<6?layout.radius:t.id===16?(layout.short?12:16):
      t.id===15?8:10*layout.searchHeight/48;
    const halfH=t.halfH??size,halfW=t.halfW??size;
    result.push({id:t.id,x:t.x,y:t.y-halfH,w:halfW*2});
  }
  return result;
}
function reachSearch(){
  if(searchReached||inBattle())return;
  checkpoint();
  searchReached=true;
  cutTime=gameTime;
  waves=[];charging=null;player.cast=0;bladeFx.clear();
  burst(player.x,player.y-23*actorScale(),'#4285f4');
  tone(740,1100,.2);
  tone(740,1100,.2,.27);

  canvas.dispatchEvent(new CustomEvent('search-reached',{detail:{query:'被困在浏览器里怎么办'}}));
}
function isNearSearchLink(){
  if(!searchReached||inBattle())return false;
  const linkLeft=(W-layout.width)/2-48;
  const linkRight=(W+layout.width)/2+48;
  const linkTop=layout.searchTop-64*actorScale();
  const linkBottom=layout.searchTop+layout.searchHeight+135*actorScale();
  return player.x>=linkLeft && player.x<=linkRight && player.y>=linkTop && player.y<=linkBottom;
}
function resize() {
  const old = layout;
  const oldWidth = W;
  const oldR=old?dropRadius():1;
  layout = measurePage();
  if (!old) return reset();
  if(boss)resizeBoss(oldWidth,old);
  const ratio = W/oldWidth;
  const dy = layout.floor-old.floor;
  const r = dropRadius();
  // Rotation can remove a column. An unhit shortcut reflows with the page.
  const byId = new Map(tiles.map(t=>[t.id,t]));
  const next = layout.anchors.map(a=>({
    ...a,phase:'attached',vx:0,vy:0,spin:0
  })).filter(a=>!byId.has(a.id)||byId.get(a.id).phase==='attached');
  for (const tile of tiles) {
    if(tile.phase==='attached')continue;
    if(tile.phase==='docked'||tile.phase==='docking'){
      const slot=stairSlot(tile.id);
      if(slot){
        const anchor=layout.anchors.find(a=>a.id===tile.id);
        Object.assign(tile,anchor,{x:slot.x,y:slot.y,phase:'docked'});
      }
      next.push(tile);
      continue;
    }
    tile.x = clamp(tile.x*ratio,r,W-r);
    tile.y=clamp(layout.floor-(old.floor-tile.y)*r/oldR,r,layout.floor-r);
    next.push(tile);
  }
  tiles = next;
  buildWorld();
  player.x *= ratio;
  if(!tiles.some(t=>t.id===player.on)&&typeof player.on==="number")player.on=null;
  const base = surfaces().find(b=>b.id===player.on);
  if(base)player.x=clamp(player.x,base.x-base.w/2,base.x+base.w/2);
  player.y = base?base.y:clamp(player.y+dy,layout.shell+40,layout.floor);

  waves = [];
  sparks = [];
  tabCursor.init();bladeFx.clear();
}
function burst(x,y,color) {
  for(let i=0;i<12;i++){
    const a = i*Math.PI/6;
    const v = (80+Math.random()*110)*actorScale();
    sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:.3,color,size:2+Math.random()*2});
  }
}
const bodyHalf = () => 16*actorScale();

function jump() { if(player.recovery<=.1)player.jumpBuffer=.12; }
function movePlayer(before) {
  const p = player;
  const scale = actorScale();
  const dx = drag || Number(pressed.has('right'))-Number(pressed.has('left'));
  p.recovery=Math.max(0,(p.recovery||0)-dt);
  if(dx&&!p.cast&&!p.diving)p.face=dx;
  const speed = clamp(W*.53,230,390)*scale*(p.diving?.18:p.recovery>0?.35:1);
  if(p.on!==null&&Math.abs(p.vx)>.78*speed&&Math.sign(p.vx)!==dx)
    bladeFx.emit('brake',p.x,p.y,Math.sign(p.vx));
  if(dx&&p.on!==null&&Math.floor(gameTime*60)%5===0)bladeFx.emit('foot',p.x,p.y,dx);
  p.vx += clamp(dx*speed-p.vx,-speed*.23,speed*.23);
  const support=tiles.find(t=>t.id===p.on);
  const old=before.find(b=>b.id===p.on);
  if(support && old && loose(support)){
    p.x=clamp(p.x+support.x-old.x,bodyHalf(),W-bodyHalf());
    const top=pieceSurface(support,p.x);
    p.y=top.y;
  }
  // Resolve side contacts before gravity so a jump can clear the corner,
  // while walking or swinging into the same edge stops the character.
  const solids=tiles.filter(t=>t.phase==='docked').map(t=>dockedSurface(t.id));
  const half=bodyHalf(),hood=70*scale;
  const oldX=p.x;
  pushAcross(p.vx*dt);
  if(location.hash==='#google'&&!boss)windowLock.constrain(p,gameTime);
  for(const b of solids){
    if(p.y<=b.y||p.y-hood>=b.bottom)continue;
    const side=b.w/2+half;
    if(Math.abs(p.x-b.x)>=side)continue;
    // Also handles an object finishing its flight around a stationary player.
    p.x=b.x+(oldX<b.x?-side:side);
    p.vx=0;
    if(p.on!==null&&p.on!=='floor'&&Math.abs(p.x-oldX)>half)p.on=null;
  }
  const bases = surfaces();
  if(p.on!==null) {
    const b=bases.find(s=>s.id===p.on);
    if(b&&bodies.has(b.id)&&Math.abs(p.x-b.x)<b.w/2+bodyHalf()){
      const next=bases.filter(v=>bodies.has(v.id)&&Math.abs(p.x-v.x)<v.w/2+bodyHalf() &&
        Math.abs(v.y-p.y)<dropRadius()*.39).sort((a,b)=>a.y-b.y)[0];
      if(next){p.on=next.id;p.y=next.y;}
    }
    if(!b||Math.abs(p.x-b.x)>b.w/2+bodyHalf()-.001) {
      p.on=null;
      p.coyote=.09;
    }
  }
  if(p.jumpBuffer>0 && p.recovery<=0 && !p.diving && (p.on!==null || p.coyote>0)) {
    p.on=null;
    p.jumpBuffer=p.coyote=0;
    bladeFx.emit('jump',p.x,p.y,p.face);
    // Exact discrete apex at frame 20, always two loose diameters.
    const height=4*dropRadius(),frames=20;
    p.gravity=2*height/(frames*dt)**2;
    p.vy=-p.gravity*dt*(frames+.5);
  }
  p.coyote=Math.max(0,p.coyote-dt);
  p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
  p.cast=Math.max(0,p.cast-dt);
  p.walk=dx && p.on!==null?p.walk+Math.abs(p.vx)*dt*.052/scale:0;
  if(p.on!==null)return;
  const lastY=p.y;
  if(p.diving){
    const left=p.diveTime;p.diveTime-=dt;
    if(p.diveTime>.18)return;
    if(left>.18){p.vy=850*scale;bladeFx.emit('slash',p.x,p.y-30*scale,p.face,1);}
    if(p.diveTime<=0){p.diving=false;p.recovery=.22;}
  }
  p.vy+=(p.gravity||1660*scale)*dt;
  p.y+=p.vy*dt;
  // Sweep the hood against fixed undersides, then deflect loose bodies.
  if(p.vy<0){
    for(const b of solids){
      if(Math.abs(p.x-b.x)>=b.w/2+half-.001)continue;
      if(lastY-hood>=b.bottom&&p.y-hood<b.bottom){
        p.y=b.bottom+hood;p.vy=0;
      }
    }
    const r=dropRadius(),head=56*scale;
    for(const t of tiles){
      if(t.phase!=='falling'||Math.abs(t.x-p.x)>=pieceHalf(t,r)+bodyHalf())continue;
      const bottom=t.y+r;
      if(bottom<=lastY-head && bottom>=p.y-head){
        p.y=bottom+head;
        p.vy=0;
        deflect(t);
        break;
      }
    }
  }
  const ceiling=Math.min(layout.shell-2,72*scale);
  if(p.y<ceiling){p.y=ceiling;p.vy=Math.max(0,p.vy);}
  // A fast moving platform may cross the feet within one fixed step.
  const landing=bases.filter(b=>{
    if(player.diving && searchReached && b.y<layout.searchTop)return false;
    const prev=before.find(old=>old.id===b.id)??b;
    return Math.abs(p.x-b.x)<b.w/2+bodyHalf()-.001 &&
      lastY<=prev.y+.001 && p.y>=b.y && p.y-lastY>b.y-prev.y;
  }).sort((a,b)=>a.y-b.y)[0];
  if(landing) {
    if(p.vy>160)bladeFx.emit(p.diving?'slam':'land',p.x,landing.y,p.face,clamp(p.vy/880,0,1));
    if(landing.id==='search'&&!inBattle()){
      if(searchReached&&player.diving)confirmEntry();
      else if(searchReached&&typeof newsLevel!=='undefined'&&!newsLevel.suggesting)newsLevel.showSearch(false);
      else reachSearch();
    }
    player.diving=false;
    p.on=landing.id;
    p.y=landing.y;
    p.vy=0;
  }
}
// The hand and the flying wave share a single world-space tip.
let pointer=null, charging=null, undoStack=[], cutTime=null, entered=false;
function canCast(){return (!boss||boss.phase==='won') && !entered;}
function pointAt(x,y){
  pointer={x:clamp(x,0,W),y:clamp(y,0,H)};
}
function aimAxis(){
  const dx=Number(pressed.has('right'))-Number(pressed.has('left'));
  const dy=Number(pressed.has('down'))-Number(pressed.has('up'));
  return dx||dy?{dx,dy}:null;
}
function swordHand(p,s,time,face,lift){
  return {handX:p.x+face*(13+15*lift)*s,
    handY:p.y-(36+3*Math.sin(time*4)+(p.on===null?3:0))*s};
}
function keyboardAim(axis=aimAxis()){
  // Intersect a ray from the actual hand with the screen. Clamping each
  // coordinate separately bends diagonal shots near the window edges.
  const {dx,dy}=axis||{dx:player.face,dy:0};
  const {handX,handY}=swordHand(player,actorScale(),gameTime,dx||player.face,dy<0?1:0);
  const tx=dx<0?handX:dx>0?W-handX:Infinity;
  const ty=dy<0?handY:dy>0?H-handY:Infinity;
  const reach=Math.max(1,Math.min(tx-9,ty-9,Math.max(W,H)*.55/Math.hypot(dx,dy)));
  return {x:handX+dx*reach,y:handY+dy*reach,axis:{dx,dy}};
}
function aimPoint(){
  if(keyCharging!==null){
    const axis=aimAxis()||keyCharging.axis;
    if(axis)return keyboardAim(axis);
  }
  return pointer||keyboardAim();
}
function cutDelay(){
  return Math.max(player.cast,player.recovery||0,inBattle()?boss.cool:0);
}
function meleeStrike(){
  if(!canCast()&&!inBattle())return;
  if(pressed.has('down')&&player.on===null){downStrike();return;}
  const up=pressed.has('up'),dir=Number(pressed.has('right'))-Number(pressed.has('left'))||player.face;
  meleeBuffer.press(cutDelay(),()=>{
    if(player.diving||charging!==null||!canCast()&&!inBattle())return;
    const s=actorScale(),aim={x:player.x+dir*(up?.1:125)*s,y:player.y-(up?118:34)*s};
    player.face=dir;
    if(inBattle()){bossAction(false,aim,up);return}
    swing(aim);
    player.melee=true;
    player.comboSwing=!up&&gameTime-(player.lastCut??-1)<.60&&player.comboSwing===false;
    player.lastCut=gameTime;
    player.slashStyle=up?'slashUp':player.comboSwing?'slash2':'slash1';
    player.cast=player.castDuration=.24;
    if(!up&&player.on!==null&&!player.jumpBuffer)player.vx+=player.face*92*s;
    tileCut={owner:player,hit:new Set(),up,dir};
  });
}
function sweepTiles(){
  if(!tileCut||tileCut.owner!==player||!player.melee||inBattle()||player.diving||player.cast<.105){
    tileCut=null;return;
  }
  if(player.cast>.208)return;
  const s=actorScale(),{dir,up,hit}=tileCut;
  const extension=iaido.bonus(player)*27;
  const cx=player.x+(up?0:dir*(47+extension)*s),cy=player.y-(up?76:35)*s;
  let hitAny=false;
  for(const tile of tiles){
    if((tile.phase==='attached'&&tabFrame.hidden(tile.id))||hit.has(tile.id)||tile.phase!=='attached'&&!loose(tile))continue;
    const r=tile.phase==='attached'?(tile.halfW??(tile.id<6?layout.radius:16)):dropRadius();
    const rh=tile.phase==='attached'?(tile.halfH??(tile.id<6?layout.radius:16)):dropRadius();
    const dx=Math.max(0,Math.abs(tile.x-cx)-r),dy=Math.max(0,Math.abs(tile.y-cy)-rh);
    if(Math.hypot(dx/(up?38:44+extension),dy/(up?40:36))>s)continue;
    if(tile.phase==='attached'&&!tileCut.saved){checkpoint();tileCut.saved=true}
    hit.add(tile.id);
    if(!hitAny)bladeFx.emit('hit',clamp(cx,tile.x-r,tile.x+r),clamp(cy,tile.y-rh,tile.y+rh),dir,up?-Math.PI/2:-.28);
    if(tile.phase==='attached'){
      hitAny=true;
      if(tile.id===17)tabFrame.strike(tile,cx);
      else detachTile(tile,(Math.sign(tile.x-player.x)||player.face)*110*s,-95*s);
    }else if(loose(tile)){
      const b=bodies.get(tile.id);
      if(b){
        Sleeping.set(b,false);
        const dir=Math.sign(tile.x-player.x)||player.face;
        Body.setVelocity(b,{x:dir*5.5*s,y:-3.2*s});
        burst(tile.x,tile.y,'#4285f4');
        hitAny=true;
      }
    }
  }
  if(hitAny)tone(520,760,.07);
}
// Match the projectile origin to the final glyph in the blade, including
// the moving hand, the jump pose, and the wind-up at full charge.
function bladePose(target){
  return cursorBladePose(player,actorScale(),gameTime,target,charging!==null?aimPoint():null);
}
function cursorBladePose(player,s,gameTime,target,aimTarget){
  const moving=player.on===null;
  const attack=player.cast>0,aim=!!aimTarget;
  const goal=target||aimTarget||(attack?player.lastAim:null);
  const axis=goal?.axis;
  const face=axis?(axis.dx||player.face):(target||aimTarget)&&Math.abs(goal.x-player.x)>1?(goal.x>=player.x?1:-1):player.face;
  const lift=axis?Number(axis.dy<0):goal?clamp((player.y-goal.y-34*s)/Math.max(1,Math.abs(goal.x-player.x)),0,1):0;
  const {handX,handY}=swordHand(player,s,gameTime,face,lift);
  const rest=player.pushing!=null?-1.14:moving?-.82:-.46+.07*Math.sin(gameTime*3);
  let angle=axis?Math.atan2(axis.dy,axis.dx):goal?Math.atan2(goal.y-handY,goal.x-handX):face>0?rest:Math.PI-rest;
  if(!target&&attack&&!aim){
    const duration=player.castDuration||(player.melee?.24:.22);
    const u=clamp(1-player.cast/duration,0,1);
    if(player.melee)angle+=face*(player.comboSwing?1:-1)*(1.25-2.45*(1-(1-u)**3));
    else angle+=face*.56*Math.sin(u*Math.PI);
  }
  if(player.diving)angle=Math.PI/2;
  const length=(player.diving?42:aim?58:attack?56:47)*s;
  return {face,handX,handY,length,angle,x:handX+Math.cos(angle)*length,y:handY+Math.sin(angle)*length};
}
function beginCharge(){
  if((!canCast()&&!inBattle())||player.diving||player.recovery>0||player.cast>0)return;
  charging=gameTime;
  return true;
}
function releaseCharge(strong){
  if(charging===null)return;
  if(strong)bladeFx.chargePeak();
  const target=aimPoint();
  charging=null;
  if(inBattle()){
    bossAction(strong||keyCharging!==null,target);
  }else if(canCast()){
    launch(target,strong?1:0,false);
  }
}
function swing(target){
  tileCut=null;
  player.melee=false;player.slashStyle=null;
  const tip=bladePose(target);
  player.face=tip.face;
  player.cast=player.castDuration=.22;
  player.lastAim={x:target.x,y:target.y,axis:target.axis,keyboard:keyCharging!==null};
  const localAngle=tip.face>0?tip.angle:Math.atan2(Math.sin(tip.angle),-Math.cos(tip.angle));
  bladeFx.emit('slash',tip.handX,tip.handY,tip.face,localAngle/(Math.PI/2));
  return tip;
}
function launch(target,power,undo,combat=false){
  if(!combat)checkpoint();
  const tip=swing(target);
  const speed=clamp(Math.hypot(W,H)*.67,550,1000)*(1+power*.26);
  const aim=undo?target.id:(combat||target.axis)?null:hit(target.x,target.y);
  const w={x:tip.x,y:tip.y,vx:Math.cos(tip.angle)*speed,vy:Math.sin(tip.angle)*speed,
    aim,undo,power,speed,combat};
  waves.push(w);
  bladeFx.begin(w);
}
function requestUndo(){
  if(!canCast()||charging!==null||player.diving||waves.some(w=>w.undo))return;
  const t=tiles.find(t=>t.id===undoStack.at(-1));
  if(t)launch(t,0,true);
}
function recall(t) {
  undoStack=undoStack.filter(id=>id!==t.id);
  removePiece(t);
  if(player.on===t.id){player.on=null;player.vy=0;}
  t.phase='returning';t.startX=t.x;t.startY=t.y;t.elapsed=0;
  t.vx=t.vy=0;
  burst(t.x,t.y,'#009688');
  notify('shortcut-recalled',t);
}
function flyHome(t){
  const home=layout.anchors.find(a=>a.id===t.id);
  const k=clamp((t.elapsed+=dt)/.36,0,1);
  const a=k*k*(3-2*k);
  t.x=t.startX+((home?.x??W/2)-t.startX)*a;
  t.y=t.startY+((home?.y??layout.shell)-t.startY)*a-32*Math.sin(k*Math.PI);
  t.spin*=.85;
  if(k<1)return;
  const i=tiles.indexOf(t);
  if(t.strip)delete player.frameDamage;
  if(home)tiles[i]={...home,phase:'attached',vx:0,vy:0,spin:0};
  else tiles.splice(i,1);
  tone(470,880,.13);
}
function downStrike(){
  charging=null;
  if(player.on!==null&&surfaces().find(b=>b.id===player.on)?.bar){
    player.on=null;player.y+=2;player.vy=110;player.coyote=0;player.jumpBuffer=0;
    return;
  }
  if(player.on!==null||player.diving||player.cast>.13||player.recovery>0||(!boss&&entered))return;
  if(layout.floor-player.y<28*actorScale())return;
  meleeBuffer.clear();tileCut=null;player.cast=0;
  if(boss)boss.slash=0;
  player.diving=true;player.diveTime=.235;player.jumpBuffer=0;
  player.vy=0;player.vx*=.36;
  tone(330,85,.11);
}
function confirmEntry(){
  if(entered)return;
  if(!isNearSearchLink()){
    showGuideToast('距离太远！请先跳回搜索栏 / 蓝色链接附近再点击或按 E / F', 2.2);
    tone(220,160,.09);
    return;
  }
  checkpoint();
  entered=true;entryTime=gameTime;

  burst(player.x,layout.searchTop,'#4285f4');
  tone(480,1080,.18);
  canvas.dispatchEvent(new CustomEvent('search-submit',{detail:{query:'被困在浏览器里怎么办'}}));
}
function notify(name,tile) {
  canvas.dispatchEvent(new CustomEvent(name,{detail:{
    id:tile.id,name:tile.name??elementNames[tile.id],x:tile.x,y:tile.y
  }}));
}
function updateWaves(){
  waves=waves.filter(w=>{
    if(w.undo){
      const t=tiles.find(t=>t.id===w.aim);
      if(!t||t.phase==='attached'||t.phase==='returning'){bladeFx.end(w,'fade');return false;}
      const dx=t.x-w.x,dy=t.y-w.y,d=Math.hypot(dx,dy);
      if(d<=dropRadius()+w.speed*dt){bladeFx.end(w);recall(t);return false;}
      w.vx=dx*w.speed/d;w.vy=dy*w.speed/d;
    }
    const prevX=w.x,prevY=w.y;
    w.x+=w.vx*dt;
    w.y+=w.vy*dt;
    if(w.combat){
      if(!inBattle()){bladeFx.end(w,'fade');return false;}
      if(dinoHit(w.x,w.y,12*actorScale())||dinoHit(prevX,prevY,12*actorScale())){
        bladeFx.end(w);
        damageBoss(w.power?3:1);
        return false;
      }
    }else if(!w.undo){
      if(w.aim===17&&w.y<=tabFrame.height()+2){
        const title=tiles.find(t=>t.id===17);
        if(title)tabFrame.strike(title,clamp(w.x,0,W));
        bladeFx.end(w);return false;
      }
      const tile=tiles.find(t=>t.phase==='attached' && !tabFrame.hidden(t.id) &&
        (w.aim===null||w.aim===t.id) &&
        Math.abs(w.x-t.x)<(t.halfW??(t.id<6?layout.radius:12))+10 &&
        Math.abs(w.y-t.y)<(t.halfH??(t.id<6?layout.radius:12))+10);
      if(tile){
        if(tile.id===17)tabFrame.strike(tile,w.x);
        else detachTile(tile,w.vx*(w.power>.5?.17:.028),-Math.min(115,Math.abs(w.vy)*.15));
        bladeFx.end(w);
        return false;
      }
    }
    if(!w.undo&&(w.x< -20||w.x>W+20||w.y<0||w.y>H)){
      bladeFx.end(w,'fade');
      return false;
    }
    bladeFx.sample(w);
    return true;
  });
}
function tick(){
  if(boss?.hitstop>0){boss.hitstop--;return}
  gameTime+=dt;iaido.tick(player,tone);
  updateTouch();
  bladeFx.step();
  player.winding=bladeFx.power();
  if(boss?.phase==='lost'){
    tickBoss(player.y);
    tabCursor.step();
    return;
  }
  if(entered&&!boss){entered=false;newsLevel.followLink();return;}
  const before=surfaces(), oldY=player.y;
  updateWaves();
  for(const t of tiles){
    if(t.phase==='returning')flyHome(t);
    else if(t.phase==='docking')flyToStair(t);
  }
  stepBodies();
  movePlayer(before);
  if(boss)tickBoss(oldY);
  if(tileCut)sweepTiles();
  meleeBuffer.tick(dt,()=>cutDelay()<=1e-6);
  if(typeof newsLevel!=='undefined')newsLevel.syncSearchLinkState();
  tabCursor.step();
  sparks=sparks.filter(b=>b.life>0);
  for(const b of sparks) {
    b.life-=dt;
    b.x+=b.vx*dt;
    b.y+=b.vy*dt;
    b.vy+=470*dt;
  }
}
