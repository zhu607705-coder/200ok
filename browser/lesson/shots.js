'use strict';
// Projectiles live in page space. The shared Wind Rift renderer retains the
// trail after the projectile is consumed, independent of the scrolling camera.
const shots=(()=>{
 const scale=()=>clamp(layout.scale*.73,.46,.8);
 const fx=createBladeFx({scale,verticalUnits:60,floor:()=>layout.floor-(level?.feed?.scroll||0),charging:()=>false,power:()=>0});
 let cursor=null,list=[],pointer=null,cool=0,pose=0,angle=0,face=1,queuedAim=null;
 function stop(acceptTap=false){
  if(acceptTap&&pointer&&!pointer.pending&&!pointer.fired&&!player.dive&&cool<=6&&player.swing<=6)
   queuedAim=pointer.id==='key'?keyboardTarget():{x:pointer.x,y:pointer.y};
  pointer=null;
 }
 function point(e){
  if(e.pointerType==='mouse'||e.pointerType==='pen'){
   cursor={x:e.offsetX,y:e.offsetY};
  }
 }
 function keyboardTarget(){
   const dx=Number(held('right'))-Number(held('left'));
   const dy=Number(held('down'))-Number(held('up'));
   if(dx||dy)return {dx,dy};
   return cursor||{dx:player.face,dy:0};
 }
 function keyboard(){
   if(pointer||!allowed())return;
   pointer={id:'key',pending:false,age:0};
   shoot()
 }
 function releaseKey(){if(pointer?.id==='key')stop(true)}
 function clear(){stop();cursor=null;queuedAim=null;list=[];cool=pose=0;if(player)player.wavePose=0;fx.clear()}
 function allowed(){return !level.finished&&!redSignal()&&!lockedInTrain()&&!['airdrop','reflow'].includes(level.stage)}
 function shoot(aim=pointer){
  if(!aim||cool||!allowed()||player.dive||player.swing>6)return;
  aim.fired=true;queuedAim=null;
  const p=player,s=layout.scale;
  // Resample at each launch, including held K while walking or scrolling.
  const target=aim.id==='key'?keyboardTarget():aim;
  const dx=target.dx??(target.x-p.x),dy=target.dy??(target.y-(level.feed?.scroll||0)-(p.y-30*s));
  angle=target.dx===undefined&&Math.hypot(dx,dy)<2?(p.face<0?Math.PI:0):Math.atan2(dy,dx);
  face=p.face=dx===0?p.face:Math.sign(dx);
  const speed=clamp(W/68,9,18);
  const w={x:p.x,y:p.y-30*s,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed};
  fx.begin(w);list.push(w);cool=23;pose=12;
  p.wavePose=pose;p.waveFace=face;
  level.intro=1;dispatch('wave-fired',{vx:w.vx,vy:w.vy})
 }
 // Some touchscreens report 1 for every tap. Accept full-scale pressure
 // only after an actual change, or when using a pressure-sensitive pen.
 function firm(e){
  return e.pressure>=.66&&(e.pressure<1||e.pointerType==='pen'||pointer?.variable);
 }
 function begin(e,touch){
  if(!allowed())return;
  // Remember the direction when the second finger touches the screen. A
  // short tap may finish after the player has already lifted the stick.
  pointer={id:e.pointerId,x:e.offsetX,y:e.offsetY,pending:touch&&!firm(e),up:thumb.raised,startPressure:e.pressure,age:0};
  canvas.setPointerCapture(e.pointerId);
  if(!pointer.pending)shoot()
 }
 function move(e){
  if(pointer?.id!==e.pointerId)return false;
  pointer.x=e.offsetX;pointer.y=e.offsetY;
  if(e.pressure!==pointer.startPressure)pointer.variable=true;
  if(pointer.pending&&firm(e)){pointer.pending=false;shoot()}
  return true
 }
 function end(e){
  if(pointer?.id!==e.pointerId)return;
  const tap=pointer.pending&&e.type==='pointerup',up=pointer.up;
  stop(e.type==='pointerup');
  if(tap){
   action('hit',Math.abs(e.offsetX-player.x)>6?Math.sign(e.offsetX-player.x):player.face,up)
  }
 }
 function impact(w,x,y,r){
  const vx=w.vx,vy=w.vy;
  const t=sat(((x-w.x)*vx+(y-w.y)*vy)/(vx*vx+vy*vy));
  return Math.hypot(w.x+t*vx-x,w.y+t*vy-y)<=r
 }
 function advance(w){
  const L=level,f=L.feed,e=f?.event,s=layout.scale;
  let contact=false;
  if(L.stage==='combat'&&L.age>=30){
   const victims=[L.bug,...L.pack].filter(b=>b.hp&&impact(w,b.x,b.y-12*s,24*s));
   if(victims.length){
    const b=victims.sort((a,b)=>Math.abs(a.x-w.x)-Math.abs(b.x-w.x))[0];
    hitBug(b,'wave');contact=true
   }else if(L.ad.alive&&impact(w,L.ad.x,L.ad.y+9*s,19*s)){
    hint('广告会挡住剑波，跳到上方再下劈。',62);contact=true
   }
  }
  if(e?.key==='bug'){
   const b=rivals.active();
   if(b&&b.hp&&impact(w,b.x,b.y-22*s,31*s)){rivals.waveHit(b);contact=true}
  }
  if(e?.key==='relay'){
   const card=f.platforms[f.cleared+1];
   if(impact(w,card.x+(e.lane-1)*card.w*.32,card.y-21,16*s+4)){
    credit(e);contact=true
   }
  }
  if(e?.key==='intercept'&&!e.blocked&&!e.missed){
   const card=f.platforms[f.cleared+1];
   if(impact(w,e.bolt,card.y-30*s,17*s+4)){
    e.blocked=true;credit(e);contact=true
   }
  }
  w.x+=w.vx;w.y+=w.vy;
  const screenY=w.y+(f?.scroll||0);
  if(contact||w.x<0||w.x>W||screenY<(f?feedHead():layout.shell)||screenY>=layout.floor){
   fx.end(w,contact?'hit':'wall');return false
  }
  fx.sample(w);return true
 }
 function tick(){
  fx.step();
  if(cool)cool--;
  if(pose)pose--;
  player.wavePose=pose;player.waveFace=face;
  if(queuedAim&&!cool){shoot(queuedAim);queuedAim=null}
  if(pointer){
   if(++pointer.age>=16)pointer.pending=false;
   if(!pointer.pending)shoot()
  }
  list=list.filter(advance);
 }
 function draw(ctx){
  fx.draw(ctx);
  if(pointer?.id!=='key'&&!pose)return;
  const s=layout.scale,ox=player.x,oy=player.y-30*s;
  const aim=pointer?.id==='key'?keyboardTarget():null;
  const dx=aim?.dx??(aim?aim.x-ox:Math.cos(angle));
  const dy=aim?.dy??(aim?aim.y-(level.feed?.scroll||0)-oy:Math.sin(angle));
  const a=Math.atan2(dy,dx);
  ctx.save();ctx.translate(ox,oy);ctx.rotate(a);
  ctx.globalAlpha=aim ? .9 : pose/14;
  ctx.strokeStyle='#08698e';ctx.lineWidth=1.6;ctx.lineCap='round';
  const end=110*s;
  ctx.beginPath();ctx.moveTo(end-7,-4);ctx.lineTo(end,0);ctx.lineTo(end-7,4);ctx.stroke();
  ctx.setLineDash([2,6]);ctx.beginPath();ctx.moveTo(65*s,0);ctx.lineTo(end-9,0);ctx.stroke();
  ctx.restore();
 }
 return {clear,stop,begin,move,end,tick,point,keyboard,releaseKey,emit:fx.emit,draw,
   forgetCursor(){cursor=null},get keyboardHeld(){return pointer?.id==='key'},
   observe(){fx.motion(player)},
   cancelPose(){queuedAim=null;pose=player.wavePose=0},
   get aim(){return pose?{angle,face,progress:1-pose/12}:null},
   state:()=>({cool,held:!!pointer,projectiles:list,...fx.state()})}
})();
