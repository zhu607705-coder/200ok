// Cover the read/reply branches and the final handoff using the unlocked inbox checkpoint.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height,branch] of [[1280,800,'read'],[390,844,'read'],[844,390,'answered'],[1280,720,'draft']]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<900,offline:true});
   await p.addInitScript(()=>localStorage.setItem('200ok.plugin.trex-heart.v1','1'));
   p.setDefaultTimeout(3500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const k=p.keyboard;
   const step=n=>p.evaluate(n=>{advanceTime(n);return JSON.parse(render_game_to_text())},n);
   const shot=async name=>{
     if(!process.env.SHOTS)return;
     await p.waitForTimeout(220);await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+branch+'-'+name+'.png')});
   };
   const hit=async id=>{
    const r=(await step(10)).targets.findLast(t=>t.id===id);assert(r,id);
    await p.mouse.click(r.x+r.w/2,r.y+r.h/2);
   };
   await p.goto(base);await step(800);await hit('飞书');await step(50);
   const write=p.locator('#lin-chat textarea');
   if(branch!=='read')await write.fill('我去看一眼');
   if(branch==='answered')await k.press('Enter');
   await hit('link');await step(860);await hit('photo');await step(1300);await hit('block');await step(1300);await step(1100);
   assert.equal((await step(3200)).lin,branch==='answered'?'answered':'read');await shot('read');
   await step(2640);await shot('desk');
   await hit('skip');await p.waitForURL('**#google');await step(750);
   assert.equal((await p.locator('.lr-snippet').innerText()).includes('已读不回'),branch!=='answered');await shot('notice');
   await p.evaluate(()=>location.hash='feishu');
   await p.locator('.fs-write').fill('下次见');await k.press('Enter');
   await step(60);await shot('home');
   await p.click('[data-fs=home]');await p.waitForURL('**#home');await p.waitForFunction(()=>desktopEscape.active);
   assert.equal((await step(200)).stage,'delivery');
   await k.press('Enter');assert.equal((await step(1100)).stage,'free');await shot('free');
   await hit('reply');await step(50);await shot('compose');
   assert.match(await p.locator('.wd-clock').textContent(),/^09:25/);
   if(branch==='draft'){assert.equal(await write.inputValue(),'我去看一眼');await write.focus();await k.press('Enter')}
   else await p.click('[data-chat=return]');
   assert.equal((await step(100)).lin,'resolved');await shot('resolved');
   assert.equal(await p.locator('#lin-chat .lc-own').count(),branch==='answered'?2:1);
   assert(!await p.locator('[data-chat=return]').isVisible());
   await p.click('[data-chat=close]');assert.equal((await step(200)).stage,'free');
   assert.deepEqual(errors,[]);console.log(width,height,branch,'OK');await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
