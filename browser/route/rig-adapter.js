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
    if(a.slash>0){
      a.attackPose=a.slashStyle||'slash1';
      a.attackProgress=clamp(1-a.slash/(a.slashDur||.21),0,1);
    }else if(a.castPose>0){
      a.attackPose='castWave';
      a.attackProgress=clamp(1-a.castPose/.20,0,1);
    }else if(a.dive){
      a.attackPose='slashDown';
      a.attackProgress=.45;
    }else{
      a.attackPose=null;
      a.attackProgress=0;
    }
    cursorV13.step(a);
  }
  function draw(a,dark){
    lightInk=dark;
    cursorV13.render(c,a,1,false,a.y<85?.62:.8);
  }
  function drawGhost(a,dark,alpha=.35){
    lightInk=dark;
    c.save();c.globalAlpha=alpha;
    cursorV13.render(c,a,1,true,a.y<85?.65:.8);
    c.restore();
  }
  return {step,draw,drawGhost,init:cursorV13.init};
})();
