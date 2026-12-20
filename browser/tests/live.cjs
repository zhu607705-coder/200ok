const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},locale:'zh-CN',offline:true});
 const errors=[];
 p.on('pageerror',e=>{console.log('Error',e.message);errors.push(e.message)});
 await p.goto(pathToFileURL(path.resolve(__dirname,'../../抖音·无限刷屏机.html')).href+'#classiclive');
 let s;
 const step=async frames=>{s=await p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},frames);return s};
 const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})};
 const log=label=>console.log(label,s.phase,s.theme,s.clock,s.player?.x,s.player?.y,s.player?.on,s.player?.hp,s.spark,s.key,s.freeze,s.heat);
 const press=async key=>{await p.keyboard.press(key);await step(1)};
 const button=async id=>{
  const ctrl=s.buttons.find(k=>k.id===id);assert(ctrl,id);
  const {sx,sy,x,y}=s.viewport;
  await p.mouse.click(x+sx*(ctrl.x+ctrl.w/2),y+sy*(ctrl.y+ctrl.h/2));
  await step(1);
 };
 async function runTo(x,jump=false){
   const sign=Math.sign(x-s.player.x),key=sign>0?'d':'a';
   if(jump)await press('Space');
   await p.keyboard.down(key);
   await step(Math.max(1,Math.round(Math.abs(x-s.player.x)/6)));
   await p.keyboard.up(key);await step(6);
 }
 async function land(max=65){
   for(let k=0;k<max&&!s.player.on;k+=3)await step(3);
 }
 await step(0);assert.equal(s.phase,'manual');assert.equal(s.player.on,'search');
 await snap('kitchen');await button('comments');assert.equal(s.key,false);
 await button('next');await press('s');await land();
 log('drop');assert.equal(s.player.on,'patrol-deck');
 await p.keyboard.down('k');await step(42);await p.keyboard.up('k');
 if(s.scene.fire)await runTo(s.scene.fire.x);
 await step(8);log('spark');await snap('beat');assert(s.spark);
 await runTo(529);await button('next');await step(21);await land();
 log('chat');await runTo(715,true);await land();log('mid');
 await runTo(958,true);await land();log('speaker');await snap('speaker');
 assert(s.scene.aligned);
 await button('next');await step(25);assert(s.key);await snap('key');
 await runTo(1216);await land();log('rail');
 for(let i=0;i<3&&s.player.y<375;i++){await press('s');await land();log('rail-down')}
 await button('comments');await step(33);log('drawer');await snap('drawer');
 assert.equal(s.phase,'climb');assert.equal(s.drawer,1);
 await runTo(490);await land();log('star approach');
 for(let i=0;i<6&&!s.checkpoint;i++){
   if(s.player.y<469)await press('s');else if(s.player.y>471)await press('Space');
   await land();await step(3);log('star');
 }
 assert(s.checkpoint);
 await press('r');await step(7);assert.equal(s.player.on,'checkpoint');
 await runTo(174);await land();
 for(let i=0;i<5&&s.player.y<610;i++){await press('s');await land()}
 log('pause');await button('pause');assert(s.freeze>3);
 const time=s.video;
 for(const x of [295,465,647,798]){
   await runTo(x,true);await land(42);log('platform');
 }
 await snap('lock');assert(s.freeze>0);assert.equal(time,s.video);
 await button('lock');await step(10);log('boss');assert.equal(s.phase,'boss');await snap('core');
 const room=p.locator('.battle-room');
 assert(await room.isVisible());
 const clock=s.clock;
 const find=room.locator('.sr-find input');
 await find.click();await find.fill('唱片');await step(6);assert.equal(s.clock,clock);
 await find.press('Enter');
 assert.match(await room.locator('.sr-row:visible').first().innerText(),/唱片/);
 await find.fill('');await find.press('Enter');
 await room.locator('.sr-form input').focus();
 await p.keyboard.type('a d s k');
 await step(16);assert.equal(s.clock,clock);
 await p.keyboard.press('Enter');
 assert.equal(await room.locator('.sr-row').last().locator('span').innerText(),'a d s k');
 const oldScale=s.viewport.sx;
 await room.locator('[data-room=hide]').click();await step(1);
 assert(s.viewport.sx>oldScale);
 await room.locator('[data-room=chat]').click();await step(1);
 assert.equal(s.viewport.sx,oldScale);
 await room.locator('[data-gift="4"]').click();await step(1);
 assert(s.scene.gifts[0].warning);
 await runTo(178);await land();
 for(let i=0;i<4&&s.player.y<602;i++){await press('s');await land()}
 await button('core-pause');assert(s.freeze>1.9);assert(s.cool>14.9);
 const frozenAt=s.scene.elapsed;
 const gift=s.scene.gifts[0];
 assert(!gift.warning && s.platforms.some(b=>b.id===gift.id && b.y===gift.y-gift.r));
 await step(75);assert.equal(s.scene.elapsed,frozenAt);assert(s.freeze>0);
 assert.equal(gift.x,s.scene.gifts[0].x);
 await step(51);assert(!s.platforms.some(b=>b.id===gift.id));assert(s.freeze===0&&s.cool>12);assert(!s.buttons.some(k=>k.id==='core-pause'));
 await press('r');await step(10);assert.equal(s.phase,'boss');
 await step(16*60+18);
 assert.equal(s.theme,'food');
 const fan=()=>s.scene.gifts.filter(v=>v.kind==='fan');
 assert.equal(fan().length,7);assert(fan().every(v=>v.warning));
 const spread=()=>fan().at(-1).x-fan()[0].x;
 const before=spread();await step(130);
 assert(spread()>3*before && fan().every(v=>!v.warning));
 await snap('fan');
 await step(222);
 assert(s.scene.gifts.some(v=>v.kind==='rocket'&&!v.warning));
 await snap('rocket');
 await press('r');await step(10);
 await runTo(1215,true);await land();await step(37);log('like');
 for(let i=0;i<3;i++){await button('core-like');await step(17)}
 assert(s.scene.overload>0);assert.match(await p.locator('.sr-feed').innerText(),/核心在缓冲/);await snap('buffer');
 const heat=s.heat;
 await press('k');await step(30);assert.equal(s.heat,heat);
 await runTo(906,true);await land();
 await p.keyboard.down('k');
 for(let i=1;i<=132&&s.phase==='boss';i++){
   await step(30);
   if(i===13)await snap('rain');
   if(i===31)await snap('oil');
   if(s.cache>=25&&s.player.hp<=7)await press('F5');
   if(s.player.x>1146)await runTo(960);
 }
 await p.keyboard.up('k');log('cleared');assert.equal(s.phase,'rest');assert(s.ultimate&&s.combo);assert.equal(await room.count(),0);
 await step(72);await snap('rest');await press('e');await step(141);await snap('feishu');
 assert.equal(s.phase,'transfer');await step(77);
 console.log('offline',s.mode,s.page);assert.equal(s.page,'offline');
 await p.reload();await step(0);assert(s.combo&&s.ultimate);assert.equal(s.phase,'manual');
 await p.setViewportSize({width:490,height:760});
 await p.reload();await step(0);assert.equal(s.viewport.rot,false);
 await p.goto(pathToFileURL(path.resolve(__dirname,'../../抖音·无限刷屏机.html')).href+'#liveboss');
 await p.reload();await step(0);assert.equal(s.viewport.rot,false);
 const field=await room.locator('.sr-field').boundingBox();
 assert(field.width>1.8*field.height);
 assert((await room.locator('.sr-panel').boundingBox()).y>=field.y+field.height);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
