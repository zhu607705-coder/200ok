'use strict';

// The long night takes place below the same offline browser chrome. Cached
// pixel scenery is decorative. All live objects use the encounter's world space.
const nightArt=(()=>{
  const {X,Y}=valley,pi=Math.PI,tau=pi*2;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const white='#fff4d9',gold='#ffd275',mint='#71e6cf',red='#ff665d',dim='#b7bed0',ink='#090f20';
  const serif='"Songti SC","STSong","Noto Serif CJK SC",serif';
  const worlds=[
    {sky:['#0b1026','#252141','#783956','#e06a48','#ffc27c'],sun:'#ffda89',
      land:['#a25050','#582c48','#281f38','#171829','#0d1020'],rim:'#ffae72',light:'#ff9b51'},
    {sky:['#050e1d','#101d37','#18405d','#45879c','#99cec4'],sun:'#b8f4ea',
      land:['#306075','#214258','#112d44','#0c2033','#080e1e'],rim:'#72dae0',light:'#8adfff'},
    {sky:['#07091c','#261434','#731832','#cf334e','#ffa077'],sun:'#ff6555',
      land:['#973348','#521835','#30162d','#180f26','#080c1a'],rim:'#ff827d',light:'#ff3a51'}
  ];
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
  const numerals=['Ⅰ','Ⅱ','Ⅲ'];
  const lerp=(a,b,u)=>a+(b-a)*u;
  const nrand=i=>{const n=Math.sin(i*313.731+165.29)*43758.5453;return n-Math.floor(n)};
  let geometryKey='',current,cache=null,tinted=null;
  function geometry(){
    const touch=valley.touchMode(),key=[W,H,layout.shell,+touch].join('/');
    if(key===geometryKey)return current;
    const short=H<505,narrow=W<620,top=layout.shell;
    const band=touch?(short?86:125):clamp((H-top)*.15,55,134);
    const ground=Math.round(H-band),h=ground-top;
    const sx=Math.min(1.78,(W-(narrow?12:34))/1100);
    const sy=clamp(Math.min(h/(short?338:388),Math.max(.51,sx*1.2)),.31,1.58);
    geometryKey=key;
    return current={touch,short,narrow,top,ground,h,sx,sy,band};
  }
  function entry(){
    const a=valley.data;
    if(!a||valley.duel||!['cable','story'].includes(a.stage))return null;
    const small=W<550,w=small?137:183;
    const {left,right,listY}=trackEdges.diagnostic();
    const y=small?listY+(layout.short?56:77):layout.shell+(layout.short?58:82);
    return {id:'challenge',x:small?left:right-w,y,w,h:32};
  }
  function drawEntry(){
    const e=entry();if(!e)return;
    const dark=valley.isNight();
    box(e.x,e.y,e.w,e.h,16,dark?'#141a28':'#ffffff',dark?'#ac8a50':'#d3dae4');
    const key=valley.touchMode()?'':'H  ·  ';
    label(key+'超级困难  ·  约10分钟',e.x+e.w/2,e.y+16,12,dark?gold:'#60401c','center',600,sans,e.w-16);
  }
  function controls(){
    const {s}=valley.duel,{top,touch,narrow,short,h,ground}=geometry();
    const out=[],cx=W/2,base=top+(H-top)*.5;
    const button=(id,x,y,w,h)=>out.push({id,x:x-w/2,y:y-h/2,w,h});
    if(s.mode==='paused'||s.mode==='lost'){
      const cy=base+Math.min((H-top)*.345,s.mode==='lost'?90:155);
      button('home',cx-85,cy,128,40);button(s.mode==='paused'?'pause':'restart',cx+67,cy,155,40);
      return out;
    }
    button('pause',W-(narrow?22:35),top+(short?22:32),38,38);
    if(s.mode==='ready')button('enter',cx,top+h*(short?.57:.595),Math.min(226,W-40),short?38:46);
    if(s.action==='broken'&&s.mode==='live'){
      const d=valley.duel.dino;
      button('execute',clamp(X(d.x),76,W-76),Math.max(top+75,Y(d.h+151)),147,36);
    }
    if(touch&&s.mode==='live'){
      const r=short?19:23,dy=short?42:53,y=H-r-(short?4:10);
      const gap=short?43:52,rx=W-(short?27:35),main=r+8;
      const circle=(id,x,y,radius=r)=>out.push({id,x,y,r:radius});
      circle('attack',rx-3,y-dy*.43,main);
      circle('jump',rx-gap*1.26,y);circle('dive',rx-gap*1.26,y-dy);
      circle('roll',rx-gap*2.26,y);circle('guard',rx-gap*2.26,y-dy);
      circle('wave',rx-gap*3.26,y-dy);circle('heal',rx-gap*3.26,y);
    }
    return out;
  }
  function atPoint(x,y){
    const list=valley.duel?controls():[entry()];
    return list.find(b=>b&&(b.r?Math.hypot(x-b.x,y-b.y)<=b.r+2:
      x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h))?.id;
  }
  function backplate(phase){
    const key=geometryKey+'-'+phase;
    if(cache?.key===key)return cache;
    const {h,top}=current,zoom=Math.max(1,Math.round(W/600)),w=Math.ceil(W/zoom),g=Math.ceil(h/zoom);
    const paint=worlds[phase-1],bg=document.createElement('canvas');
    bg.width=w;bg.height=Math.ceil((H-top)/zoom);
    const ctx=bg.getContext('2d');
    const rect=(x,y,a,b,col)=>{
      ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b));
    };
    const dotLine=(x,y,X,Y,k,col)=>{
      const count=Math.ceil(Math.hypot(X-x,Y-y));
      for(let i=0;i<=count;i++){
        const u=count?i/count:0;rect(lerp(x,X,u),lerp(y,Y,u),k,k,col);
      }
    };
    const gradient=ctx.createLinearGradient(0,0,0,g*.88);
    paint.sky.forEach((col,i)=>gradient.addColorStop([0,.21,.45,.69,1][i],col));
    rect(0,0,w,g,gradient);
    for(let j=0;j<175;j++){
      const x=nrand(15+j)*w,y=nrand(992+j)*g*.53;
      rect(x,y,j%17?1:2,1,j%5?'#fff3d375':'#fffbddda');
      if(j%34===0){rect(x-2,y,5,1,'#ffeeb966');rect(x,y-2,1,5,'#ffeeb966')}
    }
    const sunX=Math.round(w*(phase===2?.29:.698)),sunY=Math.round(g*(phase===3?.44:.51));
    const r=Math.round(Math.min(w*.134,g*(phase===2?.164:.205)));
    const glow=ctx.createRadialGradient(sunX,sunY,r*.5,sunX,sunY,r*2.5);
    glow.addColorStop(0,paint.light+'b3');glow.addColorStop(1,paint.light+'00');
    rect(0,0,w,g,glow);
    function planet(rad,col){
      for(let y=-rad;y<=rad;y++){
        const dx=Math.sqrt(rad*rad-y*y);rect(sunX-dx,sunY+y,dx*2,1,col)
      }
    }
    planet(r+4,paint.sun+'29');planet(r+1,paint.sun+'aa');planet(r,paint.sun);
    if(phase===3){
      planet(r-2,'#ffcea1');planet(r-4,'#190e25');
      for(let i=0;i<49;i++){
        const a=i*2.4,l=(1+(i%7)*.017)*r;
        rect(sunX+l*Math.sin(a),sunY+l*Math.cos(a),1,1,'#ffe5bd');
      }
    }else for(let i=0;i<9;i++){
      const dy=r*(.025+.107*i),dx=Math.sqrt(r*r-dy*dy);
      rect(sunX-dx,sunY+dy,dx*2,Math.max(1,i*.34),paint.sky[3]+'93');
    }
    for(let i=0;i<37;i++){
      const x=nrand(77+i)*w,y=(.26+nrand(15+i)*.4)*g,z=(.027+nrand(i)*.093)*w;
      const col=i%2?paint.sun+'38':paint.sky[1]+'52';
      rect(x,y,z,1+i%2,col);
      if(i%4)rect(x+z*.12,y-2,z*.61,2,col);
    }
    // Four independently sampled ridges, with ruins between the silhouettes.
    function ridge(l){
      let rough=0;
      for(let x=0;x<=w;x++){
        if(x%(l+2)===0)rough=.66*rough+g*.023*(nrand(x+l*56)-.5);
        const k=x/w;
        const v=.645+l*.065-.065*Math.sin(k*11+phase*.82+l*1.63)-.024*Math.sin(k*38.1+l*19+phase)
          -.14*Math.abs(2*k-1)+.015*Math.sin(k*87+1.8*l);
        const y=Math.round(g*v+rough);
        rect(x,y,1,g-y,paint.land[l]);
        if((x+l)%3===0)rect(x,y,1,1,paint.rim+'32');
      }
    }
    ridge(0);
    for(let j=0;j<28;j++){
      const x=nrand(992-j)*w,y=(.61+nrand(j)*.134)*g;
      const bw=(.012+nrand(j+12)*.038)*w;
      rect(x,y,bw,g-y,paint.land[1]);rect(x+bw*.2,y-3,bw*.53,4,paint.land[1]);
      if(j%2)rect(x+bw/2,y-13,1,14,paint.land[1]);
      for(let k=1;k<7;k++)if((j+k)%3)rect(x+2+3*(k%3),y+3+5*(k>>2),1,1,paint.rim+'9e');
    }
    ridge(1);
    function mast(x,y,u,col){
      const height=g-y;
      for(const f of [-1,1]){
        dotLine(x+f*u*.16,y,x+f*u,g,2,col);
        dotLine(x,y,x+f*u*1.5,y+u*1.54,1,col);
      }
      for(let i=0;i<5;i++){
        const v=i/5,s=u*(.17+v*.85);
        dotLine(x-s,y+height*v,x+s,y+height*(v+.2),1,col);
        dotLine(x+s,y+height*v,x-s,y+height*(v+.2),1,col);
      }
      for(const i of [1,1.56])rect(x-u*1.55,y+i*u,3.1*u,2,col);
      rect(x,y-u*.78,1,u*.88,col);rect(x-1,y-u*.76,3,2,'#ff9b79');
      return {x,y:y+u};
    }
    const poles=[[-.04,.25],[.16,.398],[.333,.59],[.817,.47],[1.012,.237]];
    const towers=poles.map(([x,y],i)=>mast(x*w,g*(y+(phase-1)*.021*(i%2?1:-1)),Math.max(5,g*.066),paint.land[2]));
    for(let j=0;j<towers.length-1;j++){
      const a=towers[j],b=towers[j+1];
      for(let i=0;i<2;i++){
        for(let x=a.x;x<b.x;x++){
          const u=(x-a.x)/(b.x-a.x);
          if(j===2&&u>.34&&u<.83)continue;
          const sag=g*(j===2?.32:.07+i*.029)*4*u*(1-u);
          rect(x,lerp(a.y,b.y,u)+sag+i*5,1,j===2?2:1,paint.land[2]);
        }
      }
    }
    ridge(2);
    if(phase===2){
      for(let i=0;i<w;i+=11)rect(i,g*.703,3,g*.2,paint.land[3]);
      rect(0,g*.7,w,5,paint.land[3]);rect(0,g*.682,w,1,paint.land[3]);
    }
    ridge(3);
    for(let i=0;i<315;i++){
      const x=nrand(i)*w,y=g*(.80+.198*nrand(i+35));
      rect(x,y,1+nrand(i*10)*14,1,i%3?'#1012249c':paint.light+'35');
    }
    rect(0,g+1,w,bg.height-g,paint.land[4]);
    rect(0,g,w,1,paint.rim);
    for(let i=0;i<118;i++){
      const x=nrand(615+i)*w,y=g+1+nrand(i*32)*13;
      rect(x,y,1+nrand(i*35)*18,1,paint.rim+(i%4?'45':'81'));
    }
    cache={key,bg,zoom};return cache;
  }
  function light(x,y,r,color){
    const spread=c.createRadialGradient(x,y,0,x,y,r);
    spread.addColorStop(0,color);spread.addColorStop(1,color.slice(0,7)+'00');
    dot(x,y,r,spread);
  }
  function halo(x,y,r,color,width,a=0,b=tau){
    c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function diamond(x,y,r,color){
    c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function sky(s,phase,t){
    const {top,ground,h}=current,{bg,zoom}=backplate(phase);
    c.imageSmoothingEnabled=false;
    c.drawImage(bg,0,top,bg.width*zoom,bg.height*zoom);
    const time=quiet.matches?0:t;
    if(phase===2){
      for(let i=0;i<176;i++){
        const x=(nrand(i)*W+time*(145+i%7*12))%(W+90)-56;
        const y=(nrand(i+145)*h+time*(521+i%7*37))%(h+55)+top-52;
        line(x,y,x+8,y+24,'#cffeff2b',1);
      }
    }else{
      for(let i=0;i<72;i++){
        const u=(nrand(i*5)+time*(.036+.017*(i%5)))%1;
        const x=(nrand(i+982)*W+time*21+i*3.5)%W;
        const y=ground-u*h*.72;
        c.globalAlpha=Math.sin(pi*u)*.76;
        box(x,y,i%4===0?4:2,2,0,i%2?gold:worlds[phase-1].rim);
      }
      c.globalAlpha=1;
    }
    if(!quiet.matches&&phase===3){
      const x=W*.698,y=top+h*.44,r=Math.min(W*.134,h*.205);
      for(let i=0;i<6;i++){
        const a=t*.15+i*1.046;
        halo(x,y,r*1.14,'#ffad864f',1,a,a+.72);
        diamond(x+Math.cos(a)*r*1.14,y+Math.sin(a)*r*1.14,2,gold);
      }
    }
    const grad=c.createLinearGradient(0,top,0,top+h*.37);
    grad.addColorStop(0,'#040714dd');grad.addColorStop(.44,'#05091d96');grad.addColorStop(1,'#050a1b00');
    box(0,top,W,h*.37,0,grad);
    line(0,ground,W,ground,worlds[phase-1].rim,1.45);
  }
  function shadow(x,y,r,ink){
    c.save();c.translate(x,y);c.scale(1,.105);dot(0,0,r,ink);c.restore();
  }
  // Tint the existing offline sprite once. Articulated feet still pick
  // individual pixels from the same source as the ordinary guardian.
  function plates(){
    if(!offlineSource.complete||!offlineSource.naturalWidth)return null;
    if(!tinted){
      tinted=['#101424','#f6bc79','#acebff','#ff8e77','#ffffd8','#9d80ea'].map(col=>{
        const img=document.createElement('canvas');img.width=80;img.height=86;
        const k=img.getContext('2d');k.drawImage(dinoMask,0,0);
        k.globalCompositeOperation='source-in';k.fillStyle=col;k.fillRect(0,0,80,86);return img;
      });
    }
    return tinted;
  }
  function guardian(s,d,x,y,t,ghost=false){
    const p=plates();if(!p)return;
    const {sx,sy}=current;
    const face=d.face,broken=s.action==='broken'||s.action==='execute';
    const run=d.act==='rush'||d.act==='pace',air=d.h>5;
    const wind=s.action==='tell'?s.step/s.total:0;
    const size=1.29,stamp=s.phase===3?red:s.phase===2?mint:gold;
    c.save();c.translate(x,y);
    if(!ghost){
      shadow(0,current.ground-y,60*sx,'#060916ad');
      light(0,-sy*56,94*sy,broken?'#ffcd7369':stamp+'38');
    }
    c.scale((current.narrow?sy:sx)*size*face,sy*size);
    c.imageSmoothingEnabled=false;
    if(broken){c.scale(1,.78);c.rotate(.19)}
    else if(!quiet.matches){
      const speed=s.action==='approach'?11:18;
      const bob=run?Math.abs(Math.sin(t*speed))*.045:Math.sin(t*2.8)*.014;
      c.scale(1+wind*.045,1-wind*.136-bob);
      if(d.act==='rush')c.rotate(.12);
      if(air)c.rotate(s.step<15?-.16:.14);
    }
    const leg=run?Math.floor(t*14)%2:-1;
    function stampDino(img,dx,dy){
      c.drawImage(img,0,0,80,70,-40+dx,-86+dy,80,70);
      for(let i=0;i<2;i++){
        const cut=20+i*14,raised=air||leg===i;
        c.drawImage(img,cut,70,14,16,cut-40+(raised?-3:0)+dx,-16+dy,14,raised?10:16);
      }
    }
    stampDino(p[ghost?5:s.phase],-1,-2);stampDino(p[ghost?5:s.phase],1,0);
    stampDino(p[d.hurt>3?4:0],0,0);
    const eye=ghost?'#c8aaff':s.cue?(s.answer==='guard'?gold:red):stamp;
    if(d.hurt<=3){
      box(7,-81,6,6,0,eye);
      if(broken)line(5,-76,13,-81,ink,2);
      if(d.act==='rush'||s.cue)line(-19,-78,6,-78,eye+'a5',2);
      const collar=broken?gold:s.phase===3?'#e75b74':s.phase===2?'#47bce3':'#d05239';
      box(-7,-56,26,6,0,collar);box(-6,-56,20,2,0,eye);
      for(let j=0;j<11;j++){
        const dy=Math.round(Math.sin(j*.57+t*7)*2.1)-(run?j*.44:0);
        box(-11-j*4,-55+dy,4,j<8?5:3,0,j%3===0?eye:collar);
      }
      if(s.phase>1){
        for(let j=0;j<4;j++)box(-10-5*j,-50+j*4,4,8,0,j%2?collar:eye);
      }
      if(s.phase===3)for(let i=0;i<3;i++){
        box(4+i*9,-94-(i%2)*4,5,9+(i%2)*4,0,red);
        box(4+i*9,-94-(i%2)*4,5,3,0,gold);
      }
    }
    c.restore();
    if(ghost)return;
    if(s.cue&&s.action!=='broken'&&s.action!=='execute'){
      const guard=s.answer==='guard',col=guard?gold:red,k=quiet.matches?0:s.cue;
      const xx=x+face*13*sx,yy=y-sy*102;
      light(xx,yy,(29+k*2)*sy,col+'a5');
      if(guard){
        const w=(17+k*1.7)*sy;
        line(xx-w,yy,xx+w,yy,white,2);line(xx,yy-w*.7,xx,yy+w*.7,col,2);
        halo(xx,yy,(30-k)*sy,col,2);
      }else{
        for(const n of [-1,1]){
          line(xx+n*9,yy+7,xx+n*22,yy-6,red,3);
          line(xx+n*22,yy-6,xx+n*31,yy+3,red,3);
        }
      }
    }
    if(broken&&s.action==='broken'){
      halo(x,y-43*sy,74*sy,'#ffda7b55',2);
      halo(x,y-43*sy,74*sy,gold,3,-pi/2,tau*s.remaining/s.total-pi/2);
    }
  }
  function markLane(x1,x2,h,col){
    const x=Math.min(X(x1),X(x2)),w=Math.abs(X(x2)-X(x1)),y=Y(h);
    const bottom=current.ground;
    box(x,y,w,bottom-y,0,col+'1a');
    line(x,bottom-3,x+w,bottom-3,col,2);
    for(let i=x+7;i<x+w-6;i+=15)line(i-3,bottom-9,i+3,bottom-3,col+'8a',1.2);
  }
  function guides(s,d,t){
    if(!['tell','attack'].includes(s.action))return;
    const {sx,sy,ground,top}=current;
    const prep=s.action==='tell',u=prep?s.step/s.total:1;
    const col=s.answer==='guard'?gold:red;
    const ox=s.from.x,tx=s.aim.x,target=s.dest;
    const a=X(ox),b=X(tx),dir=s.dir;
    c.save();
    if(['bolt','eclipse','cactus'].includes(s.move)){
      for(const [j,pos] of s.columns.entries()){
        const x=X(pos),r=s.move==='cactus'?73:Math.min(350,(ground-top-21)/sy);
        const delay=s.move==='eclipse'&&j>=3;
        if(!prep&&s.move==='eclipse'&&(delay?s.step>31:s.step>16))continue;
        const color=delay?'#ffb166':red;
        markLane(pos-43,pos+43,r,color);
        line(x,Y(r),x,ground,color+'8e',1.5);
        line(x-40*sx,ground-7,x-40*sx,ground-7-35*sy*u,color,2);
        line(x+40*sx,ground-7,x+40*sx,ground-7-35*sy*u,color,2);
        if(prep)diamond(x,Y(r*.61+12),4+3*u,color);
      }
    }else if(s.move==='quake'||s.move==='high'){
      const r=s.move==='quake'?96:56;
      markLane(tx-r,tx+r,s.move==='quake'?53:98,col);
      c.setLineDash([5,7]);
      c.beginPath();c.moveTo(a,Y(64));
      c.quadraticCurveTo((a+b)/2,Y(s.move==='quake'?427:365),b,Y(46));
      c.lineWidth=1.5;c.strokeStyle=col+'92';c.stroke();
    }else if(s.move==='birds'){
      c.setLineDash([4,7]);c.strokeStyle=gold+'a8';c.lineWidth=1.6;
      c.beginPath();c.moveTo(X(tx-360*dir),Y(231));
      c.quadraticCurveTo(X(tx),Y(-150),X(tx+360*dir),Y(231));c.stroke();
    }else if(s.move==='tail'){
      markLane(ox-198,ox+198,80,col);
      c.setLineDash([5,5]);line(X(ox-198),Y(62),X(ox+198),Y(62),col,1.5);
    }else if(s.move==='bite'){
      markLane(target+dir*6,target+dir*118,90,col);
    }else{
      const wave=['wave','breath'].includes(s.move);
      const end=wave?(dir===1?1100:0):target;
      const height=s.move==='wave'?42:wave?68:92;
      markLane(ox,end,height,col);
      const y=Y(height*.51),min=Math.min(X(end),a),max=Math.max(X(end),a);
      const start=quiet.matches?0:dir*(t*78%25);
      for(let x=min+start;x<max;x+=25){
        if(x<min)continue;
        line(x-6*dir,y-5,x,y,col+'9a',1.7);line(x,y,x-6*dir,y+5,col+'9a',1.7);
      }
    }
    c.restore();
  }
  function hazards(s,d,t){
    const {sx,sy,ground}=current;
    for(const z of s.targets){
      const x=X(z.x),y=Y(z.h),w=z.w*sx,h=z.height*sy;
      if(z.kind==='echo'){
        c.save();c.globalAlpha=.75;
        guardian(s,{...d,h:0,act:'rush',face:z.dir},x,ground,t,true);
        c.restore();continue;
      }
      if(z.kind==='rush'||z.kind==='pounce'){
        for(let i=0;i<6;i++)line(x-35*sx*z.dir,y+(i-3)*9*sy,x-(86+i%3*37)*sx*z.dir,y+(i-3)*10*sy,gold+'a9',1.8);
      }else if(z.kind==='tail'||z.kind==='jaw'){
        c.save();c.translate(x,y);c.scale(w/2,h/2);
        c.beginPath();c.arc(0,0,1,-.49,pi+.49);c.quadraticCurveTo(0,1.28,Math.cos(.49),-Math.sin(.49));
        c.fillStyle='#ffd67ac9';c.fill();c.restore();
      }else if(z.kind==='cactus'){
        const k=w/16;
        box(x-2*k,ground-h,4*k,h,1,red);box(x-k,ground-h,2*k,h,0,'#ffe6cd');
        for(const f of [-1,1]){
          box(x+f*4*k-2*k,ground-h*.5,4*k,5*sy,0,red);
          box(x+f*5*k-k,ground-h*.8,2*k,h*.35,1,red);
        }
      }else if(z.kind==='eclipse'||z.kind==='bolt'){
        box(x-w*.5,y-h*.5,w,h,0,'#ff3b507a');
        light(x,ground-29,82*sy,'#ff482daa');
        let last=x;
        for(let i=1;i<=12;i++){
          const next=x+(nrand(i*7+z.id+s.step)-.5)*w*.7;
          const prev=ground-(i-1)*h/12,yy=ground-i*h/12;
          line(last,prev,next,yy,red,w*.20);line(last,prev,next,yy,white,w*.068);
          last=next;
        }
      }else if(z.kind==='bird'){
        c.save();c.translate(x,y);c.scale(sx*z.dir,sy);
        const up=((s.step>>2)%2)?1:-1;
        box(-17,-4,43,10,0,gold);box(12,-10,11,6,0,white);box(25,0,7,3,0,white);
        for(let i=0;i<6;i++)box(-2-i*5,-4+i*up*3,9,6,0,i%2?white:gold);c.restore();
      }else{
        light(x,y,w*1.32,z.block?'#ffba41cc':'#ff6058bf');
        for(let i=0;i<6;i++){
          box(x-(i*7+3)*sx*z.dir,y-i%3*4*sy,8*sx,6*sy,0,i%2?white:gold);
        }
        diamond(x,y,h*.43,z.block?gold:red);diamond(x,y,h*.27,white);
      }
    }
    for(const w of s.shots){
      const x=X(w.x),y=Y(w.h),f=Math.sign(w.vx);
      light(x,y,56*sy,'#2affdf8c');
      for(let i=0;i<4;i++)line(x-45*f*sx,y+i*3,x+9*f*sx,y,mint+'aa',2);
      halo(x-13*f*sx,y,24*sy,mint,4,f>0?-1.31:1.85,f>0?1.31:4.45);
      halo(x-13*f*sx,y,22*sy,white,2,f>0?-1.21:1.96,f>0?1.21:4.34);
    }
  }
  function fighters(duel,t,drawHero){
    const {s,hero:q,dino:d}=duel,{sx,sy,ground,h,top}=current;
    const x=X(q.x),y=Y(q.h),dx=X(d.x),dy=Y(d.h);
    const executing=s.action==='execute',u=s.step/s.total;
    const emphasis=executing?clamp(Math.min(u*4,(1-u)*3.5),0,1):0;
    if(executing){
      box(0,top,W,H-top,0,'#030816'+Math.round(184*emphasis).toString(16).padStart(2,'0'));
      if(!quiet.matches){
        for(let i=0;i<16;i++){
          const xx=(nrand(i)*W+u*1548)%(W+110)-87;
          const yy=top+nrand(i+991)*h;
          line(xx,yy,xx+52,yy-3,'#fff4dd31',1.2+i%2);
        }
      }
    }
    c.save();
    if(!quiet.matches&&executing){
      const z=1+emphasis*(current.narrow?.42:.96);
      const cy=dy-54*sy;
      c.translate(lerp(dx,W/2,emphasis),lerp(cy,top+h*.56,emphasis));
      c.scale(z,z);c.translate(-dx,-cy);
    }
    if(!quiet.matches&&s.shake&&s.mode==='live'){
      c.translate(Math.sin(s.frames*1.76)*s.shake*21,Math.sin(s.frames*2.87)*s.shake*17);
    }
    guides(s,d,t);
    if(!quiet.matches&&s.action==='attack'&&d.act==='rush'){
      for(let i=3;i>=1;i--){
        c.save();c.globalAlpha=.35-i*.075;
        guardian(s,d,dx-i*27*d.face*sx,dy,t,true);c.restore();
      }
    }
    guardian(s,d,dx,dy,t);
    hazards(s,d,t);
    shadow(x,ground,34*sx,'#050a17cf');
    for(const g of s.ghosts){
      const x=X(g.x),y=Y(g.h+27);
      c.save();c.globalAlpha=g.life/20;
      halo(x,y,27*sy,mint,2,-1.7,2.2);
      line(x,y+8,x-g.dir*45*sx,y+17,mint,2.1);c.restore();
    }
    c.save();
    light(x,y-36*sy,47*sy,'#071528d9');
    if(q.roll){
      const a=(23-q.roll)/23;
      c.translate(x,y-25*sy);
      halo(0,0,29*sy,mint,3,-1.1+a*tau,1.29+a*tau);
      c.rotate(quiet.matches?.45*q.rollDir:q.rollDir*a*tau);
      c.scale(1,.8);c.translate(-x,-y+32*sy);
    }
    if(q.hurt>0)c.globalAlpha=.65;
    drawHero();c.restore();
    if(q.guarding||q.parry){
      const angle=q.face===1?0:pi,col=q.parry?gold:mint;
      halo(x,y-38*sy,42*sy,'#0c142c',7,angle-1.15,angle+1.15);
      halo(x,y-38*sy,42*sy,col,q.parry?5:2.8,angle-1.15,angle+1.15);
      diamond(x+q.face*41*sy,y-38*sy,7,col);
    }
    if(q.drink){
      halo(x,y-30*sy,39*sy,'#273951',5);
      halo(x,y-30*sy,39*sy,mint,4,-pi*.5,(1-q.drink/49)*tau-pi*.5);
      for(let j=0;j<4;j++)label('+',x+(j%2?16:-17),y-18-(49-q.drink+j*17)%76,15,mint,'center',800,mono);
    }
    c.save();bladeFx.draw(c);c.restore();
    for(const p of s.dust){
      c.globalAlpha=Math.min(1,p.life/9);
      const col={mint,gold,red}[p.color];
      box(X(p.x),Y(p.h),Math.max(2,3*sx),Math.max(2,3*sy),0,col);
    }
    c.globalAlpha=1;
    if(executing&&s.step>=23&&s.step<48){
      const k=(s.step-23)/25,angle=[-.42,1.25,.6][s.executions%3];
      c.save();c.translate(dx,dy-51*sy);c.scale(s.strikeDir,1);
      c.globalAlpha=1-k;
      const color=[gold,mint,'#ffabb5'][s.executions%3];
      light(0,0,100*sy,color+'84');
      for(let i=0;i<(s.executions%3===0?2:1);i++){
        c.save();c.rotate(i?-angle:angle);
        for(const [w,col] of [[6,color],[2.2,white]]){
          const l=(quiet.matches?73:215+103*k)*sx;
          c.beginPath();c.moveTo(-l,0);c.lineTo(0,-w);c.lineTo(l,0);c.lineTo(0,w);
          c.closePath();c.fillStyle=col;c.fill();
        }
        c.restore();
      }
      c.restore();
    }
    c.restore();
    if(executing&&s.step>=23){
      label('处决   −'+s.lastDamage,W/2,top+h*.83,shortText(21),white,'center',750);
    }
    if(!executing&&s.mode==='live'&&s.action!=='change'&&s.action!=='broken'){
      const msg=s.tipTime?s.tip:'';
      if(msg&&msg!=='体力不足'){
        const px=clamp(x,74,W-74),py=clamp(y-113*sy,top+65,ground-33);
        const col={gold,mint,red}[s.tipInk];
        const w=Math.min(182,30+msg.length*13);
        box(px-w*.5,py-12,w,24,5,'#060e20df');
        label(msg,px,py,12,col,'center',700,sans,w-12);
      }
    }
  }
  const shortText=n=>current.short||current.narrow?Math.max(11,Math.round(n*.77)):n;
  function health(s){
    const {top,short,narrow}=current;
    const x=narrow?14:short?18:34,bar=narrow?W*.36:Math.min(213,W*.19),y=top+(short?17:26);
    const gw=bar/10;
    for(let i=0;i<10;i++){
      box(x+gw*i,y,gw-2,short?6:8,1,i<s.life?'#f16c64':'#443347');
      if(i<s.life)line(x+gw*i,y,x+gw*(i+1)-3,y,'#ffac94',1);
    }
    box(x,y+13,bar-2,short?4:5,2,'#263b49');
    box(x,y+13,(bar-2)*s.stamina/100,short?4:5,2,s.stamina<24?'#ef9471':mint);
    const py=y+(short?28:35);
    for(let i=0;i<3;i++){
      const a=x+3+i*15,col=i<s.flasks?gold:'#615971';
      box(a,py-7,6,3,0,col);box(a-1,py-4,8,9,2,'#0f1a2d',col,1);
      if(i<s.flasks)box(a+1,py,4,4,0,col);
    }
    label(valley.touchMode()?'药瓶':'Q  药瓶',x+55,py,short?10:12,dim,'left',600);
    const mid=W/2,py2=narrow?top+89:top+(short?19:28),meter=narrow?W-36:Math.min(532,W*.405);
    const side=mid-meter/2;
    label(numerals[s.phase-1]+'   '+s.phaseName,mid,py2,shortText(17),white,'center',700);
    const ly=py2+(short?15:20);
    box(side,ly,meter,8,2,'#382534','#897076',1);
    const portion=meter*s.hp/s.max;
    box(side,ly,portion,8,2,'#d95150');
    if(portion>1)line(side,ly+1,side+portion,ly+1,'#ff947a',1.4);
    for(let i=1;i<3;i++){
      const k=side+meter*i/3;
      line(k,ly-1,k,ly+9,'#271321',2);
      diamond(k,ly+4,3,'#ffdab1');
    }
    for(const xx of [side-4,side+meter+4])diamond(xx,ly+4,4,'#e1b58a');
    const pw=(meter-48)*s.poise/s.poiseMax;
    line(side+24,ly+16,side+meter-24,ly+16,'#4e4151',3.5);
    if(pw>0)line(side+24,ly+16,side+24+pw,ly+16,gold,3.5);
    if(!short&&!narrow){
      label('离线守门人',side,py2,13,dim,'left',600);
      label(s.hp+' / '+s.max,side+meter,py2,12,'#f1cbc0','right',600,mono);
    }
    label(clock(s.time),W-(narrow?49:69),top+(short?22:32),shortText(18),white,'right',700,mono);
    if(!short)label('超级困难',W-(narrow?49:69),top+55,12,gold,'right',600);
  }
  function ready(s){
    const {top,h,short,touch,narrow}=current,mid=W/2;
    const cy=top+h*(short?.327:.37);
    const fs=clamp(h*.104,short?28:35,72);
    const w=short?155:206;
    c.save();
    light(mid,cy,Math.min(W*.47,h*.49),'#080912bf');
    const y=cy-fs*.88;
    const title='超级困难    /    约 10 分钟';
    const extra=short?72:91;
    for(const side of [-1,1]){
      line(mid+side*extra,y,mid+side*w*.81,y,'#ffdfa48a',1);
      diamond(mid+side*w*.81,y,3,gold);
    }
    shade(7,1,()=>{
      label(title,mid,y,short?11:14,gold,'center',650,sans,2*extra-6);
      label('断 网 长 夜',mid,cy,fs,white,'center',850,serif,W-25);
      label('离线守门人   ·   '+numerals[s.phase-1]+'  '+s.phaseName,mid,cy+fs*.88,short?12:16,'#ffebcd','center',600);
    },'#050616');
    c.restore();
    if(!short&&!narrow)label('小恐龙  /  '+(s.phase>1?'阶段续战':'三阶段挑战'),29,top+31,13,dim,'left',600);
    if(!short&&s.phase===1&&!touch)label('P   查看操作',W-64,top+32,13,dim,'right',500);
  }
  function telegraph(s){
    const {top,h,narrow,short}=current;
    let text,color,bar=0;
    if(s.action==='tell'||s.action==='attack'){
      const id=s.index+1;
      const reply=s.answer==='guard'?(s.cue?'弹反':'格挡'):s.answer==='jump'?'跳跃':'翻滚';
      const chain=s.sequence.length>1?id+' / '+s.sequence.length+'    ':'';
      text=chain+s.moveName+'    ·    '+reply;
      color=s.answer==='guard'?gold:red;
      bar=s.action==='attack'?1:s.step/s.total;
    }else if(s.action==='rest'){
      text='露出破绽';color=mint;bar=s.remaining/s.total;
    }else if(s.action==='broken'){
      text='架势崩溃';color=gold;bar=s.remaining/s.total;
    }else return;
    const w=short?191:243,hh=short?27:33;
    const y=narrow?top+159:top+(short?78:101);
    if(y>top+h*.59)return;
    box(W/2-w/2,y-hh/2,w,hh,5,'#080e20db',color+'88');
    label(text,W/2,y-1,short?12:14,color,'center',650,sans,w-14);
    if(bar>0)line(W/2-w/2+6,y+hh/2-1,W/2-w/2+6+(w-12)*bar,y+hh/2-1,color,2);
  }
  function foot(s){
    const {ground,short,band,touch}=current;
    if(touch){
      if(s.mode==='live')networkControls.stick.draw(c,true);
      else if(s.mode==='ready')label('点盾牌弹反   ·   亮红光时跳跃或翻滚',W/2,ground+band*.5,13,dim,'center',500,sans,W-24);
      return;
    }
    const y=ground+band*.59;
    const items=[['A D','移动'],['空格','跳跃'],['S','下劈'],['J','斩击'],['K','剑波'],['L','格挡'],['Shift','翻滚'],['Q','喝药']];
    const w=Math.min((W-20)/items.length,118);
    for(const [i,[key,desc]] of items.entries()){
      const x=W*.5+(i-(items.length-1)*.5)*w;
      const bw=key.length>1?37:23;
      const col=key==='L'?gold:key==='Shift'?red:dim;
      box(x-bw/2-17,y-11,bw,22,4,'#141c30',col+'86');
      label(key,x-17,y+.6,12,col,'center',700,mono,bw-5);
      label(desc,x+bw/2-10,y,short?11:12,white,'left',550);
    }
  }
  const symbols={
    roll:'M1 8H7 M1 16H7 M7 5L14 12 7 19 M14 5L21 12 14 19',
    guard:'M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM12 7V16',
    jump:'M5 12L12 5 19 12 M12 5V20 M5 20H19',
    attack:'M3 21L9 15 M5 11L13 19 M7 13L18 2 22 2 22 6 11 17',
    dive:'M12 2V8 M6 8H18 M9 9V17L12 21 15 17V9 M4 15L4 19 M20 15V19',
    wave:'M5 3Q22 12 5 21Q16 12 5 3 M14 3Q25 12 14 21',
    heal:'M8 3H16 M9 4V9L5 12V20H19V12L15 9V4 M9 15H15M12 12V18'
  };
  function button(b,s,duel){
    const {id,x,y,r,w,h}=b;
    if(r){
      const on=id==='attack'&&s.action==='broken'||id==='guard'&&duel.hero.guarding;
      const exhausted=id==='heal'&&!s.flasks||id==='roll'&&duel.hero.evade;
      const col=on?gold:exhausted?'#697384':id==='guard'?gold:id==='heal'?mint:white;
      dot(x,y,r,id==='attack'?'#235269':'#13203a');
      halo(x,y,r,col,1.3);
      if(on&&id==='attack')label('处决',x,y,14,col,'center',750);
      else at(x-r*.56,y-r*.56,r*.0467,()=>path(symbols[id],null,col,2));
      return;
    }
    if(id==='pause'&&s.mode!=='paused'){
      box(x+12,y+12,4,14,1,white);box(x+21,y+12,4,14,1,white);return;
    }
    const words={home:'返回断网页',enter:current.touch?'轻触开战':'J   开始挑战',restart:'从本阶段重试',pause:'继续战斗',
      execute:(duel.near()?(current.touch?'点按':'E  '):'靠近')+'处决   '+(s.remaining/60).toFixed(1)+' s'};
    const secondary=id==='home'||id==='execute'&&!duel.near();
    const color=secondary?dim:gold;
    box(x,y,w,h,5,secondary?'#141929f2':'#f9ce82',color,1.25);
    if(!secondary){
      line(x+8,y+3,x+w-8,y+3,'#fff2b4',1);
      line(x+8,y+h-3,x+w-8,y+h-3,'#c88241',1);
    }
    label(words[id],x+w*.5,y+h*.5,shortText(id==='execute'?15:16),secondary?white:'#28170e','center',700,sans,w-10);
  }
  function veil(s){
    const {top,h,short,narrow,touch}=current;
    const mid=W*.5,pause=s.mode==='paused',lost=s.mode==='lost';
    if(s.action==='change'&&!lost){
      const f=Math.min(1,s.step/28,(s.remaining+1)/27);
      c.save();c.globalAlpha=clamp(f,0,1);box(0,top,W,H-top,0,'#050917ee');
      const cy=top+h*.5;
      label('第 '+numerals[s.nextPhase-1]+' 阶段',mid,cy-45,16,gold,'center',600);
      label(['断线荒原','暴雨峡谷','日蚀长夜'][s.nextPhase-1],mid,cy,shortText(42),white,'center',800,serif);
      label('已抵达新的重试点',mid,cy+47,14,dim,'center',600);
      c.restore();
    }
    if(!lost&&!pause)return;
    const center=top+(H-top)*.5,dist=Math.min(1,(H-top)/465),cx=mid;
    box(0,top,W,H-top,0,pause?'#050b1aef':'#090915cb');
    if(lost){
      label('信 号 中 断',cx,center-48,shortText(42),'#ff9584','center',750,serif);
      label(numerals[s.phase-1]+'  '+s.phaseName+'    /    '+clock(s.time)+'    /    处决 '+s.executions+' 次',
        cx,center+5,shortText(15),white,'center',600,sans,W-26);
      return;
    }
    label('断网长夜  ·  已暂停',cx,center-157*dist,shortText(25),white,'center',750);
    const tips=touch?[
      ['移动 / 跳跃','用左摇杆移动，点上箭头跳跃或二段跳。'],
      ['大剑 / 剑波','上推挥剑可上挑，点倒剑下劈。'],
      ['盾牌','按住格挡，金光亮起时点按弹反。'],
      ['双箭头','红色攻击只能闪避或跳开。'],
      ['药瓶','喝药回复 4 点生命，受击会打断。'],
      ['处决','打空架势，贴近后点大剑处决。']
    ]:[
      ['A D  /  空格','左右移动，跳跃或二段跳。'],
      ['J  /  K  /  S','挥剑、发波、下劈。W 配合 J 上挑。'],
      ['L','按住格挡，金光亮起时点按弹反。'],
      ['Shift','翻滚躲红光，体力耗尽时先松开防守。'],
      ['Q','喝药回复 4 点生命，受击会打断。'],
      ['E  /  J','打空架势后靠近处决。每阶段末必须处决。']
    ];
    const width=Math.min(W-31,492),left=cx-width/2;
    tips.forEach(([key,words],i)=>{
      const y=center+(-98+35*i)*dist;
      label(key,left,y,narrow||short?12:14,gold,'left',650,sans,width*.24);
      label(words,left+width*.26,y,narrow||short?12:14,white,'left',500,sans,width*.74);
    });
  }
  function draw(drawHero){
    const duel=valley.duel,{s}=duel,geo=geometry();
    const t=valley.data.t;
    c.save();
    c.beginPath();c.rect(0,geo.top,W,H-geo.top);c.clip();
    sky(s,s.phase,t);fighters(duel,t,drawHero);
    if(s.mode==='ready')ready(s);
    else{
      health(s);
      if(s.mode==='live')telegraph(s);
    }
    foot(s);
    veil(s);
    for(const b of controls())button(b,s,duel);
    c.restore();
  }
  return {draw,controls,entry,drawEntry,atPoint,geometry};
})();
