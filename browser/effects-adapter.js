'use strict';
// Reuse the 60 Hz animation data and sound envelopes from 风隙. All of the
// renderer globals are scoped here, so the Google tab keeps its own clock.
function createBladeFx(overlay=null){
  const mix=(x,y,t)=>x+(y-x)*t,rand=Math.random,TAU=2*Math.PI;
  const sound=true;
  let clock=0,floor=0,shakes=0,particles=[],arcs=[],shadows=[],serial=0,full=false;
  // The original palette is for a night sky. Preserve separate hot cores and
  // dark strokes against white without recolouring the rest of the page.
  const ink={
    '#528aa7':'#063d66','#72d7ee':'#008bb8','#c6eef5':'#05529c',
    '#fffefa':'#005b7b','#ffe6ab':'#ee6c27','#e5412b':'#b3310f',
    '#ff9e38':'#ed6d18','#ffeeb2':'#b3450c','#7ad5ff':'#0078b7',
    '#fff':'#084e79','#bcfaff':'#0598c5','#78dbff':'#0077b9','#64b9fa':'#004e90',
    '#fffade':'#ae3200','#ffba7b':'#e76300','#ff7649':'#db4a21','#e16850':'#91360a',
    '#e3f1fc':'#284f70','#90b7cf':'#2684ae','#779cb9':'#344b5c','#a8d4db':'#137e91'
  };
  function font(g,n){
    g.font='bold '+Math.max(7,n)+'px Menlo,Consolas,monospace';
    g.textAlign='center';g.textBaseline='middle';
  }
  function label(g,str,x,y,color){
    g.fillStyle=ink[color]||color;
    g.fillText(str,x,y);
  }
  /* @import-wave */
  /* @import-fx */
  const scale=()=>overlay?overlay.scale():Math.max(.66,Math.min(1.04,actorScale(),W/555));
  function emit(kind,x,y,dir=1,d=0){
    const z=scale();
    effect(kind,x/z,y/z,dir,d);
  }
  function begin(w,silent=false){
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
    const speed=p.vx||0,vertical=p.vy||0,face=p.face||1;
    previous={x:p.x,y:p.y,grounded,speed,vertical,slash:p.slash||p.swing||0,dive:p.dive,burst:p.burst||0};
    if(!old||Math.hypot(p.x-old.x,p.y-old.y)>120)return;
    if(grounded&&!old.grounded&&old.vertical>0)
      emit('land',p.x,p.y,face,clamp(old.vertical/650,.3,1));
    if(!grounded&&vertical<0&&(old.grounded||vertical<old.vertical-190))
      emit(old.grounded?'jump':'jump2',p.x,p.y,face);
    if(grounded&&Math.abs(speed)>60&&clock%6===0)emit('foot',p.x,p.y,face);
    if(grounded&&Math.abs(old.speed)>80&&(speed*old.speed<=0||Math.abs(speed)<65))
      emit('brake',p.x,p.y,Math.sign(old.speed));
    if(previous.burst>old.burst)emit('dash',p.x,p.y-30,face);
    if(previous.slash>old.slash||p.dive&&!old.dive)
      emit('slash',p.x,p.y-32*scale(),face,p.dive||p.slashStyle==='slashDown'?1:p.slashStyle==='slashUp'?-1:0)
  }
  function clear(){
    previous=null;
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
    traces=traces.filter(t=>t.ended===null||clock-t.ended<46);
    const windingUp=overlay?overlay.charging():charging!==null;
    if(!windingUp)full=false;
    else if(power()===1)chargePeak();
  }
  function draw(g){
    g.save();
    g.scale(scale(),scale());
    drawTraces(g,1);drawFx(g);
    for(const a of arcs)if(a.kind==='hit'||a.kind==='clash'){
      drawImpactCross(g,{x:a.x,y:a.y,life:a.span-a.age,maxLife:a.span,ang:-.44,len:65,thick:5,ink:'#088fac'});
    }
    g.restore();
  }
  function state(){
    return {full,particles:particles.length,arcs:arcs.length,
      flying:traces.filter(t=>t.ended===null).length,
      fading:traces.filter(t=>t.ended!==null).length};
  }
  return {begin,sample,end,emit,motion,clear,step,draw,power,chargePeak,state};
}
const bladeFx=createBladeFx();
