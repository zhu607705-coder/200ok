// Browser-level replay. All movement is sent as keyboard or CDP touch events.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
const read=(page,n=0)=>page.evaluate(t=>{advanceTime(t*1000/60);return JSON.parse(render_game_to_text())},n);
function at(page,v,x,y){
  const a=v.x+x*v.sx,b=v.y+y*v.sy;
  return v.rot?[page.viewportSize().width-b,a]:[a,b];
}
async function tap(page,touch,x,y){
  const v=(await read(page)).viewport;
  const pos=at(page,v,x,y);
  if(touch)await page.touchscreen.tap(...pos);else await page.mouse.click(...pos);
}

async function ads(page,touch,hero){
  if(touch)await tap(page,touch,985,373);else await page.keyboard.press('e');
  let s=await read(page,18);
  const ride=()=>s.scene.garage.van;
  const step=hero?.step||((n)=>read(page,n));
  const zoom=async()=>{
    if(touch||!hero)await tap(page,touch,934,41);
    else await page.keyboard.press('q');
    s=await step(18);
  };
  assert.equal(s.scene.phase,'ads');
  assert.equal(s.scene.garage.ads.length,1);
  assert(ride().large&&ride().riding);
  await hero?.shot('ads');
  const sign=ride().gate;
  if(hero){
    s=await step(33,['right']);
    assert(ride().blocked>0&&ride().x<sign.x,'full-size car cannot clear the advert');
    await step(1);
  }
  const x=s.scene.garage.ads[0];
  await tap(page,touch,x.closeX,x.closeY);
  s=await read(page,24);
  assert.equal(s.scene.garage.ads[0].closed,false,'cannot dismiss the overhead ad from the ground');
  assert.equal(await page.locator('.course-escape').count(),0);
  await zoom();assert(!ride().large&&ride().riding);
  if(hero){
    s=await step(52,['right']);assert(ride().x>sign.x&&ride().x<sign.x+sign.w);
    assert(s.player.y>sign.y+sign.h+54);await hero.shot('under');
    s=await step(61,['right']);await step(13);
  }else{
    const v=s.viewport;
    await page.mouse.move(...at(page,v,ride().x,ride().base-26));
    await page.mouse.down();await page.mouse.move(...at(page,v,1060,567),{steps:4});
    s=await read(page,116);await page.mouse.up();await step(16);
  }
  await zoom();
  assert(ride().latched&&ride().crossed&&ride().large,'the roof must lift the latch');
  assert(Math.abs(s.player.y-ride().top)<1);
  await hero?.shot('lift-lock');
  const fixed=s.scene.garage.ads[0];
  assert.equal(fixed.closeX,x.closeX);assert.equal(fixed.closeY,x.closeY);
  await tap(page,touch,x.closeX,x.closeY);s=await read(page,24);
  assert(!s.scene.garage.ads[0].closed);
  const play=hero?.step|| (async (n,buttons=[])=>{
    const keys=buttons.map(b=>({left:'a',jump:'Space',blade:'j'})[b]);
    for(const k of keys)await page.keyboard.down(k);
    const q=await read(page,n);
    for(const k of keys)await page.keyboard.up(k);
    return q;
  });
  s=await play(44,['jump']);s=await play(9);
  assert.equal(s.player.on,'ad-tab');await hero?.shot('price-tab');
  await play(16,['left']);await play(24,['left','jump']);s=await play(20);
  assert.equal(s.player.on,'ad-top');await hero?.shot('ad-top');
  if(hero){
    s=await play(9,['blade']);await hero.input([]);
  }else{
    await tap(page,false,x.closeX,x.closeY);s=await read(page,9);
  }
  assert(s.scene.garage.ads[0].closed);
  await read(page,32);await hero?.shot('slam');
  s=await read(page,17);assert(s.scene.garage.launch);await hero?.shot('launch');
  s=await read(page,52);assert.equal(s.scene.phase,'drive');
  assert.equal(await page.locator('.course-escape').count(),0);
  assert.equal(await page.locator('.run-touch:visible').count(),0);
  assert.equal(await page.locator('.course-pedals:visible').count(),touch?1:0);
  assert.equal(s.scene.garage.trial.car.speed,0);
  return s;
}

