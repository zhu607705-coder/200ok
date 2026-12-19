'use strict';
// Ordered story beats. One clear opens exactly one new collision surface.
// Durations are simulation frames (60 Hz), independent of drawing speed.
const feedStories=[
 ['城市','末班地铁，为一位乘客多等了十秒','train',600,1],
 ['科技','是谁把同一条热搜推了三次？','repeat',3,2],
 ['生活','今天的风，把伞吹到了隔壁街','wind',240,3],
 ['热榜','弹窗钳从热榜里爬了出来','bug',3,4],
 ['数码','旧电脑又多撑了一个春天','pulse',3,5],
 ['文化','图书馆里，一本书旅行了十年','relay',4,6],
 ['交通','三列末班车，接连驶过站台','hurdle',3,1],
 ['追踪','第一层推送下面，还藏着一条','dive',2,2],
 ['快讯','三条现场线索从天而降','catch',3,3],
 ['交通','红灯停，绿灯过街','signal',2,5],
 ['教育','接力送书，五位读者签收','relay',5,6],
 ['热榜','复写蛾复制了自己的影子','bug',4,4],
 ['体育','跨过四道栏，才能拿到接力棒','hurdle',4,1],
 ['演出','跳进舞台上的两束追光','landing',2,2],
 ['数码','旧硬盘里，三层文件被加密','dive',3,5],
 ['追踪','还原断电前最后四次心跳','pulse',4,5],
 ['现场','舞台侧风加剧，追光灯偏离','wind',330,3],
 ['视频','拦截两侧飞来的干扰信号','intercept',3,6],
 ['现场','四波人潮涌向剧场出口','hurdle',4,1],
 ['热榜','吞榜兽要霸占第一名','bug',6,4],
 ['音乐','在第四声鼓点后，灯光恢复','pulse',4,5],
 ['视频','接住四帧遗失的画面','catch',4,2],
 ['追踪','拦截最后四道异常信号','intercept',4,6],
 ['置顶','修复信息流，打开现场报道','pin',1,2]
].map(([category,title,key,goal,art],i)=>({category,title,key,goal,art,index:i+1}));
const deliveryOrder=[0,2,1,0,2,0];
const pulseCenters=[.37,.69,.27,.57];
const feedLimit=180*60;
const feedCount=feedStories.length;
const clockText=frames=>{
 const sec=Math.ceil(Math.max(0,frames)/60);
 return [Math.floor(sec/60),sec%60].map(v=>String(v).padStart(2,'0')).join(':')
};
function currentStory(f=level.feed){return feedStories[f.cleared]}
function lockedInTrain(){return level?.feed?.event?.key==='train'&&!level.finished}
function feedSurfaces(){
 const f=level.feed;
 return f.platforms.slice(0,f.cleared+2);
}
function feedTakeoff(id){
 const f=level.feed;
 if(f?.event)f.event.jumped=id==='card'+(f.cleared+1);
}
function finishBeat(){
 const f=level.feed,e=f.event;
 if(!e)return;
 const card=f.platforms[++f.cleared];
 f.event=null;f.flash=35;
 burst(card.x,card.y,'#16986d',19);chime();
 dispatch('feed-event-cleared',{card:f.cleared,key:e.key,remaining:f.timeLeft});
 if(f.cleared===feedCount){
  level.finished=true;clearInput();dispatch('feed-cleared');return;
 }
 if(f.cleared%8===0){
  f.checkpoint=f.cleared;
  player.hp=5;
  hint('已保存进度，生命值回满',90)
 }else hint('已完成 '+f.cleared+' / '+feedCount+'　下一条 '+(f.platforms[f.cleared+1].x>card.x?'↗':'↖'),48);
}
function credit(e){
 e.count++;e.glow=16;
 burst(player.x,player.y-9*layout.scale,'#008978',7);
 tone(410+e.count*65,760,.1);
 if(e.count>=e.goal)finishBeat()
}
function feedLanding(card,hammer){
 const f=level.feed;
 f.highest=Math.max(f.highest,card.index);
 if(card.index!==f.cleared+1){
  if(f.event)f.event.jumped=false;
  return;
 }
 if(!f.event){
  const {key,goal}=currentStory(f);
  f.event={key,goal,count:0,age:0,glow:0,jumped:false,warning:0,hit:level.slashId};
  level.tipTime=0;dispatch('feed-event',{card:card.index,key});
  if(key==='landing')f.event.target=player.x>card.x?-.29:.29;
  if(key==='bug'){rivals.begin(card);return}
  if(key==='pin'){if(hammer)rivals.detonate();else tone(570,92,.23);return}
  if(key==='train'){
   clearInput();Object.assign(player,{vx:0,push:0,swing:0,drop:null});
   tone(640,340,.22);tone(340,240,.22,.23)
  }
  return;
 }
 const e=f.event;
 if(e.key==='landing'&&e.jumped){
  if(Math.abs((player.x-card.x)/card.w-e.target)<=.14){
   e.target*=-1;credit(e)
  }else e.warning=36;
  e.jumped=false;return
 }
 if(e.key==='pin'&&hammer){rivals.detonate();return}
 if(e.jumped&&(e.key==='repeat'||(e.key==='dive'&&hammer)))credit(e);
 else if(e.key==='dive')e.warning=35;
 e.jumped=false
}
function feedHint(){
 const f=level.feed,e=f.event,story=currentStory(f);
 if(!story)return '';
 if(!e||player.on&&player.on!==('card'+story.index)){
  const dx=f.platforms[story.index].x-player.x;
  return '[跳跃] 登上第 '+story.index+' 条 '+(Math.abs(dx)<30?'↑':dx>0?'↗':'↖');
 }
 const tally='　'+e.count+' / '+e.goal;
 switch(e.key){
  case 'catch':return '[左右移动] 站在绿标下接住碎片'+tally;
  case 'signal':return e.red?'[红灯] 松开方向，停在原地'+tally:'[绿灯] 跑到亮起的旗子处'+tally;
  case 'landing':return '[定点跳跃] 落进金色追光内'+tally;
  case 'intercept':return '[挥刀] 迎着红色信号，在蓝区拦截'+tally;
  case 'train':return '[车门锁定] 禁止移动，等末班车发车';
  case 'repeat':return '[原地跳] 跳起再落回本条'+tally;
  case 'dive':return (layout.touch?'[下劈] 跳起后下推摇杆':'[下劈] 跳起后 S + 攻击')+tally;
  case 'wind':return '[逆风移动] 留在绿色区域内　'+Math.floor(e.count/e.goal*100)+'%';
  case 'relay':return '[移动] 站到亮起的编号上挥剑'+tally;
  case 'bug':return rivals.hintText();
  case 'pin':return layout.touch?'[最后一击] 上推跳起，再下推砸碎置顶':'[最后一击] 跳起后 S + 攻击，砸碎置顶';
  case 'pulse':return '[节拍] 指针进入绿色区时挥剑'+tally;
  case 'hurdle':return '[跳跃] 红线扫过时保持腾空'+tally;
 }
}
function updateFeedClock(){
 const f=level.feed;
 if(f.flash)f.flash--;
 f.timeLeft--;
 if(f.timeLeft<=0){
  f.lost=true;f.timeout=true;level.finished=true;clearInput();tone(320,65,.44);return false
 }
 const seconds=f.timeLeft/60;
 if(seconds===60||seconds===30||seconds===10){
  tone(630,870,.12);tone(850,1120,.14,.14);
  dispatch('refresh-warning',{seconds})
 }else if(seconds<30&&f.timeLeft%(seconds<=10?30:60)===0){
  tone(seconds<=10?840:580,305,.085,0,seconds<=10?.08:.046);
 }
 return true
}
function tickEvent(){
 const f=level.feed,e=f.event;
 if(!e||level.finished)return;
 const card=f.platforms[f.cleared+1],on=player.on===card.id;
 const here=(player.x-card.x)/card.w;
 const hit=on&&player.swing>0&&level.slashId!==e.hit;
 if(player.swing)e.hit=level.slashId;
 const tier=Math.floor(f.cleared/8);
 e.age++;
 if(e.warning)e.warning--;
 if(e.glow)e.glow--;
 switch(e.key){
  case 'catch':{
   const period=tier===2?52:64;
   const phase=(e.age-1)%period;
   e.target=[-.31,.28,-.12,.33][e.count];
   e.fall=phase/(period-1);
   if(phase===period-1){
    if(on&&Math.abs(here-e.target)<=.13)credit(e);
    else{e.warning=19;tone(240,110,.09)}
   }
   break
  }
  case 'signal':{
   // One crossing per green. Stopping is part of the challenge.
   const phase=(e.age-1)%108;
   e.target=e.count===0?-.30:.30;
   e.red=phase>=69;e.amber=phase>=54&&!e.red;
   if(phase===0){e.crossed=false;tone(680,960,.12)}
   if(e.red){
    if(phase===69)tone(320,130,.15);
    if(phase>74&&on&&Math.abs(player.vx)>.1&&!e.foul){
     e.foul=true;e.warning=28;e.crossed=false;
     f.timeLeft=Math.max(1,f.timeLeft-60);tone(240,90,.18)
    }
    if(phase===107){
     if(e.crossed&&!e.foul&&on&&Math.abs(here-e.target)<=.13)credit(e);
     e.foul=false
    }
   }else e.crossed=on&&Math.abs(here-e.target)<=.13;
   break
  }
  case 'intercept':{
   const period=tier===2?62:76,phase=(e.age-1)%period;
   e.side=e.count%2===0?-1:1;
   e.progress=phase/(period-1);
   e.bolt=card.x+card.w*e.side*(.59-e.progress*1.18);
   const distance=(e.bolt-player.x)*e.side;
   const reach=Math.min(card.w*.32,88*layout.scale);
   if(phase===0){e.blocked=false;e.missed=false;tone(360,740,.085)}
   if(on&&!e.blocked&&!e.missed){
    if(player.swing>=6&&player.bladeFace===e.side&&distance>=-6&&distance<=reach){
     e.blocked=true;burst(e.bolt,card.y-30*layout.scale,'#167dd9',14);
     credit(e)
    }else if(distance< -6){e.missed=true;e.warning=19;tone(220,110,.08)}
   }
   break
  }
  case 'train':
   if(++e.count>=e.goal){clearInput();finishBeat()}
   else if(e.count%60===0)tone(640,380,.07);
   break;
  case 'wind':
   e.wind=Math.sin(e.age*.044)+.38*Math.cos(e.age*.079);
   e.center=.19*Math.sin(e.age*.022);
   if(on){
    player.push=e.wind*card.w*(.006+tier*.001);
    if(Math.abs(here-e.center)<.185)e.count++;
    if(e.count>=e.goal){player.push=0;finishBeat()}
   }
   break;
  case 'relay':
   e.lane=deliveryOrder[e.count];
   if(hit){
    if(Math.abs(here-(e.lane-1)*.32)<.16){credit(e);if(f.event)e.lane=deliveryOrder[e.count]}
    else e.warning=24;
   }
   break;
  case 'pulse':{
   const period=105-tier*8;
   e.zone=pulseCenters[e.count];
   e.radius=.13-tier*.014;
   e.marker=(e.age%period)/period;
   if(e.age%period===0)e.hitBeat=false;
   if(hit&&!e.hitBeat){
    if(Math.abs(e.marker-e.zone)<=e.radius){
     e.hitBeat=true;credit(e);
     if(f.event)e.zone=pulseCenters[e.count]
    }else if(!e.glow){e.warning=24;tone(180,80,.08)}
   }
   break;
  }
  case 'hurdle':{
   const period=132-tier*9;
   const elapsed=e.age%period;
   const sign=Math.floor(e.age/period)%2?-1:1;
   e.direction=sign;
   const prev=e.sweep;
   e.sweep=sign*clamp((elapsed-period*.62)/(period*.52),-.59,.59);
   if(!elapsed){e.checked=false;e.good=false}
   if(elapsed&&prev!==undefined&&!e.checked&&Math.abs(here)<=.55&&
      (prev-here)*sign<=.03&&(e.sweep-here)*sign>=-.03){
    e.checked=true;
    if(e.jumped&&player.y<card.y-18*layout.scale){e.good=true;credit(e)}
    else if(on){e.warning=35;f.timeLeft=Math.max(1,f.timeLeft-120);tone(270,80,.15)}
   }
   break;
  }
  case 'bug':rivals.step(card);break;
 }
}
