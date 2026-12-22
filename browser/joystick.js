'use strict';
// Shared by the physical browser, the desert and the article's safe floor.
function makeStick(axis,jump,dive){
  let id=null,x=0,y=0,pushed=false;
  const geo=()=>({x:54,y:H-56-phoneGlass.bottom(),r:H<430?32:38});
  function start(e){
    if(!navigator.maxTouchPoints&&W>650)return false;
    const g=geo();
    if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>g.r+15||id!==null)return false;
    id=e.pointerId;move(e);return true;
  }
  function move(e){
    if(e.pointerId!==id)return false;
    const g=geo(),dx=e.clientX-g.x,dy=e.clientY-g.y,mag=Math.max(g.r,Math.hypot(dx,dy));
    x=dx/mag;y=dy/mag;
    axis(Math.abs(x)<.18?0:Math.sign(x)*Math.min(1,(Math.abs(x)-.18)/.59));
    if(!pushed&&Math.abs(y)>.68){pushed=true;if(y<0)jump();else dive();}
    if(Math.abs(y)<.33)pushed=false;
    return true;
  }
  function clear(){if(id!==null)axis(0);id=null;x=y=0;pushed=false;}
  function end(e){if(e.pointerId!==id)return false;clear();return true;}
  function draw(ctx,night=false){
    if(!navigator.maxTouchPoints&&W>650)return;
    const g=geo();
    ctx.save();ctx.translate(g.x,g.y);
    if(phoneGlass.active()){
      phoneGlass.stick(ctx,g.r,x,y,id!==null,night);
      ctx.restore();return;
    }
    const circle=(cx,cy,r,color,edge)=>{
      ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);
      ctx.fillStyle=color;ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle=edge;ctx.stroke();
    };
    circle(0,0,g.r,night?'#344554ac':'#e7eff9b8',night?'#afc9da':'#9cafc5');
    ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=night?'#c0d9f0':'#476480';
    for(const [dx,dy,ch] of [[1,0,'>'],[-1,0,'<'],[0,-1,'^'],[0,1,'v']])
      ctx.fillText(ch,dx*g.r*.79,dy*g.r*.79);
    circle(x*g.r*.54,y*g.r*.54,g.r*.44,id===null?'#fbfdff':'#2177dc',id===null?'#829ab1':'#164f8f');
    ctx.restore();
  }
  return {start,move,end,clear,draw,get raised(){return id!==null&&y<-.58}};
}

// The same thumb controls drive every browser encounter. Convert screen
// deltas only once, including when a phone holds the landscape HUD sideways.
function makeRoutePad(root, current, blocked) {
  const icons={
    blade:['挥剑','M4 20 9 15 M5 12 12 19 M8 13 17 3 22 2 21 7 11 16 Z'],
    switch:['切换频道','M3 8H21L16 3 M21 16H3L8 21'],
    use:['交互','M20 5V15H4L10 9M4 15L10 21'],
    guard:['格挡与反击','M12 2 21 6V12Q21 18 12 22Q3 18 3 12V6ZM12 6V17'],
    jump:['跳跃','M5 12 12 5 19 12 M12 5V20 M6 20H18'],
    down:['下劈','M12 2V7 M6 7H18 M9 7V16L12 21 15 16V7 M3 15 5 17 M21 15 19 17'],
    dash:['冲刺','M2 9H8 M1 15H6 M9 5 15 12 9 19 M15 5 21 12 15 19'],
    wave:['剑波','M4 3Q22 12 4 21 14 12 4 3Z M13 3Q26 12 13 21'],
    ultimate:['穿透波','M13 2 4 14H11L10 22 20 9H13Z'],
    heal:['缓存回血','M9 3H15V9H21V15H15V21H9V15H3V9H9Z'],
  };
  root.innerHTML='<div class="thumb-base" role="group" aria-label="移动摇杆"><i></i></div>'+
    Object.entries(icons).map(([key,[name,d]])=>`<button type="button" data-move="${key}" aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`).join('');
  const stick=root.firstElementChild,knob=stick.firstElementChild;
  const fingers=new Map();
  let horizontal='',vertical='',pendingWave=null;
  function startWave(point){
    if(!pendingWave)return;
    const {timer,g}=pendingWave;
    clearTimeout(timer);pendingWave=null;
    if(current()===g&&!blocked())g.act('wave',true,point);
  }
  function direction(prev,next){
    if(prev!==next){
      if(prev)current()?.act(prev,false);
      if(next)current()?.act(next,true);
    }
    return next;
  }
  function centre(){
    horizontal=direction(horizontal,'');
    vertical=direction(vertical,'');
    knob.style.transform='';
  }
  function delta(e,target){
    const r=target.getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    return root.closest('.turned')?[y,-x]:[x,y];
  }
  function move(e){
    const target=fingers.get(e.pointerId),g=current();
    if(!target||!g)return;
    const [x,y]=delta(e,target);
    const len=Math.hypot(x,y);
    if(target===stick){
      const r=stick.clientWidth*.34, scale=Math.min(1,r/Math.max(1,len));
      knob.style.transform=`translate(${x*scale}px,${y*scale}px)`;
      horizontal=direction(horizontal,Math.abs(x)*scale<r*.26?'':x<0?'left':'right');
      vertical=direction(vertical,Math.abs(y)*scale<r*.66?'':y<0?'up':'down');
    }else if(target.dataset.move==='wave'&&g.aimWave){
      // Aiming takes screen coordinates. The tower adds its camera offset later.
      const originY=g.p.y-(g.tower?18:32)-(g.worldH>660?g.camY:0);
      const aim=len<10?null:{x:g.p.x+360*x/len,y:originY+360*y/len};
      if(pendingWave){if(aim)startWave(aim)}
      else g.aimWave(aim);
    }
  }
  function release(e){
    const target=fingers.get(e.pointerId);
    if(!target)return;
    if(target.dataset.move==='wave'&&pendingWave){
      if(e.type==='pointerup')startWave();
      else {clearTimeout(pendingWave.timer);pendingWave=null}
    }
    fingers.delete(e.pointerId);
    target.classList.remove('held');
    if(target===stick)centre();
    else if(target.dataset.move!==vertical)current()?.act(target.dataset.move,false);
  }
  root.addEventListener('pointerdown',e=>{
    const target=e.target.closest('.thumb-base,[data-move]'),g=current();
    if(!target||!g||blocked())return;
    e.preventDefault();enableAudio();
    if(g.echo?.editing()){g.echo.resume();return}
    if([...fingers.values()].includes(target))return;
    target.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,target);target.classList.add('held');
    if(target===stick){move(e);return}
    const key=target.dataset.move;
    if(key==='wave'&&g.aimWave){
      // Tap fires on release, drag aims the first shot, hold repeats.
      pendingWave={g,timer:setTimeout(()=>startWave(),120)};
    }else if(g.number===1&&key==='down')g.act('plunge');
    else g.act(key);
  });
  root.addEventListener('pointermove',move);
  root.addEventListener('contextmenu',e=>e.preventDefault());
  for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,release);
  return {
    reset(){for(const pointerId of fingers.keys())release({pointerId});centre()},
    sync(g){
      for(const key of ['switch','use'])root.querySelector('[data-move='+key+']').hidden=!g.tower;
      root.querySelector('[data-move=heal]').hidden=![1,4].includes(g.number);
      root.querySelector('[data-move=guard]').hidden=!g.trial;
      root.classList.remove('can-finish');
      root.querySelector('[data-move=ultimate]').hidden=g.number!==4||!g.ultimate;
      root.classList.toggle('night-pad',!!g.dark);
    }
  };
}
