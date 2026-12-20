// Run the real victory via story.cjs. These checks exercise cinematic controls
// through the independent replay entry, including the reduced-motion path.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const root=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function play(browser,width,height,touch=false,quiet=false){
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
    reducedMotion:quiet?'reduce':'no-preference',offline:root.startsWith('file:')});
  const errors=[];p.on('pageerror',e=>errors.push(e.stack));
  p.setDefaultTimeout(4000);
  await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  await p.goto(root+'#driveout');
  const step=frames=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},frames);
  const press=key=>p.keyboard.press(key);
  const shot=name=>process.env.SHOTS&&p.screenshot({path:path.join(process.env.SHOTS,'drive-'+width+'-'+name+'.png')});
  const control=name=>p.locator('[data-drive="'+name+'"]');
  const click=async name=>{
    const el=control(name),r=await el.boundingBox();assert(r&&r.width>0&&r.height>0);
    assert(r.x>=-1&&r.x+r.width<=width+1&&r.y>=-1&&r.y+r.height<=height+1,name+' offscreen '+JSON.stringify(r));
    if(touch)await el.tap();else await el.click();
  };
  let s=await step(0);
  assert.equal(s.station,2);assert(s.outro.preview);assert.equal(s.outro.car,'菲斯特 锋澜');
  assert.equal(await p.locator('.run-modal:visible,.run-touch:visible').count(),0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('200ok.opened-levels.v1')),null);
  if(!quiet){
    assert.equal(s.outro.shot,'impact');
    s=await step(45);assert.equal(s.outro.shot,'jump');assert.equal(s.outro.on,null);await shot('leap');
    await press('p');const frozen=await step(50);
    assert.equal(frozen.phase,'paused');assert.equal(frozen.outro.time,s.outro.time);
    await press('p');s=await step(79);assert.equal(s.outro.on,'roof');await shot('ride');
    const x=s.outro.carX;s=await step(39);
    assert.equal(s.outro.shot,'echo');assert(x<s.outro.carX);
    s=await step(96);assert.equal(s.outro.shot,'report');assert.equal(s.outro.delay,83);
    assert.equal(await p.locator('.run-modal:visible').count(),0);await shot('report');
    s=await step(36);assert.equal(s.station,3);assert.equal(s.outro.shot,'reveal');
    assert.equal(await p.locator('.drive-actions').count(),0);await shot('arrival');
  }
  s=await step(41);
  assert.equal(s.station,3);assert.equal(s.phase,'ready');assert.equal(s.scene.testDrive.interval,83);
  assert(!s.outro);assert(await p.locator('.echo-port .db-hero').isVisible());await shot('work');
  assert.equal(await p.locator('.drive-actions:visible,.run-modal:visible').count(),0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('200ok.opened-levels.v1')),null);
  if(!quiet){
    await p.reload();await step(5);
    if(width===1280)await press('Space');else await click('skip');
    s=await step(3);
    assert.equal(s.station,3);assert(!s.outro);
    await p.goto(root+'?short#todoubao');s=await step(3);
    assert.equal(s.outro.shot,'report');
    s=await step(104);assert.equal(s.station,3);assert(!s.outro);
    if(width===1280){
      await p.goto(root+'?luxury#saloondrive');s=await step(113);
      assert.equal(s.outro.car,'埃努斯 君冕');assert.equal(s.outro.on,'roof');
      await shot('saloon');
      s=await step(225);assert.equal(s.station,3);assert.equal(s.scene.testDrive.car,'埃努斯 君冕');
    }
  }
  assert.deepEqual(errors,[]);await p.close();
  console.log('Drive OK',width,height,{touch,quiet});
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    await play(browser,1280,720);
    await play(browser,390,844,true);
    await play(browser,844,390,true);
    await play(browser,486,716);
    await play(browser,1024,768,false,true);
  }finally{await browser.close()}
})();
