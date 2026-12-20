const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:8174/';
async function check(browser,hash,width,height){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 // Start the simulation at frame zero even when the browser is busy loading.
 await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
 await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
 await page.goto(base+'#'+hash);
 let p,f,b;
 const k=page.keyboard;
 const step=async frames=>{
  const state=await page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},frames);
  p=state.player;f=state.feed;b=f.bugs.find(b=>b.phase);
 };
 const shot=async label=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+hash+'-'+label+'.png'})};
 await step(0);
 const start=b.index,originalHp=b.hp;
 const speed=.8*Math.min(515,Math.max(255,width*.48))/60;
 const move=async(x,frames=5)=>{
  const dx=x-p.x,dir=dx>0?'d':'a',n=Math.round(Math.abs(dx)/speed);
  await k.down(dir);await step(n);await k.up(dir);await step(frames);
 };
 const next=f.platforms[start-1],home=f.platforms[start];
 const overlap=(home.x+next.x)/2;
 await move(overlap);
 assert.equal(p.on,home.id);
 await k.press('s');await step(24);
 assert.equal(p.on,next.id);
 for(let i=0;i<30&&b.phase!=='pursue';i++)await step(3);
 assert.equal(b.phase,'pursue');
 await step(9);await shot('down');
 assert(b.x!==home.x+b.lane*home.w);
 await step(b.frames-b.age);
 assert.equal(b.floor,start-1);
 assert.equal(b.y,next.y);
 const lower=f.platforms[start-2];
 await move((next.x+lower.x)/2);
 await k.press('s');await step(65);
 assert.equal(p.on,lower.id);
 assert.equal(b.floor,lower.index);
 assert.equal(b.hp,originalHp);
 assert.equal(f.cleared,start-1);
 // Force a full attack without dodging to check damage on a different floor.
 await step(b.frames-b.age);
 while(['rush','leap','shock'].includes(b.phase))await step(b.frames-b.age);
 assert.equal(p.hp,4);
 assert.equal(b.phase,'recover');
 await shot('recover');
 await k.press('Space');await step(47);
 assert.equal(p.on,next.id);
 await step(44);
 assert.equal(b.floor,start-1);
 assert.equal(b.hops,3);
 assert.equal(b.index,start);
 assert.deepEqual(errors,[]);
 console.log(hash,width,'pursuit',start,'->',start-1,'->',start-2,'->',b.floor,'hp',p.hp);
 await page.close()
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const args of [['claw',1280,720],['mirror',390,844],['king',844,390]])await check(b,...args)}
 finally{await b.close()}
})();
