'use strict';
// Shared by the physical browser, the desert and the article's safe floor.
function makeStick(axis,jump,dive){
  let id=null,x=0,y=0,pushed=false;
  const geo=()=>({x:54,y:H-56,r:H<430?32:38});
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
  return {start,move,end,clear,draw};
}
