// One hand should keep its facing. Two hands must alternate on consecutive cuts.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height] of [[1280,720],[390,844],[844,390],[320,568]]){
   const touch=width<1000,p=await b.newPage({viewport:{width,height},hasTouch:touch,offline:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4000);
   await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+500));await p.goto(base+'#maze');
   const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text()).coupon.maze},n);
   const press=sel=>touch?p.locator(sel).tap():p.locator(sel).click();
   for(const kind of ['single','dual']){
    await press('[data-scan]');await step(62);
    if(touch)await press('#weapon-switch');else await p.keyboard.press('v');
    const m=await step(1);
    assert.equal(m.blades.weapon,kind==='single'?'iaido':'dual');
    assert.equal(await p.locator('.maze-note:visible').count(),0);
    const k=p.keyboard;await k.press('Space');await step(17);await k.press('Space');const landing=await step(52);
    assert(landing.ground);
    await k.down('j');
    if(kind==='single'){
      assert.equal((await step(45)).blades.iai.phase,'ready');
      await k.up('j');assert.equal((await step(6)).blades.iai.phase,'cut');
    }else{
      const a=await step(6),b=await step(14);await k.up('j');
      assert(a.blades.hand);assert.equal(a.blades.hand,-b.blades.hand);
    }
    const c=await step(3);
    assert.equal(c.exploration.collected,1);
    assert.equal(c.x,landing.x);assert.equal(c.y,landing.y);
    if(touch){
      await step(40);await press('[data-maze-key=blade]');assert((await step(4)).blades.hand);
    }
    await press('[data-switch-maze]');
   }
   assert.deepEqual(errors,[]);console.log('Single, dual, contact, HUD OK',width);await p.close()
  }
 }finally{await b.close()}
})();
