// Requires Playwright and an installed Chrome. Run from any directory after pack.py.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const url = pathToFileURL(path.resolve(__dirname, '../../prologue.html')).href+'#google';
async function test(browser, width, height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto(url);
  let state;
  async function step(n){
    state = await page.evaluate(frames=>{
      window.advanceTime(frames*1000/60);
      return JSON.parse(window.render_game_to_text());
    },n);
  }
  const save = name => process.env.SHOTS ? page.screenshot({
    path:path.join(process.env.SHOTS,width+'-'+name+'.png')
  }):null;
  const at = id => state.shortcuts.find(t=>t.id===id);
  await step(5);
  // Two shortcuts, the avatar and the address field become solid after docking.
  // 寄喵 is a free body that can still move and support the dinosaur.
  const id = 0;
  assert.equal(state.page,'google-new-tab');
  assert.ok(state.sword.length>24);
  await save('idle');
  await page.mouse.move(at(id).x,at(id).y);
  await page.mouse.down();
  await step(20);
  assert(state.effects.full && state.effects.particles>0);
  await save('charged');
  await page.mouse.up();
  await step(2);
  assert.equal(state.effects.flying,1);
  assert.equal(state.waves[0].power,1);
  await save('crest');
  for(let i=0;i<90&&!state.effects.fading;i++)await step(1);
  assert.equal(state.effects.fading,1);
  assert.equal(state.waves.length,0);
  await step(320);
  const x=at(id).x;
  assert.equal(at(id).phase,'landed');
  await page.keyboard.press('Space');
  await step(6);
  assert(state.effects.arcs && state.effects.particles);
  await save('jump');
  await step(42);
  assert(state.effects.arcs);
  if(width===1280){
    await page.keyboard.down('d');
    await step(117);
    await page.keyboard.up('d');
    await step(90);
    assert(at(id).x>x+60);
  }
  const oldTile=at(id);
  const oldFoot=state.player.x;
  // The old spawn position must be inert in the prologue.
  const pt=await page.evaluate(()=>[sleepingX(),arenaGround(sleepingX()).y-37*arenaScale()]);
  await page.mouse.click(...pt);
  await step(1);
  assert.equal(state.boss,null);
  // Exercise the separate encounter with the already modified terrain.
  await page.evaluate(()=>startBoss());
  await step(1);
  assert.equal(state.boss.maxHp,48);
  assert.equal(state.boss.hp,48);
  assert.equal(state.player.x,oldFoot);
  assert.equal(at(id).x,oldTile.x);
  assert.equal(at(id).phase,'landed');
  await step(18);
  await save('fight');
  await page.mouse.click(...pt,{button:'right'});
  let blocked=false,stood=false,barrier=false;
  for(let i=0;i<200;i++){
    await step(4);
    const b=state.boss;
    if(!blocked&&b.blockedBy===id){
      blocked=true;await save('blocked');
    }
    if(!stood&&b.on===id){
      stood=true;await save('land');
    }
    if(b.rails.some(r=>r.age>.67))barrier=true;
    if(barrier&&stood)break;
  }
  if(width===1280)assert(blocked&&stood,'dino must collide with and land on the moved icon');
  assert(barrier);
  assert(state.boss.hp>0 && state.boss.hp<48);
  assert.equal(page.url(),url);
  console.log({width,blocked,stood,barrier,hp:state.boss.hp});
  await step(1900);
  assert.equal(state.boss.phase,'lost');
  const retryX=at(id).x;
  await page.keyboard.press('Space');
  await step(1);
  assert.equal(state.boss.hp,48);
  assert.equal(at(id).x,retryX);
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const size of [[1280,720],[390,844],[844,390]])await test(browser,...size);
  } finally {await browser.close();}
})();
