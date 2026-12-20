const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height] of [[1280,720],[844,390],[390,844]]){
   const touch=width<1000;
   const page=await browser.newPage({viewport:{width,height},offline:base.startsWith('file:'),hasTouch:touch});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'#level4');
   const state=n=>page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
   const shot=name=>process.env.SHOTS&&page.screenshot({path:path.join(process.env.SHOTS,'tower-'+width+'-'+name+'.png')});
   let s=await state(4);
   assert(s.tower);assert.equal(s.player.on,'search');assert.equal(s.scene.worldH,1440);
   await shot('start');
   await page.keyboard.down('a');await state(74);await page.keyboard.up('a');
   s=await state(110);
   assert.equal(s.player.on,'card-s1-thumb');assert(s.scene.camY>700);
   const act=async(key,btn)=>touch?page.locator('[data-move='+btn+']:visible').tap({timeout:3000}):page.keyboard.press(key);
   await act('e','use');
   assert.equal((await state(1)).scene.subPage,'feed');
   await act('q','switch');s=await state(5);
   assert.equal(s.theme,'beat');assert(s.scene.patrols.length);
   await page.keyboard.press('Space');s=await state(8);assert(s.player.vy<0);
   await page.mouse.click(width*.63,height*.4,{button:'right'});s=await state(2);
   assert.equal(s.player.clip.pose,'airCast');
   await shot('wave');
   if(!touch){
    // Exercise the real checkpoint and item rules independently of jump timing.
    const gates=await page.evaluate(()=>{
     const g=createLive(()=>null,{checkpoint:true});
     const tick=(n=1)=>{while(n--)g.update(1/60)};
     const place=(x,y)=>Object.assign(g.p,{x,y,vx:0,vy:0,on:null});
     const result=[];
     tick(6);
     result.push(g.phase,g.worldH,g.p.on,g.key);
     g.switchTo('chat');place(180,880);tick();
     g.act('use');result.push(g.subPage);
     place(1142,224);tick();result.push(g.spark);g.act('use');
     g.switchTo('beat');place(180,384);tick();g.act('use');result.push(g.subPage);
     place(1160,366);g.act('blade');g.act('blade',false);result.push(g.key,g.spark);
     g.act('use');g.p.inv=0;g.hit(20);tick(64);
     result.push(g.p.hp,g.p.on,g.mgUnlocked,g.cinUnlocked,g.key);
     return result;
    });
    assert.deepEqual(gates,['manual',1440,'card-s8-thumb',false,'minigame',true,'cinema',true,false,10,'card-s8-thumb',true,true,true]);
    await page.goto(base+'#towerboss');s=await state(10);assert(s.tower);assert.equal(s.phase,'boss');
    await shot('boss');
   }
   assert.deepEqual(errors,[]);await page.close();console.log(width,'tower OK');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
