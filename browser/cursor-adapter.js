// Bind the original 200 OK animation module to the browser's 60 Hz player.
// The imported pose curves, cloth solver and glyph frames are kept intact.
const tabCursor=(()=>{
  let frame=0,clock=0,actor;
  const mix=(x,y,t)=>x+(y-x)*t,rand=Math.random;
  const mist=['#355b67','#277877','#6f9c98'], warm=mist;
  function font(ctx,size){
    ctx.font='bold '+(size*1.07)+'px Menlo,Consolas,monospace';
    ctx.textAlign='center';ctx.textBaseline='middle';
  }
  // Preserve the cool/warm hues but give each ASCII mark enough ink on white.
  const paper=new Map();
  function label(ctx,mark,x,y,color){
    if(!paper.has(color)){
      const [r,g,b]=color.slice(1).match(/../g).map(hex=>parseInt(hex,16));
      paper.set(color,'rgb('+[r,g,b].map(v=>Math.max(7,(v-139)*1.33)).join(',')+')');
    }
    ctx.fillStyle=paper.get(color);
    ctx.fillText(mark,x,y);
  }
  const motes=[];
  function spray(x,y,vx,vy,life,palette){
    motes.push({x,y,vx,vy,life:Math.round(life*.6),ink:palette[frame%3]});
  }
  /* @import-cursor-v13 */
  function init(playerModel=player){
    const p=playerModel;
    frame=clock=0;motes.length=0;
    actor={id:1,x:p.x,y:p.y,px:p.x,py:p.y,
      land:0,brake:0,face:1,vx:0,vy:0,ground:0,dash:0};
    cursorV13.init(actor);
  }
  function step(playerModel=player){
    const p=playerModel;
    frame++;clock++;
    const a=actor;
    a.px=a.x;a.py=a.y;a.x=p.x;a.y=p.y;
    a.land=a.ground<0&&p.on!==null?8:Math.max(0,a.land-1);
    a.brake=Math.abs(a.vx)>100&&Math.abs(p.vx)<60?6:Math.max(0,a.brake-1);
    a.ground=p.on===null?-1:0;
    a.face=p.face;a.vx=p.vx;a.vy=p.vy;
    if(p===player && typeof bladePose==='function' && (charging!==null||p.cast>0)){
      a.face=bladePose().face;
    }
    if(p.diving||p.dive){a.attackPose='slashDown';a.attackProgress=.4;}
    else if(p.wavePose>0){
      a.attackPose='castWave';a.attackProgress=1-p.wavePose/12;a.face=p.waveFace;
    }else if(p.swing>0){
      // The tutorial and waterfall count the swing down in simulation frames.
      if(!a.swingFrames||!a.swingLeft||p.swing>a.swingLeft)a.swingFrames=p.swing+1;
      a.face=p.bladeFace||p.face;
      a.attackPose=p.swingStyle||'slash1';
      a.attackProgress=clamp(1-p.swing/a.swingFrames,0,1);
    }else if(p.cast>0){
      a.attackPose=p.slashStyle||(p.melee?(p.comboSwing?'slash2':'slash1'):'castWave');
      a.attackProgress=clamp(1-p.cast/(p.castDuration||.24),0,1);
    }else{a.attackPose=null;a.attackProgress=0;}
    a.swingLeft=p.swing||0;
    if(Math.abs(a.py-a.y)>100)cursorV13.init(a);
    for(const n of motes){n.life--;n.x+=n.vx;n.y+=n.vy;}
    while(motes.length&&motes[0].life<=0)motes.shift();
    cursorV13.step(a);
  }
  function render(ctx,scale){
    ctx.save();
    for(const m of motes){
      ctx.globalAlpha=clamp(m.life/28,0,.66);
      font(ctx,7*scale);ctx.fillStyle=m.ink;ctx.fillText('·',m.x,m.y);
    }
    ctx.globalAlpha=1;
    cursorV13.render(ctx,actor,1,false,.8*scale);
    ctx.restore();
  }
  return {init,step,render,pose:()=>cursorV13.select(actor).name};
})();
