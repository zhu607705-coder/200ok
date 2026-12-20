'use strict';

// Track space is independent of the page viewport. Arc length is used for
// signs, steering, the restart position and the finish switch alike.
function createYunxuanCourse(done){
  const pi=Math.PI,unit=12;
  const path=[],cones=[],legs=[];
  let x=0,y=0,angle=-pi/2,dist=0;
  function mark(name){legs.push({name,at:dist})}
  function sample(){path.push({x,y,angle,dist})}
  function section(length,turn=0){
    const count=Math.ceil(length/unit),delta=turn/count,step=length/count;
    for(let i=0;i<count;i++){
      x+=Math.cos(angle+delta/2)*step;y+=Math.sin(angle+delta/2)*step;
      angle+=delta;dist+=step;sample();
    }
  }
  mark('起步');sample();section(695);
  mark('右弯');section(Math.PI*170,pi/2);
  const slalom=dist;mark('绕桩');section(1260);
  mark('连续弯');section(365,-.88);section(365,.88);section(365,.88);section(365,-.88);
  section(480,pi/2);
  const bridge=dist+124;mark('窄桥');section(1040);
  const turn=dist;mark('掉头');section(pi*212,-pi);section(415);
  section(510,pi/2);
  const straight=dist;mark('直道');section(1150);
  const finish=dist,gate=finish-236;
  section(362);
  function at(d,offset=0){
    let l=0,h=path.length-1;
    while(h-l>1){const m=(l+h)>>1;if(path[m].dist<d)l=m;else h=m}
    const p=path[l],q=path[h],k=(d-p.dist)/(q.dist-p.dist);
    const a=p.angle+(q.angle-p.angle)*k;
    return {x:p.x+(q.x-p.x)*k-Math.sin(a)*offset,y:p.y+(q.y-p.y)*k+Math.cos(a)*offset,angle:a};
  }
  function width(d){
    const neck=clamp(Math.min(d-bridge+168,bridge+810-d)/168,0,1);
    return 140-68*neck;
  }
  for(const p of path)p.width=width(p.dist);
  function cone(d,lateral,barrel=false){
    const a=at(d,lateral);
    cones.push({x:a.x,y:a.y,homeX:a.x,homeY:a.y,dist:d,vx:0,vy:0,angle:0,spin:0,
      radius:barrel?23:13,barrel,hit:false});
  }
  for(let n=0;n<5;n++){
    const side=n%2?1:-1;
    for(const off of [0,42,84,122])cone(slalom+180+221*n,side*off);
  }
  for(let j=0;j<4;j++){
    const side=j===0||j===3?-1:1;
    for(const v of [0,36,72])cone(slalom+1388+j*365+v,side*122);
  }
  for(let j=0;j<2;j++)for(const side of [-1,1])cone(bridge+j*634,side*79);
  for(let i=0;i<11;i++)cone(turn+64*i,-135);
  cone(gate,58,true);
  const target=cones.at(-1);
  const car={x:0,y:0,heading:-pi/2,vx:0,vy:0,speed:0,yaw:0,steer:0,throttle:0,braking:false,slip:0};
  const env={path,cones,legs,bridge,turn,slalom,straight,finish,gate,at,width,car,guide};
  const s={dist:0,offset:0,clock:0,time:0,started:false,sector:0,hits:0,peak:0,smart:false,
    takeover:false,assistCrash:false,barrelHit:false,shake:0,bump:0,resets:0,settling:0,ended:false,
    locked:false,reverse:0,edge:0,parking:null,parked:false};
  const buttons=new Set(),contacts=new Map(),tracks=[],debris=[];
  let mouse=null,pad=null,motor=null;
  const view=makeCourseView(env,s,tracks,debris);
  function project(){
    // Project onto segments, not point samples. Staying on this stretch of
    // road prevents a shortcut to the other side of the hairpin.
    let best=Infinity;
    const lo=Math.max(0,Math.floor(s.dist/unit)-18);
    for(let i=lo;i<path.length-1;i++){
      const p=path[i],q=path[i+1];
      if(p.dist>s.dist+178)break;
      const u=q.x-p.x,v=q.y-p.y;
      const t=clamp(((car.x-p.x)*u+(car.y-p.y)*v)/(u*u+v*v),0,1);
      const dx=car.x-p.x-u*t,dy=car.y-p.y-v*t,d=dx*dx+dy*dy;
      if(d<best){
        best=d;s.dist=p.dist+(q.dist-p.dist)*t;
        s.offset=(u*dy-v*dx)/(q.dist-p.dist);
      }
    }
    s.sector=legs.findLastIndex(a=>a.at<=s.dist);
  }
  function hush(){
    if(!motor)return;
    const t=audio.currentTime;
    motor.volume.gain.setTargetAtTime(0,t,.018);motor.wave.stop(t+.1);motor=null;
  }
  function sound(){
    if(audio?.state!=='running'||Math.abs(car.speed)<1||s.ended){hush();return}
    if(!motor){
      const wave=audio.createOscillator(),volume=audio.createGain();
      volume.gain.value=0;wave.type='triangle';wave.connect(volume);volume.connect(audio.destination);wave.start();
      motor={wave,volume};
    }
    const t=audio.currentTime;
    motor.wave.frequency.setTargetAtTime(50+Math.abs(car.speed)*.42,t,.09);
    motor.volume.gain.setTargetAtTime(car.throttle>.1?.024:.012,t,.08);
  }
  function release(){
    mouse=null;buttons.clear();contacts.clear();hush();
    pad?.querySelectorAll('.held').forEach(el=>el.classList.remove('held'));
  }
  function reset(){
    if(s.ended||s.settling)return;
    release();
    const d=Math.max(0,s.dist-68),a=at(d);
    Object.assign(car,{x:a.x,y:a.y,heading:a.angle,vx:0,vy:0,speed:0,steer:0,yaw:0,throttle:0,slip:0});
    Object.assign(s,{smart:false,takeover:false,locked:false,dist:d,offset:0,reverse:0,parking:null,parked:false});
    s.resets++;project();tone(332,682,.1);
  }
  function cancelAssist(){
    if(!s.smart&&!s.takeover)return;
    s.smart=s.takeover=s.locked=false;
    tone(531,273,.1);
  }
  function assist(){
    if(s.ended||s.settling||s.parking)return;
    if(s.smart||s.takeover){cancelAssist();return}
    if(s.dist>=gate-118||buttons.has('brake')||buttons.has('hand'))return;
    mouse=null;s.parked=false;s.smart=true;
    tone(531,830,.1);tone(743,1030,.09,.1);
  }
  function guide(d){
    const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
    // Aim through the open half of each gate. The road overlay samples the same line.
    const u=d-slalom-180;
    let offset=0;
    if(u>-170&&u<1060){
      offset=86*Math.cos(pi*clamp(u,0,884)/221)*ease((u+170)/170)*ease((1060-u)/176);
    }else if(d>straight){
      offset=-72*ease((d-straight)/246);
      if(s.locked)offset+=130*ease((d-gate+452)/367);
    }
    return at(d,offset);
  }
  function autopilot(){
    const d=s.dist,v=Math.abs(car.speed),remaining=gate-d;
    if(remaining<530&&!s.locked){s.locked=true;tone(690,965,.1)}
    if(remaining<325&&!s.takeover){
      s.takeover=true;tone(817,414,.16);tone(817,414,.16,.22);
    }
    // Relinquish the wheel before contact. Momentum carries the car to the barrel.
    if(remaining<126){s.smart=false;return {dir:0,gas:false,brake:false}}
    const targetSpeed=d>slalom-210&&d<slalom+1180?122:
      d>turn-128&&d<turn+740?204:d>bridge-180&&d<turn?233:
      d>straight-160&&!s.locked?207:s.locked?342:272;
    const lead=clamp(v*.55,84,185);
    const point=guide(d+lead);
    const a=Math.atan2(point.y-car.y,point.x-car.x)-car.heading-car.yaw*.115;
    const err=Math.atan2(Math.sin(a),Math.cos(a));
    const limit=Math.abs(err)>1.12?86:targetSpeed;
    return {dir:clamp(err*4.9,-1,1),gas:car.speed<limit,brake:car.speed>limit+23};
  }
  function act(k,on=true){
    if(!on){buttons.delete(k);return}
    if(k==='assist'){assist();return}
    if(k==='reset'){reset();return}
    if(k!=='gas'&&!s.settling)cancelAssist();
    if(k==='park'){
      if(s.dist<440&&!s.parked&&!s.parking){
        s.parking={t:0,x:car.x,y:car.y,angle:car.heading};
        release();tone(440,620,.12);
      }
      return;
    }
    buttons.add(k);
  }
  // Two marked spaces flank a planting island. Auto parking picks the
  // midpoint between the spaces. The driver can pull away without resetting.
  function parking(dt){
    const a=s.parking;a.t+=dt;
    const k=clamp(a.t/2.35,0,1),u=k*k*(3-2*k);
    const y=a.y+(-214-a.y)*u+52*Math.sin(u*Math.PI*2);
    const x=a.x+(237-a.x)*u;
    car.speed=Math.hypot(x-car.x,y-car.y)/dt;
    car.x=x;car.y=y;car.heading=a.angle+(-Math.PI/2-a.angle)*u+Math.sin(u*Math.PI)*1.14;
    car.steer=Math.cos(k*Math.PI)*.8;
    project();
    if(k===1){
      s.parking=null;s.parked=true;s.shake=.21;
      car.vx=car.vy=car.speed=car.steer=car.yaw=0;
      tone(268,63,.18);tone(566,705,.09,.24);
    }
  }
  function strike(o,dx,dy){
    const c=car;
    if(o.hit)return;
    o.hit=true;s.hits++;
    const mag=Math.hypot(dx,dy)||1;
    o.vx=c.vx*.8+dx/mag*93;o.vy=c.vy*.8+dy/mag*93;
    o.spin=(o.vx-c.vx*.8>0?1:-1)*8;
    s.bump=.35;s.shake=o.barrel?.36:.085;
    for(let j=0;j<(o.barrel?25:5);j++){
      const a=2.4*j,v=68+(j%5)*38;
      debris.push({x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.56,k:j});
    }
    tone(o.barrel?180:505,60,.14);
    if(o.barrel){
      s.barrelHit=true;s.assistCrash=s.smart||s.takeover;
      s.smart=false;s.takeover=s.assistCrash;
      finishLap();
    }else{
      c.vx*=.93;c.vy*=.93;
    }
  }
  function obstacles(dt){
    const ca=Math.cos(car.heading),sa=Math.sin(car.heading);
    for(const o of cones){
      if(o.hit){
        o.x+=o.vx*dt;o.y+=o.vy*dt;o.angle+=o.spin*dt;
        o.vx*=.96;o.vy*=.96;o.spin*=.96;continue;
      }
      const dx=o.x-car.x,dy=o.y-car.y;
      if(Math.abs(dx)>80||Math.abs(dy)>80)continue;
      const along=dx*ca+dy*sa,across=dy*ca-dx*sa;
      if(Math.hypot(along-clamp(along,-39,39),across-clamp(across,-17,17))<=o.radius)
        strike(o,dx,dy);
    }
    for(const d of debris){d.x+=d.vx*dt;d.y+=d.vy*dt;d.life-=dt}
    while(debris.length&&debris[0].life<=0)debris.shift();
  }
  function finishLap(){
    if(s.ended||s.settling)return;
    s.settling=1.45;s.from={x:car.x,y:car.y,heading:Math.atan2(Math.sin(car.heading),Math.cos(car.heading))};
    release();
  }
  function park(dt){
    s.settling=Math.max(0,s.settling-dt);
    const u=1-s.settling/1.45,v=1-(1-u)**3,b=at(finish+36);
    car.x=s.from.x+(b.x-s.from.x)*v;car.y=s.from.y+(b.y-s.from.y)*v;
    car.heading=s.from.heading*(1-v);
    car.speed*=.955;project();
    if(u>.64&&!s.ended){s.ended=true;tone(183,481,.13)}
    if(!s.settling)done({hits:s.hits,time:s.time,peak:s.peak,crash:s.barrelHit,smart:s.assistCrash});
  }
  function tick(dt){
    s.clock+=dt;
    for(const k of ['bump','shake'])s[k]=Math.max(0,s[k]-dt);
    if(s.settling){park(dt);obstacles(dt);return}
    if(s.parking){parking(dt);sound();return}
    let gas=buttons.has('gas'),brake=buttons.has('brake'),hand=buttons.has('hand');
    let dir=+buttons.has('right')-buttons.has('left');
    // Mouse steering points at a place on the road. It never aims a weapon.
    if(mouse){
      const aim=view.world(mouse);
      const dx=aim.x-car.x,dy=aim.y-car.y,d=Math.hypot(dx,dy);
      const err=Math.atan2(dy,dx)-car.heading;
      dir=clamp(Math.atan2(Math.sin(err),Math.cos(err))*2.12,-1,1);
      if(!mouse.brake){gas=d>55;brake=d<53&&car.speed>8}else brake=true;
    }
    if(s.parked){
      if(!gas&&!brake)return;
      s.parked=false;
    }
    if(s.smart)({gas,brake,dir}=autopilot());
    if(gas||brake)s.started=true;
    if(s.started)s.time+=dt;
    const ca=Math.cos(car.heading),sa=Math.sin(car.heading);
    let speed=car.vx*ca+car.vy*sa,slip=car.vy*ca-car.vx*sa;
    car.throttle=gas&&!brake?Math.min(1,car.throttle+dt*1.9):0;
    car.braking=brake||hand;
    const power=car.throttle>.63?245:96;
    s.reverse=brake&&speed<3?s.reverse+dt:0;
    if(hand)speed-=clamp(speed,-dt*402,dt*402);
    else if(brake)speed=speed>0?Math.max(0,speed-dt*352):s.reverse>.27?Math.max(-124,speed-136*dt):0;
    else if(gas)speed=Math.min(342,speed+dt*(power-speed*.36));
    else speed-=clamp(speed,-dt*68,dt*68);
    const abs=Math.abs(speed);
    car.steer+=clamp(dir-car.steer,-dt*5.1,dt*5.1);
    const targetYaw=car.steer*clamp(speed/86,-1,1)*(2.42-1.25*clamp(abs/338,0,1));
    car.yaw+=(targetYaw-car.yaw)*Math.min(1,dt*(hand?5:8.5));
    car.heading+=car.yaw*dt;
    const turn=car.yaw*dt;
    slip=(slip-speed*Math.sin(turn))*Math.exp(-dt*(hand?1.8:abs>225?4.8:8.9));
    const verge=width(s.dist)+(s.offset>0?167*clamp(Math.min(s.dist+90,522-s.dist)/144,0,1):0);
    const drag=Math.max(0,Math.abs(s.offset)-verge+35);
    if(drag>0)speed*=Math.exp(-dt*drag*.075);
    car.slip=slip;
    car.vx=speed*Math.cos(car.heading)-slip*Math.sin(car.heading);
    car.vy=speed*Math.sin(car.heading)+slip*Math.cos(car.heading);
    car.x+=car.vx*dt;car.y+=car.vy*dt;car.speed=speed;
    s.peak=Math.max(s.peak,speed*.32);
    project();
    const limit=verge-21;
    if(Math.abs(s.offset)>limit){
      const a=at(s.dist,Math.sign(s.offset)*limit);
      car.x=a.x;car.y=a.y;
      if(!s.edge&&abs>90){tone(125,71,.11);s.shake=.066}
      s.edge=1;
    }else s.edge=0;
    if(s.dist<1)car.y=Math.min(70,car.y);
    if(Math.abs(slip)>31||car.braking&&abs>125){
      tracks.push({x:car.x,y:car.y,a:car.heading,t:s.clock});
    }
    while(tracks.length&&(tracks.length>260||s.clock-tracks[0].t>6))tracks.shift();
    obstacles(dt);sound();
    if(s.dist>=finish-28)finishLap();
  }
  function pointer(ev,q){
    if(ev.type==='contextmenu')return;
    if(ev.type==='pointerdown'){
      enableAudio();canvas.focus({preventScroll:true});
      if(q.y<79){
        if(q.x>=1040)assist();else if(q.x>=922)reset();else if(q.x>455&&q.x<600)act('park');
        return;
      }
      if(mouse)return;
      if(!s.settling)cancelAssist();
      mouse={id:ev.pointerId,x:q.x,y:q.y,brake:ev.button===2};
      canvas.setPointerCapture(ev.pointerId);
    }else if(ev.type==='pointermove'){
      if(mouse&&ev.pointerId===mouse.id)Object.assign(mouse,q,{brake:!!(ev.buttons&2)});
      canvas.style.cursor=q.y<79&&(q.x>919||s.dist<440&&q.x>455&&q.x<600)?'pointer':'crosshair';
    }else if(mouse?.id===ev.pointerId)mouse=null;
  }
  function controls(hud,show){
    if(show&&!pad){
      pad=document.createElement('div');pad.className='course-pedals';
      for(const [key,title] of [['left','左转'],['right','右转'],['gas','油门'],['brake','刹车']]){
        const b=document.createElement('button');
        b.type='button';b.dataset.course=key;b.setAttribute('aria-label',title);
        b.textContent=key==='left'?'◀':key==='right'?'▶':title;
        b.addEventListener('pointerdown',ev=>{
          ev.preventDefault();enableAudio();
          b.setPointerCapture(ev.pointerId);
          contacts.set(ev.pointerId,key);b.classList.add('held');act(key);
        });
        for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,ev=>{
          contacts.delete(ev.pointerId);
          if(![...contacts.values()].includes(key)){act(key,false);b.classList.remove('held')}
        });
        pad.append(b);
      }
      hud.append(pad);
    }
    if(pad)pad.hidden=!show;
    s.touch=show;
  }
  function status(){
    const near=at(s.dist),fwd=at(s.dist+clamp(Math.abs(car.speed)*.58,95,201));
    return {car:{...car},metres:s.dist*.088,length:finish*.088,distance:s.dist,finish,gate,straight,
      section:legs[s.sector].name,offset:s.offset,roadHeading:near.angle,roadWidth:width(s.dist),
      ahead:fwd,barrel:{x:target.x,y:target.y},time:s.time,hits:s.hits,peak:s.peak,smart:s.smart,locked:s.locked,
      takeover:s.takeover,crash:s.barrelHit,parked:s.ended,parking:!!s.parking,inBush:s.parked,settling:s.settling,resets:s.resets};
  }
  return {act,pointer,tick,controls,status,reset,release,draw:view.draw,turn:view.turn,launch:view.launch,leave(){release();pad?.remove();pad=null}};
}
