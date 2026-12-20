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
 let f,actor;
 const step=async n=>{
  const st=await p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  f=st.feed;actor=st.player;
 };
 const snap=async s=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+s+'.png'})};
 const go=async()=>{
  const goal=f.platforms[10],dx=goal.x+goal.w*f.event.target-actor.x;
  const key=dx>0?'d':'a';
  await p.keyboard.down(key);
  await step(Math.round(Math.abs(dx)*60/(.8*Math.min(515,Math.max(255,width*.48)))));
  await p.keyboard.up(key);
 };
 await step(1);await snap('green');await step(96);assert(f.event.amber);await snap('amber');
 await step(95);assert.equal(f.event.count,0);
 await step(1);await go();await step(140-f.event.age%192);assert(f.event.red&&f.event.crossed);
 await snap('red');const before=f.timeLeft;
 await p.keyboard.down('a');await step(9);await p.keyboard.up('a');
 assert(f.event.foul);assert.equal(before-f.timeLeft,69);await snap('penalty');
 await step(43);assert.equal(f.event.count,0);
 for(let i=0;i<2;i++){
  await step(1);await go();await step(192-f.event.age%192);
  if(!i)assert.equal(f.event.count,1);
 }
 assert.equal(f.cleared,10);assert(!f.event);await step(54);await snap('done');
 assert.deepEqual(errors,[]);console.log(width,'idle, amber, red penalty, two crossings OK');await p.close()
}
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
 for(const size of [[523,640],[1280,720],[390,844],[844,390]])await run(b,...size)
}finally{await b.close()}})()
