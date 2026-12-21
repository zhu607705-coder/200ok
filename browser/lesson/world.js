'use strict';
const dt=1/60, TAU=Math.PI*2, charging=null, boss=null;
const actorScale=()=>layout.scale;
const bladePose=()=>({face:player.face});
const dropRadius=()=>layout.radius;
const sat=v=>clamp(v,0,1), smooth=v=>sat(v)**2*(3-2*sat(v));
const easeOut=v=>1-(1-sat(v))**3, lerp=(a,b,f)=>a+(b-a)*f;
const inRect=(x,y,r)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
const STORAGE='200-ok.tutorial.toutiao.v1';
let player,level,hover=null,gameTime=0,tiles=[],clock=0,journey=0,unlocked=false;
let audio=null;
try{unlocked=localStorage.getItem(STORAGE)==='1'}catch{}
function dispatch(name,data={}){
 canvas.dispatchEvent(new CustomEvent(name,{detail:data}))
}
function tone(from,to,length,delay=0,volume=.065,type='triangle'){
 if(!audio||audio.state==='closed')return;
 const at=audio.currentTime+delay,o=audio.createOscillator(),gain=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.004);
 gain.gain.exponentialRampToValueAtTime(.0001,at+length);
 o.connect(gain).connect(audio.destination);o.start(at);o.stop(at+length);
}
function clickSound(delay=0){
 tone(1570,550,.043,delay,.085,'triangle');
 tone(370,280,.053,delay+.008,.065,'sine')
}
function chime(){tone(1140,1190,.26,0,.1,'sine');tone(1750,1780,.34,.038,.058,'sine')}
function geometry(){
 const s=layout.scale,b=layout.searchTop,gap=layout.floor-b;
 const rowH=Math.min(67*s+3,(gap-layout.searchHeight-10)/3.4);
 const base=b+layout.searchHeight+12*s;
 const adX=W*.565,adY=layout.floor-Math.max(116*s,gap*.36);
 return {gap,s,base,rowH,adX,adY,bugX:W*.435,trigger:Math.max(.21*W,.435*W-148*s),
   // Clear the moving ad by a short, consistent margin even on tall displays.
   reach:95*s,jump:layout.floor-adY+38*s,step:Math.min(132*s,(layout.floor-layout.shell)*.24)}
}
function configure(){
 layout=measurePage();
 if(pixel<2){pixel=2;canvas.width=W*pixel;canvas.height=H*pixel}
 const touch=navigator.maxTouchPoints>0||W<570;
 layout.touch=touch;
 layout.scale=Math.max(.47,layout.scale);
 layout.floor=H-(touch?(layout.short?55:78):layout.short?41:62)-phoneGlass.bottom();
 const s=layout.scale;
 // Reserve a legible landing area on short landscape screens.
 layout.searchTop=Math.min(layout.searchTop,layout.floor-202*s);
 const delta=layout.searchTop-(layout.logoY+92*layout.logoScale+38*s);
 layout.anchors.forEach(t=>{
   if(t.id<=5||t.id>=12&&t.id<=14)t.y+=delta;
 });
 tiles=layout.anchors.map(a=>({...a,phase:'attached',spin:0}));
}
function reset(){
 clearInput();clock=gameTime=0;
 player={x:Math.max(28,W*.092),y:layout.floor,vx:0,vy:0,face:1,on:'floor',hp:5,cache:0,inv:0,
  cast:0,dive:false,push:0,jumpBuffer:0,coyote:0,swing:0,hit:false,drop:null,falling:false};
 const {bugX,adX,adY}=geometry();
 level={stage:'approach',hatTicks:0,picked:false,coolHat:0,flight:0,intro:0,age:0,stop:0,bug:{x:bugX,y:layout.floor,hp:3,dir:-1,flash:0,hurt:0},
  ad:{x:adX,y:adY,alive:true},pack:[],packAge:0,pair:0,nextPair:0,slashId:0,attempt:false,misses:0,lock:2,adPogo:false,chainFlash:0,
  particles:[],fragments:[],popup:0,healthGlow:0,cacheGlow:0,feed:null,tip:'',tipTime:0,finished:false};
 tabCursor.init();
}
function setStage(name){level.stage=name;level.age=0;dispatch('stage-change',{stage:name,clock})}
function hint(text,n=95){level.tip=text;level.tipTime=n}
function resizeGame(){
 const old=layout,ow=W,oldGeom=old&&geometry();
 clearInput();configure();
 if(!old)return reset();
 const p=player,L=level,m=geometry();
 p.x*=W/ow;p.vx=p.vy=p.push=0;
 L.ad.x=m.adX;L.ad.y=m.adY;
 L.bug.x=clamp(L.bug.x*W/ow,m.bugX-26*m.s,m.bugX+26*m.s);
 L.bug.y=layout.floor;
 for(const b of L.pack){b.x*=W/ow;b.y=layout.floor}
 if(L.feed)resizeFeed(old,oldGeom);
 const top=surfaces().find(a=>a.id===p.on);
 if(top){p.y=top.y;p.x=clamp(p.x,top.x-top.w/2,top.x+top.w/2)}
 else if(!L.feed)p.y=layout.floor-(old.floor-p.y)*m.gap/oldGeom.gap;
 L.particles=[];L.fragments=[];tabCursor.init();
}
function burst(x,y,tint,n=14){
 for(let j=0;j<n;j++){
  const a=TAU*j/n+Math.random()*.44,v=layout.scale*(1+Math.random()*4);
  level.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,age:0,life:13+Math.random()*14,c:tint,glyph:'+x:*/;='[j%7]})
 }
}
function fracture(kind,x,y){level.fragments.push({kind,x,y,age:0});burst(x,y,kind==='ad'?'#ea394b':'#7641c4')}
function tickFx(){
 const L=level;
 for(const v of L.particles){v.x+=v.vx;v.y+=v.vy;v.vy+=.17;v.age++}
 L.particles=L.particles.filter(v=>v.age<v.life);
 L.fragments=L.fragments.filter(v=>++v.age<48);
 for(const key of ['popup','healthGlow','cacheGlow','tipTime','chainFlash'])if(L[key])L[key]--;
}
function surfaces(){
 const {floor,width,searchTop}=layout,m=geometry(),L=level;
 if(L.feed)return feedSurfaces();
 const list=[{id:'floor',x:W/2,y:floor,w:W},{id:'search',x:W/2,y:searchTop,w:width-layout.searchHeight*.5}];
 if(L.stage==='links')for(let i=0;i<3;i++)list.push({id:'link'+(i+1),x:W/2,y:m.base+i*m.rowH,w:width-24});
 return list;
}
function trigger(){
 const L=level;
 setStage('combat');
 L.attempt=player.on===null;
 tone(230,112,.18);tone(390,145,.18,.13);
 L.bug.y=L.ad.y=layout.searchTop+layout.searchHeight*.6
}
function swarmStart(){
 reset();player.x=W/2;trigger();level.age=31;level.intro=1;level.bug.hp=0;
 level.ad.y=geometry().adY;releasePack();tabCursor.init();
}
function jumpHeight(){
 const m=geometry(),p=player;
 if(level.feed)return m.step*1.49;
 if(p.on==='floor'&&['lock','typing','links'].includes(level.stage))return m.gap+21*m.s;
 if(p.on==='search')return Math.min(96*m.s,layout.searchTop-layout.shell-75*m.s);
 if(p.on?.startsWith('link'))return m.rowH*1.37;
 return m.jump;
}
// The discrete velocity gives exactly the requested height on the apex step.
function lift(height,frames){
 const p=player;
 p.gravity=2*height/(frames*frames);
 p.vy=-p.gravity*(frames+.5);p.on=null;p.jumpBuffer=p.coyote=0;p.dive=false;
}
function drop(){
 const p=player;
 if(!p.on||p.on==='floor')return;
 p.drop=p.on;p.on=null;p.y+=2;p.vy=2;p.gravity=.62*layout.scale;p.coyote=p.jumpBuffer=0;
}
function strike(down=false,up=false,face=player.face){
 const p=player,L=level;
 if(L.stage==='reflow'||L.stage==='airdrop'||L.finished||lockedInTrain())return;
 if(down&&p.on==='search'&&L.stage==='links')drop();
 if(down&&!p.on&&!p.dive){
  queued=null;shots.cancelPose();p.bladeFace=p.face=face;
  p.dive=true;p.swing=0;p.hit=false;p.vy=Math.max(16*layout.scale,geometry().gap/19);p.jumpBuffer=0;
  tone(540,100,.12);return;
 }
 if(p.dive||p.swing>0)return;
 shots.cancelPose();
 p.swing=p.swingFrames=L.feed?feedSwingFrames:12;
 p.hit=false;p.bladeFace=p.face=face;L.slashId++;
 p.swingStyle=up?'slashUp':clock-(p.lastSlash??-100)>36||p.swingStyle!=='slash1'?'slash1':'slash2';
 p.lastSlash=clock;
 tone(up?440:670,up?890:185,L.feed?.105:.078,0,.023);
}
function damage(from,amount=1){
 const p=player;
 if(p.inv||level.finished)return;
 p.hp=Math.max(level.feed?0:1,p.hp-amount);p.inv=75;
 p.push=Math.sign(p.x-from||-1)*2.4*layout.scale;
 if(!level.feed&&p.hp===1&&!level.protection){
  level.protection=true;hint('新手保护已开启，保留最后一格血。',100);dispatch('protection');
 }
 iaido.cancel(p);level.healthGlow=17;p.hitFlash=5;
 shots.emit('hurt',p.x,p.y-30*layout.scale,Math.sign(p.x-from)||1);
 tone(230,72,.16);burst(p.x,p.y-22*layout.scale,'#d63146',8);
 if(p.hp===0){level.finished=true;level.feed.lost=true}
}
function hitBug(b,source='blade'){
 const p=player;
 b.hp=Math.max(0,b.hp-(source==='blade'&&iaido.bonus(p)===1?2:1));b.hurt=10;b.flash=2;b.hitBy=level.slashId;
 b.x=clamp(b.x+Math.sign(b.x-p.x||p.face)*5*layout.scale,16,W-16);
 const plunge=source==='dive';
 if(source!=='wave')p.impactPose=plunge?'slashDown':p.swingStyle;
 if(!p.hit)clickSound();level.stop=plunge?.062:.035;p.hit=true;
 p.cache=Math.min(3,p.cache+1);level.cacheGlow=17;
 shots.emit(plunge?'bounce':'hit',b.x,b.y-11*layout.scale,p.bladeFace||p.face,
   plunge?Math.PI/2:p.swingStyle==='slashUp'?-Math.PI/2:-.18);
 burst(b.x,b.y-11*layout.scale,'#6d44c6',9);
 if(!b.hp){if(b===level.bug)releasePack();fracture('bug',b.x,b.y-11*layout.scale);tone(680,1310,.17,.05)}
 dispatch('bug-hit',{hp:b.hp,cache:p.cache})
}
const pairCount=3, patrolScale=1.3;
function patrolRange(side){
 const near=23*layout.scale,far=Math.max(near+5,W*.42);
 return side<0?[W/2-far,W/2-near]:[W/2+near,W/2+far]
}
function releasePack(){
 const L=level;
 if(L.stage!=='combat'||L.pair>=pairCount||L.pack.some(b=>b.hp))return;
 L.pair++;L.nextPair=L.packAge=0;
 L.pack=[-1,1].map(side=>{
  const [lo,hi]=patrolRange(side);
  return {x:side<0?lo:hi,y:layout.floor,dir:-side,hp:3,side,hurt:0,flash:0,hitBy:-1}
 });
 if(L.pair===1)dispatch('swarm-start',{count:pairCount*2});
 dispatch('pair-start',{pair:L.pair,count:2})
}
function packStep(){
 const L=level;
 if(!L.pair)return;
 if(L.nextPair){
  if(--L.nextPair===0)releasePack();
  return
 }
 if(!L.pack.some(b=>b.hp))return;
 L.packAge++;
 for(const b of L.pack){
  if(!b.hp){b.flash=0;continue}
  // The patrol limits depend only on the viewport, never on the player.
  const [lo,hi]=patrolRange(b.side);
  if(!b.hurt)b.x+=b.dir*clamp((hi-lo)/150,1.25,3.7);
  if(b.x<=lo||b.x>=hi){b.x=clamp(b.x,lo,hi);b.dir=b.x===lo?1:-1}
  fightBug(b,lo,hi,true)
 }
 if(!L.pack.some(b=>b.hp)){
  if(L.pair<pairCount)L.nextPair=42;
  else{chime();hint('虫群已清除！跳到广告上方，下劈借力。',94);dispatch('swarm-clear')}
 }
}

