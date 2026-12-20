'use strict';
// Fifth stop uses the same canvas, frame clock, cursor rig and sound context.
const networkControls=(()=>{
  const pointers=new Map();
  const stick=makeStick(v=>drag=v,()=>valley.act('jump'),()=>valley.act('dive'));
  const actions={KeyA:'left',ArrowLeft:'left',ArrowRight:'right',KeyD:'right',KeyS:'dive',ArrowDown:'dive',KeyW:'up',ArrowUp:'up',Space:'jump',KeyJ:'attack',KeyK:'strong'};
  const nightKeys={...actions,KeyK:'wave',KeyL:'guard',KeyE:'execute',KeyQ:'heal',
    ShiftLeft:'roll',ShiftRight:'roll',Enter:'enter',Escape:'pause',KeyP:'pause',KeyH:'pause',KeyR:'restart'};
  function clear(){
    stick.clear();pointers.clear();pressed.clear();drag=0;
    if(valley.active){valley.data.charge=null;valley.clearBuffer();valley.duel?.release()}
  }
  function enter(key='offline'){
    clear();canvas.style.cursor='';valley.start(key);draw();
  }
  function active(){
    return valley.active&&!siteUI.active;
  }
  function route(){
    const key=location.hash.slice(1)||(document.body.dataset.story==='longnight'?'dino-hard':'');
    if(['offline','feishu',...nightLinks].includes(key)&&!siteUI.active)enter(key);
    else if(valley.active){clear();valley.leave();}
  }
  function select(key){
    history.replaceState(null,'',location.pathname+location.search+'#'+key);
    enter(key);
  }
  function action(key){
    if(key==='home'){select('offline');return}
    if(key==='pause'||key==='restart')clear();
    valley.duel?.press(key);
  }
  function keydown(e){
    if(!active()||e.altKey||e.ctrlKey||e.metaKey)return;
    e.stopImmediatePropagation();
    if(valley.duel){
      const key=nightKeys[e.code];if(!key)return;
      e.preventDefault();
      if(!e.repeat){enableAudio();action(key)}
      return;
    }
    if(e.code==='KeyH'&&nightArt.entry()){
      e.preventDefault();if(!e.repeat){enableAudio();select('dino-hard')}
      return;
    }
    const name=actions[e.code];
    if(!name&&e.code!=='Escape')return;
    e.preventDefault();if(e.repeat)return;
    if(e.code==='Escape'){clear();valley.leave();return;}
    enableAudio();
    if(name==='left'||name==='right'||name==='up')pressed.add(name);
    else if(name==='strong')valley.act('attack',true);
    else valley.act(name);
  }
  function up(e){
    if(!active())return;
    if(valley.duel){valley.duel.up(nightKeys[e.code]);e.stopImmediatePropagation();return}
    pressed.delete(actions[e.code]);
  }
  function press(e){
    if(siteUI.active)return;
    const x=e.offsetX,y=e.offsetY;
    if(!valley.active)return;
    e.stopImmediatePropagation();e.preventDefault();enableAudio();
    if(y<layout.shell){
      const nav=navAt(x,y);
      if(nav===0||x>W-33){clear();valley.leave();}
      else if(nav===2)enter(valley.duel?'dino-hard':valley.data.stage==='feishu'?'feishu':'offline');
      else if(Math.abs(x-W+58)<19)valley.toggleSound();
      return;
    }
    const hit=nightArt.atPoint(x,y);
    if(hit==='challenge'){select('dino-hard');return}
    canvas.setPointerCapture(e.pointerId);
    if(valley.duel){
      const ready=valley.duel.s.mode==='ready',live=valley.duel.s.mode==='live';
      if(!hit&&(live||ready)&&stick.start(e)){
        if(ready)action('enter');
        return;
      }
      const key=hit||(!live&&!ready?null:e.button===2?'wave':e.pointerType==='touch'?'jump':'attack');
      if(key){
        action(key);
        if(valley.duel&&!['pause','restart','enter'].includes(key))pointers.set(e.pointerId,{key,duel:true});
      }
      return;
    }
    if(stick.start(e))return;
    const a=valley.data,q=a.hero;
    const u=550+(x-W/2)/valley.ux(),h=(valley.ground()-y)/valley.scale();
    const close=(cx,ch,sx=90,sy=90)=>Math.abs(u-cx)<sx&&Math.abs(h-ch)<sy;
    const focus=a.stage==='cable'&&close(250,50,142) ||
      a.stage==='wifi'&&[0,1,2].some(i=>{
        const pt=valley.lockAt(i);return !a.locks[i]&&close(pt.x,pt.h);
      }) || valley.isBattle()&&close(a.dino.x,a.dino.h+40,130,108) ||
      a.hazards.some(o=>close(o.x,o.h+o.height/2,65,58)) ||
      ['story','defeat'].includes(a.stage);
    const key=e.pointerType==='mouse'||focus?'attack':'jump';
    pointers.set(e.pointerId,{key,start:gameTime,x,y,hard:e.button===2||e.pressure>=.67});
  }
  function charge(){
    const a=valley.data,q=a.hero;
    for(const point of pointers.values())if(point.key==='jump'&&gameTime-point.start>.26)point.key='attack';
    const f=[...pointers.values()].find(pointer=>pointer.key==='attack');
    if(!f||q.dive||q.cast>0||q.recover>0||['story','farewell','reconnect','defeat'].includes(a.stage)){
      a.charge=null;return;
    }
    if(!f.btn){
      const target=550+(f.x-W/2)/valley.ux();
      if(Math.abs(target-q.x)>4)q.face=target>q.x?1:-1;
    }
    a.charge=f.hard?1:Math.min(1,(gameTime-f.start)/.30);
    if(a.charge===1&&!f.chimed){
      f.chimed=true;
      if(valley.sound)tone(660,1380,.13);
      bladeFx.emit('clash',valley.X(q.x)+q.face*50*valley.scale(),valley.Y(q.h+38));
    }
  }
  function move(e){
    if(siteUI.active)return;
    if(!valley.active)return;
    e.stopImmediatePropagation();
    const f=pointers.get(e.pointerId);
    if(stick.move(e))return;
    const x=e.offsetX,y=e.offsetY;
    const action=y<layout.shell?([0,2].includes(navAt(x,y))||x>W-33||Math.abs(x-W+58)<19):
      !!nightArt.atPoint(x,y)||['story','defeat'].includes(valley.data.stage);
    browserPointer.set(canvas,action?'link':'arrow');
    if(valley.duel)return;
    if(f){
      if(e.pointerType!=='mouse'&&f.key!=='dive'&&e.offsetY-f.y>28){
        f.key='dive';valley.act('dive');return;
      }
      f.x=e.offsetX;f.hard=f.hard||e.pressure>=.67||e.webkitForce>=2;
    }
  }
  function release(e){
    if(!active())return;
    e.stopImmediatePropagation();
    if(stick.end(e))return;
    const f=pointers.get(e.pointerId);
    if(!f)return;
    pointers.delete(e.pointerId);
    if(f.duel){
      if(![...pointers.values()].some(p=>p.duel&&p.key===f.key))valley.duel?.up(f.key);
      return;
    }
    if(f.key==='attack')valley.data.charge=null;
    if(f.key==='attack'&&e.type==='pointerup'){
      const aim=f.btn?undefined:550+(e.offsetX-W/2)/valley.ux();
      valley.act('attack',f.hard||gameTime-f.start>=.30,aim);
    }else if(f.key==='jump'&&e.type==='pointerup')valley.act('jump');
  }
  function blur(){
    if(!active())return;
    clear();
    if(valley.duel?.s.mode==='live')valley.duel.toggle();
  }
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  window.addEventListener('keydown',keydown,true);
  window.addEventListener('keyup',up,true);
  canvas.addEventListener('pointerdown',press,true);
  canvas.addEventListener('pointermove',move,true);
  for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,release,true);
  window.addEventListener('hashchange',route);
  return {active,enter,route,charge,stick};
})();
