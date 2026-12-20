// Compare action state from the same inputs in the integrated game and portable copies.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const file=name=>pathToFileURL(path.resolve(__dirname,'../..',name+'.html')).href;
const root=process.env.GAME_URL||file('prologue');
async function test(browser,name,url){
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
 await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
 if(name==='feishu')await p.addInitScript(()=>localStorage.setItem('200ok.plugin.trex-heart.v1','1'));
 await p.goto(url);
 const read=async ms=>{
  await p.clock.runFor(ms);
  const s=await p.evaluate(()=>JSON.parse(render_game_to_text()));
  const actor=s.news?.actor||s.player;
  return {pose:actor?.pose||s.pose,fx:actor?.effects||s.effects||s.wave,stage:s.stage||s.page};
 };
 const shot=async phase=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+phase+'.png'})};
 const k=p.keyboard;
 await read(650);
 await k.press('j');const slash=await read(88);
 await shot('slash');
 await read(480);
 await k.press('k');const wave=await read(103);
 await shot('wave');
 console.log(name,slash.stage,slash.pose,slash.fx?.arcs,wave.pose,wave.fx?.flying,errors.slice(0,2));
 await p.close();
 return {name,slash,wave,errors}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const results=[];
  for(const h of ['','tutorial','waterfall','toutiao','doubao','level1','hotrank','level2','level3','level4','offline','feishu']){
   if(process.argv[2]&&!process.argv.slice(2).includes(h||'home'))continue;
   results.push(await test(b,h||'home',root+'#'+(h||'google')))
  }
  if(!process.argv[2])for(const n of ['200 OK·主线','序章·输入框劫持','序章·瀑布迷宫','正义的群殴','抖音·无限刷屏机'])
    results.push(await test(b,n,file(n)+(n==='200 OK·主线'?'#google':'')));
  for(const {name,slash,wave,errors} of results){
   assert.deepEqual(errors,[],name);
   assert.match(slash.pose||'',/^slash/,name);
   assert(slash.fx.arcs>0,name);
   if(name==='offline'){assert.equal(wave.fx.flying,0);continue}
   assert.equal(wave.pose,'castWave',name);
   assert(wave.fx.flying+wave.fx.fading>0,name);
  }
 }finally{await b.close()}
})();
