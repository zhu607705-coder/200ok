'use strict';
const buttons=new Set(),touches=new Map();
let lastTap=-100,wasOnLink=false,queued=false;
const held=key=>buttons.has(key)||[...touches.values()].includes(key);
function clearInput(){
 buttons.clear();touches.clear();queued=false;lastTap=-100;wasOnLink=false;
 if(player)player.jumpBuffer=0;
}
function soundOn(){
 const Ac=window.AudioContext||window.webkitAudioContext;
 if(!Ac)return;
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
function action(key){
 const p=player,L=level;
 if(L.stage==='reflow'||L.stage==='airdrop')return;
 if(L.finished){startFeed(true);return}
 if(key==='confirm'){confirmLink();return}
 if(key==='down'&&p.on&&p.on!=='floor'){
  if(L.stage==='links'||L.feed||p.on==='assist')drop();
  return
 }
 if(key==='jump'){
  if(held('down')&&p.on&&p.on!=='floor')drop();
  else p.jumpBuffer=7
 }
 if(key==='hit'||key==='pogo'){
  const down=key==='pogo'||held('down');
  if(!down&&p.swing>0){queued=true;return}
  strike(down)
 }
}
const bindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'down',
 ArrowDown:'down',Space:'jump',KeyJ:'hit',KeyE:'confirm',KeyF:'confirm'};
window.addEventListener('keydown',e=>{
 const key=bindings[e.code];
 if(!key||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 e.preventDefault();if(e.repeat)return;
 soundOn();buttons.add(key);action(key)
});
window.addEventListener('keyup',e=>buttons.delete(bindings[e.code]));
function navAction(x,y){
 if(y>=layout.shell)return false;
 const {tx,tw,step,h,dy,x:address,aw}=toolbar();
 if(y<h){
  if(x>=tx&&x<tx+tw&&level.feed)reset();
  else if(x>=tx+tw&&x<tx+tw*2&&unlocked)startFeed(true);
 }else if(Math.abs(y-dy)<19){
  const i=Math.round((x-layout.refreshX)/step)+2;
  if(i===2){if(level.feed)startFeed(true);else reset()}
  else if(i===0&&level.feed)reset();
  else if(unlocked&&(i===1||x>=address&&x<address+aw))startFeed(true);
 }
 return true
}
function controls(){
 const names=['left','right','down','jump','hit','pogo'];
 const w=Math.min(65,(W-16)/6),h=Math.max(24,H-layout.floor-34);
 return names.map((k,i)=>({k,x:W/2+(i-3)*w+2,y:H-h-2,w:w-4,h,label:['←','→','↓','跳','攻击','下劈'][i]}))
}
function drawTouch(){
 for(const b of controls()){
  const active=held(b.k);
  box(b.x,b.y,b.w,b.h,8,active?'#d4e9ff':'#edf2f8','#dae2ec');
  label(b.label,b.x+b.w/2,b.y+b.h/2,14,INK,'center',650)
 }
}
function overLink(x,y){
 const m=geometry();
 return level.stage==='links'&&Math.abs(x-W/2)<layout.width/2&&y>=m.base&&y<=m.base+m.rowH
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 e.preventDefault();soundOn();
 const x=e.offsetX,y=e.offsetY;
 if(navAction(x,y))return;
 if(level.stage==='approach'&&inRect(x,y,challengeButton())){swarmStart();return}
 if(level.finished){startFeed(true);return}
 if(layout.touch){
  const b=controls().find(b=>inRect(x,y,b));
  if(b){canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,b.k);action(b.k);return}
 }
 if(overLink(x,y)){
  if(player.on!=='link1'){hint('先站到蓝色链接上，再双击确认。',80);return}
  if(clock-lastTap<=24&&wasOnLink)confirmLink();
  else{lastTap=clock;wasOnLink=true;clickSound()}
  return
 }
 lastTap=-100;
 if(level.stage==='links'&&player.on==='link1')return;
 if(Math.abs(player.x-x)>6)player.face=x>=player.x?1:-1;
 action('hit')
});
canvas.addEventListener('dblclick',e=>{if(overLink(e.offsetX,e.offsetY))confirmLink()});
for(const name of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(name,e=>touches.delete(e.pointerId));
canvas.addEventListener('pointermove',e=>{
 canvas.style.cursor=(level.stage==='approach'&&inRect(e.offsetX,e.offsetY,challengeButton()))||e.offsetY<layout.shell||overLink(e.offsetX,e.offsetY)||level.finished?'pointer':'default'
});
let last=0,carry=0,manual=false;
function simulate(ms){
 carry+=Math.min(60000,ms)/1000;
 while(carry>=dt-1e-10){
  if(level.stop>0){
   const pause=Math.min(carry,level.stop);
   carry-=pause;level.stop-=pause;
   if(carry<dt-1e-10)break;
  }
  if(queued&&player.swing===0){queued=false;strike(false)}
  if(player.on!=='link1')wasOnLink=false;
  tick();carry-=dt
 }
 draw()
}
function loop(now){
 if(!manual&&!document.hidden)simulate(last?clamp(now-last,0,96):0);
 last=now;requestAnimationFrame(loop)
}
window.advanceTime=ms=>{manual=true;simulate(Math.max(0,ms))};
window.resumeGameClock=()=>{manual=false;last=0};
function blurGame(){clearInput();last=carry=0}
window.addEventListener('blur',blurGame);
document.addEventListener('visibilitychange',blurGame);
window.addEventListener('resize',()=>{resizeGame();draw()});
window.render_game_to_text=()=>JSON.stringify({
 stage:level.stage,pack:level.pack,frame:clock,age:level.age,time:gameTime,viewport:[W,H],origin:'top-left, y down; player at feet',
 player,bug:level.bug,ad:level.ad,lock:level.lock,misses:level.misses,assist:level.assist,
 protection:player.hp===1&&!level.feed,pogo:level.adPogo,unlocked,freeze:level.stop,
 surfaces:surfaces(),trigger:geometry().trigger,jump:geometry().jump,feed:level.feed,finished:level.finished
},(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v);
resizeGame();
if(location.hash==='#swarm')swarmStart();
draw();requestAnimationFrame(loop);
