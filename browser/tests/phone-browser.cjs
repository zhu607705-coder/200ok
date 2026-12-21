const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('url');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const [width,height] of [[390,844],[320,568],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,offline:true});
  p.setDefaultTimeout(2800);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const step=n=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text())},n);
  const tap=async sel=>{await p.tap(sel);await step(35)};
  const sf=id=>tap('#sf-compact [data-sf="'+id+'"]');
  const choose=async name=>{await p.locator('.sf-sheet button').filter({hasText:name}).first().tap();await step(40)};
  const shot=async tag=>{if(!process.env.SHOTS)return;await p.waitForTimeout(410);await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+tag+'.png')})};
  const view=async tag=>{
    const r=await p.locator('.sf-tools').boundingBox();
    assert(r&&r.x>=0&&r.y+r.height<=height&&r.y>height*.69,JSON.stringify(r));
    assert(await p.locator('.sf-address [data-sf=url]').evaluate(el=>el.scrollWidth<=el.clientWidth+1),tag);
    await shot(tag)
  };
  await p.goto(base);await step(900);await shot('home');
  await tap('.wd-icons [data-wd=chrome]');await view('favorites');
  await sf('url');await p.fill('.sf-sheet input','末班车');await p.keyboard.press('Enter');
  assert.equal((await step(900)).stage,'article');await view('article');
  await sf('back');assert.equal((await step(50)).stage,'chat');
  await p.goto(base+'?test=1#google');await step(6600);await view('google');
  await sf('url');assert.equal(await p.inputValue('.sf-sheet input'),'google.com');await shot('url');
  await choose('击落地址栏');
  assert.equal((await step(2200)).shortcuts.find(t=>t.id===26).phase,'docked');
  await sf('more');await shot('menu');await choose('撤回上一步');
  assert.equal((await step(2600)).shortcuts.find(t=>t.id===26).phase,'attached');
  await sf('url');await choose('被困在浏览器');assert.equal((await step(6000)).page,'search-results');
  await view('results');await tap('.sr-cite');await step(2300);await step(950);await view('feed');
  await sf('more');await choose('关闭标签页');await step(430);assert(await p.evaluate(()=>!!windowLock.info().target));
  await p.goto(base+'?test=3#level4');await step(500);await shot('tower');
  await sf('more');await choose('所有标签页');await shot('tabs');
  assert.deepEqual(await p.locator('.sf-sheet [data-preview]').allTextContents(),['抖音']);
  await choose('新建标签页');assert.equal((await step(80)).mode,'blank');
  await p.fill('.idle-google input','头条');await p.keyboard.press('Enter');
  assert((await step(90)).feed.main);
  await sf('back');assert.equal((await step(90)).mode,'blank');
  await sf('more');await choose('前进');assert((await step(90)).feed.main);
  await sf('more');await choose('所有标签页');await choose('抖音');
  assert.equal((await step(80)).station,4);
  await p.goto(base+'?test=4#offline-rage');await step(760);await view('night');
  assert.deepEqual(errors,[]);console.log(width,height,'start, address, search, docking, return, tabs, night OK');
  await p.close()
 }
 const desktop=await browser.newPage({viewport:{width:390,height:844},offline:true});
 await desktop.goto(base+'#google');await desktop.evaluate(()=>advanceTime(500));
 assert(await desktop.locator('#sf-compact').isHidden());
 console.log('Narrow mouse-only desktop unchanged');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
