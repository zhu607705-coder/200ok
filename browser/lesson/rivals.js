'use strict';
// Positions are fractions of the current card. The same lane drives collision,
// warnings and animation, including during a rotation or camera movement.
const rivals=(()=>{
 // 60 Hz. Leave the actual dash and shock travel times alone so existing
 // jump and counter timings still work. Only anticipation and rest change.
 const normal={tell:84,open:140},enraged={tell:63,open:114};
 const tempo=b=>b.rage?enraged:normal;
 const hitPlayer=from=>damage(from,.5);
 const roster={
  4:{name:'弹窗钳',color:'#ed3b2a',light:'#ffbb43',move:'横冲'},
  12:{name:'复写蛾',color:'#753bc7',light:'#d499ff',move:'镜像交叉'},
  20:{name:'吞榜兽',color:'#c61039',light:'#ffae2e',move:'重踏'}
 };
 const preview={'#claw':4,'#mirror':12,'#king':20,'#finalhit':24};
 const active=()=>level?.feed?.event?.key==='bug'?level.feed.bugs.find(b=>b.index===level.feed.cleared+1):null;
 const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const pauseMotion=()=>lessMotion.matches;
 function phase(b,name,duration){
  b.phase=name;b.frames=duration;b.age=0;
  dispatch('rank-attack',{index:b.index,phase:name,hp:b.hp});
 }
 function begin(card){
  const b=active(),side=player.x>card.x?-1:1;
  Object.assign(b,{max:b.hp,dir:-side,lane:.31*side,phase:'',round:0,impact:0,block:0,
    hitBy:level.slashId,shake:0,rage:false,parries:0,fx:[],flash:0,alt:false});
  b.x=card.x+card.w*b.lane;
  phase(b,'enter',48);
  tone(105,690,.35);tone(830,88,.24,.32);
 }
 function spawn(i){
  startFeed(true,i-1);
  const f=level.feed,card=f.platforms[i];
  Object.assign(player,{x:card.x-card.w*.18,y:card.y,on:card.id});
  f.scroll=layout.floor-player.y-(layout.floor-layout.shell)*.29;
  feedLanding(card,false);tabCursor.init()
 }
 function crack(b,power,ink){
  b.impact=power;b.shake=pauseMotion()?0:power;
  for(let j=0;j<power*4;j++){
   const a=j*2.4,v=1+(j*31%19)*.42;
   b.fx.push({x:b.lane,y:-25,vx:v*Math.cos(a),vy:v*Math.sin(a)-2,life:18+j%17,ink:j%3?ink:'#ffad23',mark:'×+/!#*'[j%6]});
  }
  tone(130+power*10,46,.15);tone(1270,240,.075);
 }
 function warn(b){
  b.round++;
  b.from=b.lane;
  b.to=-Math.sign(b.lane||1)*.33;
  b.dir=Math.sign(b.to-b.lane);
  b.tagged=false;b.block=0;
  phase(b,'tell',tempo(b).tell);tone(249,600,.24)
 }
 function stun(b){
  phase(b,'open',tempo(b).open);b.block=0;
  crack(b,7,'#19ac99');tone(850,1260,.16);
 }
 function wound(b,n,parry=false){
  if(b.hurt||!b.hp)return;
  b.hp=Math.max(0,b.hp-n);b.hurt=11;b.flash=4;b.hitBy=level.slashId;
  level.feed.event.count=b.max-b.hp;
  player.hit=true;
  level.stop=parry?.087:.043;
  if(parry){b.parries++;player.inv=Math.max(player.inv,23);b.reward=30;}
  crack(b,parry?10:6,roster[b.index].color);
  if(!b.hp){
   phase(b,'return',48);level.stop=.095;crack(b,15,roster[b.index].color);
   tone(310,1330,.48,.07);tone(1130,1590,.17,.49);return
  }
  if(b.index===20&&!b.rage&&b.hp<=b.max/2){
   b.rage=true;phase(b,'rage',62);crack(b,11,'#ec233e');
   tone(98,50,.5);tone(200,70,.4,.18);return
  }
  if(b.index===12&&b.hp===2&&!b.alt){
   b.alt=true;phase(b,'swap',35);b.from=b.lane;return
  }
  if(parry)stun(b)
 }
 function step(card){
  const b=active(),p=player,s=layout.scale,f=level.feed;
  b.age++;
  for(const k of ['flash','hurt','impact','shake','block','reward'])if(b[k])b[k]--;
  b.fx=b.fx.filter(q=>{
   q.x+=q.vx*s/card.w;q.y+=q.vy;q.vy+=.24;return --q.life>0
  });
  const u=sat(b.age/b.frames),end=b.age>=b.frames;
  const sync=()=>{b.x=card.x+b.lane*card.w;b.y=card.y};
  sync();
  if(b.phase==='return'){
   if(end){
    f.remain--;
    const bonus=b.index===20?5:3;
    f.timeLeft=Math.min(feedLimit,f.timeLeft+bonus*60);
    f.reclaim={index:b.index,rage:b.rage,start:clock,bonus};
    finishBeat();hint('热榜夺回！　+'+bonus+' 秒',78)
   }
   return
  }
  if(b.phase==='enter'||b.phase==='rage'){
   if(end)warn(b);return
  }
  if(b.phase==='swap'){
   b.lane=b.from*Math.cos(Math.PI*u);sync();if(end)warn(b);return
  }
  if(b.phase==='tell'&&end){
   phase(b,b.index===20?'leap':'rush',b.index===20?(b.rage?24:33):24);
   tone(640,91,.25);return
  }
  if(b.phase==='leap'){
   b.lane=lerp(b.from,b.to,smooth(u));sync();
   if(end){
    b.radius=0;phase(b,'shock',b.rage?36:50);crack(b,12,'#ff6034');tone(95,32,.36);
    if(Math.abs(b.x-p.x)<34*s&&Math.abs(p.y-card.y)<17*s){b.tagged=true;hitPlayer(b.x)}
   }
   return
  }
  if(b.phase==='rush'){
   b.lane=lerp(b.from,b.to,smooth(u));sync()
  }
  const dx=b.x-p.x,dy=card.y-p.y,ground=Math.abs(dy)<20*s;
  const swing=p.swing>=6&&b.hitBy!==level.slashId&&dy>=-12*s&&dy<=49*s;
  const reach=d=>Math.abs(d)<geometry().reach+8*s&&d*p.bladeFace>=-16*s;
  const blade=swing&&reach(dx);
  const mirror=b.index===12,clone=card.x-b.lane*card.w;
  const dive=p.dive&&dy>0&&dy<62*s&&Math.abs(dx)<37*s;
  if(dive&&b.phase!=='tell'){
   lift(geometry().step*.86,16);wound(b,2,true);return
  }
  if(b.phase==='open'){
   if(blade)wound(b,1);
   else if(mirror&&swing&&reach(clone-p.x)){
    b.block=24;b.hitBy=level.slashId;tone(310,120,.13);
   }
   if(end&&b.phase==='open')warn(b);return
  }
  if(b.phase==='tell'){
   if(blade&&!b.block){b.block=12;tone(210,90,.065)}
   return
  }
  if(b.phase==='rush'){
   if(blade&&Math.abs(dx)<63*s){wound(b,1,true);return}
   if(ground&&!b.tagged&&(Math.abs(dx)<26*s||mirror&&Math.abs(clone-p.x)<22*s)){
    b.tagged=true;hitPlayer(Math.abs(dx)<26*s?b.x:clone);
   }
  }else if(b.phase==='shock'){
   b.radius=u*card.w*1.04;
   const dist=Math.abs(dx)-b.radius;
   if(!b.tagged&&swing&&p.bladeFace*dx>=0&&dist>=-12*s&&dist<54*s){
    b.tagged=true;wound(b,1,true);return
   }
   if(!b.tagged&&ground&&Math.abs(dist)<18*s){b.tagged=true;hitPlayer(b.x)}
  }
  if(end)stun(b)
 }
 function hintText(){
  const b=active(),touch=layout.touch;
  switch(b.phase){
   case 'enter':return '[热榜失控] '+roster[b.index].name+' 正在入侵';
   case 'return':return '[破防] 推送已被打回热榜';
   case 'rage':return '[暴走] 下一次重踏会加速';
   case 'swap':return '[交换] 看清青色眼睛的位置';
   case 'open':return b.index===12?'[反击] 追击青色眼睛的真身':'[破防] 靠近连续挥剑，或跳起下劈';
   case 'leap':case 'shock':return '[震波] 跳起躲避，或迎着红浪挥剑';
   default:return b.index===20?'[重踏] 远离落点，跳过震波':'['+roster[b.index].move+'] '+(touch?'上推跳过，或点按格挡':'跳过红线，或迎击格挡')
  }
 }
 // Pixel silhouettes with type as armour, limbs and facial features.
 function sprite(id,x,y,k,face,pose='idle',ghost=false,flash=false,rage=false){
  const boss=id===20,moth=id===12,open=pose==='open';
  const ink='#261733',tone=roster[id],red=ghost?'#9784b5':tone.color;
  const core=ghost?'#afa1c8':open||moth?'#43fbe4':tone.light;
  const beat=Math.sin(clock*.22),run=pose==='rush',lifted=pose==='leap';
  const paint=(x,y,w,h,col)=>box(x,y,w,h,0,flash?'#fff':col);
  const type=(str,x,y,sz,col)=>label(str,x,y,sz,col,'center',900,mono);
  c.save();c.translate(x,y);c.scale(k*face,k);
  if(ghost)c.globalAlpha*=.45;
  if(pose==='tell')c.scale(1.08,.88+beat*.032);
  if(open)c.rotate(.065*beat);
  if(moth)c.translate(0,-10+4*beat);
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   if(moth){
    c.translate(12,-25);c.rotate(.32*beat);
    path('M0 3L13 -19H21V-25H41V-8H36V0H25L34 8V19H23V24H12L0 12Z',ink);
    path('M5 2L17 -14H25V-20H36V-10H31V-5H20L8 7Z',red);
    path('M8 11H23V7H29V16H21V19H14Z','#b56cff');
    type('>>',24,-10,10,WHITE);
   }else{
    const foot=lifted?6:run?4*d*beat:1.4*beat*d;
    for(let j=0;j<2;j++){
     const l=11+j*10;
     line(l,-15,l+6,-6+foot,ink,5);paint(l+3,-6+foot,10,5,ink);
     paint(l+6,-6+foot,6,2,red)
    }
    c.translate(22,-21+3*d*beat);c.rotate(d*.13*beat+(open?.5:0));
    paint(0,-5,13,11,ink);
    if(boss){
     paint(8,-19,21,29,ink);paint(5,-13,27,16,ink);
     for(let j=0;j<3;j++){paint(10+6*j,-16,4,12,red);paint(10+6*j,-16,4,4,tone.light)}
     type('#',18,1,13,core);
    }else{
     path('M4 -6H9V-16H27V-7H16V-2H23V7H10V4H4Z',ink);
     paint(12,-13,12,4,red);paint(12,0,8,4,red);
     type('×',9,-5,10,core)
    }
   }
   c.restore()
  }
  if(boss){
   for(let i=0;i<3;i++){
    c.save();c.translate(0,-34);c.rotate((i-1)*.15);
    paint(-29,-15,58,34,ink);paint(-26,-12,52,6,red);c.restore()
   }
   if(!open){
    path('M-24 -50L-29 -69L-11 -60L0 -77L11 -60L29 -69L24 -50Z','#ffb91f',ink,3);
    type('#',0,-60,15,'#a72a24')
   }
  }else{
   for(const d of [-1,1]){line(d*9,-41,d*17,-53+beat*2,ink,2);paint(d*17-3,-56+beat*2,6,6,core)}
  }
  const w=moth?17:25;
  paint(-w,-43,2*w,32,ink);paint(-w-3,-38,2*w+6,22,ink);
  paint(-w+2,-41,w*2-4,7,red);
  type('...',-w+10,-40,12,WHITE);type('×',w-6,-37,10,WHITE);
  paint(-w+3,-31,w*2-6,15,'#120f27');
  if(open&&!moth)type('×_×',0,-24,14,core);
  else if(moth){
   paint(-10,-26,20,6,core);paint(-5,-29,10,12,core);paint(-1,-28,4,10,ink)
  }else for(const d of [-1,1]){
   for(let i=0;i<3;i++)paint(d*(6+i*4)-2,-24-i*2,4,6,core)
  }
  type(boss?'VVVVV':moth?'W':'v--v',0,-11,boss?11:10,open?core:WHITE);
  if(rage)type('!!',31,-55+beat*3,16,'#f22236');
  c.restore()
 }
 function rankPoint(b){
  const {side,right}=columns();
  if(!side)return {x:W-38,y:feedHead()+28};
  const top=feedHead()+20,h=layout.floor-top-17;
  return {x:right-side+24,y:top+55+(b.rage?.5:3.5)*Math.min(48,(h-95)/8)}
 }
 function rankRow(f,story,x,mid,side,row){
  const b=active();
  if(!b)return false;
  const promoted=b.rage&&story.index===17;
  if(!promoted&&story.index!==b.index)return false;
  const r=roster[b.index],bg=promoted?'#a30627':r.color;
  box(x+5,mid-row*.44,side-10,row*.88,6,bg);
  label(promoted?'1':'爆',x+23,mid,15,'#fff4a6','center',900);
  label(promoted?'榜首被劫持':b.phase==='return'?'正在恢复':r.name+'  ·  '+(b.phase==='open'?'破防中':'入侵中'),x+43,mid,14,WHITE,'left',800);
  label('#'.repeat(b.hp),x+side-16,mid,12,'#ffebbd','right',900,mono);
  return true
 }
 function render(){
  const f=level.feed,b=active();
  if(f.reclaim){
   const t=(clock-f.reclaim.start)/38;
   if(t<1){
    const a=rankPoint(f.reclaim);
    impact(a.x,a.y,t,.9,false);
    label('+'+f.reclaim.bonus+' 秒',clamp(a.x+65,50,W-55),a.y-33*t,19,okInk,'center',900)
   }
  }
  if(!b)return;
  const card=f.platforms[b.index],s=layout.scale,k=Math.min(s*1.12,card.w/174);
  const u=sat(b.age/b.frames),r=roster[b.index],origin=rankPoint(b);
  const x=b.x,y=card.y+f.scroll,left=card.x-card.w/2;
  const enter=b.phase==='enter',out=b.phase==='return',moth=b.index===12,boss=b.index===20;
  c.save();c.beginPath();c.rect(0,feedHead(),W,layout.floor-feedHead());c.clip();
  const open=b.phase==='open';
  const hue=open?'#009882':r.color;
  if(enter||out){
   const progress=enter?smooth(u):1-smooth(u);
   const px=lerp(origin.x,x,progress),py=lerp(origin.y,y-32*k,progress)-Math.sin(progress*Math.PI)*54*k;
   for(let j=0;j<24;j++){
    const a=clamp(progress+(out?1:-1)*j*.022,0,1);
    c.globalAlpha=(1-j/24)*.9;
    label('爆#/!+'[j%5],lerp(origin.x,x,a),lerp(origin.y,y-32*k,a)-Math.sin(a*Math.PI)*54*k+Math.sin(j)*7,15,r.color,'center',850);
   }
   c.globalAlpha=1;
   if(out){
    if(u<.75)impact(x,y-30*k,u/.75,k,false);
    at(px,py,.72+Math.sin(Math.PI*u)*.55,()=>{
     c.rotate(-.2);box(-32,-24,64,48,7,r.color);label('爆',0,0,32,WHITE,'center',950)
    })
   }else sprite(b.index,px,py+28*k,k*(.45+.55*u),b.dir);
  }else{
   if(b.phase==='rage'){
    const wave=Math.sin(Math.PI*u);
    c.save();
    c.globalAlpha=wave*.55;
    box(0,feedHead(),W,layout.floor-feedHead(),0,'#380323');
    c.globalAlpha=wave;
    const tx=lerp(x,origin.x,u),ty=lerp(y-48*k,origin.y,u)-Math.sin(u*Math.PI)*50*k;
    for(let j=0;j<18;j++){
     const a=clamp(u-j*.024,0,1);
     const px=lerp(x,origin.x,a),py=lerp(y-48*k,origin.y,a)-Math.sin(a*Math.PI)*50*k;
     c.globalAlpha=wave*(1-j/18);
     label(['#1','置顶','↑','爆'][j%4],px,py+Math.sin(j*5)*12,17,WHITE,'center',900);
    }
    c.globalAlpha=wave;
    at(tx,ty,.7+wave*.52,()=>{
     c.rotate(-.15);
     path('M-52 -19H54L44 19H-61Z','#e20033');
     label('榜首劫持',-3,0,20,WHITE,'center',900)
    });
    c.restore()
   }
   const warn=b.phase==='tell',rush=b.phase==='rush',shock=b.phase==='shock';
   if(warn||rush||shock){
    box(left,y-16*k,card.w,16*k,0,'#ff324321');
    for(let i=0;i<card.w-5;i+=14)line(left+i,y,left+i+6,y-11*k,'#ce113856',2);
    if(warn&&boss){
     const mark=card.x+b.to*card.w;
     box(mark-34*k,y-90*k,68*k,90*k,0,'#ff224928');
     label('▼',mark,y-65*k+5*Math.sin(clock*.3),22,feedRed,'center',900)
    }else if(warn){
     for(let i=1;i<8;i++)label(b.dir>0?'»':'«',left+card.w*i/8,y-12*k,19*k,feedRed,'center',900)
    }
   }
   if(shock){
    for(const sign of [-1,1]){
     const a=x+b.radius*sign;
     if(Math.abs(a-card.x)>card.w*.55)continue;
     for(let j=0;j<7;j++)box(a-sign*j*5*k,y-(28-3*j)*k,4*k,(28-3*j)*k,0,j%2?'#ff8a24':'#e3133a');
     label('!',a,y-37*k,16,feedRed,'center',900)
    }
   }
   if(moth)sprite(12,card.x-b.lane*card.w,y,k,-b.dir,b.phase,true);
   if(rush)for(let j=3;j>=1;j--){
    c.globalAlpha=.15;sprite(b.index,x-b.dir*j*16*k,y,k,b.dir,b.phase);c.globalAlpha=1
   }
   const py=y-(b.phase==='leap'?Math.sin(u*Math.PI)*110*k:0);
   c.save();c.translate(x+(b.shake?Math.sin(clock*5)*b.shake*.55:0),py);
   if(b.phase==='rage'){
    for(let i=0;i<14;i++){
     const a=i*TAU/14+u*.6;
     label('#',Math.cos(a)*80*k,-30*k+Math.sin(a)*68*k,16,feedRed,'center',900)
    }
   }
   sprite(b.index,0,0,k,b.dir,b.phase,false,b.flash>0,b.rage);
   const w=b.max*12,top=-(boss?90:moth?79:67)*k;
   for(let i=0;i<b.max;i++)box(i*12-w/2,top,10,5,1,i<b.hp?hue:'#c5c9d1');
   c.restore()
  }
  for(const q of b.fx){
   c.globalAlpha=Math.min(1,q.life/9);
   label(q.mark,card.x+q.x*card.w,y+q.y*s,15*k,q.ink,'center',900,mono)
  }
  c.globalAlpha=1;
  if(b.impact){
   c.save();c.translate(x,y-28*k);c.rotate(-.52);c.globalAlpha=Math.min(1,b.impact/6);
   for(const d of [-1,1])path('M0 -4L'+(d*124*k)+' 0L0 4Z',d===1?'#0ad6c0':'#f89628');
   c.restore()
  }
  const msg=out?'击破！':enter?'热榜入侵  /  '+r.name:b.reward?'完美反击':b.phase==='rage'?'强占榜首！':open?(moth?'青眼是真身':'破防 · 追击'):b.phase==='swap'?'分身交换':b.block?'护甲格挡':r.move;
  const tx=clamp(card.x,83,W-83),ty=Math.max(feedHead()+19,y-112*k);
  const w=msg.length*14+35;
  box(tx-w/2,ty-14,w,28,5,open?'#007e70':'#28172c');
  label(msg,tx,ty,14,WHITE,'center',750);
  box(tx-w/2,ty+12,w*(open?1-u:u),3,1,open?'#1ee1a0':'#ff4b3f');
  c.restore()
 }
 // The final pinned row is the only intact lock left on the board.
 function detonate(){
  const f=level.feed;
  f.finale=clock;level.stop=.085;
  tone(160,32,.41,0,.13,'sawtooth');
  for(let j=0;j<5;j++)tone(260*1.26**j,390*1.26**j,.25,.13*j,.06);
  finishBeat()
 }
 function impact(x,y,u,k,full){
  c.save();c.translate(x,y);c.scale(k,k);
  const t=easeOut(u),r=full?Math.max(W,H)*.72:155;
  c.globalAlpha=1-u;
  if(!pauseMotion()){
   for(let i=0;i<48;i++){
    const a=i*2.399,radius=(.46+(i%12)*.045)*t*r;
    const dx=Math.cos(a),dy=Math.sin(a);
    const color=['#ff3b37','#ffb425','#12d7bc',WHITE][i%4];
    line(radius*.64*dx,radius*.64*dy,radius*dx,radius*dy,color,1+i%3);
    if(i%3)label('#!×@+'[i%5],dx*radius,dy*radius,13+i%9,color,'center',900,mono)
   }
   for(let i=0;i<3;i++){
    c.beginPath();c.ellipse(0,0,Math.max(1,t*r*(.44+i*.13)),Math.max(1,t*r*(.25+i*.085)),.16*i,0,TAU);
    c.strokeStyle=i===0?'#ffbd54':i===1?'#ff3447':'#fffcf6';c.lineWidth=2+(1-u)*4;c.stroke()
   }
  }
  c.restore()
 }
 function finishFrame(){
  const f=level.feed;
  if(!f||f.finale===undefined)return false;
  const t=(clock-f.finale)/76;
  if(t>=1||pauseMotion())return false;
  const x=player.x,y=player.y+f.scroll;
  c.save();
  c.beginPath();c.rect(0,layout.shell,W,H-layout.shell);c.clip();
  c.globalAlpha=Math.min(.88,3*(1-t));
  box(0,layout.shell,W,H,0,'#1b0b26');
  c.globalAlpha=1;
  const angle=-.19,dx=W*Math.cos(angle),dy=W*Math.sin(angle);
  line(x-dx,y-dy,x+dx,y+dy,'#ff143c',Math.max(0.1,18*(1-t)**4));
  line(x-dx,y-dy,x+dx,y+dy,WHITE,Math.max(.1,6*(1-t)**4));
  impact(x,y,t,1,true);
  c.globalAlpha=smooth(t*4)*(1-smooth((t-.78)*5));
  const cy=(layout.shell+H)*.5;
  at(W/2,cy,Math.min(1,W/430)*(1+.18*(1-t)**4),()=>{
   c.rotate(-.076);
   path('M-186 -42H201L179 39H-201Z','#de1734');
   label('热 榜 夺 回',0,-3,46,WHITE,'center',950);
   label('24  /  24     ·     200 OK',0,66,16,WHITE,'center',800,mono)
  });
  c.restore();return true
 }
 return {active,begin,step,hintText,render,sprite,rankRow,spawn,preview,detonate,finishFrame};
})();