// Follow the upcoming tangent and alternate sides of the five gates.
// Steering is sampled every six frames, with no access to the game object.
function pilot(t,c,wrap){
 const d=t.distance,vel=Math.abs(c.speed);
 const h=t.ahead;
 const field=d+Math.min(201,Math.max(95,vel*.58));
 let x=h.x,y=h.y;
 if(field>1200&&field<2489){
   y+=75*Math.cos(Math.PI*(field-1409)/221);
 }
 if(field>t.straight+210)y-=78;
 const dir=Math.atan2(y-c.y,x-c.x);
 const err=wrap(dir-c.heading-c.yaw*.13);
 const v=d>1050&&d<2420?125:t.section==='掉头'?218:t.section==='窄桥'?237:276;
 const keys=[];
 if(vel<v-5)keys.push('gas');else if(vel>v+33)keys.push('brake')
 if(Math.abs(err)>.068)keys.push(err>0?'right':'left');
  return t.smart||t.takeover||t.settling?[]:keys
}

async function lap(page,touch,driver,assist){
  const shot=driver?.shot||(()=>{});
  let s=await read(page);
  const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const keys={gas:'w',brake:'s',left:'a',right:'d'};
  const cdp=touch&&await page.context().newCDPSession(page),points={};
  if(cdp)for(const [i,key] of Object.keys(keys).entries()){
    const a=await page.locator('[data-course='+key+']').boundingBox();
    points[key]={id:i+1,x:a.x+a.width/2,y:a.y+a.height/2};
  }
  const legs=new Set();
  let held=[],engaged=false,warning=false,parked=false;
  const steer=async next=>{
    if(next.join()===held.join())return;
    if(cdp){
      if(held.length)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      if(next.length)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:next.map(k=>points[k])});
    }else{
      for(const k of held)if(!next.includes(k))await page.keyboard.up(keys[k]);
      for(const k of next)if(!held.includes(k))await page.keyboard.down(keys[k]);
    }
    held=next;
  };
  for(let i=0;i<780&&s.scene.phase==='drive';i++){
    const t=s.scene.garage.trial;
    legs.add(t.section);
    if(!t.time)await shot('start-line');
    if(t.distance>1250&&t.distance<1340)await shot('slalom');
    if(t.distance>4720&&t.distance<4800)await shot('bridge');
    if(t.distance>5620&&t.distance<5680)await shot('hairpin');
    if(assist&&!engaged&&t.distance>t.straight+92){
      await steer([]);
      if(touch)await tap(page,true,1140,33);else await page.keyboard.press('q');
      s=await read(page,3);assert(s.scene.garage.trial.smart);
      engaged=true;continue;
    }
    if(t.smart&&t.gate-t.distance<370)await shot('smart');
    if(t.takeover&&t.smart)warning=true;
    if(t.crash)await shot('impact');
    if(t.parked){parked=true;await shot('park')}
    await steer(pilot(t,t.car,wrap));
    s=await read(page,6);
  }
  await steer([]);
  const result=s.scene.garage.result;
  assert.equal(s.scene.phase,'comments',JSON.stringify(s.scene.garage.trial));
  assert.equal(legs.size,7);assert(parked);
  assert.equal(result.hits,assist?1:0);
  assert.equal(result.crash,assist);assert.equal(result.smart,assist);
  if(assist)assert(warning);
  assert.equal(await page.locator('.course-pedals').count(),0);
  assert.equal(await page.locator('.run-touch:visible').count(),touch?1:0);
  console.log('Lap OK',page.viewportSize(),result);
  return s;
}

