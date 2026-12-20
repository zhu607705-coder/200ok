// Check the live action queue and the shared player/opponent pose selector.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:base.startsWith('file:')});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+500));
  const step=n=>page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  const k=page.keyboard;
  await page.goto(base+'#level4');await step(5);
  await k.press('j');assert.equal((await step(11)).player.clip.pose,'slash1');
  await k.press('j');assert((await step(1)).player.buffered);
  assert.equal((await step(8)).player.clip.pose,'slash2');
  await step(46);await k.press('j');assert.equal((await step(4)).player.clip.pose,'slash1');
  await page.goto(base+'#level1');await step(50);await k.down('d');await k.press('j');
  assert.equal((await step(22)).clip.pose,'pursue');await k.up('d');
  const clips=await page.evaluate(()=>[1,2].map(id=>{
   const p={id,x:100,y:300,px:100,py:300,on:'floor',face:1,vx:0,vy:0,slash:0,burst:0,hurt:0};
   arenaRig.init(p);
   const frames=[];
   for(let i=0;i<18;i++){
    p.hurt=Math.max(0,.12-i/60);arenaRig.step(p,i/60);
    const {pose,frame}=arenaRig.frame(p);
    const state=pose==='flinch'?pose+frame:pose;
    if(state!==frames.at(-1))frames.push(state)
   }
   p.on=null;p.hurt=.12;arenaRig.step(p,.31);frames.push(arenaRig.frame(p).pose);
   return frames
  }));
  for(const clipsForActor of clips)assert.deepEqual(clipsForActor,['flinch0','flinch1','flinch2','idle','tumble']);
  await page.goto(base+'#maze');await step(2);
  await page.locator('[data-scan]').click({timeout:3000});await step(60);
  await page.mouse.move(630,402);await page.mouse.down();
  const a=(await step(6)).coupon.maze,b=(await step(14)).coupon.maze;
  assert.equal(a.blades.hand,-b.blades.hand);
  assert.equal(a.blades.style,'slash1');assert.equal(b.blades.style,'slash2');
  await page.mouse.up();assert.equal((await step(25)).coupon.maze.blades.hand,0);
  assert.deepEqual(errors,[]);
  console.log('Tower buffer, chase, player and opponent flinch, aerial recoil and alternating maze hands OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
