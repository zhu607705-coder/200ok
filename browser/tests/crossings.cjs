// Offline controls and timing checks for the three revised cards.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=pathToFileURL(path.resolve(__dirname,'../../正义的群殴.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:590,height:720}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const step=async n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})};
  await p.goto(base);await p.evaluate(()=>{manual=true;swarmStart()});
  await p.mouse.click(510,65);let state=await step(24);
  assert(state.plugin.active&&state.plugin.safe);await shot('hat');
  await step(336);assert(!(await step(0)).plugin.active);
  const load=async key=>p.evaluate(key=>{reset();rivals.spawn(rivals.preview[key]);draw()},key);
  await load('#express');
  for(let i=0;i<3;i++){
   let e=(await step(1)).feed.event;
   assert.equal(e.count,i);
   await step(e.left);await p.keyboard.press('Space');
   state=await step(13);await shot('car'+i);
   await step(state.feed.event.left);
   if(i!==2)await step(18);
  }
  assert.equal((await step(0)).feed.cleared,6);
  await load('#feint');state=await step(32);const stop=state.feed.event.stop;
  await p.keyboard.down('d');state=await step(22);await p.keyboard.up('d');
  assert.equal(stop,state.feed.event.stop);state=await step(57);
  assert.equal(state.feed.event.count,1);
  state=await step(55);assert.equal(state.feed.event.phase,'feint');await shot('feint');
  await load('#feint');await step(76);await step(14);
  await p.mouse.click(40,390);state=await step(4);
  assert(state.feed.event.parried);await shot('parry');
  await load('#heartbeat');await p.keyboard.press('j');state=await step(1);
  assert.equal(state.feed.event.retry,18);await shot('retry');
  await p.keyboard.press('j');state=await step(1);
  assert.equal(state.feed.event.count,1);assert.equal(state.feed.event.age,1);
  await step(22);await p.keyboard.press('j');assert.equal((await step(1)).feed.event.count,1);
  await load('#relay');await step(1);await shot('letters');
  assert.deepEqual(errors,[]);
  console.log('Headless, train crossings, bait, feint, parry, immediate follow-up, single credit OK');
 }finally{await b.close()}
})()