async function climb(page,touch,hero){
  const {step,shot,input}=hero;
  let s=await step(70);
  assert.equal(s.player.on,'van-roof');await shot('before-opening');
  assert(!s.scene.garage.van.pressed&&s.scene.garage.feed.open===0);
  assert(!s.platforms.some(p=>p.id==='like'||p.id==='post'));
  s=await step(116,['right']);s=await step(42);
  assert(s.scene.garage.van.pressed);assert.equal(s.scene.garage.feed.open,1);
  await shot('comments');
  // Roll off, confirm that the comments actually fold, and park again.
  s=await step(67,['left']);s=await step(40);
  assert(!s.scene.garage.van.pressed&&!s.scene.garage.feed.open);
  assert(!s.platforms.some(p=>p.id==='like'));
  s=await step(88,['right']);s=await step(48);
  assert(s.scene.garage.van.pressed);
  const parked=s.scene.garage.van.x;
  await step(10,['left','jump']);s=await step(66);
  for(let i=0;i<4;i++){
    const card=s.scene.garage.feed.comments[i];
    assert.equal(s.player.on,card.id);
    s=await step(87);
    const old=s.scene.garage.feed;
    assert.equal(old.likes,i);assert.equal(old.comments[i].rise,0);
    assert.equal(old.scroll,i*350,'waiting on a comment cannot lift it');
    assert(!old.atTop&&!s.scene.garage.links.some(q=>q.id==='compose'));
    if(i===2)assert(card.pinned);
    await shot('card-'+i);
    if(!touch&&!i){
      await tap(page,false,card.thumbX,card.top-19);s=await step(10);
    }else s=await step(10,['blade']);
    assert.equal(s.scene.garage.feed.likes,i+1);
    s=await step(56);
    assert.equal(s.player.on,card.id);
    assert(s.player.y<card.top,'the strike leaves the player above the previous position');
    assert.equal(s.scene.garage.feed.comments[i].rise,220);
    await shot('rise-'+i);
    if(i<2){await step(23,['left']);await step(21,['left','jump']);s=await step(39)}
    else if(i===2){await step(4,['right']);await step(40,['right','jump']);s=await step(39)}
  }
  assert(!s.scene.garage.feed.atTop);
  await step(16,['jump']);s=await step(42);
  assert.equal(s.player.on,'club-summary');
  assert.equal(s.scene.garage.feed.scroll,s.scene.garage.feed.maxScroll);
  assert(Math.abs(s.scene.garage.van.x-parked)<1&&s.scene.garage.van.pressed);
  const nav=s.scene.garage.links.find(o=>o.id==='compose');
  assert(nav&&nav.y+nav.h<=84);
  await shot('nav');
  s=await step(50,['blade']);await input([]);
  assert.equal(s.scene.phase,'comments');
  await tap(page,touch,nav.x+61,nav.y+32);
  s=await step(35);
  assert.equal(s.scene.phase,'rate');assert.equal(s.enemy.x,-500);
  await input([]);return s;
}

async function review(page,touch,hero){
  const {step,shot}=hero;
  await tap(page,touch,408,314);let s=await step(48);
  assert.equal(s.scene.garage.pen.selected,5);
  assert(s.scene.garage.cursor.clicks>0);await shot('five');
  await tap(page,touch,964,456);s=await step(2);
  assert.equal(s.scene.phase,'rate');assert.equal(s.scene.votes,0);
  await step(35,['right','jump']);await step(35,['right']);
  await step(36,['right','jump']);s=await step(23);
  await shot('mouse');
  for(let i=0;i<84&&!s.scene.garage.pen.ready;i++){
    const actor=s.player,buttons=['blade'];
    if(Math.abs(actor.x-871)>38)buttons.push(actor.x>871?'left':'right');
    if(actor.y>409&&actor.on)buttons.push('jump');
    s=await step(6,buttons);
  }
  assert.equal(s.scene.garage.cursor.hp,0);
  const draft=page.locator('.car-comment');
  assert.equal(await draft.inputValue(),'');
  if(!touch){
    await draft.fill('转弯半径太大了');await page.keyboard.type('R');
    assert.equal(await draft.inputValue(),'转弯半径太大了R');
    await draft.fill('转弯半径太大了');
    await page.keyboard.press('Enter');
    assert.equal((await step(1)).scene.phase,'rate');
  }
  await tap(page,touch,438,41);s=await step(21);
  assert.equal(s.scene.phase,'comments');assert.equal(s.scene.garage.feed.likes,4);
  assert.equal(await draft.count(),0);
  await tap(page,touch,554,42);s=await step(24);
  assert(s.scene.garage.pen.ready);assert.equal(s.scene.garage.cursor.hp,0);
  assert.equal(await draft.inputValue(),touch?'':'转弯半径太大了');
  await step(20);await tap(page,touch,410,306);s=await step(12);
  assert.equal(s.scene.garage.pen.selected,1);assert.equal(s.scene.votes,0);
  await shot('one');
  await tap(page,touch,950,453);s=await step(26);
  assert.equal(s.scene.phase,'duel');assert.equal(s.scene.score,4.09);
  assert.equal(s.scene.votes,1);assert(s.scene.rage>4);assert.equal(await draft.count(),0);
  await shot('rage');
  return s;
}
module.exports={ads,lap,climb,review,tap,read,at};

