'use strict';
const canvas = document.querySelector('canvas');
// Level 3 draws actors over the actual workbench DOM.
const c = canvas.getContext('2d', {alpha:true});
const INK='#202124', MUTED='#5f6368', BLUE='#1a73e8', WHITE='#fff';
const colors=['#4285f4','#ea4335','#fbbc05','#34a853'];
const sans='"Segoe UI",Arial,"Microsoft YaHei","PingFang SC",sans-serif';
const mono='Consolas,"SF Mono",Menlo,monospace';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function at(x,y,s,draw) { c.save(); c.translate(x,y); c.scale(s,s); draw(); c.restore(); }
function box(x,y,w,h,r,fill,stroke,lw=1) {
  c.beginPath(); c.roundRect(x,y,w,h,r);
  if(fill){ c.fillStyle=fill; c.fill(); }
  if(stroke){ c.strokeStyle=stroke; c.lineWidth=lw; c.stroke(); }
}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function path(d,fill,stroke,lw=1.8) {
  const p = typeof d==='string'?new Path2D(d):d;
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke(p);}
}
function line(x,y,a,b,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke();}
function shade(blur,y,draw,color='#283b5930'){
  c.save(); c.shadowBlur=blur*pixel; c.shadowOffsetY=y*pixel; c.shadowColor=color;draw();c.restore();
}
function label(str,x,y,size=14,color=INK,align='center',weight=400,font=sans,max=1e5){
  c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
  c.fillText(str,x,y,max); return Math.min(max,c.measureText(str).width);
}
const symbols={
  back:'M20 12H4L11 5M4 12l7 7',forward:'M4 12h16l-7-7m7 7-7 7',
  reload:'M20 10a8 8 0 1 0-.6 5M20 4v6h-6',
  plus:'M5 12h14M12 5v14', close:'M5 5l14 14M5 19L19 5', down:'M6 9l6 6 6-6',
  star:'M12 2.6l2.9 6.1 6.8.9-4.9 4.7 1.2 6.8-6-3.3-6 3.3 1.2-6.8-4.9-4.7 6.8-.9z',
  search:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  pencil:'M4 16L16 4q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1zM14 6l4 4',
  puzzle:'M4 4h5a2.8 2.8 0 1 1 5.5 0H20v5a2.8 2.8 0 1 1 0 5.5V20h-5.5a2.8 2.8 0 0 0-5.5 0H4v-5.5A2.8 2.8 0 0 0 4 9Z',

};
function icon(name,x,y,size=20,color=MUTED,lw=1.9) {
  at(x-size/2,y-size/2,size/24,()=>path(symbols[name],null,color,lw));
}
// Wordmark in a 272 x 92 coordinate system. Drawn as six independent paths to preserve the spacing.
const letters=[
  {x:0,w:69,y:0,color:0,d:'M35.3 31.4V41h23.1c-.8 5.6-2.5 9.6-5.3 12.5-3.4 3.4-8.7 7-17.8 7a25.5 25.5 0 0 1 0-51c7.2 0 12.5 2.8 16.7 6.7l6.8-6.8C53 3.8 45.4 0 35.3 0 16 0 0 15.7 0 35s16 35 35.3 35c10.4 0 18.1-3.4 24.3-9.8 6.4-6.4 8.7-15.5 8.7-22.8 0-2.2-.2-4.3-.5-6Z'},
  ...[71,120].map((x,i)=>({x,w:45,y:25,color:i+1,d:'M22.5 0C10 0 0 9.6 0 22.5S10 45 22.5 45 45 35.4 45 22.5 35 0 22.5 0M22.5 9C29.3 9 35 14.5 35 22.5S29.3 36 22.5 36 10 30.5 10 22.5 15.7 9 22.5 9'})),
  {x:169,w:43,y:25,color:0,d:'M33 1.4v3.7h-.4Q28 0 21 0C10 0 0 9.9 0 22.5S10 45 21 45q7 0 11.6-5.2h.4v3.3c0 9-4.6 13.9-12.2 13.9q-9 0-12-8.5L.3 52.1Q6.5 66 20.8 66C32.5 66 42.5 59.4 42.5 42V1.4ZM21.9 9C29 9 33.8 14.8 33.8 22.5S29 36 21.9 36 10 30 10 22.5 15 9 21.9 9'},
  {x:218,w:10,y:2,color:3,d:'M0 0h10v67H0z'},
  {x:232,w:40,y:25,color:1,d:'M32.2 30q-4 6-10.9 6-7.8 0-11-6.8L40 16.9l-1-2.6C37.2 9 31.6 0 20.2 0 8.4 0 0 9.5 0 22.5S9.5 45 21.3 45q11.8 0 18.7-10.2ZM9.5 21.8C9 13 16 8.7 20.5 8.7q6.4 0 8.4 4.9Z'}
];
letters.forEach(b=>b.shape=new Path2D(b.d));
function googleG(x,y,s) {
  at(x,y,s/22,()=>{
    const angles=[-.02,.88,2.68,3.62,5.5];
    [0,3,2,1].forEach((j,i)=>{
      c.beginPath();c.arc(0,0,8.6,angles[i],angles[i+1]+.015);c.strokeStyle=colors[j];c.lineWidth=4.3;c.lineCap='butt';c.stroke();
    });
    box(0,-2.1,10.7,4.2,0,colors[0]);
  });
}
function pageMark(x,y,size){
  at(x,y,size/20,()=>{
    box(-9,-9,18,18,5,'#086e75');
    path('M-5-4H5V0H0V5H-5Z',WHITE);
    dot(4,4,2,'#ff8550');
  });
}
function microphone(x,y,s){
  at(x,y,s/24,()=>{
    box(-3.3,-10,6.6,12,4,colors[0]);box(-1.4,6,2.8,5,1,colors[3]);
    path('M-6.5-.5a6.5 6.5 0 0 0 13 0',null,colors[1],2.6);
    path('M-6.5-.5q0 3 2 4.7',null,colors[2],2.6);
    path('M-4.5 4.2Q-3 6 0 6',null,colors[3],2.6);
  });
}
function lens(x,y,s){
  at(x,y,s/24,()=>{
    path('M-9 2v-6q0-3 3-3h2l1-2h6l1 2h2q3 0 3 3v3',null,colors[0],2.8);
    path('M-9 2v3q0 3 3 3h7',null,colors[2],2.8);
    path('M2-9h1l1 2h2q3 0 3 3v3',null,colors[1],2.8);
    dot(0,0,3.6,colors[0]);dot(7,6,2.6,colors[3]);
  });
}
const shortcutNames=['寄喵','油兔','咕盘','Google 地图','Google 翻译','添加快捷方式'];
function shortcut(i,x,y,s){
  at(x,y,s/30,()=>{
    if(i===0){
      box(-14,-10,28,21,4,'#097c82');
      path('M-12-7L0 2 12-7',null,WHITE,2.3);dot(11,8,4,'#ff794c');
    }else if(i===1){
      box(-13,-12,26,24,8,'#6a4cf2');
      path('M-4-6L7 0-4 6Z',WHITE);
      line(-6,9,6,9,'#c6b9ff',1.5);
    }else if(i===2){
      path('M-14 -4Q-14-8-10-8H-4L0-4H11Q14-4 14 0V10H-14Z','#1176b6');
      path('M-14 1L0 5 14 1V10H-14Z','#48bad4');
    }else if(i===3){
      dot(0,0,13,'#12866c');
      path('M6-10L2 2-6 10-2-2Z',WHITE);dot(0,0,2,'#f5794b');
    }else if(i===4){
      box(-13,-11,26,22,6,'#30445e');
      label('译',0,0,16,WHITE,'center',650);
    }else icon('plus',0,0,22,'#086e75',2.3);
  });
}
function arrow(x,y,s,angle=0){
  browserPointer.draw(c,'arrow',x,y,s,angle);
}
function hand(x,y,s){
  browserPointer.draw(c,'link',x-3*s,y-20*s,44*s);
}
function keyboardNote(text,x,y,w,accent='#536984'){
 if(!text)return;
 const small=layout.narrow||layout.short;
 const parts=text.match(/^\[([^\]]+)\]\s*(.*)/);
 const fs=small?12:14;
 if(!parts){label(text,x,y,fs,accent,'center',550,sans,w);return}
 c.font='600 '+fs+'px '+sans;
 const k=Math.min(w*.50,c.measureText(parts[1]).width+20),l=Math.min(w-15-k,c.measureText(parts[2]).width);
 const left=x-(k+l+11)*.5;
 box(left,y-fs*.97,k,fs*1.91,6,'#f1f5fb','#c7d5e6');
 label(parts[1],left+k/2,y,fs-1,accent,'center',650,sans,k-8);
 label(parts[2],left+k+11,y,fs,accent,'left',550,sans,l)
}
// One set of v13 glyphs for the new tab, workbench, tutorial and arenas.
// Bright pages need dark lettering. Dark pages keep the native luminous ink.
const cursorGlyphs=(()=>{
  const paper=new Map();
  function font(ctx,size){
    ctx.font='bold '+(size*1.07)+'px '+mono;
    ctx.textAlign='center';ctx.textBaseline='middle';
  }
  function paint(ctx,mark,x,y,color,night){
    if(!night&&!paper.has(color)){
      const channels=color.slice(1).match(/../g).map(hex=>parseInt(hex,16));
      paper.set(color,'rgb('+channels.map(v=>Math.max(7,(v-139)*1.33)).join(',')+')');
    }
    ctx.fillStyle=night?color:paper.get(color);
    ctx.fillText(mark,x,y);
  }
  return {font,paint};
})();

