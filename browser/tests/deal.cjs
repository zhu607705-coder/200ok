// Reuse the exact same checkout and rewind from the isolated entry and the story.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const finishCoupon=require('./coupon.cjs');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function redeemAndRewind(p){
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  const state=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
  const click=key=>p.locator('.game-deal-dialog [data-do="'+key+'"]').first().click();
  const open=()=>p.locator('.coupon-work-port [data-deals]').click();
  const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'deal-'+name+'.png')})};
  await open();await snap('home');
  await p.locator('.deal-phone input').fill('咖啡');await p.keyboard.press('Enter');
  assert.equal(await p.locator('.game-deal-dialog .product').count(),1);
  await click('home');await click('buy-0');
  assert.match(await p.locator('.game-deal-dialog .summary').innerText(),/菲斯特 锋澜/);
  await click('submit');await snap('orders');await click('view-0');await snap('ticket');
  const step=ms=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text())},ms);
  const tab=n=>p.locator('[data-station="'+n+'"]').click();
  const rect=s=>p.locator('.floating '+s).boundingBox();
  async function drag(a,b){
    await p.mouse.move(...a);await p.mouse.down();
    await p.mouse.move(...b,{steps:12});await p.mouse.up();
  }
  async function right(ms){await p.keyboard.down('d');await step(ms);await p.keyboard.up('d')}
  await p.locator('.floating').evaluate(el=>el.getAnimations().forEach(a=>a.finish()));
  let clip=await rect('.trip-film');
  assert.equal((await state()).coupon.clip.player.on,'rim');
  assert.equal(await p.locator('.floating [data-watch]:visible').count(),0);
  // A short drag that still covers the code must not redeem the voucher.
  await drag([clip.x+48,clip.y+42],[clip.x+22,clip.y+65]);
  assert.equal((await step(550)).coupon.deals.used,0);
  clip=await rect('.trip-film');
  await drag([clip.x+44,clip.y+40],[82,350]);
  await p.clock.runFor(910);await step(100);
  assert.equal((await state()).coupon.deals.used,1);
  assert.match(await p.locator('.game-deal-dialog .ticket').innerText(),/83 毫秒/);
  await snap('redeemed');
  await p.keyboard.press('ArrowDown');
  const roof=(await step(680)).coupon.clip;
  assert.equal(roof.player.on,'roof');
  assert.equal(roof.player.x,roof.roof.x);
  await p.locator('.floating [data-play]').click();
  const before=(await state()).coupon.clip;
  assert(!before.playing);
  assert.deepEqual((await step(1000)).coupon.clip,before);
  clip=await rect('.trip-film');
  const bar=await rect('input');
  const scrub=f=>[bar.x+f*bar.width,bar.y+bar.height/2];
  await drag(scrub(.1),scrub(.5));
  const ahead=(await step(200)).coupon.clip;
  await drag(scrub(.5),scrub(.09));
  const back=(await step(200)).coupon.clip;
  assert(ahead.player.x>back.player.x+360);
  assert.equal(back.player.x,back.roof.x);
  assert.deepEqual(await rect('.trip-film'),clip);
  await snap('seek');
  const watch=()=>p.locator('.floating [data-watch]').click();
  await watch();
  const start=await step(200);
  assert.equal(start.station,4);assert.equal(start.crossing.time,back.time);
  assert.equal(start.crossing.player.on,'roof');
  // The floating clip settles slightly below its other half.
  await right(1800);
  const edge=(await state()).crossing;
  assert(!edge.snapped&&edge.player.on==='roof');
  assert.equal(edge.phase,'picture');
  await snap('sunset');
  await tab(3);assert.equal((await state()).coupon.deals.used,1);
  await open();await click('orders');await click('filter-4');await click('view-0');
  assert.equal((await state()).coupon.deals.orders,1);
  await watch();assert.deepEqual((await state()).crossing,edge);
  const {viewport:v}=start;
  const point=(x,y)=>[v.x+v.sx*x,v.y+v.sy*y];
  await drag(point(edge.frame.x+78,edge.frame.y+82),point(edge.dock.x+85,edge.dock.y+91));
  const joined=(await step(500)).crossing;
  assert(joined.snapped);
  assert.equal(joined.phase,'replay');
  assert.equal(joined.frame.x,edge.dock.x);
  assert.equal(joined.frame.y,edge.dock.y);
  assert(Math.abs(joined.roof.x-edge.roof.x)<1);
  await snap('wide');
  await p.locator('.add-tab').click();assert.equal((await step(900)).mode,'blank');
  await p.locator('.close-current').click();
  assert.deepEqual((await state()).crossing,joined);
  // Waiting, playing, walking forward or clicking cannot leave the film.
  await p.locator('.in-feed [data-play]').click();
  await step(14500);
  await right(1800);
  assert.equal((await state()).crossing.time,12);
  const timeline=await rect('input'),at=f=>[timeline.x+timeline.width*f,timeline.y+timeline.height/2];
  await p.mouse.click(...at(.25));
  assert.equal((await step(1000)).crossing.time,12);
  await drag(at(.98),at(.64));
  const partial=(await step(1200)).crossing;
  assert(partial.time>6&&partial.time<9);
  assert(partial.player.x>0&&partial.player.x===partial.roof.x);
  await p.mouse.move(...at(.64));await p.mouse.down();
  await p.mouse.move(...at(.25),{steps:14});
  const backInShot=(await step(600)).crossing;
  assert.equal(backInShot.phase,'replay');
  assert(backInShot.player.x<0&&backInShot.player.x===backInShot.roof.x);
  await snap('rewind');await p.mouse.up();
  assert.equal((await step(200)).crossing.phase,'exit');
  await step(600);
  const s=await step(2000);
  assert.equal(s.station,4);assert.equal(s.crossing,undefined);
  assert.equal(s.player.on,'card-s1-thumb');assert.equal(s.player.x,270);
  await snap('home-feed');
  await tab(3);
  await open();await watch();
  assert.equal((await state()).crossing,undefined);
  assert.equal((await state()).station,4);
  assert.deepEqual(errors,[]);console.log('Deal flow OK, one redemption, matching sunset, manual rewind, original feed spawn');
 }
module.exports=redeemAndRewind;
if(require.main===module)(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:url.startsWith('file:')});
  p.setDefaultTimeout(3800);
  await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+500));
  await p.goto(url+'#coupon');
  await finishCoupon(p);
  await redeemAndRewind(p);
 }finally{await b.close()}
})();
