// Check rendered screen positions as well as physics; a stable world can
// still judder if the camera moves between two consecutive simulation steps.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
async function run(b,width,height,rate){
 const touch=width<900;
 const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:true,
   reducedMotion:width===320?'reduce':'no-preference'});
 try{
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3200);
   await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
   await p.goto(base+'#maze');
   const k=p.keyboard;
   const click=async selector=>touch?p.locator(selector).tap():p.locator(selector).click();
   const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text()).coupon.maze},n);
   await step(0);
   for(const mode of ['classic','mirror','spring']){
     await click('[data-variant='+mode+']');await click('[data-scan]');
     const start=await step(60);assert.equal(start.variant,mode);
     assert.equal(start.x,mode==='mirror'?1276:528);
     if(touch){await click('[data-guide]');await click('[data-map]')}
     else {await k.press('g');await k.press('m')}
     const frozen=await step(1);
     assert(frozen.exploration.guide&&frozen.exploration.map&&frozen.exploration.remaining>0);
     await k.press('Space');await k.down('a');await step(35);await k.up('a');
     assert.deepEqual(await step(1),frozen);
     if(touch)await click('[data-map]');else await k.press('Escape');
     assert(!(await step(1)).exploration.map);
     if(mode==='classic'){
       await k.down('d');
       const xs=await p.evaluate(hz=>{
         const ctx=document.querySelector('.coupon-field').getContext('2d'),fill=ctx.fill;
         let x;const samples=[];
         ctx.fill=function(...args){if(this.fillStyle==='#fa553e')x=this.getTransform().e;return fill.apply(this,args)};
         try{
           for(let i=0;i<hz*.30;i++){advanceTime(1000/hz);samples.push(x)}
         }finally{ctx.fill=fill}
         return samples;
       },rate);
       assert(xs.at(-1)>xs[0]);
       assert(xs.every((v,i)=>Number.isFinite(v)&&(!i||v>=xs[i-1]-.001)),'unexpected backwards step');
       const wall=await step(60);await k.up('d');
       assert.equal(wall.impacts,1);assert.equal(wall.wall,1);assert(wall.ground);
       await k.press('Space');await step(6);await k.press('Space');
       const kick=await step(3);assert.equal(kick.wallJumps,1);assert(kick.vx<0);
       await click('[data-reset]');assert.equal((await step(1)).x,start.x);
       console.log(rate+'Hz, '+width+' × '+height+': '+xs.length+' samples, no reverse steps');
     }
     if(touch)await click('[data-maze-key=jump]');else await k.press('Space');
     const up=await step(12);assert(up.y<start.y);assert.equal(up.bounces,mode==='spring'?1:0);
     await k.press('Space');await step(2);await k.press('Space');
     const twice=await step(3);assert.equal(twice.doubleJumps,1);assert.equal(twice.airJump,0);
     await k.down('j');const hit=await step(3);assert(hit.blades.hand);await k.up('j');
     if(mode==='classic'){
       await step(62);const landing=await step(1);assert.equal(landing.safe.y,38*44);
       await k.press('s');const fall=await step(40);assert(fall.rescue);
       await click('[data-rescue]');const back=await step(2);
       assert.equal(back.y,landing.safe.y);assert(!back.rescue&&!back.saved);
       assert.equal(back.exploration.best,landing.exploration.best);
     }
     await click('[data-switch-maze]');assert(await p.locator('.coupon-login').isVisible());
   }
   assert.deepEqual(errors,[]);
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
 for(const args of [[1280,720,120],[1280,720,60],[390,844,90],[844,390,144],[320,568,120]])await run(b,...args)
}finally{await b.close()}})();
