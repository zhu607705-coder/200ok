// Drive the workbench with actual input. No direct changes to game state.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function runEcho(p,alreadyStarted=false){
    const k=p.keyboard;
    const shot=async n=>process.env.SHOTS&&p.screenshot({path:path.join(process.env.SHOTS,n+'.png')});
    const step=n=>p.evaluate(n=>{advanceTime(1000*n/60);return JSON.parse(render_game_to_text())},n);
    if(!alreadyStarted)await p.locator('[data-ask="0"]').click();
    await k.press('k');assert.equal((await step(126)).enemy.hp,36);
    await k.press('s');let s=await step(29);
    assert.equal(s.player.on,'code-0');assert(s.scene.traced);await shot('bridge');
    const attackUntil=async phase=>{
      await k.down('k');
      for(let i=0;i<24&&s.scene.phase!==phase;i++)s=await step(20);
      await k.up('k');assert.equal(s.scene.phase,phase);
    };
    await attackUntil(2);s=await step(36);await shot('links');
    assert.equal(s.enemy.hp,24);assert.equal(s.scene.links.length,2);
    await k.press('k');s=await step(50);assert.equal(s.enemy.hp,24);
    for(const id of s.scene.links){
      await p.locator('[data-echo="'+id+'"]').click();s=await step(62);
      assert(s.scene.broken.includes(id));assert(!s.platforms.some(b=>b.id===id));
    }
    assert.deepEqual(s.scene.links,[]);
    const draft=p.locator('.echo-port .db-compose textarea');
    await k.press('e');await draft.fill('不要发送的追问');await k.press('Escape');
    await attackUntil(3);assert.equal(s.enemy.hp,12);
    const send=p.locator('.echo-port .db-send');
    await send.click();s=await step(3);assert.equal(s.scene.interrupts,0);
    await k.press('s');await k.down('d');await step(Math.round((1130-s.player.x)*60/376));
    await k.up('d');s=await step(7);await shot('interrupt');
    await send.click();s=await step(2);
    assert.equal(await draft.inputValue(),'不要发送的追问');
    assert.equal(s.scene.interrupts,1);assert(s.scene.opened>4);
    // Let one vulnerability window expire and one charge complete.
    s=await step(520);assert(s.scene.casts===1&&s.scene.charging);
    await k.press('e');s=await step(2);assert.equal(s.scene.interrupts,2);
    await k.down('k');s=await step(154);await k.up('k');
    assert.equal(s.phase,'won');await shot('victory');
    await p.locator('[data-watch]').click();assert.equal((await step(3)).station,4);
}
module.exports=runEcho;
if(require.main===module)(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const errors=[];
    async function open(hash,width=1280,height=720){
      const p=await browser.newPage({viewport:{width,height},offline:base.startsWith('file:'),hasTouch:width<1000});
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(3200);
      await p.goto(base+'#'+hash);
      const step=n=>p.evaluate(n=>{advanceTime(1000*n/60);return JSON.parse(render_game_to_text())},n);
      await step(0);return {p,step};
    }
    const {p,step}=await open('doubao');
    const k=p.keyboard;
    const input=p.locator('.doubao .db-compose textarea');
    const history=await p.locator('.db-recent').innerText();
    await input.fill('离开第三关时应该还在的草稿');
    await p.locator('.db-case-entry').click();
    const s0=await step(0);
    assert.equal(s0.station,3);assert.equal(s0.phase,'ready');
    assert(await p.locator('.echo-port .db-hero img').isVisible());
    assert.equal(await p.locator('.echo-port .db-skills button:visible').count(),7);
    assert.equal(await p.locator('.echo-port .db-followups:visible').count(),0);
    assert.equal(await p.locator('.ec-chrome .address span').textContent(),'doujie.example/work');
    const model=p.locator('.echo-port [data-tool=model]');
    await model.click();
    await p.locator('.echo-port .db-menu button').last().click();
    assert.match(await model.innerText(),/Pro/);
    await input.fill('帮我挡住弹幕');await k.press('Enter');
    const s1=await step(28);assert(s1.scene.printing);
    const s2=await step(66);assert(s1.scene.width<s2.scene.width);
    assert.equal(s2.platforms.filter(b=>b.cover).length,3);
    await k.press('e');await k.type('wasdjk rp');
    assert.equal((await step(64)).clock,s2.clock);assert.equal(await input.inputValue(),'wasdjk rp');
    await input.fill('请帮我找视频');await p.locator('.echo-port .db-send').click();
    const a=await step(52),b=await step(24);
    assert.equal(a.scene.route,2);assert.notEqual(a.scene.platforms[0].x,b.scene.platforms[0].x);
    await k.press('r');assert.equal((await step(2)).scene.route,-1);
    await runEcho(p);
    await p.locator('#run-hud [data-run=home]:visible').first().click();
    assert.equal(await input.inputValue(),'离开第三关时应该还在的草稿');
    assert.equal(await p.locator('.db-recent').innerText(),history);
    assert.equal(await p.locator('.echo-port').count(),0);
    await p.close();
    for(const [w,h] of [[390,844],[844,390]]){
      const {p,step}=await open('level3',w,h);
      await p.locator('[data-ask="1"]').tap();
      const st=await step(105);assert.equal(st.scene.route,1);
      await p.locator('[data-move=down]').tap();
      const after=await step(35);assert(after.scene.traced);
      if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'touch-'+w+'.png')});
      await p.close();
    }
    assert.deepEqual(errors,[]);
    console.log('Echo OK: prompts, stream, input pause, retry, platform, two links, failed charge, two interrupts, win, station 4, draft, touch');
  }finally{await browser.close()}
})();
