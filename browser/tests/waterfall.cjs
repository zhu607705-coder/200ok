// CLI replay through normal controls. Only the clock is driven by the harness.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:8174/';
async function run(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'#waterfall');
 await climb(page,width,height);
 await page.keyboard.press('e');await page.waitForSelector('.repeat-banner',{timeout:3000});
 assert.deepEqual(errors,[]);await page.close();
}
async function climb(page,width,height,story=false){
 const k=page.keyboard;
 let st,p,f;
 const step=async n=>{
  st=await page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
  p=st.player;f=st.feed;
 };
 const shot=async label=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+width+'-'+label+'.png'})};
 const speed=.8*Math.min(515,Math.max(255,width*.48))/60;
 async function move(x,jump=false){
  const delta=x-p.x,dir=delta>0?'d':'a';
  const frames=Math.round(Math.abs(delta)/speed);
  if(jump)await k.press('Space');
  if(frames){await k.down(dir);await step(frames);await k.up(dir)}
  await step(Math.max(5,(jump?47:0)-frames));
 }
 const attack=async x=>{
  await page.mouse.click(Math.min(width-2,Math.max(2,x)),height*.54);
  await step(21);
 };
 await step(32);
 assert.equal(st.stage,'feed');await shot('arrival');
 const total=f.platforms.length-1;assert.equal(total,18);
 for(let i=1;i<=total;i++){
  const c=f.platforms[i];
  const ambush=process.env.TEST_AMBUSH&&i===4;
  if(ambush){
   await step(112);
   assert.equal(f.event.key,'bug');
   assert.equal(f.bugs[0].phase,'pursue');
   assert.equal(p.on,'card3');
   await shot('ambush');
   await step(21);
  }else{
   await step(38);
   await move(c.x,true);
  }
  assert.equal(f.checkpoint,i-1);
  assert(f.timeLeft<=f.limit&&f.limit>0);
  if(i===total){
   assert.equal(f.event.key,'pin');
   await k.press('Space');await step(18);await k.down('s');await k.press('j');await k.up('s');
   await step(42);await shot('smash');
   assert.equal(f.cleared,total);assert(st.finished&&!f.lost);
   console.log('Cleared in',st.time,'seconds');
   await step(60);await shot('done');
   if(story){
    assert.equal(st.station,1);assert.equal(st.player.on,'left-step');
    assert.equal(st.scene.coreHp,15);
   }else assert.equal(f.cleared,total);
   return;
  }
  assert.equal(p.on,ambush?'card3':c.id,'missed '+i+' at '+p.x+' '+p.on);
  const key=f.event.key;
  if((i===7||i===13)&&process.env.TEST_RETRY){
   const limit=f.limit;await step(f.timeLeft+1);
   assert(f.timeout&&st.finished);await shot('timeout'+i);
   await k.press('e');await step(1);
   assert.equal(f.cleared,i-1);assert.equal(p.on,'card'+(i-1));assert.equal(f.timeLeft,limit-1);assert(!f.timeout);
   await move(c.x,true);assert.equal(f.event.key,i===7?'dive':'landing');
  }
  if(i<10||['landing','intercept','signal','catch'].includes(key))await shot(key);
  let guard=0;
  while(f.cleared<i&&!st.finished&&guard++<180){
   const e=f.event;
   if(!e)throw Error('missing event '+i);
   if(key==='catch'||key==='signal'){
    const dx=c.x+c.w*e.target-p.x;
    if(Math.abs(dx)>c.w*.07&&!e.red)await move(c.x+c.w*e.target);
    else await step(4)
   }else if(key==='landing'){
    await move(c.x+c.w*e.target,true)
   }else if(key==='intercept'){
    const distance=(e.bolt-p.x)*e.side;
    if(!e.blocked&&!e.missed&&distance>=14&&distance<Math.min(58,c.w*.24))await attack(p.x+e.side*75);
    else await step(3)
   }else if(key==='train'){
    const old=p.x;
    await k.down('d');await k.press('Space');await k.press('s');await attack(90);
    await step(e.goal-1-f.event.count);await k.up('d');
    assert.equal(f.event.count,e.goal-1);assert.equal(p.x,old);assert.equal(p.on,c.id);
    assert.equal(p.swing,0);await step(1);
   }else if(key==='repeat'){
    if(!e.count){await step(70);assert.equal(f.event.count,0)}
    await k.press('Space');await step(47);
    assert.equal(f.event?.count??3,e.count+1)
   }else if(key==='wind'){
    const dx=c.x+c.w*e.center-p.x;
    const dir=dx>0?'d':'a';
    if(Math.abs(dx)>c.w*.065){await k.down(dir);await step(4);await k.up(dir);await step(3)}
    else await step(4);
   }else if(key==='relay'){
    await move(c.x+(e.lane-1)*c.w*.32);await step(28);await attack(c.x);
   }else if(key==='bug'){
    const b=f.bugs.find(b=>b.index===i);
    assert(b.hits<=2,'more than two hits in one opening');
    if(b.phase==='return')assert(b.round>=Math.ceil(b.max/2));
    if(b.phase==='rage'&&b.age<5)await shot('rage');
    if(b.phase==='return'&&b.age<5)await shot('burst'+i);
    if(ambush&&b.phase==='tell'&&p.x<c.x+c.w/2+12){
     // Jump clear of the upper card, to stay and fight on the lower one.
     const lower=f.platforms[3];
     await move(lower.x+lower.w*.34)
    }else if(b.phase==='open'){
     if(Math.abs(b.x-p.x)>42)await move(b.x-Math.sign(b.x-p.x)*28);
     await attack(b.x)
    }else if(b.phase==='tell'&&b.frames-b.age<=5&&i!==16){
     await k.press('Space');await step(46);
    }else if(b.phase==='leap'&&b.frames-b.age<=5){
     await k.press('Space');await step(46)
    }else await step(4)
   }else if(key==='dive'){
    await k.press('Space');await step(18);await k.down('s');await k.press('j');await k.up('s');await step(29)
   }else if(key==='pulse'){
    if(Math.abs(e.zone-e.marker)<.054&&!e.glow)await attack(c.x);else await step(6)
   }else if(key==='express'||key==='duelist'){
    if(e.phase==='cross'&&p.on&&e.direction*(p.x-c.x-c.w*e.sweep)<c.w*.31){
     await k.press('Space');await step(46)
    }else await step(2)
   }else if(key==='hurdle'){
    if(Math.abs(e.sweep)<.31&&!e.checked&&p.on){await k.press('Space');await step(47)}
    else await step(6)
   }else throw Error(key);
  }
  console.log(width,i,key,f.cleared,Math.round(f.timeLeft/60),p.hp);
  assert.equal(f.cleared,i,JSON.stringify({event:f.event,x:p.x,on:p.on,card:c,stage:st.stage}));
  assert(!f.lost);
  if(ambush){
   assert.equal(f.bugs[0].floor,3);assert.equal(f.remain,2);
   assert.equal(f.cleared,4);
   await move(f.platforms[3].x);await move(c.x,true);assert.equal(p.on,c.id)
  }
 }
 throw Error('did not reach the pinned headline');
}
module.exports=climb;
if(require.main===module)(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const size of [[1280,720],[390,844],[844,390]])if(!process.argv[2]||+process.argv[2]===size[0])await run(b,...size);}
 finally{await b.close()}
})();
