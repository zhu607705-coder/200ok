'use strict';

const nightLinks=['dino-hard','dino','longnight'];

// Offline bonus encounter. All timings below are simulation frames at 60 Hz.
// The creature, warning areas and live contact areas use the same 1100-unit
// road. Drawing never feeds data back into combat.
function createLongNight(io={}){
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const reach=x=>clamp(x,37,1063);
  const paths=[
    [['rush'],['bite'],['high'],['tail'],['rush','bite'],['cactus'],['birds'],['quake'],['bite','tail'],['rush','return'],['wave'],['high','bite']],
    [['rush','return'],['bolt'],['high','tail'],['breath','rush'],['birds','bite'],['quake','wave'],['cactus','high'],['tail','bite'],['bolt','rush'],['breath','return'],['wave','wave'],['bite','tail','high']],
    [['echo','bite'],['eclipse'],['rush','return','bite'],['bolt','wave'],['high','echo'],['cactus','tail'],['breath','return','high'],['quake','birds'],['eclipse','bite'],['tail','rush','return'],['echo','bolt'],['bite','tail','bite'],['wave','eclipse']]
  ];
  // Target distance, wind-up, active movement, first contact, answer.
  const book={
    rush:    ['迎面冲撞',377,57,31, 5,'guard'],
    bite:    ['咬合',116,42,20,6,'guard'],
    high:    ['腾空扑击',230,49,42,23,'guard'],
    tail:    ['蓄力甩尾',147,80,27,6,'guard'],
    return:  ['回身冲撞',220,39,29,4,'guard'],
    birds:   ['翼龙俯冲',310,54,59,8,'guard'],
    wave:    ['掠地沙浪',249,54,52,2,'jump'],
    quake:   ['震地',207,45,61,29,'jump'],
    cactus:  ['荆棘破土',280,63,34,2,'jump'],
    bolt:    ['落雷',255,61,36,0,'move'],
    breath:  ['断线吐息',305,50,68,0,'guard'],
    echo:    ['迟到的影子',336,56,69,3,'guard'],
    eclipse: ['日蚀坠落',290,67,58,8,'move']
  };
  const names=['断线荒原','暴雨峡谷','日蚀长夜'];
  const hearts=10,capacity=100,section=3800,poise=[212,234,257];
  const hero={},dino={},keys=new Set();
  const s={mode:'ready',phase:1,phaseName:names[0],time:0,frames:0,attempts:1,deaths:0,
    max:section*3,hp:section*3,maxLife:hearts,life:hearts,stamina:capacity,flasks:3,
    poise:0,poiseMax:0,freeze:0,targets:[],shots:[],dust:[],ghosts:[],events:[],
    parries:0,blocks:0,dodges:0,executions:0,damageTaken:0,heals:0,phaseTimes:[],
    move:'',action:'',step:0,remaining:0,total:1,phaseFrame:0,shake:0,fade:0,tip:'',tipTime:0};
  const sound=(...args)=>io.sound?.(...args);
  const emit=(kind,x,h,face=1,angle=0)=>io.fx?.(kind,x,h,face,angle);
  const dir=()=>Math.sign(hero.x-dino.x)||dino.face||-1;
  const playerDir=()=>Math.sign(dino.x-hero.x)||hero.face||1;
  const floor=()=>(3-s.phase)*section;
  const near=()=>Math.abs(hero.x-dino.x)<=143&&Math.abs(hero.h-dino.h)<103;
  const face=()=>Math.sign(+keys.has('right')-keys.has('left')||s.axis||0);
  const rate=()=>s.phase===3?.88:s.phase===2?.94:1;
  let lastHit=0,button=null,wait=0,serial=0;
  function notice(text,color='mint',frames=46){s.tip=text;s.tipInk=color;s.tipTime=frames}
  function impact(n,shake){s.freeze=Math.max(s.freeze,n);s.shake=Math.max(s.shake,shake)}
  function sparks(x,h,color,n=10,force=1){
    for(let i=0;i<n;i++){
      const a=(i*2.39996+s.frames*.71),v=(64+(i*79%167))*force;
      s.dust.push({x,h,vx:Math.cos(a)*v,vh:Math.sin(a)*v+48*force,life:14+i*71%24,color});
    }
  }
  function particles(){
    for(const a of s.dust){a.x+=a.vx/60;a.h+=a.vh/60;a.vh-=12;a.life--}
    s.dust=s.dust.filter(a=>a.life>0&&a.h>-11);
    s.ghosts=s.ghosts.filter(v=>--v.life>0);
    s.events=s.events.filter(v=>--v.life>0);
  }
  function release(){
    keys.clear();s.axis=0;button=null;wait=0;
    hero.guarding=false;hero.parry=0;
  }
  function state(name,frames){
    s.action=name;s.step=0;s.remaining=s.total=Math.max(1,Math.round(frames));
    s.targets=[];s.hits=[];s.deflected=false;s.flash=false;
  }
  function place(reset){
    release();
    Object.assign(hero,{x:207,h:0,face:1,vx:0,v:0,on:'floor',airJump:1,cast:0,castFrames:0,heavy:false,
      dive:false,stun:0,inv:0,guarding:false,parry:0,guardCd:0,roll:0,evade:0,drink:0,healLock:0,
      reg:0,combo:0,lastCut:-90,hit:false,hurt:0,up:false,recover:0});
    Object.assign(dino,{x:880,h:0,face:-1,act:'idle',hurt:0,blink:0,lean:0});
    if(reset){
      s.life=hearts;s.flasks=3;s.hp=floor()+section;s.poise=s.poiseMax=poise[s.phase-1];
    }
    s.stamina=capacity;s.tipTime=s.freeze=s.shake=0;s.shots=[];s.ghosts=[];s.dust=[];s.events=[];
    s.phaseName=names[s.phase-1];s.phaseFrame=0;s.pattern=0;s.sequence=[];s.index=0;
    s.move='';s.moveName='';s.answer='';s.turns=0;s.cue=0;lastHit=s.frames;serial=0;
    state('ready',1);
  }
  function reset(full=false){
    if(full){
      s.phase=1;s.phaseTimes=[];s.deaths=0;s.attempts=0;
      s.parries=s.blocks=s.dodges=s.executions=s.damageTaken=s.heals=0;
      s.time=s.frames=0;
    }else{
      s.frames=s.phaseTimes[s.phase-2]||0;s.time=s.frames/60;
    }
    s.attempts++;place(true);s.mode='ready';io.clear?.();
  }
  function start(){
    if(s.mode!=='ready')return;
    s.mode='live';sound(138,275,.18);approach();
  }
  function toggle(){
    if(s.mode==='lost')return;
    if(s.mode==='paused'){s.mode=s.lastMode;release();return}
    if(!['ready','live'].includes(s.mode))return;
    s.lastMode=s.mode;s.mode='paused';release();
  }
  function approach(){
    const list=paths[s.phase-1],lap=Math.floor(s.pattern/list.length);
    let next=list[(s.pattern+lap*5)%list.length].slice();
    if(s.pattern>4&&Math.abs(dino.x-hero.x)>510&&next[0]==='bite')next[0]='rush';
    if(s.phase===3&&s.hp<section*.30&&next.length===2&&s.pattern%2)next.push('return');
    s.pattern++;s.index=0;s.sequence=next;s.move=next[0];
    const pick=book[s.move];
    s.moveName=pick[0];s.answer=pick[5];s.turns++;
    state('approach',s.pattern===1?87:([70,60,53][s.phase-1]+[6,-2,9,-6,2][s.turns%5]));
    s.from={x:dino.x,h:dino.h};s.track=hero.x;s.side=hero.x<183?-1:hero.x>917?1:dir();
    dino.act='pace';
  }
  function prepare(){
    s.move=s.sequence[s.index];
    const [name,,delay,,,answer]=book[s.move];
    s.moveName=name;s.answer=answer;
    const extra=s.move==='tail'&&s.turns%2?12:s.move==='bite'&&s.index?3:0;
    state('tell',(delay+extra)*rate());
    const target=hero.x,dx=dir();
    s.aim={x:target,h:hero.h};s.from={x:dino.x,h:dino.h};
    s.dir=dino.face=dx;
    const pass=['rush','return','echo'].includes(s.move);
    s.dest=reach(pass?target+dx*138:s.move==='bite'?target-dx*48:
      ['high','quake'].includes(s.move)?target:dino.x);
    s.columns=[target];
    if(s.move==='bolt')s.columns.push(target-245,target+245);
    if(s.move==='cactus')s.columns.push(target-204,target+204);
    if(s.move==='eclipse')s.columns.push(target-264,target+264,target-132,target+132);
    s.columns=s.columns.filter(x=>x>=4&&x<=1096);
    dino.act=pass||s.move==='bite'?'chargeTell':['high','quake'].includes(s.move)?'stompTell':
      s.move==='breath'?'breath':'guard';
    sound(answer==='guard'?370:190,answer==='guard'?650:78,.13,'triangle',.045);
  }
  function nextStrike(){
    if(s.index+1<s.sequence.length){s.index++;prepare();return}
    rest(s.deflected);
  }
  function rest(perfect){
    state('rest',([91,82,75][s.phase-1])+(perfect?24:0));
    dino.act=perfect?'brake':'guard';dino.h=0;
  }
  function hurt(power,side){
    if(hero.inv>0||s.mode!=='live'||s.action==='broken')return;
    s.life=Math.max(0,s.life-power);s.damageTaken+=power;
    hero.inv=60;hero.stun=17;hero.hurt=17;hero.roll=0;hero.castFrames=0;
    hero.dive=false;hero.drink=0;hero.guarding=false;hero.parry=0;hero.combo=0;
    hero.knock=side*260;button=null;wait=0;
    if(hero.on){hero.on=null;hero.v=169}
    emit('hurt',hero.x,hero.h+33,side);sparks(hero.x,hero.h+35,'red',20);
    impact(4,.14);sound(183,46,.17,'sawtooth',.055);
    if(!s.life){
      s.mode='lost';s.deaths++;s.freeze=0;s.fade=0;s.shots=[];release();
      sound(132,46,.85,'triangle',.14);
    }
  }
  function breakPoise(){
    state('broken',222);s.poise=0;s.tipTime=0;s.shots=[];dino.act='brake';
    s.fall=dino.h;hero.inv=Math.max(hero.inv,20);
    impact(5,.14);sparks(dino.x,dino.h+54,'gold',26,1.5);
    sound(1160,78,.23);sound(1520,988,.16,'sine',.06,.089);
  }
  function hit(damage,force,source){
    if(s.action==='broken'||s.action==='execute'||s.action==='change')return false;
    s.hp=Math.max(floor()+1,s.hp-damage);
    s.poise=Math.max(0,s.poise-force);lastHit=s.frames;
    if(damage)dino.hurt=7;
    if(source==='blade'||source==='dive'){
      const dive=source==='dive';
      emit(dive?'bounce':'hit',dino.x-playerDir()*32,dino.h+48,hero.face,dive?1.57:hero.up?-1.57:-.2);
      impact(dive?4:2,dive?.097:.052);sparks(dino.x,dino.h+44,'mint',8);
      sound(dive?240:330,75,.076,'triangle',.09);
    }
    if(s.poise<=0)breakPoise();
    else if(s.hp===floor()+1&&s.tipTime<=0)notice('击破架势，近身处决','gold',64);
    return true;
  }
  function spend(amount,delay=27){
    if(s.stamina<amount){if(s.tipTime<=0)notice('体力不足','red',31);return false}
    s.stamina-=amount;hero.reg=delay;return true;
  }
  function contact(zone){
    if(s.hits.includes(zone.id)||s.mode!=='live')return;
    const dx=hero.x-zone.x,dy=hero.h+30-zone.h;
    if(Math.abs(dx)>zone.w/2+13||Math.abs(dy)>zone.height/2+26)return;
    s.hits.push(zone.id);
    if(hero.inv>0)return;
    if(hero.roll>2&&hero.roll<22){
      s.dodges++;sparks(hero.x,hero.h+21,'mint',9);
      s.stamina=Math.min(capacity,s.stamina+7);
      sound(242,980,.093,'sine',.042);
      return;
    }
    const facing=zone.dir||s.dir;
    if(zone.block&&hero.guarding&&!hero.stun){
      if(hero.parry>0){
        s.parries++;s.deflected=true;hero.parry=0;hero.guardCd=12;
        hero.inv=18;hero.guarding=false;hero.reg=0;
        s.stamina=Math.min(capacity,s.stamina+19);
        impact(6,.118);sparks(hero.x+hero.face*28,hero.h+39,'gold',17,1.5);
        emit('parry',hero.x+hero.face*28,hero.h+36,hero.face);
        notice('弹反  −32','gold',33);
        sound(787,196,.13);sound(1425,953,.10,'sine',.05,.03);
        hit(8,32,'parry');
      }else if(spend(29,40)){
        s.blocks++;hero.inv=17;
        impact(2,.052);emit('block',hero.x+hero.face*29,hero.h+34,hero.face);
        sound(271,112,.11);notice('格挡  −6','mint',26);hit(0,6,'block');
      }else{
        hero.guarding=false;s.stamina=0;hero.reg=54;
        hurt(2,facing);hero.stun=36;notice('力竭','red',52);
      }
      return;
    }
    hurt(zone.power,facing);
  }

  // Sample attack motion once for rendering, collision and the last safe
  // reaction cue. Prediction uses the hero's current feet, never future input.
  function sample(t){
    const {x:a}=s.from,b=s.dest,f=s.dir,m=s.move;
    const [,,,duration,at,answer]=book[m];
    const v=t-at,block=answer==='guard';
    let x=a,h=0;
    const zones=[];
    const box=(kind,id,x,h,w,height,power=2,side=f)=>{
      zones.push({kind,id,x,h,w,height,power,dir:side,block});
    };
    if(['rush','return','echo'].includes(m)){
      const len=m==='return'?23:25;
      x=mix(a,b,ease(t/len));
      if(v>=0&&t<len)box('rush',0,x+f*27,46,75,90);
      if(m==='echo'&&t>=37&&t<63)box('echo',1,mix(a,b,ease((t-37)/25))+f*18,46,81,90);
    }else if(m==='bite'){
      x=mix(a,b,ease(t/12));
      if(v>=0&&v<=6)box('jaw',0,x+f*62,56,112,94);
    }else if(m==='high'||m==='quake'){
      const u=clamp(t/30,0,1);
      x=mix(a,b,ease(u));h=Math.sin(u*Math.PI)*(m==='high'?156:196);
      if(m==='high'&&v>=0&&v<11)box('pounce',0,x,h+42,102,103);
      if(m==='quake'&&v>=0&&v<29){
        if(v<7)box('quake',0,x,28,192,56,3);
        for(const f of [-1,1])box('sand',0,x+f*v*15,17,63,35,2,f);
      }
    }else if(m==='tail'){
      if(v>=0&&v<11)box('tail',0,a,44,395,80);
    }else if(m==='birds'){
      for(let i=0;i<2;i++){
        const u=(v-21*i)/30;
        if(u>=0&&u<1)box('bird',i,s.aim.x+f*(u-.56)*746,37+225*(u-.56)**2*3.5,65,34);
      }
    }else if(m==='breath'||m==='wave'){
      const n=m==='wave'?1:2;
      for(let i=0;i<n;i++){
        const u=v-23*i;
        if(u>=0&&t<duration)box(m==='wave'?'sand':'orb',i,a+f*(78+u*18),m==='wave'?22:44,62,44);
      }
    }else{
      for(const [i,pos] of s.columns.entries()){
        const q=v-(m==='eclipse'&&i>=3?23:0);
        if(q<0||q>(m==='cactus'?17:10))continue;
        const height=m==='cactus'?73:344;
        box(m,i,pos,height*.5,m==='eclipse'?84:86,height,m==='cactus'?2:3);
      }
    }
    return {x,h,zones};
  }
  function predict(t){
    s.cue=0;
    const window=s.answer==='guard'?11:17;
    for(let i=0;i<window;i++){
      const frame=t+i;
      if(frame<0||frame>=book[s.move][3])continue;
      if(sample(frame).zones.some(z=>!s.hits.includes(z.id)&&Math.abs(hero.x-z.x)<z.w/2+13&&
         Math.abs(hero.h+30-z.h)<z.height/2+26)){
        s.cue=window-i;
        if(!s.flash){
          s.flash=true;sound(s.answer==='guard'?930:246,s.answer==='guard'?1430:82,.084,'triangle',.08);
        }
        return;
      }
    }
    s.flash=false;
  }
  function execute(){
    if(s.action!=='broken')return false;
    if(!near()){notice('靠近后处决','gold',23);return true}
    release();state('execute',65);s.strikeFrom={x:hero.x,h:hero.h};s.strikeDir=playerDir();
    hero.roll=hero.drink=hero.castFrames=hero.stun=0;hero.dive=false;
    s.tipTime=0;hero.on=null;hero.v=hero.vx=0;
    s.shots=[];sound(145,920,.28);
    return true;
  }
  function finisher(){
    const u=s.step/s.total,d=s.strikeDir,x=dino.x,h=dino.h;
    const lead=reach(x-110*d),end=reach(x+91*d),pass=ease((u-.235)/.39);
    hero.x=mix(mix(s.strikeFrom.x,lead,ease(u/.2)),end,pass);
    hero.h=mix(s.strikeFrom.h,h,ease(u/.24))+Math.sin(Math.PI*pass)*(s.executions%2?96:35);
    hero.face=pass>.91?-d:d;hero.up=s.executions%2===1;hero.heavy=false;
    hero.backhand=!hero.up;hero.castFrames=s.step>=16?Math.max(0,37-s.step):0;
    hero.cast=hero.castFrames/60;
    if(s.step===23){
      s.executions++;s.lastDamage=Math.min(s.hp-floor(),98);s.hp-=s.lastDamage;
      dino.hurt=18;impact(7,.215);hero.inv=54;
      if(s.life<hearts)s.life++;
      sparks(x,h+49,'gold',49,1.8);emit('parry',x,h+54,d,-.5);
      sound(157,42,.31,'triangle',.2);sound(1332,93,.18,'triangle',.12,.02);
    }
    if(s.remaining>0)return;
    hero.on='floor';hero.h=0;hero.inv=36;
    s.stamina=capacity;s.poise=s.poiseMax;
    if(s.hp>floor()){approach();return}
    s.phaseTimes.push(s.frames);
    if(s.phase<3){
      state('change',151);release();dino.act='guard';
      s.nextPhase=s.phase+1;hero.inv=170;
      sound(80,330,.89,'triangle',.11);
    }else{
      s.mode='won';release();io.finish?.();
    }
  }
  function bossTick(){
    if(s.action==='execute'){finisher();return}
    if(s.action==='change'){
      if(s.step===72){
        const remaining=s.remaining;
        s.phase++;s.poise=s.poiseMax=poise[s.phase-1];
        s.life=Math.min(hearts,s.life+3);s.flasks=Math.min(3,s.flasks+1);
        place(false);state('change',151);s.step=72;s.remaining=remaining;
        sound(330,660,.28,'sine',.075);
      }
      if(s.remaining<=0)approach();
      return;
    }
    if(s.action==='broken'){
      dino.h=s.fall*(1-ease(s.step/14));
      if(!s.remaining){s.poise=Math.floor(s.poiseMax*.64);notice('架势恢复','red',40);approach()}
      return;
    }
    if(s.frames-lastHit>365)s.poise=Math.min(s.poiseMax,s.poise+.075);
    if(s.action==='approach'){
      const distance=book[s.move][1];
      const track=s.track+.51*clamp(hero.x-s.track,-158,158);
      const goal=clamp(track-s.side*distance,76,1024);
      dino.x=mix(s.from.x,goal,ease(s.step/s.total));
      dino.h=s.from.h*(1-ease(s.step/22));
      dino.face=dir();
      if(!s.remaining)prepare();
    }else if(s.action==='tell'){
      predict(-s.remaining);
      if(!s.remaining){
        const flashed=s.flash;
        state('attack',book[s.move][3]);s.flash=flashed;
        dino.act=['rush','return','echo','bite'].includes(s.move)?'rush':
          ['high','quake'].includes(s.move)?'stomp':s.move==='breath'?'breath':'guard';
        sound(s.answer==='guard'?330:148,44,.155,'triangle',.082);
        if(dino.act==='rush')sparks(dino.x,2,'gold',13);
      }
    }else if(s.action==='attack'){
      const t=s.step-1,sampleNow=sample(t);
      dino.x=sampleNow.x;dino.h=sampleNow.h;s.targets=sampleNow.zones;
      predict(t);
      if(t===30&&['high','quake'].includes(s.move)){
        sparks(dino.x,8,'red',22);s.shake=.118;sound(136,39,.27,'triangle',.22);
      }
      if(s.move==='tail')dino.face=t<8?-s.dir:s.dir;
      for(const z of s.targets){
        contact(z);
        if(s.action!=='attack'||s.mode!=='live')return;
      }
      if(!s.remaining)nextStrike();
    }else if(s.action==='rest'&&!s.remaining)approach();
  }
  function doAction(key){
    if(!['live','ready'].includes(s.mode)||['execute','change'].includes(s.action))return true;
    if((key==='attack'||key==='execute')&&execute())return true;
    if(key==='execute')return true;
    if(hero.stun||hero.drink||hero.roll)return false;
    if(key==='heal'){
      if(!s.flasks||s.life===hearts){notice(!s.flasks?'药瓶已空':'生命已满','gold',26);return true}
      if(!hero.on||hero.dive||hero.castFrames>6)return false;
      hero.drink=49;hero.guarding=false;hero.castFrames=0;hero.parry=0;
      s.flasks--;sound(163,431,.34,'sine',.054);return true;
    }
    if(key==='roll'){
      if(hero.evade||hero.dive||hero.castFrames>12)return false;
      if(!spend(24,29))return false;
      hero.roll=23;hero.evade=35;hero.rollDir=face()||hero.face;
      hero.guarding=false;hero.castFrames=hero.parry=0;
      sparks(hero.x,6,'mint',8);sound(350,51,.18,'triangle',.06);
      return true;
    }
    if(key==='guard'){
      if(hero.guardCd||hero.dive||hero.castFrames>10)return false;
      if(!spend(5,19))return false;
      hero.castFrames=0;hero.parry=12;hero.guardCd=23;hero.guarding=true;
      hero.face=playerDir();return true;
    }
    if(hero.guarding)return false;
    if(key==='jump'){
      if(hero.dive||!hero.on&&!hero.airJump)return false;
      if(!hero.on){hero.airJump=0}
      emit(hero.on?'jump':'jump2',hero.x,hero.h);
      hero.on=null;hero.v=620;sound(213,605,.074);return true;
    }
    if(key==='dive'){
      if(hero.dive||hero.on||hero.h<27||hero.castFrames>10)return false;
      if(!spend(14,28))return false;
      hero.dive=true;hero.castFrames=0;hero.v=-941;hero.vx*=.42;return true;
    }
    if(key!=='attack'&&key!=='wave')return true;
    if(s.action==='broken'||hero.dive||hero.castFrames||hero.recover)return false;
    const heavy=key==='wave',up=!heavy&&(keys.has('up')||s.up);
    if(!spend(heavy?24:up?13:11,heavy?32:20))return false;
    hero.face=face()||playerDir();
    hero.combo=s.frames-hero.lastCut<39?(hero.combo+1)%3:0;
    hero.lastCut=s.frames;hero.heavy=heavy;hero.up=up;hero.backhand=hero.combo===1;
    hero.castFrames=heavy?26:19;hero.hit=false;
    if(heavy){
      s.shots.push({id:++serial,x:hero.x+hero.face*28,h:hero.h+34,vx:hero.face*895,age:0});
      sound(661,121,.18,'triangle',.085);
    }else sound(up?346:625,up?896:191,.074,'triangle',.041);
    return true;
  }
  function press(key){
    if(key==='pause'){toggle();return}
    if(key==='restart'&&['lost','paused'].includes(s.mode)){reset();return}
    if(s.mode==='lost'){if(s.fade>21&&['attack','enter','jump'].includes(key))reset();return}
    if(s.mode==='paused'){if(key==='enter')toggle();return}
    if(s.mode==='ready'){start();if(key==='enter')return}
    if(s.mode!=='live'||s.action==='change'||s.action==='execute')return;
    if(keys.has(key))return;
    keys.add(key);
    if(['up','left','right','enter'].includes(key))return;
    if(!doAction(key)){button=key;wait=8}
    else {button=null;wait=0}
  }
  function up(key){
    keys.delete(key);
    if(key==='guard'&&!hero.parry)hero.guarding=false;
  }
  function movement(){
    for(const k of ['stun','hurt','inv','guardCd','parry','roll','evade','drink','castFrames','recover','reg']){
      if(hero[k]>0)hero[k]--;
    }
    if(hero.drink===12){
      s.life=Math.min(hearts,s.life+4);s.heals++;hero.inv=9;
      notice('回复生命','mint',40);sparks(hero.x,hero.h+29,'mint',19,.7);
      sound(491,1100,.29,'sine',.083);
    }
    if(!hero.parry&&!keys.has('guard'))hero.guarding=false;
    if(wait>0){
      if(doAction(button)){button=null;wait=0}
      else wait--;
    }else if(keys.has('attack')&&s.action!=='broken')doAction('attack');
    else if(keys.has('wave'))doAction('wave');
    if(!hero.reg&&!hero.guarding&&!hero.roll&&!hero.drink)
      s.stamina=Math.min(capacity,s.stamina+.70);
    if(hero.guarding)hero.face=playerDir();
    const old=hero.h,dir=face();
    if(hero.roll){
      const t=(23-hero.roll)/23;
      hero.vx=hero.rollDir*(345+446*Math.sin(Math.PI*t));
      if(hero.roll%3===0)s.ghosts.push({x:hero.x,h:hero.h,life:11,dir:hero.rollDir});
      hero.v=Math.min(hero.v,0);
    }else if(hero.stun){hero.vx=hero.knock;hero.knock*=.9}
    else{
      if(dir&&!hero.castFrames&&!hero.drink&&!hero.guarding)hero.face=dir;
      const speed=hero.drink?0:hero.dive?94:hero.guarding?137:hero.castFrames?209:365;
      hero.vx+=clamp(dir*speed-hero.vx,-65,65);
    }
    hero.x=reach(hero.x+hero.vx/60);
    if(hero.on===null){
      if(!hero.roll)hero.v=Math.max(-1040,hero.v-1850/60);
      hero.h=Math.min(222,hero.h+hero.v/60);
      if(hero.h>=222)hero.v=Math.min(0,hero.v);
      const top=dino.h+107;
      if(hero.dive&&old>=top-13&&hero.h<=top+4&&Math.abs(hero.x-dino.x)<60&&hit(24,17,'dive')){
        hero.h=top;hero.v=633;hero.dive=false;hero.airJump=1;hero.inv=12;
        io.pose?.('slashDown');
      }else if(hero.h<=0){
        if(hero.v<-178)emit(hero.dive?'slam':'land',hero.x,0,hero.face);
        if(hero.dive)hero.recover=11;
        hero.v=hero.h=0;hero.on='floor';hero.dive=false;hero.airJump=1;
      }
    }
    hero.cast=hero.castFrames/60;
  }
  function offense(){
    if(['change','execute','broken'].includes(s.action))return;
    const open=s.action==='rest',dx=dino.x-hero.x,dist=Math.abs(dx);
    if(!hero.heavy&&hero.castFrames>=8&&hero.castFrames<=15&&!hero.hit){
      const vertical=hero.up?hero.h+141>=dino.h&&hero.h<dino.h+92:hero.h+60>=dino.h&&hero.h<=dino.h+104;
      if(vertical&&dist<=(hero.up?98:128)&&dx*hero.face>=-30){
        hero.hit=true;
        const damage=hero.up?15:hero.combo===2?18:12;
        hit(open?damage:Math.ceil(damage*.54),hero.up?8:hero.combo===2?7:4,'blade');
      }
    }
    const keep=[];
    for(const w of s.shots){
      w.x+=w.vx/60;w.age++;
      if(Math.abs(w.x-dino.x)<56&&w.h>=dino.h-2&&w.h<dino.h+117){
        hit(open?8:4,3,'wave');emit('hit',w.x,w.h,Math.sign(w.vx));sparks(w.x,w.h,'mint',7);
      }else if(w.x>=0&&w.x<=1100)keep.push(w);
    }
    if(s.action!=='broken')s.shots=keep;
  }
  function step(axis=0,up=false){
    if(s.mode==='paused'||s.mode==='won')return;
    if(s.mode==='lost'){s.fade=Math.min(85,s.fade+1);return}
    if(s.mode==='ready')return;
    s.frames++;s.time=s.frames/60;s.phaseFrame++;
    if(s.freeze){s.freeze--;return}
    s.axis=axis;s.up=up;
    s.step++;s.remaining=Math.max(0,s.remaining-1);s.cue=0;
    if(s.tipTime)s.tipTime--;if(dino.hurt)dino.hurt--;
    s.shake=Math.max(0,s.shake-1/60);particles();
    if(!['execute','change'].includes(s.action))movement();
    bossTick();
    if(s.mode==='live')offense();
  }
  function info(){
    return {phase:s.phase,place:s.phaseName,mode:s.mode,action:s.action,elapsed:s.time,
      phaseTimes:s.phaseTimes.map(v=>v/60),stageClock:s.phaseFrame/60,attempts:s.attempts,deaths:s.deaths,
      bossHP:s.hp,bossMax:s.max,posture:s.poise,maxPosture:s.poiseMax,
      move:s.move,name:s.moveName,answer:s.answer,pattern:s.sequence,index:s.index,
      frames:s.step,duration:s.total,remaining:s.remaining,freeze:s.freeze,cue:s.cue||0,aim:s.aim,
      targets:s.targets,columns:s.columns,from:s.from,end:s.dest,side:s.dir,
      canExecute:s.action==='broken'&&near(),executions:s.executions,
      parries:s.parries,blocks:s.blocks,dodges:s.dodges,hurt:s.damageTaken,heals:s.heals,
      stamina:s.stamina,flasks:s.flasks,hp:s.life,maxHP:s.maxLife,tip:s.tipTime?s.tip:''};
  }
  place(true);
  return {s,hero,dino,press,up,release,step,info,near,toggle,reset};
}
