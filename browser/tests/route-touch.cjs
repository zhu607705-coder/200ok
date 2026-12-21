// Run against the packed file: mouse-only narrow windows and multitouch differ.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const url=pathToFileURL(path.resolve(__dirname,'../../抖音·无限刷屏机.html')).href;
async function check(browser,width,height,touch){
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(4000);
  await page.goto(url);
  const find=s=>page.locator('#run-hud '+s);
  const step=n=>page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  const press=async s=>touch?find(s).tap():find(s).click();
  await step(0);
  const select=async label=>find('.sf-sheet button').filter({hasText:label}).tap();
  if(touch){
    await press('[data-sf=more]');await select('所有标签页');await select('今日头疼');
  }else await press('[data-station="1"]');
  let s=await step(1);
  assert.equal(s.station,1);
  assert.equal(await find('.run-tab').count(),4);
  assert.match(await find('.site-url').innerText(),/touteng.example/);
  assert.equal(await find('.thumb-base').isVisible(),touch);
  assert.equal(await find('[data-move="left"]').count(),0);
  if(touch){
    const cdp=await page.context().newCDPSession(page);
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const centre=async (selector,id)=>{
      const {x,y,width,height}=await find(selector).boundingBox();
      return {x:x+width/2,y:y+height/2,id};
    };
    const stick=await centre('.thumb-base',1),jump=await centre('[data-move="jump"]',2);
    const x=s.player.x;
    await send('touchStart',stick);
    if(s.viewport.rot)stick.y+=24;else stick.x+=24;
    await send('touchMove',stick);
    s=await step(8);assert(s.player.x>x+10);
    await send('touchStart',stick,jump);
    s=await step(5);assert(s.player.vy<0&&s.player.vx>0);
    await send('touchEnd');
    await press('[data-move="down"]');s=await step(1);
    assert(s.player.dive||s.player.pose==='slashDown');
    await step(30);s=await step(5);assert.equal(s.player.vx,0);
    await press('[data-move="dash"]');s=await step(1);assert(s.player.evade>0);
    await step(25);
    await press('[data-move="blade"]');s=await step(2);assert(s.player.slash>0);
    await step(20);
    await press('[data-move="wave"]');s=await step(1);assert.equal(s.player.pose,'castWave');
    assert.equal(await find('.held').count(),0);
  }else assert(!s.viewport.rot);
  await press(touch?'[data-sf=back]':'.news-address [data-run="back"]');assert.equal((await step(1)).station,4);
  if(touch){await press('[data-sf=more]');await select('前进')}
  else await press('.news-address [data-run="forward"]');
  assert.equal((await step(1)).station,1);
  if(touch){await press('[data-sf=more]');await select('关闭标签页')}
  else await press('.close-current');
  assert.equal((await step(1)).station,4);
  assert.equal(await find('.run-tab').count(),3);
  assert.deepEqual(errors,[]);await page.close();
  console.log(width,height,touch?'touch':'mouse','OK');
}
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
  for(const args of [[716,360,true],[360,716,true],[360,716,false],[1280,720,false]])await check(b,...args);
}finally{await b.close()}})();
