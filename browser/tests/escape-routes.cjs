const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height] of [[1280,720],[390,844],[844,390]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:width!==1280,isMobile:width!==1280});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(3500);
   const step=ms=>p.evaluate(n=>{advanceTime(n);return JSON.parse(render_game_to_text())},ms);
   const controls=require('./tab-controls.cjs')(p);
   const checkFeed=async()=>{
     const s=await step(650);
     assert.equal(s.feed?.platforms.length,13);
     assert.equal(s.station,undefined);
     assert.equal(await p.locator('#run-hud [aria-current=page]').getAttribute('data-station'),'1');
     assert.equal(s.feed.main,true);
   };
   for(const level of ['hotrank','toutiao','level1']){
     await p.goto(base+'?test='+level+'#'+level);
     await checkFeed();
     console.log(width,level,'-> cards');
   }
   // Same-document navigation also runs the old page's hashchange handlers.
   for(const level of ['level4','hotrank','toutiao']){
     await p.goto(base+'?test=level1#'+level);
     if(level==='level4')assert.equal((await step(20)).station,4);
     else await checkFeed();
   }
   for(const level of ['level2','maze','answer','level4']){
     await p.goto(base+'?test='+level+'#'+level);
     const before=await step(30),station=before.station;
     const tabs=p.locator('#run-hud nav [data-station]');
     assert.deepEqual(await tabs.evaluateAll(nodes=>nodes.map(n=>+n.dataset.station)),[station]);
     await controls.add();
     assert.equal((await step(70)).mode,'blank');
     const search=p.locator('.idle-google input');
     await search.fill('今日头条');await search.press('Enter');
     await checkFeed();
     await controls.select(station);
     const after=await step(0);
     assert.equal(after.station,station);
     assert.equal(after.phase,before.phase);
     if(before.player)assert.deepEqual(after.player,before.player);
     if(before.coupon)assert.deepEqual(after.coupon,before.coupon);
     await controls.select(1);
     await checkFeed();
     await controls.close();
     assert.equal((await step(0)).station,station);
     await controls.add();
     assert.equal((await step(0)).mode,'blank');
     await controls.close();
     assert.equal((await step(0)).station,station);
     assert.equal(await tabs.count(),2);
     console.log(width,level,'-> blank -> cards -> restored');
   }
   await p.goto(base+'?test=question#level3');
   const s=await step(3400);assert.equal(s.coupon?.phase,'select');
   if(width===1280)await p.locator('.coupon-model').press('Enter');
   else await p.locator('[data-select-mobile]').tap();
   const tools=p.locator('.coupon-tools');
   const r=await tools.boundingBox();
   assert(r.x>=0&&r.y>=0&&r.x+r.width<=width&&r.y+r.height<=height,JSON.stringify(r));
   if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'escape-tools-'+width+'.png')});
   await tools.locator('[data-ask]').click();
   assert.equal((await step(1200)).coupon.phase,'thinking');
   assert.equal((await step(3200)).coupon.phase,'login');
   assert.deepEqual(errors,[]);
   console.log(width,'selection -> login');
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