if(require.main===module)(async()=>{
  const b=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
  try{
    const page=await b.newPage({viewport:{width:1366,height:768},offline:url.startsWith('file:')});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
    await page.goto(url+'#level2');
    const press=k=>page.keyboard.press(k);
    let s=await read(page,10);
    assert.equal(s.scene.phase,'browse');assert.equal(s.scene.model,1);
    await ads(page,false);
    const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'demo-'+name+'.png')})};
    const car=()=>s.scene.garage.trial;
    await press('e');s=await read(page,158);assert(car().inBush);await shot('valet');
    await press('r');s=await read(page,2);assert.equal(car().car.x,0);
    await page.mouse.move(...at(page,s.viewport,640,145));await page.mouse.down();
    s=await read(page,60);assert(car().car.speed>100);
    await page.mouse.move(...at(page,s.viewport,1038,164));
    const heading=car().car.heading;
    s=await read(page,30);assert(car().car.heading>heading+.25);
    await page.mouse.up();
    await press('p');const before=car().distance;
    s=await read(page,160);assert.equal(car().distance,before);
    await press('p');await press('r');s=await read(page,4);
    await page.keyboard.down('s');s=await read(page,51);
    assert(car().car.speed<0);await page.keyboard.up('s');
    await press('r');await press('q');s=await read(page,60);
    assert(car().smart&&car().car.speed>100);
    await press('a');s=await read(page,1);assert(!car().smart);
    await press('q');s=await read(page,1);assert(car().smart);
    await press('Space');s=await read(page,1);assert(!car().smart);
    await page.reload();await read(page,10);await ads(page,false);
    await tap(page,false,1153,33);
    const sections=new Set(),turns=new Set();
    let locked=false,warning=false,disconnected=false,slowed=false;
    for(let i=0;i<520;i++){
      s=await read(page,6);
      if(s.scene.phase==='comments')break;
      const a=car();
      sections.add(a.section);
      if(!a.takeover)assert(a.smart);
      if(a.section==='绕桩'&&Math.abs(a.car.steer)>.4)turns.add(Math.sign(a.car.steer));
      if(a.car.braking)slowed=true;
      if(!a.crash)assert.equal(a.hits,0);
      if(a.locked&&!locked){assert(a.offset<-40);locked=true}
      if(a.takeover&&a.smart)warning=true;
      if(a.takeover&&!a.smart&&!a.crash)disconnected=true;
    }
    assert.equal(sections.size,7);assert.equal(turns.size,2);
    assert(slowed&&locked&&warning&&disconnected);
    assert.equal(s.scene.phase,'comments');
    assert(s.scene.garage.result.smart&&s.scene.garage.result.hits===1);
    await page.goto(url+'?restart#testdrive');
    await read(page,2);
    assert.equal((await read(page,3)).scene.phase,'ads');
    assert.deepEqual(errors,[]);
    console.log('Parking, reverse, manual steering, reset, pause and assist toggle OK');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