// The sword is typeset entirely from ASCII, right down to the glint and guard.
// The origin is the wielder's fist. The last '>' is the gameplay tip.
function asciiSword(len,time,{hot=false,attack=false,night=false,ctx=c}={}){
  const ink=night?'#d7f9ff':hot?'#963409':'#103f58';
  const light=night?'#75e5ff':hot?'#e45b0a':'#017ba4';
  const brass=night?'#ffcd72':'#a35313';
  const count=Math.max(5,Math.round((len-14)/6));
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.shadowColor=hot?'#ffae44':'#38d7ff';
  ctx.shadowBlur=(hot?6:attack?3:0)*pixel;
  function glyph(mark,x,y,size,tint){ctx.font='800 '+size+'px '+mono;ctx.fillStyle=tint;ctx.fillText(mark,x,y)}
  glyph('o',-8,0,10,brass);glyph('##',-1,0,8,ink);
  for(const dir of [-1,1]){
    glyph(dir>0?'v':'^',5,dir*8,9,brass);
    glyph('|',5,dir*4,9,brass);
  }
  glyph('+',5,0,13,ink);
  for(let i=0;i<count;i++){
    const u=i/count,x=11+u*(len-14);
    glyph(hot&&i%3===1?'#':'=',x,0,11,ink);
    if(i<count-1){
      glyph(i%2?'_':'.',x,-7+u*2,8,light);
      glyph(i%2?"'":'-',x,4-u,7,light);
    }
  }
  glyph('>',len-3,0,13,light);
  const u=(time*1.1)%1;
  ctx.globalAlpha*=Math.sin(u*Math.PI);
  glyph(hot?'*':'+',10+u*(len-12),-6,hot?13:9,light);
  ctx.restore();
}

