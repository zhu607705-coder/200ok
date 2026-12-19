'use strict';
// Fifth stop uses the same canvas, frame clock, cursor rig and sound context.
const networkControls=(()=>{
  const pointers=new Map();
  const stick=makeStick(v=>drag=v,()=>valley.act('jump'),()=>valley.act('dive'));
  const actions={KeyA:'left',ArrowLeft:'left',ArrowRight:'right',KeyD:'right',KeyS:'dive',Space:'jump'};
  function clear(){
    stick.clear();pointers.clear();pressed.clear();drag=0;
    if(valley.active)valley.data.charge=null;
  }
  function enter(key='offline'){
    clear();valley.start(key);draw();
  }
  function active(){
    return valley.active&&!siteUI.active;
  }
  function route(){
    const key=location.hash.slice(1);
    if(['offline','feishu'].includes(key)&&!siteUI.active)enter(key);
    else if(valley.active){clear();valley.leave();}
  }
  function keydown(e){
    if(!active()||e.altKey||e.ctrlKey||e.metaKey)return;
    e.stopImmediatePropagation();
    const name=actions[e.code];
    if(!name&&e.code!=='Escape')return;
    e.preventDefault();if(e.repeat)return;
    if(e.code==='Escape'){clear();valley.leave();return;}
    enableAudio();
    if(name==='left'||name==='right')pressed.add(name);
    else valley.act(name);
  }
  function up(e){
    if(!active())return;
    pressed.delete(actions[e.code]);
  }
  const inlet=()=>({x:W-(layout.narrow?32:46)*3-21,y:(layout.short?28:layout.narrow?36:41)/2});
  function isInlet(x,y){
    const pt=inlet();
    return Math.abs(pt.x-x)<17&&Math.abs(pt.y-y)<16;
  }
  function inletIcon(){
    const {x,y}=inlet();
    at(x,y,.84,()=>{
      for(let i=0;i<3;i++){
        c.beginPath();c.arc(0,6,5+i*4,-2.36,-.78);
        c.strokeStyle='#455268';c.lineWidth=1.9;c.stroke();
      }
      dot(0,6,1.6,'#455268');
      line(-9,-10,8,8,'#c92f38',2.5);
    });
  }
  function press(e){
    if(siteUI.active)return;
    const x=e.offsetX,y=e.offsetY;
    if(!valley.active){
      if(!isInlet(x,y))return;
      e.stopImmediatePropagation();e.preventDefault();enableAudio();
      enter();return;
    }
    e.stopImmediatePropagation();e.preventDefault();enableAudio();
    if(y<layout.shell){
      const nav=navAt(x,y);
      if(nav===0||x>W-33){clear();valley.leave();}
      else if(nav===2)enter(valley.data.stage==='feishu'?'feishu':'offline');
      else if(Math.abs(x-W+58)<19)valley.toggleSound();
      return;
    }
    canvas.setPointerCapture(e.pointerId);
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
    if(!valley.active){
      canvas.title=isInlet(e.offsetX,e.offsetY)?'进入断网诊断':'';
      return;
    }
    e.stopImmediatePropagation();
    const f=pointers.get(e.pointerId);
    if(stick.move(e))return;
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
    if(f.key==='attack')valley.data.charge=null;
    if(f.key==='attack'&&e.type==='pointerup'){
      const aim=f.btn?undefined:550+(e.offsetX-W/2)/valley.ux();
      valley.act('attack',f.hard||gameTime-f.start>=.30,aim);
    }else if(f.key==='jump'&&e.type==='pointerup')valley.act('jump');
  }
  window.addEventListener('blur',()=>{if(active())clear();});
  window.addEventListener('keydown',keydown,true);
  window.addEventListener('keyup',up,true);
  canvas.addEventListener('pointerdown',press,true);
  canvas.addEventListener('pointermove',move,true);
  for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,release,true);
  window.addEventListener('hashchange',route);
  return {active,enter,route,inletIcon,charge,stick};
})();
