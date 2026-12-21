const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const file=n=>pathToFileURL(path.resolve(__dirname,'../../'+n+'.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const errors=[];
 for(const name of ['正义的群殴','序章·瀑布迷宫','prologue']){
  const p=await b.newPage({viewport:{width:1280,height:720}});
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(file(name)+(name==='prologue'?'#waterfall':''));
  const step=async n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  const s=await step(38);
  await p.mouse.click(145,270,{button:'right'});
  const w=(await step(8)).wave;
  assert.equal(w.flying,1);assert(w.projectiles[0].vy<0);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
  const ended=await step(84);assert.equal(ended.wave.flying,0);
  if(name==='正义的群殴'){
   await p.evaluate(()=>swarmStart());await step(35);
   await p.mouse.click(1160,645,{button:'right'});
   const first=await step(36);
   assert.equal(first.pack[1].hp,2);
   assert.equal(first.wave.flying,0);assert.equal(first.wave.fading,1);
   await p.mouse.move(990,210);await p.mouse.down({button:'right'});
   await step(25);await p.mouse.up({button:'right'});
   assert.equal((await step(0)).wave.held,false);
   const done=await step(105);assert.equal(done.wave.flying+done.wave.fading,0)
  }
  console.log(name,s.stage,'mouse OK');await p.close();
 }
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 p.on('pageerror',e=>errors.push(e.message));await p.goto(file('正义的群殴'));
 await p.evaluate(()=>advanceTime(0));
 const api=await p.context().newCDPSession(p);
 const touch=(name,force)=>api.send('Input.dispatchTouchEvent',{type:'touch'+name,touchPoints:name==='End'?[]:[{x:300,y:360,force}]});
 await touch('Start',.4);await p.evaluate(()=>advanceTime(300));await touch('End');
 assert.equal(await p.evaluate(()=>shots.state().flying),1);
 await p.evaluate(()=>advanceTime(1300));await touch('Start',.8);await touch('End');
 assert.equal(await p.evaluate(()=>shots.state().flying),1);
 await p.evaluate(()=>advanceTime(1300));await p.touchscreen.tap(280,355);
 assert.ok(await p.evaluate(()=>player.swing>0));assert.equal(await p.evaluate(()=>shots.state().flying),0);
 await p.evaluate(()=>advanceTime(600));
 const stick={id:1,x:54,y:await p.evaluate(()=>innerHeight-phoneGlass.bottom()-88),force:.4},blade={id:2,x:290,y:350,force:.4};
 const send=(type,...touchPoints)=>api.send('Input.dispatchTouchEvent',{type,touchPoints});
 await send('touchStart',stick);await p.evaluate(()=>advanceTime(140));
 await send('touchStart',stick,blade);await p.evaluate(()=>advanceTime(32));
 await send('touchEnd');await p.evaluate(()=>advanceTime(52));
 const launch=await p.evaluate(()=>JSON.parse(render_game_to_text()));
 assert.equal(launch.clip.pose,'vault');assert(launch.player.vy<0);
 assert.deepEqual(errors,[]);console.log('Touch pressure, hold, tap and airborne rising strike OK')
 }finally{await b.close()}
})()
