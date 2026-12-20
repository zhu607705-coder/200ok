'use strict';
function routeMedia(){
  const cache=new Map(),shown=new Set();
  function make(name){
    if(cache.has(name))return cache.get(name);
    const video=name.endsWith('.mp4');
    const img=video?document.createElement('video'):new Image();
    if(video){img.loop=true;img.muted=true;img.playsInline=true;img.preload='auto'}
    img.src=siteUI.asset(name);
    cache.set(name,img);
    return img;
  }
  function image(name,x,y,w,h,r=0){
    let src=make(name);
    if(name.endsWith('.mp4')){
      shown.add(src);
      if(src.readyState<2)src=make(name.replace('.mp4','-cover.jpg'));
    }
    const sw=src.videoWidth||src.naturalWidth,sh=src.videoHeight||src.naturalHeight;
    if(!sw||!sh||w<=0||h<=0)return false;
    const scale=Math.max(w/sw,h/sh),iw=w/scale,ih=h/scale;
    c.save();if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.clip()}
    c.drawImage(src,(sw-iw)/2,(sh-ih)/2,iw,ih,x,y,w,h);c.restore();
    return true;
  }
  function sync(play,speed=1){
    for(const m of cache.values()){
      if(!m.play)continue;
      if(play&&shown.has(m)&&!document.hidden){
        if(m.playbackRate!==speed)m.playbackRate=speed;
        if(m.paused&&!m.failed)m.play().catch(err=>{if(err.name!=='AbortError')m.failed=true});
      }else if(!m.paused)m.pause();
    }
    shown.clear();
  }
  return {image,sync};
}

