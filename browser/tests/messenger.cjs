// Local epilogue: lock, reconnect, chat focus, per-thread state, and real platform landings.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
const key='200ok.plugin.trex-heart.v1';
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height] of [[1440,900],[390,844],[844,390]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<1000,offline:true});
   p.setDefaultTimeout(3200);
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+name+'.png')})};
   const step=n=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
   const k=p.keyboard;
   const click=id=>p.locator('[data-fs="'+id+'"]').first().click();
   const inbox=async()=>{if(width<=740)await click('back')};
   await p.goto(url+'#feishu');
   assert.equal((await step(1)).mode,'intro');
   assert.equal(await p.locator('#fs-desk').count(),0);
   // Set up only the final jump of the farewell, then use the real transition.
   await p.evaluate(()=>{
    const a=valley.data;
    Object.assign(a,{stage:'farewell',age:2,friend:a.hero.x,pat:1,side:1,stop:300,
      dino:{from:300,altitude:0,face:-1,act:'sit'}});
   });
   await k.press('Space');
   assert.equal((await step(23)).mode,'reconnect');
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'1');
   let s=await step(205);
   assert.equal(s.inbox.thread,'rex');assert(!s.inbox.playing&&s.perks.immune);
   await shot('desk');
   await p.locator('.fs-card').first().click();
   assert.match(await p.locator('dialog[open]').textContent(),/83 ms/);
   await click('save');await shot('log');await k.press('Escape');
   assert.equal(await p.locator('dialog[open]').count(),0);
   const write=p.locator('.fs-write');
   await write.click();await k.type('adjkv ');await k.press('Shift+Enter');await k.insertText('再见 <HUSH>');
   assert.equal(await write.inputValue(),'adjkv \n再见 <HUSH>');
   assert.equal((await step(5)).inbox.playing,false);
   await inbox();await click('chat-team');assert.equal(await write.inputValue(),'');
   await inbox();await click('chat-rex');assert.match(await write.inputValue(),/再见/);
   await write.focus();await k.press('Enter');await step(1);
   assert.equal(await p.locator('.fs-msg.mine').count(),1);
   assert.match(await p.locator('.fs-msg.mine').textContent(),/<HUSH>/);
   assert((await step(1)).inbox.reply);
   await shot('reply');
   await click('find');await p.locator('.fs-search input').fill('直播间');
   assert.equal(await p.locator('.fs-list button').count(),1);
   await click('chat-radio');assert.equal((await step(1)).inbox.thread,'radio');
   await inbox();await click('saved');assert.equal(await p.locator('.fs-list button').count(),1);
   await p.locator('.fs-list button').click();await k.press('Escape');
   await click('nav-calendar');await click('chat-echo');assert.equal((await step(1)).inbox.thread,'echo');
   await inbox();await click('nav-doc');await p.locator('.fs-list [data-fs=heart]').click();
   assert.match(await p.locator('dialog').textContent(),/15%/);await k.press('Escape');
   await click('nav-message');await click('chat-rex');
   await p.reload();s=await step(1);
   assert.equal(s.mode,'feishu');assert(!s.inbox.reply);
   await p.locator('#fs-roam').click();
   s=await step(2);assert(s.inbox.playing);
   assert(s.platforms.some(o=>o.id.startsWith('fs-')));
   if(width!==844){
    // Walk to the center of the lowest typing bubble, then climb with real jumps.
    const goal=s.platforms.filter(o=>o.id.startsWith('typing-')).sort((a,b)=>a.h-b.h)[0];
    assert(goal,JSON.stringify(s.platforms));
    await k.down('d');await step(Math.round((goal.x-s.player.x)*60/402.5));await k.up('d');s=await step(8);
    for(let i=0;i<2&&s.player.on!==goal.id;i++){
     await k.press('Space');await step(18);await k.press('Space');s=await step(48);
    }
    assert.equal(s.player.on,goal.id);
    await shot('roam');await k.press('j');assert((await step(6)).effects.arcs>0);
   }
   await k.press('Escape');s=await step(1);assert(!s.inbox.playing);
   if(width!==844){await click('yes');assert((await step(1)).inbox.reply)}
   await k.press('Escape');await step(1);
   assert.equal(await p.locator('#fs-desk,#fs-roam,canvas.fs-playing').count(),0);
   assert.deepEqual(errors,[]);await p.close();
   console.log(width,height,'OK');
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
