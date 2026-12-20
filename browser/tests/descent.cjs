// Reach every checkpoint using normal input, including death, recovery and the final handoff.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function runDescent(page){
  const k=page.keyboard;
  let s,p,f,row;
  async function step(n){
    s=await page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
    p=s.player;f=s.scene.descent;row=f?.rows.find(r=>r.n===f.floor);
  }
  async function shot(name){
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'depth-'+name+'.png')});
  }
  async function aim(x,y,button='right'){
    const v=s.viewport;
    await page.mouse.click(v.x+x*v.sx,v.y+(y-f.cameraY)*v.sy,{button});
  }
  await step(0);
  assert.equal(f.floor,0);assert.equal(s.station,1);
  await shot('start');
  await k.press('a');await step(3);await k.down('a');await step(3);
  assert(p.evade>0&&p.vx<-500);await k.up('a');await step(0);
  await k.press('r');await step(10);
  await step(210);assert.equal(f.retries,0);
  await k.press('Space');await step(4);assert.equal(p.pose,'slashDown');await shot('break');
  await step(15);assert.equal(f.floor,1);
  await step(95);await shot('chase');await step(100);
  assert.equal(f.retries,1);assert.equal(f.floor,0);assert(!f.running);
  await k.down('Space');
  for(let i=0;i<f.total;i++){
    assert.equal(f.floor,i);
    const key=row.gap>p.x?'ArrowRight':'ArrowLeft';
    if(i)await k.down(key);
    let jumped=false;
    for(let j=0;j<120&&f.floor===i&&!f.failed;j++){
      if(row.hazard?.live&&!jumped&&Math.abs(row.hazard.x-p.x)<(row.hazard.type==='cut'?123:86)){
        await k.up('Space');await k.down('Space');jumped=true;
      }
      await step(1);
      if(row.broken){await k.up(key);await step(9);break}
    }
    await k.up(key);
    if(f.failed||f.floor!==i+1){await shot('failed');console.log(i,p,row,f.jaw,f.reason);throw Error('failed on floor '+i)}
    if(f.floor%5===0){console.log('checkpoint',f.floor,s.clock);assert.equal(f.checkpoint,f.floor);await shot(f.floor)}
  }
  await k.up('Space');
  await shot('end');await step(44);await shot('arena');
  assert(!f.active);assert.equal(p.on,'left-step');assert.equal(s.scene.coreHp,15);
  console.log('All channels reached, checkpoint restart, pursuit and space-only attacks and arena OK',s.clock);
  async function walk(key,n){
    await k.down(key);await step(n);await k.up(key);await step(6);
  }
  await walk('d',128);
  for(let i=0;i<2;i++){await aim(838,472,'left');await step(26)}
  assert.equal(s.scene.rumorAlive,false);
  await walk('d',57);
  for(let i=0;i<9&&p.on!=='rank-1';i++){
    if(p.x<976)await walk('d',20);
    await k.press('Space');await step(45);
  }
  assert.equal(p.on,'rank-1');
  for(let i=0;i<22&&!s.scene.doubleJump;i++){
    if(p.x<973)await walk('d',20);
    await aim(1086,161,'left');await step(24);
  }
  assert(s.scene.doubleJump);assert.equal(s.phase,'rest');await shot('unlocked');
  await k.down('a');await k.press('Space');await step(40);
  await k.press('Space');await step(Math.max(0,Math.round((p.x-655)/5.67)));
  await k.up('a');await step(42);assert.equal(p.on,'pinned-exit');
  await aim(532,129,'left');await step(2);assert.equal(s.station,2);
  console.log('Plugin and handoff OK');
}
module.exports=runDescent;
if(require.main===module)(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:base.startsWith('file:')});
  const errors=[];
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  await page.goto(base+'#level1');
  await runDescent(page);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
