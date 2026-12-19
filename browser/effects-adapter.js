'use strict';
// Reuse the 60 Hz animation data and sound envelopes from 风隙. All of the
// renderer globals are scoped here, so the Google tab keeps its own clock.
const bladeFx=(()=>{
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
  const scale=()=>Math.max(.66,Math.min(1.04,actorScale(),W/555));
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
  function clear(){
    traces=[];particles=[];arcs=[];shadows=[];shakes=0;full=false;
    for(const w of waves)begin(w,true);
  }
  function power(){
    return charging===null?0:heavy?1:clamp((gameTime-charging)/HOLD,0,1);
  }
  function chargePeak(){
    if(full)return;
    full=true;
    const a=bladePose();
    tone(860,1580,.13);
    tone(1510,2100,.11,.06);
    emit('clash',a.x,a.y);
  }
  function step(){
    clock++;floor=layout.floor/scale();
    updateEffects();
    traces=traces.filter(t=>t.ended===null||clock-t.ended<46);
    if(charging===null)full=false;
    else if(power()===1)chargePeak();
  }
  function draw(g){
    g.save();
    g.scale(scale(),scale());
    drawTraces(g,1);drawFx(g);
    g.restore();
  }
  function state(){
    return {full,particles:particles.length,arcs:arcs.length,
      flying:traces.filter(t=>t.ended===null).length,
      fading:traces.filter(t=>t.ended!==null).length};
  }
  return {begin,sample,end,emit,clear,step,draw,power,chargePeak,state};
})();
