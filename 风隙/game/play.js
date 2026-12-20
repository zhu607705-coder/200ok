'use strict';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const keyboard={left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',jump:'Space'};
const screenKeys=Object.fromEntries(Object.keys(keyboard).map(key=>[key,'touch:'+key]));
iaido.mount(document.querySelector('#field header'));
const keys=new Set(),press=new Set(),release=new Set();
let lastTime=0,accum=0,demo=false;
const clicks=new Map(),hold=new Map(),tapTime=new Map(),dashQueue=new Map();
let hover=null;
let closeUp=false;
const camera={x:0,y:0,zoom:1};
function detail(){
 closeUp=!closeUp;
 const b=document.getElementById('zoom');
 b.textContent=closeUp?'返回全景':'角色特写';
 b.setAttribute('aria-pressed',String(closeUp));
 hover=null;draw()
}
document.getElementById('zoom').onclick=detail;
const DOUBLE_TAP=15,TOUCH_HOLD=16,HEAVY=.66;
function bindings(id){return id===2?screenKeys:keyboard}
function clearKeys(){
 players?.forEach(iaido.cancel);
 keys.clear();press.clear();release.clear();tapTime.clear();dashQueue.clear();
 clicks.clear();hold.clear();hover=null;lastTime=accum=0;
 document.querySelectorAll('.on,.down').forEach(e=>e.classList.remove('on','down'))
}
function down(code){
 if(keys.has(code)||paused||winner)return;
 unlock();keys.add(code);press.add(code);
 if(demo)return;
 for(const p of players){
  if(p.kind!=='human')continue;
  const b=bindings(p.id),dir=code===b.left?-1:code===b.right?1:0;
  if(!dir)continue;
  const last=tapTime.get(p.id);
  if(last&&last.dir===dir&&clock-last.t<=DOUBLE_TAP&&!keys.has(dir===1?b.left:b.right)){
   dashQueue.set(p.id,dir);tapTime.delete(p.id);
  }else tapTime.set(p.id,{dir,t:clock})
 }
}
function up(code){if(keys.delete(code))release.add(code)}
function pointerPoint(e){
 const b=canvas.getBoundingClientRect();
 return {x:camera.x+(e.clientX-b.left)*W/b.width/camera.zoom,
         y:camera.y+(e.clientY-b.top)*H/b.height/camera.zoom}
}
function aimAt(p,point){
 const dx=point.x-p.x,dy=point.y-(p.y-40),len=Math.hypot(dx,dy);
 return len<2?{x:p.face,y:0}:{x:dx/len,y:dy/len}
}
function attack(id,action,aim){
 clicks.set(id,{action,aim});
}
function fireFrom(h){
 if(h.pos)h.point=pointerPoint(h.pos);
 attack(h.id,h.action,aimAt(players[h.id-1],h.point));h.next=clock+(h.action==='sword'?13:14);
}
function updatePress(h,e){
 h.point=pointerPoint(e);h.pos={clientX:e.clientX,clientY:e.clientY};
 if(h.action==='iaido')return;
 if(h.touch&&e.pressure>=HEAVY&&h.action!=='wave'){
  h.action='wave';fireFrom(h)
 }
}
function heldInput(id){
 for(const h of hold.values()){
  if(h.id===2&&!h.pos)h.point={x:players[0].x,y:players[0].y-40};
  if(h.id!==id)continue;
  const p=players[id-1];
  if(!h.action&&clock-h.start>=TOUCH_HOLD){
   h.action='wave';fireFrom(h);
  }else if(h.action&&clock>=h.next&&!freeze&&!p.slash&&!p.recoil&&!p.stun&&!p.dash){
   if(h.action==='wave'&&(!p.energy||waves.some(w=>w.owner===id)))continue;
   fireFrom(h)
  }
 }
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('pointerdown',e=>{
 if(paused||winner||![0,2].includes(e.button))return;
 e.preventDefault();if(demo)toggleDemo();unlock();
 const id=mode==='duel'&&e.pointerType!=='mouse'?2:1;
 const touch=e.pointerType==='touch'||e.pointerType==='pen';
 const h={id,touch,point:pointerPoint(e),pos:{clientX:e.clientX,clientY:e.clientY},start:clock,action:null};
 canvas.setPointerCapture(e.pointerId);hold.set(e.pointerId,h);
 const p=players[id-1],a=aimAt(p,h.point);
 if(iaido.single&&e.button===0&&Math.abs(a.y)<.64&&!keys.has(bindings(id).down)&&!keys.has(bindings(id).up)){
  h.action='iaido';iaido.begin(p,Math.sign(a.x)||p.face)
 }else if(!touch){h.action=e.button===2?'wave':'sword';fireFrom(h)}
 else updatePress(h,e);
 hover=h;
});
canvas.addEventListener('pointermove',e=>{
 if(demo||paused||winner)return;
 const h=hold.get(e.pointerId);
 if(h)updatePress(h,e);
 hover=h||{pos:{clientX:e.clientX,clientY:e.clientY},id:mode==='duel'&&e.pointerType!=='mouse'?2:1,point:pointerPoint(e)}
});
canvas.addEventListener('pointerup',e=>{
 const h=hold.get(e.pointerId);if(!h)return;
 if(h.action==='iaido'){
  const p=players[h.id-1],dir=p.iai?.face;
  if(iaido.release(p,()=>{}))attack(h.id,'sword',{x:dir,y:0})
 }
 if(h.touch&&!h.action){
  h.action=clock-h.start>=TOUCH_HOLD?'wave':'sword';h.point=pointerPoint(e);fireFrom(h)
 }
 hold.delete(e.pointerId);
 if(h.touch)hover=null;
});
for(const event of ['pointercancel','lostpointercapture']){
 canvas.addEventListener(event,e=>{const h=hold.get(e.pointerId);if(h?.action==='iaido')iaido.cancel(players[h.id-1]);if(hold.delete(e.pointerId))hover=null})
}
canvas.addEventListener('pointerleave',e=>{if(!hold.has(e.pointerId))hover=null});
function drawAim(g){
 if(!hover||demo||paused||winner)return;
 const p=players[hover.id-1],a=aimAt(p,hover.pos?pointerPoint(hover.pos):hover.point);
 g.save();font(g,11);
 for(let i=0;i<4;i++){
  const s=52+13*i;
  g.globalAlpha=.83-i*.14;
  label(g,'.',p.x+a.x*s,p.y-40+a.y*s,p.id===1?blue:ember)
 }
 g.restore()
}
function consume(id){
 heldInput(id);
 const pressed=new Set(),released=new Set(),held=new Set();
 for(const [key,code] of Object.entries(bindings(id))){
  if(keys.has(code))held.add(key);
  if(press.delete(code))pressed.add(key);
  if(release.delete(code))released.add(key);
 }
 const has=k=>Number(held.has(k)||pressed.has(k));
 const x=has('right')-has('left'),y=has('down')-has('up');
 const cmd=clicks.get(id),dashDir=dashQueue.get(id);
 if(cmd)pressed.add(cmd.action);
 if(dashDir&&!(has('left')&&has('right')))pressed.add('dash');
 players[id-1].input={down:[...pressed],up:[...released]};
 clicks.delete(id);dashQueue.delete(id);
 return {x,y,pressed,released,held,aim:cmd?.aim,dashDir}
}
// Replays use logical commands, including the sampled two-dimensional aim.
const demoSteps=new Map([[20,"d"],[47,""],[66,"k"],[67,""],[95,"a"],[115,""],[120,"dt"],[161,"dstj"],[163,"dt"],[182,"tl"],[184,"t"],[199,""],[234,"d"],[251,"dj"],[252,""],[254,"k"],[255,""],[278,"d"],[286,"uj"],[287,"dt"],[300,"t"],[315,""],[336,"st"],[338,"a"],[350,"al"],[358,"asj"],[361,"a"],[392,""],[404,"i"],[405,""],[410,"at"],[423,"t"],[453,"stj"],[455,""],[471,"at"],[497,""],[506,"al"],[514,"aj"],[516,"a"],[538,""],[550,"dk"],[551,""],[616,""]]);
function markDemo(on){
 demo=on;
 document.getElementById('demo').textContent=on?'接管 ▪':'演示 ▷';
 document.querySelector('footer').hidden=on;
}
function demoTick(){
 if(clock>=616){markDemo(false);clearKeys();return}
 if(!demoSteps.has(clock))return;
 const input=demoSteps.get(clock),map={d:'right',a:'left',s:'down',t:'jump',u:'up'};
 const next=[...input].map(c=>bindings(1)[map[c]]).filter(Boolean);
 for(const code of keys)if(!next.includes(code))up(code);
 for(const code of next)down(code);
 const side=input.includes('a')?-1:input.includes('d')?1:players[0].face;
 if(input.includes('l'))dashQueue.set(1,side);
 if(input.includes('i'))attack(1,'fork');
 if(input.includes('j'))attack(1,'sword',input.includes('u')?{x:0,y:-1}:null);
 if(input.includes('k'))attack(1,'wave',clock===550?{x:.934,y:-.357}:{x:side,y:0})
}
function toggleDemo(){
 if(demo){markDemo(false);clearKeys();return}
 unlock();reset('solo');markDemo(true);
}
document.getElementById('demo').onclick=toggleDemo;
function help(){
 const f=document.querySelector('footer');
 const items=['A D 移动','W S 上下','空格 跳跃','AA DD 冲刺','左键 挥刀','右键 发波','S 空格 下穿'];
 f.innerHTML=items.map(s=>'<span>'+s.replace(/(\S+) /g,'<kbd>$1</kbd> ')+'</span>').join('');
 document.querySelector('main').classList.toggle('duel',mode==='duel');
}
document.getElementById('fork').onclick=()=>{
 if(paused||winner)return;
 if(demo)toggleDemo();
 attack(1,'fork');
};
function toggle(){
 if(winner)return reset();
 paused=!paused;if(!demo)clearKeys();document.getElementById('pause').textContent=paused?'继续':'暂停';draw();
}
function reset(m=mode){
 paused=false;markDemo(false);clearKeys();start(m);document.getElementById('pause').textContent='暂停';
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===mode));help();draw();
}
document.getElementById('reset').onclick=()=>reset();
document.getElementById('pause').onclick=toggle;
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>reset(b.dataset.mode));
document.getElementById('audio').onclick=()=>{sound=!sound;document.getElementById('audio').textContent='音效 '+(sound?'开':'关');unlock()};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing||e.repeat)return;
 if(Object.values(keyboard).includes(e.code)){
  e.preventDefault();if(demo)toggleDemo();down(e.code);
 }
});
window.addEventListener('keyup',e=>up(e.code));
function unfocus(){
 if(demo)markDemo(false);
 clearKeys();
}
window.addEventListener('blur',unfocus);
document.addEventListener('visibilitychange',unfocus);
for(const [key,label] of Object.entries({left:'←',right:'→',up:'↑',down:'↓',jump:'跳',sword:'刀',wave:'波',fork:'叉'})){
 const b=document.createElement('button');b.textContent=label;
 b.dataset.action=key;
 let code;
 b.onpointerdown=e=>{
  if(paused||winner||e.button!==0)return;
  e.preventDefault();if(demo)toggleDemo();unlock();
  b.setPointerCapture(e.pointerId);b.classList.add('on');
  const id=mode==='duel'?2:1;
  code=bindings(id)[key];
  if(code)down(code);
  else if(key==='fork')attack(id,key);
  else{
   const h={id,action:key,point:{x:players[0].x,y:players[0].y-40}};
   hold.set(e.pointerId,h);fireFrom(h);
  }
 };
 b.onlostpointercapture=e=>{b.classList.remove('on');if(code)up(code);hold.delete(e.pointerId)};
 document.getElementById('touch').appendChild(b);
}
const hint=document.createElement('small');
hint.textContent='轻点挥刀 · 重按 / 长按发波';
document.getElementById('touch').appendChild(hint);
function advance(ms){
 accum+=ms;
 while(accum>=STEP-1e-7){tick();accum-=STEP}
 draw(Math.max(0,accum/STEP));
}
let manual=false;
function loop(now){
 if(!manual&&!document.hidden&&!paused&&(!winner||particles.length||traces.length||arcs.length||waves.length)&&lastTime)advance(Math.min(100,now-lastTime));
 lastTime=now;
 requestAnimationFrame(loop);
}
window.advanceTime=ms=>{manual=true;advance(ms)};
window.render_game_to_text=()=>JSON.stringify({mode,character:'v13',camera,demo,paused,winner,frame,freeze,clock,coordinates:'1280x720 pixels, top left origin, +y down, feet anchor',players:players.map(p=>({id:p.id,x:p.x,y:p.y,vx:p.vx,vy:p.vy,face:p.face,hp:p.hp,stamina:p.stamina,pose:cursorV13.select(p).name,tail:p.cloth.at(-1),energy:p.energy,ground:p.ground,jumps:p.jumps,airDash:p.airDash,dash:p.dash,stun:p.stun,invul:p.invul,delay:p.delay,hitWindow:p.hitWindow,charge:p.charge,forkCD:p.forkCD,recoil:p.recoil,attack:p.slash,input:p.input,last:p.last})),platforms,ball,forks,spikes,waves,waveTrails:traces.map(s=>({id:s.id,phase:s.kind||'flight',age:clock-s.born,after:s.ended===null?null:clock-s.ended})),particles:particles.length,keys:[...keys],recent:events.slice(-5)});
reset();requestAnimationFrame(loop);
