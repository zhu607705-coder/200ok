'use strict';
// Ordered story beats. One clear opens exactly one new collision surface.
// Durations are simulation frames (60 Hz), independent of drawing speed.
// Last two fields: independent time in seconds and optional preview hash.
const feedStories=[
 ['城市','末班地铁，为一位乘客多等了三秒','train',180,1,10],
 ['科技','是谁把同一条热搜推了三次？','repeat',3,2,12],
 ['生活','今天的风，把伞吹到了隔壁街','wind',180,3,13],
 ['热榜','弹窗钳从热榜里爬了出来','bug',3,4,20, 'claw'],
 ['文化','图书馆里，一本书旅行了十年','relay',4,6,15, 'relay'],
 ['交通','三列末班车，接连驶过站台','express',3,1,16, 'express'],
 ['追踪','第一层推送下面，还藏着一条','dive',1,2,9],
 ['快讯','三条现场线索从天而降','catch',3,3,13, 'catch'],
 ['交通','红灯停，绿灯过街','signal',2,5,18, 'signal'],
 ['热榜','复写蛾复制了自己的影子','bug',4,4,23, 'mirror'],
 ['体育','四刀攻防，哪一招是虚晃？','duelist',4,1,19, 'feint'],
 ['追踪','还原断电前最后四次心跳','pulse',4,5,17, 'heartbeat'],
 ['演出','跳进舞台上的追光','landing',1,2,10, 'landing'],
 ['现场','两波人潮涌向剧场出口','hurdle',2,1,12],
 ['视频','接住四帧遗失的画面','catch',4,2,15],
 ['热榜','吞榜兽要霸占第一名','bug',6,4,28, 'king'],
 ['追踪','拦截最后四道异常信号','intercept',4,6,17, 'intercept'],
 ['置顶','击碎封印，修复置顶信息','pin',1,2,9, 'finalhit'],
].map(([category,title,key,goal,art,seconds,preview],i)=>({category,title,key,goal,art,seconds,preview,index:i+1}));
// Main story and the timed archive share physics, not checkpoint or timer rules.
// Telegraph, crossing and optional false start, in frames at 60 Hz.
const cheeseRuns=[
 {name:'慢刀',wait:38,roll:72},
 {name:'快刀',wait:28,roll:34},
 {name:'虚晃',wait:53,roll:40,fake:true},
 {name:'慢刀',wait:24,roll:82},
 {name:'快刀',wait:27,roll:30}
];
const mainFeedStories=[
 ['交通','西安地铁末班车二次开门，晚到乘客赶上列车','train',144,1,null,'华商报','https://m.thepaper.cn/newsDetail_forward_2896975','https://upload.wikimedia.org/wikipedia/commons/3/32/%E8%A5%BF%E5%AE%89%E5%9C%B0%E9%93%81%E8%88%AA%E5%A4%A9%E5%9F%8E%E7%AB%99_02.jpg','航天城站资料照 · Liuxingy / Wikimedia Commons'],
 ['交通','鸵鸟闯入荣乌高速天津段，交警跟车警示来车','signal',1,5,null,'环球网','https://mil.sina.cn/2022-01-04/detail-ikyamrmz3126905.d.html?vt=4','https://k.sinaimg.cn/n/sinakd20220104s/600/w384h216/20220104/68d4-675e8abdf244ff4c712ed06d2ca4d84d.gif/w300h300z1l10t10q100b99.jpg','环球网报道画面'],
 ['国际','浣熊闯入美国一家酒铺，在洗手间被发现','raccoon',1,3,null,'美联社','https://apnews.com/article/5109feb2ea9ab9bf8954ec3798689fd0','https://imgcdn.cna.com.tw/www/webphotos/WebCover/800/20251204/959x719_461814787569.jpg','汉诺威县动保部门 / 中央社'],
 ['国际','新西兰一机场提醒旅客：落客区拥抱最多三分钟','bug',1,4,4,'美联社','https://apnews.com/article/d6176082ffb6ab66e8d2f05dd590b8aa','https://assets.qz.com/media/857232943fa6378a87cb36d8cdb941f0.jpg','Quartz'],
 ['网络热梗','小猫舔脚舔到一半，突然停住','catch',5,3,null,'网络热梗','https://k.sina.com.cn/article_2431578944_90eef3400190174fi.html','https://n.sinaimg.cn/sinakd20240913s/794/w797h797/20240913/91e5-def0ee7b3acae2099fdf6fc927105012.jpg','Mibo咪宝 / 新浪转载'],
 ['文化','澳大利亚图书馆收到逾期约150年的还书','dive',1,6,null,'美联社','https://apnews.com/article/f4dc126f4eecd345f27f24fdb2742800','https://live-production.wcms.abc-cdn.net.au/603b1afdaf29ddb80c6a7a624b604714?impolicy=wcms_watermark_news&cropH=864&cropW=1536&xPos=0&yPos=0&width=862&height=485&imformat=generic','ABC News'],
 ['国际','格拉斯哥撤回抬高雕像底座计划，头顶路锥获保留','relay',1,3,null,'英国《卫报》','https://www.theguardian.com/uk-news/2013/nov/12/glasgow-council-withdraws-plan-traffic-cones-wellington-statue','https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Duke_of_Wellington_Statue_in_Glasgow_with_a_cone_on_his_head_-_geograph.org.uk_-_4854286.jpg/330px-Duke_of_Wellington_Statue_in_Glasgow_with_a_cone_on_his_head_-_geograph.org.uk_-_4854286.jpg','雕像资料照 · Garry Cornes / Geograph / CC BY-SA 2.0'],
 ['科技','纽约与都柏林恢复视频连线，遮挡镜头会模糊画面','bug',1,4,12,'美联社','https://apnews.com/article/ae721b2dec9afc1ac15184b5655fc8fa','https://toronto.citynews.ca/wp-content/blogs.dir/sites/10/2024/05/20240514160540-6643cc79167b340b875591bejpeg.jpg','Seth Wenig / 美联社'],
 ['体育','英国库珀山举行滚奶酪赛，选手沿陡坡追奶酪','hurdle',cheeseRuns.length,1,null,'美联社','https://apnews.com/article/35108c79613ed54579ca2f1d838ac22e','https://static.euronews.com/articles/stories/09/30/39/05/1920x1280_cmsv2_5fff0be9-d3e6-58ea-b822-3c5cc2d0df7f-9303905.jpg','Euronews'],
 ['科技','NASA直播误播演练音频，国际空间站澄清无险情','repeat',1,5,null,'Space.com','https://www.space.com/no-emergency-situation-on-space-station-leaked-simulation-audio','https://cdn.mos.cms.futurecdn.net/85zyvFzEYLMuCahcsNXS6m-1200-80.jpg','Space.com 报道配图'],
 ['交通','旧金山无人出租车停车时频繁鸣笛，Waymo更新软件','pulse',2,1,null,'Axios','https://www.axios.com/local/san-francisco/2024/08/13/waymo-sf-honking-feature-fix','https://cdn.abcotvs.com/dip/images/15179850_081224-kgo-waymo-cars-noise-img.jpg?w=992','ABC7'],
 ['置顶','年度热词揭晓，谁让大脑刷到宕机','bug',3,4,20]
].map(([category,title,key,goal,art,rival,source,url,photo,credit],i)=>({category,title,key,goal,art,rival,source,url,photo,credit,index:i+1}));
const catMemes=[
 ['先闻一下','https://k.sinaimg.cn/n/sinakd20240913s/439/w473h766/20240913/49be-216473b2748b3f63996e71a462bc399d.png/w700d1q75cms.jpg?by=cms_fixed_width'],
 ['等一下','https://k.sinaimg.cn/n/sinakd20240913s/663/w290h373/20240913/48f8-c9a4c29db428b7bedf5487861234a745.png/w700d1q75cms.jpg?by=cms_fixed_width'],
 ['不对劲','https://k.sinaimg.cn/n/sinakd20240913s/687/w286h401/20240913/8a6e-c6a286ade02ffc7edb84eae37082cd84.png/w700d1q75cms.jpg?by=cms_fixed_width'],
 ['当场愣住','https://n.sinaimg.cn/sinakd20240913s/794/w797h797/20240913/91e5-def0ee7b3acae2099fdf6fc927105012.jpg'],
 ['这脚谁的','https://n.sinaimg.cn/sinakd20240913s/654/w280h374/20240913/9696-gifd3f5c7edf73fa2882968c94aa9d8be46.gif'],
];
const catLanes=[-.29,.27,-.21,.32,0];
const mainFeedSave='200ok.toutiao.checkpoint.v1';
function storiesFor(main){return main?mainFeedStories:feedStories}
function loadMainCheckpoint(){
 try{
  const checkpoint=Number(localStorage.getItem(mainFeedSave));
  return [4,8,11].includes(checkpoint)?checkpoint:0;
 }catch{return 0}
}
function saveMainCheckpoint(checkpoint){
 try{localStorage.setItem(mainFeedSave,String(checkpoint))}catch{}
}

