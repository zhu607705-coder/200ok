const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function climbMain(p,width,height,verifyResume=true){
 const errors=[];p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
 await p.clock.install();
 await p.clock.pauseAt(new Date(Date.now()+500));
 const shot=async name=>{
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'toutiao-'+name+'-'+width+'.png')});
 };
 let s,f,a;
 async function step(n){
   s=await p.evaluate(frames=>{advanceTime(frames*1000/60);return JSON.parse(render_game_to_text())},n);
   f=s.feed;a=s.player;
 }
 const kb=p.keyboard,speed=.8*Math.min(515,Math.max(255,width*.48))/60;
 async function move(x,jump=false){
  const delta=x-a.x,key=delta>0?'d':'a';
  const frames=Math.round(Math.abs(delta)/speed);
  if(jump)await kb.press('Space');
  if(frames){await kb.down(key);await step(frames);await kb.up(key)}
  await step(Math.max(4,(jump?46:0)-frames));
 }
 async function slash(x){
  await p.mouse.click(Math.max(1,Math.min(width-1,x)),height*.69);await step(19);
 }
 async function slam(){
  await kb.press('Space');await step(19);await kb.down('s');await kb.press('j');await kb.up('s');await step(29);
 }
 await step(35);
 assert.equal(f.platforms.length,13);
 assert.deepEqual(f.bugs.map(b=>[b.index,b.kind,b.hp]),[[4,4,1],[8,12,1],[12,20,3]]);
 assert(f.platforms.slice(1).every(c=>c.w/c.h>=4.7));
 const layouts=f.platforms.slice(1).map(({w,h})=>[w,h].join(','));
 assert.equal(new Set(layouts).size,1);
 await shot('opening');
 for(let i=1;i<=12;i++){
  const card=f.platforms[i];
  await step(20);
  await move(card.x,true);
  assert.equal(a.on,card.id,'approach '+i);
  if(i===12)await slam();
  if(i===10&&f.cleared===10){
   console.log(width,'card',i,'repeat cleared on arrival');
   continue;
  }
  assert(f.event,JSON.stringify({card:i,cleared:f.cleared,on:a.on,frame:s.frame}));
  const kind=f.event.key;
  if(i===9){
   assert.equal(kind,'hurdle');
   assert.equal(f.event.goal,5);
   // First let one pass without jumping.
   await step(30);
   await shot('cheese');
   while(f.event?.pass===0&&f.event.age<150)await step(2);
   assert.equal(f.event.pass,1);assert.equal(f.event.count,0);
  }
  const directions=[],speeds=new Set();
  if(i===5){
   assert.equal(kind,'catch');
   assert.equal(f.event.goal,5);
   await step(67);
   assert.equal(f.event.count,0,'missing a meme must leave it available');
   await shot('cat');
  }
  for(let guard=0;f.cleared<i&&!f.lost&&guard<240;guard++){
   const e=f.event;
   if(i===8&&guard===0)await shot('cities');
   if(i===12&&guard===2)await shot('ranking');
   if(kind==='raccoon'){
    await kb.press('e');await step(180);
   }else if(kind==='train')await step(160);
   else if(kind==='signal'||kind==='catch'){
    if(!e.red&&Math.abs(card.x+card.w*e.target-a.x)>card.w*.04)await move(card.x+card.w*e.target);
    else await step(4);
   }else if(kind==='dive')await slam();
   else if(kind==='relay'){await move(card.x);await slash(card.x+35)}
   else if(kind==='repeat'){await kb.press('Space');await step(46)}
   else if(kind==='pulse'){
    if(Math.abs(e.zone-e.marker)<.053&&!e.glow)await slash(card.x+35);
    else await step(4)
   }else if(kind==='hurdle'){
    if(directions.length<e.pass)directions.push(e.direction);
    if(e.pass===2){
     assert.equal(e.count,1);
     await step(4);continue
    }
    if(e.pass===3)assert.equal(e.count,1,'miss keeps earlier clears');
    if(Math.abs(e.sweep)<.31&&!e.checked&&a.on){
     const start=e.sweep;await kb.press('Space');await step(2);
     speeds.add(Math.round(100*Math.abs(f.event.sweep-start)));
     await step(43)
    }
    else await step(4)
   }else if(kind==='bug'){
    const b=f.bugs.find(b=>b.index===i);
    if(b.phase==='open'){
     if(Math.abs(b.x-a.x)>40)await move(b.x-Math.sign(b.x-a.x)*28);
     await slash(b.x)
    }else if(b.phase==='tell'&&b.frames-b.age<=6&&i!==12){await kb.press('Space');await step(42)}
    else if(b.phase==='leap'&&b.frames-b.age<=6){await kb.press('Space');await step(27)}
    else await step(3)
   }else throw Error(kind);
  }
  if(i===9){
   assert.deepEqual(directions,[-1,1,-1,1,-1,1]);
   assert(speeds.size>=2,'fast and slow crossings');
  }
  console.log(width,'card',i,kind,'cleared',f.cleared,'hp',a.hp);
  assert.equal(f.cleared,i,JSON.stringify({event:f.event,x:a.x,on:a.on,boss:f.bugs.find(b=>b.index===i)}));
  if([4,8,11].includes(i)){
   assert.equal(Number(await p.evaluate(()=>localStorage.getItem('200ok.toutiao.checkpoint.v1'))),i);
   if(verifyResume){
    await p.reload();await step(1);
    assert.equal(f.cleared,i);
    assert.equal(a.on,card.id);
   }
  }
 }
 await step(91);
 assert(f.depart);
 await shot('exit');
 await kb.press('Space');await step(22);
 await kb.press('Space');await step(78);
 assert.equal(s.station,2,JSON.stringify({on:a.on,depart:f?.depart,station:s.station}));
 assert.equal(await p.evaluate(()=>localStorage.getItem('200ok.toutiao.checkpoint.v1')),'0');
 const tabs=require('./tab-controls.cjs')(p);
 await tabs.select(1);
 await step(120);
 assert.equal(f?.cleared,12,'Revisiting a cleared feed must keep its cards');
 await tabs.select(2);
 await step(1);
 assert.equal(s.station,2);
 assert.deepEqual(errors,[]);
}
module.exports=climbMain;
if(require.main===module)(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
  for(const [width,height] of [[1280,720],[390,844],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000,offline:url.startsWith('file:')});
   await page.goto(url+'#level1');
   await climbMain(page,width,height);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
