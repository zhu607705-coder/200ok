// Standalone controls poster. Capture only gameplay, never the browser chrome.
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {readFile,writeFile,mkdir}=require('node:fs/promises');
const assert=require('node:assert/strict');
const dest=resolve(__dirname,'../../output/海报/点击之外/玩法篇');
const base=pathToFileURL(resolve(__dirname,'../../prologue.html')).href;

(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  const step=ms=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text())},ms);
  const photos={};
  for(const [move,key,ms] of [['jump','Space',117],['strike','j',92]]){
    await p.goto(base);
    await p.reload();
    await step(650);
    if(move==='jump')await p.keyboard.down('d');
    await p.keyboard.press(key);
    const s=await step(ms);
    if(move==='jump')await p.keyboard.up('d');
    console.log(move,s.pose,s.player.x,s.player.y);
    assert.match(s.pose,move==='jump'?/^jump/:/^slash/);
    // Use the regular in-game draw functions at print resolution, preserving the
    // weapon arc, native glyphs and original pose around the player's feet.
    photos[move]=await p.evaluate(()=>{
      c.save();
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
      c.translate(700,950);c.scale(8,8);c.translate(-player.x,-player.y);
      tabCursor.render(c,actorScale());drawSword();c.restore();
      const frame=document.createElement('canvas');frame.width=1600;frame.height=1440;
      frame.getContext('2d').drawImage(canvas,0,0);
      return frame.toDataURL();
    });
  }
  await p.goto(base+'#hotrank');await p.reload();
  let s=await step(0);
  const bridge=()=>s.platforms.find(b=>b.id==='bridge-1');
  const v=s.viewport,button=s.buttons.find(b=>b.id==='expand-1');
  const clip=async()=> 'data:image/png;base64,'+(await p.screenshot({clip:{
    x:v.x+bridge().x*v.sx,y:v.y+bridge().y*v.sy,width:bridge().w*v.sx,height:88*v.sy
  }})).toString('base64');
  const old=bridge().w;photos.before=await clip();
  await p.mouse.click(v.x+(button.x+button.w/2)*v.sx,v.y+(button.y+button.h/2)*v.sy);
  await p.mouse.move(10,10);
  s=await step(380);assert(bridge().w>old);
  // Load the news photo on the expanded card before the next canvas draw.
  await p.waitForLoadState('networkidle');
  s=await step(50);
  console.log('Bridge width',old,bridge().w);
  photos.after=await clip();
  await p.keyboard.press('k');s=await step(80);assert(s.scene.wave.casts>0);
  assert.deepEqual(errors,[]);
  const page=await browser.newPage();
  await page.setContent('<!doctype html><html lang="zh-CN"><body><canvas></canvas></body></html>');
  const files=['../pointers.js','../art.js','../route/marks.js','lettering.js','how-to.js'];
  const code=await Promise.all(files.map(n=>readFile(resolve(__dirname,n),'utf8')));
  await page.evaluate(s=>{(0,eval)(s)},code.join('\n'));
  const png=await page.evaluate(async photos=>{
    const shots={};
    for(const [name,src] of Object.entries(photos)){
      const img=new Image();img.src=src;await img.decode();shots[name]=img;
    }
    return renderGuide(shots);
  },photos);
  await mkdir(dest,{recursive:true});
  await writeFile(resolve(dest,'点击之外 · 玩法篇.png'),Buffer.from(png,'base64'));
 }finally{await browser.close()}
})();
