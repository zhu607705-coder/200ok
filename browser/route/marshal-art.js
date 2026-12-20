'use strict';

// The marshal is an original signal-helmeted duelist. Its baton, flag and
// brake lights share one silhouette. The player's glyph renderer is untouched.
function createMarshalArt(g,s,moves){
  const {p,e}=g,TAU=Math.PI*2;
  const gold='#ffce59',teal='#47eff1',red='#ff4659',navy='#0d1727',white='#ffffff';
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const accent=()=>s.phase===2?'#cf9eff':'#ff6941';
  const progress=()=>1-s.left/s.span;
  const elapsed=()=>s.span-s.left;
  const heavy=()=>moves[s.move].heavy;
  const guardColor=()=>heavy()?red:s.cue?gold:'#ffa724';
  const nudge=()=>s.phase===2?'Ⅱ':'Ⅰ';
  function glow(x,y,r,color){
    const light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
    dot(x,y,r,light);
  }
  function arc(x,y,r,a,w,color,thickness){
    c.beginPath();c.arc(x,y,r,a,a+w);c.lineWidth=thickness;c.strokeStyle=color;c.stroke();
  }
  function shard(x,y,a,len,w,col){
    c.save();c.translate(x,y);c.rotate(a);
    c.fillStyle=col;c.beginPath();c.moveTo(-len,0);c.lineTo(0,-w);c.lineTo(len*.74,0);c.lineTo(0,w);c.closePath();c.fill();
    c.restore();
  }
  function tag(text,x,y,width,color,charge){
    const k=s.ui||1;
    const tx=clamp(x,width*k/2+5,1275-width*k/2),ty=clamp(y,16*k,617-16*k);
    c.save();c.translate(tx,ty);c.scale(k,k);c.translate(-tx,-ty);
    box(tx-width/2,ty-14,width,28,7,'#0a1426f2',color,1.25);
    label(text,tx,ty,14,color,'center',700,sans,width-11);
    if(charge!=null){
      const left=tx-width/2+8;
      line(left,ty+11,left+(width-16)*charge,ty+11,color,2.5);
    }
    c.restore();
  }
  function boss(x=e.x,y=e.y,dir=e.face,ghost=false){
    const t=s.clock+s.idleTime,charge=s.mode==='tell'?progress():0;
    const striking=s.mode==='attack'&&['pass','cut','return','echo','riposte','high'].includes(s.move);
    const down=s.mode==='broken'||s.mode==='counter'&&progress()<.38;
    const second=s.phase===2;
    const ink=second?'#25203c':'#202839',edge=second?'#b496fb':'#ff8755';
    const lit=e.hurt>0&&!ghost?'#fff4de':edge;
    const chase=s.mode==='approach'&&!down;
    const recoil=clamp((e.hurt||0)/.11,0,1);
    const stride=chase?Math.sin(t*19):0;
    const lean=down?10:(striking?11:chase?8:-charge*6)-recoil*10;
    const dip=down?18:striking?9:charge*5+1.6*Math.sin(t*3.2);
    c.save();c.translate(x,y);c.scale(dir,1);
    if(!ghost){
      c.save();c.scale(1,.155);dot(0,0,32,'#0713286e');c.restore();
      glow(0,-40,56,g.dark?edge+'44':'#ffffffbe');
    }
    // Two different knee lines keep a broken guard visibly lower.
    for(const k of [-1,1]){
      const knee=k*(down?18:11)+lean*.37,foot=k*(striking?24:17)+k*stride*11;
      line(k*6,-32+dip,knee,-17+dip*.43,'#0d1424',10);
      line(knee,-17+dip*.43,foot,-3,ink,9);
      line(foot-3,-3,foot+8,-3,navy,6);
      line(knee+2,-17+dip*.43,foot+3,-6,k===1?lit:'#7b8190',2);
    }
    c.translate(lean,-39+dip);
    c.rotate((down?.35:striking?.23:chase?.18:-.04)-recoil*.19);
    // Chequered pennant flutters from the back of the racing suit.
    for(let i=0;i<9;i++){
      const dy=Math.sin(t*8-.8*i)*2.1+(down?1.6:-.24)*i;
      for(let j=0;j<2;j++)box(-12-i*5.4,-12+dy+j*5.6,5.8,5.9,0,(i+j)%2?ink:'#dde6ee');
    }
    if(second){
      for(let i=0;i<3;i++){
        c.save();c.translate(-15,-15+i*8);c.rotate(.32-i*.12+.08*Math.sin(t*5));
        path('M0 -4L-40 -5L-22 2L0 4Z',ink,'#dbbaff',1.25);
        line(-33,-3,-6,-1,lit,1.4);c.restore();
      }
    }
    path('M-12 -15L5 -18L17 -11L12 9L4 17L-13 12L-17 -6Z',ink,'#0d1324',2);
    path('M-14 -10L10 -14L14 -8L2 1L-13 0Z',lit);
    line(-9,8,9,5,'#ced2dc',2);
    for(let i=0;i<3;i++)line(-9+5*i,-5,-7+5*i,-2,'#211c2e',2);
    // Tinted helmet, three LED slots and a long, readable edge light.
    c.save();c.translate(4,-24);c.rotate(down?.4:charge*-.16);
    path('M-16 4Q-19 -14 -1 -15Q14 -16 17 -2L18 7L9 15L-7 12Z',ink,navy,2);
    path('M-13 -6Q-2 -20 12 -8L7 -5Z',lit);
    path('M-8 0L18 -4L17 4L-7 8Z','#0c1022',lit,1.15);
    for(let j=0;j<3;j++)line(0+j*6,2-j*.75,2+j*6,5-j*.75,down?'#9795a7':gold,2.3);
    box(-16,-2,9,11,3,'#54556d',lit);c.restore();
    // Baton follows attack time, with the wind-up held until the flash.
    let angle=down?.77:striking?-.64+1.52*Math.min(1,progress()*2.4):-.69-charge*.96;
    if(s.move==='pass'&&striking)angle=-.07;
    if(s.move==='return'&&striking)angle=elapsed()<.43?-.04:.12;
    const length=striking?82:charge?64:47;
    line(0,-1,17,6,navy,9);line(15,5,21,3,lit,6);
    c.translate(21,3);c.rotate(angle);
    asciiSword(length,t,{attack:striking,night:g.dark,back:second});
    if(charge)glow(length,0,9+charge*10,guardColor()+'ca');
    c.restore();
    if(!ghost&&s.move==='riposte'&&(s.mode==='approach'||s.mode==='tell')){
      const shield=s.riposteArmed?gold:teal;
      arc(x,y-38,48,dir>0?-1.23:Math.PI-1.23,2.46,shield,3.3);
      arc(x,y-38,54,dir>0?-.76:Math.PI-.76,1.52,shield+'94',1.8);
    }
  }
  function trace(a,b,color,width=3,live=false){
    c.save();const dx=b.x-a.x,dy=b.y-a.y;
    if(!live)c.setLineDash([9,7]);
    line(a.x,a.y,b.x,b.y,color+(live?'55':'31'),live?width*3:width*2);
    c.setLineDash([]);
    line(a.x,a.y,b.x,b.y,live?white:color,live?width:1.4);
    if(live){
      for(let j=0;j<9;j++){
        const u=(j+.3)/9;
        shard(a.x+dx*u,a.y+dy*u,Math.atan2(dy,dx)-.8,8+j%4*5,1.4,color);
      }
    }
    c.restore();
  }
  function mark(x,y,r,color){
    dot(x,y,r,color+'1f');
    for(let j=0;j<4;j++)arc(x,y,r,s.clock*3+j*Math.PI/2,1.13,color,2);
    line(x-7,y,x+7,y,color,1.8);line(x,y-7,x,y+7,color,1.8);
  }
  function warnings(){
    const tip=s.mode==='tell',a=s.origin,b=s.target,move=s.move;
    if((!tip&&s.mode!=='attack')||s.sequence||!a||!b)return;
    const t=tip?-s.left:elapsed(),color=guardColor();
    const flash=s.cue?1:.53;
    const start={x:a.x,y:a.y-37},end={x:s.end.x,y:s.end.y-37};
    if(['pass','return','echo'].includes(move)){
      if(t<.49)trace(start,end,color,4.8,t>=0);
      if(move==='return'&&t>.34)trace(end,start,t>.64?gold:'#ffa724',5,t>=.81);
    }
    if(move==='high'){
      trace(start,{x:b.x,y:b.y-36},color,4.8,t>=0);
      mark(b.x,b.y-30,34,color);
    }
    if(move==='cut'||move==='riposte'){
      const r=s.riposteArmed?165:106;
      c.save();c.translate(e.x,e.y-37);c.scale(e.face,1);
      c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-1.1,.52);c.closePath();
      c.fillStyle=color+(tip?'25':'73');c.fill();
      arc(0,0,r,-1.1,1.62,color,tip?1.6:4);
      if(!tip)drawBladeArc(c,'slash1',Math.min(.76,t*2.1+.1),red,white,true,0,false,r);
      c.restore();
    }
    if(move==='cross'||move==='echo'||move==='prism'){
      for(const stripe of s.strikes){
        const q=t-stripe.at;
        if(q>.235||q< -1.22)continue;
        const {x,y,dx,dy}=stripe;
        const col=heavy()?red:q>-.235?gold:accent();
        trace({x:x-dx,y:y-dy},{x:x+dx,y:y+dy},col,6,q>=0);
        if(q<0)mark(x,y,12+Math.min(.9,-q)*28,col);
        if(move==='echo'&&t>.32){
          c.save();c.globalAlpha=.55;boss(x-51*s.dir,y+34,s.dir,true);c.restore();
        }
      }
    }
    if(move==='brake'){
      const x=b.x,y=b.y;
      box(x-152,y-8,304,7,2,'#ff4c51bf');
      for(let i=-3;i<=3;i++){
        const px=x+i*43;
        line(px,y-19,px+8,y-8,red,2);line(px+8,y-8,px+16,y-19,red,2);
      }
      if(t>=.52&&t<.89){
        const w=160*clamp((t-.52)/.22,0,1);
        for(let i=-1;i<=1;i+=2)shard(x+i*w,y-12,-i*1.28,72,7,'#ffc071');
      }
    }
    if(['rain','fan'].includes(move)&&tip){
      const n=move==='fan'?5:3;
      c.save();c.globalAlpha=flash*.73;
      for(let j=0;j<n;j++){
        const rad=s.baseAngle+(j-(n-1)/2)*.191;
        trace(start,{x:a.x+Math.cos(rad)*490,y:a.y-36+Math.sin(rad)*490},color,1);
      }
      c.restore();
    }
    if(move==='overtake'){
      const y=b.y;
      box(0,y-56,1280,56,0,'#ff334329');
      line(0,y-3,1280,y-3,red,3);
      for(let i=0;i<23;i++)label('»',(s.clock*185+i*60)%1360-40,y-29,26,'#ff494b','center',850);
    }
    if(tip){
      const x=clamp(e.x,100,1180),y=e.y<146?e.y+34:e.y-117;
      const direction=g.touch?'盾':'L';
      const hint=heavy()?'跳 / 闪':direction+(s.cue?' 反击':' 格挡');
      tag(moves[move].name+'　'+hint,x,y,180,color,progress());
      if(s.cue&&!calm.matches){
        const sw=(1-s.left/.23);
        if(heavy()){
          // Keep the gold star exclusive to an attack that can be countered.
          for(const side of [-1,1]){
            const x=e.x+side*(43+sw*12),y=e.y-49;
            line(x-side*9,y-12,x,y,red,4);
            line(x,y,x-side*9,y+12,red,4);
          }
        }else{
          shard(e.x,e.y-52,-.38,44*sw+14,4,gold);
          shard(e.x,e.y-52,1.16,18*sw+11,2.5,white);
        }
      }
    }
  }
  function before(){
    warnings();
    if(!calm.matches)for(const f of s.trail){
      c.save();c.globalAlpha=.31*(1-(g.t-f.time)/.25);boss(f.x,f.y,f.face,true);c.restore();
    }
    if(s.mode==='broken')glow(e.x,e.y-37,96,'#ffd77370');
    boss();
    if(g.phase!=='ready'&&s.mode!=='broken'&&!s.sequence){
      const x=clamp(e.x,41,1239),y=e.y<102?e.y+7:e.y-92;
      box(x-34,y-3,68,6,3,'#0f1729b5');
      const width=64*s.posture/s.maxPosture;
      if(width>0)box(x-32,y-1.5,width,3,1.5,gold);
    }
  }
  // Two fighters share a camera without moving any collision coordinates.
  const finishInk=()=>[gold,teal,'#dc9eff'][s.sequence.variant];
  function focus(){
    const seq=s.sequence;
    if(seq?.type!=='finish')return;
    const u=seq.at/seq.duration;
    const v=clamp(Math.min(u/.21,(1-u)/.29),0,1),f=v*v*(3-2*v);
    const color=finishInk();
    c.save();c.globalAlpha=f;
    box(0,0,1280,660,0,'#050b1cea');
    glow(640,356,420,color+'39');
    if(!calm.matches){
      for(let j=0;j<28;j++){
        const y=67+(j*167.5)%536,x=((j*37+u*1630)%1510)-118;
        line(x,y,x+78+j%4*24,y-9,color+(j%4?'21':'62'),1+j%3);
      }
    }
    c.restore();
    if(calm.matches)return;
    const zoom=1+1.42*f;
    const cx=seq.x-16*seq.face,cy=seq.y-35;
    c.translate(cx+(640-cx)*f,cy+(353-cy)*f);
    c.scale(zoom,zoom);c.translate(-cx,-cy);
  }
  function after(){
    const imminent=g.bullets.find(b=>b.owner==='e'&&Math.hypot(b.x-p.x,b.y-p.y+32)<111);
    if(imminent&&!p.inv&&!p.guard){
      arc(p.x,p.y-36,44,-1.65,Math.PI*2,gold,2.2);
      glow(imminent.x,imminent.y,24,'#ffd45d82');
    }
    if(s.guarding){
      const ready=s.perfectUntil>=g.t,col=ready?gold:teal;
      c.save();c.translate(p.x,p.y-35);c.scale(p.face,1);
      arc(0,0,39,-1.03,2.06,'#101d34cc',8);
      arc(0,0,39,-1.03,2.06,col,ready?5:3);
      path('M26 -8L33 -11L40 -8L39 1L33 8L27 1Z',col,navy,1.25);
      c.restore();
    }
    if(s.sequence?.type==='finish'){
      const seq=s.sequence,u=seq.at/seq.duration;
      if(seq.hit&&u<.81){
        const v=clamp((u-.356)/.45,0,1),color=finishInk();
        const angle=[-.40,-1.38,.36][seq.variant];
        c.save();c.translate(seq.x,seq.y-35);c.scale(seq.face,1);
        c.globalAlpha=1-v;
        shard(0,0,angle,calm.matches?79:420,7.8,color);
        shard(0,0,angle,calm.matches?66:384,2.6,white);
        if(seq.variant===2)shard(0,0,-angle,311,2.5,color);
        if(!calm.matches)for(let j=0;j<15;j++){
          const a=j*2.4+angle,r=18+v*(80+j*4);
          shard(r*Math.cos(a),r*Math.sin(a),a,8+(j%4)*6,1.8,j%2?color:white);
        }
        c.restore();
      }
    }else if(s.mode==='broken'&&!s.sequence){
      const live=Math.abs(p.x-e.x)<=154&&Math.abs(p.y-e.y)<=105;
      const y=e.y<147?e.y+50:e.y-95;
      const text=(live?(g.touch?'点剑处决':'E / J　处决'):'靠近处决')+'   '+s.left.toFixed(1)+' s';
      tag(text,e.x,y,177,live?gold:white);
      for(let i=0;i<2;i++){
        const r=51+i*7+Math.sin(s.clock*8)*3;
        arc(e.x,e.y-35,r,-Math.PI/2,TAU*(s.left/s.span),gold,i?1:3);
      }
    }else if(s.noteUntil>g.t&&!s.sequence){
      const y=p.y<154?p.y+46:p.y-116;
      tag(s.note,p.x,y,Math.max(143,s.note.length*14+22),s.accent);
    }
  }
  function cinematic(){
    const seq=s.sequence;if(!seq)return;
    const u=seq.at/seq.duration;
    if(seq.type==='change'){
      const opacity=Math.min(1,Math.min(u/.37,(1-u)/.35));
      c.save();c.globalAlpha=clamp(opacity,0,1);
      box(0,0,1280,660,0,'#071123');
      const next=seq.next,night=next==='summit';
      if(next==='summit'||next==='snow'){
        carFleet.landscape(next==='snow',-32);
        const fade=c.createLinearGradient(0,0,0,660);
        fade.addColorStop(0,'#03041298');fade.addColorStop(.41,'#10152a0f');fade.addColorStop(1,'#090a16ec');
        box(0,0,1280,660,0,fade);
      }else{
        g.trial.draw();
        box(0,0,1280,660,0,'#060d2385');
      }
      const col=night?gold:teal;
      line(70,468,70+250*u,468,col,4);
      label(night?'第二阶段   /   '+carFleet.saloon.model:next==='snow'?carFleet.saloon.model+'   /   冰原':'第一阶段   /   '+carFleet.sport.model,69,502,20,col,'left',700);
      label(night?'星夜追击':next==='snow'?'破晓时分':'驶入雨夜试车场',66,556,48,white,'left',800);
      c.restore();return;
    }
    const level=clamp(Math.min(u/.18,(1-u)/.25),0,1);
    c.save();c.globalAlpha=level;
    box(0,0,1280,39,0,navy);box(0,621,1280,39,0,navy);
    label(['追光横斩','破空挑斩','交错回斩'][seq.variant],640,105,28,finishInk(),'center',850);
    if(seq.hit)label('处决  −'+s.lastExecute+(s.restored?'     生命 +1':''),640,563,21,white,'center',750);
    c.restore();
  }
  function hud(){
    if(s.sequence){cinematic();return}
    const compact=g.touch||s.ui>1.14;
    const sec=Math.floor(s.clock);
    const clock=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
    if(compact){
      const y=s.scene==='gallery'?29:41;
      c.save();c.translate(640,y);
      const w=s.scene==='gallery'?922:798;
      box(-w/2,-25,w,51,8,'#0a1123f2','#8396b760');
      label(nudge()+' 试车官',-w/2+20,0,21,white,'left',700);
      for(const [i,name,value,max,color] of [[0,'生命',e.hp,e.max,'#fd807e'],[1,'架势',s.posture,s.maxPosture,gold]]){
        const x=i?17:-245;
        label(name,x,0,19,color,'left',650);
        box(x+50,-6,180,12,4,'#404966');
        if(value>0)box(x+50,-6,180*value/max,12,4,color);
      }
      label(clock,w/2-19,0,19,'#ccdbfb','right',600,mono);
      c.restore();return;
    }
    c.save();c.translate(0,624);
    box(0,0,1280,36,0,'#131925');
    line(0,0,1280,0,s.phase===2?'#c2aaf7':gold,2);
    label(nudge()+'   试车官',28,18,17,white,'left',700);
    const meter=(name,x,width,value,max,color)=>{
      label(name,x,18,14,'#f2f4ff','left',500);
      box(x+40,13,width,9,4,'#49536b');
      if(value>0)box(x+40,13,width*value/max,9,4,color);
      label(Math.ceil(value),x+width+51,19,14,color,'left',700,mono);
    };
    meter('生命',159,256,e.hp,e.max,'#ff8084');
    meter('架势',536,203,s.posture,s.maxPosture,gold);
    const msg=s.mode==='broken'?'靠近试车官，立即处决':g.phase==='ready'?'J 开战　·　L 格挡　·　E 处决':'L 格挡　·　黄光反击　·　E 处决';
    label(msg,1173,18,15,white,'right',550);
    label(clock,1252,19,15,'#abc1e4','right',600,mono);
    c.restore();
  }
  return {boss,before,after,hud,focus};
}
