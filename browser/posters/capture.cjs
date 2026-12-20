// Read the live glyph draw calls before rasterisation so the poster can enlarge
// the player without stretching pixels or substituting fonts and colours.
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');

module.exports=async function capture(browser,hot,jump=false){
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  try{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
    await page.goto(pathToFileURL(resolve(__dirname,'../../prologue.html')).href+(hot?'#hotrank':''));
    await page.evaluate(()=>advanceTime(650));
    if(hot)await page.keyboard.down('a');
    if(jump){await page.keyboard.down('d');await page.keyboard.press('Space')}
    const result=await page.evaluate(({hot,jump})=>{
      let frame,base;
      const record=(kind,draw,args)=>{
        const original=c.fillText;
        c.fillText=function(mark,x,y,...rest){
          const m=base.multiply(this.getTransform());
          frame[kind].push({mark,x,y,m:[m.a,m.b,m.c,m.d,m.e,m.f],font:this.font,
            fillStyle:this.fillStyle,globalAlpha:this.globalAlpha,textAlign:this.textAlign,textBaseline:this.textBaseline});
          return original.call(this,mark,x,y,...rest);
        };
        try{return draw(...args)}finally{c.fillText=original}
      };
      const rig=hot?arenaRig:tabCursor,method=hot?'draw':'render';
      const body=rig[method],weapon=drawCursorWeapon;
      rig[method]=(...args)=>{
        const a=hot?args[0]:player;
        if(hot&&a.id!==1)return body(...args);
        base=c.getTransform().translate(a.x,a.y).inverse();
        frame={body:[],sword:[],pose:rigFrame(a),face:a.face};
        return record('body',body,args);
      };
      function rigFrame(a){return hot?arenaRig.frame(a):tabCursor.frame}
      drawCursorWeapon=(...args)=>{
        if(frame&&(!hot||args[1].id===1))return record('sword',weapon,args);
        return weapon(...args);
      };
      advanceTime(jump?117:hot?133:300);
      return frame;
    },{hot,jump});
    assert.deepEqual(errors,[]);
    assert.equal(result.pose.pose,jump?'jump':hot?'run':'idle');
    assert.equal(result.face,hot?-1:1);
    assert(result.body.length>50&&result.sword.some(g=>g.mark==='>'));
    console.log(hot?'#hotrank':'new tab',result.pose,result.body.length,result.sword.length);
    return result;
  }finally{await page.close()}
};
