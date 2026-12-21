'use strict';
const embedded=typeof lessonHost!=='undefined';
function listen(target,event,fn){
 target.addEventListener(event,e=>{
   if(embedded&&!lessonHost.active)return;
   if(typeof phoneBrowser!=='undefined'&&phoneBrowser.contains(e.target))return;
   if(embedded&&/^(key|pointer|dblclick|lostpointer)/.test(event))e.stopImmediatePropagation();
   fn(e);
 },true);
}
function openReport(){
 if(embedded)lessonHost.finish(lessonHost.toRank&&location.hash!=='#tutorial');
 else if(location.hash==='#practice')startFeed(true);
 else location.assign(location.protocol==='file:'?'prologue.html#level1':'./#level1');
}
function retryOrRead(){
 if(!level.feed.main&&level.feed.lost&&rivals.preview[location.hash]){rivals.spawn(rivals.preview[location.hash]);return}
 if(level.feed.finale!==undefined){
  if(level.feed.main)return;
  if(clock-level.feed.finale<16)return;
  if(embedded&&lessonHost.toRank){lessonHost.finish(true);return}
 }
 if(level.feed.lost)startFeed(true,level.feed.checkpoint);else openReport();
}
function replay(){
 if(level.feed?.main){startFeed(true,level.feed.checkpoint,true);return}
 if(level.feed){openReport();return;}
 if(level.stage!=='reflow')startFeed(true);
}
const buttons=new Set(),touches=new Map();
let lastTap=-100,wasOnLink=false,queued=null;
const held=key=>buttons.has(key)||[...touches.values()].includes(key);
function releaseBlade(){
 if(lockedInTrain()||redSignal()||level.finished||level.stage==='reflow'||level.stage==='airdrop'){iaido.cancel(player);return}
 const face=player.iai?.face;
 if(iaido.release(player,tone)){
  if(!player.iai){action('hit',face);return}
  queued=null;strike(false,false,face)
 }
}
function clearInput(){
 iaido.cancel(player);
 shots.clear();buttons.clear();touches.clear();thumb.clear();queued=null;lastTap=-100;wasOnLink=false;
 if(player)player.jumpBuffer=0;
}
function soundOn(){
 const Ac=window.AudioContext||window.webkitAudioContext;
 if(!Ac)return;
 if(embedded){audio=hostSound();return}
 audio??=new Ac();if(audio.state==='suspended')audio.resume().catch(()=>{})
}
function confirmLink(skip=false){
 if(!skip&&(player.on!=='link1'||level.stage!=='links'))return;
 if(level.stage==='reflow'||level.feed)return;
 unlocked=true;
 try{localStorage.setItem(STORAGE,'1')}catch{}
 clearInput();level.tipTime=0;setStage('reflow');
 clickSound();clickSound(.112);dispatch('link-enter',{url:goURL});
}
function action(key,aimFace,aimUp=false){
 const p=player,L=level;
 if(L.stage==='reflow'||L.stage==='airdrop')return;
 if(L.finished){retryOrRead();return}
 if(redSignal()){foulSignal();return}
 if(lockedInTrain()){L.feed.event.warning=18;return}
 if(key==='confirm'){
  if(feedFeature())return;
  confirmLink();return
 }
 if(key==='down'&&p.on&&p.on!=='floor'){
  if(L.stage==='links'||L.feed)drop();
  return
 }
 if(key==='jump'){
  if(L.feed?.depart?.jump&&!p.on&&!p.coyote){
   L.feed.depart.jump=false;lift(geometry().step*1.04,19);
   tone(420,700,.09);burst(p.x,p.y,'#b088ed',8);
   return
  }
  if(held('down')&&p.on&&p.on!=='floor')drop();
  else p.jumpBuffer=7
 }
 if(key==='hit'||key==='pogo'){
  iaido.cancel(player);
  const down=key==='pogo'||held('down');
  const up=(held('up')||thumb.raised||aimUp)&&!down;
  const face=aimFace||Number(held('right'))-Number(held('left'))||p.face;
  if(!down&&p.swing>0){
   if(L.feed?.event?.retry&&p.on==='card'+(L.feed.cleared+1)){queued=null;p.swing=0}
   else{if(p.swing<=6)queued={up,face};return}
  }
  strike(down,up,face)
 }
}
const bindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'down',
 ArrowDown:'down',KeyW:'up',ArrowUp:'up',Space:'jump',KeyJ:'hit',KeyK:'wave',KeyE:'confirm',KeyF:'confirm'};
