const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const root=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:root.startsWith('file:')});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
 await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
 await p.goto(root+'#hotrank');
 let s;
 const step=async n=>{s=await p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n)};
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'pressure-'+name+'.png')})};
 const move=async(x,y)=>{const v=s.viewport;await p.mouse.move(v.x+x*v.sx,v.y+y*v.sy)};
 await step(68);
 assert.equal(s.scene.enemies.filter(m=>!m.enter).length,8);
 assert.equal(new Set(s.scene.enemies.map(m=>m.mark)).size,8);
 await move(74,110);await p.mouse.down({button:'right'});await step(5);
 assert(s.bullets.some(a=>a.owner==='p'&&a.vy<-700));
 await move(500,530);await step(23);
 assert(s.bullets.some(a=>a.owner==='p'&&a.vx>700));
 await shot('wave');await move(70,98);await step(50);await p.mouse.up({button:'right'});
 const count=s.scene.wave.casts;assert(count>=4);assert(s.scene.wave.held);
 await step(30);assert.equal(count,s.scene.wave.casts);assert(!s.scene.wave.held);
 assert(s.scene.cache>=22);
 await p.keyboard.press('r');await step(65);
 const btn=s.buttons.find(b=>b.id==='reduce');await move(btn.x+40,btn.y+15);
 await p.mouse.click(s.viewport.x+(btn.x+40)*s.viewport.sx,s.viewport.y+(btn.y+15)*s.viewport.sy,{clickCount:2});
 await step(67);assert(!s.scene.rumorAlive);await shot('telegraph');
 let max=0;
 for(let i=0;i<60;i++){
   await step(8);
   if(s.scene.barrage.banners.length>max){max=s.scene.barrage.banners.length;await shot('barrage')}
 }
 assert(max>=3);assert(s.scene.barrage.cycle>=2);
 assert.deepEqual(errors,[]);
 console.log('Hot Rank: 8 enemies, held fire, retarget, release, cache and overlapping volleys OK',count,max);
 }finally{await b.close()}
})();
