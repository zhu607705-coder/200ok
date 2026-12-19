const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 const url=pathToFileURL(__dirname+'/../index.html').href;
 try{
 const page=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push('ERROR '+e.message));
 await page.goto(url);
 await page.getByText('演示 ▷').click();
 await page.waitForTimeout(300);
 await page.evaluate(()=>{manual=true;toggleDemo();reset();toggleDemo();});
 await page.evaluate(()=>{for(let i=0;i<161;i++)tick();draw()});
 assert.equal(await page.evaluate(()=>demo),true);
 await page.keyboard.down('KeyA');await page.evaluate(()=>advanceTime(STEP));await page.keyboard.up('KeyA');
 assert.equal(await page.evaluate(()=>demo),false);
 const result=await page.evaluate(()=>{
  const test=[];
  function check(c,msg){if(!c)throw new Error(msg);test.push(msg)}
  function frames(n){for(let i=0;i<n;i++)tick();draw()}
  function fire(){attack(1,'wave');frames(1)}
  reset('duel');players[1].x=336;fire();
  check(players[1].hp===4&&!waves.length&&traces.length===1,'point blank hit');
  frames(9);check(players[1].hp===4&&traces[0].kind==='hit','afterimage no damage');
  frames(37);check(!traces.length,'point blank clean');
  reset('duel');players[1].x=336;players[1].hp=1;fire();frames(61);
  check(winner===1&&!waves.length&&!traces.length&&!particles.length,'final blow clean');
  reset('duel');players[1].x=375;attack(2,'wave');attack(1,'sword');frames(1);
  check(waves[0].owner===1&&traces.length===2&&traces[0].kind==='parry','reflection');
  frames(56);check(players[1].hp===4&&traces.length===0,'reflection clean');
  reset();players[0].face=-1;players[0].x=115;fire();frames(7);
  check(traces.length===1&&traces[0].kind==='wall','wall impact');
  frames(50);check(!traces.length,'wall clean');
  reset();fire();frames(11);toggle();const t=clock;frames(65);check(clock===t,'pause with wave');toggle();
  reset();check(!traces.length,'no stale trail after reset');
  toggleDemo();
  for(let i=0;i<616;i++)tick();draw();
  check(players[0].hp===5&&players[1].hp===1&&players[0].ground===1,'demo completes');
  return test
 });
 console.log(result);
 await page.goto(url.replace('index.html','HUSH.html'));await page.getByText('训练场 ↗').click();await page.waitForURL(url);
 await page.waitForTimeout(100);
 assert.deepEqual(errors,[]);
 console.log('roundtrip clean');
 const mobile=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 mobile.on('pageerror',e=>errors.push(e.message));await mobile.goto(url);const touch=await mobile.context().newCDPSession(mobile);
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:600,y:201,force:.92}]});
 await mobile.waitForTimeout(150);
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const ms=await mobile.evaluate(()=>JSON.parse(render_game_to_text()));
 console.log('mobile',ms.players[0].last);assert.equal(ms.players[0].last,'发波');assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()
