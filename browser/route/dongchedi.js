'use strict';
// All moving geometry and encounter state belong to this instance of station 2.
routeStage(2,()=>{
  const floor=624, max=60;
  const vanSide=carFleet.shuttle.profiles[12];
  // Fit the replacement's side view to the original playable roof height.
  const roofY=428,vanWidth=(floor-roofY)*vanSide[1]/vanSide[3];
  const gallery={x:310,base:344,left:48,width:524,rail:354,listing:478};
  const tabs=[{id:'sport',x:670,y:gallery.rail,w:138},{id:'van',x:820,y:gallery.rail,w:138}];
  const pedal={x:640,y:334,w:156},report={x:640,y:330,w:492};
  const review={x:880,y:68,w:110,h:36},rating={x:1000,y:240};
  const s={
    phase:'duel',age:0,model:0,change:0,carX:gallery.x,dir:1,roll:0,turning:0,
    mode:'approach',timer:.45,duration:.45,turn:0,aimX:0,
    combo:0,parries:0,reflects:0,parryTime:0,lastSlash:null,tabTime:0,tabSwings:0,pushes:0,bar:null,
    rings:[],shock:[],slow:0,brakes:0,brakeCD:0,run:'',runTime:0,through:0,
    raid:null,raidCD:0,pattern:0,cuts:0,stampReturns:0,tapesCut:0,
    debris:null,deflections:0,crash:0,node:0,chain:0,blocks:0,seal:false,counters:0,
    shield:0,marks:[],tabs,pedal,report,gallery,paint:0,sportPaint:0,angle:0,spin:false,trim:0,
    post:'visible',editedAt:0,speech:'intro',speakUntil:1.85,review,rating,
    score:4.89,votes:0,rage:0,praise:[],nextPraise:0,shattered:0,
    pressing:0,footX:0,breakTime:0
  };
  let g,p,e;
  // The product view and its twelve roof segments use one source frame.
  // The MPV turns through the front view instead of mirroring a side photo.
  const profiles=()=>s.model?carFleet.shuttle.profiles:carFleet.studio.profiles;
  function view(){
    if(s.phase==='duel'){
      const i=s.model?carFleet.shuttle.frame(s.angle,s.paint):carFleet.studio.frame(s.angle);
      const [l,r,t,b]=profiles()[i],k=s.model?.552:.526;
      return {index:i,width:(r-l)*k,height:(b-t)*k,x:gallery.x,base:gallery.base};
    }
    const side=s.model?12:11;
    const enter=1-s.change/.42;
    let index=Math.round(side*enter);
    if(s.model&&s.turning>0){
      const u=s.dir===1?1-s.turning/.36:s.turning/.36;
      index=(30+Math.round(18*u))%36;
    }else if(s.dir<0)index=30;
    const frames=profiles(),[l,r,t,b]=frames[index];
    const scale=(s.model?vanWidth:497)/(frames[side][1]-frames[side][0]);
    // As the test article opens the same car rolls out of the gallery.
    const u=1-s.change/.42,travel=u*u*(3-2*u);
    const x=gallery.x+(s.carX-gallery.x)*travel;
    const base=gallery.base+(floor-gallery.base)*travel;
    return {index,width:(r-l)*scale,height:(b-t)*scale,x,base};
  }
  function turnCar(dir){
    if(dir===s.dir)return;
    s.turning=.36;s.dir=dir;
  }
  const nodeX=[152,636,1120],chainRoute=[1,0,2];
  const gap=()=>Math.abs(e.x-p.x);
  const direction=()=>Math.sign(p.x-e.x)||e.face;
  const safe=()=>s.phase==='report'||s.phase==='exit';
  const bracket=()=>s.brakes>=3?'broken':s.brakes===2?'bent':'intact';
  const activeBrake=()=>s.phase==='run'&&bracket()!=='broken';
  const near=(x,y,obj,rx,ry)=>Math.abs(x-obj.x)<rx&&Math.abs(y-obj.y)<ry;
  function say(line,duration=1.6){
    s.speech=line;s.speakUntil=g.t+duration;
  }
  // A pinned endorsement is the source of the escort's damage reduction.
  // Changing the post and changing the shield must happen on the same frame.
  function editPost(state){
    if(s.post===state)return;
    s.post=state;s.editedAt=g.t;
  }
  function downvote(){
    if(s.phase!=='duel'||s.mode==='takeover'||s.rage>0||s.score<=1)return;
    if(!s.model)switchCar(1,false);
    const old=s.score;
    s.votes++;s.score=Math.max(1,(489-80*s.votes)/100);
    s.rage=4.5;s.nextPraise=.45;s.bar=null;
    editPost('restored');say('rage',2.2);
    mark(rating.x,rating.y,'rating',1.3);s.marks.at(-1).drop=(old-s.score).toFixed(2);
    impact(rating.x,rating.y,90,'#e82b37');
    jumpTo('rescue',rating.x,354,.49,88);
  }
  function reviews(dt){
    if(s.rage>0){
      s.rage=Math.max(0,s.rage-dt);
      s.nextPraise-=dt;
      if(s.nextPraise<=0&&s.rage>.48){
        s.praise.push({x:clamp(p.x+p.vx*.23,96,1184),y:floor,age:0,
          id:'praise-'+s.votes+'-'+s.praise.length,copy:s.praise.length,broken:false});
        s.nextPraise=1.27;
      }
    }
    for(const q of s.praise){
      if(q.broken)continue;
      q.age+=dt;
      const lift=clamp((q.age-.64)/.24,0,1);
      q.y=floor-103*lift*(2-lift);
      if(!q.hit&&q.age>=.64&&q.age<.88&&Math.abs(p.x-q.x)<87&&p.y>q.y-1&&p.guard<=0){
        q.hit=true;g.hit(p,1,Math.sign(p.x-q.x)*194,-704);
      }
      if(q.age>1.88)q.broken=true;
    }
    if(!s.rage&&s.praise.every(q=>q.broken))s.praise=[];
  }
  function breakPraise(x,y,range){
    const q=s.praise.find(q=>!q.broken&&Math.abs(x-q.x)<range&&y>q.y-56);
    if(!q)return false;
    q.broken=true;s.shattered++;g.fx(q.x,q.y,'#e9a400',23);
    mark(q.x,q.y,'rating',.55);g.sound(830);
    q.parried=true;
    if(s.praise.filter(q=>q.parried).length===2){
      s.rage=0;stun(1.85,-e.face*246,-280);strike(4);say('unpin');
    }
    return true;
  }
  function recording(){
    if(s.phase==='duel')return null;
    if(s.phase==='exit')return 'published';
    if(s.mode==='charge')return 'deleting';
    if(s.shield>0)return 'removed';
    if(s.slow>0)return 'buffering';
    if(bracket()==='broken')return 'saved';
    return 'live';
  }
  function mark(x,y,kind,life=.36){
    s.marks.push({x,y,kind,life,max:life});
  }
  function impact(x,y,ms=80,color='#ffc400'){
    g.impactPause=Math.max(g.impactPause||0,Math.round(ms*.06));
    g.shake=Math.max(g.shake,ms*.0026);g.fx(x,y,color,24);mark(x,y,'spark');
    tone(1120,150,.09);tone(350,70,.11,.035);
  }
  function mode(name,duration){
    s.mode=name;s.timer=s.duration=duration;
    e.burst=0;
    e.vx=e.vy=0;e.slash=0;e.on=null;
  }
  function jumpTo(name,x,y,time,arc){
    mode(name,time);
    s.flight={x:e.x,y:e.y,toX:x,toY:y,arc};
    e.face=Math.sign(x-e.x)||e.face;
  }
  function fly(){
    const a=s.flight,u=clamp(1-s.timer/s.duration,0,1);
    const x=a.x+(a.toX-a.x)*u,y=a.y+(a.toY-a.y)*u-4*u*(1-u)*a.arc;
    e.vx=(x-e.x)*60;e.vy=(y-e.y)*60;e.x=x;e.y=y;
  }
  function stun(duration,vx=0,vy=-185){
    if(s.phase==='duel'&&s.post!=='visible')editPost('restored');
    if(s.phase==='run'){s.raid=null;s.cuts=0}
    mode('stunned',duration);e.vx=vx;e.vy=vy;s.chain=0;
  }
  function slash(time=.21){
    e.slash=e.slashDur=time;e.attackAge=0;e.struck=false;
    e.slashStyle=e.slashStyle==='slash1'?'slash2':'slash1';
  }
  function setPhase(phase){
    s.phase=phase;s.age=0;s.turn=0;s.shield=0;s.seal=false;
    s.raid=null;s.cuts=0;
    s.rage=0;s.praise=[];
    s.speech='';s.speakUntil=0;
    s.bar=null;s.rings=[];s.shock=[];s.chain=0;s.slow=0;g.move=1;
    g.bullets=[];p.inv=Math.max(.55,p.inv);
    if(phase==='run'||phase==='final')g.heal(p,1);
  }
  function switchCar(which,byBoss){
    if(s.phase!=='duel'||s.mode==='takeover'||which===s.model||s.tabTime>0&&!byBoss)return;
    if(!s.model)s.sportPaint=s.paint;
    const t=tabs[which];s.model=which;s.change=.42;s.tabTime=.42;
    s.angle=0;s.spin=false;s.paint=which?2:s.sportPaint;s.trim=0;
    editPost(which&&!s.rage?'pinned':'restored');
    if(!s.rage)say(which?'pin':'unpin');
    impact(t.x,t.y+20,80);g.sound(which?244:780);
    if(byBoss)return;
    s.tabSwings++;
    if(!which){
      stun(1.85,Math.sign(e.x-640||1)*470,-720);
      g.fx(s.carX,510,'#00a9c3',30);mark(640,491,'gust',.46);
    }
  }
  function run(){
    if(!s.model)s.sportPaint=s.paint;
    setPhase('run');s.model=1;s.tabTime=0;s.change=.42;s.spin=false;s.paint=0;
    editPost('visible');
    s.carX=640;s.run='windup';s.runTime=1.35;
    say('retract',1.15);
    jumpTo('mount',s.carX-58,roofY,.66,182);
    g.fx(tabs[1].x,tabs[1].y,'#302f2c',28);impact(640,618,95);tone(79,366,.78);
  }
  function startFinal(){
    setPhase('final');s.run='';s.crash=0;
    jumpTo('land',1028,floor,.62,158);
    g.fx(1110,floor,'#e54329',20);
  }
  function finishFight(){
    setPhase('report');s.debris=null;
    say('defeat',2.1);
    jumpTo('defeat',800,floor,.7,87);g.release();
    impact(e.x,e.y-40,120,'#ff4327');
  }
  function publish(){
    if(s.phase!=='report'||s.age<=.65)return;
    setPhase('exit');
    editPost('published');
    jumpTo('launch',1440,399,.6,206);
    impact(report.x,report.y,120,'#008d7c');mark(640,398,'publish',.78);
    tone(420,870,.19);
  }
  function slam(obj){
    if(s.phase==='report'&&s.age>.65)publish();
    else if(activeBrake()&&s.brakeCD<=0&&!s.pressing){
      // The foot and the hinged pad travel together before the bracket fails.
      s.pressing=.18;s.footX=p.x;p.on=null;p.dive=true;p.stun=.18;
      p.vx=p.vy=p.burst=0;p.guard=.32;p.drop=.3;
      tone(186,74,.15);
      return;
    }else return;
    p.y=obj.y;p.vy=-580;p.on=null;p.dive=false;p.jumps=1;p.drop=0;p.inv=.72;
  }
  // Fixed-length lever with its hinge 130 px left and 85 px above the tread.
  function pedalPose(){
    const load=s.pressing?(1-s.pressing/.18)**2:bracket()==='broken'?1:Math.max(0,1-(3.35-s.brakeCD)*3);
    const dy=106+38*load;
    return {dy,dx:Math.sqrt(130**2+106**2-dy**2),load,bracket:bracket(),age:g.t-s.breakTime};
  }
  // Keep the three strokes and releases. Waiting between jumps must not
  // overwrite the first, undamaged stroke in the replay.
  function recordPedal(){
    if(s.phase!=='run'||(!s.pressing&&s.brakeCD<2.88))return;
    if(g.t-(g.brakeClip.at(-1)?.time??-1)<.031)return;
    const d=s.debris;
    g.brakeClip.push({...pedalPose(),time:g.t,part:d?{x:d.x,y:d.y,angle:d.angle}:null});
  }
  function compress(dt){
    s.pressing=Math.max(0,s.pressing-dt);
    const u=1-s.pressing/.18;
    const foot=pedal.x-130+Math.sqrt(130**2+106**2-(106+38*u*u)**2);
    p.x=s.footX+(foot-s.footX)*u;
    p.y=pedal.y+38*u*u;p.vx=p.vy=0;
    if(s.pressing>0)return;
    s.brakes++;s.brakeCD=3.35;
    // A successful stomp interrupts the current pattern, including any
    // projectiles aimed at the player before the pedal started moving.
    s.raid=null;s.raidCD=0;s.pattern=0;s.cuts=0;s.rings=[];
    if(bracket()!=='intact'){
      impact(pedal.x-130,pedal.y-85,bracket()==='broken'?120:85,'#e94229');
      g.fx(s.carX+130*s.dir,530,'#ef4421',25);
    }
    if(bracket()==='intact'){
      s.run='braking';s.runTime=1.2;
      say('seal',.96);
      jumpTo('mount',s.carX-45*s.dir,roofY,.42,100);
      tone(150,65,.18);
    }else if(bracket()==='bent'){
      say('camera',1.1);
      s.run='skid';s.runTime=1.85;stun(.82,380*s.dir,-225);tone(876,215,.32);
      p.vx=-545*s.dir;p.stun=.135;
    }else{
      s.run='crash';s.runTime=.58;turnCar(1);s.startX=s.carX;
      jumpTo('thrown',1140,floor,.78,165);
      s.breakTime=g.t;
      s.debris={x:foot,y:393,vx:-198,vy:12,angle:0,bounced:false,state:'fall',cd:0};
      tone(2093,80,.07);tone(1630,120,.13,.056);
    }
    p.vy=-620;p.dive=false;p.jumps=1;p.drop=0;p.inv=.72;
  }
  function hurtBoss(n){
    if(safe()||s.mode==='thrown'||s.mode==='takeover')return 0;
    if(s.shield>0){
      s.shield=Math.max(0,s.shield-n);
      g.fx(e.x,e.y-30,'#ffcb14',10);return 0;
    }
    if(s.phase==='duel'&&s.post==='pinned'&&s.mode!=='stunned')n*=.18;
    // Reserve the last hit for the exit. Generic victories would open the
    // browser's result modal before the report and the doorway were playable.
    const bound=s.phase==='duel'?39:s.phase==='run'?(bracket()==='intact'?32:24):s.phase==='wreck'?18:1;
    const amount=Math.max(0,Math.min(n,e.hp-bound));
    if(!amount)g.fx(e.x,e.y-42,'#abadae',4);
    return amount;
  }
  function strike(n,source){
    e.inv=0;g.hit(e,n,0,0,source);
  }
  function parry(){
    if(s.phase==='duel'&&s.post!=='visible'){
      editPost('restored');say('unpin');
    }
    if(s.mode==='wind'||s.mode==='dash')s.turn++;
    p.slash=0;p.cooldown=.07;p.guard=.18;p.vx=e.face*160;s.parryTime=0;
    s.parries++;s.combo++;e.slash=0;
    impact((e.x+p.x)/2,p.y-33,78);tone(1590,2120,.1);strike(2,'parry');
    if(s.phase==='final'&&s.chain>0&&s.chain<3){
      s.chain++;s.node=chainRoute[s.chain-1];
      mode('chainWind',.38);e.face=p.x<640?1:-1;
      e.x=clamp(p.x-e.face*172,42,1238);e.y=floor;
      s.aimX=p.x+e.face*180;
    }else stun(s.combo>=3?3:1.82,-e.face*262,-278);
  }
  function attackWind(){
    mode('wind',s.rage?.26:.4);
    e.face=direction();s.aimX=clamp(p.x+e.face*116,43,1237);
  }
  function dash(chain){
    if(s.phase==='duel'&&s.post==='visible')editPost('folded');
    const from=e.x;
    mode(chain?'chainDash':'dash',chain?.26:.22);
    s.from=from;s.aimX=clamp(s.aimX,32,1248);
    e.face=Math.sign(s.aimX-e.x)||e.face;slash(s.duration);
    g.sound(196);
  }
  function startChain(){
    s.chain=1;s.combo=0;s.node=0;
    jumpTo('toTrack',152,floor,.46,103);
  }
  function nextNode(){
    s.node=chainRoute[s.chain-1];s.aimX=nodeX[s.node];
    e.face=Math.sign(s.aimX-e.x)||1;
    mode('chainWind',.48);
  }
  function throwRing(x,y,targetX,targetY,speed,counter=false){
    const dx=targetX-x,dy=targetY-y,v=speed/Math.max(1,Math.hypot(dx,dy));
    s.rings.push({x,y,vx:dx*v,vy:dy*v,back:false,counter});
  }
  // Choose a different opening after each brake application. When the
  // player waits, alternate patterns with the original rooftop attacks.
  function startRaid(){
    const pattern=[['stamp','tape'],['tape','stamp'],['cross','tape','stamp']][s.brakes];
    const kind=pattern[s.pattern++%pattern.length];
    s.raidCD=s.brakes===2?2.75:3.25;
    e.face=direction();
    if(kind==='cross'){
      s.cuts=2;
      const side=p.x>640?-1:1;
      jumpTo('flank',p.x+side*232,clamp(p.y-175,205,407),.36,88);
      say('pursue',1.1);
      return;
    }
    slash();tone(430,770,.13);
    if(kind==='stamp'){
      // Lock once, so moving after the brackets appear reliably evades it.
      const x=clamp(p.x+p.vx*.14,64,1216);
      const y=p.y<=370?pedal.y:p.y<=465?roofY:floor;
      s.raid={kind,x,y,age:0,wind:.61,fall:.17,hit:false};
    }else{
      // Sweep through the occupied lane, then return along a different one.
      const lane=p.y<380?302:p.y<510?397:593;
      const dir=p.x<640?1:-1;
      s.raid={kind,age:0,strips:[lane,lane===302?397:302].map((y,i)=>({
        y,dir:i?-dir:dir,start:.53+i*.61,x:null,spent:false
      }))};
    }
    s.timer=1.04;
  }
  function crossWind(){
    mode('crossWind',s.cuts===2?.46:.36);
    e.face=direction();
    // Pass through the last observed position. The endpoint and preview
    // share the same geometry, including at the viewport edges.
    s.cutLine={x:e.x,y:e.y,lockX:p.x,lockY:p.y,toX:clamp(p.x+e.face*136,32,1248),
      toY:clamp(p.y+(p.y-e.y)*.34,148,floor)};
    tone(378,746,.1);
  }
  function raidTick(dt){
    s.raidCD=Math.max(0,s.raidCD-dt);
    const a=s.raid;
    if(!a)return;
    a.age+=dt;
    if(a.kind==='stamp'){
      if(a.age>=a.wind+a.fall+.22){s.raid=null;return}
      a.bottom=a.y-155*(1-clamp((a.age-a.wind)/a.fall,0,1)**2);
      if(a.age<a.wind)return;
      const y=a.bottom;
      if(y>=a.y&&!a.landed){g.fx(a.x,a.y,'#d72638',12);g.shake=.115;tone(165,68,.1);a.landed=true}
      if(a.hit||Math.abs(p.x-a.x)>76||y<p.y-58||p.y<y-49||p.guard>0)return;
      a.hit=true;
      if(s.parryTime>0){
        s.stampReturns++;impact(a.x,y,70,'#008487');
        strike(3);stun(1.22,-e.face*220,-230);
      }else g.hit(p,2,Math.sign(p.x-a.x||1)*370,-200);
      return;
    }
    for(const strip of a.strips){
      if(strip.spent||a.age<strip.start)continue;
      strip.x=640+strip.dir*((a.age-strip.start)*972-730);
      if(Math.abs(strip.x-640)>740){strip.spent=true;continue}
      const blade=s.parryTime>0&&near(p.x,p.y-31,strip,157,66);
      const shot=g.bullets.find(b=>b.owner==='p'&&b.life>0&&near(b.x,b.y,strip,83,26));
      if(blade||shot){
        if(shot)shot.life=0;
        strip.spent=true;s.tapesCut++;g.fx(strip.x,strip.y,'#008487',17);g.sound(878);
        if(blade){s.parryTime=0;p.cooldown=.07}
      }else if(p.guard<=0&&near(p.x,p.y-30,strip,90,45)){
        g.hit(p,1,strip.dir*400,-216);strip.spent=true;
      }
    }
    if(a.strips.every(q=>q.spent))s.raid=null;
  }
  // A ranged hit on a protected control sends one buffer ring back at the
  // shooter's last position. A close cut bypasses the counter.
  function returnFire(x,y){
    if(Math.hypot(p.x-x,p.y-32-y)<170)return;
    throwRing(x,y,p.x,p.y-32,425,true);
    s.counters++;g.fx(x,y,'#d72638',10);tone(586,216,.13);
  }
  function pushBar(ranged=false){
    const a=s.bar;if(!a||a.returning||a.lock>0)return;
    a.lock=.15;a.hits++;a.x=Math.min(1120,a.x+76);a.delay=.32;
    g.fx(a.x,598,'#ffbd00',12);g.sound(472);
    if(ranged&&a.hits===1)returnFire(a.x-76,598);
    if(a.hits>=2){a.returning=true;s.pushes++;impact(a.x,598,65)}
  }
  function stopCharge(){
    if(s.mode!=='charge')return;
    say('caught',1.9);
    s.blocks++;s.shield=0;s.seal=false;strike(3);stun(1.65,230,-345);
    impact(1120,604,88,'#23aba4');
  }
  function bat(){
    const d=s.debris;
    if(!d||d.state!=='loose'||d.cd>0)return;
    d.state='flying';d.cd=.14;s.deflections++;
    g.fx(d.x,d.y,'#22252b',18);tone(415,1490,.15);
  }
  function melee(){
    if(s.phase==='duel'){
      if(breakPraise(p.x+p.face*35,p.y,126))return;
      if(s.model&&near(p.x,p.y-38,rating,95,88)){downvote();return}
      if(p.on==='listing'&&p.x<395){
        s.trim=(s.trim+1)%3;
        s.paint=s.model?[2,1,0][s.trim]:s.trim;
        s.angle=0;s.spin=false;g.sound(458);
        return;
      }
      if(p.on==='gallery'){
        if(p.x<212){
          s.spin=!s.spin;if(s.model)s.paint=0;
          g.sound(510);
        }else{
          const count=s.model?6:3,idx=Math.round((p.x-(s.model?335:427))/(s.model?42:47));
          if(idx>=0&&idx<count){
            s.paint=idx;s.spin=false;s.angle=0;g.sound(610);
          }
        }
        return;
      }
      for(const [i,t] of tabs.entries()){
        if(i!==s.model&&near(p.x,p.y-35,t,125,80)){
          switchCar(i,false);return;
        }
      }
    }
    const d=s.debris;
    if(d&&near(p.x,p.y-32,d,122,66))bat();
    if(s.bar&&p.y>528&&Math.abs(p.x-s.bar.x)<141)pushBar();
    if(s.mode==='charge'&&p.x>882&&p.y>512)stopCharge();
  }
  function aim(_,key){
    if(key!=='wave')return;
    const d=s.debris;
    if(d?.state==='loose'&&Math.abs(d.x-p.x)<460)return d;
    if(s.bar&&!s.bar.returning&&p.y>497&&p.x<=s.bar.x+75)return {x:s.bar.x,y:598};
    if(s.mode==='charge')return {x:1020,y:602};
  }
  function projectiles(dt){
    const d=s.debris;
    for(const b of g.bullets){
      if(b.owner!=='p'||b.life<=0)continue;
      // Do not let a wave aimed at the previous model vote on the new one.
      b.zunScore??=s.model===1;
      if(s.phase==='duel'&&s.model&&b.zunScore&&near(b.x,b.y,rating,46,23)&&!s.rage&&s.score>1){
        downvote();b.life=0;
      }else if(breakPraise(b.x,b.y,92))b.life=0;
      else if(d?.state==='loose'&&near(b.x,b.y,d,46,38)){bat();b.life=0}
      else if(s.mode==='charge'&&b.x>899&&b.y>555){
        if(s.seal){
          s.seal=false;g.fx(b.x,b.y,'#ffbe12',16);returnFire(b.x,b.y);
        }else stopCharge();
        b.life=0;
      }
      else if(s.bar&&!s.bar.returning&&Math.abs(b.x-s.bar.x)<42&&b.y>540){
        pushBar(true);b.life=0;
      }
    }
    if(d){
      d.cd=Math.max(0,d.cd-dt);
      if(d.state==='flying'){
        const dx=e.x-d.x,dy=e.y-34-d.y,r=Math.max(1,Math.hypot(dx,dy));
        d.x+=dx/r*1175*dt;d.y+=dy/r*1175*dt;d.angle+=dt*24;
        if(r<54){
          impact(d.x,d.y,90);strike(8);stun(1.9,275,-270);
          if(s.deflections>=2)s.debris=null;
          else{d.state='fall';d.vx=clamp((p.x-d.x)*1.35,-950,950);d.vy=-385;d.angle=.25;d.bounced=false;d.cd=.4}
        }
      }else if(d.state==='fall'){
        d.vy+=1500*dt;d.y+=d.vy*dt;d.angle=clamp(d.angle-dt*.69,-.32,.25);
        d.x=clamp(d.x+d.vx*dt,132,1186);
        const ground=floor-29-69*Math.abs(Math.sin(d.angle));
        if(d.vy>0&&d.y>=ground){
          d.y=ground;g.fx(d.x,615,'#30343a',8);
          if(d.bounced){d.state='loose';tone(194,64,.08)}
          else{d.bounced=true;d.vy=-125;d.vx*=.35;tone(481,75,.1)}
        }
      }
    }
    for(const b of s.rings){
      if(b.back){
        const dx=e.x-b.x,dy=e.y-32-b.y,r=Math.max(1,Math.hypot(dx,dy));
        b.vx=dx/r*800;b.vy=dy/r*800;
        if(r<47){
          b.dead=true;s.slow=0;
          if(s.mode==='charge')stopCharge();
          else {strike(3);stun(2.1,150,-240);impact(e.x,e.y-37,70,'#048787')}
        }
      }else if(s.parryTime>0&&near(p.x,p.y-33,b,99,76)){
        b.back=true;s.parryTime=0;s.reflects++;impact(b.x,b.y,62);p.cooldown=.05;
      }else if(near(p.x,p.y-31,b,34,48)&&p.guard<=0){
        b.dead=true;
        if(g.hit(p,b.counter?2:1,Math.sign(b.vx)*188,-150)&&!b.counter){
          s.slow=1.5;
          if(s.speakUntil<=g.t)say('buffer',1.5);
        }
      }
      b.x+=b.vx*dt;b.y+=b.vy*dt;
    }
    s.rings=s.rings.filter(b=>!b.dead&&b.x>-25&&b.x<1305&&b.y<664&&b.y>-24);
    g.move=s.slow>0?.58:1;
    if(s.bar){
      const b=s.bar;b.delay-=dt;b.lock-=dt;
      if(b.delay<=0)b.x+=(b.returning?976:-386)*dt;
      if(b.returning&&b.x>=e.x-40){
        say('unpin');
        s.bar=null;impact(e.x,582,91);stun(2.15,352,-477);strike(5);
      }else if(!b.returning){
        if(!b.hit&&Math.abs(p.x-b.x)<46&&p.y>556&&p.guard<=0){
          b.hit=true;g.hit(p,2,-456,-328);
        }
        if(b.x<-20)s.bar=null;
      }
    }
    for(const q of s.shock){
      q.x+=q.vx*dt;
      if(!q.hit&&p.y>580&&Math.abs(p.x-q.x)<43){q.hit=true;g.hit(p,2,q.vx*.6,-324)}
    }
    s.shock=s.shock.filter(q=>q.x>-52&&q.x<1332);
  }
  function moveCar(dt){
    if(s.phase==='wreck'||s.phase==='final'||safe()){
      s.carX+=clamp(498-s.carX,-660*dt,660*dt);
      return;
    }
    if(s.phase!=='run')return;
    s.runTime-=dt;
    if(s.run==='crash'){
      const k=clamp(1-s.runTime/.58,0,1);
      s.carX=s.startX+(1280-vanWidth/2-s.startX)*k*k;
      if(k===1){
        setPhase('wreck');s.crash=.5;s.run='';impact(1244,519,120,'#bd3023');
        say('cut',1.6);
        tone(102,28,.32);stun(4,275,-445);strike(5);
      }
      return;
    }
    s.roll+=dt*(s.run==='braking'?0:s.run==='skid'?15:94);
    if(s.run==='charge'){
      const k=clamp(1-s.runTime/.92,0,1);
      const target=s.dir>0?1000:280;
      s.carX=s.startX+(target-s.startX)*k*(2-k);
      const ahead=(p.x-s.carX)*s.dir;
      if(!s.hit&&p.y>503&&ahead>=vanWidth/2-105&&ahead<vanWidth/2+19&&p.guard<=0){
        s.hit=true;g.hit(p,2,s.dir*508,-482);g.shake=.19;
      }
      if(k===1){s.run='windup';s.runTime=bracket()==='bent'?1.25:1.65;turnCar(-s.dir)}
    }else if(s.runTime<=0){
      if(s.run==='skid'||s.run==='braking'){
        s.run='windup';s.runTime=1.22;turnCar(s.carX>=640?-1:1);
      }else{
        s.run='charge';s.startX=s.carX;s.runTime=.92;s.hit=false;
        tone(113,397,.28);
      }
    }
  }
  function idleBoss(){
    if(s.rage>0)mode('approach',.28);
    else if(activeBrake()&&s.brakes===2&&s.raidCD<=0)startRaid();
    else if(s.phase==='run')jumpTo('mount',s.carX-45*s.dir,roofY,.54,155);
    else if(s.phase==='wreck')mode('approach',.37);
    else if(s.phase==='duel'&&s.turn%3===2){
      s.turn++;
      if(!s.model)jumpTo('tag',tabs[1].x,tabs[1].y,.78,102);
      else jumpTo('toBar',1110,floor,.46,88);
    }else if(s.phase==='final'&&s.turn%3===0){
      s.turn++;startChain();
    }else if(s.phase==='final'&&s.turn%3===2){
      s.turn++;jumpTo('pounce',s.carX-55,roofY,.54,159);
    }else mode('approach',.75);
  }
  function boss(dt){
    s.timer=Math.max(0,s.timer-dt);
    const done=s.timer<=0;
    if(s.mode==='stunned'){
      e.x+=dt*e.vx;
      if(e.x<43||e.x>1237)e.vx*=-.45;
      e.x=clamp(e.x,43,1237);
      e.y=Math.min(floor,e.y+(e.vy+=1590*dt)*dt);
      if(e.y===floor){e.on='floor';e.vx*=.82;e.vy=0}
      if(done)idleBoss();
    }else if(s.mode==='approach'){
      e.face=direction();
      if(p.y<e.y-92&&s.age>.55){
        jumpTo('chase',clamp(p.x-e.face*47,44,1236),p.y,.47,105);
      }else{
        if(e.y<floor&&p.y>e.y+85)e.y=Math.min(floor,e.y+659*dt);
        e.vx=e.face*(s.rage?632:s.phase==='final'?451:395);
        e.x+=e.vx*dt;e.on=e.y===floor?'floor':'roof';
        if(done||gap()<126)attackWind();
      }
    }else if(s.mode==='wind'||s.mode==='chainWind'){
      if(done)dash(s.mode==='chainWind');
    }else if(s.mode==='dash'||s.mode==='chainDash'){
      const k=1-s.timer/s.duration;
      e.x=s.from+(s.aimX-s.from)*k;e.vx=(s.aimX-s.from)/s.duration;
      e.burst=.03;
      if(done){
        e.burst=0;
        if(s.mode==='chainDash'){
          if(s.chain===3){e.x=1120;e.face=-1;s.chain=0;s.seal=true;mode('charge',1.67);say('remove',1.67)}
          else {s.chain++;nextNode()}
        }else{
          s.turn++;mode('recover',s.rage?.23:.68);
        }
      }
    }else if(s.mode==='recover'){
      if(e.y<floor){
        const target=g.platforms.filter(b=>e.x>=b.x&&e.x<=b.x+b.w&&b.y>=e.y-2)
          .reduce((y,b)=>Math.min(y,b.y),floor);
        e.y=Math.min(target,e.y+620*dt);
      }
      if(done)idleBoss();
    }else if(s.mode==='bar'){
      if(done){
        if(s.model)editPost('pinned');
        s.bar={x:1072,hits:0,lock:0,returning:false,delay:.27,hit:false};
        mode('guardBar',3.24);slash();impact(1097,600,65);
      }
    }else if(s.mode==='guardBar'){
      if(!s.bar||done)idleBoss();
    }else if(s.mode==='crossWind'){
      if(done){
        mode('crossDash',.245);slash(.245);tone(628,129,.11);
      }
    }else if(s.mode==='crossDash'){
      const a=s.cutLine,u=1-s.timer/s.duration;
      const q=Math.min(1,u/.62),r=Math.max(0,(u-.62)/.38);
      const x=a.x+(a.lockX-a.x)*q+(a.toX-a.lockX)*r;
      const y=a.y+(a.lockY-a.y)*q+(a.toY-a.lockY)*r;
      e.vx=(x-e.x)/dt;e.vy=(y-e.y)/dt;e.burst=.03;
      e.x=x;e.y=y;
      if(done){
        if(--s.cuts)crossWind();
        else mode('recover',.36);
      }
    }else if(s.mode==='ride'){
      e.x=s.carX-45*s.dir;e.y=roofY;e.face=direction();e.on='roof';
      if(s.raidCD<=0&&!s.raid&&!s.pressing){
        startRaid();
      }else if(!s.raid&&p.y<377&&gap()<349&&(s.brakeCD<=0||p.on==='pedal'&&s.brakeCD<2.4)){
        jumpTo('intercept',clamp(p.x-e.face*38,65,1215),323,.35,98);
      }else if(done){
        const bent=bracket()==='bent';
        throwRing(e.x,e.y-33,p.x,p.y-33,bent?482:368);
        s.timer=bent?.81:1.13;slash();tone(450,215,.15);
      }
    }else if(s.mode==='charge'){
      if(done){s.seal=false;s.shield=4;say('removed');g.fx(e.x,e.y-23,'#ffc518',25);idleBoss()}
    }else if(s.mode==='kneel'){
      e.on='floor';e.stun=.2;e.brake=6;e.land=4;e.face=-1;
    }else{
      if(s.mode==='mount')s.flight.toX=s.carX-45*s.dir;
      fly();
      if(done)switch(s.mode){
        case 'tag':
          switchCar(1,true);jumpTo('toBar',1110,floor,.61,54);slash();break;
        case 'toBar':mode('bar',.48);e.face=-1;break;
        case 'rescue':jumpTo('chase',clamp(p.x-50*direction(),50,1230),p.y,.37,78);break;
        case 'chase':case 'intercept':attackWind();break;
        case 'flank':crossWind();break;
        case 'mount':mode('ride',.56);break;
        case 'land':jumpTo('pounce',s.carX-55,roofY,.54,159);break;
        case 'toTrack':nextNode();break;
        case 'takeover':run();slash();break;
        case 'pounce':jumpTo('drop',clamp(p.x,70,1210),floor,.49,58);break;
        case 'drop':
          for(const vx of [-450,450])s.shock.push({x:e.x,vx});
          impact(e.x,floor,72);mode('recover',.84);break;
        case 'defeat':mode('kneel',10);break;
        case 'launch':mode('gone',2);e.y=860;break;
      }
    }
    if(s.mode==='dash'||s.mode==='chainDash'||s.mode==='crossDash'||s.mode==='wind'&&s.timer<.095){
      if(s.parryTime>0&&gap()<130&&Math.abs(e.y-p.y)<79)parry();
    }
    // The escort resolves its own melee contact after the parry window.
    if(e.slash>0&&!e.struck&&gap()<109&&Math.abs(e.y-p.y)<70&&(p.x-e.x)*e.face>=-14){
      e.struck=g.hit(p,1,e.face*328,-215);
    }
    arenaRig.step(e,g.t);
  }
  function build(){
    const {index,width:w,x,base}=view();
    const [l,r,t,b,...ys]=profiles()[index];
    const dx=w/ys.length;
    for(let i=0;i<ys.length;i++){
      const y=base-(b-t-ys[i])*w/(r-l);
      g.platform('car-'+i,x-w/2+dx*i,y,dx+1);
    }
    function platform(id,obj){g.platform(id,obj.x-obj.w/2,obj.y,obj.w)}
    if(s.phase==='duel'){
      g.button('negative-review',review.x,review.y,review.w,review.h,(_,source)=>{if(source==='click')downvote()});
      for(const q of s.praise)if(!q.broken&&q.age>=.88)g.platform(q.id,q.x-85,q.y,170);
      for(const t of tabs)platform(t.id,t);
      g.platform('gallery',gallery.left,gallery.rail,gallery.width);
      g.platform('quote',905,gallery.rail,320);
      g.platform('listing',48,gallery.listing,1184);
    }
    if(activeBrake()&&!s.pressing)platform('pedal',pedal);
    if(s.phase==='report'&&s.age>.65){
      platform('report',report);
      const x=report.x-report.w/2+197,y=report.y+111;
      g.button('publish-clip',x,y,274,33,(_,source)=>{
        if(source==='click'){
          g.act('wave',true,{x:x+137,y:y+16});g.act('wave',false);
        }else publish();
      });
    }
  }
  function tick(_,dt){
    s.age+=dt;
    if(g.t>=s.speakUntil)s.speech='';
    if(s.spin)s.angle+=dt*Math.PI/3.2;
    if(s.phase==='duel')reviews(dt);
    if(s.pressing)compress(dt);
    for(const k of ['turning','tabTime','parryTime','change','brakeCD','slow','through','crash'])s[k]=Math.max(0,s[k]-dt);
    s.marks=s.marks.filter(m=>(m.life-=dt)>0);
    if(s.phase==='duel'&&e.hp<=39&&s.mode!=='takeover'){
      s.bar=null;jumpTo('takeover',tabs[1].x,tabs[1].y,.62,96);
    }
    if(s.phase==='wreck'&&s.age>.6&&e.hp<=18)startFinal();
    if(s.phase==='final'&&e.hp<=1)finishFight();
    // Complete the fight normally so the route controller owns the drive
    // and forwards its record to the workbench. It uses the selected fastback.
    if(s.phase==='exit'&&s.age>.42&&p.x>1152&&p.y>456){
      s.paint=s.sportPaint;e.hp=0;return;
    }
    if(s.through>0){p.drop=.07;p.dive=false}
    if(p.lastSlash!=null&&p.lastSlash!==s.lastSlash){s.lastSlash=p.lastSlash;s.parryTime=.22}
    const obj=activeBrake()?pedal:s.phase==='report'?report:null;
    if(obj&&p.dive&&Math.abs(p.x-obj.x)<obj.w/2+15&&p.y>=obj.y-20&&p.y<=obj.y+12)slam(obj);
    if(s.phase==='duel'&&p.on!=='gallery'&&p.slash&&p.attackAge<.18){
      for(const [i,t] of tabs.entries())if(i!==s.model&&near(p.x,p.y-30,t,119,76))switchCar(i,false);
    }
    moveCar(dt);
    if(activeBrake())raidTick(dt);
    if(!safe())projectiles(dt);
    recordPedal();
    if(s.mode!=='gone')boss(dt);
    else e.y=860;
    if(safe()){p.guard=0;p.inv=.1}
  }
  return {
    // The shared controller drives the hero. This opponent has its own
    // trajectories, hit windows and rig, just like the workbench encounter.
    workspace:true,spawn:{x:146,y:floor,on:'floor'},
    init(game){
      g=game;p=g.p;e=g.e;g.escort=s;g.brakeClip=[];
      Object.assign(e,{max,hp:max,x:1106,y:floor,face:-1});
      carFleet.studio.preload();carFleet.shuttle.preload();g.accent='#ffcf16';g.begin();
    },
    command(_,key){
      if(s.pressing)return true;
      if(key==='down'&&p.on){
        if(p.on==='pedal'&&s.brakeCD<=0||p.on==='report'){slam(p.on==='pedal'?pedal:report);return true}
        if(p.on.startsWith('car-'))s.through=.19;
      }
      return false;
    },
    melee,aim,tick,build,damage:(_,n)=>hurtBoss(n),
    draw(){drawCarPage(g,s,view(),recording(),pedalPose())},
    status(){return {...s,clipFrames:g.brakeClip.length,recording:recording(),hp:safe()?0:e.hp,max,vehicle:view(),bracket:bracket(),pedalLoad:pedalPose().load}}
  };
});
