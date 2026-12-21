'use strict';

// One film clock for the store preview, the floating player and the live page.
// The passenger has a separate 60 Hz clock, even when the film is paused.
const tripRail=404,tripDuration=12;
function createTripPlayer(hud,model,paint,initial,open){
  const el=document.createElement('div');
  el.className='trip-player';
  el.setAttribute('role','group');
  el.setAttribute('aria-label','钱江体验店 · 滨江试驾');
  const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
  el.innerHTML=`
    <canvas class="trip-film" width="896" height="462" aria-label="夕阳下的滨江试驾"></canvas>
    <div class="trip-controls">
      <output hidden></output>
      <input type="range" min="0" max="12" step="0.01" aria-label="视频进度">
      <button type="button" data-play></button><time></time>
      <button type="button" data-volume></button>
      <button type="button" data-watch hidden>在抖音中打开 ${icon('M9 5H4V20H19V15M11 13L20 4M12 4H20V12')}</button>
    </div>
    <button type="button" data-rider aria-label="跳进视频"><canvas width="180" height="200"></canvas></button>`;
  const get=s=>el.querySelector(s),bar=get('input'),time=get('time'),play=get('[data-play]');
  const tooltip=get('output'),volume=get('[data-volume]'),watch=get('[data-watch]'),rider=get('[data-rider]');
  const surface=get('.trip-film'),poster=document.createElement('canvas');
  const strip=initial?document.createElement('canvas'):surface;
  if(initial){
    strip.width=surface.width*2;strip.height=surface.height;
    poster.width=surface.width;poster.height=surface.height;
    poster.className='trip-poster';poster.setAttribute('aria-hidden','true');
  }
  const ctx=strip.getContext('2d'),ink=get('[data-rider] canvas').getContext('2d');
  ctx.scale(.7,.7);ctx.lineCap=ctx.lineJoin='round';
  const film=createDriveOutro({t:0,status:()=>({paint})},hud,
    {coupon:true,panorama:!!initial,luxury:model===carFleet.saloon.model},true,canvasInk(ctx));
  film.destroy();
  const keys=new Set(),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let position=initial?.position??1,playing=initial?.playing??!reduced,muted=initial?.muted??true;
  let roof=film.seek(position),t=0,lag=0,velocity=0,drag=null,scrub=false;
  let engine,wind,volumeNode,pan,lastPaint=-1,air=initial?.air,active=true;
  let choseVolume=initial?.choseVolume??false,grip=null,joined=false;
  const p={id:1,x:485,y:0,face:1,on:'rim',burst:0,hurt:0,land:0,brake:0,stun:0,
    slash:0,castPose:0,vx:0,vy:0,scale:.43,...initial?.actor};
  p.px=p.x;p.py=p.y;
  arenaRig.init(p);arenaRig.step(p,0);
  const stamp=n=>'0:'+String(Math.floor(n)).padStart(2,'0');
  function audioLevel(){
    if(!engine)return;
    const at=audio.currentTime;
    const audible=active&&playing&&!muted&&!scrub&&!document.hidden;
    volumeNode.gain.setTargetAtTime(audible?(p.on==='rim'?.012:.047):0,at,.07);
    engine.frequency.setTargetAtTime(68+Math.sin(position*Math.PI/6)*12,at,.05);
    pan.pan.setTargetAtTime(clamp(joined?roof.x/1280:(roof.x-640)/510,-1,1),at,.06);
  }
  function sound(){
    enableAudio();
    if(!audio||engine||!audio.createStereoPanner)return;
    engine=audio.createOscillator();engine.type='sine';
    // Diffuse road noise under the engine, on the same pan and gain envelope.
    const noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    wind=audio.createBufferSource();wind.buffer=noise;wind.loop=true;
    const filter=audio.createBiquadFilter();
    filter.type='lowpass';filter.frequency.value=520;
    wind.connect(filter);
    volumeNode=audio.createGain();volumeNode.gain.value=0;
    pan=audio.createStereoPanner();
    engine.connect(volumeNode).connect(pan).connect(audio.destination);
    filter.connect(volumeNode);
    wind.start();engine.start();audioLevel();
  }
  function controls(){
    play.innerHTML=icon(playing?'M8 5V19M16 5V19':'M6 4L20 12L6 20Z');
    play.title=playing?'暂停':'播放';
    play.setAttribute('aria-label',play.title);
    volume.innerHTML=icon('M3 9H7L12 5V19L7 15H3Z'+(muted?'M16 10L21 15M21 10L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19'));
    volume.title=muted?'打开声音':'静音';
    volume.setAttribute('aria-label',volume.title);
    el.classList.toggle('paused',!playing);
    audioLevel();
  }
  function seek(value){
    const old=roof;
    position=value;roof=film.seek(value,joined);
    if(p.on==='roof'){p.x+=roof.x-old.x;p.y=roof.y}
    bar.value=String(value);
    bar.style.setProperty('--played',value/12*100+'%');
    const stampText=stamp(value)+' / 0:12';
    if(time.textContent!==stampText)time.textContent=stampText;
  }
  // When the matching halves meet, the playhead spans the entire shot.
  // Keep the car exactly under its passenger as the controls expand.
  function join(){
    if(joined)return;
    joined=true;playing=false;lastPaint=-1;
    el.classList.add('joined');
    seek((roof.x+548*.045+1280)*tripDuration/2560);
    controls();
  }
  function toggle(){
    if(joined&&!playing&&position>=tripDuration)seek(6);
    playing=!playing;controls();
  }
  play.onclick=toggle;
  watch.onclick=()=>{
    const {x,y,width,height}=el.getBoundingClientRect();
    open?.({...snapshot(),bounds:{x,y,width,height}});
  };
  volume.onclick=()=>{choseVolume=true;muted=!muted;if(!muted)sound();controls()};
  function trackTime(e){
    const r=bar.getBoundingClientRect();
    const along=r.height>r.width?e.clientY-r.y:e.clientX-r.x;
    const fraction=clamp((along-5)/(Math.max(r.width,r.height)-10),0,1);
    const seconds=fraction*tripDuration;
    const value=joined&&Math.abs(seconds-3)<.18?3:seconds;
    if(joined){
      tooltip.hidden=false;tooltip.textContent='0'+stamp(value);
      tooltip.style.left=clamp(fraction*100,6,94)+'%';
    }
    return {along,value};
  }
  function seekTrack(e){
    const {along,value}=trackTime(e);
    if(Math.abs(along-grip.start)>4)grip.pulled=true;
    if(joined&&!grip.pulled)return;
    if(joined&&playing){playing=false;controls()}
    seek(value);
    draw();
  }
  bar.onpointerdown=e=>{
    if(grip||e.button!==0)return;
    e.preventDefault();bar.setPointerCapture(e.pointerId);
    const r=bar.getBoundingClientRect();
    grip={id:e.pointerId,start:r.height>r.width?e.clientY-r.y:e.clientX-r.x};
    scrub=true;audioLevel();seekTrack(e);
  };
  bar.onpointermove=e=>{
    if(grip?.id===e.pointerId)seekTrack(e);
    else if(joined&&!grip)trackTime(e);
  };
  bar.onpointerleave=()=>{if(!grip)tooltip.hidden=true};
  bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=e=>{
    if(grip?.id!==e.pointerId)return;
    if(e.type==='pointerup')seekTrack(e);
    const rewound=joined&&grip.pulled&&e.type==='pointerup';
    grip=null;scrub=false;tooltip.hidden=true;bar.blur();audioLevel();
    if(rewound)player.onSeekEnd?.();
  };
  bar.oninput=()=>{
    if(grip)return;
    if(joined){playing=false;controls()}
    seek(+bar.value);draw();
    if(joined)player.onSeekEnd?.();
  };
  function jump(){
    if(air||p.x>1280)return;
    const drop=p.on==='rim';
    air={start:p.x,y:p.y,u:0,drop,toRoof:!!initial||drop||p.on==='road'&&Math.abs(roof.x-p.x)<310};
    if(drop&&!initial&&muted&&!choseVolume){muted=false;sound();controls()}
    p.on=null;
  }
  rider.onclick=e=>{if(e.detail===0)jump()};
  function key(e){
    const code=e.code;
    if(e.ctrlKey||e.altKey||e.metaKey)return false;
    if(joined&&e.target===bar&&['Home','End','ArrowRight','ArrowLeft'].includes(code)){
      if(e.type==='keydown'){
        playing=false;controls();
        seek(code==='Home'?0:code==='End'?12:clamp(position+(code==='ArrowLeft'?-1:1)*.5,0,12));
      }else player.onSeekEnd?.();
      return true;
    }
    if(e.target===bar&&['ArrowRight','ArrowLeft'].includes(code)&&bar.matches(':focus-visible'))return false;
    if(initial&&code==='Enter'&&e.target!==play&&e.target!==volume){
      if(e.type==='keydown'&&!e.repeat)joined?toggle():player.returnToVideo?.();
      return true;
    }
    if(!['KeyA','KeyD','ArrowRight','ArrowLeft','Space','ArrowDown','KeyS','KeyW','ArrowUp'].includes(code))return false;
    if(e.type==='keyup'){
      keys.delete(code);
      if(joined&&(code==='ArrowLeft'||code==='KeyA'))player.onSeekEnd?.();
    }
    else if(!e.repeat){
      keys.add(code);
      if(!['KeyA','KeyD','ArrowRight','ArrowLeft'].includes(code))jump();
    }
    return true;
  }
  // Pointer capture keeps a window drag separate from a click or a scrub.
  poster.onpointerdown=surface.onpointerdown=rider.onpointerdown=e=>{
    if(e.button!==0||drag||grip||e.currentTarget===poster&&!joined)return;
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,dx:0,rider:e.currentTarget===rider};
    player.startDrag?.();
  };
  poster.onpointermove=surface.onpointermove=rider.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||!player.move)return;
    if(joined){
      const r=bar.getBoundingClientRect();
      const along=r.height>r.width?e.clientY-drag.y:e.clientX-drag.x;
      if(!drag.moved&&Math.abs(along)<5)return;
      drag.moved=true;playing=false;
      if(drag.time==null){drag.time=position;controls()}
      seek(clamp(drag.time+along*12/Math.max(r.width,r.height),0,12));draw();
      return;
    }
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(x,y)<5)return;
    drag.moved=true;el.classList.add('moving');
    const dx=player.move(x,y);
    if(!reduced)lag=clamp(lag-(dx-drag.dx)*.42,-14,14);
    drag.dx=dx;draw();
  };
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(e.type==='pointerup'){
      if(drag.moved){
        if(joined)player.onSeekEnd?.();
        else player.endDrag?.();
      }
      else if(drag.rider)jump();
      else toggle();
    }
    drag=null;el.classList.remove('moving');
  }
  for(const target of [surface,rider,poster]){
    target.onpointerup=target.onpointercancel=target.onlostpointercapture=finish;
  }
  function release(){
    keys.clear();drag=null;grip=null;scrub=false;tooltip.hidden=true;el.classList.remove('moving');
  }
  function tick(){
    t+=1/60;
    p.px=p.x;p.py=p.y;
    if(playing&&!scrub){
      const next=position+1/60;
      if(joined&&next>=tripDuration){
        playing=false;seek(tripDuration);controls();
      }else seek(next%tripDuration);
    }
    const dir=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    if(joined&&dir&&!scrub&&!drag){
      if(playing){playing=false;controls()}
      seek(clamp(position+dir*.105,0,tripDuration));
      if(!position)player.onSeekEnd?.();
    }
    if(dir)p.face=dir;
    velocity=(velocity-lag*.17)*.72;lag+=velocity;
    p.vx=initial?0:dir*235;
    if(air){
      air.u=Math.min(1,air.u+(air.drop?1/33:air.step?1/13:1/28));
      const u=air.u;
      const target=air.toRoof?roof.y:tripRail;
      if(air.toRoof)p.x=air.start+(roof.x-air.start)*u;
      else p.x+=dir*9;
      p.y=air.step?air.y+(target-air.y)*u*u:
        air.y+(target-air.y)*u-(air.drop?106:144)*Math.sin(Math.PI*u);
      if(u>=1){p.on=air.toRoof?'roof':'road';air=null;p.land=.14}
    }else if(initial){
      p.x=roof.x;p.y=roof.y;
    }else{
      p.x+=dir*9;
      if(p.on==='roof'&&Math.abs(p.x-roof.x)>92){
        air={start:p.x,y:p.y,u:0,step:true,toRoof:false};p.on=null;
      }
    }
    if(!initial)p.x=clamp(p.x,40,1240);
    p.vy=(p.y-p.py)*60;p.land=Math.max(0,p.land-1/60);
    if(playing&&!scrub&&p.on==='roof')for(const n of p.cloth)n.vx-=12;
    arenaRig.step(p,t);audioLevel();
  }
  function draw(){
    if(!el.isConnected)return;
    if(position!==lastPaint||t<1){
      film.film();lastPaint=position;
      if(initial){
        const w=surface.width,h=surface.height;
        poster.getContext('2d').drawImage(strip,0,0,w,h,0,0,w,h);
        surface.getContext('2d').drawImage(strip,w,0,w,h,0,0,w,h);
      }
    }
    const feetX=p.x/12.8,feetY=p.y/6.6;
    rider.style.left=feetX+'%';rider.style.top=feetY+'%';
    rider.style.transform='translate(calc(-50% + '+lag+'px), -100%) rotate('+(-lag*.84)+'deg)';
    ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,90,100);
    ink.save();ink.translate(45-p.x,100-p.y);
    const dark=p.on!=='rim'||!!initial;
    ink.shadowBlur=0;
    arenaRig.drawOn(ink,p,dark);ink.restore();
    // Give the tiny glyphs enough weight to read against the moving skyline.
    ink.drawImage(ink.canvas,0,0,90,100);
    ink.drawImage(ink.canvas,0,0,90,100);
    el.classList.toggle('inside',dark);
    rider.setAttribute('aria-label',p.on==='rim'?'跳进视频':'跳跃');
  }
  function snapshot(){
    return {position,playing,muted,choseVolume,air:air&&{...air},actor:{x:p.x,y:p.y,on:p.on,face:p.face}};
  }
  function status(){
    return {time:+position.toFixed(3),playing,roof:{...roof},player:{x:p.x,y:p.y,on:p.on}};
  }
  function destroy(){
    release();el.remove();
    if(engine){engine.stop();wind.stop();engine.disconnect();wind.disconnect();engine=null}
  }
  const player={el,p,watch,draw,tick,key,status,release,destroy,poster,join,
    audible(on){if(active!==on){active=on;audioLevel()}}};
  seek(position);controls();
  if(initial&&p.on!=='roof'){
    // The same leap is available in the voucher view. Anyone still outside
    // the frame boards the car when the original video opens.
    air=null;p.on='rim';jump();
  }
  if(!muted)sound();
  return player;
}

