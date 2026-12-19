// Drive the real training room with the game clock and player inputs.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const base=process.env.GAME_URL||'http://127.0.0.1:8174/';
  const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text());},n);
  const k=p.keyboard;
  await p.goto(base+'#tutorial');await step(0);
  await k.down('d');await step(78);await k.up('d');await step(35);
  await p.mouse.click(700,570);await step(15);
  await k.down('d');await k.press('Space');await step(11);await k.up('d');await step(16);
  await k.down('s');await p.mouse.click(719,543);await k.up('s');
  const landed=await step(48);
  assert(landed.pogo);assert.equal(landed.stage,'lock');
  await p.mouse.click(200,280);await step(16);await p.mouse.click(200,280);await step(40);
  await k.press('s');const result=await step(18);assert.equal(result.player.on,'link1');
  await p.mouse.dblclick(500,result.player.y+20);
  assert.equal((await step(47)).stage,'reflow');
  assert.equal((await step(1)).stage,'airdrop');
  const field=await step(31);assert.equal(field.stage,'feed');assert(field.time<15);
  assert.equal(field.feed.remain,3);assert.equal(field.player.on,'floor');
  await p.reload();await step(0);await p.mouse.click(451,64);
  assert.equal((await step(1)).stage,'feed');
  await p.mouse.click(315,20);await p.locator('.repeat-banner').waitFor({timeout:3000});
  assert.deepEqual(errors,[]);console.log('Tutorial, double click, reflow, landing and replay OK',field.time);
 }finally{await b.close()}
})();
