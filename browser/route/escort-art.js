'use strict';
 function drawEndorsement(g){
   const s=g.escort,e=g.e;
   if(s.phase!=='duel'||s.post!=='pinned'||s.mode==='stunned')return;
   c.save();
   const x=e.x,y=e.y-38,t=combatMotion.matches?0:g.t;
   const trail=new Path2D();trail.moveTo(490,100);trail.bezierCurveTo(608,144,x,157,x,y-51);
   c.strokeStyle='#98500133';c.lineWidth=4;c.stroke(trail);c.setLineDash([4,9]);c.lineDashOffset=-t*60;
   c.strokeStyle='#b77b0b';c.lineWidth=1.6;c.stroke(trail);c.setLineDash([]);
   for(let i=0;i<3;i++){
     const q=(i/3+t*.59)%1,k=1-q;
     const u=k**3*490+3*k*k*q*608+3*k*q*q*x+q**3*x;
     const v=k**3*100+3*k*k*q*144+3*k*q*q*157+q**3*(y-51);
     dot(u,v,10,'#fff3c9');label('★',u,v,17,'#b97400','center',800);
   }
   const side=x<1104?1:-1;
   box(x+side*112-51,y-12,102,25,6,'#49310b');
   label('★ 置顶减伤',x+side*112,y+1,14,'#ffe588','center',700);
   line(x+side*37,y,x+side*61,y,'#bb8111',1.6);
   c.restore();
 }

// Paper shards inherit the position and lifetime of the actual break event.
function drawShatteredReview(a,u){
  if(combatMotion.matches)return;
  for(let i=0;i<12;i++){
    const side=i%2?1:-1,j=i>>1;
    at(a.x+side*((j%3)*46+u*(55+13*j)),a.y+8+Math.floor(j/3)*30-u*(35+(i*31)%130)+94*u*u,1-u*.56,()=>{
      c.rotate(side*u*(2+j*.54));
      path('M-19 -12H19V12H-14L-20 6L-15 0Z','#fff5cb','#c38a12',1);
      if(j%2)label('★',0,0,18,'#e89800');
      else {line(-11,-3,11,-3,'#876124',2);line(-11,4,2,4,'#876124',2)}
    });
  }
}

