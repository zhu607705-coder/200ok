// Hit-confirm checks. Use the real inputs and synthetic game clock, including through hit stop.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const errors=[];
  for(const [width,height,single,quiet] of [[1280,720,false,false],[390,844,true,false],[844,390,false,true]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:quiet?'reduce':'no-preference',offline:true});
   p.on('pageerror',err=>errors.push(err.message));
   p.setDefaultTimeout(4000);
   const k=p.keyboard;
   const step=frames=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},frames);
   const maze=async n=>(await step(n)).coupon.maze;
   await p.goto(base+'#maze');await step(0);await p.click('[data-scan]');await step(60);
   await k.press('j');
   assert.equal((await maze(18)).impact.total,0,'empty swing');
   await step(36);await k.down('a');await step(20);await k.up('a');await k.down('j');
   const wall=await maze(7);assert.equal(wall.impact.kind,'wall');assert.equal(wall.impact.side,-1);
   assert.equal(wall.impact.stop,0);assert.equal((await maze(5)).impact.total,1);
   await k.up('j');await p.click('[data-reset]');await step(2);
   await k.down('d');await step(1);await k.up('d');await step(2);
   if(single)await k.press('v');
   await k.press('Space');await step(17);await k.press('Space');const before=await maze(52);
   if(single){
    await k.down('j');await step(45);await k.up('j');
   }else await k.press('j');
   const hit=await maze(single?3:5);
   assert.equal(hit.impact.kind,'fragment');assert.equal(hit.impact.total,1);
   assert.equal(hit.impact.power,single?1:0);assert.equal(hit.exploration.collected,1);
   assert.equal(hit.impact.stop,quiet?0:single?5:3);
   await k.press('m');assert.deepEqual((await maze(10)).impact,hit.impact);await k.press('Escape');
   const held=await maze(hit.impact.stop);assert.equal(held.impact.stop,0);
   assert.equal(held.y,before.y);assert.equal(held.x,before.x);
   if(single)assert.equal(held.blades.iai.age,hit.blades.iai.age);
   const after=await maze(32);assert.equal(after.impact.kind,null);assert.equal(after.impact.total,1);
   assert.equal(after.exploration.collected,1);
   console.log(width,'empty, wall, break, stop, pause, cleanup OK');await p.close();
  }
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
  p.on('pageerror',err=>errors.push(err.message));
  await p.addInitScript(()=>localStorage.setItem('200ok.plugin.trex-heart.v1','1'));
  await p.goto(base+'#feishu');const k=p.keyboard;
  const go=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  await go(1);await k.press('k');const wave=await go(33);
  assert.equal(wave.inbox.impact.kind,'wave');assert.equal(wave.shots,0);
  await go(32);
  // Position at the actual attachment, then exercise the normal input and renderer.
  await p.evaluate(()=>{
   const r=document.querySelector('.fs-card').getBoundingClientRect();
   Object.assign(valley.data.hero,{x:550+(r.left-57-innerWidth/2)/valley.ux(),h:(valley.ground()-r.top-92)/valley.scale(),on:null,v:0});
   valley.sync();tabCursor.init();
  });
  await k.press('j');const melee=await go(7);
  assert.equal(melee.inbox.impact.kind,'message');
  assert(await p.locator('.fs-card').evaluate(el=>!!el.style.translate));
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'消息命中.png')});
  await k.press('Escape');await go(2);
  assert.equal(await p.locator('.fs-card').evaluate(el=>el.style.translate),'');
  await p.locator('.fs-card').click();assert(await p.locator('dialog[open]').isVisible());
  assert.deepEqual(errors,[]);console.log('wave, attachment hit and chat restore OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