function fightBug(b,lo,hi,swarm=false){
 const p=player,s=layout.scale;
 if(b.flash)b.flash=0;
 if(b.hurt)b.hurt--;
 if(!b.hp)return;
 if(!b.hurt&&!swarm){
  if(clock%29>5)b.x+=b.dir*.35*s;
  if(b.x<lo||b.x>hi){b.dir=b.x<lo?1:-1;b.x=clamp(b.x,lo,hi)}
 }
 const dx=b.x-p.x;
 const extra=swarm?4:0;
 const vertical=p.y>=b.y-(16+extra)*s&&p.y<=b.y+46*s;
 const reach=p.swingStyle==='slashUp'?Math.abs(dx)<35*s:dx*p.bladeFace>=-14*s&&Math.abs(dx)<=geometry().reach+iaido.bonus(p)*53*s;
 const swing=p.swing>0&&p.swing<p.swingFrames&&p.swing>=p.swingFrames-6;
 if(vertical&&swing&&b.hitBy!==level.slashId&&reach)hitBug(b);
 else if(!incognito.active()&&b.hp&&!b.hurt&&vertical&&Math.abs(dx)<(21+extra)*s)damage(b.x)
}
// Intersect the path of the feet before resolving the floor. This also
// catches the exact frame in which a fast downward strike would land.
function diveOnBug(lastY){
 const p=player,L=level,s=layout.scale;
 if(!p.dive||p.vy<=0||L.age<30||lastY>layout.floor-12*s)return;
 const b=[L.bug,...L.pack].find(b=>b.hp&&!b.hurt&&Math.abs(b.x-p.x)<21*s&&p.y>=b.y-33*s);
 if(!b)return;
 p.y=b.y-25*s;hitBug(b,'dive');
 lift(Math.min(77*s,geometry().jump*.55),16);
 p.inv=Math.max(p.inv,10);p.push=0;
 dispatch('pogo',{target:'bug'});
}
function combat(lastY){
 const m=geometry(),L=level,p=player,b=L.bug,a=L.ad;
 const from=layout.searchTop+layout.searchHeight*.6;
 const q=sat(L.age/30);
 if(q<1){
  b.y=lerp(from,layout.floor,q*q);a.y=lerp(from,m.adY,smooth(q));return
 }
 b.y=layout.floor;
 fightBug(b,m.bugX-25*m.s,m.bugX+23*m.s);
 packStep();
 if(!a.alive)return;
 a.y=m.adY+Math.sin(L.age*.067)*5*m.s;
 const d=Math.abs(p.x-a.x);
 if(p.dive&&d<16*m.s&&lastY<=a.y+3*m.s&&p.y+18*m.s>=a.y){
  a.alive=false;L.adPogo=true;L.attempt=false;
  p.impactPose='slashDown';
  fracture('ad',a.x,a.y+11*m.s);chime();
  shots.emit('bounce',a.x,a.y,p.face,Math.PI/2);
  p.y=a.y-6*m.s;lift(p.y-layout.searchTop+21*m.s,23);
  p.inv=Math.max(40,p.inv);p.push=0;
  dispatch('pogo',{target:'ad'});return;
 }
 // Include the player half-width in each contact, independently of the sprite. The three lower teeth face downward.
 const shoulder=d>11*m.s&&d<26*m.s&&p.y>=a.y+6*m.s&&p.y-67*m.s<=a.y+12*m.s;
 const underside=d<15*m.s&&p.y>a.y+11*m.s&&p.y-67*m.s<a.y+11*m.s;
 if(!incognito.safe()&&(shoulder||underside)){
  const fresh=!p.inv;
  damage(a.x);
  // An underside graze must not push a vertical jump past the entire ledge.
  if(fresh)p.push*=.18;
 }
}
function land(b){
 const p=player,L=level,hammer=p.dive;
 p.on=b.id;p.y=b.y;p.vy=0;p.dive=false;p.drop=null;
 if(b.id==='floor'&&L.attempt&&L.stage==='combat'){
  L.attempt=false;
  L.misses++;
 }
 // If the rebound missed the bar, let the player try again.
 if(b.id==='floor'&&L.stage==='combat'&&L.adPogo){
  L.adPogo=false;L.ad.alive=true;L.misses++;
 }
 if(b.id==='search'&&L.stage==='combat'&&L.adPogo){
  L.attempt=false;L.tipTime=0;L.ad.alive=false;
  setStage('lock');chime();dispatch('search-reached',{url:'touteng.example'});
 }
 if(b.id==='link1'){L.tipTime=0;if(hammer)confirmLink()}
 if(b.id==='link2'){L.popup=155;clickSound()}
 if(b.id==='link3')hint('还有 8 个失控标签页待修复。');
 if(L.feed)feedLanding(b,hammer);
}
function tickPlayer(){
 const p=player,L=level,s=layout.scale;
 const axis=Number(held('right'))-Number(held('left'));
 const speed=L.feed?feedSpeed():clamp(W/2,252,406)*s;
 if(axis&&!p.dive&&p.swing<=0)p.face=axis;
 p.vx+=clamp(axis*speed-p.vx,-speed*.28,speed*.28);
 p.x=clamp(p.x+p.vx*dt+p.push,15*s,W-15*s);p.push*=.74;
 if(L.feed?.main&&typeof windowLock!=='undefined')windowLock.constrain(p,gameTime);
 if(L.stage==='approach'&&p.x>=geometry().trigger)trigger();
 const platforms=surfaces();
 const support=platforms.find(a=>a.id===p.on);
 if(p.on&&(!support||Math.abs(p.x-support.x)>support.w/2+6*s)){p.on=null;p.coyote=5}
 if(p.jumpBuffer&&(p.on||p.coyote)){
  if(p.on==='floor'&&L.stage==='combat')L.attempt=true;
  const low=p.on==='search'||p.on?.startsWith('link');
  if(p.on==='search'&&L.stage==='links')p.drop='search';
  feedTakeoff(p.on);
  lift(jumpHeight(),low?15:L.feed?22:L.stage==='combat'||L.stage==='approach'?23:29);
  tone(280,580,.09,0,.034);burst(p.x,p.y,'#7395a9',6)
 }
 const lastY=p.y;
 if(!p.on){
  p.vy+=p.gravity||.65*s;p.y+=p.vy;
  const ceiling=L.feed?-Infinity:layout.shell+75*s;
  if(p.y<ceiling){p.y=ceiling;p.vy=Math.max(0,p.vy)}
  if(L.stage==='combat')diveOnBug(lastY);
  if(p.vy>0){
   const b=platforms.filter(a=>lastY<=a.y+.01&&p.y>=a.y&&a.id!==p.drop&&
    Math.abs(p.x-a.x)<=a.w/2+6*s).sort((a,b)=>a.y-b.y)[0];
   if(b)land(b)
  }
 }
 if(L.stage==='combat')combat(lastY);
 if(L.stage==='lock'&&p.on==='search'&&p.swing>=6&&!p.hit){
  p.hit=true;L.lock--;L.chainFlash=12;L.stop=.035;
  clickSound();burst((W-layout.width)/2+25*s,layout.searchTop+layout.searchHeight/2,'#d73d51');
  if(!L.lock){setStage('typing');chime()}
 }
 if(L.stage==='typing'){
  if(L.age%3===0&&L.age<=30)tone(610+Math.random()*160,300,.045,0,.031);
  if(L.age>=32){setStage('links');tone(260,650,.16)}
 }
 if(L.feed)tickFeed();
 for(const key of ['jumpBuffer','coyote','swing','inv','hitFlash'])if(p[key])p[key]--;
}
function tick(){
 const L=level;
 clock++;gameTime=clock*dt;L.age++;incognito.step();
 if(L.intro<1)L.intro=held('left')||held('right')||player.jumpBuffer||player.swing?1:sat(clock/58);
 tickFx();
 shots.tick();
 if(L.stage==='reflow'){
   if(L.age>=48){
    const main=typeof lessonHost!=='undefined'&&lessonHost.main;
    const checkpoint=main?loadMainCheckpoint():0;
    startFeed(checkpoint>0,checkpoint,main);
   }
 }
 else if(L.stage==='airdrop')airdrop();
 else if(!L.finished){
  if(!L.feed)tickPlayer();
  else if(updateFeedClock()){
   if(redSignal()&&player.on==='card'+(L.feed.cleared+1)){
    // Pin both feet. Discard queued actions instead of firing on green.
    player.vx=player.vy=player.push=player.jumpBuffer=player.swing=0;
    queued=null;tickFeed();
   }else if(lockedInTrain())tickFeed();
   else tickPlayer()
  }
 }
 shots.observe();
 if(!redSignal()||!player.on||L.feed.event.left===redFrames)tabCursor.step(player,60)
}