function drawEscort(g){
  const {e,escort:s}=g,{x,y,face}=e,mode=s.mode;
  const still=combatMotion.matches,t=still?0:g.t;
  const stun=mode==='stunned'||mode==='kneel';
  const dash=['dash','chainDash','crossDash'].includes(mode);
  const wind=['wind','chainWind','crossWind','bar','intercept','charge'].includes(mode);
  const rage=s.rage>0,guard=s.phase==='duel'&&s.post==='pinned'&&!stun;
  const u=clamp(1-s.timer/Math.max(.001,s.duration),0,1);
  const night='#141825',metal='#3b4760',hot='#fa3341',gold='#ffcc46',white='#f6fbff';
  const accent=stun?'#60e3f5':rage||wind||dash?'#ff3644':guard?gold:'#ff6740';
  const run=mode==='approach',stride=run?Math.sin(17*t):0;
  const lift=stun?10:wind?4*u:dash?7:run?-3*Math.abs(stride):Math.sin(t*4);
  const lean=stun?-.32:dash?.31:wind?-.09*u:run?.19:.04;
  const pulse=.5+.5*Math.sin(14*t);
  const stroke=(d,col=night,w=2)=>path(d,null,col,w);
  const plate=(d,col)=>path(d,col,night,1.7);
  function flare(px,py,r,color){
    const f=c.createRadialGradient(px,py,0,px,py,r);
    f.addColorStop(0,color+'c0');f.addColorStop(1,color+'00');dot(px,py,r,f);
  }
  // One sign convention throughout the rig. Text on the stamp stays readable.
  function type(str,px,py,size,col){
    at(px,py,1,()=>{c.scale(face,1);label(str,0,0,size,col,'center',900,mono)});
  }
  function limb(x0,y0,x1,y1,x2,y2,col,width){
    for(const [color,w] of [[night,width+3],[col,width]]){
      line(x0,y0,x1,y1,color,w);line(x1,y1,x2,y2,color,w);
    }
  }
  function shield(){
    const shape='M0 -50 L43 -36 L41 0 Q39 30 0 48 Q-39 30 -41 0 L-43 -36Z';
    c.save();c.scale(1.13,1.12);
    const glass=c.createLinearGradient(-40,-28,40,25);
    glass.addColorStop(0,'#ffbe2766');glass.addColorStop(.52,'#fff3bc2a');glass.addColorStop(1,'#e69410aa');
    path(shape,glass,'#905800',4);path(shape,null,'#ffdf76',2);
    c.scale(.91,.91);stroke(shape,'#f5b930',1.7);
    c.restore();
    for(let i=0;i<3;i++){
      const a=t*1.6+i*2.094;
      dot(Math.cos(a)*49,Math.sin(a)*44,2,'#fff5c5');
    }
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  if(e.on)at(x,y,1,()=>{c.fillStyle='#23334a44';c.beginPath();c.ellipse(0,0,26,3,0,0,Math.PI*2);c.fill()});
  if(guard)drawEndorsement(g);
  if(mode==='wind'||mode==='chainWind'){
    const dx=s.aimX-x,dir=Math.sign(dx);
    const ready=mode==='wind'&&s.timer<.095;
    const cue=ready?'#b67200':'#d9263e';
    if(Math.abs(dx)>34){
      for(let j=0;j<Math.abs(dx)-24;j+=45){
        const d=j+(still?0:u*38);
        if(d>Math.abs(dx)-18)continue;
        at(x+dir*d,y-34,1,()=>{
          c.scale(dir,1);
          path('M0 -6L8 0 0 6H6L14 0 6 -6Z',cue);
        });
      }
      bracketEnd(s.aimX,y,dir,cue);
    }
  }
  function bracketEnd(px,py,dir,col){
    at(px,py,1,()=>{
      c.scale(dir,1);
      stroke('M-9 -59H0V-4H-9',col,3);
    });
  }
  if(s.post==='folded'&&g.t-s.editedAt<.72){
    const age=g.t-s.editedAt;
    c.save();c.globalAlpha=clamp((.72-age)*4,0,1);
    at(563,86,still?1:1+Math.max(0,.13-age)*4,()=>{
      c.rotate(-.09);
      box(-49,-16,98,32,3,'#fffbf2ed','#d62436',2.6);
      label('已折叠',0,0,19,'#d62436','center',900);
    });c.restore();
  }
  at(x,y,1,()=>{
    c.scale(face,1);
    if(guard||s.shield>0)at(0,-40,1,shield);
    if(!still&&dash){
      const taper=clamp(Math.abs(x-s.from||0),75,200);
      for(let i=0;i<11;i++){
        const h=-62+i*5,len=taper*(.4+.06*(i*7%10));
        path('M-9 '+h+'l-'+len+' '+(i-5)*1.6+'L-15 '+(h+4)+'Z',i%2?'#e9364488':'#21315466');
      }
      for(let i=0;i<4;i++)type(i%2?'//':'#',-55-i*23,-25-(i%3)*14,13,'#9e142d');
    }
    if(stun&&!still&&u<.25){
      c.save();c.globalAlpha=1-u*4;
      for(let i=0;i<13;i++){
        const a=i*2.4,r=38+u*(130+32*(i%4));
        at(r*Math.cos(a),-43+r*Math.sin(a),1,()=>{
          c.rotate(a+u*5);path('M-6 -8L10 -2L-2 8Z',i%2?gold:'#ff6a44',night,1);
        });
      }
      c.restore();
    }
    // Articulated legs, soles planted at the same world-space baseline as the hitbox.
    for(const d of [-1,1]){
      const foot=d*(11+stride*9)+(dash?-12:0);
      const up=run?Math.max(0,d*Math.cos(17*t))*9:!e.on?(d<0?9:3):0;
      const knee=foot*.71+4+(stun?7:0);
      limb(d*6,-28+lift,knee,-16-up*.5,foot,-6-up,d<0?'#283046':metal,8);
      dot(knee,-16-up*.5,4,night);line(foot-3,-10-up,foot+3,-10-up,accent,2);
      at(foot,-up,1,()=>{plate('M-6 -8H4L10 -4V-1H-7Z',night);line(-5,-2,8,-2,'#93a3bc',1.4)});
    }
    at(0,-29+lift,1,()=>{
      c.rotate(lean);
      // Scrolling strips of censored text instead of a cloth cape.
      for(let j=0;j<3;j++){
        const end=-34-j*8-(dash?24:run?8:0);
        const tail=5-j*7+Math.sin(t*8+j)*4-(dash?11:0);
        path('M-9 -23L'+end+' '+tail+'l10 2 -5 6L-7 -7Z',j===1?'#a93245':night);
        type(j===1?'//':'##',end*.76,tail*.61-2,8,j===1?'#ffc8aa':'#aab7cc');
      }
      limb(-12,-18,-23,-9,-18,0,metal,8);
      plate('M-14 -24L12 -25L19 -13L12 4H-11L-18 -8Z',metal);
      plate('M-14 -20L0 -12L15 -20L11 -4L0 2L-11 -4Z',night);
      line(-8,-4,8,-4,accent,2.4);
      type(guard?'★':rage?'!':'×',0,-10,13,guard?gold:white);
      plate('M-22 -24L-10 -27L-5 -18L-22 -13L-26 -16Z',rage?hot:'#c12b40');
      line(-21,-21,-13,-23,'#ff9c68',2);
      at(stun?-4:2,-36,1,()=>{
        c.rotate(stun?.45:wind?-.11:.03);
        plate('M-17 -8L-10 -16H9L18 -9L17 7L7 15H-7L-18 6Z',night);
        plate('M-17 -6L-11 -15H10L21 -6L14 -3H-14Z',rage?'#c92a3d':metal);
        stroke('M-14 -9L-8 -14H9','#96a7bd',2);
        plate('M-5 -17L1 -21H8L4 -15L7 -8H0Z',accent);
        box(-11,-4,29,11,3,'#080b18');
        if(!stun){
          c.save();c.shadowBlur=still?0:7;c.shadowColor=hot;
          path('M-8 -2L4 1L17 -3L14 3L5 5L-6 2Z',accent);
          line(4,2,13,0,white,1.3);c.restore();
        }else type('x x',5,1,9,'#7ceaff');
        dot(-16,0,6,night);dot(-16,0,3,accent);
        type('|||',4,10,7,'#aab5ce');
      });
      const swing=e.slash>0?clamp(1-e.slash/.22,0,1):0;
      const angle=stun?.12:dash?-.33:wind?-.66-u*.36:e.slash>0?-1.48+1.99*swing:rage?-.83:-.47+.045*Math.sin(t*5);
      const hx=stun?17:dash?25:wind?29:19,hy=stun?-7:dash?-16:-11;
      limb(10,-18,18,-13,hx,hy,rage?hot:metal,8);
      at(hx,hy,1,()=>{
        if(wind&&!still){
          flare(39*Math.cos(angle),39*Math.sin(angle),25+pulse*11,hot);
          c.save();c.strokeStyle='#e43e32';c.lineWidth=2;c.beginPath();c.arc(0,0,48,-1.9,-1.9+u*2.3);c.stroke();c.restore();
        }
        if(swing&&!still){
          for(let j=0;j<5;j++){
            c.save();c.globalAlpha=.12+.14*j;c.lineWidth=2+j;
            c.strokeStyle=j<3?'#ff5a31':'#ffc632';c.beginPath();
            c.arc(0,0,49-j*3,-1.48,angle);c.stroke();c.restore();
          }
        }
        c.rotate(angle);
        line(-7,0,38,0,night,8);line(7,-1,33,-1,'#98a6b9',2);
        for(let i=0;i<3;i++)line(12+4*i,-3,12+4*i,3,night,2);
        // Heavy delete key, red rubber printing face and brass locking band.
        plate('M25 -14H50L55 -10V11L50 15H25L21 10V-10Z','#30384b');
        box(24,-10,27,20,2,night);box(51,-15,6,30,2,hot,night,1.6);
        line(26,-12,47,-12,gold,2);
        type('DEL',37,0,11,white);
        dot(1,0,6,night);dot(1,0,3,accent);
      });
    });
    if(e.hurt>0)at(0,-44,1,()=>{c.globalAlpha=clamp(e.hurt/.12,0,1);flare(0,0,42,'#ffe0a7')});
  });
  c.restore();
}
