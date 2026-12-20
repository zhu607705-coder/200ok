'use strict';

// Dongchedi: the road marshal. Timings are simulation seconds. There is
// no scripted victory time; clean counters and executions shorten a duel.
function createRoadMarshal(g,options={}){
  const {p,e}=g;
  const second=options.checkpoint===2;
  const cfg={life:1536,guard:[140,160],finish:[36,44],perfect:.22,window:4.25};
  const moves={
    cut:    {name:'起步斩',range:92, tell:.83,active:.39,rest:1.28},
    pass:   {name:'超车突刺',range:290,tell:.94,active:.42,rest:1.05},
    fan:    {name:'远光散射',range:342,tell:1.08,active:.54,rest:1.18},
    brake:  {name:'急刹重踏',range:187,tell:1.15,active:1.08,rest:1.34,heavy:true},
    cross:  {name:'交叉切线',range:247,tell:1.11,active:.85,rest:1.18},
    overtake:{name:'封路试驾',range:300,tell:1.25,active:1.71,rest:1.24,heavy:true},
    return: {name:'折返连斩',range:227,tell:.86,active:1.24,rest:1.22},
    echo:   {name:'后视镜残影',range:146,tell:.88,active:1.32,rest:1.10},
    prism:  {name:'星幕裂隙',range:275,tell:1.18,active:1.13,rest:1.29,heavy:true},
    rain:   {name:'流星雨',range:320,tell:.94,active:1.01,rest:1.15},
    high:   {name:'悬空俯冲',range:175,tell:1.03,active:.61,rest:1.15},
    riposte:{name:'防守反扑',range:112,tell:1.05,active:.44,rest:1.04},
  };
  const orders=[
    ['cut','pass','fan','brake','riposte','cross','high','overtake','fan','cut','brake','pass','cross'],
    ['return','prism','high','echo','overtake','cross','rain','riposte','echo','brake','return','rain','prism','cross']
  ];
  const s={
    phase:second?2:1,scene:second?'summit':options.track?'track':'gallery',
    mode:'approach',left:1.55,span:1.55,move:'cut',index:0,
    posture:cfg.guard[+second],maxPosture:cfg.guard[+second],
    lastDamage:-10,perfectUntil:-1,holdUntil:-1,guardReady:0,
    note:'',noteUntil:0,accent:'#ffcd49',cue:0,clock:0,idleTime:0,trail:[],
    strikes:[],guarding:false,finishCount:0,parries:0,blocks:0,
    hits:0,damageTaken:0,lastExecute:0,streak:0,sequence:null,
    clearShots:false,stanceLock:false,
  };
  const surface=createTestCourse(g,s);
  const art=createMarshalArt(g,s,moves);
  const half=cfg.life/2;
  const limit=()=>s.phase===1?half+1:1;
  const progress=()=>1-s.left/s.span;
  const approachTime=()=>s.phase===1?1.46:1.19;
  const moving=()=>s.mode==='attack'&&['pass','return','echo'].includes(s.move);
  const onCourse=()=>s.scene!=='gallery';
  const ease=t=>t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*clamp(t,0,1);
  const fraction=(x,a,b)=>clamp((x-a)/(b-a),0,1);
  const signed=()=>Math.sign(p.x-e.x)||e.face||-1;
  const close=()=>Math.abs(e.x-p.x)<=154&&Math.abs(e.y-p.y)<=105;
  function note(text,color='#ffcb51',time=1.08){
    s.note=text;s.noteUntil=g.t+time;s.accent=color;
  }
  function state(mode,duration){
    s.mode=mode;s.span=s.left=duration;
    s.strikes=[];s.used=new Set();s.cue=0;
    e.action='';e.windup=0;e.slash=0;
  }
  function startSeek(){
    const order=orders[s.phase-1];
    s.move=order[s.index%order.length];s.index++;
    if(s.scene==='gallery'&&s.move==='overtake')s.move='pass';
    state('approach',s.index===1?1.6:approachTime());
    s.from={x:e.x,y:e.y};
    s.anchor=p.x;
    s.side=signed();
    if(p.x<185)s.side=-1;else if(p.x>1095)s.side=1;
    s.stanceLock=s.move==='riposte';
    s.riposteArmed=false;
  }
  function resetField(){
    Object.assign(p,{x:308,y:624,on:'floor',px:308,py:624,face:1,vx:0,vy:0,
      dive:false,slash:0,burst:0,drop:0,stun:0,castPose:0,guard:0,inv:1.2,jumps:2,cooldown:0});
    Object.assign(e,{x:975,y:624,px:975,py:624,face:-1,vx:0,vy:0,on:'floor',inv:0,stun:0,hurt:0});
    s.trail.length=0;
    g.bullets=[];g.particles.length=g.trails.length=0;g.bladeEffects?.clear();g.release();
    arenaRig.init(p);arenaRig.init(e);
    startSeek();
  }
  function setScene(scene){
    s.scene=scene;
    g.dark=onCourse();g.move=1;
    if(scene==='summit'){
      s.phase=2;s.index=0;s.maxPosture=s.posture=cfg.guard[1];e.hp=half;
      g.heal(p,4);
    }
    resetField();
  }
  function changeScene(next){
    g.release();g.bullets=[];s.strikes=[];s.guarding=false;
    s.sequence={type:'change',next,at:0,duration:next==='summit'?2.48:1.58,swapped:false};
    tone(145,498,.32);tone(302,90,.41,.21);
  }
  function nextField(){
    if(s.scene==='gallery'&&(s.finishCount>=2||g.t>=36))return 'track';
    if(s.scene==='summit'&&e.hp<=half*.50)return 'snow';
    return null;
  }
  function impact(kind,x,y,dir=1,angle=0){
    g.bladeEffects?.emit(kind,x,y,dir,angle);
  }
  function breakGuard(){
    if(s.mode==='broken'||s.sequence)return;
    state('broken',cfg.window);s.posture=0;s.clearShots=true;s.trail.length=0;
    // Give airborne breaks a real landing on a reachable platform.
    const base=g.platforms.filter(b=>!b.wall&&b.id!=='test-roof'&&
      e.x>=b.x-5&&e.x<=b.x+b.w+5&&b.y>=e.y-12).sort((a,b)=>a.y-b.y)[0];
    s.from={x:e.x,y:e.y};s.breakY=base?.y??624;
    s.noteUntil=0;
    p.inv=Math.max(p.inv,.32);
    g.impactPause=5;g.shake=.115;
    impact('parry',e.x,e.y-43,-e.face);
    tone(920,110,.22);tone(1470,460,.17,.038);
  }
  function reduce(hp,poise){
    if(s.mode==='broken'||s.sequence)return;
    e.hp=Math.max(limit(),e.hp-hp);
    s.posture=Math.max(0,s.posture-poise);s.lastDamage=g.t;
    if(!s.posture)breakGuard();
    else if(e.hp===limit()&&s.noteUntil<g.t)note('打空架势才能处决');
  }
  function strike(n,source){
    if(s.sequence||s.mode==='broken'||e.inv>0)return false;
    const up=p.slashStyle==='slashUp',dive=source==='plunge',wave=source==='wave',returned=source==='return';
    const armor=s.mode==='tell'||moving()||s.mode==='approach'&&s.stanceLock;
    const punish=s.mode==='counter';
    // Volleying into a raised front blade feeds a counter. A plunge or
    // crossing the opponent's back still works during the guard.
    const inFront=(p.x-e.x)*e.face>=-8;
    if(armor&&inFront&&(wave||source==='blade'&&!up)){
      impact('block',e.x+e.face*32,e.y-34,p.face);
      if(s.move==='riposte'&&!s.riposteArmed){
        s.riposteArmed=true;
        note('反扑蓄力　·　准备格挡','#ffce59',.78);
      }
      if(!wave)reduce(0,2);
      e.inv=.14;return false;
    }
    const hp=returned?4:wave?1:source==='contact'?n:n+(punish?1:0);
    const poise=returned?16:wave?1:dive?11:source==='contact'?8:up?5:3;
    e.inv=wave?.26:.205;e.hurt=.103;s.hits++;
    if(!wave&&!returned&&source!=='contact'){
      p.impactPose=dive?'slashDown':p.slashStyle;
      g.impactPause=dive?4:2;g.shake=dive?.105:.052;
    }
    impact(dive?'bounce':'hit',e.x+e.face*12,e.y-(dive?68:39),p.face,dive?1.57:up?-1.5:-.22);
    reduce(hp,poise);
    return true;
  }
  function counter(cut=false){
    if(s.sequence||s.mode==='broken')return;
    s.parries++;s.streak++;p.guard=.16;p.stun=0;p.cooldown=0;
    s.perfectUntil=s.holdUntil=-1;
    if(cut){p.struck=true;p.impactPose=p.slashStyle}
    else{p.slash=p.slashDur=.22;p.slashStyle='slash2';p.struck=true;p.impactPose='slash2'}
    g.impactPause=5;g.shake=.113;
    impact('parry',p.x+p.face*35,p.y-35,p.face,.25);
    s.clearShots=true;
    state('counter',1.48);
    s.from={x:e.x,y:e.y};
    note('精准反击　·　追击', '#6bffeb');
    reduce(4,cut?23:27);
    if(s.streak%4===0)g.heal(p,1);
  }
  function danger(blockable,direction,id){
    if(s.used.has(id)||s.mode==='broken'||s.sequence||p.hp<=0)return;
    s.used.add(id);
    if(p.guard>0||p.inv>0)return;
    // Hitting the guard a frame before the incoming blade must not
    // consume the rest of the parry window. struck gates damage only.
    const cutting=p.slash>0&&p.attackAge>=.025&&p.attackAge<=.110&&
      !p.dive&&p.face===-direction;
    if(blockable&&p.stun<=0&&(cutting||s.guarding)){
      if(cutting||s.perfectUntil>=g.t){counter(cutting);return}
      s.blocks++;
      p.guard=.23;
      impact('block',p.x+p.face*28,p.y-36,p.face);
      g.impactPause=2;note('格挡　·　架势 −9','#8adaff',.76);
      reduce(0,9);return;
    }
    if(g.hit(p,1,direction*241,-215,'marshal')){
      note(blockable?'黄光亮起时格挡':'红色攻击需要跳跃或闪避','#ffa69a',1.1);
    }
  }
  function projectile(b){
    danger(true,Math.sign(b.vx)||-p.face,b);
  }
  function execute(){
    if(s.mode!=='broken'||s.sequence)return false;
    if(!close()){
      note('靠近试车官再处决','#ffda83',.8);
      return false;
    }
    const face=Math.sign(e.x-p.x)||p.face;
    const impactX=e.x,impactY=e.y;
    s.sequence={type:'finish',duration:1.06,at:0,source:{x:p.x,y:p.y},x:impactX,y:impactY,
      face,hit:false,variant:s.finishCount%3};
    s.guardReady=s.holdUntil=s.perfectUntil=-1;
    p.dive=false;p.burst=p.stun=p.castPose=p.slash=0;
    p.face=face;g.release();g.bullets=[];
    tone(196,774,.24);return true;
  }
  function sequence(dt){
    const seq=s.sequence;
    seq.at+=dt;
    const u=clamp(seq.at/seq.duration,0,1);
    if(seq.type==='change'){
      if(!seq.swapped&&u>=.43){
        seq.swapped=true;setScene(seq.next);tone(392,695,.16);tone(784,1100,.19,.135);
      }
      if(u>=1)s.sequence=null;
      return;
    }
    const {x,y,face,variant}=seq;
    const pass=variant===1?-1:1;
    const destX=clamp(x+face*pass*79,40,1240);
    const ready=fadeAt(u,0,.22),dart=fadeAt(u,.235,.35),follow=fadeAt(u,.365,.63);
    const push=clamp(x-face*102,30,1250);
    const knee=clamp(x-face*(variant===1?22:43),30,1250);
    p.x=mix(mix(mix(seq.source.x,push,ready),knee,dart),destX,follow);
    p.y=Math.max(82,mix(seq.source.y,y,ready)-(variant===1?92:26)*Math.sin(Math.PI*follow));
    p.on=null;p.vx=0;p.vy=0;p.face=u<.62?face:-face*pass;
    p.slashStyle=['slash1','slashUp','slash2'][variant];p.slashDur=.31;
    p.slash=u>.275?Math.max(0,.31-(u-.275)):0;
    if(!seq.hit&&u>=.356){
      seq.hit=true;
      const amount=Math.min(e.hp-(s.phase===1?half:0),cfg.finish[s.phase-1]);
      e.hp-=amount;s.lastExecute=amount;s.restored=p.hp<p.max;
      g.heal(p,1);s.finishCount++;
      g.impactPause=6;g.shake=.18;
      impact('parry',x,y-38,face,variant===1?-1.36:-.44);
      tone(189,36,.28);tone(1100,157,.19,.028);
      e.hurt=.25;
    }
    if(u<1)return;
    s.sequence=null;
    if(!e.hp)return;
    if(s.phase===1&&e.hp<=half){changeScene('summit');return}
    s.posture=s.maxPosture;
    const next=nextField();
    if(next){changeScene(next);return}
    p.guard=.55;p.stun=0;p.cooldown=0;p.vy=0;
    startSeek();
  }
  function fadeAt(t,a,b){return ease(fraction(t,a,b))}
  function windup(){
    const m=moves[s.move];
    const tell=m.tell*(s.phase===2?.89:1);
    state('tell',tell);
    s.origin={x:e.x,y:e.y};s.target={x:clamp(p.x,46,1234),y:p.y};
    s.dir=signed();e.face=s.dir;e.action='marshal';
    const ex=e.x,ey=e.y-36,tx=s.target.x,ty=s.target.y-32;
    s.end={x:clamp(tx+s.dir*152,48,1232),y:s.target.y};
    s.baseAngle=Math.atan2(ty-ey,tx-ex);
    const stripe=(x,y,dx,dy,lag,heavy=false)=>{
      s.strikes.push({x,y,dx,dy,at:lag,heavy});
    };
    if(s.move==='cross'){
      stripe(tx,ty,214,125,0);stripe(tx,ty,214,-125,.46);
    }else if(s.move==='prism'){
      for(let j=-1;j<=1;j++)stripe(clamp(tx+j*227,32,1248),ty,117,356,.225*(j+1),true);
    }else if(s.move==='echo'){
      stripe(tx,ty,305,-48,.78);
    }
    tone(m.heavy?201:485,m.heavy?92:694,.14);
  }
  function beams(elapsed){
    for(const [i,b] of s.strikes.entries()){
      const t=elapsed-b.at;
      if(t<0||t>.128)continue;
      const dx=p.x-b.x,dy=p.y-32-b.y;
      const u=clamp((dx*b.dx+dy*b.dy)/(b.dx*b.dx+b.dy*b.dy),-1,1);
      if(Math.hypot(dx-u*b.dx,dy-u*b.dy)<25)danger(!b.heavy,s.dir,'ray'+i);
      if(s.mode!=='attack')return;
    }
  }
  function active(){
    const u=progress(),t=s.span-s.left,from=s.origin,to=s.target;
    if(s.move==='cut'||s.move==='riposte'){
      const reach=s.riposteArmed?180:125;
      e.x=mix(from.x,to.x-s.dir*36,fadeAt(u,0,.5));
      if(t>.044&&t<.24&&Math.abs(p.y-e.y)<78&&Math.abs(p.x-e.x)<reach)danger(true,s.dir,'cut');
    }
    if(s.move==='high'){
      const z=fadeAt(t,0,.33);
      e.x=mix(from.x,to.x,z);e.y=mix(from.y,to.y,z);
      if(t<.4&&Math.hypot(p.x-e.x,p.y-e.y)<72)danger(true,s.dir,'high');
    }
    if(moving()){
      const back=s.move==='return'&&t>.81;
      const z=back?1-fadeAt(t,.81,1.15):fadeAt(t,0,.32);
      e.x=mix(from.x,s.end.x,z);e.y=mix(from.y,s.end.y,z);
      e.face=back?-s.dir:s.dir;
      const live=back?t<1.16:t<.335;
      if(live){
        if(s.trail.length<1||g.t-s.trail.at(-1).time>.033)
          s.trail.push({x:e.x,y:e.y,face:e.face,time:g.t});
        if(Math.abs(e.x-p.x)<68&&Math.abs(e.y-p.y)<64)danger(true,e.face,back?'reverse':'pass');
      }
    }
    if(s.mode!=='attack')return;
    if(s.move==='brake'){
      const z=fadeAt(t,0,.53);
      e.x=mix(from.x,to.x,z);e.y=mix(from.y,to.y,z)-Math.sin(z*Math.PI)*164;
      if(t>=.52&&t<.79&&Math.abs(p.x-to.x)<152&&Math.abs(p.y-to.y)<67)danger(false,s.dir,'brake');
    }
    if(s.move==='fan'||s.move==='rain'){
      const fire=s.move==='fan'?[0]:[0,.34,.68];
      for(const [i,at] of fire.entries()){
        const tag='pulse'+i;
        if(t<at||s.used.has(tag))continue;
        s.used.add(tag);
        const count=s.move==='fan'?5:3;
        for(let j=0;j<count;j++){
          const a=s.baseAngle+(j-(count-1)/2)*.191;
          g.shot('e',e.x,e.y-36,Math.cos(a)*419,Math.sin(a)*419,1,'#f39628');
        }
        tone(761,194,.097);
      }
    }
    if(s.move==='overtake'){
      s.car=-180+1640*fraction(t,.03,1.54);
      if(Math.abs(p.x-s.car)<123&&Math.abs(p.y-to.y)<62)danger(false,1,'car');
    }
    if(s.mode==='attack')beams(t);
  }
  function next(){
    const field=nextField();
    if(field){changeScene(field);return}
    startSeek();
  }
  function tick(dt){
    s.clock+=dt;
    s.trail=s.trail.filter(f=>g.t-f.time<.25);
    if(s.sequence){sequence(dt);return}
    const m=moves[s.move];
    s.left=Math.max(0,s.left-dt);
    const u=progress();
    if(g.t-s.lastDamage>6&&s.mode!=='broken')s.posture=Math.min(s.maxPosture,s.posture+dt*3.6);
    if(s.mode==='approach'){
      const face=s.side;
      // Move into the player's lane without backpedalling at the exact
      // speed of the player. Leave enough room for the counter silhouette.
      const tracked=s.anchor+clamp(p.x-s.anchor,-114,114)*.45;
      const fx=clamp(tracked-face*m.range,90,1190);
      const level=p.on?p.y:clamp(p.y+Math.max(0,Math.min(114,p.vy*.16)),128,624);
      const fy=s.move==='high'?Math.max(106,level-178):Math.max(87,level);
      const f=fadeAt(u,0,.87);
      const x=mix(s.from.x,fx,f);
      const y=mix(s.from.y,fy,f)-Math.min(91,Math.min(fy,s.from.y)*.22)*Math.sin(Math.PI*f);
      e.x+=clamp(x-e.x,-1140*dt,1140*dt);
      e.y+=clamp(y-e.y,-820*dt,820*dt);
      e.face=signed();
      if(!s.left)windup();
    }else if(s.mode==='tell'){
      e.windup=s.left;
      if(!s.cue&&s.left<.228&&!['fan','rain'].includes(s.move)){
        s.cue=1;tone(m.heavy?179:861,m.heavy?78:1090,.06)
      }
      if(!s.left){
        const paths=s.strikes;
        state('attack',m.active);s.strikes=paths;s.car=-180;
        tone(m.heavy?223:628,104,.135);
      }
    }else if(s.mode==='attack'){
      active();
      if(!s.left&&s.mode==='attack')state('recover',m.rest);
    }else if(s.mode==='counter'){
      e.x=mix(s.from.x,clamp(s.from.x-e.face*32,60,1220),fadeAt(u,0,.22));
      if(!s.left)next();
    }else if(s.mode==='recover'){
      if(!s.left)next();
    }else if(s.mode==='broken'){
      e.y=mix(s.from.y,s.breakY,fadeAt(u,0,.19));
      if(!s.left){s.posture=Math.ceil(s.maxPosture*.65);note('处决窗口已关闭','#dbe3ff');next()}
    }
  }
  function command(key){
    if(s.sequence)return true;
    if(key==='guard'){
      if(p.stun>0||p.dive||p.burst>0)return true;
      if(g.t>=s.guardReady){
        // Gold appears before an attack travels. Include the travel time of
        // the leading edge so a press on the flash catches the actual hit.
        const arrival={cut:.05,riposte:.05,pass:.165,return:.14,high:.215,echo:.102,cross:0};
        const lock=s.mode==='tell'&&s.left<=.23?arrival[s.move]:null;
        const allowance=lock!=null?s.left+lock+.063:cfg.perfect;
        s.perfectUntil=g.t+allowance;
        s.guardReady=g.t+.40;
        s.holdUntil=g.t+allowance;
      }
      p.castPose=p.slash=0;p.face=-signed();
      g.keys.add('guard');return true;
    }
    if((key==='use'||key==='blade')&&s.mode==='broken'){
      if(execute())return true;
      if(key==='use')return true;
    }
    if(key==='use'){note('打空架势，再靠近按 E 处决');return true}
    if(key==='dash'||key==='down'){
      g.keys.delete('guard');s.holdUntil=s.perfectUntil=-1;
    }
    return false;
  }
  function guard(){
    s.guarding=!s.sequence&&!p.stun&&!p.burst&&!p.dive&&(g.keys.has('guard')||g.t<s.holdUntil);
    g.move=s.guarding?.43:1;
    if(s.guarding)p.face=-signed();
  }
  function release(){
    s.holdUntil=s.perfectUntil=-1;s.guarding=false;g.move=1;
  }
  function clear(){
    if(s.clearShots){g.clearShots();s.clearShots=false}
  }
  function status(){
    return {phase:s.phase,arena:s.scene,state:s.mode,move:s.move,moveName:moves[s.move].name,
      remaining:s.left,windup:s.mode==='tell'?s.left:0,blockable:!moves[s.move].heavy,
      posture:s.posture,maxPosture:s.maxPosture,guard:s.guarding,perfect:s.perfectUntil>=g.t,
      canExecute:s.mode==='broken'&&close()&&!s.sequence,executions:s.finishCount,
      parries:s.parries,blocks:s.blocks,hits:s.hits,hurt:s.damageTaken,clock:s.clock,
      interlude:s.sequence?.type||null,destination:s.sequence?.next||null,
      aim:s.target,car:s.car};
  }
  e.max=cfg.life;e.hp=second?half:cfg.life;e.radius=27;
  g.left=38;g.right=1242;
  if(second||options.track)resetField();else startSeek();
  g.dark=onCourse();
  return {tick,guard,strike,command,projectile,clear,release,status,
    idle(dt){s.idleTime+=dt},
    viewport(scale){s.ui=Math.min(1.68,Math.max(1,.86/scale))},
    hurt(){s.damageTaken++;s.streak=0},
    get gallery(){return !onCourse()},
    get canOrbit(){return !onCourse()&&!s.sequence&&s.mode!=='broken'},
    get blocking(){return s.guarding},
    get cinematic(){return !!s.sequence},
    get confirmed(){return s.mode==='broken'&&close()},
    get checkpoint(){return s.phase},
    get ended(){return e.hp<=0&&!s.sequence},
    build(){surface.build()},
    point(x,y){
      if(s.sequence)return true;
      const cy=e.y<147?e.y+50:e.y-95;
      const k=s.ui||1;
      const cx=clamp(e.x,177*k/2+5,1275-177*k/2);
      if(s.mode==='broken'&&Math.abs(x-cx)<=91*k&&Math.abs(y-cy)<=24*k){execute();return true}
      return false;
    },
    draw(){surface.draw()},
    focus:art.focus,
    pausedFrame(){s.clock+=1/60},
    before(){art.before()},
    after(){art.after()},
    hud(){art.hud()},
    drawBoss(){art.boss(e.x,e.y,e.face)}
  };
}
