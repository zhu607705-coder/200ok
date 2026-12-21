// Verify shot vectors from real keyboard and pointer input, including after turning.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
function direction(w,dx,dy){
 assert(w,'wave missing');
 const length=Math.hypot(w.vx,w.vy)*Math.hypot(dx,dy);
 assert(length>0&&(w.vx*dx+w.vy*dy)/length>.99998,JSON.stringify({w,dx,dy}));
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height] of [[1280,720],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},offline:true});
   const k=p.keyboard,errors=[];p.on('pageerror',e=>errors.push(e.message));
   const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
   const shot=async label=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+label+'.png')})};
   await p.goto(base+'#google');await step(1);
   await k.press('k');direction((await step(0)).waves[0],1,0);
   await step(120);
   for(const [keys,dx,dy] of [['a',-1,0],['w',0,-1],['d',1,0],['s',0,1],['aw',-1,-1],['dw',1,-1],['as',-1,1],['ds',1,1]]){
    for(const key of keys)await k.down(key);
    await k.press('k');
    for(const key of keys)await k.up(key);
    direction((await step(0)).waves.at(-1),dx,dy);
    await step(120);
   }
   await p.reload();let s=await step(1);
   const a=s.shortcuts.find(t=>t.id===1),b=s.shortcuts.find(t=>t.id===2);
   await p.mouse.move(a.x,a.y);await k.press('k');s=await step(1);
   assert.equal(s.waves[0].aim,a.id);
   direction(s.waves[0],a.x-s.waves[0].x,a.y-s.waves[0].y);
   await shot('tap');
   s=await step(125);assert.equal(s.shortcuts.find(t=>t.id===a.id).phase,'docked');
   await p.mouse.move(width*.8,height*.2);await k.down('k');await step(10);
   await p.mouse.move(b.x,b.y);s=await step(12);
   await shot('charge');await k.up('k');
   const w=(await step(0)).waves[0];assert.equal(w.aim,b.id);assert.equal(w.power,1);
   direction(w,Math.cos(s.sword.angle),Math.sin(s.sword.angle));
   await step(120);await k.down('k');await k.down('ArrowUp');await k.down('ArrowRight');
   await step(2);await k.up('ArrowRight');await k.up('ArrowUp');await k.up('k');
   direction((await step(0)).waves[0],1,-1);
   await p.goto(base+'#boss');await p.reload();await step(2);
   await p.mouse.move(width*.73,height*.53);await k.press('k');
   const bossShot=(await step(1)).waves[0];assert(bossShot?.combat);
   direction(bossShot,width*.73-bossShot.x,height*.53-bossShot.y);
   await p.goto(base+'#level1');await p.waitForFunction(()=>lessonRun.active);
   s=await step(55);
   if(width<540){
     // Leave room for the following rightward shot to stay inside this narrow viewport.
     await k.down('a');await step(28);await k.up('a');s=await step(6);
   }
   const x=s.player.x;
   await p.mouse.move(x+30,160);await k.down('a');await k.down('w');await k.down('k');
   s=await step(2);direction(s.wave.projectiles.at(-1),-1,-1);
   await k.up('a');await k.down('d');s=await step(23);direction(s.wave.projectiles.at(-1),1,-1);
   await shot('turn');await k.up('d');await k.up('w');
   await p.mouse.move(24,202);s=await step(23);
   const last=s.wave.projectiles.at(-1);
   direction(last,24-last.x,202-s.feed.scroll-last.y);
   await k.up('k');await step(40);
   await k.down('a');await step(6);await k.up('a');await k.press('k');
   direction((await step(1)).wave.projectiles.at(-1),-1,0);
   assert.deepEqual(errors,[]);console.log(width,'8 directions, tap, charge, turn, cursor and facing OK');await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
