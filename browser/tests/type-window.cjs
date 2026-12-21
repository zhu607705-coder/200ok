// Integration coverage for writable platforms and the two in-game window types.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.join(__dirname,'../../prologue.html')).href;
async function check(browser,width,height){
 const phone=width<900;
 const p=await browser.newPage({viewport:{width,height},offline:true,hasTouch:phone});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(3600);
 const k=p.keyboard;
 const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
 const shot=async tag=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+tag+'.png')})};
 const card=s=>s.shortcuts.find(t=>t.id===17);
 const bridge=s=>s.platforms.find(b=>b.id==='typed');
 await p.goto(url+'#google');
 let s=await step(1);
 const x=card(s).x,y=card(s).y;
 for(let i=1;i<=3;i++){
   if(phone)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
   s=await step(90);
   assert.equal(s.player.frameDamage?.hits,i);
   if(i<3)assert.equal(card(s).phase,'attached');
 }
 s=await step(180);
 assert.equal(card(s).phase,'landed');assert(s.surfaces.some(b=>b.id===17));
 await shot('land');
 if(!phone){
   const dx=card(s).x-s.player.x,dir=dx>0?'d':'a';
   await k.down(dir);
   for(let i=0;i<180;i++){s=await step(1);if(Math.abs(card(s).x-s.player.x)<card(s).halfW+28)break}
   await k.press('Space');await step(17);await k.up(dir);s=await step(34);
   assert.equal(s.player.on,17);await shot('ride');
 }
 await k.press('z');s=await step(190);
 assert.equal(card(s).phase,'attached');assert(!s.player.frameDamage);
 await p.goto(url+'#level3');await p.reload();await step(0);
 const edit=p.locator('.echo-port .db-compose textarea');
 await edit.fill('我在网页上搭桥');
 await edit.dispatchEvent('compositionstart');
 await k.press('Enter');assert.equal((await step(3)).phase,'ready');
 await edit.dispatchEvent('compositionend');await edit.fill('我在网页上搭桥');
 await k.press('Backspace');await step(3);
 await k.press('Enter');s=await step(25);
 assert.equal(bridge(s).w,234);await k.press('s');s=await step(14);assert.equal(s.player.on,'typed');await shot('type');
 const prev=s.clock;
 if(phone)await p.locator('.ec-write').tap();else await k.press('e');
 await k.press('Backspace');s=await step(12);
 assert.equal(s.clock,prev);assert.equal(await edit.inputValue(),'我在网页上');
 await edit.fill('一👨‍👩‍👧‍👦');await k.press('Escape');s=await step(10);
 assert.equal(bridge(s).w,78);
 await k.press('e');await edit.fill('');await k.press('Escape');s=await step(3);
 assert(!bridge(s));assert.notEqual(s.player.on,'typed');
 await p.goto(url+'#windows');await p.reload();
 const front=p.locator('.site-window.is-front:visible');
 await front.waitFor();
 for(let i=0;i<3;i++){
   if(phone)await front.locator('.window-strike').tap();else await k.press('j');
 }
 await front.locator('.window-repair').waitFor({state:'visible'});
 await p.waitForTimeout(930);await shot('torn');
 const frame=await front.boundingBox(),head=await front.locator('.window-head').boundingBox();
 assert(head.y>frame.y+frame.height*.6);
 await front.locator('.window-repair').click();
 assert.equal(await front.locator('.window-fracture').count(),0);
 assert(!(await front.locator('.window-head').evaluate(h=>h.inert)));
 assert.deepEqual(errors,[]);
 console.log('Typed platform, deletion, title strip, recall, window tear and repair OK',width);
 await p.close();
}
(async()=>{const b=await chromium.launch({channel:'chrome'});try{for(const [w,h] of [[1280,720],[390,844],[844,390]])await check(b,w,h)}finally{await b.close()}})();
