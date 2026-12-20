// Re-enter both guardian phases through the normal retry path, then fire overlapping waves.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height,dpr] of [[1440,900,2],[390,844,2]]){
   const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,offline:true});
   const errors=[];p.on('pageerror',err=>errors.push(err.message));
   await p.goto(url+'#offline');
   const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
   await step(0);
   for(const second of [false,true]){
    await p.evaluate(second=>{
      Object.assign(valley.data,{stage:'defeat',age:1,second});valley.act('jump');
    },second);
    const start=await step(1);
    assert.equal(start.mode,second?'rage':'run');
    await p.keyboard.press('k');
    const shot=await step(19);
    assert.equal(shot.effects.flying,1);
    // Count expensive draws instead of asserting machine-specific frame timings.
    const counts=await p.evaluate(()=>{
      const fill=c.fillText,render=bladeFx.draw;
      let glyphs=0,filtered=0;
      bladeFx.draw=(...args)=>{
        c.fillText=function(...text){
          glyphs++;
          if(this.filter!=='none')filtered++;
          return fill.apply(this,text);
        };
        try{render(...args)}finally{c.fillText=fill}
      };
      try{draw()}finally{bladeFx.draw=render}
      return {glyphs,filtered};
    });
    assert(counts.glyphs>30);assert.equal(counts.filtered,0);
    await step(7);await p.keyboard.press('k');
    assert.equal((await step(5)).effects.flying,2);
    const hit=await step(15);
    assert.equal(hit.stagger,start.stagger+1);
    assert.equal(hit.effects.flying,1);assert.equal(hit.effects.fading,1);
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+hit.mode+'.png'),scale:'css'});
    const end=await step(76);
    assert.equal(end.stagger,start.stagger+2);
    assert.equal(end.effects.flying+end.effects.fading,0);
    console.log(width,start.mode,counts,'two hits and cleanup OK');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