// During checkout the window lives inside the modal, above the phone.
// The visible bars are the hit area, including after scrolling or resizing.
function floatTrip(player,dialog,deals,slot){
  const {el}=player;
  const before=el.getBoundingClientRect();
  let anchor,grab,atTicket=false;
  dialog.append(el);el.classList.add('floating');
  function place(x,y){
    el.style.left=clamp(x,4,innerWidth-el.offsetWidth-4)+'px';
    el.style.top=clamp(y,Math.min(54,innerHeight*.15),innerHeight-el.offsetHeight-5)+'px';
  }
  function arrange(){
    const bars=deals.bars?.getBoundingClientRect();
    const small=innerWidth<790||innerHeight<500;
    atTicket=!!bars;
    const w=Math.min(374,innerWidth*.86,small?(bars||deals.checking||deals.ticket?innerWidth*.66:166):innerWidth*.31,innerHeight*.65);
    el.style.width=w+'px';
    player.watch.hidden=!deals.ticket;
    if(bars){
      place(bars.right-Math.min(w*.36,bars.width*.4),bars.top+bars.height*.5-w*.23);
    }else if(!anchor){
      place(innerWidth-w-20,small?innerHeight-w*.515625-80:innerHeight*.54-w*.25);
    }else place(anchor.x,anchor.y);
  }
  player.startDrag=()=>{grab=el.getBoundingClientRect()};
  player.move=(dx,dy)=>{place(grab.x+dx,grab.y+dy);return el.offsetLeft-grab.x};
  function dropped(){
    const r=el.getBoundingClientRect();
    anchor={x:r.x,y:r.y};
    const b=deals.bars?.getBoundingClientRect();
    if(!b)return;
    const overlapX=Math.min(r.right,b.right)-Math.max(r.left,b.left);
    const overlapY=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
    if(overlapX<=18||overlapY<=12){
      if(overlapX>0&&overlapY>0){
        if(overlapX<=18)place(r.x<b.x?b.left-r.width-2:b.right+2,r.y);
        else place(r.x,r.y<b.y?b.top-r.height-2:b.bottom+2);
        anchor={x:el.offsetLeft,y:el.offsetTop};
      }
      deals.redeem();
    }
  }
  player.endDrag=dropped;
  function update(){
    if(!dialog.open)return;
    const from=el.getBoundingClientRect();
    if(atTicket&&deals.checking&&!anchor){
      // The explicit 'show code' control also clears the cashier's view.
      anchor={x:innerWidth-el.offsetWidth-10,y:innerHeight-el.offsetHeight-76};
    }
    arrange();transition(from);
  }
  let tween;
  function transition(from){
    tween?.cancel();
    if(!from.width||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const after=el.getBoundingClientRect();
    if(Math.hypot(from.x-after.x,from.y-after.y)<1&&Math.abs(from.width-after.width)<1)return;
    tween=el.animate([{transform:'translate('+(from.x-after.x)+'px,'+(from.y-after.y)+'px) scale('+from.width/after.width+')'},{transform:'none'}],
      {duration:290,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
  const cancel=()=>tween?.cancel();
  el.addEventListener('pointerdown',cancel);
  arrange();transition(before);
  window.addEventListener('resize',arrange);
  return {update,close(){
    cancel();el.removeEventListener('pointerdown',cancel);
    window.removeEventListener('resize',arrange);
    player.release();player.move=player.startDrag=player.endDrag=null;
    el.classList.remove('floating');el.removeAttribute('style');player.watch.hidden=!deals.ticket;
    slot.append(el);
  }};
}

function createTicketCrossing(live,hud,ticket){
  const player=createTripPlayer(hud,ticket.model,ticket.paint,ticket.playback);
  const {el,p,poster}=player;
  const stage=document.createElement('div');
  stage.className='trip-stage';
  el.classList.add('floating','in-feed');
  const home=document.createElement('button');
  home.className='trip-home';home.type='button';
  home.setAttribute('aria-label','小窗播放中，返回原视频');
  home.innerHTML='<svg viewBox="0 0 28 22" aria-hidden="true"><path d="M25 9V3H2V20H12"/><rect x="14" y="11" width="12" height="9" rx="1"/></svg>小窗播放中';
  stage.append(home,poster,el);hud.append(stage);
  const width=416,height=width*660/1280;
  const dock={x:138+width,y:159},rest={x:dock.x+64,y:dock.y+121};
  const frame={...rest,w:width,h:height};
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let v,origin,joined=false,settling=false,arriving=true,leap=null,fade=0;
  function carryOver(view){
    const b=ticket.playback?.bounds;
    if(!b||reduced){arriving=false;return}
    const x=view.rot?b.y+b.height/2:b.x+b.width/2;
    const y=view.rot?innerWidth-b.x-b.width/2:b.y+b.height/2;
    frame.x=clamp((x-view.x)/view.sx-width/2,4,1276-width);
    frame.y=clamp((y-view.y)/view.sy-height/2,58,650-height);
  }
  function place(){
    if(!v)return;
    const sx=v.sx,sy=v.sy;
    for(const item of [poster,el,home]){
      item.style.width=width*sx+'px';item.style.height=height*sy+'px';
      item.style.left=(item===el?frame.x:item===poster?dock.x-width:dock.x)*sx+'px';
      item.style.top=(item===el?frame.y:dock.y)*sy+'px';
    }
    el.style.setProperty('--rider-size',Math.min(1.35,sy));
    home.style.fontSize=Math.max(11,sy*15)+'px';
    home.hidden=joined;
  }
  function dockWindow(){
    if(joined||leap)return;
    arriving=false;settling=true;
  }
  player.returnToVideo=home.onclick=dockWindow;
  player.startDrag=()=>{
    arriving=settling=false;
    origin={x:frame.x,y:frame.y};
  };
  player.move=(dx,dy)=>{
    if(!v||joined)return 0;
    const x=(v.rot?dy:dx)/v.sx,y=(v.rot?-dx:dy)/v.sy;
    frame.x=clamp(origin.x+x,0,1280-width);
    frame.y=clamp(origin.y+y,40,654-height);
    const d=Math.hypot(frame.x-dock.x,frame.y-dock.y);
    const pull=clamp(1-d/84,0,1);
    frame.x+=(dock.x-frame.x)*pull;frame.y+=(dock.y-frame.y)*pull;
    place();return (frame.x-origin.x)*v.sx;
  };
  player.endDrag=()=>{
    if(Math.abs(frame.x-dock.x)<155&&Math.abs(frame.y-dock.y)<103)dockWindow();
  };
  function reset(){
    player.release();
    if(!joined){arriving=settling=false;Object.assign(frame,rest)}
  }
  function destroy(){player.destroy();stage.remove()}
  // The right half is the floating player. Rewinding into the original
  // recording leaves the passenger on the page when the film rolls away.
  player.onSeekEnd=()=>{
    if(!joined||leap||p.x>-96)return;
    leap={x:frame.x+p.x*width/1280,y:frame.y+p.y*width/1280,u:0};
    stage.classList.add('leaving');
  };
  function tick(){
    if(leap){
      leap.u=Math.min(1,leap.u+1/34);
      const u=leap.u;
      const x=leap.x+(270-leap.x)*u,y=leap.y+(dock.y+height+8-leap.y)*u-64*Math.sin(Math.PI*u);
      fade=clamp((u-.38)/.62,0,1);
      p.px=p.x;p.py=p.y;p.x=(x-frame.x)*1280/width;p.y=(y-frame.y)*1280/width;
      p.face=leap.x>270?-1:1;p.on=null;p.vx=(p.x-p.px)*60;p.vy=(p.y-p.py)*60;
      arenaRig.step(p,u);
      if(u>=1){
        Object.assign(live.p,{x,px:x,y,py:y,vx:0,vy:260,face:1,on:null});
        arenaRig.init(live.p);arenaRig.step(live.p,live.time);
        ticket.complete();destroy();return true;
      }
      return false;
    }
    if(settling||arriving){
      const target=settling?dock:rest,ease=reduced?1:settling?.30:.14;
      frame.x+=(target.x-frame.x)*ease;frame.y+=(target.y-frame.y)*ease;
      if(Math.hypot(target.x-frame.x,target.y-frame.y)<.6){
        Object.assign(frame,target);
        if(settling){
          player.join();joined=true;settling=false;
          poster.classList.add('joined');
          tone(415,560,.055);
        }
        arriving=false;
      }
    }
    player.tick();return false;
  }
  function draw(view,paused){
    live.draw();
    if(!v)carryOver(view);
    v=view;
    player.audible(!paused&&!leap);
    stage.style.cssText='left:'+v.x+'px;top:'+v.y+'px;width:'+1280*v.sx+'px;height:'+660*v.sy+'px';
    c.save();
    c.globalAlpha=1-fade;
    box(130,146,850,304,0,'#161823');
    label('钱江三桥，傍晚六点半',138,398,17,'#f9f9fa','left',650);
    label('@滨江试驾中心   ·   杭州',138,426,14,'#a2a3ad','left',400);
    if(joined){
      line(368,394,368,429,'#ffffff24',1);
      c.save();c.beginPath();c.arc(411,412,17,0,Math.PI*2);c.clip();
      c.drawImage(poster,584,30,314,314,394,395,34,34);c.restore();
      label('热评',441,399,13,'#aaaab3','left',500);
      label('00:03',440,424,15,'#aec5ff','left',600,mono);
      label('倒回去看，车顶上是不是站了个人？？',500,424,16,'#ecedf1','left',500);
    }
    c.restore();
    if(leap){
      poster.style.opacity=1-fade;el.style.setProperty('--movie-alpha',1-fade);
    }
    place();player.draw();
  }
  return {draw,tick,key:e=>leap?true:player.key(e),reset,destroy,
    release(){player.release();player.audible(false)},
    status:()=>({phase:leap?'exit':joined?'replay':'picture',snapped:joined,redeemed:true,frame:{...frame},dock:{...dock},model:ticket.model,...player.status()})};
}
