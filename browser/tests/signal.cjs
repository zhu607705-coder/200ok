const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../序章·瀑布迷宫.html')).href;
async function run(b,width,height){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<800});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
 await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
 await p.goto(url+'#signal');
 let f,actor,clip;
 const step=async n=>{
  const st=await p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  f=st.feed;actor=st.player;clip=st.clip;
 };
 const snap=async s=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+s+'.png'})};
 const go=async()=>{
  const goal=f.platforms[f.cleared+1],dx=goal.x+goal.w*f.event.target-actor.x;
  const key=dx>0?'d':'a';
  await p.keyboard.down(key);
  await step(Math.round(Math.abs(dx)*60/(.8*Math.min(515,Math.max(255,width*.48)))));
  await p.keyboard.up(key);
 };
 await step(1);assert.equal(f.limit,18*60);await snap('green');
 await step(210);assert(!f.event.amber&&!f.event.red&&f.event.remaining===1);
 const approach=async()=>{
  await go();assert(f.event.amber);
  await step(f.event.left);
  assert(f.event.red&&f.event.crossed&&!f.event.foul);
 };
 await go();assert(f.event.amber);await snap('amber');
 // Adjust position during yellow, then brake before the first red frame.
 await p.keyboard.down('a');await step(2);await p.keyboard.up('a');await step(6);
 assert(!f.event.foul&&f.event.amber);
 await step(f.event.left);assert(f.event.red&&f.event.crossed);
 await snap('red');const before=f.timeLeft,x=actor.x,y=actor.y;
 await p.keyboard.down('a');await step(9);await p.keyboard.up('a');
 assert(f.event.foul);assert.equal(before-f.timeLeft,69);await snap('penalty');
 await p.keyboard.press('Space');await p.keyboard.press('j');await step(8);
 assert.equal(actor.x,x);assert.equal(actor.y,y);assert.equal(actor.swing,0);
 assert.equal(before-f.timeLeft,77);
 await step(f.event.left);assert.equal(f.event.count,0);
 await approach();
 await p.keyboard.press('Space');await step(1);assert(f.event.foul&&actor.on);
 await step(f.event.left);
 for(let i=0;i<2;i++){
  await approach();const x=actor.x,y=actor.y,still=clip,scroll=f.scroll;
  await step(59);assert.deepEqual(clip,still);assert.equal(f.scroll,scroll);assert.equal(f.event.count,i);assert.equal(actor.x,x);assert.equal(actor.y,y);
  await step(1);
  if(!i)assert.equal(f.event.count,1);
 }
 assert.equal(f.cleared,9);assert(!f.event);assert.equal(f.limit,23*60);assert.equal(f.timeLeft,f.limit);
 await step(54);await snap('done');
 assert.deepEqual(errors,[]);console.log(width,'idle, amber, red penalty, two crossings OK');await p.close()
}
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
 for(const size of [[523,640],[1280,720],[390,844],[844,390]])await run(b,...size)
}finally{await b.close()}})()
