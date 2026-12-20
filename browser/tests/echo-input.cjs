const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function test(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:720},isMobile:touch,hasTouch:touch});
 page.setDefaultTimeout(3500);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const k=page.keyboard;
 const step=n=>page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
 const click=async el=>touch?el.tap():el.click();
 await page.goto(base+'#doubao');
 const field=page.locator('.db-compose textarea');
 await field.fill('开战前的工作稿');
 await click(page.locator('[data-followup="0"]'));
 const before=await step(80);
 const edit=page.locator('.ec-write'),send=page.locator('.echo-port .db-send');
 assert(await field.evaluate(el=>el.readOnly));
 await click(field);
 await k.type('adkj');const after=await step(25);
 assert(!after.scene.editing&&after.clock>before.clock);
 assert.equal(await field.inputValue(),'');
 const r=await field.boundingBox(),m=page.mouse;
 await m.move(r.x+34,r.y-90);await m.down({button:'right'});
 await m.move(r.x+54,r.y+18,{steps:6});await m.up({button:'right'});
 assert(!(await step(45)).scene.editing);
 await click(edit);await field.fill('只保留草稿');
 await field.dispatchEvent('compositionstart');await k.press('Enter');
 assert.equal((await step(2)).scene.question,before.scene.question);
 await field.dispatchEvent('compositionend');await field.fill('只保留草稿');
 await k.press('Escape');
 assert(await send.isDisabled());await click(field);await step(4);
 assert.equal(await field.inputValue(),'只保留草稿');
 assert.equal((await step(1)).scene.question,before.scene.question);
 await click(edit);await field.fill('请帮我找视频');await click(send);
 assert.equal((await step(3)).scene.route,2);
 assert.equal(await field.inputValue(),'');
 assert.deepEqual(errors,[]);await page.close();console.log(touch?'Touch':'Desktop','combat input guard OK');
}
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
 for(const touch of [false,true])await test(browser,touch)
}finally{await browser.close()}})();
