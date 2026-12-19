const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await b.newPage({viewport:{width:1280,height:720}});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e)});
 await page.goto(require('node:url').pathToFileURL(__dirname+'/../index.html').href);
 const results=await page.evaluate(()=>{
  manual=true; sound=false;
  const log=[];
  const check=(v,name,detail='')=>log.push((v?'PASS ':'FAIL ')+name+' '+JSON.stringify(detail));
  const step=(n=1)=>{while(n--)tick()};
  const tap=code=>{down(code);up(code)};
  function moveTap(code){tap(code);step();tap(code)}
  const p=()=>players[0],q=()=>players[1];
  const set=(kind='solo')=>{reset(kind);seed=123};
  function height(short){
   set();down('Space');step();
   if(short)up('Space');
   let apex=p().y;
   while(p().ground===-1){step();apex=Math.min(p().y,apex)}
   return floor-apex;
  }
  const h1=height(true),h2=height(false);
  check(h1<h2*.36&&h2>164,'tap/hold',[h1,h2]);
  set();down('Space');step(12);up('Space');step();down('Space');step();check(!p().jumps&&p().vy<-11,'double jump',p().vy);
  set();down('KeyD');step(16);up('KeyD');step();check(p().brake>0&&particles.length>=30,'brake');
  set();p().x=20;down('KeyA');down('Space');step(6);up('Space');step();down('Space');step();check(p().x>20&&p().jumps===1,'wall jump');
  set();p().x=660;p().y=317;p().ground=2;down('KeyS');tap('Space');step();check(p().ground===-1&&!p().coyote&&p().y>317,'drop');
  set();p().y=587;p().vy=9;p().ground=-1;p().jumps=0;tap('Space');step(3);check(p().vy<0&&p().vy>-6,'buffered release',p().vy);
  set();p().x=756;p().y=560;p().ground=-1;down('KeyS');step(2);
  check(p().y<565,'dive delay F1/F2');attack(1,'sword');step();check(p().hp===5&&p().vy<0,'spike F3 slash',p().vy);
  set();p().y=380;p().ground=-1;down('KeyS');step(3);check(p().vy===16,'dive after F2',p().vy);
  for(const high of [true,false]){
   set();p().x=575;p().y=530;p().ground=-1;down('KeyS');attack(1,'sword');if(high)down('Space');step();
   check(p().vy===(high?-14.6:-10.4)&&ball.vy===17&&p().jumps===1&&!p().jumpBuffer,'ball '+(high?'high':'low'),[p().vy,ball.vy]);
  }
  set();moveTap('KeyD');step(5);attack(1,'sword');step();check(p().dash>0&&!p().slash,'dash F6 reject');attack(1,'sword');step();check(!p().dash&&p().slash,'dash F7 slash');
  set();p().y=599;p().vy=2;p().ground=-1;attack(1,'sword');step(3);tap('Space');step();check(p().ground===0&&p().slash&&p().slash.age===3,'landing during whiff');step(9);check(p().slash.age===12,'F13 recovery');step();check(!p().slash,'F14 free');
  set('duel');p().x=500;q().x=560;attack(1,'sword');attack(2,'sword');step();
  check(freeze===4&&p().stun===q().stun&&p().hp===5&&q().hp===5&&p().push===-q().push,'clash');
  set('duel');p().x=500;q().x=565;attack(1,'sword');step();attack(1,'wave');step(4);check(!waves.length&&q().hp===4&&p().hitWindow===5,'hit stop');step();check(waves.length===0&&p().energy===2&&q().hp===3,'post-contact wave',[waves,p().energy,q().hp,p().last]);
  set('duel');p().x=500;q().x=565;attack(1,'sword');attack(1,'wave');step(7);check(!waves.length,'preinput wave ignored');
  set('duel');p().x=500;q().x=615;attack(1,'sword');attack(2,'wave');step(3);
  check(q().hp===4&&p().last==='反射'&&p().hp===5,'reflect',[waves,p().hp,q().hp,p().last]);
  set('duel');p().x=500;p().ground=-1;p().y=510;q().x=603;attack(2,'wave');step(2);down('KeyS');attack(1,'sword');step();
  check(waves.length===0&&p().vy<0,'pogo wave',[waves,p().vy]);
  set();attack(1,'fork');step();p().x=forks[0].x;p().y=540;p().ground=-1;down('KeyS');attack(1,'sword');step();check(!forks[0].live&&p().vy<0,'fork once');
  step(20);up('KeyS');p().x=361;p().y=floor;p().ground=0;p().vy=0;attack(1,'wave');step(2);check(forks[0].used&&waves[0]?.vy<0,'fork redirect');
  set('duel');p().x=500;q().x=565;q().hp=1;attack(1,'sword');step();check(winner===1,'win');
  set('ai');step(40);check(p().hp===4&&q().x<948,'AI fires and chases',[p().hp,q().x]);
  set();down('KeyD');step(2);window.dispatchEvent(new Event('blur'));check(!keys.size&&!press.size,'blur');
  set();down('KeyD');down('KeyA');step(6);check(p().x===360,'opposite directions');
  const real=draw;draw=()=>{};
  const arr=[60,144,165].map(hz=>{
   set();down('KeyD');down('Space');attack(1,'wave');
   for(let i=0;i<2*hz;i++)advance(1000/hz);
   return [frame,p().x,p().y,p().energy,q().hp,particles.length]
  });draw=real;
  check(new Set(arr.map(JSON.stringify)).size===1,'refresh rates',arr);
  return log;
 });
 console.log(results.join('\n'));
 await page.click('[data-mode="solo"]');
 await page.keyboard.down('d');await page.mouse.click(1180,560,{button:'right'});await page.evaluate(()=>advanceTime(5*STEP));
 const state=JSON.parse(await page.evaluate(()=>render_game_to_text()));
 assert.equal(state.waves.length,1);assert.ok(state.players[0].vx>0);
 await page.click('#pause');await page.evaluate(()=>advanceTime(20*STEP));assert.equal(await page.evaluate(()=>frame),state.frame);
 await page.click('#pause');await page.click('#reset');assert.equal(await page.evaluate(()=>frame),0);
 await page.click('[data-mode="duel"]');
 await page.keyboard.down('a');await page.locator('[data-action=left]').hover();await page.mouse.down();await page.evaluate(()=>advanceTime(5*STEP));
 const both=await page.evaluate(()=>players.map(p=>p.x));assert.ok(both[0]<264&&both[1]<1016);
 await page.mouse.up();console.log('PASS controls, restart, pause, duel',both);
 assert.deepEqual(errors,[]);if(results.some(r=>r.startsWith('FAIL')))process.exitCode=1
 }finally{await b.close()}
})()
