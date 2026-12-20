// Fight with the normal key bindings or native multitouch controls. No injected game state.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
const keys={left:'a',right:'d',blade:'j',wave:'k',down:'s',jump:'Space',dash:'Shift'};
async function driver(page,touch){
  const cdp=touch&&await page.context().newCDPSession(page);
  const fingers={};
  if(touch){
    const rot=await page.evaluate(()=>JSON.parse(render_game_to_text()).viewport.rot);
    for(const [i,k] of Object.keys(keys).entries()){
      const axis=k==='left'?-24:k==='right'?24:0;
      const b=await page.locator(axis?'.thumb-base':'[data-move="'+k+'"]').boundingBox();
      fingers[k]={id:i+1,x:b.x+b.width/2+(rot?0:axis),y:b.y+b.height/2+(rot?axis:0)};
    }
  }
  let held=[];
  async function input(next){
    if(touch){
      if(next.join()===held.join())return;
      // CDP touchEnd releases the contact set. Reapply any held direction
      // on the same frame so a jump can be tapped while steering.
      if(held.some(k=>!next.includes(k))){
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        held=[];
      }
      for(const k of next)if(!held.includes(k)){
        held.push(k);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:held.map(k=>fingers[k])});
      }
      return;
    }
    for(const k of held)if(!next.includes(k))await page.keyboard.up(keys[k]);
    for(const k of next)if(!held.includes(k))await page.keyboard.down(keys[k]);
    held=[...next];
  }
  const step=async(n,buttons=[])=>{
    await input(buttons);
    return page.evaluate(n=>{advanceTime(1000*n/60);return JSON.parse(render_game_to_text())},n);
  };
  const captured=new Set();
  async function shot(name){
    if(!process.env.SHOTS||captured.has(name))return;
    captured.add(name);
    await page.screenshot({path:path.join(process.env.SHOTS,page.viewportSize().width+'-'+name+'.png')});
  }
  return {step,shot,input};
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
  const {step,shot,input}=await driver(page,false);
  const reset=async()=>{
    await input([]);await page.keyboard.press('r');
    return step(0);
  };
  await step(0);
  let s=await reset();
  const v=s.viewport;
  const vote=s.scene.review;
  await page.mouse.click(v.x+v.sx*(vote.x+55),v.y+v.sy*(vote.y+18));
  s=await step(3);
  assert.equal(s.scene.score,4.09);assert.equal(s.scene.mode,'rescue');assert.equal(s.scene.speech,'rage');
  assert.equal(s.scene.post,'restored');assert(s.scene.rage>4);
  await step(37);s=await step(28,['blade']);assert.equal(s.scene.shattered,1);
  s=await step(75,['blade']);assert.equal(s.scene.shattered,2);assert.equal(s.scene.rage,0);
  assert.equal(s.scene.mode,'stunned');
  s=await reset();assert.equal(s.scene.score,4.89);
  s=await step(86);assert.equal(s.scene.post,'folded');
  s=await step(162);assert.equal(s.scene.post,'pinned');await shot('pinned');
  const score=s.scene.rating;
  await page.mouse.click(v.x+v.sx*score.x,v.y+v.sy*score.y,{button:'right'});
  s=await step(72);assert.equal(s.scene.score,4.09);assert.equal(s.scene.votes,1);
  await shot('rage');
  s=await reset();
  const tab=s.scene.tabs[1];
  await page.mouse.click(v.x+v.sx*tab.x,v.y+v.sy*(tab.y+20));
  s=await step(4);
  assert.equal(s.scene.model,0);assert.equal(s.player.pose,'slash1');
  assert.equal(s.player.clip.pose,'slash1');await shot('mouse-sword');
  await reset();
  await page.mouse.move(v.x+v.sx*840,v.y+v.sy*410);
  await page.mouse.down({button:'right'});
  s=await step(4);assert.equal(s.player.pose,'castWave');
  assert(s.bullets.some(b=>b.owner==='p'&&b.vy<0&&b.vx>0));
  await page.mouse.move(v.x+v.sx*193,v.y+v.sy*125);
  s=await step(27);
  assert(s.bullets.some(b=>b.owner==='p'&&b.vy< -780),'held right button must retarget');
  await shot('mouse-wave');await page.mouse.up({button:'right'});
  await reset();s=await step(3);
  assert(s.enemy.x<1106);
  await page.keyboard.press('p');assert.equal((await step(125)).clock,s.clock);await page.keyboard.press('p');
  // Parry the first rush and take the roof to strike both switches.
  await step(48);s=await step(17,['blade']);
  assert.equal(s.scene.parries,1);assert.equal(s.scene.mode,'stunned');assert.equal(s.player.hp,12);
  await shot('parry');
  await step(1);await step(26,['right']);await step(20,['right','jump']);await step(19,['right']);
  await step(20,['right','jump']);s=await step(15,['right','blade']);
  assert.equal(s.scene.model,1);await shot('switch');
  s=await step(20);assert.equal(s.player.on,'sport');
  s=await step(9,['left','blade']);
  assert.equal(s.scene.tabSwings,2);assert.equal(s.scene.model,0);
  assert.equal(s.scene.mode,'stunned');
  // The same rating can be cut by standing on the price row.
  await reset();await step(51);await step(17,['blade']);await step(1);
  await step(26,['right']);await step(20,['right','jump']);await step(19,['right']);
  await step(20,['right','jump']);await step(15,['right','blade']);await step(20);
  await step(39,['right']);await step(6);s=await step(4,['blade']);
  assert.equal(s.scene.votes,1);assert(s.scene.rage>0);assert.equal(s.scene.post,'restored');
  await reset();await step(51);await step(17,['blade']);await step(1);
  await step(22,['right','jump']);s=await step(15);assert.equal(s.player.on,'listing');
  await step(38,['jump']);s=await step(1);assert.equal(s.player.on,'gallery');
  s=await step(35,['jump']);assert.match(s.player.on,/^car-/);
  assert(s.player.y<230);await shot('roof');
  s=await step(27,['down']);assert.equal(s.player.on,'listing');
  // The same ledges serve as the trim selector and the 360-degree gallery.
  await reset();await step(51);await step(17,['blade']);await step(1);
  await step(33,['jump']);await step(3);
  s=await step(2,['blade']);assert.equal(s.scene.trim,1);assert.equal(s.scene.paint,1);
  await step(37,['jump']);await step(1);
  s=await step(2,['blade']);assert(s.scene.spin);
  s=await step(20);assert(s.scene.vehicle.index>0);
  assert.equal(s.platforms.filter(b=>b.id.startsWith('car-')).length,12);
  await shot('gallery');
  s=await step(4000);assert.equal(s.phase,'lost');
  s=await reset();assert.equal(s.player.hp,12);assert.equal(s.scene.parries,0);
  // Stay off the pedal until the boss throws a ring. Parry it at close range.
  for(let i=0;i<165&&s.scene.phase==='duel';i++)s=await step(5,['wave']);
  assert.equal(s.scene.phase,'run');assert(s.scene.pushes>0);
  assert(s.scene.counters>0&&s.player.hp<11,'stationary waves should draw a counterattack');
  // Stand in the locked column and turn the stamp against the escort.
  for(let i=0;i<110&&!(s.scene.raid?.kind==='stamp'&&s.scene.raid.age>=.61);i++)s=await step(1);
  assert.equal(s.scene.raid?.kind,'stamp');
  const beforeStamp=s.player.hp;
  s=await step(15,['blade']);
  assert.equal(s.scene.stampReturns,1);assert.equal(s.scene.mode,'stunned');
  assert.equal(s.player.hp,beforeStamp);assert.equal(s.scene.raid,null);
  for(let i=0;i<220&&!s.scene.reflects;i++){
    const close=s.scene.rings.some(b=>Math.hypot(b.x-s.player.x,b.y-s.player.y+32)<112);
    if(close)await shot('ring');
    s=await step(3,close?['blade']:[]);
  }
  assert.equal(s.scene.reflects,1);
  for(let i=0;i<48&&s.scene.mode!=='stunned';i++)s=await step(4);
  assert.equal(s.scene.mode,'stunned');
  s=await step(210,['wave']);assert.equal(s.scene.phase,'run');assert.equal(s.scene.brakes,0);
  await reset();
  console.log('Mouse slash and held aim, parry, roof switches, defeat/retry, bar and ring OK');
}
async function runCars(page,touch=false){
  const {step,shot,input}=await driver(page,touch);
  let s=await step(0);
  assert.equal(s.scene.phase,'duel');assert.equal(s.phase,'live');
  assert.deepEqual(s.buttons.map(b=>b.id),['negative-review']);
  await page.waitForTimeout(250);s=await step(1);await shot('intro');
  const phases=new Set(),moves=new Set(),clips=new Set(),brackets=new Map(),raids=new Set();
  let last='',urgent='',prev=-1,exit,guarded404=false,returnCut=false;
  for(let f=0;f<940;f++){
    const a=s.scene,p=s.player;
    if(s.station===3||s.outro)break;
    if(s.phase==='lost')break;
    if(last!==a.phase||prev!==a.brakes){
      console.log(a.phase,a.brakes,s.clock,p.hp,a.hp,a.mode);
      last=a.phase;prev=a.brakes;
    }
    moves.add(a.mode);phases.add(a.phase);clips.add(a.recording);
    if(a.mode==='charge'&&a.seal)guarded404=true;
    if(a.mode==='drop')await shot('landing-warning');
    const counter=a.rings.find(b=>b.counter&&!b.back);
    if(counter)await shot('return-fire');
    if(a.phase==='run'){
      assert.equal(a.bracket,['intact','intact','bent','broken'][a.brakes]);
      if(a.raid){
        raids.add(a.raid.kind);
        if(a.raid.kind==='stamp'&&a.raid.age>.28)await shot('redact');
        if(a.raid.kind==='tape'&&a.raid.strips.some(b=>b.x>310&&b.x<960&&!b.spent))await shot('tape');
      }
      if(a.mode==='crossWind'){
        if(a.cuts===1)returnCut=true;
        await shot('cross-'+a.cuts);
      }
      if(a.mode==='crossDash')raids.add('cross');
      if(a.brakes===3){assert.equal(a.raid,null);assert.equal(a.cuts,0)}

      if(a.brakes<3){
        assert.equal(a.debris,null);assert.notEqual(a.run,'crash');
        assert.notEqual(a.recording,'saved');
      }
      if(a.brakes===1){
        assert.notEqual(a.speech,'camera');assert.notEqual(a.run,'skid');
        if(a.run==='braking'&&!a.pedalLoad)await shot('normal');
      }
      if(a.brakes>0&&!a.pressing&&!a.pedalLoad){
        assert(s.platforms.some(b=>b.id==='pedal'));
        brackets.set(a.brakes,a.bracket);
      }
      if(a.brakes===3){assert(a.debris);brackets.set(3,a.bracket)}
    }
    if(['wind','chainWind','guardBar','ride','charge','kneel'].includes(a.mode))await shot(a.mode);
    if(a.phase==='run'&&a.brakes===2&&a.brakeCD<1)await shot('bent');
    if(a.pressing>0)await shot('compress');
    if(a.brakes===3&&a.run==='crash')await shot('snap');
    if(a.phase==='report'&&a.age>.69)await shot('report');
    if(a.debris?.state==='loose')await shot('debris');
    if(a.phase==='exit'){exit=a;if(a.age>.5)await shot('exit')}
    if(a.model===1&&a.phase==='duel')await shot('van');
    let buttons=[];
    if(a.phase==='run'&&a.brakes<3||a.phase==='report'){
      if(Math.abs(p.x-640)>32)buttons.push(p.x<640?'right':'left');
      if(a.brakeCD<=0&&(a.phase!=='report'||a.age>.72)){
        if(Math.abs(p.x-640)<85&&p.y<=335)buttons.push('down');
        else if(p.on||p.vy>-86&&p.y>335)buttons.push('jump');
      }
    }else if(a.phase==='exit')buttons=['right'];
    else buttons=['wave'];
    // React to the marked landing and the returning ring, using the same
    // jump input on desktop and touch.
    if(p.on&&((a.mode==='drop'&&a.timer<.28)||(counter&&Math.abs(counter.x-p.x)<163))){
      buttons.push('jump');
    }
    if(a.raid?.kind==='tape'&&a.raid.strips.some(b=>!b.spent&&b.x!=null&&
      Math.abs(b.y-p.y+31)<64&&Math.abs(b.x-p.x)<209))buttons.push('blade');
    // Check both branches. Parry the opener on desktop and let the
    // follow-up play on the two mobile layouts.
    if(!touch&&a.mode==='crossWind'&&a.cuts===2&&a.timer<.10)buttons.push('blade');
    if(urgent===buttons.join()&&buttons.includes('jump'))buttons=buttons.filter(k=>k!=='jump');
    urgent=buttons.join();
    s=await step(5,buttons);
  }
  await input([]);
  assert.equal(s.phase,'won',JSON.stringify([s.scene.phase,s.scene.mode,s.scene.brakes,s.enemy?.hp,s.player]));
  assert.equal(s.outro.car,'大米 R71');
  assert.equal(s.outro.preview,false);assert.equal(s.outro.paint,s.scene.paint);
  const inFlight=await step(42);
  assert.equal(inFlight.outro.shot,'jump');
  assert.equal(await page.locator('.run-modal:visible').count(),0);
  await shot('drive');
  s=await step(140);assert.equal(s.station,2);assert.equal(s.coupon.phase,'select');
  assert.equal(s.coupon.model,'大米 R71');
  if(touch){
    await page.getByRole('button',{name:'选择车型'}).tap();
    await page.getByRole('button',{name:'问问豆姐'}).tap();
    assert.equal((await step(70)).coupon.phase,'thinking');
  }else{
    await require('./coupon.cjs')(page,'right',s.coupon.model);
    await page.locator('[data-next]').click();
    s=await step(1);assert.equal(s.station,3);assert.equal(s.scene.testDrive.interval,83);
  assert.equal(s.scene.testDrive.car,'大米 R71');
    assert.equal(s.phase,'ready');assert(!s.outro);assert.equal(s.player.on,'reply');
  }
  assert.deepEqual([...phases],['duel','run','wreck','final','report','exit']);
  assert(moves.has('guardBar')&&moves.has('dash')&&moves.has('drop')&&moves.has('chainDash'));
  assert(guarded404&&exit.counters>=2);
  assert.deepEqual([...raids],['stamp','tape','cross']);
  assert.deepEqual([...brackets],[[1,'intact'],[2,'bent'],[3,'broken']]);
  assert(clips.has('deleting')&&clips.has('saved')&&clips.has('published'));
  assert(exit.tapesCut>0,'the player should be able to slash the moving seal');
  if(touch)assert(returnCut,'the escort should strike back after a missed parry');
  else assert(exit.parries>0&&!returnCut,'a parry should stop the second cut');
  assert.equal(exit.post,'published');assert(exit.clipFrames>25);
  assert.equal(exit.hp,0);assert(exit.deflections>=1);
  assert(exit.blocks>=1,'404 was not interrupted');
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