// Blade and trail use the same timing curve. The tip reaches the attack
// direction first, the ribbon catches up, then the wrist returns to guard.
function bladeTrack(style,t,air=false){
  const back=style==='slash2'||style==='slashUp';
  const cut=clamp((t-.075)/.32,0,1);
  const arc=cut*cut*(3-2*cut);
  const first=style==='slashUp'?1.54:back?(air?1.16:.68):(air?-1.47:-1.24);
  const last=style==='slashUp'?-.79:back?-1.26:(air?1.12:.59);
  const sweep=first+(last-first)*arc;
  const recovery=clamp((t-.54)/.46,0,1);
  const settle=recovery*recovery*(3-2*recovery);
  return {first,sweep,cut,settle};
}
const combatMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function drawSwordWake(ctx,style,t,air,len,col){
   if(combatMotion.matches||t<.1||t>.77)return;
   const {first,sweep}=bladeTrack(style,t,air),v=clamp((.76-t)/.33,0,1);
   ctx.save();ctx.globalAlpha*=v;
   const alpha=ctx.globalAlpha;
   for(let j=0;j<3;j++){
     ctx.beginPath();
     for(let i=0;i<=29;i++){
       const q=i/29,a=first+(sweep-first)*(.1+j*.08+q*(.88-j*.1)),r=len*(.53+q*.53)+j*4;
       ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
     }
     ctx.lineWidth=j===0?9:1.3;ctx.strokeStyle=j===2?'#ed6b25':col;
     ctx.globalAlpha=alpha*(j===0?.14:.75);ctx.stroke();
   }
   for(let i=0;i<14;i++){
     const q=(i*5%23)/23,a=first+(sweep-first)*q;
     const r=len-10+(i*47%21)+t*30;
     ctx.globalAlpha=alpha*(.35+q*.6);ctx.font='900 '+(6+i%4*1.4)+'px '+mono;
     ctx.fillStyle=i%4===0?'#e77a18':'#086b8c';
     ctx.fillText('+=:*#/>'[i%7],Math.cos(a)*r,Math.sin(a)*r);
   }
   ctx.restore();
 }
