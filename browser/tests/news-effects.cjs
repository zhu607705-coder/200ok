// Inspect live combat feedback through the same game status as the CLI.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:8174/';
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1060,height:700}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
    const key=page.keyboard;
    const wait=async ms=>{
      await page.clock.runFor(ms);
      return page.evaluate(()=>JSON.parse(render_game_to_text()).news.actor);
    };
    const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
    await page.goto(base+'#toutiao');await wait(800);
    await key.down('d');assert((await wait(460)).effects.particles>0);
    await key.up('d');await wait(250);
    await key.press('j');const cut=await wait(80);
    assert.match(cut.pose,/^slash[12]$/);assert(cut.effects.arcs>0&&!cut.effects.flying);
    await shot('slash');await wait(270);
    await key.press('j');assert.notEqual((await wait(75)).pose,cut.pose);await wait(440);
    await key.press('Space');const jump=await wait(120);
    assert.equal(jump.on,null);assert(jump.effects.particles>0);
    await shot('jump');await key.press('s');assert.equal((await wait(20)).pose,'slashDown');
    const land=await wait(130);assert.equal(land.on,'base');assert(land.effects.arcs>0);
    const box=await page.locator('.repeat-banner button').boundingBox();
    await page.mouse.move(box.x+16,box.y+16);
    await key.down('k');assert((await wait(350)).effects.full);await shot('charge');
    await key.up('k');const cast=await wait(120);assert.equal(cast.pose,'castWave');
    assert(cast.effects.flying);await shot('cast');
    const hit=await wait(105);assert(hit.effects.fading&&hit.effects.particles>0);
    await shot('finish');await wait(330);assert.equal(await page.locator('.repeat-banner').count(),0);
    const cards=await page.locator('[data-report]').all();
    assert.equal(cards.length,2);
    const card=await cards[0].boundingBox();
    assert(cast.x>card.x&&cast.x<card.x+card.width);
    await key.press('e');await wait(600);
    assert.equal(await page.locator('.story-reader').count(),1);
    await page.goto(base+'#doubao');await page.reload();
    await wait(240);
    const input=page.locator('.db-compose textarea');await input.focus();
    const actions=(await wait(60)).hitCount;
    await key.type('jk asd');
    assert.equal(await input.inputValue(),'jk asd');
    assert.equal((await wait(300)).hitCount,actions);
    assert.deepEqual(errors,[]);console.log('Movement, alternating melee, dive, charge, wave, impact, E action and input focus OK');
  }finally{await browser.close()}
})();
