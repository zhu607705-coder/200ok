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
  function setHandoff(busy){control=busy?'doubao':'player';swing=0;}
  function release(){keys.clear();axis=0;touch.clear();stick.clear();}
  function jump(){
    if(hero?.on==='base'){hero.vy=-(compact()?370:462);hero.on=null;tone(300,600,.09);}
  }
  function attack(x){
    if(!active||control!=='player'||swing>0)return;
    if(Math.abs(x-hero.x)>3)hero.face=x>hero.x?1:-1;
    swing=.29;hitCount++;tone(590,155,.11);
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
    if(dir&&!swing)h.face=Math.sign(dir);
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
    const angle=swing?-1.1+1.98*clamp((.29-swing)/.16,0,1):-.47;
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
    if(drop){
      hero.y=floor()-Math.min(130,innerHeight*.22);
      hero.vy=0;hero.on=null;
    }
    paint();
  }
  function stop(){
    if(!active)return;
    release();cancelAnimationFrame(raf);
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
    if(e.target.closest('button,a,.story-reader,nav,form,video,.toolbar,.tabbar,.db-side,.db-compose,.story-toolbar,.story-ref,.db-messages,dialog,[role=button]'))return;
    if(e.button===0){enableAudio();if(e.pointerType==='touch'&&e.clientY>innerHeight-98)jump();else attack(e.clientX);}
  },true);
  window.addEventListener('pointermove',e=>{
    if(active&&touch.has(e.pointerId)){e.preventDefault();e.stopImmediatePropagation();stick.move(e);}
  },{capture:true,passive:false});
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{
    if(active&&touch.delete(e.pointerId)){stick.end(e);e.stopImmediatePropagation();}
  },true);
  return {start,stop,release,setHandoff,get active(){return active;},get hand(){return onHand;},
    get x(){return hero?.x;},get info(){return active?{x:hero.x,y:hero.y,on:hero.on,control,hitCount}:null;}};
})();
