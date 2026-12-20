// Replay the optional in-game local deals route, including a repeat visit.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const finishCoupon=require('./coupon.cjs');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:url.startsWith('file:')});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  p.setDefaultTimeout(3800);
  await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+500));
  await p.goto(url+'#coupon');
  await finishCoupon(p);
  const state=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
  const click=key=>p.locator('.game-deal-dialog [data-do="'+key+'"]').first().click();
  const open=()=>p.locator('.coupon-work-port [data-deals]').click();
  const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'deal-'+name+'.png')})};
  await open();await snap('home');
  await p.locator('.game-deal-dialog input').fill('咖啡');await p.keyboard.press('Enter');
  assert.equal(await p.locator('.game-deal-dialog .product').count(),1);
  await click('home');await click('buy-0');
  assert.match(await p.locator('.game-deal-dialog .summary').innerText(),/大米 R71/);
  await click('submit');await snap('orders');await click('view-0');await snap('ticket');
  await click('scan');await p.clock.runFor(900);
  await snap('done');assert.equal((await state()).coupon.deals.used,1);
  await click('close');assert.equal(await p.locator('dialog[open]').count(),0);
  await open();await click('orders');await click('filter-4');await click('view-0');
  assert.equal(await p.locator('.game-deal-dialog [data-do=scan]').count(),0);
  assert.equal((await state()).coupon.deals.orders,1);
  await click('next');await p.evaluate(()=>advanceTime(20));
  const s=await state();assert.equal(s.station,3);assert.equal(s.scene.testDrive.interval,83);
  assert.equal(s.scene.testDrive.car,'大米 R71');assert.equal(await p.locator('.game-deal-dialog').count(),0);
  assert.deepEqual(errors,[]);console.log('Deal flow OK, 1 use / 1 order, car and interval preserved');
 }finally{await b.close()}
})();
