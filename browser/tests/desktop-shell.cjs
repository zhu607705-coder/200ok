const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function run(b,width,height){
 const touch=width<900;
 const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(2400);
 const loc=(key,zone='')=>p.locator(zone+' [data-wd="'+key+'"]').first();
 const hit=async(key,zone='')=>{
   const target=loc(key,zone);
   try{if(touch)await target.tap();else await target.click()}
   catch(e){console.error(width,'failed',zone,key);throw e}
 };
 const shot=async name=>{
   if(!process.env.SHOTS)return;
   await p.waitForTimeout(200);await p.mouse.move(2,2);
   await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+name+'.png')});
 };
 const step=ms=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text())},ms);
 const win=k=>'[data-win="'+k+'"]',visible=key=>p.locator(win(key)).isVisible();
 const menu='.wd-panel';
 const key=p.keyboard;
 await p.goto(url);await step(0);
 await hit('quick','.wd-task');await step(1100);
 assert(!await p.locator('#lin-relay').isVisible(),'notification must not cover volume controls');
 await hit('quick','.wd-task');await step(900);
 await hit('language','.wd-task');await hit('lang-英');assert.equal(await loc('language','.wd-task').innerText(),'英');
 await hit('quick','.wd-task');await shot('quick');
 await hit('toggle-plane');assert.equal(await loc('toggle-wifi').getAttribute('aria-pressed'),'false');
 await hit('toggle-wifi');assert.equal(await loc('toggle-plane').getAttribute('aria-pressed'),'false');
 await hit('toggle-moon');await hit('toggle-moon');
 await hit('adjust-音量');assert.equal(await p.evaluate(()=>desktopEscape.volume),0);await hit('adjust-音量');
 await hit('calendar','.wd-task');await shot('calendar');await hit('prev');await hit('day-14');await hit('today');
 await hit('chat',menu);assert(await visible('chat'));
 await hit('min',win('chat'));assert(!await visible('chat'));await hit('task-chat');assert(await visible('chat'));
 await hit('max',win('chat'));await hit('max',win('chat'));await p.click('#lin-chat [data-chat=close]');
 await step(20);
 await hit('task-start');await shot('start');
 await p.fill('.wd-search input','最终版_真的');await key.press('Enter');assert(await visible('doc'));
 await p.fill('.wd-body textarea','test ajdk 中文');await key.press('Control+s');
 assert.match(await p.locator(win('doc')+' small').innerText(),/本次桌面/);
 await hit('max',win('doc'));assert(await p.locator(win('doc')+'.wd-full').count());
 await hit('max',win('doc'));await hit('min',win('doc'));
 await hit('task-doc');assert.equal(await p.inputValue('.wd-body textarea'),'test ajdk 中文');
 if(!touch){
   const head=await p.locator(win('doc')+' header').boundingBox();
   await p.mouse.move(head.x+101,head.y+10);await p.mouse.down();await p.mouse.move(head.x+41,head.y-23,{steps:5});await p.mouse.up();
   const end=await p.locator(win('doc')+' header').boundingBox();assert(end.x<head.x-40);
 }
 await hit('task-folder');await shot('files');
 await hit('new-doc',win('folder'));await p.fill('[aria-label=文件名]','备忘录');await key.press('Enter');
 assert(await loc('file-5',win('folder')).isVisible());
 await hit('rename-5');await p.fill('[aria-label=文件名]','第二次点击');await key.press('Enter');
 assert.equal(await loc('file-5',win('folder')).getAttribute('aria-label'),'第二次点击');
 await hit('delete-5');assert.equal(await loc('file-5',win('folder')).count(),0);
 await hit('desktop');assert(!await visible('folder'));await hit('desktop');assert(await visible('folder'));
 await hit('task-start');await hit('bin',menu);await hit('restore-5');assert.equal(await loc('file-5',win('folder')).count(),1);
 await hit('close',win('bin'));await hit('file-1',win('folder'));await hit('file-3',win('folder'));assert(await visible('photo'));await shot('photo');
 await hit('desktop');await hit('chrome','.wd-icons');await step(50);await shot('chrome');
 if(touch){await p.tap('#sf-compact [data-sf=url]');await p.fill('.sf-sheet input','末班车')}
 else await p.fill('[aria-label=搜索网页]','末班车');
 await key.press('Enter');assert.equal((await step(800)).stage,'article');
 assert(!await p.locator('#win-desk').isVisible());assert.deepEqual(errors,[]);
 console.log(width,'tray, calendar, start, window controls, files, restore, browser OK');
 await p.close()
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const [w,h] of [[1280,800],[390,844],[844,390],[320,568]])await run(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
