// Test story progression without a level picker or changing scene state.
const {chromium}=require('playwright');
const climbMain=require('./toutiao-main.cjs');
const finishCoupon=require('./coupon.cjs');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  const url=pathToFileURL(path.resolve(__dirname,'../../200 OK·主线.html')).href;
  await p.goto(url);
  const step=t=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text())},t);
  assert.equal((await step(0)).page,'google-new-tab');
  // The full game opens on Google. Start the uninterrupted station replay at Toutiao.
  await p.goto(url+'#level1');
  await climbMain(p,1280,720,false);
  await p.waitForSelector('#run-hud');
  const names=['懂车帝','抖音'];
  for(const [offset,name] of names.entries()){
    const i=offset===0?1:3;
    let s=await step(1);
    console.log('entry',s.page,s.station,s.player.on);
    assert.equal(s.page,name);
    assert.equal(s.station,i+1);
    assert.match(s.player.on,/search/);
    assert.equal(await p.locator('.run-tab').count(),i+1);
    await p.keyboard.press('9');assert.equal((await step(1)).station,i+1);
    if(process.env.SHOTS){
      await p.waitForTimeout(170);await step(1);
      await p.screenshot({path:path.join(process.env.SHOTS,'story-'+i+'.png')});
    }
    if(i===3)break;
    if(i===1){
      const click=async id=>{
        const b=s.buttons.find(k=>k.id===id);
        assert(b,id);
        const v=s.viewport;
        await p.mouse.click(v.x+(b.x+b.w/2)*v.sx,v.y+(b.y+b.h/2)*v.sy);
        s=await step(0);
      };
      const drag=async dx=>{
        const v=s.viewport;
        await p.mouse.move(v.x+632*v.sx,v.y+195*v.sy);await p.mouse.down();
        await p.mouse.move(v.x+(632+dx)*v.sx,v.y+195*v.sy,{steps:4});await p.mouse.up();
        s=await step(0);
      };
      for(const paint of [1,2,0]){
        await click('paint-'+paint);assert.equal(s.scene.paint,paint);
        if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'paint-'+paint+'.png'),clip:{x:294,y:154,width:680,height:202}});
      }
      await drag(119);assert.equal(s.scene.frame,7);
      await click('rotate');assert(s.scene.rotating);
      const frames=new Set();
      for(let k=0;k<30;k++){
        s=await step(6400/30);frames.add(s.scene.frame);
        assert.equal(s.phase,'ready');
        const roof=s.platforms.filter(k=>k.id.startsWith('car-'));assert.equal(roof.length,12);
        if(process.env.SHOTS&&[0,3,7,11,15,18,20,26].includes(s.scene.frame))await p.screenshot({path:path.join(process.env.SHOTS,'orbit-'+s.scene.frame+'.png'),clip:{x:294,y:154,width:680,height:202}});
      }
      assert.equal(frames.size,30);
      await click('rotate');assert(!s.scene.rotating);
      await drag(-119);assert.equal(s.scene.frame,0);
      await click('trim-1');assert.equal(s.scene.model,'小米 SU7 四驱 Max 版');
      console.log('SU7',frames.size,'angles, all paints, drag and orbit OK');
    }
    for(let j=0;j<8&&s.player.y<610;j++){
      await p.keyboard.press('s');s=await step(340);
    }
    let held='';
    await p.keyboard.down('j');
    for(let k=0;k<210;k++){
      s=await step(160);
      if(s.phase!=='live')break;
      const dx=s.enemy.x-s.player.x;
      const dir=Math.abs(dx)>56?dx>0?'d':'a':'';
      if(held!==dir){if(held)await p.keyboard.up(held);if(dir)await p.keyboard.down(dir);held=dir}
      if(s.player.y-s.enemy.y>72&&k%4===0)await p.keyboard.press('Space');
      if(s.enemy.y-s.player.y>79&&s.player.on)await p.keyboard.press('s');
    }
    if(held)await p.keyboard.up(held);
    await p.keyboard.up('j');
    console.log(s.phase,s.player.hp,s.enemy.hp,s.clock,s.scene);
    assert.equal(s.phase,'won');
    assert.equal(s.outro.preview,false);assert.equal(s.outro.paint,s.scene.paint);
    const inFlight=await step(700);
    assert.equal(inFlight.outro.shot,'jump');
    assert.equal(await p.locator('.run-modal:visible').count(),0);
    await finishCoupon(p,'left','小米 SU7 四驱 Max 版');
    await p.getByRole('button',{name:'继续浏览'}).click();
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