function drawBladeArc(g,style,t,ink,edge,night,rotation=0,air=false,length=67){
  if(t<.08||t>=.78)return;
  const {first,sweep,cut}=bladeTrack(style,t,air);
  const life=clamp((.78-t)/.38,0,1);
  const tail=first+(sweep-first)*clamp((t-.235)/.53,0,1);
  if(Math.abs(sweep-tail)<.035)return;
  g.save();g.rotate(rotation);
  drawSwordWake(g,style,t,air,length,ink);
  const opacity=g.globalAlpha;
  function strip(radius,thickness,tint,alpha,from=tail,to=sweep){
    g.beginPath();
    for(let pass=0;pass<=1;pass++)for(let i=0;i<=22;i++){
      const u=pass?1-i/22:i/22,angle=from+(to-from)*u;
      const bow=Math.sqrt(Math.max(0,Math.sin(Math.PI*u)));
      const r=radius-13*(1-u)-(pass?thickness:.3)*bow*(.3+.7*u);
      const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
      if(i===0&&!pass)g.moveTo(x,y);else g.lineTo(x,y);
    }
    g.closePath();g.fillStyle=tint;g.globalAlpha=opacity*life*alpha;g.fill();
  }
  strip(length+9,26,ink,.16);
  strip(length+3,21,edge,.94);
  strip(length+1,15,ink,1);
  strip(length,7,'#f5ffff',1);
  strip(length-15,2.8,night?'#a7f9ff':edge,.82,tail,tail+(sweep-tail)*.86);
  // Fragments peel off the trailing edge. They follow the hand, not the floor.
  g.font='bold 9px '+mono;g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=night?'#deffff':edge;
  for(let i=0;i<9;i++){
    const u=(i+1)/10,angle=tail+(sweep-tail)*u;
    const r=length+5+((i*17)%9)+5*(1-life)-10*(1-u);
    g.globalAlpha=opacity*life*(.24+.63*u);
    g.fillText('/·+·:=>*+'[i],r*Math.cos(angle),r*Math.sin(angle));
  }
  if(cut<1){
    g.translate(Math.cos(sweep)*length,Math.sin(sweep)*length);
    g.rotate(-sweep-rotation);g.globalAlpha=opacity*life;
    g.fillStyle='white';
    g.fill(new Path2D('M-9 0L-2 -1L0 -8L2 -1L9 0L2 1L0 8L-2 1Z'));
  }
  g.restore();
}
function drawThrust(g,t,down,ink,edge,night){
  // Local x is along the blade. A plunge leaves two thin slipstreams,
  // while a projectile cast has a short expanding pulse at the muzzle.
  g.save();const alpha=g.globalAlpha;
  g.strokeStyle=edge;g.fillStyle=ink;
  if(down){
    for(const d of [-1,1]){
      g.beginPath();g.moveTo(-30,d*19);g.quadraticCurveTo(29,d*11,57,0);
      g.quadraticCurveTo(19,d*15,-30,d*19);
      g.globalAlpha=alpha*(.45+.46*t);g.fill();
      g.globalAlpha=.68*alpha;g.beginPath();g.moveTo(-10,d*21);
      g.lineTo(34,d*10);g.lineWidth=1.25;g.stroke();
    }
  }else{
    g.globalAlpha=alpha*Math.max(0,1-t);
    g.lineWidth=2;
    g.beginPath();g.ellipse(36+t*34,0,4+7*t,13+t*25,0,0,Math.PI*2);g.stroke();
    g.fillStyle=night?'#eaffff':ink;
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=27+i*6+t*12;
      g.fillRect(x,side*(9+i*5+t*8),22-i*4,1.6);
    }
  }
  g.restore();
}
function drawImpactCross(c,im){
  const k=clamp(im.life/im.maxLife,0,1);
  c.save();c.translate(im.x,im.y);c.rotate(im.ang);
  // Long crisp impact slash cross (Hollow Knight hit-spark!)
  c.globalAlpha=k;
  const len=im.len*(1.15-k*.35);
  const thick=Math.max(1,im.thick*k);
  c.fillStyle=im.ink;
  c.beginPath();
  c.moveTo(-len,0);c.lineTo(0,-thick);c.lineTo(len,0);c.lineTo(0,thick);c.closePath();c.fill();
  c.fillStyle='#ffffff';
  c.beginPath();
  c.moveTo(-len*.78,0);c.lineTo(0,-thick*.55);c.lineTo(len*.78,0);c.lineTo(0,thick*.55);c.closePath();c.fill();
  c.rotate(Math.PI/2);
  c.globalAlpha=k*.75;
  c.fillStyle='#ffffff';
  c.beginPath();
  c.moveTo(-len*.42,0);c.lineTo(0,-thick*.45);c.lineTo(len*.42,0);c.lineTo(0,thick*.45);c.closePath();c.fill();
  c.restore();
}

