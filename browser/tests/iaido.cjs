const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height] of [[1280,720],[390,844]]){
   const touch=width<600,errors=[];
   const p=await b.newPage({viewport:{width,height},offline:base.startsWith('file:'),hasTouch:touch,isMobile:touch});
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3500);
   const k=p.keyboard;
   await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+500));
   const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
   const choose=p.locator('#weapon-switch');
   await p.goto(base+'#level1');
   assert.equal((await step(50)).weapon,'dual');
   if(touch)await choose.tap();else await k.press('v');
   assert.equal((await step(1)).weapon,'iaido');
   const api=touch?await p.context().newCDPSession(p):null;
   const hold=async down=>{
    if(touch)return api.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{id:1,x:340,y:400,force:.4}]:[]});
    await p.mouse.move(880,400);if(down)await p.mouse.down();else await p.mouse.up()
   };
   await hold(true);let s=await step(22);
   assert.equal(s.player.iai.phase,'hold');assert.equal(s.player.swing,0);assert.equal(s.clip.pose,'windup');
   s=await step(20);assert.equal(s.player.iai.phase,'ready');
   await hold(false);s=await step(4);assert.equal(s.player.iai.phase,'cut');assert(s.player.swing>0);
   assert.equal((await step(26)).player.iai,null);
   await k.press('j');s=await step(2);assert(s.player.swing>0&&!s.player.iai);
   await step(25);await k.down('j');await step(44);await k.press('v');await k.up('j');
   s=await step(5);assert.equal(s.weapon,'dual');assert(!s.player.iai&&!s.player.swing);
   await k.press('v');await k.press('k');s=await step(4);assert(s.wave.projectiles.length>0);
   await step(28);await k.press('Space');await step(8);await k.down('s');await k.press('j');await k.up('s');
   assert.equal((await step(2)).clip.pose,'slashDown');
   if(!touch){
    // Dodge the first rush and test the real six-frame damage window.
    await p.goto(base+'?draw-test=1#claw');
    await step(84);await k.press('v');await k.press('Space');
    s=await step(47);const claw=s.feed.bugs[0];
    assert.equal(claw.phase,'open');assert.equal(claw.hp,3);
    await p.mouse.move(claw.x,400);await p.mouse.down();
    s=await step(43);assert.equal(s.feed.bugs[0].hp,3);
    await p.mouse.up();s=await step(4);
    assert.equal(s.feed.bugs[0].hp,1);
    assert(s.freeze>0);
    assert.equal((await step(12)).feed.bugs[0].hp,1,'one hit per release');
   }
   await p.goto(base+'#level4');await step(3);
   if(await choose.getAttribute('aria-pressed')==='false')await k.press('v');
   await k.down('j');s=await step(46);assert.equal(s.player.iai.phase,'ready');
   await k.up('j');s=await step(4);assert(s.player.slash>0&&s.player.iai.phase==='cut');
   await step(25);await k.down('j');await step(25);await k.press('p');await k.up('j');await k.press('p');
   s=await step(4);assert(!s.player.iai&&!s.player.slash);
   await p.goto(base+'#maze');await step(2);await p.locator('[data-scan]').click();await step(55);
   if(await choose.getAttribute('aria-pressed')==='false')await choose.click();
   await k.down('j');s=await step(45);assert.equal(s.coupon.maze.blades.iai.phase,'ready');
   await k.up('j');s=await step(5);assert.equal(s.coupon.maze.blades.iai.phase,'cut');
   assert.deepEqual(errors,[]);console.log(width,'switch, tap, charge, release, cancel, wave, downward attack, tower and maze OK');
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
