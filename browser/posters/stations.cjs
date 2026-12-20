const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {mkdir,writeFile}=require('node:fs/promises');
const assert=require('node:assert/strict');
const dest=resolve(__dirname,'../../output/海报/点击之外/跨站篇/实机画面');
const base=pathToFileURL(resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  await mkdir(dest,{recursive:true});
  for(const hash of ['hotrank','level2','level3','liveboss','feishu','offline']){
   const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   if(hash==='feishu')await p.addInitScript(()=>localStorage.setItem('200ok.plugin.trex-heart.v1','1'));
   await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
   await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
   await p.goto(base+'#'+hash);
   await p.clock.runFor(1320);
   if(hash==='level3'){
     await p.locator('[data-ask="0"]').dispatchEvent('click');
     await p.keyboard.press('k');
     await p.clock.runFor(2150);
   }
   const s=await p.evaluate(()=>JSON.parse(render_game_to_text()));
   console.log(hash,s.page,s.mode,s.phase,errors);
   assert.deepEqual(errors,[]);
   await p.screenshot({path:resolve(dest,hash+'.png')});
   if(hash==='offline'){
     const mask=await p.evaluate(()=>dinoMask.toDataURL().split(',')[1]);
     await writeFile(resolve(dest,'dino.png'),Buffer.from(mask,'base64'));
   }
   await p.close();
  }
 }finally{await browser.close()}
})();
