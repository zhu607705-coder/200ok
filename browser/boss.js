'use strict';
// The source is the supplied 1324×244 screenshot. Its road is two pixels
// high at row 168. Draw the head/body and two feet independently of it.
const offlineSource=new Image();
offlineSource.src=dinosaurSource;
const dinoMask=document.createElement('canvas');
dinoMask.width=80;dinoMask.height=86;
function readSprite(){
  if(!offlineSource.naturalWidth)return;
  const g=dinoMask.getContext('2d',{willReadFrequently:true});
  g.drawImage(offlineSource,56,96,80,86,0,0,80,86);
  const pixels=g.getImageData(0,0,80,86);
  for(let y=0;y<86;y++)for(let x=0;x<80;x++){
    const i=(y*80+x)*4;
    if(pixels.data[i]>180 || (y>=70 && (x<20||x>=48)))pixels.data[i+3]=0;
  }
  g.putImageData(pixels,0,0);
}
offlineSource.onload=readSprite;
if(offlineSource.complete)readSprite();
let boss=null,entryTime=0;
const graphite='#535353', alarm='#d4452f', aqua='#007b76';
const MAX_BOSS_HP=48,MAX_PLAYER_HP=7;
const arenaScale=()=>Math.min(1.2,Math.max(.68,W/1150),(H-layout.shell)/360);
const roadY=()=>layout.floor;
const edge=()=>Math.max(45*arenaScale(),W*.035);
const inBattle=()=>Boolean(boss&&!fightOver());
const sleepingX=()=>W-(layout.short||layout.narrow?64:178)-44*arenaScale();
function dinoHit(x,y,extra=0){
  if(!boss||fightOver())return false;
  const s=arenaScale(),cx=boss.x,feet=boss.y;
  return Math.abs(x-cx)<=41*s+extra&&y>=feet-87*s-extra&&y<=feet+extra;
}
// The dinosaur joins the current tab. No replacement level, player teleport,
// terrain rebuild, or separate simulation loop.
function startBoss(){
  if(inBattle())return;
  const x=sleepingX();
  if(boss){releaseAll();waves=[];charging=null;player.cast=0;player.diving=false;bladeFx.clear();}
  boss={phase:'stalk',time:0,age:0,x,y:roadY(),floor:roadY(),face:player.x<x?-1:1,
    hp:MAX_BOSS_HP,maxHp:MAX_BOSS_HP,life:MAX_PLAYER_HP,inv:0,flash:0,slash:0,
    cool:0,rails:[],fx:[],trail:[],cycle:0,shake:0,hit:false};
  boss.collisions=0;boss.blockedBy=null;
  standOn(boss,arenaGround(x));
  grit(x,boss.y-10,14,graphite,.6);
  tone(136,340,.28);
}
function resizeBoss(oldWidth,old){
  const ratio=W/oldWidth;
  boss.x=clamp(boss.x*ratio,edge(),W-edge());
  boss.floor=roadY();
  for(const r of boss.rails){
    r.x*=ratio;
    r.floor=roadY()-(old.floor-r.floor)*roadY()/old.floor;
  }
  boss.y=roadY();
  if(!fightOver())changePhase('stalk');
  boss.fx=[];boss.trail=[];
}
function changePhase(name){
  boss.phase=name;boss.time=0;
}
function fightOver(){return boss&&['lost','won'].includes(boss.phase);}
function bossAction(strong,target,up=false){
  if(!inBattle()||boss.cool>0||player.diving||player.recovery>0)return;
  if(strong){
    boss.cool=.55;
    launch(target,1,false,true);
    return;
  }
  // Direction is sampled once. The forward edge is live for six frames.
  const dir=target.x>=player.x?1:-1;
  player.face=dir;player.lastAim={x:player.x+dir*(up?.1:150),y:player.y-(up?125:36)*actorScale()};
  player.cast=player.castDuration=.3;player.melee=true;
  player.comboSwing=!up&&gameTime-(player.lastCut??-1)<.64&&player.comboSwing===false;
  player.slashStyle=up?'slashUp':player.comboSwing?'slash2':'slash1';
  player.lastCut=gameTime;boss.rising=up;
  boss.slash=.3;boss.direction=dir;boss.cool=.32;boss.hit=false;
  if((boss.x-player.x)*dir>98*arenaScale())boss.tip=gameTime+1.4;
}
function grit(x,y,n,color,force=1){
  const s=arenaScale();
  for(let i=0;i<n;i++){
    const k=Math.random();
    boss.fx.push({x,y,vx:(Math.random()-.5)*410*s*force,vy:-(80+Math.random()*270)*s*force,
      size:Math.max(1,Math.round((1+k*4)*s)),life:.22+.32*k,color});
  }
}
function hurt(){
  if(boss.inv>0||fightOver())return;
  iaido.cancel(player);boss.life--;boss.inv=1.25;tabCursor.flinch();boss.shake=.13;
  charging=null;heavy=false;
  bladeFx.emit('hurt',player.x,player.y-26*actorScale());
  grit(player.x,player.y-25*arenaScale(),15,alarm);
  tone(165,45,.2);
  if(boss.life<=0){
    changePhase('lost');boss.rails=[];releaseAll();
    player.vx=0;player.cast=0;player.diving=false;
    waves.forEach(w=>bladeFx.end(w,'fade'));waves=[];
  }
}
function damageBoss(amount){
  if(fightOver())return;
  const prior=boss.hp;
  boss.hp=Math.max(0,boss.hp-amount);boss.flash=.115;boss.shake=.085;
  grit(boss.x,boss.y-42*arenaScale(),18,aqua);
  tone(425,980,.13);
  if(prior>MAX_BOSS_HP/2 && boss.hp<=MAX_BOSS_HP/2){
    grit(boss.x,boss.y,33,alarm,1.2);tone(112,65,.34);
  }
  if(!boss.hp){
    changePhase('won');boss.rails=[];charging=null;
    grit(boss.x,boss.y-18,42,graphite,1.35);
    tone(660,880,.17,.13);tone(880,1320,.23,.30);
    canvas.dispatchEvent(new CustomEvent('boss-defeated',{detail:{url:'touteng.example'}}));
  }
}
// Read contact points from the same live bodies that support the player.
// Never use the player's X to sample the other end of a sloping tab.
function arenaGround(x){
  let top={id:'floor',x:W/2,y:layout.floor,w:W};
  for(const tile of tiles){
    if(tile.phase!=='landed')continue;
    const surface=pieceSurface(tile,x);
    if(Math.abs(surface.x-x)<=surface.w/2&&surface.y<top.y)top=surface;
  }
  return top;
}
function arenaLanding(x,id){
  const ground=arenaGround(x);
  if(id===undefined||id===null||id==='floor'||bodies.has(id))return ground;
  const platform=surfaces(x).find(b=>b.id===id);
  if(!platform||Math.abs(platform.x-x)>platform.w/2||platform.y>=ground.y)return ground;
  return platform;
}
function standOn(b,surface){
  b.on=surface.id;
  b.y=surface.y;
  b.platformX=surface.x;
  b.fallSpeed=0;
}
function followGround(b){
  const body=bodies.get(b.on);
  if(body&&Number.isFinite(b.platformX)){
    b.x=clamp(b.x+body.position.x-b.platformX,edge(),W-edge());
  }
  const next=arenaLanding(b.x,b.on);
  if(next.y>b.y+4){
    b.fallSpeed=(b.fallSpeed||0)+1530*dt;
    b.y=Math.min(next.y,b.y+b.fallSpeed*dt);
    b.on=null;
  }else standOn(b,next);
}
function warnLeap(){
  const b=boss;
  const summit=tiles.find(t=>t.id===b.blockedBy&&t.phase==='landed');
  const target=summit?pieceSurface(summit,summit.x):player.on!==null
    ?surfaces().find(s=>s.id===player.on)
    :surfaces().filter(a=>a.y>=player.y&&Math.abs(a.x-player.x)<=a.w/2)
      .sort((a,b)=>a.y-b.y)[0];
  b.blockedBy=null;
  b.from=b.x;b.fromY=b.y;
  let x=summit?summit.x:player.x+Math.sign(player.x-b.x)*20*arenaScale();
  if(target&&target.id!=='floor'){
    const limit=Math.max(0,target.w/2-6);
    x=clamp(x,target.x-limit,target.x+limit);
  }
  b.to=clamp(x,edge(),W-edge());
  b.targetId=target?.id;
  b.toY=arenaLanding(b.to,b.targetId).y;
  b.face=b.to>=b.x?1:-1;
  changePhase('jumpTell');
  tone(280,590,.14);
}
function dashObstacle(from,to){
  const b=boss,dir=b.face,reach=29*arenaScale();
  let best=null;
  for(const t of tiles){
    if(!loose(t)||t.id===b.on)continue;
    const body=bodies.get(t.id);
    if(body.bounds.min.y>b.y-14*arenaScale()||body.bounds.max.y<b.y-65*arenaScale())continue;
    const front=dir>0?body.bounds.min.x:body.bounds.max.x;
    const stop=front-dir*reach;
    if((body.position.x-from)*dir<=0||(stop-to)*dir>0)continue;
    const distance=Math.max(0,(stop-from)*dir);
    if(!best||distance<best.distance)best={id:t.id,distance,x:from+dir*distance};
  }
  return best;
}
function rail(x,delay=0){
  x=clamp(x,edge(),W-edge());
  const base=arenaLanding(x,boss.on);
  boss.rails.push({x,age:-delay,floor:base.y,on:base.id,platformX:base.x});
}
function railHeight(r){
  return clamp(Math.min((r.age-.52)/.14,(2.2-r.age)/.3),0,1)*46*arenaScale();
}
function tickBoss(oldY){
  const b=boss,p=player,s=arenaScale(),floor=roadY();
  b.floor=floor;b.age+=dt;b.time+=dt;
  const previousSlash=b.slash;
  for(const prop of ['inv','cool','flash','slash','shake'])b[prop]=Math.max(0,b[prop]-dt);
  if(previousSlash>.26 && b.slash<=.26)bladeFx.emit('slash',p.x,p.y-34*actorScale(),b.direction,b.rising?-1:0);
  b.trail=b.trail.filter(t=>(t.life-=dt)>0);
  b.fx=b.fx.filter(f=>(f.life-=dt)>0);
  for(const f of b.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=900*s*dt;}
  if(fightOver())return;
  if(b.phase!=='leap')followGround(b);
  if(b.phase==='jumpTell'||b.phase==='leap')b.toY=arenaLanding(b.to,b.targetId).y;
  switch(b.phase){
    case 'stalk':
      b.face=p.x>=b.x?1:-1;
      if(b.time>.7){
        b.from=b.x;b.fromY=b.toY=b.y;
        b.to=clamp(p.x+70*s*b.face,edge(),W-edge());
        changePhase('dashTell');tone(116,200,.52);
      }
      break;
    case 'dashTell':
      if(b.time>.82){changePhase('dash');grit(b.x,b.y,22,graphite);tone(450,70,.32);}
      break;
    case 'dash': {
      const t=Math.min(1,b.time/clamp(Math.abs(b.to-b.from)/(1130*s),.28,.86));
      const next=b.from+(b.to-b.from)*t;
      const obstacle=dashObstacle(b.x,next);
      b.trail.push({x:b.x,y:b.y,face:b.face,life:.11});
      b.x=obstacle?obstacle.x:next;
      if(b.time*60%3<1)grit(b.x-24*s*b.face,b.y,3,'#8a8a8a',.45);
      if(obstacle||t>=1){
        b.blockedBy=obstacle?.id??null;
        if(obstacle){
          b.collisions++;
          b.shake=.14;
          bladeFx.emit('clash',b.x+24*s*b.face,b.y-21*s);
        }
        changePhase('recover');
        grit(b.x,b.y,16,graphite,.6);
      }
      break;
    }
    case 'recover':
      if(b.time>(b.blockedBy!==null?1.62:1.04)){b.jumps=b.hp<=MAX_BOSS_HP/2?3:2;warnLeap();}
      break;
    case 'jumpTell':
      if(b.time>.55){b.from=b.x;b.fromY=b.y;changePhase('leap');grit(b.x,b.y,9,graphite,.5);}
      break;
    case 'leap': {
      const k=Math.min(1,b.time/.76);
      b.x=b.from+(b.to-b.from)*k;
      const height=Math.max(12,Math.min((Math.min(b.fromY,b.toY)-layout.shell-90*s)*.88,153*s));
      b.y=b.fromY+(b.toY-b.fromY)*k-4*k*(1-k)*height;
      if(k>=1){
        standOn(b,arenaLanding(b.x,b.targetId));b.shake=.17;bladeFx.emit('land',b.x,b.y,1,.95);grit(b.x,b.y,28,'#626262');
        tone(160,42,.23);
        rail(b.x-b.face*58*s);
        b.jumps--;changePhase('impact');
      }
      break;
    }
    case 'impact':
      if(b.time>.53){
        if(b.jumps>0)warnLeap();
        else{
          changePhase('cage');
          const offset=Math.min(W*.22,144*s);
          rail(p.x-offset,.08);rail(p.x+offset,.23);
          tone(385,555,.26);
        }
      }
      break;
    case 'cage':
      if(b.time>2.64){b.cycle++;changePhase('stalk');}
      break;
  }
  for(const r of b.rails){
    const body=bodies.get(r.on);
    if(body)r.x=clamp(r.x+body.position.x-r.platformX,edge(),W-edge());
    const base=arenaLanding(r.x,r.on);
    r.floor=base.y;r.on=base.id;r.platformX=base.x;
    r.age+=dt;
    if(r.age>=.52&&r.age<.52+dt){grit(r.x,r.floor,7,alarm,.6);tone(190,390,.08);}
  }
  b.rails=b.rails.filter(r=>r.age<2.2);
  const gap=Math.abs(b.x-p.x),head=b.y-80*s;
  const bounce=p.diving&&p.vy>0&&gap<31*s&&oldY<=head+4*s&&p.y>=head;
  if(bounce){
    p.y=head;p.vy=-(p.gravity||1800)*dt*19;p.diving=false;p.diveTime=0;p.on=null;
    p.impactPose='slashDown';bladeFx.emit('bounce',p.x,p.y,p.face,Math.PI/2);b.hitstop=4;damageBoss(4);
  }else if(b.slash<=.25&&b.slash>.15&&!b.hit&&(b.rising?
      gap<44*s&&p.y>=head&&p.y-b.y<102*actorScale():
      (b.x-p.x)*b.direction>=-5*s&&gap<(90+58*iaido.bonus(p))*actorScale()+21*s&&p.y>head-10*s&&p.y-50*actorScale()<b.y)){
    b.hit=true;
    bladeFx.emit('hit',b.x,b.y-38*s,b.direction,b.rising?-Math.PI/2:-.3);b.hitstop=3;damageBoss(iaido.bonus(p)===1?4:2);
  }
  if(p.on==='floor')p.diving=false;
  if(!bounce&&gap<43*s&&p.y>head+7*s&&p.y-46*actorScale()<b.y &&
    (b.phase==='dash'||b.phase==='leap'||(b.phase==='impact'&&b.time<.18)))hurt();
  if(b.rails.some(r=>railHeight(r)>3&&Math.abs(p.x-r.x)<22*s&&p.y>r.floor-railHeight(r)&&p.y-50*actorScale()<r.floor))hurt();
}
function dinoSprite(x,y,s,dir,state,age){
  const running=state==='dash',air=state==='leap';
  const stride=running?Math.floor(age*14)%2:-1;
  at(Math.round(x),Math.round(y),s,()=>{
    c.imageSmoothingEnabled=false;
    c.scale(dir,1);
    if(state==='dashTell'||state==='jumpTell')c.scale(1.04,.9);
    if(state==='hurt'){c.rotate(-.20);c.scale(1.06,.83)}
    else if(running){c.rotate(.14);c.scale(1.1,.9)}
    else if(air)c.rotate(-.09);
    c.drawImage(dinoMask,0,0,80,70,-40,-86,80,70);
    for(const [side,cut] of [20,34].entries()){
      const tucked=air||stride===side;
      const h=tucked?10:16;
      c.drawImage(dinoMask,cut,70,14,16,cut-40+(tucked?-3:0),-16,14,h);
    }
  });
}
function drawRail(r,floor,s){
  const h=railHeight(r);
  if(!h){
    if(r.age<0)return;
    c.save();c.globalAlpha=.55+.38*Math.sin(r.age*22);
    line(r.x-22*s,floor-12*s,r.x+22*s,floor-12*s,alarm,3);
    label('!',r.x,floor-32*s,17*s,alarm,'center',900,mono);
    c.restore();return;
  }
  at(r.x,floor,s,()=>{
    const y=-h/s;
    box(-17,y,6,-y,0,graphite);box(11,y,6,-y,0,graphite);
    box(-21,y-3,42,12,0,graphite);
    for(let i=-18;i<=9;i+=13)line(i,y+6,i+6,y,alarm,4);
    box(-21,-4,12,4,0,graphite);box(9,-4,12,4,0,graphite);
  });
}
function drawBossWorld(){
  const s=arenaScale(),floor=roadY();
  if(!boss)return;
  const b=boss;
  c.save();
  if(b.phase==='dashTell'){
    c.save();
    c.setLineDash([10*s,7*s]);
    const stop=dashObstacle(b.x,b.to)?.x??b.to;
    line(b.x,b.y-18*s,stop,b.y-18*s,alarm,2);
    c.restore();
    for(let i=0;i<3;i++){
      const t=(b.time*1.4+i*.06)%.97;
      const x=b.x+(stop-b.x)*t,y=b.y-18*s;
      line(x,y,x-b.face*8*s,y-7*s,alarm,2);
      line(x,y,x-b.face*8*s,y+7*s,alarm,2);
    }
  }
  if(b.phase==='jumpTell'||b.phase==='leap'){
    c.save();c.globalAlpha=.6+.38*Math.sin(b.age*18);
    box(b.to-42*s,b.toY-5*s,84*s,5*s,0,alarm);
    c.restore();
  }
  for(const r of b.rails)drawRail(r,r.floor,s);
  for(const t of b.trail){
    c.globalAlpha=t.life*2;
    dinoSprite(t.x,t.y,s,t.face,'dash',b.age);
  }
  c.globalAlpha=b.flash>0?.36:1;
  if(b.phase!=='won')dinoSprite(b.x,b.y,s,b.face,b.flash>0?'hurt':b.phase,b.age);
  if(b.hp>0&&b.hp<=MAX_BOSS_HP/2){
    dot(b.x+12*b.face*s,b.y-77*s,2.7*s,alarm);
  }
  for(const f of b.fx){
    c.globalAlpha=clamp(f.life*4,0,1);
    box(f.x,f.y,f.size,f.size,0,f.color);
  }
  c.restore();
}
function bossTracks(){
  const x=layout.narrow?10:22,y=layout.shell+(layout.short?13:21);
  const track=clamp(W-222,72,234);
  const ledges=[];
  if(inBattle()){
    const w=track*boss.hp/MAX_BOSS_HP;
    ledges.push({id:'dino-life',x:x+w/2,w,y:y+10,bar:true});
    for(let i=0;i<boss.life;i++)ledges.push({id:'cursor-life'+i,x:x+11*i+4,y:y+25,w:8,bar:true});
  }
  return {x,y,track,ledges};
}
function drawBossHUD(){
  const b=boss;
  if(!b)return;
  const {x,y,track,ledges}=bossTracks(),small=track<156;
  if(fightOver()){
    const msg=b.phase==='won'?'连接已恢复':'轻按重试';
    label(msg,x,y,13,b.phase==='won'?aqua:alarm,'left',600);
    return;
  }

  label('DINO',x,y,12,graphite,'left',700,mono);
  label(b.hp+' / '+MAX_BOSS_HP,x+track,y,11,graphite,'right',600,mono);
  box(x,y+10,track,6,3,'#e3e7ec');
  box(x,ledges[0].y,ledges[0].w,6,3,b.hp<=MAX_BOSS_HP/2?alarm:graphite);
  for(let i=1;i<4;i++)line(x+i*track/4,y+10,x+i*track/4,y+16,WHITE);
  const py=y+25;
  for(let i=0;i<MAX_PLAYER_HP;i++)box(x+11*i,py,8,4,1,i<b.life?aqua:'#dae4e5');
  const msg={dashTell:'冲刺',recover:b.blockedBy!==null?'撞停':'可反击',jumpTell:'连跳',cage:'封路'}[b.phase];
  if(msg&&(!small||track>120))label(msg,x+track,py+2,11,b.phase==='recover'?aqua:alarm,'right',500);
}
