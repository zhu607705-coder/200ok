// Test story progression without a level picker or changing scene state.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  await p.goto(pathToFileURL(path.resolve(__dirname,'../../200 OK·主线.html')).href);
  const step=t=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text())},t);
  const names=['今日头条','懂车帝','豆包','抖音'];
  for(const [i,name] of names.entries()){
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
    await step(700);await p.keyboard.press('Enter');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
