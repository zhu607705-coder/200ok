'use strict';
// Fifth stop. Positions use a 1100-unit track; altitude is positive upwards.
// The same coordinates drive rendering, contact, touch aiming and replay tests.
const valley=(()=>{
  const buffer=attackBuffer();
  let jumpBuffer=0;
  function clearBuffer(){buffer.clear();jumpBuffer=0}
  const storageKey='200ok.plugin.trex-heart.v1';
  let saved=null, state=null, soundOn=true, lastBeat=-1, owned=false,duel=null;
  try{owned=localStorage.getItem(storageKey)==='1';}catch{}
  const clampX=x=>clamp(x,24,1076);
  const clouds=[[402,80],[563,155],[730,224],[900,289]];
  const cacti=[[477,55],[657,71],[831,47]];
  const bridge=[[718,241],[535,214],[352,233],[155,251]];
  const isBattle=()=>!!duel||state.stage==='run'||state.stage==='rage';
  const isNight=()=>!!duel||['rage','farewell','reconnect'].includes(state.stage)||state.stage==='defeat'&&state.second||
    state.stage==='diagnose'&&Math.floor(state.age/5)%2===1;
  const gateOpen=()=>state.stage==='diagnose'&&isNight();
  const scale=()=>duel?nightArt.geometry().sy:Math.max(.36,Math.min(1.36,W/536,(H-layout.shell-50)/511));
  const ux=()=>duel?nightArt.geometry().sx:Math.min((W-20)/1100,scale()*1.22);
  const X=x=>W/2+(x-550)*ux();
  const ground=()=>duel?nightArt.geometry().ground:H-(touchMode()?68:layout.short?30:54);
  const Y=h=>ground()-h*scale();
  function touchMode(){return navigator.maxTouchPoints>0||W<650;}
  function notice(str,life=2){state.tip=str;state.tipUntil=state.t+life;}
  function stage(name){
    clearBuffer();
    state.stage=name;state.age=0;state.tip='';state.tipUntil=0;
    canvas.dispatchEvent(new CustomEvent('offline-stage',{detail:{stage:name}}));
  }
  function place(x,h=0,on='floor'){
    const q=state.hero;
    Object.assign(q,{x,h,on,vx:0,v:0,airJump:1,dive:false,cast:0,grace:0,recover:0,diveLeft:0});
  }
  function start(name='cable'){
    clearBuffer();
    duel=null;
    if(!state)saved=snapshot();
    releaseAll();
    boss=null;pointer=null;waves=[];sparks=[];charging=null;
    state={stage:'cable',age:0,t:0,hero:{face:1},life:7,inv:0,signal:0,locks:[false,false,false],
      bridge:0,key:false,second:false,stagger:0,score:0,hazards:[],cloudTimer:0,
      particles:[],markers:[],road:0,tip:'',tipUntil:0,plug:0,shake:0,wave:[],pat:0};
    place(94);
    player={x:X(94),y:ground(),vy:0,vx:0,face:1,on:'floor',cast:0,diving:false};
    if(name==='feishu'&&owned)enterFeishu();
    if(nightLinks.includes(name)){
      duel=createLongNight({
        sound,clear:()=>bladeFx.clear(),
        fx:(kind,x,h,face,angle)=>bladeFx.emit(kind,X(x),Y(h),face,angle),
        pose:pose=>{player.impactPose=pose}
      });
      state.hero=duel.hero;state.dino=duel.dino;state.life=duel.s.life;
      stage('longnight');sync();
    }
    bladeFx.clear();tabCursor.init();
    canvas.focus({preventScroll:true});
  }
  function leave(){
    if(!state)return;
    state=null;duel=null;lastBeat=-1;
    restore(saved);saved=null;
    // A navigation may have already selected a different station.
    if(['offline','feishu',...nightLinks].includes(location.hash.slice(1)))
      history.replaceState(null,'',location.pathname+location.search);
    canvas.style.cursor='';
    draw();
  }
  function sync(){
    const q=state.hero;
    Object.assign(player,{x:X(q.x),y:Y(q.h),face:q.face,vx:q.vx*ux(),vy:-q.v*scale(),
      on:q.on,diving:q.dive,cast:q.cast,lastAim:null,winding:state.charge||0,castDuration:q.heavy?.42:.32,
      slashStyle:q.heavy&&(isBattle()||state.stage==='feishu')?'castWave':q.upper||duel&&q.up?'slashUp':
        duel&&!q.on&&duel.s.action!=='execute'?'slashAir':q.backhand?'slash2':'slash1'});
  }
  function sound(f,b,d=.1,type='triangle',vol=.055,delay=0){
    if(!soundOn||audio?.state!=='running')return;
    const t=audio.currentTime+delay,o=audio.createOscillator(),v=audio.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
    v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(vol,t+.004);
    v.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+d+.02);
  }
  function music(){
    if(!soundOn||state.stage!=='rage'||document.hidden)return;
    const k=Math.floor(state.age*10);
    if(k===lastBeat)return;
    lastBeat=k;
    const base=[110,110,130.81,98,110,146.83,130.81,98][(k>>3)%8];
    const riff=[0,12,7,15,12,7,0,7,0,12,19,15,12,10,7,3];
    const note=base*2**(riff[k%16]/12);
    sound(note*2,note*2,.097,'square',.028);
    if(k%2===0)sound(base/2,base/2,.17,'triangle',.12);
    if(k%8===0||k%8===3)sound(150,38,.14,'sine',.16);
    if(k%8===4)sound(380,90,.1,'sawtooth',.062);
    if(k%4===0)for(const n of [base,base*1.5])sound(n,n,.25,'sawtooth',.027);
    sound(6900,3300,.025,'square',.009);
  }
  function chime(){
    [659,830,988,1318].forEach((f,i)=>sound(f,f,.31,'sine',.09,i*.078));
  }
  function scatter(x,h,color='teal',n=14){
    for(let i=0;i<n;i++){
      const a=i*2.4,m=65+Math.random()*145;
      state.particles.push({x,h,vx:Math.cos(a)*m,vy:Math.sin(a)*m+92,life:.28+Math.random()*.35,color,i});
    }
  }
  function lockAt(i){
    const t=state.t;
    return {x:[567,735,905][i]+Math.sin(t*1.55+i*2)*19,h:[205,277,352][i]+Math.cos(t*1.9+i)*9};
  }
  function cloudEnabled(i){
    if(state.stage==='meter')return i===3;
    if(state.stage==='diagnose')return i===0||i===3;
    return i<2||state.locks[i-2];
  }
  function floors(){
    const list=[{id:'floor',x:550,h:0,w:1120}];
    if(['wifi','dns','diagnose','meter'].includes(state.stage)){
      clouds.forEach(([x,h],i)=>{if(cloudEnabled(i))list.push({id:'cloud'+i,x,h,w:92});});
      if(state.signal>=2)list.push({id:'diagnostic',x:978,h:352,w:154});
      if(gateOpen())bridge.forEach(([x,h],i)=>list.push({id:'ip'+i,x,h,w:137}));
    }
    if(state.stage==='feishu')list.push({id:'message',x:834,h:124,w:282});
    return list.concat(trackEdges.lines());
  }
  function restoreSignal(n){
    state.signal=n;chime();scatter(state.hero.x,state.hero.h+40);
    if(n===1){stage('wifi');notice('云朵已通电，跳上去击打三个锁点。',2.6);}
    if(n===2){stage('dns');notice('DNS 已连通。踩下右侧的「运行诊断」。',2.4);}
    if(n===3){
      stage('story');place(250);
      state.dino={x:871,h:0,face:-1,act:'guard'};
    }
  }
  function jump(){
    const q=state.hero;
    if(q.dive||q.recover>0||q.on===null&&q.grace<=0&&q.airJump<=0){jumpBuffer=6;return}
    jumpBuffer=0;
    const second=q.on===null&&q.grace<=0;
    if(second)q.airJump--;
    q.on=null;q.grace=0;q.dive=false;q.v=620;
    bladeFx.emit(second?'jump2':'jump',X(q.x),Y(q.h),q.face);
  }
  function bounce(h){
    const q=state.hero;
    player.impactPose='slashDown';
    q.h=h;q.v=740*Math.sqrt(perks().pogo);q.dive=false;q.recover=0;q.diveLeft=0;q.airJump=1;q.grace=0;q.on=null;
    bladeFx.emit('bounce',X(q.x),Y(h),q.face,Math.PI/2);sound(810,1540,.18);
  }
  function perks(){
    const equipped=owned&&state.stage==='feishu';
    return {speed:equipped?1.15:1,pogo:equipped?1.15:1,immune:equipped};
  }
  function attack(strong=false,aim,up=false){
    const a=state,q=a.hero;
    if(q.cast>1e-6||q.dive||q.recover>1e-6)return;
    if(aim!==undefined&&Math.abs(aim-q.x)>4)q.face=aim>=q.x?1:-1;
    q.upper=up&&!strong;
    q.backhand=!q.upper&&!strong&&a.t-(q.lastCut??-1)<.65&&q.backhand===false;
    if(!strong)q.lastCut=a.t;
    q.cast=strong?.42:.32;q.heavy=strong;q.facing=q.face;q.swept=false;a.swingHit=false;
    if(strong && (isBattle()||a.stage==='feishu')){
      fireWave();
      return;
    }
  }
  function bladeActive(){
    const q=state.hero;
    return q.cast>=.15 && q.cast<=.25 && !(q.heavy&&(isBattle()||state.stage==='feishu'));
  }
  function strikeContact(){
    const a=state,q=a.hero,strong=q.heavy;
    if(!bladeActive()||a.swingHit)return;
    if(!q.swept){q.swept=true;bladeFx.emit('slash',X(q.x),Y(q.h+34),q.facing,q.upper?-1:0);}
    const reaches=(x,h,range=91)=>q.upper?Math.abs(x-q.x)<=45&&Math.abs(q.h+76-h)<53:
      (x-q.x)*q.facing>=-12 && Math.abs(x-q.x)<=range+(strong?22:0)&&Math.abs(q.h+36-h)<54;
    if(a.stage==='cable'){
      if((strong&&reaches(204,30))||reaches(293,38)){
        a.swingHit=true;
        bladeFx.emit('hit',X(strong?204:293),Y(34),q.facing);
        a.plug=1;a.connectedAt=a.t;a.heavy=strong;
        sound(180,730,.13);scatter(255,40,'gold');restoreSignal(1);
      }else if(q.cast<.17)notice(strong?'靠近水晶头，面朝插口重击。':'走到开关旁，朝它挥剑。');
    }else if(a.stage==='wifi'){
      let best=Infinity,index=-1;
      for(let i=0;i<3;i++){
        const {x,h}=lockAt(i),distance=Math.hypot(x-q.x,h-q.h-36);
        if(!a.locks[i]&&reaches(x,h,98)&&distance<best){best=distance;index=i;}
      }
      if(index>=0){
        a.swingHit=true;a.locks[index]=true;a.lockTimes??=[];a.lockTimes[index]=a.t;const pos=lockAt(index);
        bladeFx.emit('hit',X(pos.x),Y(pos.h),q.facing,q.upper?-Math.PI/2:0);
        scatter(pos.x,pos.h);sound(620+index*108,880+index*150,.24);
        if(a.locks.every(Boolean))restoreSignal(2);
      }else if(q.cast<.17)notice('靠近锁点，朝它挥剑。',1.2);
    }else if(a.stage==='farewell'&&a.pat>=1&&reaches(a.friend,158,95))reconnect();
  }
  function fireWave(){
    const q=state.hero;
    const w={x:X(q.x)+q.face*30*ux(),y:Y(q.h+36),vx:960*ux()*q.face,vy:0};
    bladeFx.begin(w);state.wave.push(w);
  }
  function act(name,strong=false,aim){
    if(duel){duel.press(name);duel.up(name);return}
    const a=state,q=a.hero;
    if(a.stage==='defeat'){if(a.age>.35)beginFight(a.second);return;}
    if(a.stage==='story'){if(a.age>.45)beginFight(false);return;}
    if(name==='dive'&&q.on!==null&&q.on!=='floor'){
      q.on=null;q.h-=2;q.v=-135;q.pass=.18;q.grace=0;return;
    }
    if(a.stage==='farewell'&&a.pat>.65&&a.pat<1&&name==='jump'){a.pendingJump=true;return;}
    if(a.stage==='reconnect'||(a.stage==='farewell'&&a.pat<1))return;
    if(name==='jump')jump();
    if(name==='dive'&&q.on===null&&!q.dive&&q.cast<=.13&&q.recover<=0&&q.h>=30){
      q.cast=0;buffer.clear();
      q.dive=true;q.diveLeft=.245;q.v=0;q.vx*=.36;
    }
    if(name==='attack'){
      const up=pressed.has('up')||networkControls.stick.raised;
      buffer.press(Math.max(q.cast,q.recover),()=>attack(strong,aim,up));
    }
  }
  // A deterministic in-game link, completely independent of the host network.
  function meter(){
    const a=state,m=a.test,limits=[0,1.15,3.05,4.70,5.85],results=[86,12.46,3.28,8];
    const i=limits.filter(t=>t<=a.age).length-1;
    if(i!==m.step){m.step=i;sound(420+i*92,610+i*85,.10);}
    m.progress=Math.min(1,a.age/5.85);
    for(let j=0;j<i;j++)m.values[j]=results[j];
    if(i<4){
      const k=(a.age-limits[i])/(limits[i+1]-limits[i]);
      const value=results[i]*((1-(1-k)**3)+.15*Math.sin(k*19)*(1-k));
      m.values[i]=i===0||i===3?Math.round(value):Number(value.toFixed(2));
      m.load=clamp(value/[120,16,5,12][i],0,1);
    }else m.load=1;
    if(a.age>=7.15){
      stage('diagnose');sound(220,680,.35);
      notice('丢包 8%，切换夜间路由。向左踏过 IP 桥。',4);
    }
  }
  function land(b){
    const a=state,q=a.hero;
    if(q.v< -160)bladeFx.emit(q.dive?'slam':'land',X(q.x),Y(b.h),q.face,.42);
    const vx=q.vx;
    const missed=q.dive;q.deckX=b.x;
    // Landing preserves the remaining active and recovery frames.
    const cast=q.cast;
    place(q.x,b.h,b.id);q.vx=vx;
    if(missed)q.recover=.10;else q.cast=cast;
    if(b.id==='diagnostic'&&a.stage==='dns'){
      stage('meter');q.vx=0;
      a.test={step:-1,values:[null,null,null,null],load:0,progress:0};
      meter();
    }
    if(a.stage!=='diagnose'||!isNight())return;
    if(b.id==='ip0')a.bridge=1;
    if(b.id==='ip1'&&a.bridge>=1){
      a.key=true;a.bridge=2;sound(740,1080,.23);scatter(b.x,b.h,'gold');notice('密码 200 已读取。继续向左。',1.2);
    }
    if(b.id==='ip2'&&a.key)a.bridge=3;
    if(b.id==='ip3'){
      if(a.key&&a.bridge===3)restoreSignal(3);
      else notice('先从右向左踏过 IP 桥，取得密码。');
    }
  }
  function move(){
    const a=state,q=a.hero,boost=perks();
    const dir=drag||Number(pressed.has('right'))-Number(pressed.has('left'));
    const weak=a.stage==='feishu'&&q.x>396&&q.x<700;
    const control=q.dive?.16:q.recover>0?.32:1;
    q.vx+=clamp(dir*350*boost.speed*(weak&&!boost.immune?.48:1)*control-q.vx,-76,76);
    if(dir&&q.cast<=0)q.face=dir;
    q.x=clampX(q.x+q.vx*dt);
    q.pass=Math.max(0,(q.pass||0)-dt);
    q.grace=Math.max(0,(q.grace||0)-dt);
    const platforms=floors();
    if(q.on!==null){
      const b=platforms.find(b=>b.id===q.on);
      if(b?.carry&&Number.isFinite(q.deckX)&&Math.abs(b.x-q.deckX)<60)q.x=clampX(q.x+b.x-q.deckX);
      if(b){q.deckX=b.x;q.h=b.h;}
      if(!b||Math.abs(q.x-b.x)>b.w*.5+8){q.on=null;q.grace=.08;}
      else if(dir&&Math.floor(a.t*60)%6===0)bladeFx.emit('foot',X(q.x),Y(q.h),q.face);
    }
    if(q.on===null){
      const prev=q.h;
      if(q.dive){
        const t=q.diveLeft;q.diveLeft-=dt;
        if(q.diveLeft>.19)return;
        if(t>.19){q.v=-870;bladeFx.emit('slash',X(q.x),Y(q.h+30),q.face,1);}
        if(q.diveLeft<=0){q.dive=false;q.recover=.10;}
      }
      q.v-=1850*dt;q.h+=q.v*dt;
      const ceiling=(ground()-Math.min(layout.shell-3,68*scale()))/scale();
      if(q.h>ceiling){q.h=ceiling;q.v=Math.min(0,q.v);}
      if(q.v<0){
        if(a.stage==='wifi'||a.stage==='dns'||a.stage==='diagnose'||a.stage==='feishu'){
          for(const [x,h] of a.stage==='feishu'?[[623,48]]:cacti){
            if(Math.abs(q.x-x)<35&&prev>=h&&q.h<=h){
              if(q.dive){bounce(h);return;}
              q.x=clampX(x+Math.sign(q.x-x||1)*40);q.v=270;sound(190,90,.13);return;
            }
          }
        }
        const at=platforms.filter(b=>(b.id==='floor'||(!q.dive&&!q.pass)||(!b.bar&&!q.pass))&&prev>=b.h&&q.h<=b.h&&Math.abs(q.x-b.x)<=b.w/2+8)
          .sort((l,r)=>r.h-l.h)[0];
        if(at)land(at);
      }
    }
    if(a.stage==='diagnose'&&q.on==='floor'){
      a.bridge=0;a.key=false;
      place(976,352,'diagnostic');
      notice('DNS 气流把你送回起点。等天黑再出发。',1.6);
    }
    if(a.stage==='dns'&&q.on==='floor'&&q.x>950){q.v=1110;q.on=null;scatter(q.x,10);}
  }
  // The guardian never loses HP. Filling the stagger bar ends the fight.
  function beginFight(second){
    const a=state;
    a.second=second;
    stage(second?'rage':'run');
    a.stagger=second?24:0;a.score=second?700:0;
    a.life=7;a.inv=1;a.hazards=[];a.swarm=0;a.nextObstacle=.9;
    a.dino={x:906,h:0,face:1,act:'pace',elapsed:0,cycle:0};
    a.wave=[];place(210);bladeFx.clear();lastBeat=-1;
  }
  function injure(){
    const a=state;
    if(a.inv>0||!isBattle())return;
    a.inv=1.46;a.shake=.15;a.life--;
    bladeFx.emit('hurt',X(a.hero.x),Y(a.hero.h+30),-a.hero.face);
    scatter(a.hero.x,a.hero.h+30,'red',20);
    sound(290,65,.2,'sawtooth');
    if(!a.life){stage('defeat');a.hazards=[];a.wave=[];bladeFx.clear();}
  }
  function stagger(n){
    const a=state,d=a.dino;
    if(!isBattle()||d.hurt>0)return;
    d.hurt=.24;a.stagger=Math.min(48,a.stagger+n);
    if(n===2)bladeFx.emit('hit',X(d.x),Y(d.h+41),a.hero.face,a.hero.upper?-Math.PI/2:0);
    if(n>=2)a.impactPause=n===4?4:3;
    a.shake=.07;
    scatter(d.x,d.h+40,'gold',20);sound(650,1020,.11);
    if(a.stagger>=48){
      finishGuard();
    }else if(!a.second&&a.stagger>=24){
      a.stagger=24;a.score=700;a.second=true;
      stage('rage');a.hazards=[];a.nextObstacle=1.5;
      a.inv=1.1;a.shake=.18;d.act='pace';d.elapsed=0;d.cycle=0;d.h=0;
      notice('HI 00700   /   守门人暴走',1.55);
      sound(110,880,.34,'square',.042);
    }
  }
  function spawn(kind,x,h,vx,extra={}){
    const sizes={bird:[60,38],spine:[33,64],sand:[63,43],error:[125,38]};
    const [w,height]=sizes[kind];
    state.seq=(state.seq||0)+1;state.hazards.push({id:state.seq,kind,x,h,vx,w,height,age:0,...extra});
  }
  function hazards(){
    const a=state,q=a.hero;
    if(a.age>=a.nextObstacle){
      const k=a.swarm++;
      if(!a.second&&k%2===1){
        const tier=[135,225,50][Math.floor(k/2)%3];
        spawn('bird',1160,tier,-262,{base:tier});
      }else{
        const h=k%4===0?48:79;
        spawn('spine',1140,0,-226,{height:h});
        if(k%4===2)spawn('spine',1194,0,-226,{height:45});
      }
      a.nextObstacle=a.age+(a.second?3.8:2.16);
    }
    for(const t of a.hazards){
      t.age+=dt;t.x+=t.vx*dt;
      if(t.kind==='sand'&&Math.floor(t.age*60)%3===0)scatter(t.x,6,'gold',2);
      if(t.kind==='bird'){
        t.h=t.base+Math.sin(t.age*7)*9;
        if(t.dive)t.h-=Math.sin(clamp((t.age-.52)/2.2,0,1)*Math.PI)*(t.base-23);
      }
      const top=t.h+t.height;
      if(Math.abs(t.x-q.x)>t.w/2+12||q.h>top+4||q.h+58<t.h||t.dead)continue;
      if(q.on==='packet'+t.id)continue;
      if(q.dive&&q.v<0&&Math.abs(q.x-t.x)<t.w*.42+5&&q.h>=top-20){
        bounce(top+5);scatter(t.x,top,'teal');t.dead=true;
      }else if(bladeActive()&&!a.swingHit&&(t.x-q.x)*q.facing>0&&t.kind==='bird'){
        a.swingHit=true;
        t.dead=true;scatter(t.x,t.h,'gold');
      }else injure();
    }
    a.hazards=a.hazards.filter(t=>!t.dead&&t.x>-155&&t.x<1380&&t.age<7);
  }
  function actDino(act){
    const d=state.dino;
    d.elapsed=0;d.act=act;d.from=d.x;d.goal=clamp(state.hero.x,85,1015);
    d.face=d.x>state.hero.x?-1:1;
  }
  function combat(){
    const a=state,d=a.dino,q=a.hero;
    a.road+=(a.second?334:234)*dt;
    if(!a.second)a.score=Math.min(699,Math.floor(a.age*23+a.stagger*15));
    d.elapsed+=dt;d.hurt=Math.max(0,(d.hurt||0)-dt);
    const t=d.elapsed;
    const next=()=>{d.cycle++;actDino('pace');};
    switch(d.act){
      case 'pace':
        d.face=1;d.x+=(870+34*Math.sin(a.age*3)-d.x)*.045;
        if(t>1.36){
          const action=a.second?['stompTell','swarm','breath','chargeTell'][d.cycle%4]:'chargeTell';
          actDino(action);
          if(action==='swarm'){
            for(let i=0;i<4;i++)spawn('bird',1110+80*i,105+53*i,-322,{base:105+53*i,dive:true});
          }
          if(action==='breath')d.spit=0;
          if(action==='chargeTell'){d.goal=clamp(q.x+d.face*96,61,1039);}
          sound(108,245,.31,'square',.03);
        }
        break;
      case 'chargeTell':
        if(t>.76){d.act='rush';d.elapsed=0;scatter(d.x,6,'gray',26);sound(422,90,.32);}
        break;
      case 'rush':{
        const k=Math.min(1,t/.72);
        d.x=d.from+(d.goal-d.from)*k;
        if(Math.floor(t*60)%3===0)scatter(d.x,4,'gray',2);
        if(k>=1)actDino('rest');
        break;
      }
      case 'rest':
        if(t>1.32){actDino('return');d.face=1;}
        break;
      case 'return':{
        const k=Math.min(1,t/.92);
        d.x=d.from+(895-d.from)*k;
        d.h=4*k*(1-k)*196;
        if(k===1){d.h=0;next();}
        break;
      }
      case 'stompTell':
        if(t>.62){d.act='stomp';d.elapsed=0;scatter(d.x,5,'gray');}
        break;
      case 'stomp':{
        const k=Math.min(1,t/.93);
        d.x=d.from+(d.goal-d.from)*k;d.h=4*k*(1-k)*242;
        if(k===1){
          d.h=0;a.shake=.26;scatter(d.x,0,'gold',36);sound(155,41,.32,'sawtooth',.1);
          for(const dir of [-1,1])spawn('sand',d.x,0,dir*304);
          actDino('rest');
        }
        break;
      }
      case 'swarm':
        if(t>3.2)next();
        break;
      case 'breath':
        if(d.spit<4 && t>.65+d.spit*.62){
          spawn('error',d.x+d.face*83,[14,73,24,48][d.spit],d.face*265);
          scatter(d.x+d.face*46,55,'gold',9);
          d.spit++;sound(540,130,.14,'square',.026);
        }
        if(t>3.78)next();
        break;
    }
    const dx=Math.abs(d.x-q.x),top=d.h+88;
    if(q.dive&&q.v<0&&dx<37&&q.h<=top+6&&q.h>=top-20){
      bounce(top+3);stagger(4);
    }else if(bladeActive()&&!a.swingHit&&(q.upper?dx<57&&q.h<top&&q.h+112>d.h:
        (d.x-q.x)*q.facing>=-9&&dx<113&&q.h<top+6&&q.h+53>d.h)){
      a.swingHit=true;stagger(2);
    }
    if(!isBattle())return;
    if(['rush','stomp','return'].includes(d.act)&&dx<52&&q.h<top-8&&q.h+52>d.h)injure();
    if(isBattle())hazards();
  }
  function wavesStep(){
    const a=state;
    a.wave=a.wave.filter(w=>{
      w.x+=w.vx*dt;
      if(isBattle()&&Math.abs(w.x-X(a.dino.x))<63*ux()&&Math.abs(w.y-Y(a.dino.h+46))<56*scale()){
        bladeFx.end(w);stagger(1);return false;
      }
      if(w.x<0||w.x>W){bladeFx.end(w,'fade');return false;}
      bladeFx.sample(w);return true;
    });
  }
  function finishGuard(){
    const a=state,d=a.dino;
    stage('farewell');
    a.hazards=[];a.wave=[];a.pat=0;a.shake=.14;
    // Stop where the last hit landed. Leave enough space on the hero's side.
    const side=d.x>=550?-1:1;
    a.side=side;
    a.stop=clamp(d.x+side*82,180,920);
    a.friend=a.stop+side*78;
    d.from=d.x;d.altitude=d.h;d.hurt=0;d.face=side;d.act='brake';
    a.hero.dive=false;a.hero.cast=0;a.hero.vx=0;
    bladeFx.clear();
    sound(370,96,.48,'triangle',.13);
    sound(330,330,.22,'square',.033,.19);sound(247,247,.28,'square',.028,.44);
    sound(196,196,.56,'triangle',.078,.73);
  }
  function farewell(){
    const a=state,d=a.dino,q=a.hero;
    const t=clamp((a.age-.12)/.66,0,1);
    d.x=d.from+(a.stop-d.from)*(1-(1-t)**3);
    d.h=d.altitude*(1-t*t);
    if(a.age<1.35){
      if(t>.55&&t<1&&Math.floor(a.age*60)%3===0)scatter(d.x-a.side*21,2,'gray',4);
      if(t>=1&&d.act!=='sit'){
        d.act='sit';a.shake=.11;sound(118,56,.16);
        scatter(d.x,3,'gray',15);
      }
      q.h=Math.max(0,q.h-6);q.on=q.h===0?'floor':null;
      return;
    }
    if(a.pat<1){
      const dx=a.friend-q.x;
      q.face=dx<0?-1:1;
      place(q.x+clamp(dx,-8,8));q.vx=Math.sign(dx)*330;
      if(Math.abs(dx)<6){
        q.vx=0;q.face=-a.side;
        if(!a.pat){sound(632,984,.24);sound(970,1270,.14,'sine',.045,.19);}
        a.pat+=dt;
      }
    }else{
      if(a.pendingJump){a.pendingJump=false;jump();}
      move();
      if(q.h>=89&&Math.abs(q.x-a.friend)<62)reconnect();
    }
  }
  function reconnect(){
    if(state.stage!=='farewell'||state.pat<1)return;
    stage('reconnect');state.signal=3;state.life=7;owned=true;
    try{localStorage.setItem(storageKey,'1')}catch{}
    chime();scatter(state.friend,157,'teal',38);
    canvas.dispatchEvent(new CustomEvent('plugin-unlocked',{detail:{id:'trex-heart',speed:1.15,pogo:1.15}}));
  }
  function enterFeishu(){
    stage('feishu');place(128);state.life=7;state.signal=3;state.wave=[];
    bladeFx.clear();chime();
    canvas.dispatchEvent(new CustomEvent('station-enter',{detail:{station:6,name:'飞书'}}));
  }
  function step(){
    const a=state,q=a.hero;
    if(duel){
      const {s}=duel;
      if(s.mode==='paused')return;
      const frozen=s.freeze>0;
      if(!frozen&&s.mode!=='lost'){gameTime+=dt;a.t+=dt;bladeFx.step()}
      duel.step(drag,networkControls.stick.raised);
      a.life=s.life;a.inv=q.inv/60;a.shake=s.shake;a.age=s.time;
      if(s.mode==='won'){
        a.nightResult=duel.info();
        a.second=true;a.stagger=48;a.score=700;
        duel=null;finishGuard();
      }
      sync();if(!frozen&&s.mode!=='lost')tabCursor.step();
      return;
    }
    if(a.impactPause>0){a.impactPause--;return}
    a.t+=dt;a.age+=dt;gameTime+=dt;
    a.shake=Math.max(0,a.shake-dt);a.inv=Math.max(0,a.inv-dt);
    q.cast=Math.max(0,q.cast-dt);q.recover=Math.max(0,q.recover-dt);player.cast=q.cast;
    buffer.tick(dt,()=>!q.dive&&Math.max(q.cast,q.recover)<=1e-6);
    if(jumpBuffer>0){
      if(q.on!==null&&q.recover<=0)jump();
      else jumpBuffer--;
    }
    networkControls.charge();bladeFx.step();music();
    if(a.stage==='meter'){meter();move();}
    else if(a.stage==='reconnect'){
      if(a.age>3.2)enterFeishu();
    }else if(a.stage==='farewell')farewell();
    else if(a.stage==='story'){
      if(a.age>9)beginFight(false);
    }else if(a.stage!=='defeat'){
      move();strikeContact();
      if(isBattle())combat();
    }
    wavesStep();
    for(const e of a.particles){
      e.x+=e.vx*dt;e.h+=e.vy*dt;e.vy-=550*dt;e.life-=dt;
    }
    a.particles=a.particles.filter(e=>e.life>0);
    sync();tabCursor.step();
  }
  function info(){
    return {page:state.stage==='feishu'?'feishu':'offline',mode:state.stage,clock:state.age,pose:tabCursor.pose(),effects:bladeFx.state(),
      coords:'x 0..1100 left to right, h is altitude above floor, y up',
      player:state.hero,test:state.test,charging:state.charge??0,shots:state.wave.length,activeBlade:bladeActive(),signal:state.signal,locks:state.locks,night:isNight(),key:state.key,
      points:[0,1,2].map(lockAt),bridge:state.bridge,platforms:floors(),dino:state.dino,hazards:state.hazards,
      stagger:state.stagger,hp:state.life,score:state.score,pat:state.pat,
      duel:duel?.info(),nightResult:state.nightResult,
      nightControls:duel?nightArt.controls():undefined,
      music:soundOn&&state.stage==='rage',reward:owned,perks:perks(),hint:state.tip};
  }
  return {get active(){return Boolean(state)},get data(){return state},get owned(){return owned},get duel(){return duel},
    get sound(){return soundOn},toggleSound(){soundOn=!soundOn;},start,step,leave,act,info,
    sync,clearBuffer,perks,floors,X,Y,ground,scale,ux,clouds,cacti,bridge,cloudEnabled,lockAt,isNight,isBattle,touchMode};
})();
