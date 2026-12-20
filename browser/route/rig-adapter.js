'use strict';
// The route has two independent v13 cloth solvers and poses.
const arenaRig=(()=>{
  let frame=0,clock=0,lightInk=false;
  const mix=(a,b,k)=>a+(b-a)*k,rand=Math.random;
  const mist=[],warm=[],spray=()=>{},font=cursorGlyphs.font;
  function label(ctx,mark,x,y,color){cursorGlyphs.paint(ctx,mark,x,y,color,lightInk)}
  /* @import-cursor-v13 */
  function step(a,t){
    clock=frame=Math.floor(t*60);
    a.ground=a.on===null?-1:0;
    a.dash=a.burst*60;
    a.flash=a.hurt*60;
    a.plunge=a.dive?(a.plunge||0)+1:0;
    if(a.dive){
      a.attackPose='slashDown';
      a.attackProgress=Math.min(1,a.plunge/7);
    }else if(a.slash>0){
      a.attackPose=a.slashStyle||'slash1';
      a.attackProgress=clamp(1-a.slash/(a.slashDur||.21),0,1);
    }else if(a.castPose>0){
      a.attackPose='castWave';
      a.attackProgress=clamp(1-a.castPose/.20,0,1);
    }else{
      a.attackPose=null;
      a.attackProgress=0;
    }
    if(a.impactPose){
      a.attackPose=a.impactPose;
      a.attackProgress=a.impactPose==='slashDown'?.96:Math.max(.255,a.attackProgress);
      a.hitPose=a.impactPose;
      a.impactPose=null;
    }else if(a.hitPose&&a.hitPose===a.attackPose&&a.attackProgress<.255)a.attackProgress=.255;
    else a.hitPose=null;
    cursorV13.step(a);
  }
  function drawOn(ctx,a,dark,alpha=1){
    lightInk=dark;
    const sc=a.scale??(a.y<85?.62:.8);
    cursorV13.render(ctx,a,alpha,false,sc);
  }
  function draw(a,dark){drawOn(c,a,dark)}
  function drawGhost(a,dark,alpha=.35){
    lightInk=dark;
    const sc=a.scale??(a.y<85?.65:.8);
    c.save();c.globalAlpha=alpha;
    cursorV13.render(c,a,1,true,sc);
    c.restore();
  }
  return {step,draw,drawOn,drawGhost,init:cursorV13.init,
    frame(a){const clip=cursorV13.select(a);return {pose:clip.name,frame:clip.index}}};
})();
