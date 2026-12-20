// Fight with the normal key bindings or native multitouch controls. No injected game state.
const {chromium}=require('playwright');
const pages=require('./car-pages.cjs');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
const keys={left:'a',right:'d',blade:'j',wave:'k',down:'s',jump:'Space',dash:'Shift'};
async function driver(page,touch){
  const cdp=touch&&await page.context().newCDPSession(page);
  let rot=false;
  const fingers={};
  if(touch){
    rot=await page.evaluate(()=>JSON.parse(render_game_to_text()).viewport.rot);
    for(const [i,k] of Object.keys(keys).entries()){
      const axis=k==='left'?-24:k==='right'?24:0;
      const b=await page.locator(axis?'.thumb-base':'[data-move="'+k+'"]').boundingBox();
      fingers[k]={id:i+1,x:b.x+b.width/2+(rot?0:axis),y:b.y+b.height/2+(rot?axis:0)};
    }
  }
  let held=[];
  // CDP otherwise squeezes an entire aimed swipe into a few milliseconds,
  // so Chromium treats finger-up as a fling and consumes the next page's tap.
  let gestureTime=0;
  function contact(type,touchPoints){
    if(!held.length&&type==='touchStart')gestureTime=Date.now()/1000;
    return cdp.send('Input.dispatchTouchEvent',{type,touchPoints,timestamp:gestureTime});
  }
  async function input(next){
    if(touch){
      if(next.join()===held.join())return;
      // CDP touchEnd releases the contact set. Reapply any held direction
      // on the same frame so a jump can be tapped while steering.
      if(held.some(k=>!next.includes(k))){
        await contact('touchEnd',[]);
        held=[];
      }
      for(const k of next)if(!held.includes(k)){
        await contact('touchStart',[...held,k].map(k=>fingers[k]));
        held.push(k);
      }
      return;
    }
    for(const k of held)if(!next.includes(k))await page.keyboard.up(keys[k]);
    for(const k of next)if(!held.includes(k))await page.keyboard.down(keys[k]);
    held=[...next];
  }
  const step=async(n,buttons=[])=>{
    await input(buttons);
    gestureTime+=n/60;
    return page.evaluate(n=>{advanceTime(1000*n/60);return JSON.parse(render_game_to_text())},n);
  };
  const captured=new Set();
  async function shot(name){
    if(!process.env.SHOTS||captured.has(name))return;
    captured.add(name);
    await page.screenshot({path:path.join(process.env.SHOTS,page.viewportSize().width+'-'+name+'.png')});
  }
  async function aimAt(p,target){
    const dx=target.x-p.x,dy=target.y-p.y+30,k=51/Math.max(1,Math.hypot(dx,dy));
    const pt=fingers.wave;
    const wave={...pt,x:pt.x+(rot?-dy:dx)*k,y:pt.y+(rot?dx:dy)*k};
    await contact('touchMove',held.map(key=>key==='wave'?wave:fingers[key]));
  }
  return {step,shot,input,aimAt};
}
async function checkLayout(page,touch){
  const width=page.viewportSize().width;
  const hud=page.locator('#run-hud');
  const keys=hud.locator('.thumb-base'), address=hud.locator('.news-address');
  const info=()=>page.evaluate(()=>JSON.parse(render_game_to_text()).viewport);
  assert.equal(await hud.locator('.thumb-base').isVisible(),touch);
  assert.equal((await info()).bottom>0,touch);
  if(touch)return;
  assert(await address.isVisible());
  assert.match(await address.textContent(),/www\.dongchewang\.example/);
  const original=page.viewportSize();
  await page.setViewportSize({width:610,height:785});
  await page.waitForFunction(()=>JSON.parse(render_game_to_text()).viewport.w===610);
  const small=await info();
  assert.equal(small.rot,false);assert.equal(small.bottom,0);assert(await keys.isHidden());
  await page.setViewportSize(original);
  await page.waitForFunction(w=>JSON.parse(render_game_to_text()).viewport.w===w,width);
  assert.equal((await info()).top,88);
  console.log('Desktop, narrow and full size:',await page.evaluate(()=>({touches:navigator.maxTouchPoints,fine:matchMedia('(pointer: fine)').matches})));
}
async function checkCombat(page){
  const {step,input,shot}=await driver(page,false);
  let s=await step(2);
  assert.equal(s.scene.phase,'browse');assert.equal(s.scene.votes,0);
  const v=s.viewport;
  await page.mouse.move(...pages.at(page,v,297,261));await page.mouse.down();
  await page.mouse.move(...pages.at(page,v,443,261),{steps:4});await page.mouse.up();
  s=await step(1);assert(s.scene.vehicle.index>0);await shot('orbit');
  await pages.tap(page,false,335+3*42,376);s=await step(1);assert.equal(s.scene.paint,3);
  await pages.tap(page,false,785,292);s=await step(3);await shot('price');
  await page.keyboard.press('q');s=await step(31);assert.equal(s.scene.model,0);
  assert(!s.scene.garage.links.some(o=>o.id==='test-drive'||o.id==='test-tab'));
  await pages.tap(page,false,985,375);await page.keyboard.press('e');s=await step(36);
  assert.equal(s.scene.phase,'browse');assert.equal(s.scene.model,0);
  await pages.tap(page,false,474,380);s=await step(3);assert.equal(s.scene.paint,1);
  await pages.tap(page,false,820,372);s=await step(30);assert.equal(s.scene.model,1);
  await page.keyboard.press('q');s=await step(30);assert.equal(s.scene.model,0);
  assert.equal(s.scene.paint,1,'remember the first car paint across tab changes');
  // A keyboard wave cannot turn toward the rating or the offscreen escort.
  s=await step(4,['wave']);let b=s.bullets.find(o=>o.owner==='p');
  assert(b&&b.vx>860&&Math.abs(b.vy)<.01);
  await step(32);s=await step(7,['left']);
  s=await step(3,['wave']);b=s.bullets.find(b=>b.x<s.player.x);
  assert(b&&b.vx<-860&&Math.abs(b.vy)<.01);
  await step(62);await page.mouse.move(...pages.at(page,v,700,169));await page.mouse.down({button:'right'});
  s=await step(3);assert(s.bullets.some(b=>b.vy<-310&&b.vx>0));
  await page.mouse.move(...pages.at(page,v,148,66));s=await step(30);
  assert(s.bullets.some(b=>b.vy<-780),'held right button should change aim');
  await page.mouse.up({button:'right'});await input([]);
  s=await step(640);assert.equal(s.scene.phase,'browse');assert.equal(s.player.hp,12);
  await page.keyboard.press('r');s=await step(3);assert.equal(s.scene.model,1);
}

