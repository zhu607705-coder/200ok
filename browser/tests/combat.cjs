// Real inputs through the public game clock. Only the selected level changes.
// Run after pack.py, or set GAME_URL to the loopback development server.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const file=name=>pathToFileURL(path.resolve(__dirname,'../..',name+'.html')).href;
const root=process.env.GAME_URL||file('prologue');

async function check(browser){
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:root.startsWith('file:')});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  const k=page.keyboard;
  let visit=0;
  const step=n=>page.evaluate(frames=>{
    advanceTime(frames*1000/60);
    return JSON.parse(render_game_to_text());
  },n);
  async function open(hash,entry=root){
    await page.goto(entry+'?combat='+ ++visit+'#'+hash);
    return step(0);
  }
  async function chord(modifier,key){
    await k.down(modifier);await k.press(key);await k.up(modifier);
  }
  async function shot(name){
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'combat-'+name+'.png')});
  }
  async function claw(frame){
    const s=await open('claw');
    assert(s.frame<=frame);
    return step(frame-s.frame);
  }
  const contact=(s,kind)=>(s.wave||s.effects).contacts.some(x=>x.kind===kind);

  await open('level1');const start=await step(48);
  assert.equal(start.stage,'feed');
  await k.press('j');
  let s=await step(4);
  assert.equal(s.clip.pose,'slash1');
  assert.equal(s.wave.contacts.length,0,'a miss must not trigger hit effects');
  assert.equal(s.freeze,0);
  await step(9);await k.press('j');s=await step(6);
  assert.equal(s.clip.pose,'slash2','late tap must chain even after release');
  await step(44);await k.press('j');s=await step(2);
  assert.equal(s.clip.pose,'slash1','waiting resets the alternating chain');
  await k.press('j');s=await step(19);
  assert.equal(s.player.swing,0,'early mash must not replay on its own');

  await step(18);await k.press('Space');await step(5);await k.press('j');
  s=await step(5);assert.equal(s.clip.pose,'slashAir');assert(s.player.vy<0);
  await shot('air');
  const vx=s.player.vx;
  await k.down('a');s=await step(3);await k.up('a');
  assert(s.player.vx<vx&&s.player.bladeFace===1,'steer without flipping an active blade');
  await step(34);assert.equal((await step(1)).player.on,'floor');
  await k.press('Space');await step(10);await chord('w','j');s=await step(5);
  assert.equal(s.pose,'slashUp');assert.equal(s.clip.pose,'vault');await shot('rising');
  await chord('s','j');s=await step(2);assert.equal(s.pose,'slashDown');assert(s.player.vy>0);
  for(let i=0;i<20&&s.player.on===null;i++)s=await step(1);
  assert.equal(s.player.on,'floor');assert.equal(s.clip.pose,'brace');
  assert(contact(s,'slam'));assert(!contact(s,'bounce'));
  assert.equal(s.player.vy,0,'empty dive should not bounce');
  await k.press('k');s=await step(18);assert.equal(s.wave.cool,5);
  await k.press('k');s=await step(6);assert.equal(s.pose,'castWave');
  assert.equal(s.wave.cool,22,'a brief late wave input should queue exactly one shot');

  await claw(59);await k.down('d');await step(22);await k.up('d');await k.press('j');
  s=await step(5);assert.equal(s.feed.bugs[0].hp,3);
  assert(contact(s,'block'));assert(!contact(s,'hit'));assert.equal(s.freeze,0);
  await claw(109);await k.press('j');s=await step(4);
  assert.equal(s.feed.bugs[0].parries,1);assert.equal(s.feed.bugs[0].hp,2);
  assert.equal(s.player.hp,5);assert(contact(s,'parry'));await shot('parry');
  assert.equal((await step(3)).frame,s.frame,'hold the contact during hitstop');
  await step(12);await k.press('j');s=await step(9);
  assert.equal(s.feed.bugs[0].hp,1);assert.equal(s.feed.bugs[0].hits,2);
  assert(contact(s,'hit'));assert.equal(s.clip.pose,'slash2');
  await claw(84);await k.press('Space');s=await step(22);
  assert.equal(s.clip.pose,'apex');
  await chord('s','j');s=await step(8);
  assert.equal(s.player.hp,5);assert.equal(s.feed.bugs[0].hp,2);
  assert(s.player.vy<0&&contact(s,'bounce'));assert.equal(s.clip.pose,'slashDown');
  await shot('bounce');
  const rebound=await step(9);
  assert(rebound.player.y<s.player.y&&rebound.clip.pose==='jump','rebound follows the strike');

  s=await open('',file('正义的群殴'));await step(111-s.frame);
  await k.press('Space');await k.down('d');await step(7);await k.up('d');await step(15);
  await chord('s','j');s=await step(7);
  assert.equal(s.pack[1].hp,2);assert.equal(s.player.hp,5);assert(contact(s,'bounce'));
  await step(15);s=await step(9);
  assert.equal(s.stage,'combat');assert.equal(s.pack[1].hp,2);
  assert(s.ad.alive&&!s.pogo,'a bug is not a shortcut to the search bar');

  for(const key of ['level2','classiclive','hotrank']){
    await open(key);await k.press('j');await step(13);await k.press('j');
    s=await step(1);assert(s.player.buffered,key+' did not remember the late tap');
    s=await step(7);assert.equal(s.player.pose,'slash2',key);
    await step(20);await k.press('j');await step(13);await k.press('j');
    await k.press('p');assert.equal((await step(6)).phase,'paused');
    await k.press('p');s=await step(12);assert(!s.player.buffered&&!s.player.slash,'stale press on unpause');
  }

  // Station 2's first attack is the escort's telegraphed dash.
  s=await open('level2');
  assert.equal(s.player.on,'floor');
  for(let i=0;i<75&&!(s.scene.mode==='wind'&&s.scene.timer<=.06);i++)s=await step(1);
  assert.equal(s.scene.mode,'wind');
  const hpBefore=s.enemy.hp;
  await k.press('j');
  for(let i=0;i<18&&!s.scene.parries;i++)s=await step(1);
  assert.equal(s.scene.parries,1);assert.equal(s.scene.mode,'stunned');
  assert.equal(s.player.hp,12);assert.equal(s.enemy.hp,hpBefore-2);
  assert(contact(s,'parry')&&s.player.hitstop>0);await shot('duel');
  assert.equal((await step(2)).clock,s.clock);

  await open('track');await k.press('j');s=await step(136);
  assert.equal(s.scene.marshal.state,'tell');
  const hp=s.enemy.hp;
  await k.press('l');s=await step(14);
  assert.equal(s.player.hp,12);assert.equal(s.enemy.hp,hp-4);
  assert.equal(s.scene.marshal.posture,s.scene.marshal.maxPosture-27);
  assert(contact(s,'parry')&&s.player.hitstop>0);await shot('duel');
  assert.equal((await step(2)).clock,s.clock);

  // A sustained block reduces posture, never damages HP, and cannot stop red slams.
  await open('track');await k.down('l');s=await step(154);
  assert.equal(s.player.hp,12);assert.equal(s.enemy.hp,s.enemy.max);
  assert.equal(s.scene.marshal.blocks,1);assert.equal(s.scene.marshal.parries,0);
  assert.equal(s.scene.marshal.posture,s.scene.marshal.maxPosture-9);
  s=await step(738);
  assert.equal(s.scene.marshal.move,'brake');assert(!s.scene.marshal.blockable);
  await shot('red');s=await step(50);await k.up('l');
  assert.equal(s.player.hp,11);assert.equal(s.scene.marshal.blocks,3);
  // A cut that lands just before an incoming hit still has its parry frames.
  await open('track');await k.press('s');await step(146);
  await k.press('j');s=await step(12);
  assert.equal(s.scene.marshal.parries,1);assert.equal(s.player.hp,12);
  assert.equal(s.scene.marshal.state,'counter');

  await open('offline');
  await k.press('Space');await step(34);await k.press('j');s=await step(9);
  assert.equal(s.player.on,'floor');assert.equal(s.pose,'slash1');
  assert(s.player.cast>0,'landing must not discard a late aerial attack');
  await step(14);await chord('w','j');s=await step(4);assert.equal(s.pose,'slashUp');
  assert.deepEqual(errors,[]);
  console.log('Combat OK: timing, queue, air steering, rise, dive, block, parry, pogo, impact freeze, retry and landing');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{await check(b)}finally{await b.close()}
})();
