'use strict';
function createClassicLive(image,prior=null) {
  const skin=makeClassicSkin();
  const keys=new Set(),buffer=attackBuffer();
  const p={id:1,x:620,y:65,px:620,py:65,vx:0,vy:0,on:'search',face:-1,hp:10,max:10,
    guard:0,inv:0,dive:false,evade:0,burst:0,attackAge:1,slash:0,castPose:0,hurt:0,land:0,brake:0,stun:0,lock:0};
  const storage='200ok.douyin.gifts.v1';
  let reward=false;
  try{reward=localStorage.getItem(storage)==='ok'}catch{}
  let scene=makeClassicClimb(),beat=0,still=0,grace=0,jumps=2,dropId='',releaseAfter=0,
    jumpQueue=0,comboTime=0,count=0,cooldown=0,cure=0,aim=null,prev=new Map(),respawn=0,changeScene=false;
  const g={
    number:4,time:0,t:0,video:0,theme:'food',phase:'manual',speed:1,dark:true,
    cache:35,heat:999999,spark:false,key:false,checkpoint:false,resume:false,combo:reward,ultimate:reward,
    pogos:0,lastPogo:'',strength:1,shake:0,likes:0,heartLit:false,frozen:0,cool:0,slide:0,
    next:Infinity,drawer:0,get edge(){return 1152-286.72*g.drawer},notice:'',noticeTime:0,transition:0,offline:false,
    p,particles:[],trails:[],bullets:[],buttons:[],platforms:[],image,play:true,win,hit,fx,act,point,update,
    get buffered(){return buffer.armed},
    leave(){keys.clear();buffer.clear()},release(){keys.clear();jumpQueue=0;aim=null;buffer.clear()},
    get grace(){return grace},status:()=>scene.status(g),
    platform(id,x,y,w,h=8,opts={}){if(w>0)g.platforms.push({id,x,y,w,h,...opts})},
    button(id,x,y,w,h,handler){g.buttons.push({id,x,y,w,h,handler})},
    boss(){changeScene=true},
    belowPlayer(w,y){skin.belowPlayer(g,w,y)},
    aimWave(point){aim=point},
    sendGift(i){return g.phase==='boss'&&scene.cast(g,i)},
    sound(f=560){tone(f,f*1.18,.085)},
    tip(text){g.notice=text;g.noticeTime=1.35},
    switchTo(theme){
      g.theme=theme;g.video=0;g.slide=1;beat=0;
      if(p.on!==null)grace=.25;
    },
    draw(){
      if(g.phase==='rest'||g.phase==='transfer'){drawLiveEnding(g);return}
      skin.draw(g);scene.draw(g);skin.playerChrome(g);drawLiveTop(g);drawFighters(g);
      if(g.noticeTime>0){
        const x=clamp(p.x,150,1130),y=p.y<195?p.y+49:p.y-109;
        c.save();c.globalAlpha=clamp(g.noticeTime*4,0,1);
        const w=Math.max(92,Math.min(g.notice.length*15+30,296));
        box(x-w/2,y-16,w,32,10,'#101625ee','#ffffff29');
        label(g.notice,x,y,14,'white','center',500,sans,w-16);c.restore();
      }
      if(respawn>0){
        box(0,0,1280,660,0,'#0a0d1c88');
        label(g.phase==='boss'?'重新连接核心':g.checkpoint?'从收藏点继续':'重新载入短片',640,335,24,'#fff','center',600);
      }
    }
  };
  function fx(x,y,ink,n=12){
    for(let i=0;i<n;i++){
      const a=i*2.4,v=56+Math.random()*185;
      g.particles.push({x,y,life:.25+Math.random()*.26,vx:v*Math.cos(a),vy:v*Math.sin(a)-74,ink,mark:'*:·+'[i%4]});
    }
  }
  function hit(damage=1,kx=0,ky=-200){
    if(respawn>0||p.inv>0||p.guard>0||p.hp<=0)return false;
    p.hp=Math.max(0,p.hp-damage);p.inv=1.17;p.hurt=.13;p.stun=.085;
    p.on=null;p.vx=kx;p.vy=ky;p.dive=false;p.slash=p.castPose=0;buffer.clear();
    g.shake=.105;g.bladeEffects?.emit('hurt',p.x,p.y-29,Math.sign(kx)||1);
    if(!p.hp){respawn=.8;g.release()}
    return true;
  }
  function reset(phase){
    const boss=phase==='boss',climb=phase==='climb';
    scene=boss?makeClassicCore():makeClassicClimb();
    Object.assign(g,{phase,resume:climb,checkpoint:climb||boss,key:climb||boss,spark:false,drawer:climb?1:0,
      theme:phase==='manual'?'food':'beat',video:0,frozen:0,cool:0,slide:0,next:boss?8:climb?3.5:Infinity,
      heat:999999,likes:0,heartLit:false,bullets:[],particles:[],trails:[],pogos:0,noticeTime:0});
    const [x,y,on]=boss?[900,344,'core-tag-r']:climb?[488,470,'checkpoint']:[620,65,'search'];
    Object.assign(p,{x,y,px:x,py:y,on,hp:p.max,inv:.95,guard:0,burst:0,evade:0,stun:0,slash:0,castPose:0,vx:0,vy:0,dive:false});
    arenaRig.init(p);arenaRig.step(p,g.time);
    beat=grace=still=cooldown=respawn=jumpQueue=releaseAfter=count=0;
    g.release();prev.clear();changeScene=false;build();
  }
  function win(){
    if(g.phase!=='boss')return;
    g.phase='rest';g.transition=0;g.heat=0;
    g.combo=g.ultimate=true;g.release();g.bullets=[];g.frozen=0;
    try{localStorage.setItem(storage,'ok')}catch{}
    tone(494,659,.2,.05);tone(659,988,.35,.22);
    canvas.dispatchEvent(new CustomEvent('level-complete',{detail:{level:4,rewards:['pierce','combo']}}));
  }
  function go(){
    if(g.phase!=='rest'||g.transition<.6)return;
    g.release();g.phase='transfer';g.transition=0;g.buttons=[];
    Object.assign(p,{x:452,y:542,on:'loader',vx:0,vy:0,dive:false,slash:0,castPose:0});
    arenaRig.init(p);arenaRig.step(p,g.time);g.sound(550);
  }
  function build(){
    g.platforms=[];g.buttons=[];
    if(g.phase==='rest'){
      if(g.transition>=.6)g.button('feishu',870,68,380,98,go);
      return;
    }
    if(g.phase==='transfer')return;
    if(g.phase!=='boss'){
      g.platform('search',396,65,448);
      for(let i=0;i<8;i++)g.platform('nav-'+i,10,148+56*i,105);
    }
    scene.build(g);g.platform('floor',0,624,1280);
    g.button('restore',902,58,185,44,()=>act('heal'));
    if(g.ultimate)g.button('paste',1094,58,170,44,()=>act('ultimate'));
  }
  function finishChanges(){
    if(changeScene){
      const hp=p.hp;
      reset('boss');p.hp=Math.max(7,hp);g.cache=Math.max(40,g.cache);
      tone(155,451,.24);
    }else build();
  }
  const inside=(b,x,y,r=0)=>x>=b.x-r&&x<=b.x+b.w+r&&y>=b.y-r&&y<=b.y+b.h+r;
  const distance=(b,x,y)=>Math.hypot(clamp(x,b.x,b.x+b.w)-x,clamp(y,b.y,b.y+b.h)-y);
  function strike(b,source){
    const old=g.heat;
    if(source==='blade'){
      count=comboTime>0?count+1:1;comboTime=.88;
      g.strength=g.combo&&count%3===0?1.5:1;
    }else g.strength=1;
    b.handler(g,source);
    if(g.heat<old&&source==='blade'){
      p.impactPose=p.slashStyle;
      const x=clamp(p.x+52*p.face,b.x,b.x+b.w),y=clamp(p.y-(p.slashStyle==='slashUp'?78:30),b.y,b.y+b.h);
      g.bladeEffects?.emit('hit',x,y,p.face,p.slashStyle==='slashUp'?-Math.PI/2:-.22);
      g.impactPause=g.strength>1?4:2;
    }
    if(g.heat<old||b.id==='patrol')g.cache=clamp(g.cache+6*g.strength,0,100);
  }
  function swing(up){
    p.castPose=0;p.slash=p.slashDur=.205;cooldown=.265;p.struck=false;
    p.slashStyle=up?'slashUp':g.time-(p.lastCut??-1)<.6&&p.slashStyle==='slash1'?'slash2':'slash1';
    p.lastCut=g.time;
  }
  function cutContact(){
    if(p.struck||!p.slash||p.dive||p.stun)return;
    const age=p.slashDur-p.slash;
    if(age<.025||age>.133)return;
    const up=p.slashStyle==='slashUp',x=p.x+(up?0:p.face*(32+20*iaido.bonus(p))),y=p.y-(up?80:30);
    const hit=g.buttons.filter(b=>!['restore','paste'].includes(b.id)&&
      (up?distance(b,x,y)<49:distance(b,p.x,p.y-30)<82+48*iaido.bonus(p)))
      .sort((a,b)=>distance(a,x,y)-distance(b,x,y))[0];
    if(!hit)return;
    if(!up)p.face=hit.x+hit.w*.5<p.x?-1:1;
    p.struck=true;strike(hit,'blade');finishChanges();
  }
  function point(x,y){
    if(respawn>0)return true;
    const b=g.buttons.findLast(k=>inside(k,x,y));
    if(!b)return false;
    if(g.phase==='rest'||b.id==='restore'||b.id==='paste'||b.id==='prev'||b.id==='next')b.handler(g,'click');
    else if(distance(b,p.x,p.y-30)<=84){
      const id=b.id;
      buffer.press(Math.max(p.stun,cooldown),()=>{
        const target=g.buttons.find(button=>button.id===id);
        if(!target||distance(target,p.x,p.y-30)>84)return;
        p.face=x<p.x?-1:1;swing(false);p.struck=true;strike(target,'blade');finishChanges();
      });
    }else strike(b,'click');
    finishChanges();return true;
  }
  function attack(wave,ultimate=false,target=aim,up=keys.has('up')){
    if(cooldown>1e-6||p.stun>1e-6||p.dive&&!wave)return;
    if(ultimate&&(!g.ultimate||g.cache<50)){
      g.tip(!g.ultimate?'插件未解锁':'需要 50 点缓存');return;
    }
    if(ultimate)g.cache-=50;
    const goal=target||g.buttons.find(b=>b.id==='patrol'||b.id==='core')||{x:p.x+p.face*190,y:p.y-29};
    const tx=goal.x+(goal.w||0)/2,ty=goal.y+(goal.h||0)/2;
    if(wave||target)p.face=tx<p.x?-1:1;
    if(wave){p.castPose=.20;p.slash=0;cooldown=.35}
    else swing(up);
    tone(wave||up?369:710,wave||up?880:196,.085);
    if(wave){
      const a=Math.atan2(ty-p.y+30,tx-p.x);
      // Ordinary waves expire at the edge of the video. A side control is
      // a place to recover, not a permanent firing position.
      if(!ultimate&&g.phase==='boss'&&(p.x<128||p.x>1152)){
        g.tip('回到视频区发波');fx(p.x,p.y-28,'#51dded',5);return;
      }
      g.bullets.push({x:p.x,y:p.y-30,vx:Math.cos(a)*922,vy:Math.sin(a)*922,owner:'p',ink:ultimate?'#ffc934':'#25f4ee',ultimate,hits:new Set()});
    }
  }
  function act(key,down=true,point){
    if(!down){keys.delete(key);if(key==='blade'||key==='wave')aim=null;return}
    if(respawn>0)return;
    if(g.phase==='rest'){if(key==='use'||key==='jump')go();return}
    if(key==='left'||key==='right'||key==='up')keys.add(key);
    if(g.phase==='transfer')return;
    if(key==='blade'||key==='wave'){
      keys.add(key);aim=point;
      const up=keys.has('up');
      buffer.press(Math.max(cooldown,p.stun),()=>attack(key==='wave',false,point,up));
    }
    if(key==='ultimate')attack(true,true);
    if(key==='use')attack(false);
    if(key==='heal'){
      if(p.hp>=p.max)g.tip('生命值已满');
      else if(cure>0||g.cache<25)g.tip(cure>0?'恢复冷却中':'需要 25 点缓存');
      else{p.hp=Math.min(p.max,p.hp+3);cure=2;g.cache-=25;fx(p.x,p.y-28,'#56e998',18);tone(420,800,.17)}
    }
    if(key==='jump')jumpQueue=.15;
    if(key==='down'){
      if(p.on==='floor')return;
      p.slash=p.castPose=0;buffer.clear();
      dropId=p.on;releaseAfter=.16;p.on=null;p.vy=940;p.dive=true;p.burst=0;
    }
    if(key==='dash'&&p.evade<=0){
      p.dive=false;p.slash=p.castPose=0;buffer.clear();
      const dir=+keys.has('right')-keys.has('left')||p.face;
      p.evade=.46;p.burst=.146;p.guard=.19;p.vx=dir*980;p.vy=0;p.on=null;p.face=dir;
      tone(410,160,.085);
    }
  }
  function move(dt){
    const base=g.platforms.find(b=>b.id===p.on);
    if(p.on&&!base){p.on=null;grace=Math.max(grace,.11)}
    if(base){
      const old=prev.get(base.id);
      if(old&&Math.abs(old.x-base.x)<45)p.x+=base.x-old.x;
      if(p.x<base.x-9||p.x>base.x+base.w+9){p.on=null;grace=.105}
      else {p.y=base.y;grace=0;jumps=2}
    }
    if(jumpQueue>0&&jumps>0){
      p.vy=-825;p.on=null;p.dive=false;grace=jumpQueue=0;p.burst=0;jumps--;
      fx(p.x,p.y,'#76fff3',7);tone(372,612,.08);
    }
    const dx=+keys.has('right')-keys.has('left');
    if(!p.burst&&!p.stun){
      if(dx&&!p.slash)p.face=dx;
      p.vx+=clamp(360*dx-p.vx,-dt*4600,dt*4600);
      if(!dx)still+=dt;else still=0;
    }
    const x=p.x,y=p.y;
    p.x=clamp(x+p.vx*dt,16,1264);
    for(const b of g.platforms){
      if(!b.wall||p.y<=b.y||p.y-54>b.y+b.h)continue;
      if(p.x+12>b.x&&p.x-12<b.x+b.w){
        p.x=x<b.x?b.x-13:b.x+b.w+13;p.vx=0;
      }
    }
    if(!p.burst&&(!grace||p.dive))p.vy=Math.min(1220,p.vy+2050*dt);
    if(!p.on&&!grace)jumps=Math.min(1,jumps);
    p.y=clamp(p.y+p.vy*dt,64,640);
    if(p.y<=64)p.vy=Math.max(0,p.vy);
    let landing=null;
    for(const b of g.platforms){
      if(p.vy<0||b.wall||b.id===dropId&&releaseAfter>0)continue;
      if(p.x<b.x-9||p.x>b.x+b.w+9||y>b.y+.5||p.y<b.y)continue;
      if(!landing||b.y<landing.y)landing=b;
    }
    if(landing){
      p.y=landing.y;
      if(landing.pogo&&p.dive){
        p.impactPose='slashDown';
        p.on=null;p.vy=-900;jumps=1;g.pogos++;g.lastPogo=landing.id;
        g.bladeEffects?.emit('bounce',p.x,p.y,p.face,Math.PI/2);g.sound(865);
      }else{
        if(p.vy>290){p.land=7;fx(p.x,p.y,'#62e7fb',7)}
        p.on=landing.id;p.vy=0;jumps=2;
      }
      p.dive=false;
    }else if(!base||p.x<base.x-9||p.x>base.x+base.w+9)p.on=null;
    if(p.burst)g.trails.push({x:p.x,y:p.y,dir:p.face,life:.13,ink:'#5fdbee'});
    prev=new Map(g.platforms.map(b=>[b.id,b]));
  }
  function update(dt){
    g.time+=dt;g.t=g.time;
    if(g.phase==='rest'){g.transition+=dt;build();return}
    if(g.phase==='transfer'){
      const old=g.transition;
      g.transition+=dt;p.px=p.x;p.py=p.y;
      p.vx=(+keys.has('right')-keys.has('left'))*300;
      p.x=clamp(p.x+p.vx*dt,88,1160);arenaRig.step(p,g.time);
      if(old<2.8&&g.transition>=2.8){tone(1310,92,.035);tone(187,48,.08,.035)}
      if(g.transition>=3.5)g.offline=true;
      return;
    }
    if(respawn>0){
      respawn-=dt;
      if(respawn<=0){reset(g.phase==='boss'?'boss':g.checkpoint?'climb':'manual');g.cache=Math.max(35,g.cache)}
      return;
    }
    for(const name of ['guard','inv','stun','hurt','burst','evade','slash','castPose'])p[name]=Math.max(0,p[name]-dt);
    p.land=Math.max(0,p.land-60*dt);
    for(const name of ['noticeTime','cool','frozen','shake'])g[name]=Math.max(0,g[name]-dt);
    const dec=x=>Math.max(0,x-dt);
    comboTime=dec(comboTime);cooldown=dec(cooldown);cure=dec(cure);
    releaseAfter=dec(releaseAfter);grace=dec(grace);jumpQueue=dec(jumpQueue);
    p.px=p.x;p.py=p.y;
    if(!g.frozen){g.video+=dt;g.slide=Math.max(0,g.slide-dt/.36)}
    if(g.next>1)beat=0;
    else if(!g.frozen&&g.next<=1-beat/3&&beat<3){tone(520+beat*144,840,.042);beat++}
    build();scene.tick(g,dt);
    if(!p.hp)return;
    finishChanges();move(dt);
    if(!buffer.tick(dt,()=>Math.max(cooldown,p.stun)<=1e-6)){
      if(keys.has('blade'))attack(false);
      else if(keys.has('wave'))attack(true);
    }
    cutContact();
    const blocks=g.phase==='boss'&&g.theme==='chat'&&!g.frozen?scene.status(g).chat.filter(m=>!m.safe&&!m.warning):[];
    for(const b of g.bullets.slice()){
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(!b.ultimate&&blocks.some(m=>b.x>=m.x&&b.x<=m.x+m.width&&b.y>=m.y&&b.y<=m.y+32)){
        b.used=true;fx(b.x,b.y,'#ff6283',6);continue;
      }
      for(const button of g.buttons){
        if(!/^(core$|patrol$|core-fan-|drink-)/.test(button.id)||!inside(button,b.x,b.y,4)||b.hits.has(button.id))continue;
        b.hits.add(button.id);strike(button,b.ultimate?'ultimate':'wave');
        if(!b.ultimate){b.used=true;break}
      }
    }
    g.bullets=g.bullets.filter(b=>!b.used&&b.x>=0&&b.x<=1280&&b.y>0&&b.y<650);
    for(const b of g.particles){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=550*dt}
    for(const list of [g.trails,g.particles])for(let i=list.length-1;i>=0;i--)if((list[i].life-=dt)<=0)list.splice(i,1);
    arenaRig.step(p,g.time);
  }
  if(prior?.phase==='boss'||prior?.checkpoint)reset(prior.phase==='boss'?'boss':'climb');
  else{arenaRig.init(p);arenaRig.step(p,0);build()}
  return g;
}
