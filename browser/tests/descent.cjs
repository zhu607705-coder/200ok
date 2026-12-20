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
  await k.down('s');await k.press('Space');await k.up('s');await step(40);
  assert.equal(f.floor,0);
  const seen=new Set();
  let retried=false,deflected=false;
  for(let i=0;i<140&&f.floor<100;i++){
    const n=f.floor,kind=row.kind;
    seen.add(n);
    if([3,10,14,27,50,51,62,78,92,99].includes(n))await shot(n);
    if(n%10===0)console.log('Floor',n,s.clock,'retries',f.retries);
    if(n===11&&!retried){
      await step(30);assert(f.failed>0);await shot('retry');
      await step(26);assert.equal(f.floor,10);assert.equal(f.retries,1);
      retried=true;continue;
    }
    const dir=row.gap>p.x?1:-1,key=dir>0?'d':'a';
    if(kind==='B'){
      await aim(row.hazard.x,row.y-16);await step(2);
      assert(s.effects.flying>0||!row.hazard);await shot('wave');await step(25);
      assert.equal(row.hazard,null);
    }
    if(kind==='F'||kind==='S'){
      if(kind==='S'){assert(row.hazard.bait);await shot('bait')}
      for(let cut=0;cut<(n>=80?2:1);cut++){
        assert.equal(row.hazard.returning,cut===1);
        await step(Math.ceil((-row.hazard.t)*60));
        for(let ticks=0;ticks<90&&row.hazard&&Math.abs(row.hazard.x-p.x)>83;ticks++)await step(1);
        assert(row.hazard?.live&&!f.failed);
        await aim(row.hazard.x,row.y-14,'left');await step(3);
        deflected=true;await shot(cut?'return':'counter');
        await step(20);
      }
      assert.equal(row.hazard,null);
    }
    if(kind==='^'){
      const dx=Math.abs(row.hazard.x-p.x);
      await k.down(key);await step(Math.max(2,Math.round((dx-81)/5.667)+2));
      await k.press('Space');await step(31);if(n===3)await shot('jump');
    }else await k.down(key);
    for(let j=0;j<48&&!f.failed&&p.on;j++)await step(3);
    await k.up(key);
    for(let j=0;j<20&&!f.failed&&f.floor===n;j++)await step(3);
    if(f.failed||f.floor!==n+1){
      console.log({n,kind,p,row,now:f.floor,failed:f.failed});await shot('failed');
      throw Error('missed landing after '+n)
    }
    assert.equal(f.checkpoint,10*Math.floor(f.floor/10));
  }
  assert(retried&&deflected);assert.equal(seen.size,100);assert.equal(f.floor,100);
  await shot('100');await step(44);await shot('arena');
  assert(!f.active);assert.equal(p.on,'left-step');assert.equal(s.scene.coreHp,15);
  console.log('100 floors reached, checkpoint restart, dash, wave, parry and arena OK',s.clock);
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
