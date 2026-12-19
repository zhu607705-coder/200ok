'use strict';
const canvas = document.querySelector('canvas');
const c = canvas.getContext('2d', {alpha:false});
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
function chrome(x,y,size){
  at(x,y,size/20,()=>{
    for(const col of [1,2,3]){path('M-8.66-5A10 10 0 0 1 10 0L3 7Z',colors[col]);c.rotate(2.0944);}
    dot(0,0,5,WHITE);dot(0,0,4,'#1a73e8');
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
const shortcutNames=['Gmail','YouTube','云端硬盘','Google 地图','翻译','添加快捷方式'];
function shortcut(i,x,y,s){
  at(x,y,s/30,()=>{
    const [b,r,yel,g]=colors;
    if(i===0){
      path('M-14-9L-9-6V11H-12Q-14 11-14 9Z',b);
      path('M14-9L9-6V11H12Q14 11 14 9Z',g);
      path('M-14-8Q-14-13-10-11L0-4L10-11Q14-13 14-8V-4L0 6L-14-4Z',r);
      path('M9-10L10-11Q14-13 14-8V-4L9 0Z',yel);path('M-9-10L-10-11Q-14-13-14-8V-4L-9 0Z','#c5221f');
    }else if(i===1){
      box(-15,-10.5,30,21,6,'#f00');path('M-3-4.8L5.2 0-3 4.8Z',WHITE);
    }else if(i===2){
      path('M-15 5L-5-12H5L-5 5Z',g);path('M-5-12H5L15 5H5Z',yel);
      path('M-15 5H15L10 13H-10Z',b); path('M-5-12H5L0-3Z','#188038');path('M-15 5H-5L-10 13Z','#1967d2');path('M15 5H5L10 13Z',r);
    }else if(i===3){
      c.save();c.clip(new Path2D('M0 15C-2 15-2 10-7 5C-16-6-8-14 0-14S16-6 7 5C2 10 2 15 0 15'));
      box(-12,-14,24,30,0,g);path('M-12-14H7L-12 8Z',b);path('M-7-14H7L0-5Z',r);path('M-12 2L6-16H12L-9 10Z',yel);c.restore();dot(0,-3,4.2,WHITE);
    }else if(i===4){
      box(-5,-8,19,22,2,'#e5e8ef','#c4c9d1');label('文',6,4,13,MUTED,'center',600);
      path('M-14-13H1L6 9H-14Z',b);label('G',-5,-1,16,WHITE,'center',700);
    }else icon('plus',0,0,22,'#185abc',2.3);
  });
}
function arrow(x,y,s,angle=0){
  at(x,y,s/28,()=>{c.rotate(angle);path('M0 0L1 24 7 18 12 28 17 25 12 16 21 16Z',WHITE,'#141c29',2.2);});
}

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
