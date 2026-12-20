// Check the short arena with real clicks, melee and platform collisions.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function runHotRank(page){
  const k=page.keyboard;
  let s,p;
  async function step(n){
    s=await page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
    p=s.player;
  }
  async function shot(name){
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'hotrank-'+name+'.png')});
  }
  async function aim(x,y,button='right'){
    const v=s.viewport;
    await page.mouse.click(v.x+x*v.sx,v.y+y*v.sy,{button});
  }
  await step(0);
  assert.equal(s.station,1);
  assert.equal(p.on,'left-step');assert.equal(s.scene.coreHp,15);
  await shot('start');
  for(const id of ['expand-1','expand-2']){
    const btn=s.buttons.find(b=>b.id===id);
    const platform=id.replace('expand','bridge');
    const before=s.platforms.find(b=>b.id===platform).w;
    await aim(btn.x+btn.w/2,btn.y+btn.h/2,'left');await step(22);
    assert(s.platforms.find(b=>b.id===platform).w>before);
    assert(!s.buttons.some(b=>b.id===id));
  }
  await shot('bridges');
  async function walk(key,n){
    await k.down(key);await step(n);await k.up(key);await step(6);
  }
  const heal=async()=>{
    if(p.on&&p.hp<=4&&s.scene.cache>=33){await k.press('F5');await step(1)}
  };
  const moveTo=async (x,jump=false)=>{
    const dx=x-p.x,key=dx>0?'d':'a';
    if(jump)await k.press('Space');
    await walk(key,Math.max(1,Math.round(Math.abs(dx)*60/340)));
    if(jump)await step(38);
  };
  await moveTo(644);
  const close=s.buttons.find(b=>b.id==='rumor-x');
  await aim(close.x+15,close.y+15,'left');await step(26);
  assert(s.scene.rumorAlive);
  await aim(close.x+15,close.y+15,'left');await step(26);
  assert.equal(s.scene.rumorAlive,false);
  for(let i=0;i<24&&p.on!=='rank-1';i++){
    await heal();
    if(!p.on){await step(12);continue}
    if(p.on==='floor'){
      if(Math.abs(p.x-665)>45)await moveTo(665);
      await k.press('Space');await step(42);
    }else if(!p.on.startsWith('rank-'))await moveTo(993,true);
    else{
      if(p.x<960)await walk('d',15);
      await k.press('Space');await step(45);
    }
  }
  assert.equal(p.on,'rank-1');
  for(let i=0;i<30&&!s.scene.doubleJump;i++){
    await heal();
    if(p.x<973)await walk('d',20);
    await aim(1086,161,'left');await step(24);
  }
  assert(s.scene.doubleJump);assert.equal(s.phase,'rest');await shot('unlocked');
  assert.equal(s.scene.mobs,0);assert.equal(s.scene.barrage.banners.length,0);
  assert(!s.bullets.some(b=>b.owner==='e'));
  await step(35);
  if(p.x>980)await moveTo(960);
  await k.down('a');await k.press('Space');await step(40);
  await k.press('Space');await step(Math.max(0,Math.round((p.x-621)/5.67)));
  await k.up('a');await step(42);assert.equal(p.on,'pinned-exit');
  await aim(532,156,'left');await step(2);assert.equal(s.station,2);
  console.log('Plugin and handoff OK');
}
module.exports=runHotRank;
if(require.main===module)(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:base.startsWith('file:')});
  const errors=[];
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  await page.goto(base+'#hotrank');
  await runHotRank(page);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
