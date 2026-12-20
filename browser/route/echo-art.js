'use strict';

// A runaway answer, drawn in the same coordinates as the collision body.
// The two quotation marks separate into linked shields in the citation phase.
 function drawEchoLock(s){
   if(!s.target||s.won)return;
   const a=s.target,q=clamp(a.delay/.78,0,1),x=a.x,y=a.y;
   c.save();
   const r=combatMotion.matches?41:35+q*26;
   const glow=c.createRadialGradient(x,y,20,x,y,r+11);
   glow.addColorStop(0,'#ff536400');glow.addColorStop(1,'#ff42522c');dot(x,y,r+11,glow);

   for(const sx of [-1,1])for(const sy of [-1,1]){
     const xx=x+sx*r,yy=y+sy*r;
     line(xx-12*sx,yy,xx,yy,'#df2648',2);
     line(xx,yy,xx,yy-12*sy,'#df2648',2);
   }
   c.strokeStyle='#df2648';c.lineWidth=3;c.beginPath();c.arc(x,y,r-1,-Math.PI/2,-Math.PI/2+q*2*Math.PI);c.stroke();
   const tx=x+(x>1030?-107:107),ty=Math.max(15,y-32);
   box(tx-47,ty-12,94,24,6,'#b31e42');
   label('锁定  '+a.delay.toFixed(1)+'s',tx,ty,13,'white','center',750);
   c.restore();
 }
function drawEcho(g,s,links){
  drawEchoLock(s);
  if(s.won)return;
  const x=g.e.x,y=g.e.y-30,t=s.time,turn=Math.PI*2,ink=s.tint;
  const shield=links.some(v=>v.linked);
  function arc(r,a,length,color,weight){
    c.beginPath();c.arc(0,0,r,a,a+length);c.lineWidth=weight;c.strokeStyle=color;c.stroke();
  }
  for(const node of links){
    if(!node.linked)continue;
    const sy=node.y+node.h/2;
    c.save();
    c.beginPath();c.moveTo(222,sy);
    c.bezierCurveTo(316,sy,x-200,y+(sy<y?-85:94),x-36,y);
    c.strokeStyle='#ff563636';c.lineWidth=3;c.stroke();
    c.setLineDash([7,15]);c.lineDashOffset=-t*80;c.lineWidth=1.6;c.strokeStyle='#ee654c';c.stroke();
    dot(222,sy,5,'#e75239');
    if(!combatMotion.matches){
      const bend=y+(sy<y?-85:94);
      for(let j=0;j<3;j++){
        const v=(t*.8+j/3)%1,u=1-v;
        const px=222*u*u*u+948*u*u*v+3*(x-200)*u*v*v+(x-36)*v*v*v;
        const py=sy*u*u*(u+3*v)+3*bend*u*v*v+y*v*v*v;
        dot(px,py,6,'#fff');label('”',px,py+3,17,'#d22d42','center',900);
      }
    }
    c.restore();
  }
  if(s.target){
    const a=s.target;
    c.save();c.setLineDash([3,7]);line(x,y,a.x,a.y,'#e74b5d88',1.6);c.restore();
    at(a.x,a.y,1,()=>{
      const r=16+a.delay*24;
      dot(0,0,r,'#f13e5114');
      for(let i=0;i<4;i++)arc(r,i*Math.PI/2+t,.94,'#e34558',2);
      line(-6,0,6,0,'#e34558',2);line(0,-6,0,6,'#e34558',2);
    });
  }
  at(x,y,1,()=>{
    const glow=c.createRadialGradient(0,0,20,0,0,107);
    glow.addColorStop(0,ink+'3d');glow.addColorStop(1,ink+'00');
    dot(0,0,107,glow);
    if(shield||s.charging){
      dot(0,0,68,ink+'0d');
      arc(68,0,turn,ink+'44',2);
      if(s.charging)arc(68,-Math.PI/2,turn*(1-s.remaining/4),ink,5);
      else for(let i=0;i<3;i++)arc(68,t+i*turn/3,1.48,ink,3);
    }
    const color=g.e.hurt?'#fff':s.charging?'#ff9286':shield?'#ffbb77':'#58f2ff';
    const shell=c.createLinearGradient(-34,-46,34,48);
    shell.addColorStop(0,'#94b5ff');shell.addColorStop(.36,'#5262db');shell.addColorStop(1,'#212765');
    const flinch=clamp((g.e.hurt||0)/.11,0,1);
    const charge=s.charging&&!combatMotion.matches?Math.sin(t*18)*.055:0;
    c.save();c.translate(-Math.sign(g.p.x-x)*flinch*8,flinch*5);
    c.rotate((s.opened?.21:Math.sin(t*2)*.058)-.17*flinch);
    c.scale(1+flinch*.17-charge,1-flinch*.2+charge);
    const bubble='M-47 -4 Q-47 -43 -4 -43 Q47 -43 47 -4 Q47 33 6 33 L-14 47 Q-19 50 -17 42 L-16 31 Q-47 26 -47 -4Z';
    shade(12,7,()=>path(bubble,shell,'#fff',2.5),'#0d237940');
    path('M-40 -7 Q-40 -31 -5 -32 Q39 -33 39 -6 Q39 20 1 21 Q-40 21 -40 -7Z','#101942','#7d9ded',1.3);
    c.save();c.shadowBlur=7;c.shadowColor=color;
    for(let i=-3;i<=3;i++){
      const h=s.opened?1.2:2+Math.abs(Math.cos(t*5+i*.83))*(i===0?11:8);
      line(i*7,-5-h,i*7,-5+h,color,3.8);
    }
    c.restore();c.restore();
    for(const dir of [-1,1]){
      const k=shield?76:59;
      at(k*dir,-7+Math.cos(t*3)*9*dir,1,()=>{
        c.scale(dir,1);c.rotate(.17*Math.sin(t*2));
        path('M0 -13 Q15 -13 12 1 Q10 12 -2 17 L-4 11 Q3 7 3 3 Q-7 5 -7 -5 Q-7 -12 0 -13Z',shield?ink:'#647aec','#fff',2);
        dot(1,-5,3,color);
      });
    }
    if(!s.opened)for(let i=0;i<3;i++){
      const a=t*.95+turn*i/3;
      at(Math.cos(a)*82,Math.sin(a)*56,1,()=>path('M-4 0L0 -6L4 0L0 6Z',ink+'ac'));
    }
    // Put health on the actor instead of reserving a second toolbar.
    for(let i=0;i<3;i++){
      const left=-39+27*i,fraction=clamp((g.e.hp-i*12)/12,0,1);
      box(left,-72,24,4,2,'#dadde5');
      if(fraction)box(left,-72,24*fraction,4,2,ink);
    }
    if(s.charging||s.opened||shield){
      const text=s.charging?'深度思考中':shield?'引用保护 × '+links.filter(v=>v.linked).length:'已打断  '+s.opened.toFixed(1)+'s';
      box(-55,-101,110,25,12,ink);
      label(text,0,-88,13,'white','center',600);
    }else label('回声',0,-85,13,'#4d5272','center',600);
  });
}
