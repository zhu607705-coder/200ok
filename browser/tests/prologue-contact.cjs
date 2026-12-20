// Exercise the offline entry. Place objects with waves, then isolate each
// contact in the same simulation before walking the route with normal input.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const url=pathToFileURL(path.resolve(__dirname,'../../200 OK·主线.html')).href;

async function run(browser,width,height){
  const page=await browser.newPage({viewport:{width,height},offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'#google');
  const step=n=>page.evaluate(frames=>{
    advanceTime(frames*1000/60);
    return JSON.parse(render_game_to_text());
  },n);
  let s=await step(0);
  const ids=[1,2,26,16];
  for(const id of ids){
    const target=s.shortcuts.find(t=>t.id===id);
    await page.mouse.click(target.x,target.y);
    s=await step(138);
    assert.equal(s.shortcuts.find(t=>t.id===id).phase,'docked');
  }
  if(width===1191){
    await page.setViewportSize({width:844,height:390});
    await page.waitForFunction(()=>JSON.parse(render_game_to_text()).viewport[0]===844);
    assert(await page.evaluate(()=>[...anchorsById].every(([id,body])=>{
      const b=dockedSurface(id);
      return Math.abs(body.bounds.min.y-b.y)<.001&&Math.abs(body.bounds.max.y-b.bottom)<.001;
    })));
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>JSON.parse(render_game_to_text()).viewport[0]===1191);
    await page.keyboard.press('z');s=await step(155);
    assert.equal(s.shortcuts.find(t=>t.id===16).phase,'attached');
    assert(!await page.evaluate(()=>anchorsById.has(16)));
    const avatar=s.shortcuts.find(t=>t.id===16);
    await page.mouse.click(avatar.x,avatar.y);s=await step(138);
  }
  const solids=s.surfaces.filter(b=>b.bottom!==undefined);
  assert.equal(solids.length,4);
  const checks=await page.evaluate(()=>{
    const saved=snapshot(),hits=[];
    for(const id of [1,2,26,16]){
      const b=dockedSurface(id);
      const half=b.w/2+bodyHalf();
      const side=dir=>{
        Object.assign(player,{x:b.x-dir*(half+.4),y:b.y+8,vx:dir*280,vy:0,on:null});
        movePlayer(surfaces());
        return Math.abs(player.x-(b.x-dir*half))<.01&&player.vx===0;
      };
      const sides=side(1)&&side(-1);
      Object.assign(player,{x:b.x,y:b.y-5,vy:760,vx:0,on:null});
      movePlayer(surfaces());
      const landed=player.on===id&&player.y===b.y;
      const y=b.bottom+70*actorScale();
      Object.assign(player,{x:b.x,y:y+2,vy:-620,on:null});
      movePlayer(surfaces());
      hits.push({id,sides,landed,head:Math.abs(player.y-y)<.01&&player.vy===0});
    }
    restore(saved);
    return hits;
  });
  for(const check of checks)assert(check.sides&&check.landed&&check.head,JSON.stringify(check));
  const k=page.keyboard;
  for(const id of [...ids,'search']){
    if(s.searchReached)break;
    const b=s.surfaces.find(b=>b.id===id);
    const dir=s.player.x>b.x?-1:1,key=dir>0?'d':'a';
    if(id===1){
      await k.down(key);
      for(let n=0;n<150&&(b.x-s.player.x)*dir>b.w/2+s.playerHalfWidth+14;n++)s=await step(1);
      await k.up(key);s=await step(9);
    }
    await k.press('Space');
    if(id!=='search')await k.down(key);
    for(let n=0;n<60;n++){
      if((b.x-s.player.x)*dir<17)await k.up(key);
      s=await step(1);
      if(s.player.on!==null)break;
    }
    await k.up(key);s=await step(7);
    if(id===1&&process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'contact-'+width+'.png')});
  }
  assert(s.searchReached,'search unreachable at '+width+'x'+height);
  await k.press('e');
  s=await step(160);
  assert.equal(s.page,'search-results');
  assert.equal(s.source,false);
  s=await step(245);
  assert.equal(s.source,true);
  await page.locator('.sr-cite').click();
  await step(78);
  s=await step(48);
  assert.equal(s.feed?.platforms.length,13);
  assert.deepEqual(errors,[]);await page.close();
  console.log(width,height,'solid sides, underside, landing and search OK');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{for(const size of [[1191,828],[1280,720],[390,844],[844,390],[360,716],[1366,920]])await run(browser,...size)}
  finally{await browser.close()}
})();