async function checkRetry(page,hero,s){
  const {step,shot}=hero;
  for(let i=0;i<75&&!(s.scene.mode==='wind'&&s.scene.timer<=.06);i++)s=await step(1);
  assert.equal(s.scene.mode,'wind');
  const hpBefore=s.enemy.hp;
  await page.keyboard.press('j');
  for(let i=0;i<18&&!s.scene.parries;i++)s=await step(1);
  assert.equal(s.scene.parries,1);assert.equal(s.scene.mode,'stunned');
  assert.equal(s.player.hp,12);assert.equal(s.enemy.hp,hpBefore-2);
  assert(s.effects.contacts.some(x=>x.kind==='parry')&&s.player.hitstop>0);await shot('duel');
  assert.equal((await step(2)).clock,s.clock);

  const log=s.scene.garage.result;
  s=await step(6400);assert.equal(s.phase,'lost');
  await page.locator('[data-run=continue]').click();s=await step(5);
  assert.equal(s.scene.phase,'duel');assert.equal(s.player.hp,12);assert.equal(s.scene.votes,1);
  assert.deepEqual(s.scene.garage.result,log);
  return s;
}
async function runCars(page,touch=false){
  const hero=await driver(page,touch);
  const {step,shot,input}=hero;
  let s=await step(1);
  assert.equal(s.scene.phase,'browse');assert.equal(s.phase,'live');
  await shot('intro');
  await pages.ads(page,touch,hero);
  await pages.lap(page,touch,hero,!touch);
  await pages.climb(page,touch,hero);
  s=await pages.review(page,touch,hero);
  if(!touch&&require.main===module)s=await checkRetry(page,hero,s);
  const moves=new Set(),raids=new Set(),presses=new Set(),coast=[];
  let previous,mouse=false,prior=[],lockedHP=null,late=false;
  for(let i=0;i<1100&&s.phase==='live';i++){
    const a=s.scene,p=s.player,e=s.enemy;
    if(previous!==a.phase+a.presses){
      previous=a.phase+a.presses;console.log(a.phase,a.presses,s.clock,p.hp,e.hp);
    }
    moves.add(a.mode);
    if(a.raid)raids.add(a.raid.kind);
    if(a.deletion){
      if(lockedHP==null)lockedHP=e.hp;
      assert.equal(e.hp,lockedHP);
      assert.equal(a.blocks,0);assert(a.shield);
      assert(Math.abs(a.deletion.x-e.x)>810);
      if(a.deletion.age>(touch?.5:1.4))await shot('delete');
      if(a.deletion.removed){late=true;await shot('bin')}
    }else if(lockedHP!==null){
      assert(a.blocks>0);lockedHP=null;await shot('rescued');
    }
    if(a.edit)await shot(a.edit.kind);
    if(a.phase==='exit')await shot('published');
    if(a.phase==='run'){
      const pose=a.pedalPose;
      assert.equal(a.bracket,['intact','intact','bent','broken'][a.presses]);
      if(a.presses<3){
        assert.equal(a.debris,null);
        assert(Math.abs(Math.hypot(pose.splitX-pose.x,pose.splitY-pose.y)-99*a.pedal.scale)<.04);
        if(!a.change)assert(a.pedal.baseY<a.vehicle.base-a.vehicle.height-10);
        if(a.presses<2)assert.equal(pose.angle,pose.upper);
        else assert(pose.upper-pose.angle>.25);
        if(a.pressing&&pose.load>.48){presses.add(a.presses);await shot('press-'+a.presses)}
        if(!a.pressing&&!pose.load&&!a.change)await shot(['pedal','normal','bent'][a.presses]);
      }else{
        assert(a.debris);assert.equal(a.run,'coast');coast.push(a.kmh);
        if(s.clock-a.breakTime>.24)await shot('break');
      }
    }
    if(a.phase==='stopped')assert.equal(a.kmh,0);
    let buttons=[],aim=null;
    if(a.phase==='run'&&a.presses<3){
      const {x,y}=a.pedalPose;
      if(Math.abs(x-p.x)>28)buttons.push(x>p.x?'right':'left');
      if(a.pedalCD<=0&&!a.pressing){
        if(Math.abs(x-p.x)<40&&p.y<=y+7)buttons.push('down');
        else if(p.on||p.vy>-60&&p.y>y)buttons.push('jump');
      }
      if(a.raid?.kind==='tape'&&a.raid.strips.some(b=>!b.spent&&b.x!=null&&Math.abs(b.y-p.y+31)<64&&Math.abs(b.x-p.x)<209))buttons.push('blade');
      if(a.mode==='crossWind'&&a.cuts===2&&a.timer<.12)buttons.push('blade');
    }else if(a.deletion&&(touch||a.deletion.removed&&a.deletion.age>4.7)){
      const dx=a.deletion.x-p.x;
      if(Math.abs(dx)>63)buttons.push(dx>0?'right':'left');
      if(p.y<528&&p.on)buttons.push('down');
      if(Math.abs(dx)<85&&p.y>526)buttons.push('blade');
    }else if(a.phase!=='exit'){
      // Aim through the same mouse/stick events as a player. The stage
      // never chooses these targets on behalf of a keyboard K press.
      aim={x:e.x,y:e.y-32};
      if(a.bar&&!a.bar.returning&&p.y>500&&p.x<=a.bar.x+75)aim={x:a.bar.x,y:598};
      if(a.debris?.state==='loose'&&Math.abs(a.debris.x-p.x)<460)aim=a.debris;
      if(a.mode==='drop'&&a.timer<.25&&p.on)buttons.push('jump');
      if(a.mode==='crop'&&a.edit?.span<92&&!a.edit.hit){buttons=['blade'];aim=null}
      if(a.mode==='wind'&&a.timer<.125&&Math.abs(e.x-p.x)<135){buttons=['blade'];aim=null}
    }
    if(buttons.includes('jump')&&prior.includes('jump'))buttons=buttons.filter(k=>k!=='jump');
    prior=buttons;
    if(touch){
      if(aim)buttons.push('wave');
      await input(buttons);
      if(aim)await hero.aimAt(p,aim);
    }else{
      if(aim){
        await page.mouse.move(...pages.at(page,s.viewport,aim.x,aim.y));
        if(!mouse){await page.mouse.down({button:'right'});mouse=true}
      }else if(mouse){await page.mouse.up({button:'right'});mouse=false}
    }
    s=await step(5,buttons);
  }
  if(mouse)await page.mouse.up({button:'right'});
  if(s.phase!=='won')await shot('loss');
  await input([]);
  assert.equal(s.phase,'won',JSON.stringify([s.scene.phase,s.scene.mode,s.scene.presses,s.enemy?.hp,s.player]));
  assert(moves.has('guardBar')&&moves.has('dash')&&moves.has('drop')&&moves.has('chainDash'));
  assert(s.scene.blocks>0);
  if(!touch)assert(late,'shooting the boss cannot prevent deletion');
  assert(raids.has('stamp')&&raids.has('tape'));
  assert(coast.length>3&&coast.every((v,i)=>v>=0&&(!i||v<=coast[i-1])));
  assert.equal(s.scene.post,'published');
  assert.equal(s.outro.car,'菲斯特 锋澜');
  assert.equal(s.outro.preview,false);assert.equal(s.outro.paint,s.scene.paint);
  const inFlight=await step(42);
  assert.equal(inFlight.outro.shot,'jump');
  assert.equal(await page.locator('.run-modal:visible').count(),0);
  await shot('drive');
  s=await step(140);assert.equal(s.station,2);assert.equal(s.coupon.phase,'select');
  assert.equal(s.coupon.model,'菲斯特 锋澜');
  if(touch){
    await page.getByRole('button',{name:'选择车型'}).tap();
    await page.getByRole('button',{name:'问问豆姐'}).tap();
    assert.equal((await step(70)).coupon.phase,'thinking');
  }else{
    await require('./coupon.cjs')(page,'right',s.coupon.model);
    await page.locator('[data-next]').click();
    s=await step(1);assert.equal(s.station,3);assert.equal(s.scene.testDrive.interval,83);
    assert.equal(s.scene.testDrive.car,'菲斯特 锋澜');
    assert.equal(s.phase,'ready');assert(!s.outro);assert.equal(s.player.on,'reply');
  }
  console.log('Action route OK',page.viewportSize(),{touch});
}
module.exports=runCars;
if(require.main===module)(async()=>{
  const b=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
  try{
    for(const [width,height,touch] of [[1280,720,false],[844,390,true],[390,844,true]]){
      if(process.argv[2]&&Number(process.argv[2])!==width)continue;
      const errors=[];
      const p=await b.newPage({viewport:{width,height},hasTouch:touch,offline:base.startsWith('file:')});
      p.setDefaultTimeout(4800);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
      // Run all touch gestures starting at the same simulation frame.
      await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
      await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
      await p.goto(base+'#level2');await p.waitForSelector('#run-hud');
      await checkLayout(p,touch);
      if(!touch)await checkCombat(p);
      await runCars(p,touch);assert.deepEqual(errors,[]);await p.close();
    }
  }finally{await b.close()}
})();
