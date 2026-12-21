const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function finishCoupon(p,side='left',expectedModel='菲斯特 锋澜',variant='classic'){
 const errors=[];p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
 const state=frames=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},frames??0);
 let s=await state(180);
 assert.equal(s.coupon.phase,'select');
 assert.equal(s.outro.shot,'cruise');
 const firstTravel=s.outro.travel;
 s=await state(180);
 assert(s.outro.travel>firstTravel,'road keeps moving while the model is selectable');
 await p.getByText('这车开着不错，我来问问豆姐有没有优惠券。',{exact:true}).waitFor();
 assert.equal(await p.getByRole('group',{name:'车型划词工具'}).isVisible(),false);
 const model=p.locator('.coupon-model');
 const pos=await model.evaluate(node=>{
  const r=document.createRange();r.selectNodeContents(node);const b=r.getBoundingClientRect();
  return {x:b.left+1,y:b.top+b.height/2,width:b.width-2};
 });
 await p.mouse.move(pos.x,pos.y);await p.mouse.down();
 await p.mouse.move(pos.x+pos.width,pos.y,{steps:12});await p.mouse.up();
 const toolbar=p.getByRole('group',{name:'车型划词工具'});
 await toolbar.waitFor();
 assert.equal(await toolbar.locator('button').count(),6);
 const bounds=await toolbar.boundingBox();
 assert(bounds.x>=0&&bounds.x+bounds.width<=p.viewportSize().width);

 if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'coupon-drive-selection.png')});
 await p.getByRole('button',{name:'问问豆姐'}).click();
 s=await state();
 assert.equal(s.station,3);assert.equal(s.coupon.model,expectedModel);
 assert.equal((await state()).coupon.phase,'loading');
 assert(await p.locator('.coupon-loader img').isVisible());
 if(process.env.SHOTS&&side==='left')await p.screenshot({path:path.join(process.env.SHOTS,'coupon-loading-preview.png')});
 assert.equal(s.coupon.question,null);
 s=await state(65);
 assert.equal(s.coupon.phase,'thinking');
 assert.equal(s.coupon.question,'豆姐豆姐，你能给我这辆车的优惠券吗？');
 const desk=p.locator('.coupon-work-port');
 assert(await desk.getByText('最近',{exact:true}).isVisible());
 assert.equal(await desk.locator('.db-recent').innerHTML(),'');
 assert.equal(await desk.locator('.coupon-thread-quote').textContent(),expectedModel);
 assert(await desk.locator('.coupon-thinking').isVisible());
 assert(await desk.locator('.coupon-sent').isVisible());
 assert.equal((await state(130)).coupon.phase,'thinking');
 assert(!await p.locator('.coupon-modal').isVisible());
 if(process.env.SHOTS&&side==='left')await p.screenshot({path:path.join(process.env.SHOTS,'coupon-workbench-preview.png')});
 assert.equal((await state(50)).coupon.phase,'login');
 await p.getByRole('button',{name:'关闭登录窗口'}).click();
 assert.equal((await state(10)).coupon.phase,'pending');
 assert.equal(await desk.locator('.coupon-sent').count(),1);
 await desk.getByRole('button',{name:'登录后继续回答'}).click();
 assert.equal((await state()).coupon.phase,'login');
 assert(await p.getByRole('heading',{name:'扫码授权'}).isVisible());
 assert(await p.getByText('抖音绑定的手机号').isVisible());
 assert(await p.getByText('游戏内模拟，不读取账号信息').isVisible());
 assert.equal(await p.locator('.coupon-login input').count(),0);
 if(process.env.SHOTS&&side==='left')await p.screenshot({path:path.join(process.env.SHOTS,'coupon-login-preview.png')});
 await p.locator('[data-variant="'+variant+'"]').click();
 await p.getByRole('button',{name:'进入扫码区'}).click();
 let m=(await state(47)).coupon.maze;
 const mirrored=variant==='mirror';
 const kb=p.keyboard;
 assert.equal(m.variant,variant);
 assert.equal(m.x,(mirrored?29:12)*44);
 const horizontal=key=>mirrored?(key==='a'?'d':'a'):key;
 const column=x=>mirrored?41-x:x;
 let held='';
 async function steer(key){
  if(key===held)return;
  if(held)await kb.up(held);
  held=key;
  if(held)await kb.down(held);
 }
 async function step(frames=1){s=await state(frames);m=s.coupon.maze;return m}
 async function atX(x){
  for(let i=0;i<200;i++){
   if(Math.abs(x-m.x)<7){await steer('');await step(6);return}
   await steer(x<m.x?'a':'d');await step(Math.min(5,Math.max(1,Math.floor(Math.abs(x-m.x)/5))));
  }
  throw Error('x target '+x+' '+JSON.stringify(m));
 }
 const left=side==='left',unit=44;
 async function climb(x,row){
  await atX(column(x)*unit);
  const goal=row*unit;
  for(let i=0;i<18&&!m.done&&m.y>goal;i++){
   if(!m.ground)throw Error('air '+JSON.stringify(m));
   const wallRoute=m.y-goal>4*unit;
   await kb.press('Space');await step(14);
   if(wallRoute)await steer(horizontal('d'));
   for(let j=0;j<180&&!m.done&&!m.ground;j++){
    if(m.y<=goal){await steer('');}
    else if(wallRoute&&m.wall&&m.wall!==m.lastWall){
     await steer(m.wall===1?'a':'d');await kb.press('Space');
    }else if(m.vy>=-50&&m.airJump)await kb.press('Space');
    await step(2);
   }
   await steer('');
   if(m.done)break;
   await step(10);
  }
  if(!m.done&&m.y!==goal)throw Error('climb '+x+','+row+' '+JSON.stringify(m));
 }
 const collect=async count=>{
   if(!process.env.MAZE_COLLECT)return;
   await atX(column([12,left?9:18,left?11:25][count-1])*unit);
   await kb.down('j');await step(30);await kb.up('j');
   assert.equal(m.exploration.collected,count,'fragment '+count);
 };
 await climb(12,38);await collect(1);
 if(left){
  await climb(9,29);await collect(2);await climb(9,25);await climb(15,21);
 }else{
  await climb(18,32);await collect(2);await climb(26,27);await climb(20,21);
 }
 await atX(column(20)*unit);
 assert(m.saved&&m.visited>10);
 if(process.env.SHOTS&&left)await p.screenshot({path:path.join(process.env.SHOTS,'coupon-maze-preview.png')});
 await kb.press('s');await step(12);assert(m.y>21*unit);
 await p.locator('[data-reset]').click();await step(3);
 assert.equal(m.y,21*unit);
 if(left){
  await climb(11,17);await collect(3);await climb(11,12);await climb(20,6);
 }else{
  await climb(25,16);await collect(3);await climb(25,13);await climb(29,6);
 }
 await climb(29,1);
 console.log(side,m);
 if(variant==='spring')assert(m.bounces>0);
 assert(m.done&&m.doubleJumps&&m.wallJumps&&m.branches.includes(mirrored?(left?'right':'left'):side));
 await steer('');
 assert.equal((await state(85)).coupon.phase,'done');
 const answer=desk.locator('.coupon-answer');
 assert((await answer.innerText()).includes(expectedModel));
 if(process.env.MAZE_COLLECT)assert.match(await answer.innerText(),/噪点已还原/);
 assert.equal(await desk.locator('[data-next],.db-case-entry,.db-followups').count(),0);
 assert.equal(await desk.locator('[data-deals]:visible').count(),1);
 assert(await answer.evaluate(b=>{
  const panel=b.closest('.db-messages').getBoundingClientRect();
  const rect=b.getBoundingClientRect();
  return rect.bottom<=panel.bottom&&rect.top>=panel.top;
 }));
 assert(await desk.locator('.db-compose [data-tool=model]').isVisible());
 assert(await desk.locator('.db-recent button').count()>1);
 if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'coupon-restored.png')});
 await desk.locator('.db-work [data-action=new]').click();
 assert(await desk.locator('.db-hero').isVisible());
 await desk.locator('.db-recent').getByText(expectedModel+' 优惠咨询',{exact:true}).click();
 assert(await answer.isVisible());
 assert.deepEqual(errors,[]);
}
module.exports=finishCoupon;
async function checkTouch(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:url.startsWith('file:')});
 try{
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now()+500));
  await page.goto(url+'#coupon');
  const step=frames=>page.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},frames);
  await step(180);
  await page.getByRole('button',{name:'选择车型'}).tap();
  await page.getByRole('button',{name:'问问豆姐'}).tap();
  assert.equal((await step(65)).coupon.phase,'thinking');
  assert.equal((await step(180)).coupon.phase,'login');
  await page.getByRole('button',{name:'进入扫码区'}).tap();
  const before=await step(49);
  assert.equal(before.coupon.phase,'maze');
  await page.getByRole('button',{name:'跳跃',exact:true}).tap();
  const after=await step(8);
  assert(after.coupon.maze.y<before.coupon.maze.y);
 }finally{await page.close()}
}
if(require.main===module)(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const variant of ['classic','mirror','spring'])for(const side of ['left','right']){
   const p=await browser.newPage({viewport:{width:1280,height:720},offline:url.startsWith('file:')});
   await p.clock.install();
   await p.clock.pauseAt(new Date(Date.now()+500));
   await p.goto(url+'#coupon');
   await finishCoupon(p,side,undefined,variant);
   await p.close();
  }
  await checkTouch(browser);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
