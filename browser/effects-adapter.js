'use strict';
// Reuse the 60 Hz animation data and sound envelopes from 风隙. All of the
// renderer globals are scoped here, so the Google tab keeps its own clock.
function createBladeFx(overlay=null){
  const mix=(x,y,t)=>x+(y-x)*t,rand=Math.random,TAU=2*Math.PI;
  let sound=true;
  function syncAudio(){
    sound=overlay?!overlay.muted?.():typeof valley==='undefined'||!valley.active||valley.sound;
  }
  let clock=0,floor=0,shakes=0,particles=[],arcs=[],shadows=[],serial=0,full=false;
  // The original palette is for a night sky. Preserve separate hot cores and
  // dark strokes against white without recolouring the rest of the page.
  const ink={
    '#401529':'#401529','#f51a32':'#f51a32','#f09915':'#f09915',
    '#528aa7':'#063d66','#72d7ee':'#008bb8','#c6eef5':'#05529c',
    '#fffefa':'#005b7b','#ffe6ab':'#ee6c27','#e5412b':'#b3310f',
    '#ff9e38':'#ed6d18','#ffeeb2':'#b3450c','#7ad5ff':'#0078b7',
    '#fff':'#084e79','#bcfaff':'#0598c5','#78dbff':'#0077b9','#64b9fa':'#004e90',
    '#fffade':'#ae3200','#ffba7b':'#e76300','#ff7649':'#db4a21','#e16850':'#91360a',
    '#e3f1fc':'#284f70','#90b7cf':'#2684ae','#779cb9':'#344b5c','#a8d4db':'#137e91'
  };
  // Canvas filters composite each glyph separately. Resolve the night colours once.
  const nightInk=Object.create(null);
  const invHexCache=Object.create(null);
  function invHex(hex){
    let out=invHexCache[hex];
    if(!out){
      out=invHexCache[hex]='#'+(0xffffff-parseInt(hex.slice(1),16)).toString(16).padStart(6,'0');
    }
    return out;
  }
  for(const [source,hex] of Object.entries(ink)){
    nightInk[source]=invHex(hex);
  }
  const fontTable=Array.from({length:40},(_,n)=>'bold '+Math.max(7,n)+'px Menlo,Consolas,monospace');
  let palette=ink;
  function font(g,n){
    const sz=Math.max(7,n|0);
    g.font=sz<40?fontTable[sz]:'bold '+sz+'px Menlo,Consolas,monospace';
    g.textAlign='center';g.textBaseline='middle';
  }
  function label(g,str,x,y,color){
    if(str===' ')return;
    g.fillStyle=palette[color]||color;
    g.fillText(str,x,y);
  }
  /* @import-wave */
  /* @import-fx */
  const scale=()=>overlay?overlay.scale():Math.max(.66,Math.min(1.04,actorScale(),W/555));
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  let impacts=[],swingLife=0;
  const colors={hit:'#f87824',parry:'#ec9d0a',block:'#487ba5',bounce:'#009ea5',slam:'#218caa',hurt:'#e53243'};
  function impact(kind,x,y,dir,angle){
    const heavy=kind==='parry'||kind==='bounce';
    const landing=kind==='slam',guard=kind==='block';
    const size=heavy?1.24:guard?.64:landing?.8:1;
    // Coalesce simultaneous collisions on one target (sword or projectile).
    if(impacts.some(a=>a.age<2&&a.kind===kind&&Math.hypot(a.x-x,a.y-y)<20))return;
    impacts.push({kind,x,y,dir,angle,age:0,life:heavy?14:guard?8:11,size,ink:colors[kind]});
    if(impacts.length>12)impacts.shift();
    const count=calm.matches?4:heavy?21:guard?8:13;
    for(let i=0;i<count;i++){
      const theta=landing?-Math.PI*rand():angle+(rand()-.5)*2.3+(i%4===0?Math.PI:0);
      const v=size*(3+rand()*6);
      spray(x,y,Math.cos(theta)*v*dir,Math.sin(theta)*v,7+rand()*10,
        kind==='hurt'||kind==='hit'||kind==='parry'?warm:cool,.17,'•+x*-/=',11);
    }
    if(!sound)return;
    whoosh(guard?'brake':kind==='parry'?'clash':landing?'land':kind==='bounce'?'crack':'hit');
    if(kind==='parry'){tone(1490,1980,.07);tone(3060,1320,.1,.025)}
    else if(guard)tone(910,660,.05);
    else if(!landing)tone(kind==='bounce'?197:145,48,.08);
  }
  function drawImpacts(g,night=false){
    const altShard=night?invHex('#ffb93b'):'#ffb93b';
    const crossCore=night?'#000000':'#ffffff';
    for(const a of impacts){
      const mainInk=night?invHex(a.ink):a.ink;
      const u=a.age/a.life,fade=(1-u)**1.55,slam=a.kind==='slam';
      g.save();g.translate(a.x,a.y);g.scale(a.dir*a.size,a.size);
      if(!slam)g.rotate(a.angle);
      const alpha=g.globalAlpha;
      if(!calm.matches){
        const radius=8+44*(1-(1-u)**3);
        g.globalAlpha=alpha*fade*.78;
        g.lineWidth=3*(1-u)+.7;g.strokeStyle=mainInk;
        g.beginPath();g.ellipse(0,0,radius*1.14,radius*(slam?.19:.74),0,0,TAU);g.stroke();
        // Strong near the contact, brief and directional at the far edge.
        for(let j=0;j<8;j++){
          const theta=slam?-Math.PI*(j+.5)/8:(j-3.5)*.35+(j%3===0?Math.PI:0);
          const tip=(28+((j*19)%29))*(.55+u),start=tip*(.15+.85*u);
          g.save();g.rotate(theta);
          g.fillStyle=j%2?mainInk:altShard;
          g.beginPath();g.moveTo(start,-2.3*fade);g.lineTo(tip,0);g.lineTo(start,2.3*fade);g.closePath();g.fill();
          g.restore();
        }
      }
      if(!slam){
        g.globalAlpha=alpha*fade;
        g.fillStyle=mainInk;
        g.beginPath();g.arc(0,0,8*fade,0,TAU);g.fill();
        drawImpactCross(g,{x:0,y:0,life:a.life-a.age,maxLife:a.life,ang:-.48,len:calm.matches?18:39,thick:6,ink:mainInk},crossCore);
      }
      g.restore();
    }
  }
  function emit(kind,x,y,dir=1,d=0){
    syncAudio();
    const z=scale();
    if(kind==='slash'){
      // The ribbon is attached to the weapon. Only loose sparks stay here.
      swingLife=10;
      whoosh('slash');
      const a=d*Math.PI/2;
      for(let i=0;i<(calm.matches?2:7);i++){
        const th=a+(rand()-.5)*1.15;
        spray(x/z+dir*21*Math.cos(th),y/z+21*Math.sin(th),
          dir*6*Math.cos(th),6*Math.sin(th),5+i*.7,['#401529','#f51a32','#f09915'],0,'+#/=x',9);
      }
      return;
    }
    if(Object.hasOwn(colors,kind)){
      impact(kind,x/z,y/z,dir<0?-1:1,d);return;
    }
    effect(kind,x/z,y/z,dir,d);
  }
  function begin(w,silent=false){
    syncAudio();
    w.id=++serial;
    const z=scale();
    beginTrace({...w,x:w.x/z,y:w.y/z,owner:w.undo?2:1});
    if(!silent)whoosh(w.undo?'bounce':'wave');
  }
  function sample(w){
    const z=scale();
    trail({...w,x:w.x/z,y:w.y/z});
  }
  function end(w,kind='hit'){
    sample(w);
    stopTrace(w,kind);
  }
  // Observe the result of a physics tick. Particles never control collisions.
  let previous=null;
  function motion(p){
    const old=previous;
    const grounded=p.on!=null;
    const speed=p.vx||0,vertical=(p.vy||0)*(overlay?.verticalUnits||1),face=p.bladeFace&&p.swing?p.bladeFace:p.face||1;
    previous={x:p.x,y:p.y,grounded,speed,vertical,slash:p.slash||p.swing||0,dive:p.dive,burst:p.burst||0};
    if(!old||Math.hypot(p.x-old.x,p.y-old.y)>120)return;
    if(grounded&&!old.grounded&&old.vertical>0)
      emit(old.dive?'slam':'land',p.x,p.y,face,clamp(old.vertical/650,.3,1));
    if(!grounded&&vertical<0&&(old.grounded||vertical<old.vertical-190))
      emit(old.grounded?'jump':'jump2',p.x,p.y,face);
    if(grounded&&Math.abs(speed)>60&&clock%6===0)emit('foot',p.x,p.y,face);
    if(grounded&&Math.abs(old.speed)>80&&(speed*old.speed<=0||Math.abs(speed)<65))
      emit('brake',p.x,p.y,Math.sign(old.speed));
    if(previous.burst>old.burst)emit('dash',p.x,p.y-30,face);
    if(previous.slash>old.slash||p.dive&&!old.dive)
      emit('slash',p.x,p.y-32*scale(),face,p.dive||p.slashStyle==='slashDown'?1:p.slashStyle==='slashUp'||p.swingStyle==='slashUp'?-1:0)
  }
  function clear(){
    previous=null;impacts=[];swingLife=0;
    traces=[];particles=[];arcs=[];shadows=[];shakes=0;full=false;
    if(!overlay)for(const w of waves)begin(w,true);
  }
  function power(){
    if(overlay)return overlay.power();
    return charging===null?0:heavy?1:clamp((gameTime-charging)/HOLD,0,1);
  }
  function chargePeak(){
    if(full)return;
    full=true;
    const a=overlay?overlay.pose():bladePose();
    tone(860,1580,.13);
    tone(1510,2100,.11,.06);
    emit('clash',a.x,a.y);
  }
  function step(){
    clock++;floor=(overlay?overlay.floor():layout.floor)/scale();
    updateEffects();
    impacts=impacts.filter(a=>++a.age<a.life);
    if(swingLife>0)swingLife--;
    traces=traces.filter(t=>t.ended===null||clock-t.ended<46);
    const windingUp=overlay?overlay.charging():charging!==null;
    if(!windingUp)full=false;
    else if(power()===1)chargePeak();
  }
  function draw(g,night=false){
    g.save();
    palette=night?nightInk:ink;
    const z=scale();
    g.scale(z,z);
    drawTraces(g,1);drawFx(g);
    // Invert solid impact colors directly in sRGB to avoid per-shape full-canvas Skia filter passes.
    drawImpacts(g,night);
    const clashInk=night?invHex('#088fac'):'#088fac';
    const clashCore=night?'#000000':'#ffffff';
    for(const a of arcs)if(a.kind==='clash'){
      drawImpactCross(g,{x:a.x,y:a.y,life:a.span-a.age,maxLife:a.span,ang:-.44,len:65,thick:5,ink:clashInk},clashCore);
    }
    g.restore();
  }
  function state(){
    return {full,particles:particles.length,arcs:arcs.length+impacts.length+Number(swingLife>0),
      contacts:impacts.map(a=>({kind:a.kind,age:a.age,x:Math.round(a.x*scale()),y:Math.round(a.y*scale())})),
      flying:traces.filter(t=>t.ended===null).length,
      fading:traces.filter(t=>t.ended!==null).length};
  }
  return {begin,sample,end,emit,motion,clear,step,draw,power,chargePeak,state};
}
const bladeFx=createBladeFx();
