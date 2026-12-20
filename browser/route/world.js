'use strict';
const routeScenes=new Map();
function routeStage(number,factory){routeScenes.set(number,factory)}
const routeNames=['今日头疼','懂车王','豆姐','抖音'];
const routeDomains=['touteng.example','dongchewang.example','doujie.example','douyin.com'];
const playerColor='#007e96',rivalColor='#d23a32';

function createFight(number, image, options={}){
  const marshal=number===2&&options.marshal;
  const stage=routeScenes.get(marshal?'marshal':number)();
  const keys=new Set();
  const particles=[],trails=[];

  function fighter(id,x,hp){
    return {id,x,y:624,px:x,py:624,vx:0,vy:0,on:'floor',face:id===1?1:-1,
      max:hp,hp,guard:0,stun:0,inv:0,hurt:0,drop:0,burst:0,evade:0,jumps:2,brake:0,land:0,
      cooldown:0,slash:0,windup:0,action:'',lock:0,aggression:1,retreat:0,attackAge:0,combo:0,counter:0,
      shotCD:1.85,jumpCD:0,noShots:false};
  }
  const p=fighter(1,94,12),e=fighter(2,1080,26);
  const buffer=attackBuffer();
  let heldAim=null,previous=new Map(),pendingJump=0,phase='ready',resultTime=0,lastDir='',lastTap=-1;
  const color=a=>a===p?playerColor:rivalColor;
  const g={number,t:0,p,e,bullets:[],platforms:[],buttons:[],particles,trails,keys,
    speed:1,wind:0,ice:false,gravity:1,move:1,haste:1,power:1,dashCD:.6,
    left:14,right:1266,shake:0,dark:false,accent:'#1769da',image,
    held:key=>keys.has(key),
    platform(id,x,y,w,h=6,opts={}){if(w>0)g.platforms.push({id,x,y,w,h,...opts})},
    button(id,x,y,w,h,handler){g.buttons.push({id,x,y,w,h,handler})},
    clearShots(){g.bullets=g.bullets.filter(b=>b.owner!=='e')},
    heal(a,n){a.hp=Math.min(a.max,a.hp+n)},
    hit,fx,sound(freq=550){tone(freq,freq*1.42,.07)},
    shot(owner,x,y,vx,vy,damage=1,ink=owner==='p'?playerColor:rivalColor){
      g.bullets.push({owner,x,y,vx,vy,damage,ink,r:owner==='p'?9:6,life:4.8});
    },
    get phase(){return phase}, get resultTime(){return resultTime},
    orbit:stage.orbit ? dx=>{if(g.trial&&!g.trial.canOrbit)return;stage.orbit(dx);build()} : null,
    status:()=>({...stage.status?.(g),marshal:g.trial?.status()}),leave(){stage.leave?.(g)},
    get buffered(){return buffer.armed},
    aimWave(point){heldAim=point},
    draw(){if(g.trial&&!g.trial.gallery)g.trial.draw();else stage.draw(g)},
    update,act,point,begin,release(){keys.clear();pendingJump=0;heldAim=null;buffer.clear();g.trial?.release()}
  };
  const inside=(b,x,y,r=0)=>x>=b.x-r&&x<=b.x+b.w+r&&y>=b.y-r&&y<=b.y+b.h+r;
  function build(){
    g.platforms=[];g.buttons=[];
    if(g.trial&&!g.trial.gallery)g.trial.build();
    else{
      stage.build(g);
      if(!stage.workspace)g.platform('start-search',475,70,330);
    }
    g.platform('floor',0,624,1280,36);
  }
  function fx(x,y,ink,n=12){
    for(let i=0;i<n;i++){
      const v=40+Math.random()*190,ang=Math.random()*Math.PI*2;
      particles.push({x,y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v-80,life:.19+Math.random()*.28,ink,mark:'+:;*.'[i%5]});
    }
    if(particles.length>220)particles.splice(0,particles.length-220);
  }
  function hit(a,n,kx=0,ky=-160,source='contact'){
    if(a.guard>0||a.inv>0||a.hp<=0)return false;
    if(a===e&&g.trial)return g.trial.strike(n,source);
    if(a===p&&g.trial?.cinematic)return false;
    if(a===e&&stage.damage){
      n=stage.damage(g,n);
      if(!n){
        g.bladeEffects?.emit('block',a.x+Math.sign(p.x-a.x)*36,a.y-30,p.face);
        return false;
      }
      kx=ky=0;
    }
    const blade=source==='blade',plunge=source==='plunge',parry=source==='parry';
    // The old 360 ms i-frames exceeded the 295 ms attack cadence, so every
    // other well-timed cut could pass straight through a stationary rival.
    a.hp=clamp(a.hp-n,0,a.max);a.hurt=.11;a.inv=a===e?(blade?.26/g.haste:.36):.92;
    a.stun=parry?.38:a===p?.14:.095;
    if(a===p){p.slash=p.castPose=0;p.dive=false;buffer.clear();g.trial?.hurt()}
    a.vx=kx;a.vy=ky;if(ky)a.on=null;
    const kind=a===p?'hurt':parry?'parry':plunge?'bounce':'hit';
    if(plunge||parry||blade)p.impactPose=plunge?'slashDown':p.slashStyle;
    const dir=a===p?Math.sign(kx)||-p.face:p.face;
    const contactX=parry?(p.x+e.x)/2:blade?e.x-p.face*12:a.x;
    const contactY=plunge?a.y-48:a.y-30;
    const angle=plunge?Math.PI/2:blade&&p.slashStyle==='slashUp'?-Math.PI/2:p.slashStyle==='slash2'?.38:-.2;
    g.bladeEffects?.emit(kind,contactX,contactY,dir,angle);
    if(blade||plunge||parry||a===p)g.impactPause=Math.max(g.impactPause||0,parry||plunge?4:blade?3:2);
    g.shake=Math.max(g.shake,parry||plunge?.132:.073);
    return true;
  }
  function begin(){if(phase==='ready')phase='live'}
  function point(x,y){
    if(g.trial?.point(x,y))return true;
    const control=g.buttons.findLast(b=>inside(b,x,y));
    if(!control)return false;
    if(number!==2||!['rotate','paint-0','paint-1','paint-2'].includes(control.id))begin();
    control.handler(g,'click');build();return true;
  }
  function act(key,on=true,aim){
    if(!on){keys.delete(key);return}
    if(stage.command?.(g,key))return;
    begin();
    if(phase!=='live')return;
    if(g.trial?.command(key)){
      if(key==='guard')buffer.clear();
      return;
    }
    if(key==='left'||key==='right'){
      const dir=key==='left'?-1:1;
      if(lastDir===key&&g.t-lastTap<.25&&p.evade<=0){p.face=dir;dash(dir);lastDir=''}
      else {lastTap=g.t;lastDir=key}
    }
    if(['left','right','up','down','blade','wave'].includes(key))keys.add(key);
    if(key==='jump')pendingJump=.16;
    if(key==='down'&&p.y<624){
      p.on=null;p.vy=740;p.drop=stage.workspace?.10:.16;p.dive=true;
      p.burst=p.slash=p.castPose=0;buffer.clear();
    }
    if(key==='dash')dash(+keys.has('right')-keys.has('left')||p.face);
    if(key==='blade'||key==='wave'){
      heldAim=aim;
      const up=keys.has('up');
      buffer.press(Math.max(p.cooldown,p.stun,p.burst),()=>attack(key,aim,up));
    }
  }
  function dash(dir){
    if(p.evade>0||p.stun>0)return;
    p.slash=p.castPose=0;p.dive=false;buffer.clear();
    p.face=dir;p.burst=.135;p.guard=.19;p.evade=g.dashCD;
    p.vx=dir*1010;p.vy=0;p.on=null;
    fx(p.x,p.y-20,playerColor);tone(490,140,.095);
  }
  function attack(key,aim,up=keys.has('up')){
    if(g.trial?.blocking||g.trial?.cinematic)return;
    if(p.cooldown>1e-6||p.stun>1e-6||p.burst>1e-6||p.dive&&key==='blade')return;
    const target=aim||stage.aim?.(g,key)||{x:e.x,y:e.y-31};
    const dx=target.x-p.x,dy=target.y-(p.y-32);
    p.face=dx===0?p.face:Math.sign(dx);
    if(key==='blade'){
      p.cooldown=.295/g.haste;p.slash=.21;p.slashDur=.21;p.attackAge=0;p.struck=false;
      p.castPose=0;
      if(g.t-(p.lastSlash??-1)>.6)p.swingCount=0;
      p.lastSlash=g.t;
      p.swingCount=(p.swingCount||0)+1;
      p.slashStyle=up?'slashUp':p.swingCount%2===1?'slash1':'slash2';
      if(!aim&&(+keys.has('right')-keys.has('left')))p.face=+keys.has('right')-keys.has('left');
      if(p.on&&!up)p.vx+=p.face*88;
      const button=stage.melee?stage.melee(g):g.buttons.find(b=>inside(b,p.x+p.face*48,p.y-29,36))||
        g.buttons.find(b=>inside(b,p.x,p.y-15,21));
      if(button)button.handler(g,'blade');
      tone(up?430:660+(p.swingCount%2)*80,up?950:157,.08);
    }else{
      const angle=Math.atan2(dy,dx);
      p.cooldown=.47/g.haste;p.castPose=.20;p.slash=0;p.vx-=p.face*(p.on?75:30);
      g.shot('p',p.x,p.y-32,Math.cos(angle)*875,Math.sin(angle)*875,2*g.power);
      fx(p.x,p.y-32,playerColor,6);tone(330,880,.1);
    }
  }
  function ride(a){
    const base=g.platforms.find(b=>b.id===a.on);
    if(!base){a.on=null;return}
    const old=previous.get(a.on);
    if(old){
      const delta=base.x-old.x;
      if(Math.abs(delta)<65)a.x+=delta;
      if(Math.abs(base.y-old.y)>155){a.on=null;return}
    }
    if(a.x<base.x-10||a.x>base.x+base.w+10){a.on=null;return}
    a.y=base.y;a.vy=0;
  }
  function jump(a){
    a.vy=-814*Math.sqrt(Math.min(1.25,g.gravity));a.on=null;a.jumps--;a.drop=0;
    fx(a.x,a.y,color(a),7);
    if(a===p){tone(365,640,.085);a.dive=false}
  }
  function timers(a,dt){
    for(const k of ['guard','stun','inv','hurt','drop','evade','burst','cooldown','slash','castPose','lock','jumpCD','retreat','shotCD'])a[k]=Math.max(0,(a[k]||0)-dt);
    a.attackAge+=dt;
    a.brake=Math.max(0,a.brake-dt*60);a.land=Math.max(0,a.land-dt*60);
    a.px=a.x;a.py=a.y;
  }
  function control(dt){
    g.trial?.guard();
    const buffered=buffer.tick(dt,()=>Math.max(p.stun,p.cooldown,p.burst)<=1e-6);
    if(p.stun>0||p.burst>0)return;
    if(pendingJump>0&&p.jumps>0){pendingJump=0;jump(p)}
    pendingJump=Math.max(0,pendingJump-dt);
    const dir=+keys.has('right')-keys.has('left');
    const old=p.vx;
    const rate=(p.on&&g.ice?(dir?1000:160):p.on?3750:2350)*dt;
    p.vx+=clamp(dir*376*g.move+g.wind*.205-p.vx,-rate,rate);
    if(dir&&!p.slash&&!g.trial?.blocking)p.face=dir;
    if(Math.abs(old)>85&&Math.abs(p.vx)<=85){p.brake=6;fx(p.x,p.y,playerColor,5)}
    if(buffered)return;
    if(keys.has('blade'))attack('blade',heldAim);
    else if(keys.has('wave'))attack('wave',heldAim);
  }
  function move(a,dt){
    const x0=a.x,y0=a.y;
    if(!a.burst){a.vx+=g.wind*dt;a.vy=Math.min(1260,a.vy+2050*g.gravity*dt)}
    a.x=clamp(a.x+a.vx*dt,g.left,g.right);a.blocked=false;
    for(const b of g.platforms){
      if(!b.wall||y0<=b.y+1||y0-54>=b.y+b.h)continue;
      if(a.x+12<=b.x||a.x-12>=b.x+b.w)continue;
      a.x=x0<b.x+b.w/2?b.x-12:b.x+b.w+12;a.vx=0;a.blocked=true;
    }
    a.y+=a.vy*dt;
    if(a.y<58){a.y=58;a.vy=Math.max(10,a.vy)}
    let landing;
    if(a.vy>=0){
      for(const b of g.platforms){
        if(a.drop>0&&b.id!=='floor'&&b.id!=='typed')continue;
        if(a.x<b.x-10||a.x>b.x+b.w+10)continue;
        if((y0>b.y+.5&&b.id!=='floor')||a.y<b.y)continue;
        if(!landing||b.y<landing.y)landing=b;
      }
    }
    if(landing){
      if(!a.on&&a.vy>250){a.land=8;fx(a.x,landing.y,color(a),7)}
      a.on=landing.id;a.vy=0;a.dive=false;a.y=landing.y;a.jumps=2;
    }else a.on=null;
    if(a.burst>0)trails.push({x:a.x,y:a.y,dir:a.face,life:.115,ink:color(a)});
  }
  function blades(){
    const dist=Math.abs(e.x-p.x),dy=e.y-p.y,align=Math.abs(dy)<70;
    const up=p.slashStyle==='slashUp';
    const active=p.slash>0&&!p.struck&&!p.dive&&p.attackAge>=.025&&p.attackAge<=.135;
    const facing=(e.x-p.x)*p.face>=-15;
    const inReach=up?dist<54&&dy>=-109&&dy<=15:align&&dist<109+40*iaido.bonus(p)&&facing;
    if(active&&inReach){
      p.struck=true;
      if(hit(e,(iaido.bonus(p)===1?4:2)*g.power,p.face*(up?82:240),up?-345:-188,'blade')&&!p.on&&p.vy>0)
        p.vy*=.57;
    }
    if(p.dive&&p.vy>0&&dist<47&&dy<=64&&dy>=-5&&hit(e,3*g.power,p.face*177,-140,'plunge')){
      p.vy=-612;p.dive=false;p.jumps=1;p.drop=0;p.on=null;
      p.cooldown=Math.min(.09,p.cooldown);p.guard=Math.max(p.guard,.12);
      e.slash=0;return;
    }
  }
  function projectiles(dt){
    g.bullets=g.bullets.filter(b=>{
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
      if(b.x<-15||b.x>1295||b.y<-10||b.y>645||b.life<=0)return false;
      if(b.owner==='e'&&p.slash&&p.attackAge>=.025&&p.attackAge<=.135&&
          Math.hypot(p.x+(p.slashStyle==='slashUp'?0:p.face*39)-b.x,p.y-(p.slashStyle==='slashUp'?72:32)-b.y)<61){
        b.owner='p';b.reflected=true;b.vx=-b.vx*1.45;b.vy=-b.vy*1.45;b.ink=playerColor;b.damage=3;
        g.bladeEffects?.emit('parry',b.x,b.y,p.face);g.impactPause=3;return true;
      }
      const a=b.owner==='p'?e:p;
      if(Math.abs(b.x-a.x)<=(a.radius||17)+b.r&&Math.abs(b.y-a.y+30)<=(a.radius||30)+b.r){
        b.contactHandled=true;
        if(a===p&&g.trial)g.trial.projectile(b);
        else hit(a,b.damage,Math.sign(b.vx)*205,-135,b.reflected?'return':'wave');
        return false;
      }
      if(b.owner==='p'){
        const btn=g.buttons.find(k=>inside(k,b.x,b.y,2));
        if(btn){btn.handler(g,'wave');return false}
      }
      if(g.platforms.some(k=>(k.block||b.owner==='e'&&k.cover)&&inside(k,b.x,b.y,2))){fx(b.x,b.y,b.ink,5);return false}
      return true;
    });
  }
  function update(seconds){
    if(phase!=='live'){
      if(phase!=='ready')resultTime+=seconds;
      else if(stage.idle){stage.idle(seconds);g.trial?.idle(seconds);build()}
      return;
    }
    const dt=seconds*g.speed;
    g.t+=dt;g.shake=Math.max(0,g.shake-dt);
    timers(p,dt);timers(e,dt);
    build();
    if(g.trial?.cinematic){
      g.trial.tick(dt);
    }else{
      ride(p);
      if(!g.trial||g.trial.gallery)stage.tick(g,dt);
      control(dt);move(p,dt);
      g.trial?.tick(dt);
      if(!g.trial?.cinematic){
        blades();g.trial?.clear();projectiles(dt);g.trial?.clear();
      }
    }
    previous=new Map(g.platforms.map(b=>[b.id,b]));
    for(const b of particles){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=490*dt;b.life-=dt}
    for(const b of trails)b.life-=dt;
    for(const list of [particles,trails])for(let i=list.length-1;i>=0;i--)if(list[i].life<=0)list.splice(i,1);
    arenaRig.step(p,g.t);
    if((g.trial?g.trial.ended:!e.hp)||!p.hp){
      phase=e.hp<=0?'won':'lost';keys.clear();
      stage.finish?.(g,phase);
      if(phase==='won'){tone(554,880,.21);tone(820,1240,.25,.18)}
      else tone(340,83,.36);
    }
  }
  stage.init?.(g);
  Object.assign(p,stage.spawn||{x:640,y:number===1?60:70,on:'start-search'});
  if(marshal&&!options.preview)g.trial=createRoadMarshal(g,options);
  if(number===3)e.max=e.hp=36;
  build();
  for(const a of [p,e]){a.px=a.x;a.py=a.y;arenaRig.init(a);arenaRig.step(a,0)}
  return g;
}
