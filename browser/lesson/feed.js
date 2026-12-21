'use strict';
// Offline covers are inlined by lesson/build.py.
const stillFeed=matchMedia('(prefers-reduced-motion: reduce)');
const feedPhotos=/* @lesson-photo-data */[];
const photos=feedPhotos.map(url=>{
 if(!url)return null;
 const img=new Image();img.src=url;return img
});
const twinCities=[
 {name:'都柏林',image:photos[5],ink:'#135464'},
 {name:'柏林',image:photos[6],ink:'#603852'}
];
const todayBadgeSrc=/* @lesson-today-badge */"";
const todayBadge=new Image();
if(todayBadgeSrc)todayBadge.src=todayBadgeSrc;
const embeddedReports=/* @lesson-reports */{};
const reportPhotos=new Map();
function loadReportPhotos(){
 for(const src of [...mainFeedStories.map(story=>story.photo),...catMemes.map(([,src])=>src)]){
  if(!src||reportPhotos.has(src))continue;
  const img=new Image();
  img.decoding='async';
  if(!embeddedReports[src])continue;
  img.src=embeddedReports[src];
  reportPhotos.set(src,img);
 }
}
function feedHead(){return layout.shell+(layout.short?40:layout.narrow?54:68)}
function columns(){
 const outer=Math.min(W-32,1320);
 const side=outer>=920&&layout.floor-feedHead()>=384?clamp(outer*.242,248,306):0;
 const left=(W-outer)/2;
 const field=outer-(side?side+26:0);
 return {left,field,side,right:W-left}
}
function feedGeometry(main=level?.feed?.main){
 const {left,field}=columns(),s=layout.scale;
 const w=main?Math.min(field*(W<580?.76:.55),446):Math.min(field*(W<580?.605:.48),404);
 const avoidStick=layout.short&&layout.touch&&W>535;
 // Same jump height and maximum horizontal reach as the training room.
 const stride=Math.min(248,(field-w)*.46);
 const lane=[-1,0,1,0,-1,0,1,0];
 return Array.from({length:storiesFor(main).length+1},(_,i)=>i?lane[(i-1)%8]:0).map((offset,i)=>({
  id:i?'card'+i:'floor',x:i?Math.max(avoidStick?94+w/2:0,main&&mainFeedStories[i-1]?.key==='hurdle'?w*.59+19:0,left+field*.5+offset*stride):W/2,y:layout.floor-i*geometry().step,
  w:i?w:W,h:main?Math.min(w*.21,64,geometry().step*.70):Math.min(108*s,geometry().step*.8),index:i
 }));
}
function feedSpeed(){return .8*clamp(W*.48,255,515)}
const feedSwingFrames=18;
// Recovery isn't a second attack. Only the six cutting frames deal damage.
function swordLive(p){return p.swing<=feedSwingFrames-2&&p.swing>=feedSwingFrames-7}
function startFeed(skip=false,checkpoint=0,main=level.feed?.main||false){
 clearInput();level.fragments=[];level.particles=[];level.tipTime=0;level.finished=false;
 if(main)loadReportPhotos();
 const platforms=feedGeometry(main),base=platforms[checkpoint];
 // Reserve enough horizontal reach for the first jump on wide screens.
 const edge=platforms[1].x+platforms[1].w/2;
 const bugs=storiesFor(main).filter(story=>story.key==='bug').map(({index,goal,rival})=>{
  const card=platforms[index];
  return {index,kind:rival??({claw:4,mirror:12,king:20})[feedStories[index-1]?.preview]??index,hp:index<=checkpoint?0:goal,x:card.x+card.w*.23,y:card.y,dir:-1,hurt:0,flash:0}
 });
 level.feed={main,platforms,bugs,scroll:checkpoint*geometry().step,remain:bugs.filter(b=>b.hp).length,
  highest:checkpoint,cleared:checkpoint,checkpoint,limit:cardFrames(checkpoint),timeLeft:cardFrames(checkpoint),
  lost:false,timeout:false,event:null,flash:0};
 Object.assign(player,{hp:5,cache:0,inv:0,on:skip?base.id:null,
   x:checkpoint?base.x:clamp(base.x,edge+36*layout.scale,edge+feedSpeed()*.47),y:skip?base.y:layout.shell+10,
   vx:0,vy:0,push:0,dive:false,face:1,jumpBuffer:0,coyote:0,swing:0,drop:null});
 setStage(skip?'feed':'airdrop');tabCursor.init()
}
function addCarLink(f){
 const last=f.platforms.at(-1);
 f.platforms.push({id:'car-link',index:last.index+1,x:last.x,y:last.y-geometry().step*1.77,w:last.w*.72,h:last.h});
}
function startFeedDeparture(){
 const f=level.feed,last=f.platforms.at(-1);
 Object.assign(player,{x:last.x,y:last.y,on:last.id,vx:0,vy:0,push:0,drop:null,dive:false});
 f.depart={jump:true,ready:false};
 addCarLink(f);
 level.finished=false;
 hint('已解锁二段跳 · 空中再按一次空格，落到试驾链接',180);
}
function resizeFeed(old,oldGeom){
 const f=level.feed,k=geometry().step/oldGeom.step;
 player.y=layout.floor+(player.y-old.floor)*k;
 f.platforms=feedGeometry();f.scroll*=k;
 if(f.depart)addCarLink(f);
 for(const b of f.bugs){
  const card=f.platforms[b.floor??b.index];
  b.x=card.x+card.w*(b.lane??.23);b.y=card.y
 }
}
function airdrop(){
 const p=player,t=sat(level.age/31);
 p.y=lerp(layout.shell+5,layout.floor,t*t);p.vy=t*1250;
 if(t>=1){p.vy=0;p.on='floor';setStage('feed');tone(190,52,.14);burst(p.x,p.y,'#dd3945',20)}
}
function tickFeed(){
 const f=level.feed;
 // Monsters notice a player waiting on a cleared headline below them.
 if(!f.main&&!f.event&&currentStory(f)?.key==='bug'){
  f.warningFrames=player.on?(f.warningFrames||0)+1:0;
  if(f.warningFrames>=54){
   f.warningFrames=0;startRival(f.platforms[f.cleared+1])
  }
 }else f.warningFrames=0;
 tickEvent();
 // Recover an accidental long fall at the last solved headline.
 if(player.y>f.platforms[f.cleared].y+2.6*geometry().step){
  const safe=f.platforms[f.cleared];
  Object.assign(player,{x:safe.x,y:safe.y,on:safe.id,vx:0,vy:0,push:0,dive:false,drop:null});
  if(f.event)f.event.jumped=false;
  if(!f.main)f.timeLeft=Math.max(1,f.timeLeft-180);
  if(f.depart)f.depart.jump=true;
  hint(f.main?'回到上一条':'跌出信息流，回到上一条　−3 秒',70);
 }
 // Keep the rolling obstacle on screen through the jump apex.
 const follow=f.main&&f.event?.key==='hurdle'?Math.max(player.y,f.platforms[f.cleared+1].y):player.y;
 const target=clamp(layout.floor-follow-(layout.floor-layout.shell)*.29,0,(f.platforms.length-1)*geometry().step);
 f.scroll=lerp(f.scroll,target,.145)
}
function photo(img,x,y,w,h){
 c.save();c.beginPath();c.roundRect(x,y,w,h,5);c.clip();
 if(img?.naturalWidth){
  const z=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  const dx=w/z,dy=h/z;
  c.drawImage(img,(img.naturalWidth-dx)/2,(img.naturalHeight-dy)/2,dx,dy,x,y,w,h);
 }else box(x,y,w,h,4,'#e7ecf1');
 c.restore()
}
const lightColors=['#ff5157','#ffc144','#31ebb0'];
function trafficLamps(cx,cy,lit,vertical){
 const dx=vertical?0:19,dy=vertical?17:0;
 box(cx-dx-12,cy-dy-12,dx*2+24,dy*2+24,8,'#0d192a');
 for(let i=0;i<3;i++){
  const x=cx+dx*(i-1),y=cy+dy*(i-1);
  c.save();
  if(i===lit){c.shadowColor=lightColors[i];c.shadowBlur=8}
  dot(x,y,7,i===lit?lightColors[i]:'#38465a');
  c.restore();
 }
}
function drawCrossing(card,e){
 const y=card.y,w=card.w,left=card.x-w/2,flag=card.x+e.target*w;
 const lit=e.red?0:e.amber?1:2,bright=lightColors[lit],ink=[feedRed,'#ae5b00',okInk][lit];
 const top=y-Math.min(geometry().step-1,80*layout.scale+41);
 const width=Math.min(254,W-14),x=clamp(card.x-width/2,7,W-width-7);
 const atGoal=player.on===card.id&&Math.abs(player.x-flag)<=w*crossingRadius;
 const direction=player.x<flag?'向右 →':'← 向左';
 const msg=e.foul?'闯红灯 −1 秒':e.red?'红灯 · 别动':e.amber?'黄灯 · 准备停':'绿灯 '+direction;
 c.save();
 if(layout.short){
  c.translate(card.x,top-3);c.scale(.8,.8);c.translate(-card.x,-top)
 }
 box(x,top,width,36,9,'#1c2a41');
 trafficLamps(x+37,top+17,lit,false);
 label(msg,x+width*.55,top+16,14,bright,'center',750,sans,width-131);
 label(e.count+' / '+e.goal,x+width-12,top+16,13,WHITE,'right',700,mono);
 box(x+7,top+32,(width-14)*e.remaining,3,1,bright);
 c.restore();
 // The painted stop box and the scoring zone share the same world bounds.
 box(left,y,w,10,2,'#475265');
 for(let i=0;i<13;i++)box(left+w*(.08+i*.067),y+1,w*.033,8,0,'#f0f4f9');
 const half=crossingRadius*w;
 box(flag-half,y-5,2*half,15,2,ink);
 for(const dir of [-1,1])line(flag+dir*half,y-17,flag+dir*half,y+8,ink,3);
 if(!atGoal){
  const height=Math.min(42,geometry().step-40);
  line(flag,y-5,flag,y-height,ink,2);
  at(flag,y-height,1,()=>path('M0 0L16 5L0 12Z',ink));
 }else label(e.foul?'×':'✓',flag,y+2,13,WHITE,'center',800)
}
function cityCover(x,y,w,h){
 c.save();c.beginPath();c.roundRect(x,y,w,h,5);c.clip();
 for(const [i,city] of twinCities.entries()){
  const left=x+i*w/2;
  if(city.image?.naturalWidth)c.drawImage(city.image,left,y,w/2,h);
  else box(left,y,w/2,h,0,city.ink);
 }
 line(x+w/2,y,x+w/2,y+h,WHITE,1);
 c.restore()
}
function cover(card,x,y,w,h){
 const {art:id,key,rival}=storiesFor(level.feed?.main)[card.index-1];
 if(key==='train'&&photos[3]?.naturalWidth){photo(photos[3],x,y,w,h);return}
 const pic=photos[card.index===15?1:2];
 if(!level.feed?.main&&key!=='duelist'&&pic?.naturalWidth&&(id===1||card.index===15)){photo(pic,x,y,w,h);return}
 c.save();c.beginPath();c.roundRect(x,y,w,h,4);c.clip();
 c.translate(x,y);c.scale(w/96,h/72);
 // Original miniature illustrations, drawn on a 96 by 72 grid.
 const bg=['','#253554','#1d345d','#8db3b6','#eadcf8','#284642','#e3a774','#213846'][id];
 box(0,0,96,72,0,bg);
 if(key==='duelist'){
  box(0,0,96,72,0,'#24203f');
  for(const dir of [1,-1])at(48,36,1,()=>{
   c.scale(dir,1);c.rotate(-.65);
   path('M-35 -3H22L33 0L22 3H-35Z',dir===1?'#fcb944':'#bcf6ff');
   box(-26,-10,4,20,1,'#fc8461')
  });
  label('*',48,38,23,WHITE,'center',800,mono)
 }else if(key==='raccoon'){
  box(0,0,96,72,0,'#254b50');
  for(const x of [7,23,68,84]){
   box(x-2,6,5,20,2,'#7ec4ad');box(x-6,14,13,34,4,'#61a690');
   box(x-6,21,13,14,1,'#f6d195')
  }
  box(0,48,96,24,0,'#132f33');
  label('/^   ^'+String.fromCharCode(92),48,28,15,'#edf5ed','center',800,mono);
  label('(@o.o@)',48,44,18,'#edf5ed','center',800,mono);
  label('  v-v  ',48,58,14,'#f5cc85','center',800,mono)
 }else if(key==='signal'){
  box(0,0,96,72,0,'#9fbccd');
  for(let i=0;i<8;i++)box(13*i,33+i*17%15,12,39,0,'#7191ab');
  const f=level.feed,e=f?.event;
  if(f&&f.cleared>=card.index){
   dot(48,36,23,okInk);
   path('M36 36L45 45L61 27',null,WHITE,5)
  }else{
   box(45,25,6,47,1,'#314257');
   trafficLamps(48,33,e?.key==='signal'?(e.red?0:e.amber?1:2):2,true)
  }
 }else if(key==='catch'){
  box(0,0,96,72,0,'#0d625b');
  for(let i=0;i<3;i++){
   const x=6+i*30,y=[21,39,9][i];
   line(x+12,0,x+12,y,'#53c6af',1.6);
   box(x,y,24,17,3,i===1?'#ffd977':'#abf4d5');label('<>',x+12,y+9,11,'#135050','center',800,mono)
  }
  box(32,60,32,4,2,WHITE)
 }else if(key==='landing'){
  box(0,0,96,72,0,'#221940');
  for(const x of [27,67]){
   at(x,0,1,()=>path('M-3 0H3L19 59H-19Z','#ffcb557a'));
   c.beginPath();c.ellipse(x,59,19,5,0,0,TAU);c.fillStyle='#ffe6a4';c.fill()
  }
 }else if(key==='intercept'){
  box(0,0,96,72,0,'#112d53');
  for(let i=0;i<7;i++)line(0,6+10*i,96,6+10*i,'#25456a');
  label('>>>',24,35,16,'#ff8471','center',800,mono);
  label('<<<',72,35,16,'#ff8471','center',800,mono);
  line(38,59,58,13,'#79edff',4)
 }else if(id===2){
  const bg=c.createLinearGradient(0,0,95,72);
  bg.addColorStop(0,'#ab122d');bg.addColorStop(.66,'#ec473a');bg.addColorStop(1,'#ff8e49');
  box(0,0,96,72,0,bg);
  for(let i=0;i<3;i++){
   const yy=12+17*i;
   box(10-2*i,yy,72+i*3,14,3,i===0?'#fff6e7':'#fffcfa55');
   label('#'+(i+1),20,yy+7,9,i===0?feedRed:WHITE,'center',900,mono);
   box(31,yy+5,31-i*5,3,1.5,i===0?'#f8947a':WHITE);
  }
  at(69,18,.52,()=>path('M0 -13Q2 -5 -6 -4L-7 -8Q-15 5 -3 11Q-6 4 0 1Q6 6 3 11Q16 5 7 -8L5 -3Q4 -10 0 -13Z',feedRed));
 }else if(id===1){
  dot(74,16,11,'#ffc377');
  for(let i=0;i<10;i++){
   const py=10+i*7%23;
   box(10*i,py,9,60,0,'#101a3d');
   for(let j=0;j<4;j++)box(10*i+3,py+5*j,4,2,0,j===2?'#ffcc78':'#545274')
  }
  box(0,60,96,3,0,'#7b7891');box(-4,34,89,23,6,'#e9edf3');
  for(let i=0;i<6;i++)box(13*i,38,10,9,2,'#427191');
  box(-4,49,89,3,0,'#e84936');
  for(const tx of [10,65])dot(tx,57,4,'#2c2e56')
 }else if(id===3){
  const sky=c.createLinearGradient(0,0,0,72);
  sky.addColorStop(0,'#416883');sky.addColorStop(1,'#a1d1cb');
  box(0,0,96,72,0,sky);
  for(let i=0;i<14;i++){
   const ht=8+(i*61)%21;
   box(i*8,72-ht,8,ht,0,'#36576e83');
   for(let j=0;j<ht/6;j++)box(i*8+3,75-ht+6*j,2,2,0,'#e4ecdc77')
  }
  for(let i=0;i<53;i++){const x=i*17%96,y=i*29%72;line(x,y,x-5,y+6,'#e0eeef88',.7)}
  c.translate(14,-6);c.rotate(.26);
  line(50,29,50,58,dark,3);path('M50 58Q50 69 42 63',null,dark,3);
  path('M11 39Q49 -15 88 39Q72 31 61 39Q48 32 35 39Q27 31 11 39Z','#ffd651');
  path('M35 39Q47 -8 61 39Q48 32 35 39Z','#f99826');
 }else if(id===4){
  box(11,9,74,55,5,'#fbf9ff','#ac8ce0');
  box(11,9,74,12,3,'#8553c4');
  for(let j=0;j<3;j++)dot(18+j*5,15,1.3,'#eddcff');
  const kind=rival??level.feed?.bugs.find(b=>b.index===card.index)?.kind??4;
  rivals.sprite(kind,48,60,kind===20?.49:.63,1)
 }else if(id===6){
  for(let i=0;i<13;i++){
   const h=22+i*13%22;
   box(i*8,51-h,7,h,0,['#306571','#b44339','#f7e9bd'][i%3]);
   box(i*8,43,7,2,0,'#f9ce79')
  }
  box(0,51,96,6,0,'#833e34')
 }else{
  for(let i=0;i<8;i++)label(['01: // 00','10110010','0x3f 0010'][i%3],47,5+9*i,10,'#71c6c399','center',500,mono);
  box(22,14,52,44,4,'#f7fbff');
  label(id===2?'#01':id===5?'CPU':'404',48,36,20,bg,'center',900,mono)
 }
 c.restore();
}
const redNews='#ea3338';
const okInk='#00836b',feedRed='#dc293e';
function mainCover(story,x,y,w,h){
 const report=reportPhotos.get(story.photo);
 if(report?.naturalWidth)photo(report,x,y,w,h);
 else cover(level.feed.platforms[story.index],x,y,w,h);
}
function mainNewspaper(card){
 const f=level.feed,story=mainFeedStories[card.index-1];
 const {w,h,index}=card,x=card.x-w/2,y=card.y,pad=9;
 const done=index<=f.cleared,ready=index===f.cleared+1;
 const featured=story.key==='catch',pinned=story.rival===20;
 const thumbW=Math.min(w*.33,(h-6)*1.95),textW=w-thumbW-pad*3;
 const accent=done?okInk:ready?feedRed:'#a8b0bb';
 c.save();
 if(!player.on&&Math.abs(player.x-card.x)<w/2+9&&player.y>y+3&&player.y-69*layout.scale<y+h)c.globalAlpha*=.35;
 if(!done&&!ready)c.globalAlpha*=.86;
 if(phoneGlass.active()){
  phoneGlass.pane(c,x,y,w,h,Math.min(14,h*.24),'white');
  if(pinned)line(x+7,y,x+w-7,y,accent,2);
 }else if(pinned){
  box(x,y,w,h,7,WHITE,'#dbe0e7');
  line(x+5,y,x+w-5,y,accent,2);
 }else{
  box(x,y,w,h,0,WHITE);
  line(x,y,x+w,y,'#c9cdd3',1);
 }
 if(ready)line(x+(phoneGlass.active()?10:0),y,x+Math.min(w*.23,78),y,accent,2.5);
 if(done)label('✓',x-6,y+8,10,okInk,'right',800,sans);
 const title=story.title,tx=x+pad;
 const fs=featured?clamp(Math.floor(textW/title.length),11,15):w<310?12:15;
 const badgeW=Math.min(62,h*.94,textW*.55);
 if(featured&&todayBadge.naturalWidth){
  c.drawImage(todayBadge,tx,y+1,badgeW,badgeW*todayBadge.naturalHeight/todayBadge.naturalWidth);
 }
 const cap=featured&&h<54?title.length:Math.max(8,Math.floor(textW/fs));
 const comma=title.indexOf('，')+1;
 const split=comma>=cap*.68&&comma<=cap&&title.length-comma<=cap?comma:Math.min(cap,Math.ceil(title.length/2));
 const lines=title.length>cap?[title.slice(0,split),title.slice(split)]:[title];
 const titleY=featured?y+h*(lines.length===1?.70:.53):y+(lines.length===1?.40:.26)*h;
 lines.forEach((part,i)=>label(part,tx,titleY+i*(fs+1),fs,'#1c2027','left',750,sans,textW));
 if(pinned){
  label((done?'✓ ':ready?'▶ ':'')+String(index).padStart(2,'0')+'  ·  '+story.category,tx,y+h-9,11,accent,'left',700,sans,textW);
  hotCover(c,x+w-thumbW-5,y+5,thumbW,h-10)
 }else{
  const sourceOffset=featured?badgeW+6:0;
  label(story.source,tx+sourceOffset,featured?y+badgeW*.22:y+h-7,10,'#656a72','left',510,sans,textW-sourceOffset);
  if(phoneGlass.active()){
   c.save();c.beginPath();c.roundRect(x+w-thumbW-5,y+4,thumbW,h-8,Math.min(10,h*.18));c.clip();
   mainCover(story,x+w-thumbW-5,y+4,thumbW,h-8);c.restore();
  }else mainCover(story,x+w-thumbW-3,y+3,thumbW,h-6);
 }
 if(ready&&story.rival===20&&!f.event)label('▾',card.x,y-12,16,accent,'center',800);
 c.restore();
}
function feedFeature(x,y){
 const f=level.feed,e=f?.event;
 if(!f?.main||e?.key!=='raccoon')return false;
 const card=f.platforms[f.cleared+1];
 if(player.on!==card.id)return false;
 if(x!==undefined&&(Math.abs(x-card.x)>card.w/2||y<card.y+f.scroll-85||y>card.y+f.scroll+card.h))return false;
 if(!e.playing){e.playing=clock;clickSound()}
 return true
}
function feedPhotoCredit(x,y){
 const f=level.feed;
 if(!f?.main||y<feedHead()||y>=layout.floor)return '';
 const card=f.platforms.find(card=>card.index>0&&mainFeedStories[card.index-1]&&
  y>=card.y+f.scroll&&y<=card.y+f.scroll+card.h&&
  x>card.x+card.w/2-Math.min(card.w*.33,(card.h-6)*1.95)-3&&x<card.x+card.w/2);
 const story=card&&mainFeedStories[card.index-1];
 return story&&reportPhotos.get(story.photo)?.naturalWidth?'图源 · '+story.credit:''
}
function newspaper(card,t){
 const {w,h,index:i}=card,x=card.x-w/2,y=card.y;
 const f=level.feed,story=feedStories[i-1],last=i===feedCount;
 const here=player.on===card.id,read=!!f&&f.cleared>=i,ready=i===(f?.cleared||0)+1;

 const compact=w<303||h<72;
 const pad=compact?8:13,tw=Math.min(w*.33,(h-2*pad)*1.5),textW=w-tw-pad*3;
 const ink='#181c24',meta='#7f8794';
 c.save();
 // Leave room for the avatar on its way up through one-way cards.
 if(f&&!player.on&&level.stage!=='airdrop'&&Math.abs(player.x-card.x)<w/2+9&&
    player.y>card.y+3&&player.y-69*layout.scale<card.y+h)c.globalAlpha*=.33;
 c.translate(x+(1-t)*(i%2?-1:1)*(w*.74+60),y+(1-t)*24);
 if(f&&!read&&!ready&&f.event&&i===f.cleared+2){
   const right=card.x>f.platforms[i-1].x;
   if(['signal','relay','express','duelist','pulse'].includes(f.event.key)){c.restore();return}
   const fixed=['landing','catch'].includes(f.event.key);
   const anchor=fixed?f.platforms[i-1].x+(f.event.target<0?.26:-.26)*w:player.x;
   const room=right?x+w-anchor:anchor-x;
   const width=clamp(room-107,0,w-16),l=right?w-width:0;
   c.globalAlpha*=.83;
   if(width>=130&&h>=58){
    box(l,0,width,35,7,'#fff','#e2e6ec');
    label('待解锁',l+10,17,11,'#778394','left',500);
    label(story.title,l+55,17,12,'#566274','left',560,sans,width-63);
   }
   c.setLineDash([4,6]);line(4,0,w-4,0,'#b6bec9',1.5);
   c.restore();return
  }
  const hot=here&&!read&&story.key!=='signal';
 shade(hot?16:9,4,()=>box(0,0,w,h,9,WHITE,hot?'#ef777b':'#e5e7eb',1),hot?'#e5313926':'#242d4312');
 // The level line and its endpoint pins lie exactly on the physical surface.
 const signal=story.key==='signal'&&ready&&f?.event?.key==='signal'?f.event:null;
 const accent=signal?(signal.red?feedRed:signal.amber?'#ae5b00':okInk):ready?redNews:read?okInk:'#b5bdc6';
 if(!ready&&!read)c.setLineDash([5,5]);
 line(5,0,w-5,0,accent,ready?3:1.8);c.setLineDash([]);
 for(const dx of [6,w-6])dot(dx,0,2.6,accent);
 if(last){
  box(pad,pad,h-2*pad,h-2*pad,7,'#fff0ee');
  label('爆',h/2,h/2,Math.min(30,h*.52),redNews,'center',800,mono);
  label(compact?'修复信息流':story.title,h,h*.37,compact?14:19,ink,'left',750,sans,w-h-6);
  label(ready?'下劈击碎置顶封印':'修复前面的新闻后解锁',h,h*.7,compact?10:13,meta,'left',500,sans,w-h-6);
 }else{
  cover(card,w-pad-tw,pad+1,tw,h-2*pad-1);
  const fs=compact?clamp(textW/8.5,11,15):clamp(textW/11,15,18);
  const headline=story.title;
  const cap=Math.floor(textW/fs);
  let lines=[headline];
  if(headline.length>cap){
   const comma=headline.indexOf('，');
   let cut=comma>2&&comma<cap&&headline.length-comma-1<=cap?comma+1:Math.min(cap,Math.ceil(headline.length/2));
   if(/[一两三四五六七八九十]/.test(headline[cut-1]))cut--;
   if(headline[cut]==='，')cut++;
   lines=[headline.slice(0,cut),headline.slice(cut)]
  }
  const middle=h*.375;
  lines.forEach((str,k)=>label(str,pad,middle+(k-(lines.length-1)/2)*fs*1.27,fs,ink,'left',680,sans,textW));
  const by=h-pad-Math.min(8,h*.11);
  if(!compact){
   box(pad,by-9,33,18,3,ready?'#fff0ec':read?'#e2f6ef':'#f2f4f7');
   label(story.category,pad+16.5,by,11,ready?redNews:read?okInk:'#687282','center',550);
  }
  const tag=read?(story.key==='signal'?'过街完成':'已修复'):ready?'当前':'待解锁';
  const source=({signal:'交通快讯',intercept:'现场追踪',catch:'现场速报',landing:'演出快讯'})[story.key]||['','城市晚报','热搜观察','生活周刊','网络观察','数码前线','城市书房'][story.art];
  const indent=compact?(layout.touch&&layout.short&&x<96?Math.min(96-x,textW*.45):0):41;
  const comments=[128,347,68,205,79,34,86,153][(i-1)%8];
  const detail=compact?'':'    '+source+(textW>218?'   '+comments+' 评论':'');
  const badge=String(i).padStart(2,'0'),atX=pad+indent;
  const color=ready?redNews:read?okInk:'#737f91';
  const bw=compact?33:39,bh=compact?15:18;
  box(atX,by-bh/2,bw,bh,4,ready||read?color:'#e9edf3');
  label((read?'✓':ready?'▶':'·')+' '+badge,atX+bw/2,by,compact?10:11,read||ready?WHITE:color,'center',700,mono);
  label(tag+detail,atX+bw+6,by,compact?10.5:12,color,'left',520,sans,Math.max(26,textW-indent-bw-6));
 }
 if(!ready&&!read)box(0,2,w,h-2,8,'#f8fafe1a');
 if(ready&&f&&!f.event&&player.on){
  // An unambiguous entry point even if the card is approached from the right.
  const tx=clamp(player.x-card.x+w/2,27,w-27);
  // Only hint at a reachable first jump. Simulate the same gravity and
  // starting velocity as lift(), stopping just short of the landing pin.
  if(i===1&&player.on==='floor'&&Math.abs(player.x-x-tx)>95){
   const high=geometry().step*1.49;
   const g=2*high/(22*22),vy=-g*22.5;
   const span=35;
   const offset=player.x-x;
   const dx=tx-offset;
   if(Math.abs(dx)<feedSpeed()*span/60){
    for(let j=4;j<span-2;j+=2){
     const u=j/span;
     const a=offset+u*dx,b=player.y-card.y+vy*j+g*j*(j+1)/2;
     if(Math.abs(a-offset)<23||a>0&&a<w&&b>=-5)continue;
     const pulse=Math.exp(-((u-((clock%78)/78))**2)*110);
     dot(a,b,1.5+pulse*.9,pulse>.28?'#f03c3f':'#ea9496')
    }
   }
  }
  const dy=-Math.min(17,h*.18)+Math.sin(clock*.095)*1.6;
  at(tx,dy,1,()=>path('M-7 -4H7L0 3Z',redNews));
 }
 c.restore()
}
// Side elevation of the last train. The sill stays on the card's collision line.
function lastTrainCar(cx,y,w,h,open,opening){
 c.save();c.translate(cx,y-h);c.scale(w/400,h/80);
 c.beginPath();c.roundRect(-200,0,400,80,[7,7,0,0]);c.clip();
 const metal=c.createLinearGradient(0,0,0,80);
 metal.addColorStop(0,'#8ca4be');metal.addColorStop(.12,'#f7fbff');
 metal.addColorStop(.63,'#e6eef7');metal.addColorStop(1,'#8fa7c1');
 const cabin=c.createLinearGradient(0,18,0,52);
 cabin.addColorStop(0,'#fff5cf');cabin.addColorStop(1,'#f8ae65');
 box(-200,0,400,80,0,metal);
 box(-200,0,400,3,0,'#3b5271');
 box(-200,16,400,35,0,'#203550');
 box(-200,54,400,7,0,'#e23143');
 box(-200,75,400,5,0,'#18293e');
 line(-200,71,200,71,'#728ca6');
 // Lit interior behind the two sliding doors.
 box(-52,10,104,65,3,'#152437');
 box(-48,14,96,57,1,cabin);
 box(-48,49,96,21,0,'#536982');
 box(-48,58,96,5,0,'#30445f');
 box(-48,69,96,4,0,'#ffca67');
 for(const dir of [-1,1]){
  c.save();c.scale(dir,1);
  box(99,19,88,29,4,'#6d839b');
  box(101,21,84,25,3,cabin);
  for(const x of [116,146,174]){
   line(x,21,x,25,'#b58c61',1.2);
   path('M'+(x-3)+' 28l3-4 3 4Z',null,'#bb9266',1);
  }
  for(const [x,head] of [[113,37],[131,34],[166,38]]){
   dot(x,head,4.2,'#36435a');
   box(x-7,head+4,14,42-head, [5,5,0,0],'#36435a');
  }
  box(153,21,2.5,25,0,'#415069');
  path('M138 21h10l-16 25h-10zM167 21h5l-16 25h-5z','#ffffff44');
  for(let i=0;i<4;i++)box(78+i*5,7,3,5,1,'#748ca5');
  line(194,5,194,72,'#617994',1.5);
  // The leaves move outside the doorway, clear of the passenger windows.
  c.translate(46*open,0);
  box(0,11,50,64,2,metal,'#37516b',1.5);
  box(6,17,37,31,4,'#203550');
  box(8,19,33,27,2,'#456786');
  path('M23 19h9L15 46H8v-3zM36 19h4L23 46h-4z','#aecde366');
  box(1,54,48,7,0,'#df3343');
  box(3,52,2,13,1,'#536882');
  line(1,13,1,73,'#263c55',1.5);
  c.restore()
 }
 box(-41,1,82,8,3,'#1b2a41');
 box(-31,3,62,4,2,opening?'#5ff3bb':'#ff7650');
 box(-179,3,72,12,2,'#142139');
 label('01  末班车',-143,9,9.5,'#ffda8e','center',700,mono);
 line(113,9,174,9,'#819ab1',2);
 for(let i=0;i<5;i++)dot(115+14*i,9,i===4?3.5:2.6,i===4?'#ee3146':'#445e79');
 c.restore()
}
function drawFeedEvent(){
 const f=level.feed,e=f.event,card=f.platforms[f.cleared+1];
 const w=card.w,x=card.x-w/2,y=card.y,k=layout.scale;
 const lineY=y-4;
 const ink=e.warning?feedRed:e.glow?okInk:'#26334a';
 const hover=(text,at=card.x,dy=0)=>{
  const width=Math.min(w+14,Math.max(90,text.length*13+24));
  const py=Math.max(feedHead()+6-f.scroll,y-76*k-35+dy);
  const l=clamp(at-width/2,5,W-width-5);
  box(l,py,width,26,6,ink);
  label(text,l+width/2,py+13,12,WHITE,'center',650,sans,width-10);
 };
 const tally=e.count+' / '+e.goal;
 if(player.on&&player.on!==card.id&&['relay','signal'].includes(e.key))return;
 if(e.key==='signal'){drawCrossing(card,e);return}
 c.save();
 if(e.key==='raccoon'){
   const age=e.playing?clock-e.playing:0;
   const doorX=clamp(card.x+w*.28,x+34,x+w-32);
   const unit=Math.min(k,w/280);
   at(doorX,y,unit,()=>{
    box(-35,-69,70,69,2,'#182d35','#526264',2);
    box(-30,-62,60,62,0,'#293245');
    if(age>8){
     const lit=age>19&&age<46,peek=smooth((age-12)/15);
     c.save();c.beginPath();c.rect(-30,-62,60,62);c.clip();
     c.translate(14-22*peek,-1);
     c.rotate(-.22+Math.sin(age*.13)*.055);
     path('M-17 -19Q-39 1 -20 0Q-10 -3 -5 -9',null,'#756b70',9);
     line(-25,-7,-21,0,'#323045',3);
     path('M-22 -5L-13 -28L13 -24L22 -4L8 0H-14Z','#3f4c6a');
     path('M-13 -26L-22 -35L-16 -53L-6 -46L12 -47L19 -57L24 -39L18 -28L4 -19Z','#b9b2ab');
     path('M-18 -39L-7 -42L0 -35L13 -42L21 -37L14 -30L0 -31L-12 -32Z','#303147');
     line(-14,-37,-7,-35,'#fff3d3',2);line(7,-35,15,-38,'#fff3d3',2);
     box(-2,-28,7,4,1,'#242434');
     line(-13,-18,-6,-7,'#f2813d',4);line(10,-20,15,-9,'#f2813d',4);
     c.rotate((1-smooth((age-19)/13))*.61);
     box(11,-21,18,7,1,'#7f8e95');box(24,-22,6,9,1,lit?'#fff5bd':'#b2b8b9');
     if(lit)path('M29 -22L46 -36V-7L29 -15Z','#ffeaae65');
     if(age===46||age===47)dot(29,-18,3,'#efb45c');
     c.restore();
    }
    const open=smooth((age-4)/23);
    box(-30,-62,60*(1-open*.94),62,2,'#758482','#b5c3bb');
    if(open<.84)dot(22-54*open,-25,2.7,'#d9c27a');
    line(-36,0,36,0,'#b5c3bb',2);
   });
   hover(!e.playing?'敲一下门 · E':age<24?'咔哒。':age<106?'灯是我关的。气氛到了。':'这段别剪。',card.x-w*.15);
 }else if(e.key==='express'||e.key==='duelist'){
  crossings.draw(e,card,hover);
 }else if(e.key==='landing'||e.key==='catch'){
  const cx=card.x+w*e.target,half=w*(e.key==='landing'?.14:.13);
  const landing=e.key==='landing';
  const col=landing?'#dc8400':e.red?feedRed:e.amber?'#dd8200':okInk;
  const height=Math.min(105*k,geometry().step*.8);
  const grad=c.createLinearGradient(0,y-height,0,y);
  grad.addColorStop(0,col+'00');grad.addColorStop(1,col+'45');
  c.fillStyle=grad;c.fillRect(cx-half,y-height,half*2,height);
  box(cx-half,y-5,2*half,6,2,col);
  for(const edge of [-1,1])line(cx+edge*half,y-11,cx+edge*half,y,col,2);
  const other=card.x+(e.target<0?.26:-.26)*w;
  if(landing){
   label('▼',cx,y-17+2*Math.sin(clock*.15),14,col,'center',800);
   hover(e.warning?'偏离追光，再跳一次':'跳到金色区域  '+tally,other)
  }else{
   const py=y-height+(height-10)*e.fall**1.4;
   line(cx,py-15,cx,py,'#4ec8ab',2);
   if(f.main){
    const [caption,src]=catMemes[e.count];
    const img=reportPhotos.get(src);
    const top=Math.max(feedHead()+5-f.scroll,py-44);
    box(cx-28,top,56,43,3,WHITE,'#91aca1');
    if(img?.naturalWidth)photo(img,cx-25,top+3,50,26);
    else label('=^.^=',cx,top+15,15,'#926248','center',800,mono,50);
    label(caption,cx,top+36,10,'#26262c','center',750,sans,50);
    hover(e.warning?'这张再接一次':'接住猫梗图  '+tally,other)
   }else{
    box(cx-11,py-8,22,16,3,'#0a9174');
    label('<>',cx,py,11,WHITE,'center',800,mono);
    hover(e.warning?'漏接，再试一次':'接住碎片  '+tally,other)
   }
  }
 }else if(e.key==='intercept'){
  const py=y-30*k,r=Math.min(w*.32,88*k),dir=e.side;
  box(player.x+(dir<0?-r:0),py-13,r,26,4,'#2476d529','#347cd7');
  label(dir<0?'←':'→',player.x+dir*r*.5,py,16,'#125bb9','center',700);
  if(!e.blocked&&!e.missed){
   label(dir<0?'==>':'<==',e.bolt,py,17,feedRed,'center',900,mono);
  }
  hover(e.warning?'错过了，准备下一道':e.blocked?'成功拦截':(dir<0?'向左':'向右')+'迎击  '+tally);
 }else if(e.key==='train'){
  const cx=f.main?card.x:clamp(player.x,54*k,W-54*k);
  const open=1-smooth(e.age/12)+smooth((e.age-e.goal+24)/24);
  const jitter=e.warning?Math.sin(clock*1.5)*1.6:0;
  if(f.main){
   const scale=Math.min(k,w/315),height=Math.min(78*scale,geometry().step*.72);
   const width=w-8,bodyX=x+4;
   const untilOpen=e.goal-24-e.age;
   lastTrainCar(cx,y,width,height,open,untilOpen<=0);
   // Keep the dark character glyphs readable in front of the window band.
   c.save();c.translate(player.x,y-37*k);c.scale(k,k*1.65);
   const light=c.createRadialGradient(0,0,7,0,0,32);
   light.addColorStop(0,'#fff9eec9');light.addColorStop(1,'#fff9ee00');
   dot(0,0,32,light);c.restore();
   hover(untilOpen<=0?'车门开启中':'距开门 '+(Math.ceil(untilOpen/6)/10).toFixed(1)+' s',cx);
   box(bodyX,y,width*e.count/e.goal,3,0,feedRed);
   c.restore();return
  }
  at(cx+jitter,y,k,()=>{
   for(const d of [-1,1]){
    c.save();c.scale(d,1);c.translate(open*33,0);
    box(0,-84,41,82,4,'#e1e9f23b','#60768d',1.4);
    box(3,-71,34,47,4,'#96c5dd28','#6f8496',1.2);
    box(0,-83,41,9,2,'#576981');box(0,-19,41,5,0,feedRed);
    box(0,-11,41,8,0,'#b5c3d2');
    line(2,-73,2,-4,'#2f3e50',1.35);
    for(const n of [0,5])line(32-n,-67,25-n,-56,'#ffffffa6',1.6);
    c.restore()
   }
   for(const n of [-1,0,1])dot(9*n,-79,2.2,n<Math.floor(3*e.age/e.goal)-1||open>.65?'#a7efc9':'#ffab83');
  });
  hover((e.warning?'车门已锁':'末班车发车')+'  '+((e.goal-e.count)/60).toFixed(1)+' s',cx,-13);
  box(x,y,w,4,2,'#f7b8c0');box(x,y,w*e.count/e.goal,4,2,feedRed);
 }else if(e.key==='wind'){
  const mid=card.x+w*e.center;
  box(mid-.185*w,y-15,.37*w,15,2,'#009b7740');
  box(mid-.185*w,y-4,.37*w,5,1,okInk);
  for(let n=0;n<10;n++){
   const a=(clock*.014+n*.157)%1;
   label(e.wind>0?'>>':'<<',x+(e.wind>0?a:1-a)*w,y-20-(n%4)*11*k,13,'#177baf9e','center',800,mono)
  }
  hover('抗风  '+Math.floor(e.count/e.goal*100)+'%');
 }else if(e.key==='relay'){
  for(let i=0;i<3;i++){
   const px=card.x+(i-1)*.32*w,lit=e.lane===i;
   const tone=['#1265cc','#7844bb','#b54c09'][i];
   const py=y-21+(lit?Math.sin(clock*.13)*2:0);
   box(px-w*.14,y-6,w*.28,6,2,lit?tone:'#c3cdd8');
   if(lit)dot(px,py,15,tone+'20');
   c.save();c.translate(px,py);
   if(i===1)c.rotate(Math.PI/4);
   box(-10,-10,20,20,i===0?10:3,lit?tone:WHITE,tone,1.3);
   c.restore();
   label('ABC'[i],px,py,13,lit?WHITE:tone,'center',750,mono)
  }
  hover((e.warning?'移到亮点再挥剑':'击中 '+'ABC'[e.lane])+'   '+tally);
 }else if(e.key==='pulse'){
  const top=Math.max(feedHead()+8-f.scroll,y-78*k-21);
  const l=x+8,span=w-16;
  box(l,top,span,13,6,'#283447');
  box(l+(e.zone-e.radius)*span,top,2*e.radius*span,13,3,'#00c596');
  box(l+e.marker*span-3,top-4,6,21,2,WHITE,e.warning?feedRed:'#26334a',1.5);
  if(e.retry){
   const spanLeft=span*e.retry/18;
   box(l,top+15,spanLeft,3,1,'#de881c');
   label('补刀！再挥一次',card.x,top-11,12,'#a84a0a','center',750)
  }else if(e.hitBeat)
   label('命中，等待下一拍',card.x,top-10,12,okInk,'center',700);
  if(e.warning)label('错拍',card.x,top+25,12,feedRed,'center',800)
 }else if(e.key==='hurdle'&&f.main){
  const plan=cheeseRuns[e.pass%cheeseRuns.length];
  cheeseWheel(e,card,k);
  const cue=e.warning?'没躲开':e.good?'越过！':plan.fake&&e.run>plan.wait?'快刀':plan.name;
  hover(cue+'  '+(e.direction>0?'→':'←')+'  '+tally)
 }else if(e.key==='hurdle'){
  const xx=card.x+w*e.sweep;
  if(!e.good){
   const dir=e.direction;
   box(xx-4,y-21*k,8,22*k,2,feedRed);
   label(dir>0?'»':'«',xx+dir*13,y-15*k,22,feedRed,'center',900)
  }
  hover(e.warning?(f.main?'再跳一次':'碰到红线　−2 秒'):'避开红线  '+tally)
 }else if(e.key==='pin'){
  hover('最后一击  ↓  下劈');
  for(let j=0;j<20;j++){
   const a=(clock+j*17)%57/57;
   c.globalAlpha=1-a;
   label(j%2?'!':'#',x+w*j/20,y-55*a,15,feedRed,'center',800,mono)
  }
 }else if(e.key==='bug'){
  // Screen-space attack effects are composited over the ranking below.
 }else{
  hover(e.key==='repeat'?'重复推送  '+tally:e.warning?'需要下劈落地':'下劈破除  '+tally);
  const seg=w/e.goal;
  for(let i=0;i<e.goal;i++)box(x+i*seg+2,lineY,seg-4,7,2,i<e.count?okInk:'#ed9b4c')
 }
 c.restore()
}
function drawFeedRanking(f,t){
 const {right,side}=columns();
 if(!side||!f)return;
 const x=right-side,y=feedHead()+20,h=layout.floor-y-17;
 const stories=storiesFor(f.main),size=f.main?4:chapterSize;
 const start=Math.min(stories.length-size,Math.floor(f.cleared/size)*size);
 c.save();c.globalAlpha=t;
 box(x,y,side,h,10,WHITE);
 at(x+25,y+27,.83,()=>path('M0 -13Q2 -5 -6 -4L-7 -8Q-15 5 -3 11Q-6 4 0 1Q6 6 3 11Q16 5 7 -8L5 -3Q4 -10 0 -13Z',feedRed));
 label('头疼热榜',x+43,y+28,18,dark,'left',750);
 label(f.main?f.cleared+' / '+stories.length:['末班车','追查信号','剧场现场'][start/size],right-17,y+28,13,'#80838a','right',500);
 line(x+16,y+52,right-16,y+52,'#ebecef');
 const row=Math.min(48,(h-95)/size);
 for(let j=0;j<size;j++){
  const story=stories[start+j],mid=y+55+(j+.5)*row;
  const on=story.index===f.cleared+1,done=story.index<=f.cleared;
  if(rivals.rankRow(f,story,x,mid,side,row))continue;
  if(on)box(x+7,mid-row*.43,side-14,row*.86,6,'#fff1f1');
  label(done?'✓':String(story.index),x+23,mid,14,done?okInk:on?feedRed:'#949aa2','center',700);
  label(story.title,x+43,mid,14,on?feedRed:done?'#9098a0':dark,'left',on?650:450,sans,side-58);
 }
 const fy=y+h-20;
 label('本段进度',x+17,fy,12,'#757c86','left',500);
 for(let i=0;i<size;i++)box(x+85+i*(side-99)/size,fy-3,(side-99)/size-4,6,2,i+start<f.cleared?okInk:'#e8eaed');
 c.restore()
}
function drawFeed(){
 const L=level,f=L.feed,t=f?1:smooth((L.age-10)/38),s=layout.scale;
 const head=feedHead(),scroll=f?.scroll||0;
 c.save();c.globalAlpha=t;
 box(0,layout.shell,W,H-layout.shell,0,'#f6f7f9');
 if(f?.main)feedScenery(f,head);
 const col=columns();
 c.fillStyle='#dee2e8';c.beginPath();
 if(!f?.main)for(let x=col.left+7;x<col.left+col.field;x+=21){
  for(let y=head+scroll%21;y<layout.floor;y+=21){c.moveTo(x+.8,y);c.arc(x,y,.8,0,TAU)}
 }
 c.fill();
 c.save();c.beginPath();c.rect(0,head,W,layout.floor-head);c.clip();c.translate(0,scroll);
 const list=f?f.platforms:feedGeometry();
 // Make space for event art without hiding any playable surface.
 const activeCard=f?.main&&f.event&&list[f.cleared+1];
 for(const card of list.slice(1).reverse()){
  const top=card.y+scroll;
  if(top<head+6||top>layout.floor)continue;
  c.save();c.globalAlpha*=smooth((top-head-6)/23);
  if(activeCard&&card.index>activeCard.index){
   const gap=activeCard.y-card.y-card.h;
   const near=gap<(f.event.key==='bug'?175:120)*s;
   c.globalAlpha*=near ? .08 : .48
  }
  const available=layout.floor-top;
  if(card.id==='car-link'){
   const x=card.x-card.w/2;
   box(x,card.y,card.w,Math.min(available,card.h),4,'#fff7e0','#d69b24',1.6);
   label('懂车王 · 进入试驾 ↗',card.x,card.y+Math.min(22,card.h/2),14,'#5b3995','center',750,sans,card.w-12);
  }else if(f?.main)mainNewspaper(card);
  else if(available<card.h+1){
   const done=f&&card.index<=f.cleared;
   const x=card.x-card.w/2;
   if(available>9)box(x,card.y,card.w,available,6,'#fff');
   line(x+5,card.y,x+card.w-5,card.y,done?okInk:feedRed,2);
   if(available>27)label((done?'✓ ':'▶ ')+String(card.index).padStart(2,'0')+'  '+feedStories[card.index-1].title,card.x,card.y+15,12,'#697785','center',500,sans,card.w-22);
  }else newspaper(card,t);
  c.restore();
 }
 if(f){
  if(!f.main&&rivals.active())box(0,head-scroll,W,layout.floor-head,0,'#28182c18');
  line(0,layout.floor,W,layout.floor,'#c02939',3)
 }
 c.restore();
 drawFeedRanking(f,t);
 if(f)rivals.render();
 box(0,layout.shell,W,head-layout.shell,0,WHITE);
 const y=(head+layout.shell)/2,small=W<610;
 label('今日头疼',12,y,small?18:layout.short?19:27,'#ea303b','left',900);
 if(f?.main){
  label(f.cleared+' / '+mainFeedStories.length,W-18,y,15,dark,'right',800,mono);
  label('♥'.repeat(player.hp),W-92,y,15,feedRed,'right',650,sans);
  box(0,head-3,W,3,0,'#ebedf1');
  box(0,head-3,W*f.cleared/mainFeedStories.length,3,0,feedRed);
 }else if(f){
  const seconds=f.timeLeft/60, urgent=seconds<=5,critical=seconds<=3;
  const accent=critical?'#cf1835':urgent?'#ba6105':dark;
  const timerRight=W-(small?101:143);
  if(urgent&&!L.finished){
   const beat=.5+.5*Math.cos(TAU*seconds*(critical?2:1));
   const tint=critical?'#e42e40':'#ed8e20';
   const edge=clamp(1-seconds/5,0,1);
   const band=c.createLinearGradient(0,head,0,layout.floor);
   band.addColorStop(0,tint+'00');band.addColorStop(.7,tint+'10');band.addColorStop(1,tint+(critical?'45':'20'));
   c.save();c.globalAlpha=.55+beat*.3;
   c.fillStyle=band;c.fillRect(0,head,W,layout.floor-head);
   const scan=head+(layout.floor-head)*edge;
   for(const dir of [0,W]){
    const sign=dir? -1:1;
    line(dir+sign*3,head,dir+sign*3,scan,tint,4);
    for(let j=0;j<4;j++)line(dir,scan-j*6,dir+sign*(18-j*4),scan-j*6,tint,2)
   }
   c.restore();
   box(timerRight-(small?55:74),y-15,small?61:82,30,7,critical?'#ffeaed':'#fff2df',critical?tint:null,1+beat);
  }
  const timerX=W-(small?101:143);
  const progress=Math.min(f.cleared+1,feedCount)+' / '+feedCount;
  label(small?progress:progress+'　 本条剩余',timerX-(small?51:72),y,small?12:13,urgent?accent:'#626970','right',550);
  label(clockText(f.timeLeft),timerX,y,small?15:19,accent,'right',800,mono);
  for(let i=0;i<5;i++){
   const left=W-(small?87:124)+i*(small?15:22),w=small?12:18;
   const fill=clamp(player.hp-i,0,1);
   box(left,y-4,w,8,2,'#efdfdf');
   if(fill)box(left,y-4,w*fill,8,2,colorRed);
  }
  box(0,head-3,W,3,0,'#ebedf1');
  box(0,head-3,W*f.timeLeft/f.limit,3,0,critical?feedRed:urgent?'#ee8b2e':'#ee7770');
 }
 c.restore()
}
function endCard(){
 const f=level.feed,w=Math.min(W-34,380),x=(W-w)/2,y=H*.45;
 box(0,layout.shell,W,H-layout.shell,0,'#1a15214d');
 box(x,y-58,w,136,13,WHITE);
 if(f.main){
  label('缓存耗尽',W/2,y-25,22,dark,'center',700);
  label('已修复 '+f.cleared+' / '+mainFeedStories.length,W/2,y+9,14,'#626a75');
  label('点击从第 '+(f.checkpoint+1)+' 条重试',W/2,y+46,15,colorRed,'center',650);return
 }
 label(f.timeout?'本条时间到':f.lost?'缓存耗尽':'信息流已修复',W/2,y-25,22,dark,'center',700);
 label('已完成 '+f.cleared+' / '+feedCount+'　·　剩余 '+clockText(f.timeLeft),W/2,y+9,14,'#626a75','center',500);
 label(f.lost?'点击从第 '+(f.checkpoint+1)+' 条重试 · '+clockText(cardFrames(f.checkpoint)):location.hash==='#practice'?'点击重新挑战':'点击阅读现场报道',W/2,y+46,15,colorRed,'center',650,sans,w-30)
}
