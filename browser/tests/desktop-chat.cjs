// Exercise local desktop notifications and chat without bypassing prologue events.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height] of [[1280,800],[390,844],[844,390]]){
   const touch=width<1000;
   const p=await b.newPage({offline:true,viewport:{width,height},hasTouch:touch,isMobile:touch});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3500);
   const step=ms=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text())},ms);
   const press=sel=>touch?p.tap(sel):p.click(sel);
   const hit=async id=>{
     const r=(await step(30)).targets.findLast(a=>a.id===id);assert(r,id);
     const x=r.x+r.w/2,y=r.y+r.h/2;
     if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
   };
   const shot=async(name,selector)=>{
     if(!process.env.SHOTS)return;
     await p.waitForTimeout(260);
     const args={path:path.join(process.env.SHOTS,width+'-'+name+'.png')};
     if(selector)await p.locator(selector).screenshot(args);else await p.screenshot(args);
   };
   const toast=p.locator('#lin-relay'),write=p.locator('#lin-chat textarea'),k=p.keyboard;
   await p.goto(url);assert.equal((await step(900)).stage,'desk');
   assert(await toast.isVisible());await shot('desktop');
   await press('.lr-body');assert.equal((await step(50)).stage,'chat');
   assert(!await toast.isVisible());
   await shot('chat');await write.focus();await k.type('adjkvh');
   assert.equal(await write.inputValue(),'adjkvh');
   await write.fill('好像是我');
   await write.evaluate(el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',isComposing:true,bubbles:true})));
   assert.equal(await write.inputValue(),'好像是我');
   await k.press('Shift+Enter');await k.insertText('我看看');await k.press('Enter');
   assert.equal(await p.locator('.lc-own').textContent(),'好像是我\n我看看');
   assert.equal((await step(50)).stage,'chat');
   await press('[data-chat=smile]');await press('.lc-pop button:first-child');assert.equal(await write.inputValue(),'😊');
   await press('[data-chat=send]');assert.equal(await p.locator('.lc-own').count(),2);
   await k.press('Control+f');await p.fill('.lc-search input','我看看');assert.equal(await p.locator('.lc-results button').count(),1);
   await k.press('Escape');await press('[data-chat=search]');await p.fill('.lc-search input','末班车');
   assert.equal(await p.locator('.lc-results mark').textContent(),'末班车');await shot('search');
   await k.press('Enter');assert.equal((await step(1100)).stage,'article');
   assert.equal(await p.locator('#lin-chat').count(),0);
   await hit('photo');assert.equal((await step(1400)).stage,'ask');
   await hit('block');await step(1300);await step(1100);assert.equal((await step(100)).stage,'play');
   await hit('skip');await p.waitForURL('**#google');await step(800);
   assert(await toast.isVisible());assert.match(await toast.textContent(),/人呢/);
   await shot('reminder');assert.equal(await p.locator('#lin-relay .unread').count(),0);
   await p.mouse.move(2,2);await step(6500);assert(!await toast.isVisible());
   await step(1500);assert(!await toast.isVisible());
   await p.goto(url);await p.reload();await step(1000);await press('.lr-close');
   assert(!await toast.isVisible());await hit('飞书');await step(100);
   await hit('link');assert.equal((await step(10)).stage,'article');
   assert.deepEqual(errors,[]);await p.close();
   console.log(width,'notification, IME, send, search, news and return OK');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