function paintChargeGlyphs(g,a,s,time,charge,shine){
  g.save();g.translate(a.x,a.y);g.scale(s,s);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=shine;
  for(let i=0;i<28;i++){
    const t=(i*.618+time*1.9)%1,angle=i*2.4+time*2;
    const radius=5+(1-t)*(35+charge*24);
    g.globalAlpha=Math.sin(t*Math.PI)*.92;
    g.font='700 '+(8+4*t)+'px '+mono;
    g.fillText('+*.:;/'[i%6],Math.cos(angle)*radius,Math.sin(angle)*radius);
  }
  g.restore();
}
function paintCursorSword(g,p,a,s,time,hot,attack,night){
  g.save();
  g.font='700 '+7*s+'px '+mono;
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=night?'#c5ebff':'#254156';
  for(let i=0;i<5;i++){
    const w=i/4;
    g.fillText('+=#@+'[i],p.x+(a.handX-p.x)*w,p.y-32*s+(a.handY-p.y+32*s)*w);
  }
  g.translate(a.handX,a.handY);g.scale(s,s);g.rotate(a.angle);
  asciiSword(a.length/s,time,{hot,attack,night,ctx:g});
  g.restore();
}
// One gesture and blade renderer for every canvas, including the HTML overlay.
// Units are local to the actor, anchored at the feet. Aimed casts keep their
// physics anchor so the spark at release coincides with the projectile.
function drawCursorWeapon(g,p,s,time,options={}){
  const {style='idle',progress=0,hot=false,night=false,charge=null,anchor=null}=options;
  const active=style!=='idle',face=anchor?.face||p.face||1;
  const up=style==='slashUp',down=style==='slashDown',wave=style==='castWave';
  const air=p.on===null,rotation=up?-Math.PI/2:down?Math.PI/2:options.rotation??0;
  const t=clamp(progress,0,1);
  const rest=options.rest??(air?-.83:-.46+.07*Math.sin(time*3));
  const color=hot?'#ffae3a':night?'#56eaff':'#0ab6d5';
  const edge=hot?'#bd520d':night?'#008daa':'#005275';
  const {sweep,settle}=bladeTrack(style,t,air);
  const drive=active&&!down?Math.sin(Math.PI*clamp((t-.04)/.55,0,1)):0;
  const cut=active&&!down&&!wave;
  const angle=cut?(rotation+sweep)*(1-settle)+rest*settle:
    wave||charge!==null||down?rotation:rest;
  const reach=cut?47+21*(1-settle):down?49:wave?54:47;
  const handX=down?3:up?6:13+(style==='slash2'?-1:7)*drive;
  const handY=down?29:up?42+drive*5:34+4*drive;
  const a=anchor&&!cut&&!down?anchor:{
    handX:p.x+face*handX*s,handY:p.y-handY*s,
    angle:face===1?angle:Math.PI-angle,length:reach*s
  };
  if(active){
    g.save();g.translate(a.handX,a.handY);g.scale(s*face,s);
    if(cut)drawBladeArc(g,style,t,color,edge,night,rotation,air,reach);
    else{
      g.rotate(rotation);
      drawThrust(g,t,down,color,edge,night);
    }
    g.restore();
  }
  if(charge!==null){
    const tip={x:a.handX+Math.cos(a.angle)*a.length,y:a.handY+Math.sin(a.angle)*a.length};
    paintChargeGlyphs(g,tip,s,time,charge,hot?'#da6011':night?'#aff9ff':'#087399');
  }
  paintCursorSword(g,p,a,s,time,hot,active,night);
}