listen(window,'keydown',e=>{
 const key=bindings[e.code];
 if(!key||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 e.preventDefault();if(e.repeat)return;
 soundOn();if(lockedInTrain()){level.feed.event.warning=18;return}
 if(key==='wave'){iaido.cancel(player);if(redSignal())foulSignal();else shots.keyboard();return}
 buttons.add(key);
 if(['left','right','up','down'].includes(key)){
  shots.forgetCursor();
  if(key==='down'&&shots.keyboardHeld)return;
 }
 if(key==='hit'&&iaido.single&&!held('down')&&!held('up')&&!level.finished&&!redSignal()&&!['airdrop','reflow'].includes(level.stage)){
  iaido.begin(player);return
 }
 action(key)
});
listen(window,'keyup',e=>{if(e.code==='KeyJ'&&buttons.has('hit'))releaseBlade();if(e.code==='KeyK')shots.releaseKey();buttons.delete(bindings[e.code])});
function navAction(x,y){
 if(y>=layout.shell)return false;
 if(phoneGlass.active())return true;
 if(incognito.press(x,y))return true;
 const {tx,tw,step,h,dy,x:address,aw}=toolbar();
 if(y<h){
  if(x>=tx&&x<tx+tw&&level.feed)reset();
  else if(x>=tx+tw&&x<tx+tw*2&&unlocked)replay();
 }else if(Math.abs(y-dy)<19){
  const i=Math.round((x-layout.refreshX)/step)+2;
  if(i===2){if(level.feed)startFeed(true,level.feed.main?level.feed.checkpoint:0);else reset()}
  else if(i===0&&level.feed){
   if(embedded&&level.feed.main)routePlay.back();else reset();
  }
  else if(embedded&&level.feed?.main&&i===1)routePlay.forward();
  else if(unlocked&&(i===1||x>=address&&x<address+aw))replay();
 }
 return true
}
const thumb=makeStick(v=>{
 if(Math.abs(v)<.15)touches.delete('axis');else touches.set('axis',v<0?'left':'right');
},()=>action('jump'),()=>action(player.on?'down':'pogo'));
function drawTouch(){thumb.draw(c)}
function overLink(x,y){
 const m=geometry();
 return level.stage==='links'&&Math.abs(x-W/2)<layout.width/2&&y>=m.base&&y<=m.base+m.rowH
}
listen(canvas,'contextmenu',e=>e.preventDefault());
listen(canvas,'pointerdown',e=>{
 if(e.button===2||(e.button===0&&e.ctrlKey)){
  e.preventDefault();soundOn();iaido.cancel(player);
  if(redSignal())foulSignal();else if(e.offsetY>layout.shell&&e.offsetY<layout.floor)shots.begin(e,false);
  return
 }
 if(e.button!==0)return;
 e.preventDefault();soundOn();
 const x=e.offsetX,y=e.offsetY;
 if(navAction(x,y))return;
 if(level.stage==='approach'&&inRect(x,y,challengeButton())){swarmStart();return}
 if(level.finished){retryOrRead();return}
 if(feedFeature(x,y))return;
 if(lockedInTrain()){level.feed.event.warning=18;return}
 if(layout.touch&&thumb.start(e)){canvas.setPointerCapture(e.pointerId);return}
 if(layout.touch&&y>layout.floor){action('jump');return}
 if(overLink(x,y)){
  if(player.on!=='link1'){hint('先站到蓝色链接上，再双击确认。',80);return}
  if(clock-lastTap<=24&&wasOnLink)confirmLink();
  else{lastTap=clock;wasOnLink=true;clickSound()}
  return
 }
 lastTap=-100;
 if(level.stage==='links'&&player.on==='link1')return;
 if(redSignal()){foulSignal();return}
 const face=Math.abs(player.x-x)>6?Math.sign(x-player.x):player.face;
 if(iaido.single&&!['airdrop','reflow'].includes(level.stage)&&!held('down')&&!held('up')&&!thumb.raised&&!(e.pressure>=.66&&e.pressure<1)){
  if(iaido.begin(player,face)){player.iai.pointer=e.pointerId;canvas.setPointerCapture(e.pointerId)}
  return
 }
 if(e.pointerType==='touch'||e.pointerType==='pen'){shots.begin(e,true);return}
 action('hit',face)
});
listen(canvas,'dblclick',e=>{if(overLink(e.offsetX,e.offsetY))confirmLink()});
for(const name of ['pointercancel','pointerup','lostpointercapture'])listen(canvas,name,e=>{
 if(player.iai?.pointer===e.pointerId&&player.iai.phase!=='cut'){
  if(e.type==='pointerup')releaseBlade();else iaido.cancel(player)
 }
 thumb.end(e);shots.end(e)
});
listen(canvas,'pointerleave',()=>shots.forgetCursor());
listen(canvas,'pointermove',e=>{
 shots.point(e);
 if(thumb.move(e)||shots.move(e))return;
 const x=e.offsetX,y=e.offsetY,{tx,tw,step,h,dy,x:address,aw}=toolbar();

 if(level.feed?.main)canvas.title=feedPhotoCredit(x,y);
 const nav=Math.round((x-layout.refreshX)/step)+2;
 const action=y<h?((level.feed&&x>=tx&&x<tx+tw)||(unlocked&&x>=tx+tw&&x<tx+2*tw)):
   y<layout.shell?(incognito.allowed()&&inRect(x,y,incognito.button())||Math.abs(y-dy)<19&&
     (nav===2||nav===0&&level.feed||unlocked&&(nav===1||x>=address&&x<address+aw))):
   ((level.stage==='approach'&&inRect(x,y,challengeButton()))||overLink(x,y)||level.finished||
    (!!level.feed?.main&&level.feed.event?.key==='raccoon'));
 browserPointer.set(canvas,action?'link':'arrow');
});
let last=0,carry=0,manual=false;
function simulate(ms){
 if(!embedded&&typeof phoneBrowser!=='undefined'){
  phoneBrowser.sync();
  if(phoneBrowser.editing)return;
 }
 carry+=Math.min(60000,ms)/1000;
 while(carry>=dt-1e-10){
  if(level.stop>0){
   const pause=Math.min(carry,level.stop);
   carry-=pause;level.stop-=pause;
   if(carry<dt-1e-10)break;
  }
  if(queued&&player.swing===0){
    const next=queued;queued=null;strike(false,next.up,next.face);
  }
  if(player.on!=='link1')wasOnLink=false;
  if(lockedInTrain()||redSignal()||level.finished)iaido.cancel(player);
  else iaido.tick(player,tone);
  tick();carry-=dt;
  const f=level.feed,finale=f?.finale;
  if(embedded&&f?.depart?.ready){
   f.depart.ready=false;
   saveMainCheckpoint(0);
   lessonHost.finish(true);
   return
  }
  if(embedded&&lessonHost.toRank&&finale!==undefined&&clock-finale>=rivals.finaleFrames()){
   if(f.main){if(!f.depart)startFeedDeparture();continue}
   lessonHost.finish(true);
   return;
  }
 }
 draw()
}
function loop(now){
 if(!manual&&!document.hidden)simulate(last?clamp(now-last,0,96):0);
 last=now;requestAnimationFrame(loop)
}
if(!embedded)window.advanceTime=ms=>{manual=true;simulate(Math.max(0,ms))};
if(!embedded)window.resumeGameClock=()=>{manual=false;last=0};
function blurGame(){clearInput();last=carry=0}
listen(window,'blur',blurGame);
listen(document,'visibilitychange',blurGame);
listen(window,'resize',()=>{resizeGame();draw()});
const describe=()=>JSON.stringify({
 stage:level.stage,weapon:iaido.weapon,pose:tabCursor.pose(),wave:shots.state(),plugin:{active:incognito.active(),safe:incognito.safe(),frames:level.hatTicks},pack:level.pack,pair:level.pair,nextPair:level.nextPair,frame:clock,age:level.age,time:gameTime,viewport:[W,H],origin:'top-left, y down; player at feet',
 clip:tabCursor.frame,player,bug:level.bug,ad:level.ad,lock:level.lock,misses:level.misses,
 protection:player.hp===1&&!level.feed,pogo:level.adPogo,unlocked,freeze:level.stop,
 surfaces:surfaces(),trigger:geometry().trigger,jump:geometry().jump,feed:level.feed,finished:level.finished
},(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v);
if(!embedded){
 window.render_game_to_text=describe;
 resizeGame();
 if(location.hash==='#waterfall')startFeed();
 if(rivals.preview[location.hash])rivals.spawn(rivals.preview[location.hash]);
 if(location.hash==='#swarm')swarmStart();
 draw();requestAnimationFrame(loop);
}
