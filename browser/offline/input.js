'use strict';
// Fifth stop uses the same canvas, frame clock, cursor rig and sound context.
const networkControls=(()=>{
  const pointers=new Map();
  const stick=makeStick(v=>drag=v,()=>valley.act('jump'),()=>valley.act('dive'));
  const actions={KeyA:'left',ArrowLeft:'left',ArrowRight:'right',KeyD:'right',KeyS:'dive',ArrowDown:'dive',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyJ:'attack',KeyK:'strong'};
  function clear(){
    stick.clear();pointers.clear();pressed.clear();drag=0;
    if(valley.active){iaido.cancel(valley.data.hero);valley.data.charge=null;valley.clearBuffer()}
  }
  function enter(key='offline'){
    clear();canvas.style.cursor='';valley.start(key);draw();
  }
  function active(){
    return valley.active&&!siteUI.active;
  }
  function route(){
    const key=location.hash.slice(1)||(document.body.dataset.story==='inbox'?'feishu':document.body.dataset.story)||'';
    if(['offline','feishu','offline-boss','offline-rage'].includes(key)&&!siteUI.active)enter(key);
    else if(valley.active){clear();valley.leave();}
  }
  function keydown(e){
    if(!active()||phoneBrowser.contains(e.target)||e.altKey||e.ctrlKey||e.metaKey)return;
    if(messenger.active()){
      if(messenger.key(e)){e.stopImmediatePropagation();e.preventDefault();return}
      if(messenger.editing()||e.isComposing||(!messenger.playing&&e.code!=='Escape'))return;
    }
    e.stopImmediatePropagation();
    const name=actions[e.code];
    if(!name&&e.code!=='Escape'&&e.code!=='KeyR')return;
    e.preventDefault();if(e.repeat)return;
    if(e.code==='Escape'){clear();valley.leave();return;}
    if(e.code==='KeyR'){enter(document.body.dataset.story==='offline-boss'?'offline-boss':valley.data.stage==='rage'?'offline-rage':'offline');return;}
    enableAudio();
    if(name==='left'||name==='right')pressed.add(name);
    else if(name==='dive'){iaido.cancel(valley.data.hero);pressed.add('down');valley.act('dive');}
    else if(name==='attack'&&iaido.single&&!pressed.has('down'))iaido.begin(valley.data.hero);
    else if(name==='strong'){iaido.cancel(valley.data.hero);valley.act('attack',true)}
    else valley.act(name);
  }
  function up(e){
    if(!active()||messenger.active()&&!messenger.playing)return;
    const name=actions[e.code];
    if(e.code==='KeyJ'&&iaido.release(valley.data.hero,tone))valley.act('attack');
    pressed.delete(name);
    if(name==='dive')pressed.delete('down');
  }
  function press(e){
    if(siteUI.active)return;
    const x=e.offsetX,y=e.offsetY;
    if(!valley.active)return;
    e.stopImmediatePropagation();e.preventDefault();enableAudio();
    if(y<layout.shell){
      const nav=navAt(x,y);
      if(nav===0||x>W-33){clear();valley.leave();}
      else if(nav===2)enter(document.body.dataset.story==='offline-boss'?'offline-boss':valley.data.stage==='feishu'?'feishu':'offline');
      else if(Math.abs(x-W+58)<19)valley.toggleSound();
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    if(stick.start(e))return;
    const a=valley.data,q=a.hero;
    const u=550+(x-W/2)/valley.ux(),h=(valley.ground()-y)/valley.scale();
    const close=(cx,ch,sx=90,sy=90)=>Math.abs(u-cx)<sx&&Math.abs(h-ch)<sy;
    const focus=a.stage==='intro'&&close(valley.flyCrossAt().x,valley.flyCrossAt().h,110,110) ||
      a.stage==='cable'&&close(250,50,142) ||
      a.stage==='wifi'&&[0,1,2].some(i=>{
        const pt=valley.lockAt(i);return !a.locks[i]&&close(pt.x,pt.h);
      }) || valley.isBattle()&&close(a.dino.x,a.dino.h+40,130,108) ||
      a.hazards.some(o=>close(o.x,o.h+o.height/2,65,58)) ||
      ['story','defeat'].includes(a.stage);
    const key=e.pointerType==='mouse'||focus?'attack':'jump';
    if(iaido.single&&valley.isBattle()&&key==='attack'&&e.button===0&&!pressed.has('down')){
      iaido.begin(q,u<q.x?-1:1);pointers.set(e.pointerId,{key:'iaido',x,y});return
    }
    pointers.set(e.pointerId,{key,start:gameTime,x,y,hard:e.button===2||e.pressure>=.67});
  }
  function charge(){
    const a=valley.data,q=a.hero;
    for(const point of pointers.values())if(point.key==='jump'&&gameTime-point.start>.26)point.key='attack';
    const f=[...pointers.values()].find(pointer=>pointer.key==='attack');
    if(!f||q.dive||q.cast>0||q.recover>0||['story','farewell','reconnect','defeat'].includes(a.stage)){
      a.charge=null;return;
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
      ['story','defeat'].includes(valley.data.stage);
    browserPointer.set(canvas,action?'link':'arrow');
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
    if(f.key==='iaido'){
      const q=valley.data.hero,dir=q.iai?.face;
      if(e.type!=='pointerup')iaido.cancel(q);
      else if(iaido.release(q,tone))valley.act('attack',false,q.x+dir*120);
      return
    }
    if(f.key==='attack')valley.data.charge=null;
    if(f.key==='attack'&&e.type==='pointerup'){
      valley.act('attack',f.hard||gameTime-f.start>=.30);
    }else if(f.key==='jump'&&e.type==='pointerup')valley.act('jump');
  }
  window.addEventListener('blur',()=>{if(active())clear();});
  window.addEventListener('keydown',keydown,true);
  window.addEventListener('keyup',up,true);
  canvas.addEventListener('pointerdown',press,true);
  canvas.addEventListener('pointermove',move,true);
  for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,release,true);
  window.addEventListener('hashchange',route);
  return {active,enter,route,charge,stick,clear};
})();
