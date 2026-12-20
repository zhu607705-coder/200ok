'use strict';
// Independent drawing layer over the HTML pages. Preserve the suspended
// platform scene and its physics while the reader is open.
const newsActor=(()=>{
  let zone,layer,ctx,hero,active=false,raf=0,last=0,dtRest=0,axis=0,onHand;
  const keys=new Set(),touch=new Map(),buffer=attackBuffer();
  let hitCount=0,control='player',wasdFloor;
  const compact=()=>innerWidth<680||innerHeight<475;
  const hasStick=()=>navigator.maxTouchPoints>0||innerWidth<650;
  const leftEdge=()=>hasStick()?119:22;
  const floor=()=>innerHeight- (compact()?14:17);
  const scale=()=>innerHeight<475?.56:compact()?.72:.90;
  const typing=el=>el?.matches?.('input,textarea,select,[contenteditable=true]');
  function setHandoff(busy){control=busy?'doubao':'player';cancelShot();}
  function release(){iaido.cancel(hero);charge=null;keys.clear();axis=0;touch.clear();stick.clear();buffer.clear();if(hero)hero.jumpBuffer=0}
  function jump(){
    if(!hero)return;
    if(hero.on!=='base'){hero.jumpBuffer=6;return}
    hero.jumpBuffer=0;hero.vy=-(compact()?370:462);hero.on=null;fx.emit('jump',hero.x,hero.y,hero.face);
  }
  let wave=null,aim=null,charge=null,time=0,freeze=0;
  const power=()=>charge===null?0:clamp((time-charge)/HOLD,0,1);
  const pose=target=>cursorBladePose(hero,scale(),time,target,charge===null?null:focusPoint());
  const fx=createBladeFx({scale,floor,power,pose,charging:()=>charge!==null});
  const focusPoint=()=>aim||{x:hero.x+hero.face*innerWidth,y:hero.y-36*scale()};
  function cancelShot(){
    buffer.clear();
    if(wave?.trace)fx.end(wave.trace,'fade');
    wave=null;charge=null;
    if(hero){hero.cast=0;hero.diving=false;hero.slashStyle=null;}
  }
  function leapDown(){
    if(!active||control!=='player'||hero.on||hero.diving)return;
    cancelShot();hero.diving=true;hero.vy=710;
    fx.emit('slash',hero.x,hero.y-25*scale(),hero.face,1);
  }
  function attack(x,y,impact=null,kind='wave'){
    if(!active||control!=='player'||wave||hero.diving)return false;
    enableAudio();
    const h=hero,k=scale(),hot=power()===1;
    charge=null;
    const near=kind==='melee'||(kind==='auto'&&Math.hypot(x-h.x,y-h.y+30*k)<82*k);
    const tip=pose({x,y});
    h.face=tip.face;h.melee=near;
    if(near){h.comboSwing=time-(h.lastCut??-1)<.6&&h.comboSwing===false;h.lastCut=time}
    h.slashStyle=near?(y<tip.handY-42*k?'slashUp':h.comboSwing?'slash2':'slash1'):'castWave';
    h.cast=h.castDuration=near?.30:.24;
    h.lastAim={x,y};
    const local=Math.atan2(y-tip.handY,tip.face*(x-tip.handX));
    h.arcAngle=local;hitCount++;
    fx.emit('slash',tip.handX,tip.handY,h.face,local/(Math.PI/2));
    const dx=x-tip.handX,dy=y-tip.handY;
    const dist=Math.hypot(dx,dy),reach=Math.min(dist,56*k);
    const ox=tip.handX+reach*Math.cos(tip.angle),oy=tip.handY+reach*Math.sin(tip.angle);
    wave={x,y,ox,oy,impact,start:performance.now(),duration:near?85:65+Math.min(255,(dist-reach)/3.5)};
    if(!near){
      wave.trace={x:ox,y:oy,vx:dx,vy:dy,power:hot?1:0};
      fx.begin(wave.trace);
    }
    tabCursor.step(h);
    return true;
  }
  function travel(now){
    const w=wave;if(!w)return;
    const t=clamp((now-w.start-65)/Math.max(1,w.duration-65),0,1);
    if(w.trace){
      w.trace.x=w.ox+(w.x-w.ox)*t;w.trace.y=w.oy+(w.y-w.oy)*t;
      fx.sample(w.trace)
    }
    if(t<1)return;
    wave=null;
    const hit=w.impact?.(w.x,w.y);
    if(w.trace)fx.end(w.trace,hit?'hit':'fade');
    if(hit){
      fx.emit('hit',w.x,w.y);
      freeze=.035;
    }
  }
  function drawWeapon(g,h,k){
    const a=pose(),hot=power()===1;
    onHand={x:a.x,y:a.y};
    if(control!=='player')return;
    if(charge!==null){
      const goal=focusPoint();
      g.save();g.strokeStyle=hot?'#ce4d00':'#0085ac';g.setLineDash([2,8]);g.lineWidth=2;
      g.beginPath();g.moveTo(a.x,a.y);g.lineTo(goal.x,goal.y);g.stroke();
      g.setLineDash([]);g.beginPath();g.arc(a.x,a.y,11+6*power(),-Math.PI/2,Math.PI*2*power()-Math.PI/2);g.stroke();g.restore();
    }
    drawCursorWeapon(g,h,k,time,{anchor:a,hot,charge:charge===null?null:power(),
      style:h.diving?'slashDown':h.cast>0?h.slashStyle:'idle',
      progress:tabCursor.progress,rotation:h.diving?Math.PI/2:h.arcAngle});
  }
  const stick=makeStick(v=>axis=v,jump,leapDown);
  function fit(){
    if(!active)return;
    const ratio=Math.min(2,devicePixelRatio||1);
    layer.width=Math.round(innerWidth*ratio);
    layer.height=Math.round(innerHeight*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    hero.x=clamp(hero.x,leftEdge(),innerWidth-23);
    if(hero.on)hero.y=floor();
    else hero.y+=floor()-wasdFloor;
    wasdFloor=floor();
    tabCursor.init(hero);
  }
  function tick(){
    const t=1/60,h=hero;
    if(freeze>0){freeze-=t;return}
    time+=t;iaido.tick(h,tone);fx.step();
    h.winding=power();
    if(h.jumpBuffer>0){
      if(h.on)jump();
      else h.jumpBuffer--;
    }
    const dir=axis||Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    if(charge!==null)h.face=focusPoint().x>=h.x?1:-1;
    else if(dir&&!h.cast&&!wave)h.face=Math.sign(dir);
    if(h.on&&Math.abs(h.vx)>105&&Math.sign(h.vx)!==Math.sign(dir)&&!h.braking){
      h.braking=true;fx.emit('brake',h.x,h.y,Math.sign(h.vx));
    }
    if(Math.abs(h.vx)<70||dir*h.vx>0)h.braking=false;
    h.vx+=clamp(dir*clamp(innerWidth*.62,210,412)-h.vx,-62,62);
    h.x=clamp(h.x+t*h.vx,leftEdge(),innerWidth-20);
    if(dir&&h.on&&Math.round(time*60)%5===0)fx.emit('foot',h.x,h.y,dir);
    if(!h.on){
      h.vy+=1340*t;h.y+=h.vy*t;
      if(h.y>=floor()){
        h.on='base';h.y=floor();fx.emit(h.diving?'slam':'land',h.x,h.y,h.face,clamp(h.vy/880,0,1));
        h.vy=0;h.diving=false;
      }
    }
    h.cast=Math.max(0,h.cast-t);
    buffer.tick(t,()=>h.cast<=1e-6&&!wave);
    tabCursor.step(h);
  }
  function paint(){
    const g=ctx,h=hero,k=scale();
    g.clearRect(0,0,innerWidth,innerHeight);
    g.fillStyle='#d7dfe8';g.fillRect(0,floor(),innerWidth,1);
    g.save();g.fillStyle='#19263b26';g.beginPath();g.ellipse(h.x,floor(),18*k,2*k,0,0,Math.PI*2);g.fill();g.restore();
    g.save();g.translate(h.x,h.y-31*k);g.scale(k,k);
    const aura=g.createRadialGradient(0,0,10,0,0,55);
    aura.addColorStop(0,'#ffffffef');aura.addColorStop(1,'#ffffff00');
    g.fillStyle=aura;g.fillRect(-55,-55,110,110);g.restore();
    tabCursor.render(g,k);drawWeapon(g,h,k);fx.draw(g);
    if(hasStick())stick.draw(g);
  }
  function loop(now){
    if(!active)return;
    dtRest+=Math.min(.08,(now-last)/1000);last=now;
    while(dtRest>=1/60){tick();dtRest-=1/60;}
    travel(now);paint();raf=requestAnimationFrame(loop);
  }
  function start(drop=true){
    if(!active){
      layer=document.createElement('canvas');layer.className='news-actor';layer.ariaHidden='true';
      document.body.append(layer);ctx=layer.getContext('2d');
      if(hasStick()){
        zone=document.createElement('div');zone.className='news-stick-zone';
        zone.ariaHidden='true';document.body.append(zone);
      }
      active=true;aim=null;freeze=dtRest=time=0;last=performance.now();wasdFloor=floor();
      hero={x:Math.max(leftEdge()+6,(innerWidth-1080)/2-34),y:floor(),vx:0,vy:0,on:'base',face:1,cast:0};
      if(siteUI.active==='doubao'&&!compact()){
        const edge=document.querySelector('.doubao:not([hidden]) .db-side')?.getBoundingClientRect().right;
        if(edge)hero.x=edge+34;
      }
      fit();raf=requestAnimationFrame(loop);
    }
    cancelShot();
    if(drop){
      hero.y=floor()-Math.min(130,innerHeight*.22);
      hero.vy=0;hero.on=null;
    }
    paint();
  }
  function stop(){
    if(!active)return;
    cancelShot();fx.clear();release();cancelAnimationFrame(raf);
    layer.remove();zone?.remove();zone=null;active=false;control='player';tabCursor.init();
  }
  function key(e){
    if(!active||typing(e.target)||e.ctrlKey||e.altKey||e.metaKey)return;
    if(!['KeyA','KeyD','Space','KeyS','KeyJ','KeyK','KeyW'].includes(e.code)||e.isComposing)return;
    if(control!=='player'&&!['Space','KeyA','KeyD'].includes(e.code))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    enableAudio();
    if(e.code==='Space')jump();
    else if(e.code==='KeyS'&&!hero.on)leapDown();
    else if(e.code==='KeyJ'){
      if(keys.has('KeyS')&&!hero.on){leapDown();return}
      if(hero.diving||wave&&hero.cast<=0)return;
      const up=keys.has('KeyW'),dir=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))||hero.face;
      if(iaido.single&&!up){iaido.begin(hero,dir);return}
      buffer.press(hero.cast,()=>{
        if(wave||hero.diving||control!=='player'||typing(document.activeElement))return;
        const k=scale();
        const target={x:hero.x+(up?0:dir*72*k),y:hero.y-(up?106:32)*k};
        if(!newsLevel.strikeAt(target,true))attack(target.x,target.y,null,'melee')
      });
    }
    else if(e.code==='KeyK'){if(!wave&&!hero.diving)charge=time}
    else keys.add(e.code);
  }
  window.addEventListener('keydown',key,true);
  window.addEventListener('keyup',e=>{
    keys.delete(e.code);
    if(e.code==='KeyJ'&&active&&hero.iai){
      const dir=hero.iai.face;
      if(!typing(e.target)&&control==='player'&&iaido.release(hero,tone)){
        const target={x:hero.x+dir*(72+62*iaido.bonus(hero))*scale(),y:hero.y-32*scale()};
        if(!newsLevel.strikeAt(target,true))attack(target.x,target.y,null,'melee')
      }
      return
    }
    if(e.code!=='KeyK'||charge===null)return;
    if(!active||typing(e.target)||control!=='player'){charge=null;return}
    const target=focusPoint();
    if(!newsLevel.strikeAt(target))attack(target.x,target.y);
    charge=null;
  },true);
  window.addEventListener('blur',release);
  window.addEventListener('focusin',e=>{if(active&&typing(e.target))release()});
  window.addEventListener('resize',fit);
  window.addEventListener('pointerdown',e=>{
    if(!active||control!=='player'||typing(e.target))return;
    if(e.target.closest('.db-menu,.db-editor,.db-shade,.db-tools,.db-side'))return;
    if(e.pointerType==='touch'&&stick.start(e)){
      touch.set(e.pointerId,true);e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(newsLevel.aimFromHero(e))return;
    if(e.target.closest('button,a,.story-reader,nav,form,video,.toolbar,.tabbar,.db-side,.db-compose,.story-toolbar,.story-ref,.db-messages,dialog,[role=button]'))return;
    if(e.button===0){enableAudio();if(e.pointerType==='touch'&&e.clientY>innerHeight-98)jump();else attack(e.clientX,e.clientY);}
  },true);
  window.addEventListener('pointermove',e=>{
    if(active&&control==='player'&&e.pointerType!=='touch')aim={x:e.clientX,y:e.clientY};
    if(active&&touch.has(e.pointerId)){e.preventDefault();e.stopImmediatePropagation();stick.move(e);}
  },{capture:true,passive:false});
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{
    if(active&&touch.delete(e.pointerId)){stick.end(e);e.stopImmediatePropagation();}
  },true);
  return {start,stop,release,attack,cancelShot,setHandoff,get active(){return active;},get hand(){return onHand;},
    get x(){return hero?.x;},get info(){return active?{x:hero.x,y:hero.y,on:hero.on,control,hitCount,pose:tabCursor.pose(),effects:fx.state(),diving:hero.diving,projectile:wave?{x:wave.x,y:wave.y,ox:wave.ox,oy:wave.oy}:null}:null;}};
})();
