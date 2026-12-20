// Timed 60 Hz replay. Only the same keyboard/touch inputs that the player has.
// No health writes, phase jumps, time skips or private level controls.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const root=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
const step=(p,n)=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
async function snap(p,name){
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'marshal-'+name+'.png')});
}
async function runMarshal(p,{miss=false,collect=null}={}){
  const k=p.keyboard;
  const held=new Set(),arenas=new Set(),seen=new Set(),moves=new Set();
  const hold=async(key,want)=>{
    if(held.has(key)===want)return;
    if(want){await k.down(key);held.add(key)}else{await k.up(key);held.delete(key)}
  };
  const mark=async name=>{
    if(!seen.has(name)){seen.add(name);await snap(p,name)}
  };
  let s=await step(p,0);
  assert.equal(s.station,2);assert.equal(s.phase,'ready');
  assert.equal(s.scene.marshal.phase,1);assert.equal(s.scene.marshal.executions,0);
  const startLife=s.enemy.hp;
  await k.press('s');s=await step(p,30);
  let frames=30,lastMode='',number=0,missed=false,execs=0;
  const times={};
  for(;frames<60*520&&s.phase==='live';){
    const m=s.scene.marshal,h=s.player,b=s.enemy,d=b.x-h.x,dist=Math.abs(d);
    if(!arenas.has(m.arena)){
      times[m.arena]=frames/60;
      console.log(m.arena,Math.round(frames/60)+'s','boss HP',b.hp);
    }
    arenas.add(m.arena);
    if(m.state==='tell'&&lastMode!=='tell'){number++;moves.add(m.move)}
    lastMode=m.state;
    if(m.phase===1)assert(b.hp>=startLife/2);
    if(m.phase===2)assert(b.hp<=startLife/2);
    assert(m.posture>=0&&m.posture<=m.maxPosture);
    if(!m.interlude)await mark(m.arena);
    if(m.state==='tell'&&m.remaining<.22)await mark('tell-'+m.move);
    if(m.state==='attack')await mark('strike-'+m.move);
    if(m.state==='counter')await mark('counter');
    if(m.interlude==='finish'&&m.executions>execs){
      execs=m.executions;
      await mark('finish-'+(execs%3));
    }
    const warning=m.state==='tell',attacking=m.state==='attack';
    let shield=false,walk=0,cut=false,shoot=false,jump=false,drop=false,execute=false;
    if(m.interlude){
      held.clear();
    }else if(m.state==='broken'){
      assert.equal(m.posture,0);
      await mark('broken');
      if(miss&&!missed){
        const hp=s.enemy.hp;
        await k.up('j');await k.up('k');held.delete('j');held.delete('k');
        const n=Math.ceil((m.remaining+.4)*60);
        s=await step(p,n);frames+=n;
        assert.equal(s.enemy.hp,hp);assert(s.scene.marshal.posture>0);
        missed=true;continue;
      }
      execute=m.canExecute;
      if(!execute){
        walk=dist>79?Math.sign(d):0;
        jump=h.y-b.y>80&&!!h.on;drop=b.y-h.y>61&&!!h.on;
      }
    }else{
      const projectile=s.bullets.some(o=>o.owner==='e'&&Math.hypot(o.x-h.x,o.y+32-h.y)<116);
      if(m.blockable&&(warning||attacking||projectile)){
        const when=number%4===0?.38:.11;
        shield=warning&&m.remaining<when||attacking||projectile;
      }
      if(!m.blockable){
        if(m.move==='brake')jump=!!h.on&&attacking&&m.remaining<.85&&m.remaining>.60;
        if(m.move==='prism')walk=warning&&m.remaining<.48&&Math.abs(m.aim.x-h.x)<103?(h.x<650?1:-1):0;
        if(m.move==='overtake')jump=!!h.on&&attacking&&m.car<h.x&&h.x-m.car<370;
      }
      if(!(shield||jump||walk)){
        const chase=['counter','recover','approach'].includes(m.state);
        if(chase&&dist>71)walk=Math.sign(d);
        if(b.y>h.y+58&&h.on)drop=true;
        if(b.y<h.y-78&&h.on&&chase)jump=true;
        if((!warning&&!attacking)||warning&&m.remaining>.4){
          if(dist>117)shoot=true;else cut=true;
        }
      }
      if(m.arena==='gallery'&&h.on&&h.on!=='floor')drop=true;
    }
    await hold('a',walk<0);await hold('d',walk>0);await hold('l',shield);
    await hold('k',shoot);await hold('j',cut);
    if(execute)await k.press('e');
    if(drop)await k.press('s');if(jump)await k.press('Space');
    const n=warning&&m.remaining<.3?3:attacking?4:8;
    if(collect)await collect({frames,n,walk,shield,shoot,cut,jump,drop,execute,state:m.state,move:m.move,arena:m.arena,interlude:m.interlude});
    s=await step(p,n);frames+=n;
  }
  for(const key of held)await k.up(key);
  const m=s.scene.marshal;
  console.log('Marshal',s.phase,(frames/60).toFixed(2)+'s',m.executions,'executions',m.parries,'counters',m.blocks,'blocks',m.hurt,'hits',moves.size,'moves');
  assert.equal(s.phase,'won');assert.equal(s.enemy.hp,0);assert(s.player.hp>0);
  assert.deepEqual([...arenas],['gallery','track','summit','snow']);
  assert(moves.size>=10&&m.executions>6&&m.parries>2&&m.blocks>0);
  assert(missed||!miss);
  assert(frames>=60*235&&frames<=60*380,'mixed play should take around five minutes');
  assert(times.summit>95&&frames/60-times.summit>100,'both phases must see real combat');
  return s;
}
module.exports=runMarshal;
if(require.main===module)(async()=>{
  const b=await chromium.launch({channel:'chrome'}),errors=[];
  try{
    const page=async(touch=false)=>{
      const p=await b.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:720},
        hasTouch:touch,isMobile:touch,offline:root.startsWith('file:')});
      p.on('pageerror',e=>errors.push(e.message));
      await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
      await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
      return p;
    };
    const p=await page();await p.goto(root+'#marshal');
    await runMarshal(p,{miss:true});
    assert.equal((await step(p,376)).station,3);
    const q=await page(true);await q.goto(root+'#saloon');
    let s=await step(q,0);
    assert.equal(s.scene.marshal.phase,2);
    const shield=q.locator('[data-move=guard]');
    await shield.tap();
    s=await step(q,130);assert.equal(s.scene.marshal.state,'tell');
    await shield.tap();
    s=await step(q,30);
    assert.equal(s.scene.marshal.parries,1);assert.equal(s.player.hp,12);
    assert(s.scene.marshal.posture<s.scene.marshal.maxPosture);
    await snap(q,'mobile');
    for(let i=0;i<14&&s.phase!=='lost';i++)s=await step(q,600);
    assert.equal(s.phase,'lost');await step(q,72);
    await q.locator('[data-run=continue]').tap();
    s=await step(q,1);assert.equal(s.phase,'ready');assert.equal(s.scene.marshal.phase,2);
    assert.equal(s.scene.marshal.arena,'summit');
    assert.equal(s.enemy.hp,s.enemy.max/2);assert.equal(s.player.hp,s.player.max);
    assert.deepEqual(errors,[]);console.log('Touch counter, loss and phase 2 retry OK');
  }finally{await b.close()}
})();
