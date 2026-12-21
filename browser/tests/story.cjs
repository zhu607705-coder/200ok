// Test story progression without a level picker or changing scene state.
const {chromium}=require('playwright');
const climb=require('./toutiao-main.cjs');
const redeemAndRewind=require('./deal.cjs');
const runCars=require('./dongchedi.cjs');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  const url=pathToFileURL(path.resolve(__dirname,'../../200 OK·主线.html')).href;
  await p.goto(url);
  const step=t=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text())},t);
  const select=async id=>{
    const s=await step(60);
    const r=s.targets.findLast(t=>t.id===id);
    assert(r,id+' missing on '+s.stage);
    await p.mouse.click(r.x+r.w/2,r.y+r.h/2);
  };
  assert.equal((await step(700)).stage,'desk');
  await select('飞书');await select('link');await step(1100);
  await select('photo');await step(1400);await select('block');
  await step(1300);await step(1100);
  const intro=await step(7000);
  assert.equal(intro.stage,'play');
  await select('fill');
  const partial=await step(360);
  assert(partial.typed.length>0&&partial.typed.length<8);
  const filled=await step(1000);
  assert.equal(filled.typed,'怎么回到电脑桌面');
  assert.equal(filled.player.x,intro.player.x);
  await select('skip');
  await p.waitForURL('**#google');
  assert.equal((await step(120)).page,'google-new-tab');
  // prologue-contact.cjs covers reaching the search box and entering the news citation.
  await p.goto(url+'#level1');
  await climb(p,1280,720,false);
  await p.waitForSelector('#run-hud');
  let current=await step(1);
  assert.equal(current.station,2);assert.equal(current.player.on,'floor');
  assert.equal(await p.locator('.run-tab').count(),2);
  await p.keyboard.press('9');assert.equal((await step(1)).station,2);
  await runCars(p);
  current=await step(1);
  assert.equal(current.station,3);assert.equal(current.coupon.phase,'done');
  assert.equal(await p.locator('.run-tab').count(),3);
  await redeemAndRewind(p);
  current=await step(1);
  assert.equal(current.station,4);assert(current.tower);
  assert.equal(current.player.on,'card-s1-thumb');
  assert.equal(await p.locator('.run-tab').count(),4);
  await p.goto(url+'#hotrank');
  assert((await step(20)).feed.main,'The former hotrank URL must return to the cards');
  // The alternate showroom still has the original orbit and flagship handoff.
  {
    await p.goto(url+'#marshal');
    let s=await step(1);
    assert.equal(s.station,2);assert(s.scene.marshal);
    {
      const click=async id=>{
        const b=s.buttons.find(k=>k.id===id);
        assert(b,id);
        const v=s.viewport;
        await p.mouse.click(v.x+(b.x+b.w/2)*v.sx,v.y+(b.y+b.h/2)*v.sy);
        s=await step(0);
      };
      const drag=async dx=>{
        const v=s.viewport;
        await p.mouse.move(v.x+632*v.sx,v.y+195*v.sy);await p.mouse.down();
        await p.mouse.move(v.x+(632+dx)*v.sx,v.y+195*v.sy,{steps:4});await p.mouse.up();
        s=await step(0);
      };
      for(const paint of [1,2,0]){
        await click('paint-'+paint);assert.equal(s.scene.paint,paint);
        if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'paint-'+paint+'.png'),clip:{x:294,y:154,width:680,height:202}});
      }
      await drag(119);assert.equal(s.scene.frame,7);
      await click('rotate');assert(s.scene.rotating);
      const frames=new Set();
      for(let k=0;k<30;k++){
        s=await step(6400/30);frames.add(s.scene.frame);
        assert.equal(s.phase,'ready');
        const roof=s.platforms.filter(k=>k.id.startsWith('car-'));assert.equal(roof.length,12);
        if(process.env.SHOTS&&[0,3,7,11,15,18,20,26].includes(s.scene.frame))await p.screenshot({path:path.join(process.env.SHOTS,'orbit-'+s.scene.frame+'.png'),clip:{x:294,y:154,width:680,height:202}});
      }
      assert.equal(frames.size,30);
      await click('rotate');assert(!s.scene.rotating);
      await drag(-119);assert.equal(s.scene.frame,0);
      console.log('菲斯特',frames.size,'angles, all paints, drag and orbit OK');
    }
    s=await require('./marshal.cjs')(p);
    assert.equal(s.phase,'won');
    assert.equal(s.outro.preview,false);assert.equal(s.outro.paint,s.scene.paint);
    assert.equal(s.outro.car,'埃努斯 君冕');
    const inFlight=await step(700);
    assert.equal(inFlight.outro.shot,'jump');
    assert.equal(await p.locator('.run-modal:visible').count(),0);
    const desk=await step(5100);
    assert.equal(desk.station,2);assert.equal(desk.outro.delay,83);
    assert.equal(desk.coupon.model,'埃努斯 君冕');
    assert.equal(desk.coupon.phase,'select');
    await p.locator('.coupon-model').press('Enter');
    await p.locator('.coupon-tools [data-ask]').click();
    const ask=await step(1200);
    assert.equal(ask.station,3);assert.equal(ask.coupon.phase,'thinking');
    assert.equal(ask.coupon.model,'埃努斯 君冕');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
