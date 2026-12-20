'use strict';

let audio, hover = null;
const fingers=new Map();
const moveStick=makeStick(v=>drag=v,jump,downStrike);
function enableAudio(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  audio??=new Audio();
  if(audio.state==='suspended') audio.resume().catch(()=>{});
}
function tone(start,end,seconds,delay=0){
  if(audio?.state!=='running')return;
  const t=audio.currentTime+delay;
  const o=audio.createOscillator(), gain=audio.createGain();
  o.type='triangle';
  o.frequency.setValueAtTime(start,t);
  o.frequency.exponentialRampToValueAtTime(end,t+seconds);
  gain.gain.setValueAtTime(.001,t);
  gain.gain.linearRampToValueAtTime(.08,t+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  o.connect(gain);gain.connect(audio.destination);
  o.start(t);o.stop(t+seconds);
}
// A touchpad normally reports a mouse pointer. Count a force click and its
// release as one shot, with a duration fallback for non-pressure hardware.
const HARD=.67, HOLD=.30;
const actions={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',Space:'jump',KeyS:'dive',ArrowDown:'dive'};
let keyCharging=null;
function openedTabRects(){
  if(typeof openedLevels==='undefined')return [];
  const allow=['toutiao','dongchedi','doubao','douyin'];
  const opened=openedLevels.list().filter(k=>allow.includes(k));
  if(!opened.length)return [];
  const {short,narrow}=layout;
  const th=short?28:narrow?36:41, ty=short?3:6, h=th-ty;
  const ctrl=narrow?32:46, start=narrow?36:45;
  const mainW=Math.max(74,Math.min(240,W-start-ctrl*3-78));
  const labels={toutiao:'今日头疼',dongchedi:'懂车王',doubao:'豆姐',douyin:'抖音'};
  const colorsMap={toutiao:'#ef3b42',dongchedi:'#ffc929',doubao:'#2563eb',douyin:'#161823'};
  let x=start+mainW+44;
  const tabW=narrow?76:104;
  return opened.map(key=>{
    const rect={key,label:labels[key]||key,color:colorsMap[key]||'#2563eb',x,y:ty,w:tabW,h};
    x+=tabW+6;
    return rect;
  }).filter(r=>r.x+r.w<W-ctrl*3-26);
}
function openedTabAt(x,y){
  if(tabFrame.off())return null;
  return openedTabRects().find(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)||null;
}
function openUnlockedTab(key){
  if(!openedLevels.has(key))return;
  const map={toutiao:1,dongchedi:2,doubao:3,douyin:4};
  if(map[key]){newsLevel.hideSearch();routePlay.start(map[key]);return;}
}
window.addEventListener('keydown',e=>{
  if(siteUI.active||lessonRun.active||routePlay.active||valley.active)return;
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.code==='KeyH'){e.preventDefault();if(!e.repeat)showKeyHelp=!showKeyHelp;return;}
  if(e.code==='KeyR'){e.preventDefault();if(!e.repeat){newsLevel.hideSearch();navigate(2);}return;}
  if(e.code==='KeyZ'){e.preventDefault();if(!e.repeat){enableAudio();if(inBattle())bossAction(true,keyboardAim());else requestUndo();}return;}
  if(e.code==='KeyJ'){
    e.preventDefault();
    if(e.repeat)return;
    enableAudio();
    if(boss?.phase==='lost'){if(boss.time>.45)startBoss();return;}
    if(iaido.single&&!pressed.has('up')&&!pressed.has('down')&&(inBattle()||canCast())){
      iaido.begin(player);return
    }
    meleeStrike();
    return;
  }
  if(e.code==='KeyK'){
    iaido.cancel(player);e.preventDefault();
    if(e.repeat)return;
    enableAudio();
    if(boss?.phase==='lost'){if(boss.time>.45)startBoss();return;}
    pointer=null;
    if(canCast()||inBattle()){
      keyCharging=gameTime;
      beginCharge();
    }
    return;
  }
  if(['KeyE','KeyF'].includes(e.code)){
    if(searchReached&&!boss){
      e.preventDefault();
      if(!e.repeat){enableAudio();confirmEntry();}
      return;
    }
  }
  const action=actions[e.code];
  if(!action)return;
  e.preventDefault();
  if(e.repeat)return;
  enableAudio();
  if(boss?.phase==='lost'){if(boss.time>.45)startBoss();return;}
  if(action==='jump')jump();
  else if(action==='dive'){pressed.add('down');downStrike();}
  else pressed.add(action);
});
window.addEventListener('keyup',e=>{
  if(e.code==='KeyJ'&&player?.iai&&iaido.release(player,tone))meleeStrike();
  if(e.code==='KeyK'&&keyCharging!==null){
    const heldTime=gameTime-keyCharging;
    keyCharging=null;
    pointer=null;
    releaseCharge(heldTime>=HOLD);
    return;
  }
  const action=actions[e.code];
  if(action==='dive')pressed.delete('down');
  if(action)pressed.delete(action);
});
function hit(x,y) {
  const control=tiles.findLast(t=>t.paint && !tabFrame.hidden(t.id) && t.phase==='attached' &&
    Math.abs(x-t.x)<=t.halfW && Math.abs(y-t.y)<=t.halfH);
  if(control)return control.id;
  if(tabFrame.hitTop(x,y))return 17;
  const icon=tiles.filter(t=>t.phase==='attached'&&t.id>=6 && !t.paint &&
    Math.abs(x-t.x)<Math.max(11,t.halfW??17) && Math.abs(y-t.y)<Math.max(16,t.halfH??18))
    .sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
  if(icon)return icon.id;
  return tiles.find(t=>t.id<6 && t.phase==='attached' && Math.abs(x-t.x)<layout.tileSize/2 &&
    y>=t.y-layout.radius-10 && y<t.y+layout.radius+35)?.id ?? null;
}
let heavy=false;
function registerForce(e) {
  // The default pressure reported for an uncalibrated mouse is 0.5.
  if(e.pressure>=HARD || e.webkitForce>=2)heavy=true;
}
function startShot(f,x,y,e){
  f.mode='fire';
  pointAt(x,y);
  heavy=false;
  registerForce(e);
  beginCharge();
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
  enableAudio();
  e.preventDefault();
  const nav=navAt(e.offsetX,e.offsetY);
  if(nav>=0&&e.button===0){navigate(nav);return;}
  const tab=openedTabAt(e.offsetX,e.offsetY);
  if(tab&&e.button===0){openUnlockedTab(tab.key);return;}
  if(boss?.phase==='lost'){if(boss.time>.45)startBoss();return;}

  if(e.button===2 || (e.button===0&&e.ctrlKey)){
    iaido.cancel(player);if(inBattle())bossAction(true,{x:e.offsetX,y:e.offsetY});else requestUndo();
    return;
  }
  if(e.button!==0)return;
  const x=e.offsetX,y=e.offsetY;
  canvas.setPointerCapture(e.pointerId);
  if(moveStick.start(e))return;
  const f={x,y,mode:'tap',started:gameTime,mouse:e.pointerType==='mouse'};
  fingers.set(e.pointerId,f);
  if(fingers.size===2 && [...fingers.values()].every(a=>a.mode!=='move')){
    for(const a of fingers.values())a.mode='undo';
    charging=null;
    if(inBattle())bossAction(true,{x:e.offsetX,y:e.offsetY});else requestUndo();
    return;
  }
  if(iaido.single&&inBattle()&&!pressed.has('up')&&!pressed.has('down')){
    f.mode='iaido';iaido.begin(player,x<player.x?-1:1);return;
  }
  const dino=dinoHit(x,y,4);
  if(dino || (inBattle()&&f.mouse) || ((canCast()||inBattle()) && (f.mouse || hit(x,y)!==null || e.pressure>=HARD))){
    startShot(f,x,y,e);
    f.dino=dino;
  }
});
function updateTouch(){
  for(const f of fingers.values()){
    if(f.mode==='tap' && (canCast()||inBattle()) && gameTime-f.started>=HOLD){
      startShot(f,f.x,f.y,{});
      charging=f.started;
    }
  }
}
for(const type of ['webkitmouseforcewillbegin','webkitmouseforcechanged','webkitmouseforcedown']){
  canvas.addEventListener(type,e=>{
    e.preventDefault();
    const f=[...fingers.values()].find(a=>a.mouse);
    if(!f || f.mode==='undo'||f.mode==='move')return;
    if(type==='webkitmouseforcedown'||e.webkitForce>=2){
      if(f.mode==='tap'&&(canCast()||inBattle()))startShot(f,f.x,f.y,e);
      heavy=true;
    }
  });
}
canvas.addEventListener('pointermove',e=>{
  if(moveStick.move(e))return;
  const f=fingers.get(e.pointerId);
  const x=e.offsetX,y=e.offsetY;
  if(!f){
    const i=navAt(x,y);
    hover=i===2||i===0&&past.length||i===1&&future.length?i:null;
    const interactive=hover!==null||openedTabAt(x,y)||canCast()&&hit(x,y)!==null||dinoHit(x,y,4);
    browserPointer.set(canvas,interactive?'link':'arrow');
    if((canCast()||inBattle())&&e.pointerType==='mouse')pointAt(x,y);
    return;
  }
  if(f.mode==='undo'||f.mode==='dive'||f.mode==='iaido')return;
  const dx=x-f.x,dy=y-f.y;
  if(f.mode==='fire'){
    registerForce(e);
    if(Math.hypot(dx,dy)>10)f.dino=false;
    pointAt(x,y);
  }else if(dy>25 && Math.abs(dx)<dy && player.on===null){
    f.mode='dive';drag=0;downStrike();
  }else if(Math.abs(dx)>8){
    f.mode='move';drag=Math.sign(dx);
  }else if(f.mode==='move')drag=0;
  else if((canCast()||inBattle())&&e.pressure>=HARD)startShot(f,x,y,e);
});
function release(e){
  if(moveStick.end(e))return;
  const f=fingers.get(e.pointerId);
  if(!f)return;
  fingers.delete(e.pointerId);
  if(f.mode==='iaido'){
    if(e.type!=='pointerup')iaido.cancel(player);
    else if(iaido.release(player,tone))meleeStrike();
    return
  }
  if(f.mode==='move')drag=0;
  if(f.mode==='fire'){
    if(e.type==='pointerup')releaseCharge(heavy||gameTime-f.started>=HOLD);
    else charging=null;
    heavy=false;
  }else if(f.mode==='tap'&&e.type==='pointerup'){
    if(player.on!==null)jump();
  }
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
canvas.addEventListener('pointerleave',()=>hover=null);
function releaseAll(){
  iaido.cancel(player);meleeBuffer.clear();tileCut=null;
  charging=null;keyCharging=null;heavy=false;
  moveStick.clear();fingers.clear();
  pressed.clear();
  drag=0;
}
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',releaseAll);
window.addEventListener('resize',()=>{
  releaseAll();
  if(lessonRun.active)return;
  if(routePlay.active){layout=measurePage();routePlay.resizeHud();routePlay.render();return;}
  if(valley.active){layout=measurePage();valley.sync();tabCursor.init();}
  else resize();
  draw();
});
window.render_game_to_text=()=>lessonRun.active?lessonRun.text():JSON.stringify(routePlay.active?routePlay.info():valley.active?valley.info():{
  news:newsLevel.info(),page:siteUI.active||'google-new-tab',mode:siteUI.active?'site':boss?'boss':'new-tab',effects:bladeFx.state(),sword:bladePose(),character:'cursor-v13',pose:tabCursor.pose(),boss:boss?{...boss,fx:boss.fx.length,trail:boss.trail.length}:null,searchReached,entered,remote:!siteUI.active&&canCast(),undoStack,charging:charging!==null,coords:'CSS px from top left, x right, y down, player at feet, icons at center',
  navigation:{back:past.length,forward:future.length},viewport:[W,H],cell:dropRadius()*2,player,waves,shortcuts:tiles.map(t=>({...t,name:t.name??elementNames[t.id]})),
  surfaces:surfaces(),radius:dropRadius(),playerHalfWidth:bodyHalf()
},(k,v)=>typeof v==='number'?Math.round(v*100)/100:v);

let last=0, carry=0, manual=false;
function simulate(elapsed) {
  if(lessonRun.active){lessonRun.simulate(elapsed*1000);return;}
  if(routePlay.active){routePlay.update(elapsed);return;}
  if(siteUI.active)return;
  carry+=elapsed;
  while(carry>=dt-1e-10) {
    if(valley.active)valley.step();else tick();
    if(lessonRun.active){carry=0;return;}
    carry-=dt;
    if(!valley.active&&siteBridge.afterTick()){carry=0;break;}
  }
  draw();
}
window.advanceTime=ms=>{manual=true;simulate(Math.max(0,ms/1000));};
window.resumeGameClock=()=>{last=performance.now();manual=false;};
function frame(now) {
  if(!manual && !document.hidden)simulate(last?clamp((now-last)/1000,0,.1):0);
  last=now;
  requestAnimationFrame(frame);
}
resize();
if(location.hash==="#boss")startBoss();
draw();
lessonRun.preview();
siteBridge.preview();
networkControls.route();
routePlay.preview();
requestAnimationFrame(frame);
