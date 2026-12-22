const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height,touch] of [[1280,720,false],[390,844,true],[844,390,true]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:true});
   const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
   p.setDefaultTimeout(2500);
   const tap=sel=>touch?p.tap(sel):p.click(sel);
   const step=ms=>p.evaluate(n=>{advanceTime(n);return JSON.parse(render_game_to_text())},ms);
   const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+name+'.png')})};
   await p.goto(base);await step(1000);await shot('desk');await tap('#level-launch');await shot('menu');
   assert.equal(await p.locator('[data-level]').count(),6);
   if(touch)await tap('#level-picker header button');else await p.keyboard.press('Escape');
   assert.equal((await step(30)).stage,'desk');
   for(const [i,route] of ['level1','drive','qr-maze','sunset','level4','offline-boss'].entries()){
    await tap('#level-launch');
    if(!touch)await p.keyboard.press(String(i+1));else await tap('[data-level="'+route+'"]');
    await p.waitForURL('**#'+route);
    await p.waitForFunction(()=>routePlay.active||valley.active);
    const s=await step(500);
    console.log(width,route,s.mode,s.station,s.phase,s.scene?.phase,s.coupon?.phase,s.crossing?.phase);
    await shot(route);
    assert(!await p.locator('#level-launch').isVisible());
    if(i===0)assert.equal(s.feed.platforms.length,13);
    if(i===1){assert(s.scene.garage.trial);await p.keyboard.press('q');assert((await step(600)).scene.garage.trial.distance>0)}
    if(i===2){assert.equal(s.coupon.phase,'maze');await p.keyboard.press('Space');assert((await step(110)).coupon.maze.y<s.coupon.maze.y)}
    if(i===3){assert.equal(s.crossing.phase,'picture');await p.keyboard.press('Enter');assert((await step(900)).crossing.snapped)}
    if(i===4)assert(s.tower&&!s.crossing);
    if(i===5)assert.equal(s.mode,'run');
    await p.goBack();await p.waitForSelector('#level-launch');assert.equal((await step(20)).stage,'desk');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
