'use strict';
// Independent drawing layer over the HTML pages. Preserve the suspended
// platform scene and its physics while the reader is open.
const newsActor=(()=>{
  let zone,layer,ctx,hero,active=false,raf=0,last=0,dtRest=0,axis=0,onHand;
  const keys=new Set(),touch=new Map();
  let swing=0,hitCount=0,control='player',wasdFloor;
  const compact=()=>innerWidth<680||innerHeight<475;
  const hasStick=()=>navigator.maxTouchPoints>0||innerWidth<650;
  const leftEdge=()=>hasStick()?119:22;
  const floor=()=>innerHeight- (compact()?14:17);
  const scale=()=>compact()?.56:.76;
  const typing=el=>el?.matches?.('input,textarea,select,[contenteditable=true]');
  function setHandoff(busy){control=busy?'doubao':'player';cancelShot();}
  function release(){keys.clear();axis=0;touch.clear();stick.clear();}
  function jump(){
    if(hero?.on==='base'){hero.vy=-(compact()?370:462);hero.on=null;tone(300,600,.09);}
  }
  let wave=null,flash=null,aim=null;
  function cancelShot(){wave=null;aim=null;swing=0;}
  function attack(x,y,impact=null){
    if(!active||control!=='player'||wave)return false;
    enableAudio();
    const k=scale();
    if(Math.abs(x-hero.x)>3)hero.face=x>hero.x?1:-1;
    const ox=hero.x+hero.face*12*k,oy=hero.y-28*k;
    const dist=Math.hypot(x-ox,y-oy),angle=Math.atan2(y-oy,x-ox);
    aim=Math.atan2(y-oy,Math.abs(x-ox));
    const reach=Math.min(58*k,dist);
    wave={ox,oy,x,y,angle,dist,reach,impact,start:performance.now(),
      duration:60+Math.min(255,(dist-reach)/3.5)};
    swing=.27;hitCount++;tone(590,155,.11);
    return true;
  }
  function paintWave(g,now){
    const w=wave;
    if(w){
      const elapsed=now-w.start;
      const t=clamp((elapsed-60)/Math.max(1,w.duration-60),0,1);
      const d=w.reach+(w.dist-w.reach)*t;
      if(elapsed>=60){
        g.save();g.translate(w.ox,w.oy);g.rotate(w.angle);
        g.shadowColor='#19c4f2';g.shadowBlur=5;
        g.font='bold 14px monospace';g.textAlign='center';g.textBaseline='middle';
        for(let j=0;j<14;j++){
          g.globalAlpha=(14-j)/15;g.fillStyle='#00648e';
          if(d-j*8>w.reach)g.fillText('>:=+.'[j%5],d-j*8,Math.sin(j*3)*3);
        }
        for(let j=-4;j<=4;j++){
          g.globalAlpha=1-Math.abs(j)*.12;g.fillStyle=j%2?'#006493':'#009cc7';
          g.fillText(j>0?'/':j<0?'\\':'>',d-j*j,6*j);
        }
        g.restore();
      }
      if(elapsed>=w.duration){
        wave=null;
        const hit=w.impact?w.impact(w.x,w.y):false;
        if(hit){flash={x:w.x,y:w.y,start:now};tone(880,1440,.068);}
      }
    }
    if(flash){
      const u=(now-flash.start)/225;
      if(u>=1){flash=null;return;}
      g.save();g.translate(flash.x,flash.y);g.globalAlpha=1-u;
      g.font='bold 15px monospace';g.textAlign='center';g.fillStyle='#037bb1';
      for(let i=0;i<15;i++){
        const a=i*2.4,r=(9+u*34)*(1+i%4*.21);
        g.fillText('*./+'[i%4],Math.cos(a)*r,Math.sin(a)*r+u*u*12);
      }
      g.restore();
    }
  }
  const stick=makeStick(v=>axis=v,jump,()=>{if(hero)hero.vy=630;});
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
    const dir=axis||Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    if(dir&&!swing&&!wave)h.face=Math.sign(dir);
    h.vx+=clamp(dir*clamp(innerWidth*.62,210,420)-h.vx,-62,62);
    h.x=clamp(h.x+t*h.vx,leftEdge(),innerWidth-20);
    if(!h.on){
      h.vy+=1340*t;h.y+=h.vy*t;
      if(h.y>=floor()){h.on='base';h.y=floor();h.vy=0;}
    }
    if(swing>0)swing=Math.max(0,swing-t);
    tabCursor.step(h);
  }
  function paint(){
    const g=ctx,h=hero,k=scale();
    g.clearRect(0,0,innerWidth,innerHeight);
    g.fillStyle='#d7dfe8';g.fillRect(0,floor(),innerWidth,1);
    tabCursor.render(g,k);
    const dir=h.face;
    const angle=swing?(aim??0)+clamp((.21-swing)*13,-.85,.55):-.47;
    g.save();g.translate(h.x+dir*12*k,h.y-28*k);
    g.scale(k*dir,k);g.rotate(angle);
    if(control==='player'){
      asciiSword(swing?74:49,performance.now()/1000,{attack:swing>0,ctx:g});
      if(swing){
        g.fillStyle='#078796';g.font='bold 12px monospace';
        for(let i=0;i<17;i++)g.fillText('+*.-'[i%4],68*Math.cos(i*.071),-68*Math.sin(i*.071));
      }
    }
    g.restore();onHand={x:h.x+dir*k*55,y:h.y-46*k};
    if(navigator.maxTouchPoints||W<650)stick.draw(g);
    paintWave(g,performance.now());
  }
  function loop(now){
    if(!active)return;
    dtRest+=Math.min(.08,(now-last)/1000);last=now;
    while(dtRest>=1/60){tick();dtRest-=1/60;}
    paint();raf=requestAnimationFrame(loop);
  }
  function start(drop=true){
    if(!active){
      layer=document.createElement('canvas');layer.className='news-actor';layer.ariaHidden='true';
      document.body.append(layer);ctx=layer.getContext('2d');
      if(hasStick()){
        zone=document.createElement('div');zone.className='news-stick-zone';
        zone.ariaHidden='true';document.body.append(zone);
      }
      active=true;last=performance.now();wasdFloor=floor();
      hero={x:Math.max(leftEdge()+6,(innerWidth-1080)/2-34),y:floor(),vx:0,vy:0,on:'base',face:1,cast:0};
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
    cancelShot();flash=null;release();cancelAnimationFrame(raf);
    layer.remove();zone?.remove();zone=null;active=false;control='player';tabCursor.init();
  }
  function key(e){
    if(!active||typing(e.target)||e.ctrlKey||e.altKey||e.metaKey)return;
    if(!['KeyA','KeyD','Space','KeyS'].includes(e.code))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    enableAudio();
    if(e.code==='Space')jump();
    else if(e.code==='KeyS'&&!hero.on)hero.vy=700;
    else keys.add(e.code);
  }
  window.addEventListener('keydown',key,true);
  window.addEventListener('keyup',e=>keys.delete(e.code),true);
  window.addEventListener('blur',release);
  window.addEventListener('resize',fit);
  window.addEventListener('pointerdown',e=>{
    if(!active||control!=='player'||typing(e.target))return;
    if(e.pointerType==='touch'&&stick.start(e)){
      touch.set(e.pointerId,true);e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(newsLevel.aimFromHero(e))return;
    if(e.target.closest('button,a,.story-reader,nav,form,video,.toolbar,.tabbar,.db-side,.db-compose,.story-toolbar,.story-ref,.db-messages,dialog,[role=button]'))return;
    if(e.button===0){enableAudio();if(e.pointerType==='touch'&&e.clientY>innerHeight-98)jump();else attack(e.clientX,e.clientY);}
  },true);
  window.addEventListener('pointermove',e=>{
    if(active&&touch.has(e.pointerId)){e.preventDefault();e.stopImmediatePropagation();stick.move(e);}
  },{capture:true,passive:false});
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{
    if(active&&touch.delete(e.pointerId)){stick.end(e);e.stopImmediatePropagation();}
  },true);
  return {start,stop,release,attack,cancelShot,setHandoff,get active(){return active;},get hand(){return onHand;},
    get x(){return hero?.x;},get info(){return active?{x:hero.x,y:hero.y,on:hero.on,control,hitCount,projectile:wave?{x:wave.x,y:wave.y,ox:wave.ox,oy:wave.oy}:null}:null;}};
})();
