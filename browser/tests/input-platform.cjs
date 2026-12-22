const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.GAME_URL||require('url').pathToFileURL(require('path').resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},offline:true});
 await p.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{value:5}));
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
 const press=(type,key)=>p.evaluate(([type,key])=>document.body.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true,cancelable:true})),[type,key]);
 await p.goto(url+'#level2');const s=await step(10);
 const pad=await p.locator('#run-hud .thumb-base').isVisible();
 await press('keydown','d');const moved=(await step(12)).player.x>s.player.x+10;await press('keyup','d');
 await press('keydown',' ');const jumped=(await step(4)).player.vy<0;await press('keyup',' ');
 await p.goto(url+'?tower#level4');await step(2);await p.keyboard.down('w');await p.keyboard.down('d');await p.keyboard.press('k');
 const {waveAngle}= (await step(1)).player;
 console.log({pad,moved,jumped,waveAngle,errors});
 assert(pad&&moved&&jumped);assert.equal(waveAngle,-.79);assert.deepEqual(errors,[]);
 // The exported state rounds radians to two decimals.
 for(const [width,height] of [[844,390],[390,844]]){
  const q=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,offline:true});
  await q.goto(url+'#level4');
  const tick=n=>q.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  const {viewport}=await tick(2);
  const r=await q.locator('[data-move="wave"]').boundingBox();
  const cdp=await q.context().newCDPSession(q);
  const send=(type,dx=0,dy=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x:r.x+r.width/2+dx,y:r.y+r.height/2+dy}]});
  await send('touchStart');
  await send('touchMove',viewport.rot?30:0,viewport.rot?0:-30);
  await send('touchEnd');
  const a=(await tick(1)).player.waveAngle;
  console.log(width,height,'first upward swipe',a);assert.equal(a,-1.57);
  await q.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