function drawFighters(g){
  const {p,e}=g;
  function drawOne(a,opponent){
    const rival=a===e;
    const ink=rival?'#fb5b42':'#08b5cc';
    const deep=rival?'#b72c1e':'#006c82';
    const x=a.x,y=a.y;
    const invisible=a.inv>.2&&Math.floor(a.inv*16)%2===1;
    c.save();
    const bright=g.dark&&a.y>100;
    const tint=c.createRadialGradient(x,y-31,2,x,y-31,48);
    tint.addColorStop(0,bright?'#071025e8':'#ffffffeb');tint.addColorStop(1,bright?'#07102500':'#ffffff00');
    dot(x,y-31,48,tint);
    if(a.on){c.beginPath();c.ellipse(x,y,19,3,0,0,Math.PI*2);c.fillStyle='#18283e34';c.fill()}
    if(a.action&&a.windup){
      c.save();c.setLineDash([5,5]);
      if(a.action==='shot'){
        line(x,y-32,a.tx,a.ty,'#ff573ba1',1.6);
        dot(a.tx,a.ty,4,'#f25e39');
      }else{
        const w=a.action==='rush'?235:99;
        line(x,y-22,x+w*a.face,y-22,'#f0503b',2);
        box(x+(a.face===1?0:-w),y-47,w,47,4,'#f043301a');
      }
      c.restore();label('!',x,y-94,20,'#f43f27','center',850,mono);
    }
    if(a.guard>0||a.lock>0){
      c.strokeStyle=a.lock?'#8aafff':'#20ccc2';c.lineWidth=2;c.beginPath();
      c.arc(x,y-31,39,0,Math.PI*2);c.stroke();
    }
    c.globalAlpha=invisible?.55:1;
    arenaRig.draw(a,bright);
    c.save();
    const style=a.slashStyle||'slash1';
    const dur=a.slashDur||.21;
    const prog=a.slash>0?clamp(1-a.slash/dur,0,1):0;
    const handOffX=style==='slash1'&&a.slash>0?15:style==='slashUp'&&a.slash>0?4:style==='slashDown'&&a.slash>0?2:9;
    const handOffY=style==='slashUp'&&a.slash>0?-40:style==='slashDown'&&a.slash>0?-18:-29;
    c.translate(x+handOffX*a.face,y+handOffY);
    c.scale(a.face,1);
    let swordAngle=a.windup?-1.2:-.52;
    if(a.slash>0){
      const eProg=1-(1-prog)**3;
      if(style==='slash2') swordAngle=1.35-eProg*2.75;        // Backhand rising upward sweep
      else if(style==='slashUp') swordAngle=.55-eProg*2.85;   // Skyward rising uppercut
      else if(style==='slashDown') swordAngle=.25+eProg*2.35; // Downward pogo crescent
      else swordAngle=-1.55+eProg*2.85;                       // Heavy downward forward cleave
    }else if(a.castPose>0){
      swordAngle=0;
    }else if(a.dive){
      swordAngle=Math.PI/2;
    }
    const glow=g.dark?'#edffff':deep;
    if(a.slash>0){
      // Bold Hollow-Knight style crescent smear + layered ASCII slash trails
      const fadeOut=clamp((1-prog)*1.7,0,1);
      c.save();
      const flipY=style==='slash2'||style==='slashUp'?-1:1;
      const baseRot=style==='slashUp'?-Math.PI/2:style==='slashDown'?Math.PI/2:0;
      c.rotate(baseRot);
      c.scale(1,flipY);
      const R=style==='slashUp'||style==='slashDown'?64:74;
      const startA=-1.35+prog*.35;
      const endA=startA+1.85+prog*.45;
      // Outer glowing crescent body
      c.globalAlpha=fadeOut*.32;
      c.fillStyle=ink;
      c.beginPath();
      c.arc(0,0,R+10,startA,endA);
      c.arc(-10,0,R-14,endA,startA,true);
      c.closePath();c.fill();
      // Razor white-hot inner edge
      c.globalAlpha=fadeOut*.92;
      c.fillStyle=g.dark?'#ffffff':'#e8fdff';
      c.beginPath();
      c.arc(0,0,R+4,startA+.15,endA);
      c.arc(-5,0,R-5,endA,startA+.15,true);
      c.closePath();c.fill();
      // Sharp outer stroke
      c.globalAlpha=fadeOut*.85;
      c.strokeStyle=glow;c.lineWidth=2.6;
      c.beginPath();c.arc(0,0,R+4,startA+.1,endA);c.stroke();
      // Layered ASCII blade marks riding the crescent
      const marks=['/','=','>','*','+'];
      for(let j=0;j<6;j++){
        const ma=startA+.25+(endA-startA-.3)*(j/5);
        c.globalAlpha=fadeOut*(.35+.65*(j/5));
        label(marks[j%marks.length],Math.cos(ma)*(R-2),Math.sin(ma)*(R-2),13,glow,'center',800,mono);
      }
      c.restore();
    }
    c.rotate(swordAngle);
    const bladeLen=a.slash>0?46:35;
    line(-6,0,bladeLen,0,deep,3.2);line(4,-5,4,5,ink,2.4);
    line(7,0,bladeLen-3,0,g.dark?'white':ink,1.5);
    path(`M${bladeLen-6} -4.5 L${bladeLen+9} 0 L${bladeLen-6} 4.5 ${bladeLen-3} 0 Z`,ink,glow,1);
    c.restore();c.restore();
    if(g.number===4)return;
    const hx=clamp(y<97?x+53:x,32,1248),hy=Math.max(15,y-78);
    c.save();box(hx-27,hy-4,54,8,4,'#1d2638d9','#fff9',1);
    if(a.hp>0)box(hx-25,hy-2,50*a.hp/a.max,4,2,ink);
    if(a.hurt>0){c.globalAlpha=a.hurt/.11;dot(x,y-28,15,'#fff9')}
    if(!rival&&a.evade>0)line(hx-20,hy+6,hx-20+40*(1-clamp(a.evade/g.dashCD,0,1)),hy+6,playerColor,2);
    c.restore();
  }
  for(const t of g.trails){
    c.save();c.globalAlpha=clamp(t.life*5,0,1);
    for(let i=0;i<5;i++)line(t.x,t.y-16-i*7,t.x-t.dir*(24+i*5),t.y-16-i*7,t.ink,1.4);
    c.restore();
  }
  if(g.ghosts){
    for(const gh of g.ghosts){
      const alpha=clamp(gh.life/gh.maxLife,0,1)*.38;
      arenaRig.drawGhost(gh.snap,g.dark,alpha);
    }
  }
  if(e)drawOne(e,p);
  drawOne(p,e);
  if(g.rings){
    for(const rg of g.rings){
      const u=1-clamp(rg.life/rg.maxLife,0,1);
      c.save();c.globalAlpha=(1-u)*.85;
      c.strokeStyle=rg.ink;c.lineWidth=Math.max(1.2,4.5*(1-u));
      c.beginPath();c.arc(rg.x,rg.y,rg.r0+u*(rg.r1-rg.r0),0,Math.PI*2);c.stroke();
      c.restore();
    }
  }
  if(g.impacts){
    for(const im of g.impacts){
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
  }
  for(const b of g.bullets){
    c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));
    if(b.owner==='p'){
      c.shadowColor='#7af6ff';c.shadowBlur=5;
      for(let i=-5;i<=5;i++)label(i===0?'=>':'+',-i*i*.57,i*4,11,g.dark?'#7ff8ff':b.ink,'center',800,mono);
      line(-32,0,-9,0,'#2fb6d8be',2.2);
    }else{
      dot(0,0,8,'#ffddd0');dot(0,0,6,b.ink);
      label('×',0,-.5,12,'white','center',800,mono);
      line(-17,0,-8,0,b.ink,1.5);
    }
    c.restore();
  }
  for(const part of g.particles){
    c.save();c.globalAlpha=clamp(part.life*4,0,1);
    label(part.mark,part.x,part.y,12,part.ink,'center',800,mono);
    c.restore();
  }
}
