const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const errors=[];
  const p=await b.newPage({viewport:{width:1280,height:720}});
  const url=pathToFileURL(__dirname+'/../index.html').href;
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  await p.evaluate(()=>{manual=true;reset()});
  const state=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
  const step=n=>p.evaluate(n=>advanceTime(STEP*n),n);
  const start=()=>p.evaluate(()=>reset());
  const me=async()=>(await state()).players[0];
  const tap=code=>p.keyboard.press(code);
  for(const k of ['i','q','p','t','r','m','f','k','j','l','c','ArrowLeft','ArrowUp','ArrowRight','ArrowDown','z','b','Escape','Backquote']){
   await tap(k);await step(1)
  }
  assert.equal((await me()).last,'就绪');
  assert.equal((await me()).x,360);
  assert.equal(await p.evaluate(()=>paused||demo||closeUp||debug||!!forks.length||!!waves.length),false);
  await p.keyboard.down('w');await p.mouse.click(990,560);await step(1);
  assert.equal((await me()).attack.d,-1);await p.keyboard.up('w');
  await start();await p.keyboard.down('Space');await step(12);
  await p.keyboard.down('s');await p.mouse.click(990,560);await step(1);
  assert.equal((await me()).attack.d,1);await p.keyboard.up('s');await p.keyboard.up('Space');
  await start();await p.click('#fork');await step(1);assert.equal((await state()).forks.length,1);
  await start();await tap('a');await step(5);await tap('a');await step(1);
  assert.equal((await me()).dash,10);assert.equal((await me()).face,-1);
  await step(25);
  await tap('d');await step(1);await tap('d');await step(2);
  assert.equal((await me()).dash,9);assert.equal((await me()).face,1);
  await step(25);
  await tap('a');await tap('a');await step(27);
  assert.equal((await me()).stamina,0);
  await tap('d');await tap('d');await step(1);
  assert.equal((await me()).dash,0);assert.equal((await me()).last,'体力不足');
  await step(230);assert.equal((await me()).stamina,3);
  await start();await tap('a');await step(16);await tap('a');await step(1);assert.equal((await me()).dash,0);
  console.log('PASS only direction double-tap, both sides, expiry, fatigue, recovery');
  for(const [x,y] of [[370,552],[952,212],[90,559],[360,104]]){
   await start();await p.mouse.click(x,y,{button:'left'});await step(1);
   assert.ok((await me()).attack);assert.equal((await state()).waves.length,0);
   await start();await p.mouse.click(x,y,{button:'right'});await step(1);
   const w=(await state()).waves[0];assert.ok(w);
   assert.ok(Math.abs(w.vx*(y-560)-w.vy*(x-360))<.0001);
   assert.ok(w.vx*(x-360)+w.vy*(y-560)>0);
   assert.ok(Math.abs(Math.hypot(w.vx,w.vy)-15)<1e-7);
   await step(90);assert.equal((await state()).waves.length,0);
  }
  console.log('PASS near, far, backward, overhead, left and right mouse');
  await start();await p.mouse.move(701,281);await p.mouse.down({button:'right'});
  await step(2);const w0=(await state()).waves[0];await p.mouse.move(94,412);
  await step(3);assert.equal((await state()).waves[0].vx,w0.vx);
  await step(58);await p.mouse.up({button:'right'});
  assert.ok((await state()).recent.filter(e=>e.msg==='发波').length>=2);
  await start();await p.mouse.down({button:'left'});await step(34);await p.mouse.up({button:'left'});
  assert.equal((await state()).waves.length,0);assert.ok((await state()).recent.length>=2);
  console.log('PASS held attacks and per-shot aim snapshots');
  await start();await tap('v');
  await p.mouse.move(820,530);await p.mouse.down();await step(46);
  assert.equal(await p.evaluate(()=>players[0].iai.phase),'ready');
  assert.equal((await me()).attack,null);
  await p.mouse.up();await step(1);assert((await me()).attack);
  assert(await p.evaluate(()=>slashBox(players[0]).w>50));
  await tap('v');assert.equal(await p.evaluate(()=>iaido.single),false);
  await start();await p.click('#zoom');await step(2);
  const z=(await state()).camera;assert.equal(z.zoom,3.5);
  await p.mouse.click(900,174,{button:'right'});await step(1);
  const aimed=(await state()).waves[0];
  assert.ok(Math.abs(aimed.vx*(z.y+174/z.zoom-560)-aimed.vy*(z.x+900/z.zoom-360))<.001);
  console.log('PASS camera-space aiming');
  const count=await p.evaluate(()=>{
   reset();toggleDemo();
   let min=Infinity,max=0,h=0;
   for(let j=0;j<616;j++){
    tick();const p=players[0],c=p.cloth;
    if(p.dash)h=Math.max(h,Math.abs(p.x-c[8].x));
    for(let i=1;i<=8;i++){
     const d=Math.hypot(c[i].x-c[i-1].x,c[i].y-c[i-1].y);
     if(!Number.isFinite(d))throw Error('non-finite cloth');
     min=Math.min(d,min);max=Math.max(d,max);
    }
   }
   return [min,max,h];
  });
  assert.ok(count[1]<13&&count[2]>38);console.log('PASS cape under 616 frames',count);
  const mobile=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  mobile.on('pageerror',e=>errors.push(e.message));
  await mobile.goto(url);await mobile.evaluate(()=>{manual=true;reset()});
  const api=await mobile.context().newCDPSession(mobile);
  const touch=(type,force=.3)=>api.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:type==='End'?[]:[{x:600,y:124,force}]});
  const f=n=>mobile.evaluate(n=>advanceTime(STEP*n),n);
  const ms=()=>mobile.evaluate(()=>JSON.parse(render_game_to_text()));
  await touch('Start');await f(3);await touch('End');await f(1);assert.ok((await ms()).players[0].attack);
  await mobile.evaluate(()=>reset());await touch('Start',.86);await f(1);
  assert.equal((await ms()).waves.length,1);await touch('End');
  await mobile.evaluate(()=>reset());await touch('Start',.5);await f(15);assert.equal((await ms()).waves.length,0);
  await f(2);assert.equal((await ms()).waves.length,1);await f(84);await touch('End');
  assert.ok((await ms()).recent.filter(e=>e.msg==='发波').length>=2);
  console.log('PASS touch tap, pressure, long hold, repeated fire');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()
