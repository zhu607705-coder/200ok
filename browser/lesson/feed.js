'use strict';
// A vertical feed. All collision heights are in page coordinates, camera
// scrolling changes only the drawing transform.
const headlines=[
 ['城市','末班地铁，为一位乘客多等了十秒'],
 ['科技','是谁把同一条热搜推了三次？'],
 ['生活','今天的风，把伞吹到了隔壁街'],
 ['热榜','弹窗里住着一只小虫'],
 ['数码','旧电脑又多撑了一个春天'],
 ['文化','图书馆里，一本书旅行了十年'],
 ['科技','最后一条重复推送来自哪里？'],
 ['置顶','修复信息流']
];
function feedGeometry(){
 const width=Math.min(W-32,948),w=Math.min(width*.45,330),s=layout.scale;
 const cards=[.5,.23,.49,.76,.48,.23,.5,.76,.49].map((f,i)=>({
  id:i?'card'+i:'floor',x:W/2+width*(f-.5),y:layout.floor-i*geometry().step,
  w:i?w:W,h:Math.min(95*s,geometry().step*.71),index:i
 }));
 return cards
}
function feedSpeed(){return Math.min(515,Math.max(255,W*.48))}
function startFeed(skip=false){
 clearInput();level.fragments=[];level.particles=[];level.tipTime=0;level.finished=false;
 const platforms=feedGeometry();
 const bugs=[0,3,6].map((index,i)=>{
  const card=platforms[index];
  return {index,hp:3,x:index?card.x:W/2+Math.min(136,W*.32),y:card.y,dir:-1,hurt:0,flash:0}
 });
 level.feed={platforms,bugs,scroll:0,remain:3,highest:0,lost:false};
 Object.assign(player,{hp:5,cache:0,inv:0,on:skip?'floor':null,x:W*.5,y:skip?layout.floor:layout.shell+10,
   vx:0,vy:0,push:0,dive:false,face:1,jumpBuffer:0,swing:0,drop:null});
 setStage(skip?'feed':'airdrop');tabCursor.init()
}
function resizeFeed(old,oldGeom){
 const f=level.feed,k=geometry().step/oldGeom.step;
 player.y=layout.floor+(player.y-old.floor)*k;
 f.platforms=feedGeometry();f.scroll*=k;
 for(const b of f.bugs){
  const card=f.platforms[b.index];
  b.x=b.index?card.x:W*.68;b.y=card.y
 }
}
function airdrop(){
 const p=player,t=sat(level.age/31);
 p.y=lerp(layout.shell+5,layout.floor,t*t);p.vy=t*1250;
 if(t>=1){p.vy=0;p.on='floor';setStage('feed');tone(190,52,.14);burst(p.x,p.y,'#dd3945',20)}
}
function feedLanding(card){
 const f=level.feed;
 if(card.index>f.highest){f.highest=card.index;tone(450,540+50*card.index,.09)}
 if(card.index===8){
  if(!f.remain){level.finished=true;chime();dispatch('feed-cleared')}
  else hint('还有杂点虫。按 S 逐层返回，清除后再来。',125)
 }
}
function tickFeed(){
 const f=level.feed;
 for(const b of f.bugs){
  const card=f.platforms[b.index];
  const mid=b.index?card.x:W/2+Math.min(110,W*.26);
  const range=Math.min(66*layout.scale,card.w*.29);
  fightBug(b,mid-range,mid+range)
 }
 f.remain=f.bugs.filter(b=>b.hp>0).length;
 const target=clamp(layout.floor-player.y-(layout.floor-layout.shell)*.29,0,8*geometry().step);
 f.scroll=lerp(f.scroll,target,.145)
}
function feedHead(){return layout.shell+(layout.short?35:64)}
function cover(card,x,y,w,h){
 const id=card.index;
 c.save();c.beginPath();c.roundRect(x,y,w,h,4);c.clip();
 c.translate(x,y);c.scale(w/96,h/72);
 // Original miniature illustrations, drawn on a 96 by 72 grid.
 const bg=['','#253554','#1d345d','#8db3b6','#eadcf8','#284642','#e3a774','#213846'][id];
 box(0,0,96,72,0,bg);
 if(id===1){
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
  for(let i=0;i<55;i++){const x=i*17%96,y=i*29%72;line(x,y,x-3,y+7,'#e0eeef',1)}
  line(50,29,50,58,dark,3);path('M50 58Q50 69 42 63',null,dark,3);
  path('M11 39Q49 -15 88 39Q72 31 61 39Q48 32 35 39Q27 31 11 39Z','#ffd651');
  path('M35 39Q47 -8 61 39Q48 32 35 39Z','#f99826');
 }else if(id===4){
  pests.bug(46,63,.94,3,0)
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
function newspaper(card,t){
 const x=card.x-card.w/2,y=card.y,w=card.w,h=card.h;
 const [category,title]=headlines[card.index-1],last=card.index===8;
 const sz=clamp(h*.19,11,17);
 const thumb=last?0:Math.min(w*.32,h*1.12);
 const textW=w-thumb-26;
 c.save();c.translate(0,(1-t)*(H*.6+card.index*28));
 shade(7,3,()=>box(x,y,w,h,7,last?'#e7313d':WHITE),'#4f1a281f');
 box(x,y,w,3,1,last?'#8e1627':'#ed4853');
 const lines=title.length*sz>textW&&!last?[title.slice(0,Math.ceil(title.length/2)),title.slice(Math.ceil(title.length/2))]:[title];
 lines.forEach((l,i)=>label(l,x+10,y+h*(lines.length>1?.24+.26*i:.4),sz,last?WHITE:'#25232a','left',700,sans,textW));
 label(category+'   /   '+String(card.index).padStart(2,'0'),x+10,y+h*.8,Math.max(9,sz-4),last?'#ffe5e7':'#b23543','left',550,sans,textW);
 if(thumb)cover(card,x+w-thumb-8,y+9,thumb,h-15);
 c.restore()
}
function drawFeed(){
 const L=level,f=L.feed,t=f?1:smooth((L.age/48-.2)/.8),s=layout.scale;
 const head=feedHead();
 c.save();c.globalAlpha=t;
 box(0,layout.shell,W,H-layout.shell,0,'#f5f5f5');
 c.save();c.translate(0,f?.scroll||0);
 const list=f?f.platforms:feedGeometry();
 for(const card of list.slice(1))newspaper(card,t);
 if(f){
  for(const b of f.bugs)if(b.hp||b.flash)pests.bug(b.x,b.y,s,b.hp||1,gameTime,b.dir,b.flash>0,b.hurt/10);
  box(0,layout.floor,W,H,0,'#ececed');
  line(0,layout.floor,W,layout.floor,'#c02939',3)
 }
 c.restore();
 box(0,layout.shell,W,head-layout.shell,0,WHITE);
 const y=(head+layout.shell)/2;
 label('今日头条',14,y,layout.narrow?21:layout.short?19:29,'#ea303b','left',900);
 label('01   信息流瀑布迷宫',layout.narrow?114:159,y,layout.narrow?13:16,dark,'left',650,sans,W*.45);
 if(W>=900){
  ['推荐','热榜','科技','城市','生活'].forEach((word,i)=>{
   const x=W/2-90+i*72;
   label(word,x,y,15,i?'#515760':'#df2836','center',i?500:750);
   if(!i)box(x-12,y+16,24,3,1,'#df2836')
  })
 }
 if(f){
  for(let i=0;i<5;i++)box(W-(layout.narrow?87:145)+i*(layout.narrow?15:26),y-4,layout.narrow?12:22,8,2,i<player.hp?colorRed:'#efdfdf');
  if(L.stage==='airdrop')for(let j=0;j<13;j++){
   c.globalAlpha=(1-j/13)*.74;label('+:;/@'[j%5],player.x+Math.sin(j*15)*6,player.y-j*11,12,'#eb3949','center',800,mono)
  }
 }
 c.restore()
}
function endCard(){
 const w=Math.min(W-34,380),x=(W-w)/2,y=H*.45;
 box(0,layout.shell,W,H-layout.shell,0,'#1a15214d');
 box(x,y-52,w,126,13,WHITE);
 label(level.feed.lost?'缓存耗尽':'信息流已修复',W/2,y-12,22,dark,'center',700);
 label('点击重新挑战  /  点击新标签页重玩序章',W/2,y+33,13,colorRed,'center',550,sans,w-30)
}
