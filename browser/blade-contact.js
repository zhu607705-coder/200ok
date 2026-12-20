'use strict';

// Positions belong to the caller's playfield. A hit never moves the camera or collider.
function makeBladeContact(){
  let hit=null,total=0,stop=0;
  function strike(x,y,side,kind,power=0,back=false,audible=true){
    const light=kind==='wall'||kind==='badge';
    const frames=light?0:kind==='wave'?1:power===1?5:3;
    hit={x,y,side,kind,power,back,light,age:0};
    total++;
    stop=combatMotion.matches?0:frames;
    if(audible){
      // The attack already has a whoosh. Add only the edge and body of the impact.
      tone(light?1420:2070,light?490:320,.044);
      tone(light?228:power===1?156:198,light?110:48,light?.062:power===1?.17:.114,.006);
      if(!light)tone(power===1?1180:870,620,.088,.029);
    }
  }
  function tick(){
    if(hit&&++hit.age>22)hit=null;
    if(!stop)return false;
    stop--;return true;
  }
  function draw(g,scale=1){
    if(!hit)return;
    const {x,y,side,kind,power,back,light,age}=hit;
    const quiet=combatMotion.matches;
    const t=age/(light?13:22);
    if(t>=1)return;
    const gold=power===1||back,blue=kind==='wave'||kind==='message';
    const edge=blue?'#1464ce':gold?'#c34410':'#d51b35';
    const core=blue?'#5df4ff':gold?'#ffcc36':'#ff7440';
    const angle=power||kind==='wave'?-.115:back?-.87:.75;
    g.save();g.translate(x,y);g.scale(scale*side,scale);
    if(quiet){
      g.globalAlpha=1-t;g.fillStyle=edge;g.rotate(angle);g.fillRect(-8,-1,16,2);g.restore();return;
    }
    const f=1-(1-t)**3;
    // Two pieces retain the square QR border as they separate along the cut.
    if(kind==='fragment'){
      for(const d of [-1,1]){
        g.save();g.globalAlpha=1-t*t;
        g.translate(10*f-d*Math.sin(angle)*f*18,d*Math.cos(angle)*f*19-12*f+26*t*t);
        g.rotate(d*f*1.4);g.rotate(angle);
        g.beginPath();g.rect(-16,d>0?0:-16,32,16);g.clip();g.rotate(-angle);
        for(const [r,c] of [[9,'#201b22'],[7.5,'#ffb331'],[5,'#302031']]){
          g.fillStyle=c;g.fillRect(-r,-r,r*2,r*2);
        }
        g.rotate(angle);g.fillStyle='#fff8b0';g.fillRect(-11,-1,22,2);g.restore();
      }
    }
    if(light)g.scale(.62,.62);
    else if(power===1)g.scale(1.24,1.24);
    // Narrow, directional splinters with deterministic arcs and gravity.
    const n=light?6:power===1?13:10;
    for(let i=0;i<n;i++){
      const a=(light?Math.PI:angle)+(i%2?-1:1)*(.22+(i*7%11)*.118);
      const r=6+f*(15+i*17%27),len=(i%3===0?15:8)*(1-t);
      g.save();g.globalAlpha=1-t*t;g.translate(Math.cos(a)*r,Math.sin(a)*r+18*t*t);
      g.rotate(a+t*.66);g.fillStyle=i%3===0?'#241935':i%3===1?edge:core;
      g.beginPath();g.moveTo(-len,-1.1);g.lineTo(1,0);g.lineTo(-len,1.1);g.fill();
      if(i%3===1){g.fillStyle=core;g.fillRect(2,-1,2.8,2.8)}
      g.restore();
    }
    const flash=Math.max(0,1-age/(light?6:9));
    if(flash){
      g.rotate(angle);g.scale(.55+f*.64,.66+flash*.30);
      const star=(r,w,h,color)=>{
        g.fillStyle=color;g.beginPath();g.moveTo(-r*.56,0);
        for(const [u,v] of [[-w,-w],[0,-h],[w,-w],[r,0],[w,w],[0,h],[-w,w]])g.lineTo(u,v);
        g.closePath();g.fill();
      };
      g.globalAlpha=flash;
      star(35,3.7,16,'#28152a');star(33,3,15,edge);star(29,2.4,13,core);star(25,1.5,11,'#fffdea');
    }
    g.restore();
  }
  return {strike,tick,draw,get hit(){return hit},get paused(){return stop>0},
    reset(){hit=null;stop=total=0},
    state:()=>({total,stop,kind:hit?.kind??null,age:hit?.age,power:hit?.power,side:hit?.side,x:hit?.x,y:hit?.y})};
}
