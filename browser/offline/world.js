'use strict';
// Fifth stop. Positions use a 1100-unit track; altitude is positive upwards.
// The same coordinates drive rendering, contact, touch aiming and replay tests.
const valley=(()=>{
  const buffer=attackBuffer();
  let jumpBuffer=0;
  function clearBuffer(){buffer.clear();jumpBuffer=0}
  const storageKey='200ok.plugin.trex-heart.v1';
  let saved=null, state=null, soundOn=true, lastBeat=-1, owned=false;
  try{owned=localStorage.getItem(storageKey)==='1';}catch{}
  const clampX=x=>clamp(x,24,1076);
  const clouds=[[402,80],[563,155],[730,224],[900,289]];
  const cacti=[[477,55],[657,71],[831,47]];
  const bridge=[[718,241],[535,214],[352,233],[155,251]];
  const isBattle=()=>state.stage==='run'||state.stage==='rage';
  const isNight=()=>['rage','farewell','reconnect'].includes(state.stage)||state.stage==='defeat'&&state.second||
    state.stage==='diagnose'&&Math.floor(state.age/5)%2===1;
  const gateOpen=()=>state.stage==='diagnose'&&isNight();
  const scale=()=>Math.max(.36,Math.min(1.36,W/536,(H-layout.shell-50)/511));
  const ux=()=>Math.min((W-20)/1100,scale()*1.22);
  const X=x=>W/2+(x-550)*ux();
  const ground=()=>H-phoneGlass.bottom()-(touchMode()?68:layout.short?30:54);
  const Y=h=>ground()-h*scale();
  function touchMode(){return navigator.maxTouchPoints>0||W<650;}
  function notice(str,life=2){state.tip=str;state.tipUntil=state.t+life;}
  function stage(name){
    clearBuffer();
    iaido.cancel(state.hero);state.stage=name;state.age=0;state.tip='';state.tipUntil=0;
    canvas.dispatchEvent(new CustomEvent('offline-stage',{detail:{stage:name}}));
  }
  function place(x,h=0,on='floor'){
    const q=state.hero;
    Object.assign(q,{x,h,on,vx:0,v:0,airJump:1,airHangs:2,dive:false,airSlash:false,crouch:false,cast:0,grace:0,recover:0,diveLeft:0});
  }
  const preview=document.body.dataset.story==='inbox';
  function start(name='intro'){
    messenger.close();
    clearBuffer();
    if(!state)saved=snapshot();
    releaseAll();
    boss=null;pointer=null;waves=[];sparks=[];charging=null;
    state={stage:'intro',age:0,t:0,hero:{face:1},life:7,inv:0,signal:0,locks:[false,false,false],
      bridge:0,key:false,second:false,stagger:0,score:0,hazards:[],cloudTimer:0,
      particles:[],rings:[],impacts:[],slashes:[],popups:[],markers:[],road:0,tip:'',tipUntil:0,plug:0,shake:0,wave:[],pat:0,
      revealAt:-9,lagFreeze:0,lagWarn:0,lagSnap:null,lagTrail:null,nextLag:9,hitstop:0};
    place(180);
    player={x:X(180),y:ground(),vy:0,vx:0,face:1,on:'floor',cast:0,diving:false};
    if(name==='feishu'&&(owned||preview))enterFeishu();
    else if(name==='offline-boss'||name==='boss'){state.signal=3;beginFight(false);}
    else if(name==='offline-rage'||name==='rage'){state.signal=3;beginFight(true);}
    bladeFx.clear();tabCursor.init();
    canvas.focus({preventScroll:true});
  }
  function leave(){
    if(!state)return;
    messenger.close();
    state=null;lastBeat=-1;
    restore(saved);saved=null;
    // A navigation may have already selected a different station.
    if(['#offline','#feishu'].includes(location.hash))
      history.replaceState(null,'',location.pathname+location.search);
    canvas.style.cursor='';
    draw();
  }
  function sync(){
    const q=state.hero;
    Object.assign(player,{iai:q.iai,x:X(q.x),y:Y(q.h),face:q.face,vx:q.vx*ux(),vy:-q.v*scale(),
      on:q.on,diving:q.dive,cast:q.cast,lastAim:null,winding:state.charge||0,castDuration:q.heavy?.42:.32,
      slashStyle:q.heavy&&(isBattle()||state.stage==='feishu')?'castWave':q.upper?'slashUp':q.backhand?'slash2':'slash1'});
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
    const freq=[.78,.66,.58][i], phase=[0,2.1,4.2][i], amp=[430,440,425][i];
    const baseH=[155,225,265][i], hAmp=[65,75,80][i], hFreq=[1.56,1.32,1.24][i], hPhase=[.4,1.8,.9][i];
    const x=550+Math.sin(t*freq+phase)*amp;
    const vx=Math.cos(t*freq+phase)*amp*freq;
    const h=baseH+(i===2?Math.cos(t*hFreq+hPhase):Math.sin(t*hFreq+hPhase))*hAmp;
    return {x,h,vx};
  }
  function flyCrossAt(){
    const t=state.t;
    const x=550+Math.sin(t*1.35)*290;
    const h=172+Math.sin(t*2.7)*56;
    const vx=Math.cos(t*1.35)*290*1.35;
    return {x,h,vx};
  }
  function shatterCross(pt){
    const a=state;
    a.swingHit=true;a.shake=.16;a.revealAt=a.t;
    scatter(pt.x,pt.h,'red',24);scatter(pt.x,pt.h,'teal',16);scatter(pt.x,pt.h,'gold',10);
    sound(760,1480,.14,'square',.06);chime();
    stage('cable');
    notice('断网叉号已击碎！路由器已出现，靠近开关挥剑或重击水晶头。',2.8);
  }
  function cloudEnabled(i){
    if(state.stage==='meter')return i===3;
    if(state.stage==='diagnose')return i===0||i===3;
    return true;
  }
  function floors(){
    const list=[{id:'floor',x:550,h:0,w:1120}];
    if(['wifi','dns','diagnose','meter'].includes(state.stage)){
      clouds.forEach(([x,h],i)=>{if(cloudEnabled(i))list.push({id:'cloud'+i,x,h,w:92});});
      if(state.signal>=2)list.push({id:'diagnostic',x:978,h:352,w:154});
      if(gateOpen())bridge.forEach(([x,h],i)=>list.push({id:'ip'+i,x,h,w:137}));
    }
    return list.concat(trackEdges.lines());
  }
  function restoreSignal(n){
    state.signal=n;chime();scatter(state.hero.x,state.hero.h+40);
    if(n===1){stage('wifi');notice('云朵已通电，跳上去击落三只像素飞鸟！',2.6);}
    if(n===2){stage('dns');notice('DNS 已连通。踩下右侧的「运行诊断」。',2.4);}
    if(n===3){
      stage('story');place(250);
      state.dino={x:871,h:0,face:-1,act:'guard'};
    }
  }
  function jump(){
    const q=state.hero;
    const grounded=q.on!==null||q.grace>0;
    if(grounded){
      jumpBuffer=0;
      q.on=null;q.grace=0;q.dive=false;q.recover=0;q.diveLeft=0;q.crouch=false;q.v=645;
      bladeFx.emit('jump',X(q.x),Y(q.h),q.face);
      sound(340,580,.08,'triangle',.055);
      return;
    }
    if(q.airJump>0&&(!q.dive||q.diveLeft<.16)){
      jumpBuffer=0;q.airJump--;
      q.on=null;q.grace=0;q.dive=false;q.recover=0;q.diveLeft=0;q.v=625;
      state.rings.push({x:q.x,h:q.h+4,age:0,max:.26,color:'teal',r0:8,r1:36});
      scatter(q.x,q.h,'teal',8);
      bladeFx.emit('jump2',X(q.x),Y(q.h),q.face);
      sound(500,860,.095,'triangle',.06);
      return;
    }
    jumpBuffer=6;
  }
  function bounce(h,vel=740){
    const q=state.hero;
    player.impactPose='slashDown';
    q.h=Math.max(q.h,h);q.v=vel*Math.sqrt(perks().pogo);q.dive=false;q.airSlash=false;q.recover=0;q.diveLeft=0;q.airJump=1;q.airHangs=2;q.grace=0;q.on=null;
    state.rings.push({x:q.x,h:h,age:0,max:.26,color:'teal',r0:10,r1:46});
    bladeFx.emit('bounce',X(q.x),Y(h),q.face,Math.PI/2);
    sound(920,1680,.13,'triangle',.075);
  }
  function spawnSlash(dir,style,heavy=false){
    const q=state.hero;
    state.slashes.push({x:q.x,h:q.h+34,dir,style,heavy,age:0,max:style==='airDown'?.22:heavy?.22:.16});
  }
  function spawnPopup(x,h,text,color='teal'){
    state.popups.push({x,h,text,color,age:0,max:.65});
  }
  function spawnImpact(x,h,color='teal',heavy=false){
    state.impacts.push({x,h,age:0,max:heavy?.20:.13,ang:(Math.random()-.5)*.9,len:heavy?56:38,color});
  }
  function perks(){
    const equipped=(owned||preview)&&state.stage==='feishu';
    return {speed:equipped?1.15:1,pogo:equipped?1.15:1,immune:equipped};
  }
  function attack(strong=false,aim,up=false){
    const a=state,q=a.hero;
    if(q.cast>1e-6||q.dive||q.recover>1e-6)return;
    // Ranged sword wave auto-aims at Dinosaur!
    if(strong && (isBattle()||a.stage==='feishu')){
      q.upper=false;q.airSlash=false;q.cast=.36;q.heavy=true;q.facing=q.face;q.swept=false;a.swingHit=false;
      fireWave();
      return;
    }
    // Mid-air Normal Attack (Direct Left-Click or J while jumping!):
    // Sweeps top-to-bottom downward arc + gives upward recoil hover hang-time!
    if(q.on===null&&q.h>12){
      q.upper=false;q.airSlash=true;
      q.comboStep=(a.t-(q.lastCut??-9)<.75)?((q.comboStep||0)%3)+1:1;
      q.backhand=q.comboStep===2;
      q.lastCut=a.t;
      q.cast=.28;q.heavy=false;q.facing=q.face;q.swept=false;a.swingHit=false;
      if((q.airHangs??2)>0){
        q.airHangs=(q.airHangs??2)-1;
        q.v=Math.max(q.v*.35,235);
        a.rings.push({x:q.x,h:q.h+2,age:0,max:.22,color:'teal',r0:6,r1:28});
      }
      spawnSlash(q.face,'airDown',q.comboStep===3);
      sound(740,220,.085,'triangle',.06);
      return;
    }
    q.airSlash=false;q.upper=false;
    q.comboStep=(a.t-(q.lastCut??-9)<.75)?((q.comboStep||0)%3)+1:1;
    q.backhand=q.comboStep===2;
    q.lastCut=a.t;
    q.cast=q.comboStep===3?.34:.26;
    q.heavy=false;q.facing=q.face;q.swept=false;a.swingHit=false;
    spawnSlash(q.face,q.comboStep===2?'slash2':'slash1',q.comboStep===3);
    sound(q.comboStep===3?500:660,q.comboStep===3?160:260,.08,'triangle',.055);
  }
  function bladeActive(){
    const q=state.hero;
    return q.cast>=.07 && q.cast<=.26 && !(q.heavy&&(isBattle()||state.stage==='feishu'));
  }
  function strikeContact(){
    const a=state,q=a.hero,strong=q.heavy;
    if(!bladeActive()||a.swingHit)return;
    if(!q.swept){q.swept=true;bladeFx.emit('slash',X(q.x),Y(q.h+34),q.facing,0);}
    const airDown=!!q.airSlash;
    const reaches=(x,h,range=94)=>airDown
      ? ((x-q.x)*q.facing>=-32 && Math.abs(x-q.x)<=range+14 && h<=q.h+58 && h>=q.h-88)
      : ((x-q.x)*q.facing>=-14 && Math.abs(x-q.x)<=range+(strong?22:0) && Math.abs(q.h+36-h)<58);

    if(a.stage==='feishu'){
      const power=iaido.bonus(q),s=scale();
      a.swingHit=messenger.strike(X(q.x),Y(q.h+36),q.upper?0:q.facing*(86+62*power)*s,
        q.upper?-82*s:0,power,q.backhand);
      return;
    }
    if(airDown&&['wifi','dns','diagnose','feishu'].includes(a.stage)){
      for(const [cx,ch] of a.stage==='feishu'?[[623,48]]:cacti){
        if((cx-q.x)*q.facing>=-28&&Math.abs(q.x-cx)<=68&&q.h>=ch-12&&q.h<=ch+88){
          a.swingHit=true;bounce(Math.max(q.h,ch+10),620);
          spawnImpact(cx,ch,'teal',false);scatter(cx,ch,'teal',12);
          return;
        }
      }
    }
    if(a.stage==='intro'){
      const pt=flyCrossAt();
      if(reaches(pt.x,pt.h,112)){
        if(airDown)bounce(Math.max(q.h,pt.h+6),580);
        shatterCross(pt);
      }else if(q.cast<.16)notice('跳起靠近空中飞行的像素 × 挥剑击碎它！',1.6);
    }else if(a.stage==='cable'){
      if((strong&&reaches(204,30))||reaches(293,38)){
        a.swingHit=true;
        bladeFx.emit('hit',X(strong?204:293),Y(34),q.facing);
        a.plug=1;a.connectedAt=a.t;a.heavy=strong;
        sound(180,730,.13);scatter(255,40,'gold');restoreSignal(1);
      }else if(q.cast<.16)notice(strong?'靠近水晶头，面朝插口重击。':'走到开关旁，朝它挥剑。');
    }else if(a.stage==='wifi'){
      let best=Infinity,index=-1;
      for(let i=0;i<3;i++){
        const {x,h}=lockAt(i),distance=Math.hypot(x-q.x,h-q.h-(airDown?0:36));
        if(!a.locks[i]&&reaches(x,h,104)&&distance<best){best=distance;index=i;}
      }
      if(index>=0){
        a.swingHit=true;a.locks[index]=true;a.lockTimes??=[];a.lockTimes[index]=a.t;a.fillTimes??=[];a.fillTimes.push(a.t);const pos=lockAt(index);
        if(airDown)bounce(Math.max(q.h,pos.h+6),580);
        spawnImpact(pos.x,pos.h,'teal',false);
        bladeFx.emit('hit',X(pos.x),Y(pos.h),q.facing,0);
        scatter(pos.x,pos.h);sound(620+index*108,880+index*150,.24);
        if(a.locks.every(Boolean))restoreSignal(2);
      }else if(q.cast<.16)notice('靠近像素飞鸟，朝它挥剑！',1.2);
    }else if(a.stage==='farewell'&&a.pat>=1&&reaches(a.friend,158,95))reconnect();
  }
  function fireWave(){
    const a=state,q=a.hero;
    const ox=X(q.x)+q.face*26*ux(), oy=Y(q.h+36);
    let dx=q.face, dy=0;
    if(isBattle()&&a.dino){
      const tx=X(a.dino.x), ty=Y(a.dino.h+46);
      const len=Math.hypot(tx-ox,ty-oy)||1;
      dx=(tx-ox)/len; dy=(ty-oy)/len;
    }
    const spd=980*ux();
    const w={x:ox,y:oy,vx:dx*spd,vy:dy*spd,ang:Math.atan2(dy,dx)};
    bladeFx.begin(w);a.wave.push(w);
    sound(420,920,.10,'triangle',.06);
  }
  function act(name,strong=false,aim){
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
    q.crouch=q.on==='floor'&&pressed.has('down')&&!q.dive;
    const weak=a.stage==='feishu'&&q.x>396&&q.x<700;
    const control=q.dive?.16:q.recover>0?.32:q.crouch?.42:1;
    q.vx+=clamp(dir*350*boost.speed*(weak&&!boost.immune?.48:1)*control-q.vx,-76,76);
    if(dir&&q.cast<=0)q.face=dir;
    q.prevX=q.x;q.prevH=q.h;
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
        if(a.stage==='intro'&&q.dive){
          const pt=flyCrossAt();
          if(Math.abs(q.x-pt.x)<46&&Math.abs(q.h-pt.h)<46){
            bounce(pt.h+8);shatterCross(pt);return;
          }
        }
        if(a.stage==='wifi'&&q.dive){
          for(let i=0;i<3;i++){
            if(a.locks[i])continue;
            const pt=lockAt(i);
            if(Math.abs(q.x-pt.x)<44&&Math.abs(q.h-pt.h)<44){
              bounce(pt.h+8);
              a.locks[i]=true;a.lockTimes??=[];a.lockTimes[i]=a.t;a.fillTimes??=[];a.fillTimes.push(a.t);
              scatter(pt.x,pt.h);sound(620+i*108,880+i*150,.24);
              if(a.locks.every(Boolean))restoreSignal(2);
              return;
            }
          }
        }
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
    a.lagFreeze=0;a.lagWarn=0;a.lagSnap=null;a.lagTrail=null;a.nextLag=second?7.5:10.5;
    a.dino={x:906,h:0,face:-1,act:'pace',elapsed:0,cycle:0,kbVx:0,knockback:0,flash:0,jitter:0,hitCd:0,windupHits:0,interrupted:0,armor:0,comboTaken:0,comboReset:0};
    a.wave=[];a.rings=[];a.impacts=[];a.slashes=[];a.popups=[];a.hitstop=0;place(210);bladeFx.clear();lastBeat=-1;
  }
  function snapLagState(){
    const a=state,q=a.hero,d=a.dino;
    return {
      hero:{x:q.x,h:q.h,face:q.face},
      dino:{x:d.x,h:d.h,face:d.face,act:d.act},
      hazards:a.hazards.map(t=>({...t})),
      midSnapped:false
    };
  }
  function injure(pushDir=0){
    const a=state,q=a.hero;
    if(a.inv>0||a.lagFreeze>0||!isBattle())return;
    iaido.cancel(q);a.inv=1.46;a.shake=.15;a.life--;tabCursor.flinch();
    if(pushDir){q.vx=pushDir*330;q.v=Math.max(q.v,260);q.on=null;}
    bladeFx.emit('hurt',X(q.x),Y(q.h+30),-q.face);
    scatter(q.x,q.h+30,'red',20);
    sound(290,65,.2,'sawtooth');
    if(!a.life){stage('defeat');a.hazards=[];a.wave=[];bladeFx.clear();}
  }
  function stagger(n,src='melee'){
    const a=state,d=a.dino,q=a.hero;
    if(!isBattle()||d.hitCd>0)return;
    const pushDir=Math.sign(d.x-q.x)||q.face||1;
    const isFinisher=src==='melee'&&q.comboStep===3;
    const heavyHit=n>=4||src==='pogo'||isFinisher;
    const armored=d.armor>0;
    d.hitCd=.05;
    d.flash=.24;
    d.jitter=heavyHit?.18:.12;
    a.stagger=Math.min(48,a.stagger+n);
    a.shake=heavyHit?.16:src==='melee'?.10:.05;
    if(src!=='wave')a.hitstop=heavyHit?4:3;

    const hitX=src==='pogo'?d.x:d.x-pushDir*22, hitH=src==='pogo'?d.h+82:d.h+48;
    spawnImpact(hitX,hitH,'teal',heavyHit);
    a.rings.push({x:hitX,h:hitH,age:0,max:.24,color:'teal',r0:12,r1:heavyHit?66:46});
    scatter(hitX,hitH,'teal',heavyHit?26:16);
    spawnPopup(hitX,hitH+26,src==='pogo'?'POGO -'+n:isFinisher?'重斩 -'+n:'-'+n,'teal');
    if(n>=2)bladeFx.emit('hit',X(hitX),Y(hitH),q.face,0);
    sound(heavyHit?130:165,heavyHit?42:58,.11,'sine',.14);
    sound(heavyHit?480:380,heavyHit?110:130,.08,'sawtooth',.065);
    sound(heavyHit?920:700,heavyHit?1480:1080,.095,'triangle',.06);

    if(src==='melee')q.vx=-pushDir*(isFinisher?250:175);
    if(src!=='wave'){d.comboTaken=(d.comboTaken||0)+1;d.comboReset=1.7;}

    if(!armored){
      const kb=src==='pogo'?400:isFinisher?340:src==='melee'?220:115;
      d.kbVx=pushDir*kb;
      if(src!=='wave')scatter(d.x,4,'gray',heavyHit?16:8);

      const interruptible=['chargeTell','stompTell','breath','swarm'].includes(d.act);
      if(interruptible){
        d.windupHits=(d.windupHits||0)+(src==='pogo'?2:isFinisher?1.5:n>=2?1:.5);
        if(d.windupHits>=2){
          d.windupHits=0;
          d.act='stunned';d.elapsed=0;
          d.kbVx=pushDir*460;d.knockback=.40;d.interrupted=1.05;
          d.armor=3.2;d.comboTaken=0;
          a.shake=.20;a.hitstop=5;
          a.rings.push({x:d.x,h:d.h+54,age:0,max:.34,color:'teal',r0:16,r1:84});
          scatter(d.x,d.h+48,'teal',28);scatter(d.x,4,'gray',14);
          sound(520,170,.18,'square',.07);sound(920,1420,.15,'triangle',.08,.04);
          notice('打断击退！守门人眩晕！',1.5);
        }
      }else if(heavyHit){
        d.knockback=src==='pogo'?.34:.26;
        if(d.act==='rush'&&src==='pogo'){
          d.act='stunned';d.elapsed=0;d.interrupted=1.05;d.armor=3.0;d.comboTaken=0;
          sound(520,170,.18,'square',.07);
          notice('下劈截停冲撞！守门人击退眩晕！',1.5);
        }
      }
      if(d.comboTaken>=3&&d.act!=='stunned'){
        d.armor=2.8;d.comboTaken=0;
        a.rings.push({x:d.x,h:d.h+44,age:0,max:.30,color:'red',r0:16,r1:72});
        sound(220,440,.14,'sawtooth',.06);
        notice('守门人霸体反击！注意闪避！',1.4);
      }
    }else{
      scatter(hitX,hitH,'red',10);
    }

    if(a.stagger>=48){
      finishGuard();
    }else if(!a.second&&a.stagger>=24){
      a.stagger=24;a.score=700;a.second=true;
      stage('rage');a.hazards=[];a.nextObstacle=1.5;a.lagFreeze=0;a.lagWarn=0;a.lagSnap=null;a.lagTrail=null;a.nextLag=7.5;
      a.inv=1.1;a.shake=.18;d.act='pace';d.elapsed=0;d.cycle=0;d.h=0;d.kbVx=0;d.knockback=0;d.armor=0;d.comboTaken=0;d.windupHits=0;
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
        const tier=[135,225,52][Math.floor(k/2)%3];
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
        t.h=t.base+Math.sin(t.age*7)*8;
        if(t.dive)t.h-=Math.sin(clamp((t.age-.52)/2.2,0,1)*Math.PI)*(t.base-38);
      }
      const top=t.h+t.height;
      if(bladeActive()&&q.airSlash&&!a.swingHit&&!t.dead&&(t.x-q.x)*q.facing>=-28&&Math.abs(q.x-t.x)<t.w/2+66&&q.h>=t.h-10&&q.h<=top+80){
        a.swingHit=true;bounce(Math.max(q.h,top+6),590);
        spawnImpact(t.x,top,'teal',false);scatter(t.x,top,'teal',14);
        if(t.kind==='bird'||t.kind==='error')t.dead=true;
        continue;
      }
      const heroTop=q.h+(q.crouch?28:58);
      if(Math.abs(t.x-q.x)>t.w/2+12||q.h>top+4||heroTop<t.h||t.dead)continue;
      if(q.on==='packet'+t.id)continue;
      if(q.dive&&q.v<0&&Math.abs(q.x-t.x)<t.w*.42+5&&q.h>=top-20){
        bounce(top+5,740);scatter(t.x,top,'teal');t.dead=true;
      }else if(bladeActive()&&!a.swingHit&&(t.x-q.x)*q.facing>0&&t.kind==='bird'){
        a.swingHit=true;
        t.dead=true;spawnImpact(t.x,t.h,'teal',false);scatter(t.x,t.h,'teal',12);sound(760,1220,.08);
      }else injure();
    }
    a.hazards=a.hazards.filter(t=>!t.dead&&t.x>-155&&t.x<1380&&t.age<7);
  }
  function actDino(act){
    const d=state.dino;
    d.elapsed=0;d.act=act;d.from=d.x;d.goal=clamp(state.hero.x,85,1015);
    d.face=d.x>state.hero.x?-1:1;
    d.windupHits=0;
  }
  function combat(){
    const a=state,d=a.dino,q=a.hero;
    if(a.lagFreeze>0){
      a.lagFreeze=Math.max(0,a.lagFreeze-dt);
      if(a.lagSnap&&!a.lagSnap.midSnapped&&a.lagFreeze<=.25){
        const mid=snapLagState();
        mid.hero.x=(a.lagSnap.hero.x+mid.hero.x)*.5;
        mid.hero.h=(a.lagSnap.hero.h+mid.hero.h)*.5;
        mid.dino.x=(a.lagSnap.dino.x+mid.dino.x)*.5;
        mid.dino.h=(a.lagSnap.dino.h+mid.dino.h)*.5;
        mid.midSnapped=true;
        a.lagSnap=mid;
        sound(190,120,.05,'square',.035);
      }
      if(a.lagFreeze<=0){
        if(a.lagSnap){
          a.lagTrail={
            hx0:a.lagSnap.hero.x,hh0:a.lagSnap.hero.h,hx1:q.x,hh1:q.h,
            dx0:a.lagSnap.dino.x,dh0:a.lagSnap.dino.h,dx1:d.x,dh1:d.h,
            age:0,max:.34
          };
        }
        a.lagSnap=null;
        a.inv=Math.max(a.inv,.26);
        scatter(q.x,q.h+24,'teal',10);scatter(d.x,d.h+40,'red',10);
        sound(260,920,.09,'square',.045);
      }
    }else if(a.lagWarn>0){
      a.lagWarn-=dt;
      if(a.lagWarn<=0){
        a.lagFreeze=.50;
        a.lagSnap=snapLagState();
        a.nextLag=a.age+(a.second?10.0:12.5);
        sound(150,85,.10,'square',.045);
      }
    }else if(a.age>=a.nextLag&&['pace','rush','breath','swarm'].includes(d.act)){
      a.lagWarn=.42;
      sound(760,420,.08,'square',.03);
    }

    a.road+=(a.second?334:234)*dt;
    if(!a.second)a.score=Math.min(699,Math.floor(a.age*23+a.stagger*15));
    d.elapsed+=dt;
    d.hitCd=Math.max(0,(d.hitCd||0)-dt);
    d.flash=Math.max(0,(d.flash||0)-dt);
    d.jitter=Math.max(0,(d.jitter||0)-dt);
    d.knockback=Math.max(0,(d.knockback||0)-dt);
    d.interrupted=Math.max(0,(d.interrupted||0)-dt);
    d.armor=Math.max(0,(d.armor||0)-dt);
    if(d.comboReset>0){d.comboReset-=dt;if(d.comboReset<=0)d.comboTaken=0;}
    if(Math.abs(d.kbVx||0)>4){
      d.x=clamp(d.x+d.kbVx*dt,76,1024);
      d.kbVx*=Math.pow(.0004,dt);
      if(d.h<=2&&Math.floor(a.t*60)%3===0)scatter(d.x,4,'gray',2);
    }else d.kbVx=0;
    const t=d.elapsed;
    const next=()=>{d.cycle++;actDino('pace');};
    switch(d.act){
      case 'pace':
        d.face=q.x<d.x?-1:1;
        if(d.knockback<=0)d.x+=(870+34*Math.sin(a.age*3)-d.x)*.045;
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
        d.face=q.x<d.x?-1:1;
        if(t>.84){d.from=d.x;d.goal=clamp(q.x+d.face*96,61,1039);d.act='rush';d.elapsed=0;scatter(d.x,6,'gray',26);sound(422,90,.32);}
        break;
      case 'rush':{
        const k=Math.min(1,t/.72);
        d.x=clamp(d.from+(d.goal-d.from)*k,76,1024);
        if(Math.floor(t*60)%3===0)scatter(d.x,4,'gray',2);
        if(k>=1)actDino('rest');
        break;
      }
      case 'rest':
        if(t>1.35){actDino('return');d.face=1;}
        break;
      case 'stunned':
        if(t>1.05){actDino('return');d.face=1;}
        break;
      case 'return':{
        const k=Math.min(1,t/.92);
        d.x=d.from+(895-d.from)*k;
        d.h=4*k*(1-k)*196;
        if(k===1){d.h=0;next();}
        break;
      }
      case 'stompTell':
        d.face=q.x<d.x?-1:1;
        if(t>.68){d.from=d.x;d.goal=clamp(q.x,85,1015);d.act='stomp';d.elapsed=0;scatter(d.x,5,'gray');}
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

    const crouched=['chargeTell','stompTell'].includes(d.act);
    const bodyHW=35, bodyH=crouched?78:88;
    const dx=Math.abs(d.x-q.x), top=d.h+bodyH;
    const side=q.x<d.x?-1:q.x>d.x?1:-d.face;

    const fallingOntoTop=q.v<0&&dx<bodyHW+8&&(q.prevH??q.h)>=top-22&&q.h<=top+6;
    if(q.dive&&q.v<0&&dx<bodyHW+10&&q.h<=top+12&&q.h>=top-26){
      bounce(top+4,740);stagger(4,'pogo');
    }else if(bladeActive()&&q.airSlash&&!a.swingHit&&(d.x-q.x)*q.facing>=-32&&dx<bodyHW+94+43*iaido.bonus(q)&&q.h>=d.h-8&&q.h<=top+76){
      a.swingHit=true;
      q.v=Math.max(q.v,540);q.airJump=1;q.airHangs=2;q.on=null;
      a.rings.push({x:q.x,h:q.h+4,age:0,max:.24,color:'teal',r0:10,r1:42});
      stagger(iaido.bonus(q)===1?4:q.comboStep===3?3:2,'melee');
    }else if(fallingOntoTop){
      q.h=top+4;q.v=440;q.vx=side*230;q.on=null;q.airJump=1;q.airHangs=2;
      sound(260,420,.07,'triangle',.05);scatter(q.x,top,'gray',6);
    }else if(bladeActive()&&!q.airSlash&&!a.swingHit&&(d.x-q.x)*q.facing>=-8&&dx<bodyHW+98+43*iaido.bonus(q)&&q.h<top+28&&q.h+70>d.h-10){
      a.swingHit=true;stagger(iaido.bonus(q)===1?4:q.comboStep===3?3:2,'melee');
    }
    if(!isBattle())return;

    const hitAttack=['rush','stomp','return'].includes(d.act);
    if(dx<bodyHW+14&&q.h<top-10&&q.h+52>d.h){
      q.x=clampX(d.x+side*(bodyHW+15));
      if(q.vx*side<0)q.vx=0;
      if(hitAttack)injure(side);
    }
    if(isBattle())hazards();
  }
  function wavesStep(){
    const a=state;
    a.wave=a.wave.filter(w=>{
      if(a.stage==='feishu'&&messenger.strike(w.x,w.y,w.vx*dt,0,0,false,true)){
        bladeFx.end(w);return false;
      }
      w.x+=w.vx*dt;w.y+=(w.vy||0)*dt;
      if(isBattle()&&Math.abs(w.x-X(a.dino.x))<68*ux()&&Math.abs(w.y-Y(a.dino.h+46))<64*scale()){
        bladeFx.end(w);stagger(1,'wave');return false;
      }
      if(isBattle()){
        for(const hz of a.hazards){
          if(!hz.dead&&hz.kind==='bird'&&Math.abs(w.x-X(hz.x))<44*ux()&&Math.abs(w.y-Y(hz.h+hz.height/2))<38*scale()){
            hz.dead=true;bladeFx.end(w);scatter(hz.x,hz.h,'teal',12);sound(760,1180,.08);return false;
          }
        }
      }
      if(w.x<0||w.x>W||w.y<layout.shell||w.y>H){bladeFx.end(w,'fade');return false;}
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
    state.particles=[];state.hazards=[];state.inv=0;
    bladeFx.clear();chime();sync();
    tabCursor.init();tabCursor.step();messenger.open();
    canvas.dispatchEvent(new CustomEvent('station-enter',{detail:{station:6,name:'飞输'}}));
  }
  function step(){
    const a=state,q=a.hero;
    if(a.stage==='feishu'&&(!messenger.playing||messenger.tick()))return;
    if(a.hitstop>0){
      a.hitstop--;
      for(const list of [a.rings,a.impacts,a.slashes,a.popups])if(list){for(const o of list)o.age+=dt*.5;}
      return;
    }
    if(a.impactPause>0){a.impactPause--;return}
    a.t+=dt;a.age+=dt;gameTime+=dt;
    a.shake=Math.max(0,a.shake-dt);a.inv=Math.max(0,a.inv-dt);
    iaido.tick(q,tone);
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
    if(a.rings){for(const r of a.rings)r.age+=dt;a.rings=a.rings.filter(r=>r.age<r.max);}
    if(a.impacts){for(const im of a.impacts)im.age+=dt;a.impacts=a.impacts.filter(im=>im.age<im.max);}
    if(a.slashes){for(const sl of a.slashes){sl.age+=dt;sl.x=q.x;sl.h=q.h+34;}a.slashes=a.slashes.filter(sl=>sl.age<sl.max);}
    if(a.popups){for(const pp of a.popups){pp.age+=dt;pp.h+=46*dt;}a.popups=a.popups.filter(pp=>pp.age<pp.max);}
    if(a.lagTrail){a.lagTrail.age+=dt;if(a.lagTrail.age>=a.lagTrail.max)a.lagTrail=null;}
    sync();tabCursor.step();
  }
  function info(){
    return {page:state.stage==='feishu'?'feishu':'offline',mode:state.stage,clock:state.age,pose:tabCursor.pose(),effects:bladeFx.state(),
      coords:'x 0..1100 left to right, h is altitude above floor, y up',
      player:state.hero,test:state.test,charging:state.charge??0,shots:state.wave.length,activeBlade:bladeActive(),signal:state.signal,locks:state.locks,night:isNight(),key:state.key,
      points:[0,1,2].map(lockAt),bridge:state.bridge,platforms:floors(),dino:state.dino,hazards:state.hazards,
      stagger:state.stagger,hp:state.life,score:state.score,pat:state.pat,
      music:soundOn&&state.stage==='rage',reward:owned,inbox:messenger.status(),perks:perks(),hint:state.tip};
  }
  return {get active(){return Boolean(state)},get data(){return state},get owned(){return owned},
    get sound(){return soundOn},toggleSound(){soundOn=!soundOn;},start,step,leave,act,info,
    sync,clearBuffer,perks,floors,X,Y,ground,scale,ux,clouds,cacti,bridge,cloudEnabled,lockAt,flyCrossAt,isNight,isBattle,touchMode};
})();
