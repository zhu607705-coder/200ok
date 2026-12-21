// Real inputs from the search card into the news window, including the blocked reply.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 for(const [width,height] of [[853,761],[1280,720],[390,844],[844,390]]){
  const touch=height===390||width===390;
  const p=await b.newPage({viewport:{width,height},offline:true,hasTouch:touch});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3300);
  const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  const shot=async tag=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+tag+'.png')})};
  const barrier=()=>p.evaluate(()=>windowLock.info());
  const click=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const k=p.keyboard;
  await p.goto(base+'#results');await step(65);
  await p.locator('.sr-tries button').last().click();
  let s=await step(8);assert.equal(s.attempts,1);assert(!s.source);await shot('search');
  await step(45);await p.locator('.sr-tries button').first().click();s=await step(7);assert.equal(s.attempts,2);
  s=await step(221);assert(s.source);await p.click('.sr-cite');await step(79);s=await step(56);
  assert(s.feed.main);
  const card=s.feed.platforms[1],n=Math.round(Math.abs(card.x-s.player.x)*60/(.8*Math.min(515,Math.max(255,width*.48))));
  await k.press('Space');await k.down('a');await step(n);await k.up('a');await step(Math.max(4,46-n));
  s=await step(168);assert.equal(s.feed.cleared,1);await step(26);
  const {target,reason}=await barrier();assert.equal(reason,'message');assert(target);
  assert(!await p.locator('#lin-relay').isVisible());await shot('panel');
  await click(target.x+target.w/2,target.y+target.h-24);s=await step(14);
  assert((await barrier()).blocked);assert.equal(s.player.on,'card1');assert.equal(s.player.hp,5);
  await shot('blocked');await k.press('Space');await step(2);assert(!(await barrier()).target);
  await p.goto(base+'#level1');await step(56);await click(width-17,14);await step(22);
  assert.equal((await barrier()).reason,'close');
  const dir=(await barrier()).target.x<width/2?'a':'d';
  await k.down(dir);s=await step(130);await k.up(dir);
  const block=await barrier();
  assert(block.bumped&&!block.blocked);assert(s.player.x>12&&s.player.x<width-12);
  assert.equal(s.player.hp,5);await step(100);assert(!(await barrier()).target);
  await k.down('a');await step(400);await k.up('a');assert.equal((await barrier()).side,-1);
  await step(7);await shot('wall');assert.deepEqual(errors,[]);await p.close();console.log(width,'search, reply, jump, close, wall OK');
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
