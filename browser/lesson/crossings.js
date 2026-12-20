'use strict';
// All distances are fractions of the current platform. The crossing point
// used for hit detection is also the train nose / cutting edge we draw.
const crossings=(()=>{
 const trains=[
  {name:'01 区间',color:'#167dc1',wait:54,travel:56,dir:1,cars:2},
  {name:'02 快车',color:'#cc3448',wait:40,travel:35,dir:-1,cars:1},
  {name:'03 末班',color:'#7443c2',wait:58,travel:44,dir:1,cars:3}
 ];
 const attacks=[
  {name:'蓄力斩',windup:44,travel:35,fake:0},
  {name:'虚晃 · 快刀',windup:20,travel:20,fake:28},
  {name:'快刀',windup:25,travel:19,fake:0},
  {name:'虚晃 · 慢刀',windup:47,travel:35,fake:32}
 ];
 const rail=e=>e.key==='express';
 function phase(e,name,duration){
  e.phase=name;e.left=duration;e.duration=duration
 }
 function prepare(e,card){
  const train=rail(e),plan=(train?trains:attacks)[e.count];
  e.plan=plan;e.parried=e.good=e.failed=e.met=false;
  e.direction=train?plan.dir:(e.count%2?-1:1);
  e.sweep=-e.direction*.56;e.target=0;
  e.length=train?Math.min(.35,(12+plan.cars*32)*layout.scale/card.w):.06;
  phase(e,train?'signal':'lure',train?plan.wait:32);
  tone(train?660:300,train?790:480,.13,0,.045);
 }
 function hint(e){
  const tally='  '+e.count+' / '+e.goal;
  if(e.failed)return '[擦伤 −2 秒] 留在本层，再试一次';
  if(e.good)return (e.parried?'[弹反] 打碎刀锋':'[越过] 安全通过')+tally;
  if(rail(e))return '[跳跃] 让整列车从脚下通过'+tally;
  if(e.phase==='lure')return '[诱导] 红叉锁定前移动，骗出落点'+tally;
  if(e.phase==='feint')return '[虚招] 橙色残影无伤，别急着跳';
  return '[迎击] 跳过刀锋，或面向来刀挥剑'+tally
 }
 function step(e,card,on,here){
  const train=rail(e),plan=e.plan;
  if(e.phase==='rest'){
   if(--e.left<=0)prepare(e,card);
   return
  }
  if(!on&&!e.jumped&&e.phase!=='cross')return;
  if(e.phase==='lure'){
   // Bait follows only during wind-up. After the lock, stepping behind
   // the marked stopping point gets the same reward as a jump.
   e.target=clamp(here,-.45,.45);
   if(--e.left<=0){
    e.stop=clamp(e.target+e.direction*.105,-.56,.56);
    phase(e,plan.fake?'feint':'ready',plan.fake||plan.windup);
    tone(450,230,.1);
   }
   return
  }
  if(e.phase==='feint'){
   if(e.left===plan.fake-5)tone(900,260,.16,.01,.04);
   if(--e.left<=0)phase(e,'ready',plan.windup);
   return
  }
  if(e.phase==='ready'||e.phase==='signal'){
   if(e.left===12){tone(train?780:620,train?620:1200,.14);if(train)tone(630,510,.13,.1)}
   if(--e.left<=0){
    phase(e,'cross',plan.travel);
    tone(train?240:1060,train?98:170,train?.36:.18,0,.06,'sawtooth');
   }
   return
  }
  const d=e.direction,prev=e.sweep;
  const u=1-(--e.left/plan.travel);
  e.sweep=lerp(-d*.56,train?d*(.56+e.length):e.stop,u);
  const before=(here-prev)*d,now=(here-e.sweep)*d;
  const height=card.y-player.y,k=layout.scale;
  if(!train&&on&&swordLive(player)&&player.bladeFace===-d&&now>=-.02&&now*card.w<64*k){
   e.parried=true;pass(e,card);return
  }
  if((on||e.jumped)&&before>=-e.length-.015&&now<.015){
   e.met=true;
   if(height<(train?27:23)*k){
    e.failed=true;phase(e,'rest',25);
    level.feed.timeLeft=Math.max(1,level.feed.timeLeft-120);
    burst(player.x,card.y-12*k,feedRed);tone(200,60,.18);
    return
   }
  }
  if(e.left<=0){
   if((on||e.jumped)&&(!train||e.met))pass(e,card);
   else phase(e,'rest',18)
  }
 }
 function pass(e,card){
  e.good=true;phase(e,'rest',18);
  if(e.parried){
   burst(card.x+card.w*e.sweep,card.y-16*layout.scale,'#027aac',24);
   level.stop=.035;chime()
  }
  credit(e)
 }
 function trainSprite(g,e,k){
  const cars=e.plan.cars;
  // Short coupled coaches with independently lit windows and two bogies.
  g.save();g.scale(k,k);
  for(let i=0;i<cars;i++){
   const x=-37-i*32;
   box(x, -24, i?31:37,20,i?3:7,'#28405b');
   box(x+1,-23,i?29:34,17,3,'#e8f1f8');
   box(x+1,-12,i?29:34,3,0,e.plan.color);
   for(let j=0;j<3;j++)box(x+3+j*9,-21,7,7,1,j===1?'#ffc256':'#285987');
   for(const z of [6,24]){dot(x+z,-4,3.5,dark);dot(x+z,-4,1.45,'#a2b1c4')}
   if(!i){dot(-2,-10,2,'#ffca59');label('»',-6,-17,9,WHITE,'center',700,mono)}
  }
  g.save();g.translate(-17,-33);g.scale(e.direction,1);
  box(-10,-6,20,12,3,e.plan.color);label(e.plan.name.slice(0,2),0,0,10,WHITE,'center',800,mono);
  g.restore();g.restore()
 }
 function blade(e,feint){
  const col=feint?'#de8c30':e.plan.travel<25?'#ab2762':'#c12336';
  const tick=1-e.left/e.duration;
  const attacking=e.phase==='cross',fast=e.plan.travel<25;
  c.save();c.scale(e.direction,1);
  for(let i=1;i<6;i++){
   c.globalAlpha=.8-i*.13;
   label(['+','-','~','=','>'][i-1],-i*10,-10+Math.sin(i*10+tick*18)*7,14,col,'center',800,mono)
  }
  c.globalAlpha=1;
  const cx=-25,cy=-23+Math.sin(clock*.24)*2;
  // A fencer made of type. An amber projection leaves its mask behind.
  for(let i=0;i<3;i++){
   const a=attacking?i*3:0;
   label([' .xKp.','dM#0X>',' v0V '][i],cx-a,cy+(i-1)*8,9,feint?col:'#513051','center',800,mono);
  }
  label('=',cx+6,cy,13,feint?'#ffe27a':'#ed3455','center',900,mono);
  label('>>',-9,-16,15,col,'center',900,mono);
  if(attacking){
   for(let i=0;i<12;i++){
    const u=(i*.38+tick*2)%1;
    c.globalAlpha=.94*(1-u);
    label(i%2?'+':'-',-9-u*(fast?94:67),-16+Math.sin(i*77)*(5+u*22),10,col,'center',800,mono);
   }
   c.globalAlpha=1
  }
  for(let j=-3;j<=3;j++){
   label(j<0?'\\':j>0?'/':'>',-Math.abs(j)*4,-16+j*5,10,col,'center',900,mono)
  }
  c.restore()
 }
 function draw(e,card,hover){
  const w=card.w,y=card.y,x=card.x,k=layout.scale,d=e.direction;
  const side=x-d*w*.45,train=rail(e),q=1-e.left/e.duration;
  const tally='  '+e.count+'/'+e.goal;
  if(e.phase==='rest'){
   if(e.parried){
    const xx=x+e.sweep*w;
    c.save();c.globalAlpha=1-q;
    for(let i=0;i<12;i++){
     const a=i*Math.PI/6,r=(13+q*55)*k;
     label('/+*-'[i%4],xx+r*Math.cos(a),y-19*k+r*Math.sin(a),13,i%2?'#087fa5':'#e29311','center',800,mono);
    }
    c.restore();
   }
   hover(e.failed?'擦伤  −2 秒':e.parried?'完美弹反':e.good?'通过'+tally:'回到平台',card.x);
   return
  }
  if(train){
   line(x-w*.5,y-2,x+w*.5,y-2,'#566b82',2);
   for(let i=0;i<20;i++){const xx=x-w*.47+i*w*.049;line(xx,y-5,xx,y+1,'#53657b',2)}
   if(e.phase==='signal'){
    const warn=e.left<=12;
    box(side-7,y-39,14,31,4,dark);
    dot(side,y-31,4.2,warn?'#ff604a':'#593c45');dot(side,y-18,4.2,warn?'#444d58':'#ffd641');
    for(let j=0;j<3;j++)label(d>0?'>':'<',side+d*(17+j*11),y-19,13,warn?feedRed:'#be6511','center',800,mono);
   }else{
    const xx=x+w*e.sweep;
    c.save();c.beginPath();c.rect(x-w*.5-7,y-51,w+14,57);c.clip();
    c.translate(xx,y);c.scale(d,1);
    for(let i=1;i<5;i++)label(i%2?'-':'+',-e.length*w-i*8,-11+Math.sin(i+clock*.3)*6,12,'#a64a3b','center',700,mono);
    trainSprite(c,e,e.length*w/(e.plan.cars*32+5));c.restore()
   }
   hover((d>0?'→ ':'← ')+e.plan.name+tally);
   return
  }
  const target=x+e.target*w;
  const color=e.phase==='feint'?'#c5790d':e.phase==='lure'?'#7352ae':feedRed;
  label('×',target,y-8,20,color,'center',900,mono);
  if(e.phase!=='lure'){
   const end=x+e.stop*w;
   line(side,y-3,end,y-3,color,3);
   box(end-2,y-12,4,12,1,color);
  }
  if(e.phase==='cross'||e.phase==='feint'){
   const fake=e.phase==='feint';
   const hx=fake?lerp(side,target,.74*Math.sin(q*Math.PI)):x+e.sweep*w;
   at(hx,y,k,()=>blade(e,fake));
  }else{
   at(side,y,k,()=>{blade(e,false);label('!',0,-45,17,color,'center',900,mono)});
   box(side-21,y-4,42*q,4,2,color)
  }
  const text=e.phase==='lure'?'引刀 · 即将锁定':e.phase==='feint'?'虚招 · 稳住':e.plan.travel<25?'快刀':'慢刀';
  hover(text+tally,card.x)
 }
 return {prepare,step,draw,hint}
})();
