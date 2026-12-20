'use strict';
// All move windows, including hit stop, count 60 Hz logic steps.
const W=1280,H=720,floor=600,STEP=1000/60,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const toward=(v,t,s)=>v+clamp(t-v,-s,s);
const mix=(x,y,t)=>x+(y-x)*t;
const ground={l:0,r:W,y:floor,id:0};
const ledge=(l,r,y,id)=>({l,r,y,id});
let mode='solo',frame,clock,freeze,winner,platforms,spikes,ball,forks,waves,players,particles,arcs,shadows,shakes,events;
let debug=false,paused=false,seq,aiShot;
function player(id,x,face,kind){
 return {id,kind,x,y:floor,px:x,py:floor,face,vx:0,vy:0,push:0,ground:0,coyote:0,wall:0,wallTime:0,wallLock:0,jumps:1,airDash:1,delay:0,dash:0,invul:0,charge:0,nextSword:0,slash:null,stun:0,energy:3,hp:5,grace:0,brake:0,step:0,recoil:0,land:0,lift:0,jumpBuffer:0,cut:false,downAt:-1,hitWindow:0,request:'',forkCD:0,drop:-1,airHits:new Set(),flash:0,last:'就绪',jumpFacing:0,stamina:3,recover:0,angle:0,aim:null};
}
function start(which=mode){
 mode=which;clock=frame=freeze=seq=shakes=aiShot=0;winner=null;
 platforms=mode==='duel'?[ground,ledge(476,804,427,1)]:[ground,ledge(85,345,437,1),ledge(501,779,317,2),ledge(935,1195,437,3)];
 players=[player(1,mode==='duel'?264:360,1,'human'),player(2,mode==='duel'?1016:948,-1,mode==='duel'?'human':mode==='ai'?'bot':'target')];
 players.forEach(cursorV13.init);
 spikes=mode==='solo'?[{l:727,r:801,y:floor-17}]:[];
 ball=mode==='solo'?{x:575,y:floor-24,vx:0,vy:0,timer:0,armed:false}:null;
 waves=[];traces=[];particles=[];arcs=[];shadows=[];forks=[];events=[];
}
function note(p,msg){p.last=msg;events.push({frame,id:p.id,msg});if(events.length>40)events.shift()}
function area(p){return {x:p.x,y:p.y-34,w:18,h:34}}
function slashBox(p){
 const {d,xdir}=p.slash;
 const ext=iaido.bonus(p)*43;
 return d===0?{x:p.x+xdir*(29+ext),y:p.y-35,w:25+ext,h:29}:
  {x:p.x+xdir*6,y:p.y+(d<0?-80:16),w:31,h:30};
}
function overlap(a,b){return Math.abs(a.x-b.x)<=a.w+b.w&&Math.abs(a.y-b.y)<=a.h+b.h}
function enemy(p){return players[2-p.id]}
function shoot(p,aim){
 if(p.energy<1||waves.some(w=>w.owner===p.id))return note(p,'发波受限 · 能量或在场数');
 const ux=aim?.x??p.face,uy=aim?.y??0;
 if(Math.abs(ux)>.001)p.face=Math.sign(ux);
 p.angle=Math.atan2(uy,Math.abs(ux));
 p.energy--;p.recoil=14;p.push-=ux*4.4;
 const x=p.x+ux*34,y=p.y-40+uy*34;
 waves.push({id:++seq,owner:p.id,x,y,vx:ux*15,vy:uy*15,age:0,lock:0});
 beginTrace(waves.at(-1));whoosh('wave');shakes=Math.max(shakes,3);note(p,'发波');
}
function launch(p,v,what){
 p.vy=-v;p.ground=-1;p.coyote=p.wallTime=p.jumpBuffer=p.land=0;p.lift=7;p.downAt=-1;p.cut=what!=='bounce';
 effect(what,p.x,p.y,p.face);
}
function move(p,input){
 const {x,y,pressed,held,released}=input;
 if(p.dash||p.stun||pressed.has('wave')||pressed.has('dash'))iaido.cancel(p);
 else iaido.tick(p,()=>whoosh('clash'));
 p.px=p.x;p.py=p.y;
 if(p.recover>0)p.recover--;
 else p.stamina=Math.min(3,p.stamina+1/66);
 const aim=p.aim||input.aim;p.aim=null;
 for(const key of ['delay','wallLock','stun','invul','grace','charge','brake','recoil','lift','land','forkCD','flash','coyote','wallTime','jumpBuffer']) if(p[key])p[key]--;
 if(p.dash)p.dash--;
 if(p.slash&&++p.slash.age>=13)p.slash=null;
 const groundBefore=p.ground, air=groundBefore<0;
 if(p.stun){p.dash=0;p.slash=null;p.hitWindow=0;p.request=''}
 const follow=p.request;p.request='';
 const attempt=p.hitWindow&&!p.stun&&(follow||['wave','jump','dash'].find(k=>pressed.has(k)));
 const chain=attempt&&(
  attempt==='wave'?p.energy>0&&!waves.some(w=>w.owner===p.id):
  attempt==='dash'?p.stamina>=1&&!p.delay&&(!air||p.airDash):
  !air||p.jumps||p.coyote||p.wallTime) ? attempt : '';
 const atk=pressed.has('sword'), jump=pressed.has('jump')||chain==='jump',dash=pressed.has('dash')||chain==='dash';
 if(chain){p.slash=null;p.hitWindow=0;note(p,'命中取消 '+chain)}
 else if(p.hitWindow)p.hitWindow--;
 if(!p.stun&&!p.dash&&x&&!p.slash&&!p.recoil)p.face=x;
 if(air&&pressed.has('down')&&y>0)p.downAt=frame;
 if(y<=0)p.downAt=-1;
 if(air&&p.downAt>=0&&frame-p.downAt>=2&&!(atk&&y>0)){
  p.vy=15.28;p.downAt=-1;p.cut=false;note(p,'急降');
 }
 const free=!p.stun&&!p.slash&&!p.recoil;
 if(atk&&!chain&&free&&p.dash<=4&&frame>=p.nextSword){
  p.nextSword=frame+13;
  p.dash=0;p.invul=0;p.face=aim&&Math.abs(aim.x)>.08?Math.sign(aim.x):x||p.face;
  const vertical=y||(aim&&Math.abs(aim.y)>.63?Math.sign(aim.y):0);
  const d=vertical<0?-1:vertical>0&&air?1:0;
  p.backhand=d===0&&clock-(p.lastCut??-60)<35&&!p.backhand;
  p.lastCut=clock;
  p.slash={id:++seq,d,xdir:p.face,age:0,contact:false};
  if(d===1){p.downAt=-1;p.jumpBuffer=0;p.vy=Math.max(p.vy,4)}
  note(p,['上挑','横斩','下劈'][d+1]);effect('slash',p.x,p.y-36,p.slash.xdir,d,p.id);
 }else if(free&&!p.dash&&dash&&chain!=='wave'&&p.stamina>=1&&!p.delay&&(!air||p.airDash)){
  p.stamina-=1;p.recover=38;
  p.dash=10;p.delay=25;p.face=input.dashDir||x||p.face;p.vy=0;p.vx=0;p.push=0;p.cut=false;
  if(air)p.airDash--;
  if(p.charge===0){p.invul=4;p.charge=105}
  effect('dash',p.x,p.y-25,p.face);note(p,'冲刺');
 }else if(free&&!p.dash&&(pressed.has('wave')||chain==='wave'))shoot(p,aim);
 else if(free&&!p.dash&&pressed.has('fork')&&!p.forkCD){
  forks=forks.filter(f=>f.owner!==p.id);
  forks.push({x:clamp(p.x+58*p.face,35,W-35),y:Math.min(floor-25,p.y+18),owner:p.id,life:240,live:true});
  p.forkCD=120;note(p,'放置音叉');
 }else if(free&&!p.dash&&(jump||p.jumpBuffer)){
  if((jump?y:p.jumpFacing)>0&&p.ground>0){
   p.drop=p.ground;p.ground=-1;p.vy=3;p.y+=2;p.coyote=p.jumpBuffer=0;note(p,'下穿')
  }else if(air&&p.wallTime&&x===p.wall&&!p.wallLock){
   p.push=-p.wall*11;p.face=-p.wall;p.wallLock=5;launch(p,13,'jump');note(p,'蹬墙')
  }else if(!air||p.coyote){
   launch(p,14,'jump');note(p,'起跳')
  }else if(p.jumps&&jump){
   p.jumps--;launch(p,12.3,'jump2');note(p,'空跳')
  }else if(jump){
   p.jumpBuffer=7;p.jumpFacing=y;p.short=false;note(p,'等待落地')
  }
 }else if(atk||jump||dash||pressed.has('wave'))note(p,dash&&p.stamina<1?'体力不足':p.stun?'受击中':p.slash?'不能清除收招':'招式或冷却中');
 if(released.has('jump')&&p.jumpBuffer)p.short=true;
 if(p.cut&&p.vy<0&&(released.has('jump')||p.short&&!p.jumpBuffer)){
  p.vy*=.4;p.cut=false;p.short=false;note(p,'短跳')
 }
 if(!p.jumpBuffer)p.short=false;
 if(p.dash) {
  p.vy=0;
  shadows.push({x:p.x,y:p.y,face:p.face,age:0,id:p.id});
  effect('trail',p.x,p.y-32,p.face);
 }else{
  const penalty=p.slash&&!p.slash.contact&&p.slash.age>=3&&p.slash.age<8&&!air&&x===-p.slash.xdir;
  if(!air&&Math.abs(p.vx)>=4.5&&x!==Math.sign(p.vx)&&!p.brake){
    p.brake=9;note(p,'刹车');effect('brake',p.x,p.y,Math.sign(p.vx));
  }
  const target=p.stun?0:penalty?x*1.5:x*5;
  p.vx=penalty?target:toward(p.vx,target,air?.95:x?.98:1.28);
  if(!air&&Math.abs(p.vx)>1){
   p.step+=Math.abs(p.vx)*.074;
   if(frame%3===0)effect('foot',p.x,p.y,Math.sign(p.vx));
  }
  p.vy=Math.min(18,p.vy+(p.vy>=0?.72:.53));
 }
 const steer=p.wallLock&&x===p.wall?0:p.vx;
 p.x=clamp(p.x+(p.dash?p.face*14:steer+p.push),20,W-20);
 p.push*=.81;
 if(p.x<=20||p.x>=W-20){
  p.wall=p.x<=20?-1:1;p.wallTime=4;p.push=0;
  if(x===p.wall&&!p.wallLock&&air)p.vy=Math.min(3,p.vy);
 }
 p.y+=p.vy;
 if(p.y<101){p.y=101;p.vy=Math.max(0,p.vy)}
 if(p.drop>=0&&p.y>platforms[p.drop].y+10)p.drop=-1;
 p.ground=-1;
 for(const a of platforms){
  if(p.x<a.l-8||p.x>a.r+8||p.drop===a.id||p.vy<0||p.py>a.y||p.y<a.y)continue;
  if(air){
   effect('land',p.x,a.y,p.face,Math.min(1,p.vy/14));
   p.land=7;note(p,'落地');p.airDash=1;p.jumps=1;p.airHits.clear();
  }
  p.y=a.y;p.vy=0;p.ground=a.id;p.cut=false;p.downAt=-1;break
 }
 if(!air&&p.ground===-1&&p.drop===-1&&p.vy>=0)p.coyote=6;
}
function bot(p){
 const other=enemy(p),dx=other.x-p.x,dist=Math.abs(dx),dir=Math.sign(dx);
 const pressed=new Set(),held=new Set();
 let x=0;
 if(p.kind==='bot'){
  x=dist>83?dir:dist<48?-dir:0;
  if(!p.slash&&!p.stun&&!p.recoil){
   p.face=dir||p.face;
   if(dist<110&&frame%58<14)x=dir;
   if(dist<87&&frame%58===13)pressed.add('sword');
   if(frame>=aiShot&&dist>126&&p.energy){pressed.add('wave');aiShot=frame+147}
   if(p.y-other.y>120&&p.ground>=0&&frame%53===0)pressed.add('jump');
   if(p.ground>0&&other.y>p.y+90)pressed.add('jump');
  }
  if(frame%190===0)p.energy=Math.min(3,p.energy+1)
 }
 return {x,y:other.y>p.y+90?1:0,pressed,held,released:new Set()};
}
function damage(p,dir,byWave=false){
 if(p.invul||p.grace)return;
 p.hp=Math.max(0,p.hp-1);p.stun=6;p.flash=7;p.dash=0;p.slash=null;p.hitWindow=0;
 p.push=dir*5;p.vx=0;p.vy=-2.5;p.ground=-1;p.cut=false;p.jumpBuffer=0;p.recoil=0;p.request='';note(p,'受击');
 if(!byWave)effect('hit',p.x,p.y-36,dir);
 if(!p.hp){
  if(mode==='solo'){p.hp=5;p.grace=32;if(p.id===1){p.x=p.px=360;p.y=p.py=floor;p.vy=0;p.push=0}}
  else winner=enemy(p).id;
 }
}
function items(){
 if(ball){
  const b=ball;
  if(b.armed){
   b.vy=Math.min(20,b.vy+.47);b.x+=b.vx;b.y+=b.vy;
   if(b.x<17||b.x>W-17)b.vx*=-1;
   if(b.y>=floor-17){
    b.y=floor-17;
    if(b.vy>3)effect('bounce',b.x,b.y,1);
    b.vy=-Math.abs(b.vy)*.76;b.vx*=.95;
   }
   if(--b.timer<=0){
    effect('hit',b.x,b.y,1);b.x=575;b.y=floor-24;b.armed=false;b.vx=b.vy=0;
   }
  }else b.y=floor-27+Math.sin(frame*.05)*6;
 }
 forks=forks.filter(f=>--f.life>0);
 for(const w of waves){
  w.old=w.x;w.oy=w.y;w.x+=w.vx;w.y+=w.vy;w.age++;
  if(w.lock&&Math.hypot(w.x-players[w.owner-1].x,w.y-players[w.owner-1].y+40)>85)w.lock=0;
  for(const f of forks)if(w.owner===f.owner&&!f.used&&Math.abs(f.x-w.x)<20&&Math.abs(f.y-w.y)<60){
   f.used=true;w.vy=-Math.max(9,Math.abs(w.vy));w.vx=Math.sign(w.vx)*Math.sqrt(Math.max(0,225-w.vy*w.vy));effect('bounce',w.x,w.y,1)
  }
  trail(w);
 }
}
const active=p=>p.slash&&!p.slash.contact&&p.slash.age<=2;
function resolve(inputs){
 const [a,b]=players;
 if(active(a)&&active(b)&&overlap(slashBox(a),slashBox(b))){
  for(const p of players){p.slash=null;p.stun=10;p.push=p.x<enemy(p).x?-8:8;note(p,'拼刀')}
  effect('clash',(a.x+b.x)/2,(a.y+b.y)/2-36,1);freeze=4;
 }
 const hits=[],rebounds=new Set();
 for(const p of players){
  if(!active(p))continue;
  const box=slashBox(p),s=p.slash,o=enemy(p),down=s.d===1;
  if(!o.invul&&!o.grace&&overlap(box,area(o))){
   hits.push({p:o,dir:s.xdir});
   p.energy=Math.min(3,p.energy+1);p.hitWindow=5;freeze=4;
   if(down&&!p.airHits.has(o.id)){p.airHits.add(o.id);p.airDash=1}
   s.contact=true;note(p,'命中 · 可取消');
  }
  if(ball&&overlap(box,{x:ball.x,y:ball.y,w:17,h:17})){
   if(!ball.armed)ball.timer=155;
   ball.armed=true;ball.vx=s.xdir*(down?2:8);ball.vy=down?17:s.d===-1?-15:-8;
   s.contact=true;effect('bounce',ball.x,ball.y,1);note(p,'击球');
  }
  if(down){
   for(const f of forks)if(f.live&&overlap(box,{x:f.x,y:f.y,w:20,h:9})){
    f.live=false;s.contact=true;note(p,'音叉借力');
   }
   if(spikes.some(z=>box.x+box.w>=z.l&&box.x-box.w<=z.r&&box.y+box.h>=z.y)){
    s.contact=true;note(p,'尖刺借力');
   }
  }
  for(const w of waves){
   if(w.owner===p.id||w.lock||w.dead||(!down&&(s.d||s.xdir*w.vx>0)))continue;
   const intercept=sweepWave(w,p,box);
   if(!Number.isFinite(intercept)||intercept>sweepWave(w,p,area(p)))continue;
   stopTrace(w,down?'break':'parry');
   if(down)w.dead=true;
   else{w.owner=p.id;w.vx=-w.vx;w.vy=-w.vy;w.lock=5;beginTrace(w,true)}
   s.contact=true;whoosh('clash');note(p,down?'碎波':'反射');
  }
  if(down&&s.contact)rebounds.add(p)
 }
 for(const w of waves){
  if(w.dead||w.lock)continue;
  const p=players[2-w.owner];
  if(!p.invul&&!p.grace&&Number.isFinite(sweepWave(w,p,area(p)))){
   hits.push({p,dir:Math.sign(w.vx),byWave:true});w.dead=true;stopTrace(w,'hit');continue;
  }
  if(w.x<12||w.x>W-12||w.y<12||w.y>floor||w.age>=120){
   stopTrace(w,'wall');w.dead=true;
  }
 }
 waves=waves.filter(w=>!w.dead&&w.age<120);
 for(const p of players){
  if(rebounds.has(p)){
   const high=inputs[p.id-1].held.has('jump');
   launch(p,high?14.6:10.4,'bounce');note(p,high?'高弹':'低弹');
  }else if(!p.grace&&spikes.some(z=>p.y>=z.y&&p.x>z.l-9&&p.x<z.r+9)){
   hits.push({p,dir:-1});p.invul=0;
  }
 }
 for(const {p,dir,byWave} of hits) {
  damage(p,dir,byWave);
  if(spikes.some(z=>p.y>=z.y&&p.x>z.l-9&&p.x<z.r+9)){p.vy=-11;p.push=-9;p.grace=45}
 }
}
// Relative swept contact time. A sword wins ties, never an earlier body hit.
function sweepWave(w,p,b){
 let lo=0,hi=1;
 const dx=p.x-p.px,dy=p.y-p.py;
 const side=Math.abs(w.vy)/15;
 for(const [offset,dv,radius] of [[w.old-b.x+dx,w.x-w.old-dx,12+15*side+b.w],[w.oy-b.y+dy,w.y-w.oy-dy,27-15*side+b.h]]){
  if(Math.abs(dv)<1e-8){if(Math.abs(offset)>radius)return Infinity;continue}
  const a=(-radius-offset)/dv,z=(radius-offset)/dv;
  lo=Math.max(lo,Math.min(a,z));hi=Math.min(hi,Math.max(a,z));
 }
 return lo<=hi?lo:Infinity
}
function tick(){
 if(paused)return;
 if(winner){
  // Resolve the match immediately but let all remaining ink fade out.
  for(const w of waves)stopTrace(w,'end');
  waves=[];
  clock++;updateEffects();
  traces=traces.filter(s=>s.ended===null||clock-s.ended<45);
  return;
 }
 if(demo)demoTick();
 clock++;updateEffects();
 traces=traces.filter(s=>s.ended===null||clock-s.ended<45);
 const inputs=players.map(p=>p.kind==='human'?consume(p.id):bot(p));
 if(freeze){
  players.forEach((p,i)=>{
   p.px=p.x;p.py=p.y;
   if(p.hitWindow&&!p.request){
    p.request=['wave','jump','dash'].find(k=>inputs[i].pressed.has(k))||'';
    if(p.request==='wave')p.aim=inputs[i].aim;
   }
  });
  freeze--;return;
 }
 frame++;
 for(const p of players){
  if(mode==='solo'&&p.id===1&&p.energy<3&&frame%55===0)p.energy++;
  if(p.kind==='target'&&p.stun===0){
   p.x=toward(p.x,948,1.2);p.face=enemy(p).x<p.x?-1:1;
  }
  move(p,inputs[p.id-1]);
 }
 items();resolve(inputs);
 for(const p of players){
  const sl=p.slash;
  p.attackPose=sl?(sl.d>0?'slashDown':sl.d<0?'slashUp':p.backhand?'slash2':'slash1'):p.recoil?'castWave':null;
  p.attackProgress=sl?sl.age/13:p.recoil?1-p.recoil/14:0;
  cursorV13.step(p)
 }
 if(mode!=='solo'&&players.every(p=>p.hp===0))winner='draw';
}
