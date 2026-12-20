// Real keyboard and touch input. No writes to the simulation or save.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const url=process.env.NIGHTURL||pathToFileURL(path.resolve(__dirname,'../../断网·长夜.html')).href;
const step=(p,n)=>p.evaluate(n=>{advanceTime(n*1000/60);return JSON.parse(render_game_to_text())},n);
async function shot(p,key){
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'night-'+key+'.png')});
}
async function runNight(p,{record,miss=false}={}){
  const k=p.keyboard,held=new Set(),moves=new Set(),seen=new Set(),phases=new Set();
  const press=async(code,on)=>{
    if(held.has(code)===on)return;
    if(on){held.add(code);await k.down(code)}
    else{held.delete(code);await k.up(code)}
  };
  const capture=async id=>{if(!seen.has(id)){seen.add(id);await shot(p,id)}};
  let s=await step(p,0),number=0,last='',t=0,missed=false;
  assert.equal(s.mode,'longnight');assert.equal(s.duel.mode,'ready');
  await capture('ready');
  await k.press('Enter');s=await step(p,0);
  while(s.duel&&s.duel.mode==='live'&&t<60*960){
    const a=s.duel,q=s.player,d=s.dino,dx=d.x-q.x,dist=Math.abs(dx);
    assert(a.stamina>=0&&a.stamina<=100&&a.posture>=0&&a.posture<=a.maxPosture);
    assert(a.bossHP>=a.bossMax*(3-a.phase)/3);
    if(!phases.has(a.phase)){
      console.log('Stage',a.phase,a.place,a.elapsed.toFixed(2)+'s',a.bossHP,'HP');
      phases.add(a.phase);
    }
    if(a.action==='tell'&&last!=='tell'){number++;moves.add(a.move)}
    last=a.action;
    if(a.action==='tell'&&a.remaining<17)await capture('cue-'+a.move);
    if(a.action==='attack'&&a.targets.length)await capture('hit-'+a.move);
    if(a.action==='rest')await capture('field-'+a.phase);
    if(a.action==='execute'&&a.frames>=23)await capture('finish-'+a.phase);
    if(a.action==='broken')await capture('broken');
    if(a.parries&&q.inv>=14)await capture('parry');
    if(q.roll)await capture('roll');
    const attackTime=a.action==='attack'||a.action==='tell',early=number%8===0;
    const guard=attackTime&&a.answer==='guard'&&(early?(a.action==='attack'||a.remaining<24):a.cue>=3);
    const jump=attackTime&&a.answer==='jump'&&a.cue>=2&&!q.roll&&q.h<33;
    const roll=attackTime&&a.answer==='move'&&a.cue>=5&&!q.roll;
    const strike=a.action==='rest'||a.action==='approach';
    let walk=0,attack=false,wave=false,drink=false,execute=false;
    if(['execute','change'].includes(a.action)){
      held.clear();
    }else if(a.action==='broken'){
      if(miss&&!missed){
        await press('j',false);await press('k',false);await press('l',false);
        const n=a.remaining+a.freeze+11;
        s=await step(p,n);t+=n;
        assert(s.duel.posture>0&&s.duel.bossHP===a.bossHP);
        missed=true;continue;
      }
      if(a.canExecute)execute=true;else walk=Math.sign(dx);
    }else if(strike){
      walk=dist>76?Math.sign(dx):0;
      if(a.hp<7&&a.flasks&&a.action==='rest'&&a.remaining>54&&!q.castFrames)drink=true;
      else if(a.stamina>23||q.castFrames){
        if(dist<124)attack=true;
        else if(dist>293&&a.stamina>70)wave=true;
      }
    }
    if(execute)await k.press('e');
    await press('d',walk>0);await press('a',walk<0);
    await press('j',attack);await press('k',wave);await press('l',guard);
    if(drink)await k.press('q');if(jump)await k.press('Space');if(roll)await k.press('Shift');
    const n=a.cue||a.action==='attack'?3:7;
    if(record)record({t,n,walk,attack,wave,guard,drink,jump,roll,execute,clear:['execute','change'].includes(a.action)});
    s=await step(p,n);t+=n;
  }
  for(const key of held)await k.up(key);
  const a=s.duel||s.nightResult;
  console.log('Long night',s.mode,a.mode,a.elapsed.toFixed(2)+'s',a.hp,'life',a.parries,'parries',a.blocks,'blocks',a.dodges,'rolls',a.heals,'heals',a.hurt,'damage',a.executions,'executions',moves.size,'moves');
  assert.equal(s.mode,'farewell');assert.equal(a.mode,'won');assert.equal(a.bossHP,0);
  assert(!miss||missed);assert.deepEqual([...phases],[1,2,3]);assert.equal(moves.size,13);
  assert(a.parries>6&&a.blocks>1&&a.dodges>1&&a.executions>=9);
  assert(a.phaseTimes.every((v,i)=>v-(a.phaseTimes[i-1]||0)>115));
  assert(a.elapsed>520&&a.elapsed<690);
  await step(p,174);await k.press('Space');s=await step(p,33);
  if(s.mode==='farewell'){await k.press('j');s=await step(p,24)}
  assert.equal(s.mode,'reconnect');assert(s.reward);s=await step(p,205);
  assert.equal(s.mode,'feishu');assert.equal(s.perks.speed,1.15);
  console.log('Farewell, reconnect, heart and Feishu OK');
  return a;
}
module.exports=runNight;
if(require.main===module)(async()=>{
  const browser=await chromium.launch({channel:'chrome'}),logs=[];
  try{
    async function open(touch=false){
      const p=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:720},isMobile:touch,hasTouch:touch,offline:url.startsWith('file:')});
      p.on('pageerror',e=>logs.push(e.stack));
      await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
      await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
      await p.goto(url);
      return p;
    }
    const p=await open(),trace=[];
    await runNight(p,{record:process.env.TRACE?x=>trace.push(x):null,miss:!!process.env.MISS});
    if(process.env.TRACE)require('node:fs').writeFileSync(process.env.TRACE,JSON.stringify(trace));
    const q=await open(true);
    let s=await step(q,90);
    assert.equal(s.duel.mode,'ready');assert.equal(s.duel.elapsed,0);
    const touch=async key=>{
      const b=s.nightControls.find(b=>b.id===key);assert(b,key);
      await q.touchscreen.tap(b.x+(b.w||0)/2,b.y+(b.h||0)/2);
    };
    await touch('enter');s=await step(q,150);
    for(let i=0;i<29&&!s.duel.cue;i++)s=await step(q,1);
    await touch('guard');s=await step(q,20);
    assert.equal(s.duel.parries,1);assert.equal(s.hp,s.duel.maxHP);
    await shot(q,'mobile');await touch('pause');s=await step(q,0);
    assert.equal(s.duel.mode,'paused');assert.equal((await step(q,320)).clock,s.clock);
    await touch('pause');s=await step(q,10);
    assert.equal(s.duel.mode,'live');
    for(let i=0;i<15&&s.hp>0;i++)s=await step(q,360);
    assert.equal(s.duel.mode,'lost');await step(q,35);
    await touch('restart');s=await step(q,1);
    assert.equal(s.duel.mode,'ready');assert.equal(s.hp,s.duel.maxHP);
    assert.equal(s.duel.attempts,2);
    assert.deepEqual(logs,[]);
    console.log('Mobile counter, pause, defeat and retry OK');
  }finally{await browser.close()}
})();
