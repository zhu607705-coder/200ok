const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const root=process.env.GAME_URL||'http://127.0.0.1:8174/';
async function test(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,isMobile:width<900});
 const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.setDefaultTimeout(3000);
 const shot=async name=>process.env.SHOTS&&p.screenshot({path:process.env.SHOTS+'/'+width+'-'+name+'.png'});
 const step=n=>p.evaluate(n=>{advanceTime(1000*n/60);return JSON.parse(render_game_to_text())},n);
 await p.goto(root+'#doubao');
 if(await p.evaluate(()=>!!window.advanceTime))await step(1);
 const entry=p.locator('[data-followup="0"]'),input=p.locator('.db-compose textarea');
 const original=await input.elementHandle();
 await p.waitForTimeout(320);await shot('home');
 await input.focus();await shot('options');
 await input.fill('未发送的工作草稿');
 if(width<900)await entry.tap();else await entry.click();
 const state=await step(126);await shot('battle');
 const bounds=await p.locator('.db-send').boundingBox();
 assert(bounds.x>=0&&bounds.x+bounds.width<=width&&bounds.y+bounds.height<=height,JSON.stringify(bounds));
 assert(!state.viewport.rot);assert.equal(state.station,3);assert.equal(state.scene.route,0);
 assert(await original.evaluate(el=>el===document.querySelector('.echo-port .db-compose textarea')));
 await p.keyboard.press('s');assert((await step(35)).scene.traced);
 const back=p.locator('.ec-chrome [data-nav=back]:visible,[data-action=desk-back]:visible');
 if(await back.isVisible())await back.click();else await p.locator('#run-hud [data-run=home]:visible').first().click();
 await step(1);assert.equal(await input.inputValue(),'未发送的工作草稿');
 await input.fill('帮我挡住弹幕');await input.press('Enter');
 const shield=await step(108);
 assert.equal(shield.scene.route,1);assert.equal(shield.scene.platforms.filter(b=>b.cover).length,3);
 if(await back.isVisible())await back.click();else await p.locator('#run-hud [data-run=home]:visible').first().click();
 if(width===1280){
  await input.fill('帮我搭一座桥');
  await input.press('Enter');
  assert.equal((await step(0)).scene.question,'帮我搭一座桥');
  await require('./echo.cjs')(p,true);
  await p.locator('#run-hud [data-run=home]:visible').first().click();
  await step(1);
 }
 await input.fill('把会议记录整理成一段摘要');await input.press('Enter');
 await p.locator('.db-result').waitFor();assert.equal(await p.locator('.echo-port').count(),0);
 assert.deepEqual(errors,[]);console.log('workbench',width,'ok');await p.close();
}
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
for(const [w,h] of [[1280,720],[486,716],[390,844],[844,390]])await test(b,w,h);
}finally{await b.close()}})();
