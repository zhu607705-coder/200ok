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
    const sc=a.scale?a.scale/.8:1;
    const bright=g.dark&&(g.tower||a.y>100);
    const tint=c.createRadialGradient(x,y-31*sc,2,x,y-31*sc,48*sc);
    tint.addColorStop(0,bright?'#071025e8':'#ffffffeb');tint.addColorStop(1,bright?'#07102500':'#ffffff00');
    dot(x,y-31*sc,48*sc,tint);
    if(a.on){c.beginPath();c.ellipse(x,y,19*sc,3*sc,0,0,Math.PI*2);c.fillStyle='#18283e34';c.fill()}
    if(a.action&&a.windup){
      c.save();c.setLineDash([5,5]);
      if(a.action==='shot'){
        line(x,y-32*sc,a.tx,a.ty,'#ff573ba1',1.6);
        dot(a.tx,a.ty,4,'#f25e39');
      }else{
        const w=a.action==='rush'?235:99;
        line(x,y-22,x+w*a.face,y-22,'#f0503b',2);
        box(x+(a.face===1?0:-w),y-47,w,47,4,'#f043301a');
      }
      c.restore();label('!',x,y-94*sc,20,'#f43f27','center',850,mono);
    }
    if(a.guard>0||a.lock>0){
      c.strokeStyle=a.lock?'#8aafff':'#20ccc2';c.lineWidth=2;c.beginPath();
      c.arc(x,y-31*sc,39*sc,0,Math.PI*2);c.stroke();
    }
    c.globalAlpha=invisible?.55:1;
    arenaRig.draw(a,bright);
    if(rival){
      c.save();c.translate(x+9*a.face,y-29);c.scale(a.face,1);
      const u=a.slash>0?clamp(1-a.slash/(a.slashDur||.21),0,1):0;
      const track=bladeTrack('slash1',u,a.on===null);
      if(a.slash>0)drawBladeArc(c,'slash1',u,ink,deep,g.dark,0,a.on===null,66);
      c.rotate(a.windup?-1.2:a.slash>0?track.sweep*(1-track.settle)-.52*track.settle:-.52);
      const len=a.slash>0?57:35;
      line(-6,0,len,0,deep,3.2);line(4,-5,4,5,ink,2.4);
      line(7,0,len-3,0,g.dark?'white':ink,1.5);
      path(`M${len-6} -4.5 L${len+9} 0 L${len-6} 4.5 ${len-3} 0 Z`,ink,deep,1);
      c.restore();
    }else{
      drawCursorWeapon(c,a,a.scale?sc:(a.y<85?.775:1),g.t??g.time,{style:a.attackPose||'idle',
        progress:a.attackProgress,night:!!bright,rotation:a.attackPose==='castWave'?a.waveAngle:undefined,
        hot:a.attackPose==='castWave'&&a.ultimateWave});
    }
    c.restore();
    if(g.number===4||g.trial?.cinematic)return;
    const side=a.attackPose==='slashUp'?-a.face:y<97?1:0;
    const hx=clamp(x+55*side,32,1248),hy=Math.max(15,y-(side?75:86));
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
  if(g.trial)g.trial.before();
  else if(e&&!g.echo)drawOne(e,p);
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
      drawImpactCross(c,im);
    }
  }
  for(const b of g.bullets){
    if(b.owner==='p')continue;
    if(b.glyph){
      c.save();c.translate(b.x,b.y);
      const angle=Math.atan2(b.vy,b.vx);
      line(-Math.cos(angle)*19,-Math.sin(angle)*19,0,0,b.ink+'55',2.5);
      c.shadowColor='#fff';c.shadowBlur=3;
      label(b.glyph,0,0,17,b.ink,'center',900,mono);
      c.restore();continue;
    }
    if(b.mark==='spin'){
      // Centre the spinning head on the projectile. Its trailing dots are cosmetic.
      const facing=Math.sign(b.vx)||1, scale=b.r/14;
      headlineMarks.draw('spin',b.x-9*facing*scale,b.y+19*scale,g.t,facing,scale);
      continue;
    }
    c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));
    dot(0,0,8,'#ffddd0');dot(0,0,6,b.ink);
    label('×',0,-.5,12,'white','center',800,mono);
    line(-17,0,-8,0,b.ink,1.5);
    c.restore();
  }
  g.bladeEffects?.draw(c);
  g.trial?.after();
  for(const part of g.particles){
    c.save();c.globalAlpha=clamp(part.life*4,0,1);
    label(part.mark,part.x,part.y,12,part.ink,'center',800,mono);
    c.restore();
  }
}

// Stage bullets keep their game-owned hitboxes. Only traces live here.
function createRouteEffects(g){
  const fx=createBladeFx({scale:()=>1,floor:()=>660,charging:()=>false,power:()=>0});
  const tracks=new Map();
  fx.motion(g.p);
  function begin(b){
    const w={x:b.x,y:b.y,vx:b.vx,vy:b.vy,undo:!!b.ultimate};
    tracks.set(b,w);fx.begin(w);
    g.p.waveAngle=Math.atan2(b.vy,Math.abs(b.vx));
    g.p.ultimateWave=!!b.ultimate;
  }
  function tick(){
    fx.step();fx.motion(g.p);
    for(const b of g.bullets){
      if(b.owner!=='p')continue;
      const w=tracks.get(b);
      if(!w)begin(b);
      else{
        Object.assign(w,{x:b.x,y:b.y,vx:b.vx,vy:b.vy});fx.sample(w)
      }
    }
    for(const [b,w] of tracks){
      if(g.bullets.includes(b)&&b.owner==='p')continue;
      w.x=b.x;w.y=b.y;
      const hit=w.x>0&&w.x<1280&&w.y>0&&w.y<650&&!(b.life<=0);
      fx.end(w,hit?'hit':'fade');
      if(hit&&!b.contactHandled)fx.emit('hit',w.x,w.y,Math.sign(w.vx));
      tracks.delete(b)
    }
  }
  return {tick,begin,emit:fx.emit,draw:fx.draw,state:fx.state,clear(){tracks.clear();fx.clear()}};
}
