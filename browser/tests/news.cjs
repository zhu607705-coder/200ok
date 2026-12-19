// Run browser/serve.py first. The test uses real pointer ranges; no state skips.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:8174/';
async function scenario(browser,width,height,story) {
  const mobile=width===390;
  const page=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const state=()=>page.evaluate(()=>JSON.parse(render_game_to_text()).news);
  const shot=name=>process.env.SHOTS?page.screenshot({path:process.env.SHOTS+'/'+width+'-'+name+'.png'}):null;
  const click=selector=>page.locator(selector).first().click();
  const wait=ms=>page.waitForTimeout(ms);
  const select=async(selector,reverse=false)=>{
    const ends=await page.locator(selector).evaluate(el=>{
      const range=document.createRange();range.selectNodeContents(el);
      const lines=[...range.getClientRects()].filter(r=>r.width>0);
      const a=lines[0],b=lines.at(-1);
      return [[a.left+1,a.top+a.height/2],[b.right-1,b.top+b.height/2]];
    });
    if(reverse)ends.reverse();
    if(mobile&&selector!=='h1'){
      const client=await page.context().newCDPSession(page);
      const touch=(type,xy)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:xy?[{id:1,x:xy[0],y:xy[1]}]:[]});
      await touch('touchStart',ends[0]);
      await touch('touchMove',[ends[0][0]+(reverse?-20:20),ends[0][1]]);
      await touch('touchMove',ends[1]);await touch('touchEnd');await client.detach();
    }else{
      await page.mouse.move(...ends[0]);await page.mouse.down();
      await page.mouse.move(...ends[1],{steps:19});await page.mouse.up();
    }
    await wait(410);
  };
  await page.goto(base+'#search');
  await page.evaluate(()=>{
    window.completions=0;
    document.querySelector('canvas').addEventListener('level-complete',()=>window.completions++);
  });
  await shot('search');await click('.story-search-link');
  await page.waitForFunction(()=>JSON.parse(render_game_to_text()).stage==='feed');
  assert.equal(await page.evaluate(()=>JSON.parse(render_game_to_text()).feed.remain),3);
  await page.mouse.click(width/2,height<500?45:width<540?56:65);
  await wait(550);
  await shot('home');await click('.repeat-banner button');
  const moving=await state();
  assert(moving.actor.projectile&&!moving.homeClosed);
  await shot('wave');await page.locator('.repeat-banner').waitFor({state:'detached'});await shot('feed');
  await click('[data-report="'+(1-story)+'"]');await wait(410);
  await click('.story-top button');assert.equal(await page.locator('.repeat-banner').count(),0);
  await click('[data-report="'+story+'"]');await wait(430);await shot('plug');
  await click('.article-plug button');await page.locator('.story-reader:not(.plugged)').waitFor();
  await page.locator('.story-clue').scrollIntoViewIfNeeded();
  await select('h1');assert.equal(await page.locator('.story-toolbar').count(),0);
  await select('.story-clue',true);
  const excerpt=(await state()).selection;
  assert.equal(excerpt,await page.locator('.story-clue').innerText());
  await shot('range');await click('[data-ask]');await page.waitForFunction(()=>JSON.parse(render_game_to_text()).news.screen==='takeover');await wait(240);
  await page.keyboard.press('Escape');await wait(100);
  assert.equal((await state()).screen,'article');
  assert.equal(await page.evaluate(()=>getSelection().toString().trim()),excerpt);
  assert.equal(await page.evaluate(()=>window.completions),0);
  await select('.story-line');
  const raw=(await state()).selection,headline=await page.locator('.story-reader h1').innerText();
  await click('[data-ask]');
  await page.waitForFunction(()=>JSON.parse(render_game_to_text()).news.screen==='takeover');
  const actor=(await state()).actor;
  await page.mouse.click(width-16,20); // same pointer that would otherwise exit
  await page.keyboard.down('d');await wait(280);await page.keyboard.up('d');
  await wait(460);await shot('takeover');
  const during=await state();
  assert.equal(during.screen,'takeover');
  assert(during.actor.x>actor.x && during.actor.hitCount===actor.hitCount);
  await page.locator('.doubao:not([hidden]) .ref-slot .story-ref').waitFor();
  await page.waitForFunction(()=>window.completions===1);
  const chat=await state();assert.equal(chat.actor.control,'player');
  assert.equal(chat.quote.text,raw);assert.equal(chat.quote.title,headline);
  assert.equal(chat.quote.clipId,'river-theatre-lights-0718');
  await shot('chat');
  const input=page.locator('.db-compose textarea');
  await page.keyboard.down('d');await wait(width>1000?540:310);await page.keyboard.up('d');
  await page.keyboard.press('e');assert(await input.evaluate(el=>el===document.activeElement));
  await input.dispatchEvent('compositionstart');
  await input.fill(story?'原':'想看');await page.keyboard.press('Enter');
  assert.equal((await state()).screen,'chat');assert(await page.locator('.ref-ghost').isHidden());
  await input.dispatchEvent('compositionend');await shot('completion');
  await page.keyboard.press('Tab');
  assert.equal(await input.inputValue(),'想看这篇报道里的原视频');
  if(mobile)await click('.db-send');else await page.keyboard.press('Enter');
  await page.locator('.ref-user').waitFor();await shot('sent');
  assert.equal(await page.locator('.ref-user .story-ref span').innerText(),raw);
  assert.equal((await state()).screen,'sent');assert.equal(await page.evaluate(()=>window.completions),1);
  await click('.ref-watch');
  await page.waitForFunction(()=>document.querySelector('.dy-screen video')?.readyState>=2);
  assert.match(await page.locator('.dy-copy h2').innerText(),/江畔第一排/);
  assert.deepEqual(errors,[]);console.log(width,headline,'OK');await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{for(const args of [[1280,720,0],[390,844,1],[844,390,1]])await scenario(browser,...args);}
  finally{await browser.close();}
})();
