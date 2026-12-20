const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const path=require('node:path');
const file=pathToFileURL(path.resolve(__dirname,'../../序章·瀑布迷宫.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});const errors=[];
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(file);
 await p.evaluate(()=>{manual=true;reset()});
 const logs=await p.evaluate(()=>{
  const logs=[];
  const check=(v,msg)=>{if(!v)throw new Error(msg+' / '+JSON.stringify([player,level.stage]));logs.push(msg)};
  const key=(code,down=true)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
  const frames=n=>simulate(1000*n/60);
  const press=(code,n=1)=>{key(code);frames(n);key(code,false)};
  const go=x=>{
   const right=x>player.x,k=right?'KeyD':'KeyA';
   key(k);
   for(let j=0;j<300&&(right?player.x<x:player.x>x);j++)simulate(1000/60);
   key(k,false);frames(6);
  };
  frames(240);check(level.stage==='approach','no timer auto-start');
  go(W*.435-76);frames(26);for(let i=0;i<3;i++)press('KeyJ',16);
  check(level.pack.length===2&&player.cache===3,'three hits release one pair');
  function patrol(x){
   swarmStart();player.x=x;
   const track=[];
   for(let j=0;j<32;j++){
    frames(10);track.push(level.pack.map(b=>[b.x,b.dir]));
   }
   return track
  }
  const left=patrol(35),right=patrol(W-35);
  check(JSON.stringify(left)===JSON.stringify(right),'no player tracking');
  check(left.some(row=>row[0][1]===-1&&row[1][1]===1),'both turn around');
  swarmStart();
  let cleared=0;
  canvas.addEventListener('swarm-clear',()=>cleared++);
  for(let wave=1;wave<=3;wave++){
   check(level.pair===wave&&level.pack.filter(b=>b.hp).length===2,'pair '+wave);
   for(let j=0;j<110&&level.pack.some(b=>b.hp);j++){
    const b=level.pack.find(b=>b.hp&&Math.abs(b.x-player.x)<85);
    if(b){
     canvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,clientX:b.x,clientY:610}));
     frames(15)
    }else frames(8)
   }
   check(!level.pack.some(b=>b.hp),'cleared pair '+wave);
   if(wave<3)frames(level.nextPair+2)
  }
  check(cleared===1,'three pairs complete once');
  const base=layout.floor;
  press('Space',23);
  check(Math.abs(base-player.y-geometry().jump)<.01&&player.y>layout.searchTop,'reduced jump apex');
  press('Space',42);check(level.misses===1&&player.on==='floor','no free second jump');
  for(let i=0;i<3;i++){press('Space',22);key('KeyS');press('KeyJ',2);key('KeyS',false);frames(38)}
  check(level.misses===4&&level.ad.alive&&!level.adPogo&&surfaces().length===2,'missed dives give no extra ledge');
  go(level.ad.x-8);press('Space',23);key('KeyS');press('KeyJ',2);key('KeyS',false);frames(42);
  check(level.adPogo&&level.stage==='lock'&&player.on==='search','dive on the ad to reach search');
  press('KeyJ',15);press('KeyJ',42);check(level.stage==='links','chain and typing');
  press('Space',38);check(player.on==='link1','jump to row 1');
  press('KeyS',20);check(player.on==='link2'&&level.popup>0,'row 2 bubble');
  press('KeyF',1);check(level.stage==='links','row 2 rejects confirm');
  press('KeyS',20);check(player.on==='link3','row 3');
  press('KeyE');check(level.stage==='links','row 3 locked');
  press('Space',38);press('Space',38);check(player.on==='link1','recover to link');
  press('KeyF',1);check(level.stage==='reflow','F');
  frames(46);check(level.stage==='reflow','still loading frame 47');
  frames(1);check(level.stage==='airdrop','airdrop at frame 48');
  frames(34);check(level.stage==='feed','entered');
  reset();check(unlocked,'unlock saved');
  navAction(W/2,toolbar().dy);check(level.stage==='feed','address shortcut');
  navAction(57,18);check(level.stage==='approach','new tab reset');
  navAction(toolbar().tx+toolbar().tw+22,16);check(level.stage==='feed','tab shortcut');
  reset();swarmStart();for(let i=0;i<6;i++){damage(0);frames(80)}check(player.hp===1,'one-life protection');
  reset();level.stage='links';player.x=W*.5;player.y=layout.searchTop;player.on='search';
  key('KeyS');press('KeyJ',8);key('KeyS',false);check(level.stage==='reflow','slam confirms');
  return logs
 });
 assert.deepEqual(errors,[]);console.log(logs.length,'tutorial checkpoints passed');
 }finally{await b.close()}
})();