const deliveryOrder=[0,2,1,0];
const pulseCenters=[.37,.69,.27,.57];
const crossingRadius=.13;
const feedCount=feedStories.length,chapterSize=6;
const cardFrames=completed=>feedStories[completed].seconds*60;
const chapter=cleared=>Math.floor(Math.min(cleared,feedCount-1)/chapterSize);
const clockText=frames=>{
 const sec=Math.ceil(Math.max(0,frames)/60);
 return [Math.floor(sec/60),sec%60].map(v=>String(v).padStart(2,'0')).join(':')
};
function currentStory(f=level.feed){return storiesFor(f.main)[f.cleared]}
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
 const count=storiesFor(f.main).length;
 f.event=null;f.flash=35;
 burst(card.x,card.y,'#16986d',19);chime();
 dispatch('feed-event-cleared',{card:f.cleared,key:e.key,remaining:f.timeLeft});
 if(f.cleared===count){
  level.finished=true;clearInput();dispatch('feed-cleared');return;
 }
 if(f.main){
  if([4,8,11].includes(f.cleared)){
   f.checkpoint=f.cleared;player.hp=5;saveMainCheckpoint(f.checkpoint);
   hint('已存档，生命值回满',80)
  }else hint('已修复 '+f.cleared+' / '+count,50);
  return
 }
 f.checkpoint=f.cleared;
 f.timeLeft=f.limit=cardFrames(f.cleared);
 if(f.cleared%chapterSize===0){
  player.hp=5;
  hint('本段完成，生命值回满',90)
 }else hint('已完成 '+f.cleared+' / '+feedCount+'　下一条 '+(f.platforms[f.cleared+1].x>card.x?'↗':'↖'),48);
}
function credit(e){
 e.count++;e.glow=16;
 burst(player.x,player.y-9*layout.scale,'#008978',7);
 tone(410+e.count*65,760,.1);
 if(e.count>=e.goal)finishBeat()
}
function startRival(card){
 const {key,goal}=storiesFor(level.feed.main)[card.index-1];
 level.feed.event={key,goal,count:0,age:0,glow:0,jumped:false,warning:0,hit:level.slashId};
 level.tipTime=0;dispatch('feed-event',{card:card.index,key});rivals.begin(card)
}
function feedLanding(card,hammer){
 const f=level.feed;
 if(f.depart){
  if(card.id==='car-link')f.depart.ready=true;
  f.depart.jump=true;
  return
 }
 f.highest=Math.max(f.highest,card.index);
 if(card.index!==f.cleared+1){
  if(f.event)f.event.jumped=false;
  return;
 }
 if(!f.event){
  const {key,goal}=currentStory(f);
  if(key==='bug'){
   if(f.main&&card.index===mainFeedStories.length&&!hammer)return;
   startRival(card);return
  }
  f.event={key,goal,count:0,age:0,glow:0,jumped:false,warning:0,hit:level.slashId};
  level.tipTime=0;dispatch('feed-event',{card:card.index,key});
  if(key==='express'||key==='duelist')crossings.prepare(f.event,card);
  if(f.main&&key==='hurdle')startCheese(f.event,card,0);
  if(key==='relay')f.event.lane=f.main?1:deliveryOrder[0];
  if(key==='pulse')Object.assign(f.event,{marker:0,zone:pulseCenters[0],radius:.13-Math.floor(f.cleared/chapterSize)*.014});
  if(key==='catch')Object.assign(f.event,{target:f.main?catLanes[0]:-.31,fall:0});
  if(key==='signal')Object.assign(f.event,{target:player.x>card.x?-.30:.30,remaining:1,red:false,amber:false});
  if(key==='intercept')Object.assign(f.event,{side:-1,bolt:card.x-card.w*.59});
  if(key==='landing')f.event.target=player.x>card.x?-.29:.29;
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
 if(iaido.shown(player.iai)&&player.iai.phase!=='cut')return player.iai.phase==='ready'?'[居合] 已蓄满 · 松开拔刀':'[居合] 蓄力中 · 松开拔刀';
 const f=level.feed,e=f.event,story=currentStory(f);
 if(f.depart)return '二段跳 · 跳起后在空中再按一次空格，落到试驾链接';
 if(f.main&&!e&&story?.rival===20&&player.on==='card12')return '[下劈] 跳起后按 S + J，打开置顶封印';
 if(!story)return '';
 if(e?.key==='bug')return rivals.hintText();
 if(!e||player.on&&player.on!==('card'+story.index)){
  const dx=f.platforms[story.index].x-player.x;
  return '[跳跃] 登上第 '+story.index+' 条 '+(Math.abs(dx)<30?'↑':dx>0?'↗':'↖');
 }
 const tally='　'+e.count+' / '+e.goal;
 switch(e.key){
  case 'raccoon':return '[点击洗手间门 / E] 看看里面是谁';
  case 'catch':return (f.main?'[左右移动] 站在绿标下接猫梗图':'[左右移动] 站在绿标下接住碎片')+tally;
  case 'signal':
   if(e.foul)return '[闯红灯] 扣 1 秒，等下次绿灯';
   if(e.red)return '[红灯] 保持静止，不要动';
   if(e.amber)return '[黄灯] 松开方向，准备停下';
   return '[绿灯] 走进旗区，黄灯时收步';
  case 'landing':return '[定点跳跃] 落进金色追光内'+tally;
  case 'intercept':return '[挥刀] 迎着红色信号，在蓝区拦截'+tally;
  case 'train':return '[车门锁定] 禁止移动，等末班车发车';
  case 'repeat':return '[原地跳] 跳起再落回本条'+tally;
  case 'dive':return (layout.touch?'[下劈] 跳起后下推摇杆':'[下劈] 跳起后 S + 攻击')+tally;
  case 'wind':return '[逆风移动] 留在绿色区域内　'+Math.floor(e.count/e.goal*100)+'%';
  case 'relay':return '[移动] 站到亮起的字母上挥剑'+tally;
  case 'pin':return layout.touch?'[最后一击] 上推跳起，再下推砸碎置顶':'[最后一击] 跳起后 S + 攻击，砸碎置顶';
  case 'pulse':return e.retry?'[补刀] 现在再挥一刀'+tally:'[节拍] 指针进入绿色区时挥剑'+tally;
  case 'express':case 'duelist':return crossings.hint(e);
  case 'hurdle':return (f.main?'[跳跃] 跳过滚来的奶酪，留心变速':'[跳跃] 红线扫过时保持腾空')+tally;
 }
}
function updateFeedClock(){
 const f=level.feed;
 if(f.flash)f.flash--;
 if(f.main)return true;
 f.timeLeft--;
 if(f.timeLeft<=0){
  f.lost=true;f.timeout=true;level.finished=true;clearInput();tone(320,65,.44);return false
 }
 const seconds=f.timeLeft/60;
 if(seconds===5||seconds===3)dispatch('refresh-warning',{seconds});
 if(seconds<=3&&f.timeLeft%60===0)tone(720,305,.085,0,.05);
 return true
}
const amberFrames=48,redFrames=60;
function redSignal(){
 const e=level?.feed?.event;
 return e?.key==='signal'&&e.red&&!level.finished;
}
function foulSignal(){
 const f=level.feed,e=f.event;
 if(e.foul)return;
 e.foul=true;e.crossed=false;
 f.timeLeft=Math.max(1,f.timeLeft-60);tone(240,90,.18);
}
function crossingStep(e,on,here){
 const inside=on&&Math.abs(here-e.target)<=crossingRadius;
 if(!e.red&&!e.amber){
  // The player reaching the flag, not a clock, triggers amber.
  if(inside){
   e.amber=true;e.left=amberFrames;e.remaining=1;tone(550,440,.09);
  }
  return;
 }
 if(e.amber){
  e.remaining=--e.left/amberFrames;
  if(e.left)return;
  e.amber=false;e.red=true;e.left=redFrames;e.remaining=1;
  e.crossed=inside;e.stopTime=gameTime;
  tone(320,130,.15);
  if(!on||player.vx||player.vy||Math.abs(player.push)>.001||player.swing||player.jumpBuffer||shots.state().held)foulSignal();
  queued=null;shots.stop();shots.cancelPose();
  return;
 }
 if(!inside)e.crossed=false;
 if(!on||held('left')||held('right')||held('up')||held('down'))foulSignal();
 e.remaining=--e.left/redFrames;
 if(e.left)return;
 const passed=e.crossed&&!e.foul;
 e.red=e.crossed=e.foul=false;e.remaining=1;
 if(passed||inside)e.target*=-1;
 if(passed)credit(e);
 if(level.feed.event)tone(680,960,.12);
}
function startCheese(e,card,pass){
 const direction=pass%2?-1:1;
 Object.assign(e,{pass,direction,sweep:-direction*.59,run:0,checked:false,good:false,
  previousX:(player.x-card.x)/card.w});
}
function rollCheese(e,card,here){
 const plan=cheeseRuns[e.pass%cheeseRuns.length],d=e.direction;
 const before=e.sweep,previous=e.previousX;
 e.previousX=here;
 const elapsed=++e.run-plan.wait;
 if(elapsed<=0){
  // A short wind-up rocks the wheel without entering the playable lane.
  e.sweep=d*(-.59+(plan.fake ? .105 : .024)*Math.sin(Math.PI*e.run/plan.wait)**2);
  if(elapsed===-12)tone(440,plan.roll<45?1140:620,.09);
  return
 }
 const u=elapsed/plan.roll;
 e.sweep=d*(1.18*u-.59);
 if(elapsed===1)tone(650,120,plan.roll/230,.01,.04,'triangle');
 // Meet the moving player once, including when both cross between frames.
 if(!e.checked&&(previous-before)*d>=0&&(here-e.sweep)*d<=0&&Math.abs(here)<=.54){
  e.checked=true;
  e.good=e.jumped&&player.y<card.y-21*layout.scale;
  if(!e.good){e.warning=24;tone(270,80,.15)}
 }
 if(u>=1){
  if(e.good)credit(e);
  if(level.feed.event===e)startCheese(e,card,e.pass+1)
 }
}
function tickEvent(){
 const f=level.feed,e=f.event;
 if(!e||level.finished)return;
 const card=f.platforms[f.cleared+1],on=player.on===card.id;
 const here=(player.x-card.x)/card.w;
 const hit=on&&player.swing>0&&level.slashId!==e.hit;
 if(player.swing)e.hit=level.slashId;
 const tier=chapter(f.cleared);
 e.age++;
 if(e.warning)e.warning--;
 if(e.glow)e.glow--;
 switch(e.key){
  case 'raccoon':
   if(e.playing&&clock-e.playing>=175)credit(e);
   break;
  case 'catch':{
   const period=f.main?66:tier===2?52:64;
   const phase=(e.age-1)%period;
   e.target=(f.main?catLanes:[-.31,.28,-.12,.33])[e.count];
   e.fall=phase/(period-1);
   if(phase===period-1){
    if(on&&Math.abs(here-e.target)<=.13)credit(e);
    else{e.warning=19;tone(240,110,.09)}
   }
   break
  }
  case 'signal':crossingStep(e,on,here);break;
  case 'intercept':{
   const period=tier===2?62:76,phase=(e.age-1)%period;
   e.side=e.count%2===0?-1:1;
   e.progress=phase/(period-1);
   e.bolt=card.x+card.w*e.side*(.59-e.progress*1.18);
   const distance=(e.bolt-player.x)*e.side;
   const reach=Math.min(card.w*.32,88*layout.scale);
   if(phase===0){e.blocked=false;e.missed=false;tone(360,740,.085)}
   if(on&&!e.blocked&&!e.missed){
    if(swordLive(player)&&player.bladeFace===e.side&&distance>=-6&&distance<=reach){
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
  const order=f.main?[1]:deliveryOrder;
  e.lane=order[e.count];
   if(hit){
    if(Math.abs(here-(e.lane-1)*.32)<.16){credit(e);if(f.event)e.lane=order[e.count]}
    else e.warning=24;
   }
   break;
  case 'pulse':{
   const period=105-tier*8;
   e.zone=pulseCenters[e.count];
   e.radius=.13-tier*.014;
   // Heartbeat alone grants a short grace beat. A second explicit press
   // can cancel recovery immediately, but the missed swing cannot score.
   if(e.retry){
    e.age--;
    e.retry--;
    e.marker=e.zone+e.radius*(1-e.retry/9);
    if(hit){
     e.retry=0;e.hitBeat=true;e.warning=0;credit(e);
     if(f.event)e.zone=pulseCenters[e.count]
    }
    break;
   }
   e.marker=(e.age%period)/period;
   if(e.age%period===0){e.hitBeat=false;e.tried=false}
   if(hit&&!e.hitBeat){
    if(Math.abs(e.marker-e.zone)<=e.radius){
     e.hitBeat=true;credit(e);
     if(f.event)e.zone=pulseCenters[e.count]
    }else if(!e.tried){
     e.retry=18;e.tried=true;e.warning=0;e.marker=e.zone-e.radius;
     tone(300,620,.08);burst(player.x,player.y-22*layout.scale,'#ef9730',5)
    }else if(!e.glow){e.warning=24;tone(180,80,.08)}
   }
   break;
  }
  case 'express':case 'duelist':crossings.step(e,card,on,here);break;
  case 'hurdle':{
   if(f.main){rollCheese(e,card,here);break}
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
    else if(on){e.warning=35;if(!f.main)f.timeLeft=Math.max(1,f.timeLeft-120);tone(270,80,.15)}
   }
   break;
  }
  case 'bug':rivals.step();break;
 }
}
