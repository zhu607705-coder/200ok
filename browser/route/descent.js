'use strict';
// The feed and its hazards share world coordinates. Only the camera scrolls.
function createHeadlineDescent(g, {finish, bounce, strike, reset}) {
  const {p}=g;
  const L=194, R=986, top=238, step=113;
  const red='#e92e43', teal='#007e84', dark='#1a273c', grey='#697589', amber='#b45b06';
  const yOf=n=>top+step*n, fmt=n=>String(n).padStart(2,'0');
  // Each section adds a new tell. The same inputs always encounter the same layout on retry.
  // Each news channel is a short sequence, with one saved landing.
  const sections=[
    ['推荐','山野影像','+..^!',[747,401,799,492,780]],
    ['热点','真假热搜','+!?>~',[350,741,324,705,386]],
    ['社会','突发快讯','+<BF^',[746,364,824,420,745]],
    ['娱乐','现场直击','+S?BF',[321,765,354,801,311]]
  ];
  const feed=sections.flatMap(([channel,title,pattern,lanes],zone)=>
    [...pattern].map((kind,i)=>({kind,zone,home:lanes[i],dir:i===0?1:Math.sign(lanes[i]-lanes[i-1])})));
  const bottom=feed.length;
  feed.push({kind:'#',zone:sections.length,home:590,dir:1});
  const channelAt=n=>sections[feed[n].zone]?.[0]||'热榜';
  const types={
    '.':['普通','踩到青色裂口，空格劈穿'], '^':['尖刺','空格跳过红刺'], '!':['伏刺','红框锁定后立刻离开'],
    '?':['假出口','裂口会突然挪位'], '>':['伸缩','瞄准移动的裂口'], '~':['传送','逆着传送带移动'],
    '<':['回弹','靠近时裂口会弹开'], 'B':['水军','空格越过或下劈水军'],
    'F':['快讯','快刀到身前时按空格'], 'S':['延迟','橙色虚晃，变红再跳'],
    '+':['存档','踩稳后自动存档'],'#':['热榜','进入热榜核心区']
  };
  const rows=feed.map(({kind,zone,home,dir},n)=>{
    const double=zone===sections.length-1&&(kind==='S'||kind==='F');
    return {n,kind,double,y:yOf(n),home,x:home,w:n===bottom?0:156-zone*17,
      dir,age:-1,cleared:false,shift:0};
  });
  let floor=0,checkpoint=0,retries=0,active=true,failed=0,landTime=0;
  let jaw, running,buffer,broken,reason,swallowed;
  const aligned=r=>Math.abs(p.x-r.x)<=r.w/2+3;
  function enterRank(){
    active=false;reset();g.cameraY=0;finish();
  }
  function press(){
    running=true;
    buffer=.17;
  }
  function drive(held){
    const r=rows[floor];
    if(r.broken||(!held&&!buffer))return;
    if(!p.on){
      if(p.vy<0||!aligned(r))return;
      // Catch the weak spot on the downswing even when crossing it at speed.
      p.vy=860;p.vx*=.32;
      if(p.y<r.y-15)return;
    }
    if(aligned(r)){
      r.broken=true;broken++;buffer=0;
      p.vy=825;p.vx*=.32;p.on=null;p.dive=true;p.burst=0;p.coyote=0;
      p.slashStyle='slashDown';p.slash=p.slashDur=.19;p.attackAge=0;
      g.fx(p.x,r.y,teal,28,0,1);
      g.fx(r.x-r.w*.32,r.y+12,'#0d485f',10,-1,-.35);
      g.fx(r.x+r.w*.32,r.y+12,'#0d485f',10,1,-.35);
      g.rings.push({x:p.x,y:r.y,r0:5,r1:66,life:.2,maxLife:.2,ink:teal});
      tone(780,110,.12);tone(160,42,.15);g.shake=.093;
    }else if(buffer){
      // An off-target press vaults the obstacle and strikes on the way down.
      buffer=0;p.vy=-530;p.on=null;p.jumps=0;
      p.slashStyle='slashDown';p.slash=p.slashDur=.46;p.attackAge=0;
      tone(320,590,.09);
    }
  }
  g.cameraY=0;
  function place() {
    const r=rows[checkpoint],x=r.home;
    floor=checkpoint;buffer=0;broken=floor;running=false;reason='';
    jaw=r.y-125;swallowed=checkpoint-1;
    g.cameraY=step*floor;
    for(const row of rows.slice(floor))Object.assign(row,{age:-1,x:row.home,shift:0,cleared:false,back:null,broken:false});
    Object.assign(p,{x,y:r.y,px:x,py:r.y,on:'feed-'+floor,vx:0,vy:0,face:1,jumps:1,
      drop:0,stun:0,inv:0,coyote:0,burst:0,evade:0,slash:0,castPose:0,dive:false,hurt:0});
    g.cache=Math.max(36,g.cache);
    landTime=0;
  }
  place();
  function nearby(){
    const i=Math.floor(g.cameraY/step);
    return rows.slice(Math.max(0,i-1),i+6);
  }
  function build(){
    for(const r of nearby()){
      if(!r.broken)g.platform('feed-'+r.n,L,r.y,R-L,8,{level:r.n});
    }
  }
  // A hazard never targets the player after its first tell.
  function hazard(r) {
    if(r.cleared||r.broken)return null;
    const d=r.dir,k=r.kind,lip=r.x-d*r.w/2;
    if(k==='^')return {type:'spike',x:lip-d*78,w:48,h:24,live:true};
    if(k==='B')return {type:'bug',x:lip-d*(106+46*Math.sin(r.age*3)),w:40,h:32,live:true};
    if(k==='!'&&r.age>=0&&r.age<.92){
      const t=r.age-(.47);
      return {type:'snap',x:r.target,w:72,h:32,live:t>=0,t};
    }
    if(k==='F'||k==='S'){
      // Later headlines hit twice. The second cut comes from behind, even on a parry.
      const returning=r.back!=null;
      const delay=returning?.48:k==='F'?.31:.86;
      const t=r.age-(returning?r.back:0)-delay;
      const origin=returning?clamp(r.target-d*100,L+30,R-30):lip-d*16;
      const dir=returning?d:-d;
      const bait=!returning&&k==='S'&&t<-.34;
      const feint=bait&&r.age>0?Math.sin(Math.PI*r.age/.52)*49:0;
      const x=origin+dir*(feint+Math.max(0,t)*(returning?585:k==='S'?610:435));
      if(x<L-28||x>R+28||(returning&&(x-lip)*d>12))return null;
      return {type:'cut',x,w:56,h:24,live:t>=0,t,dir,delay,bait,returning};
    }
    return null;
  }
  function parry(r,h,pogo){
    if(r.double&&!h.returning)r.back=r.age;
    else r.cleared=true;
    strike(h.x,r.y-16);
    if(pogo)bounce();
  }
  function attack(overlaps,pogo=false) {
    for(const r of nearby()){
      const h=hazard(r);
      if(!h||!['bug','cut'].includes(h.type)||!h.live)continue;
      if(overlaps(h.x-h.w/2,r.y-h.h,h.w,h.h)){
        parry(r,h,pogo);
        return true;
      }
    }
    return false;
  }
  function fail(r,eaten=false){
    reason=eaten?"吞噬":types[r.kind][0];
    retries++;failed=.38;
    g.shake=.15;
    g.release();
    g.fx(p.x,p.y-24,red,34,0,-1);
    tone(275,55,.18);
    g.tip((eaten?'被吞掉了，别停在原地':types[r.kind][1])+'　↺ 回到'+channelAt(checkpoint)+'频道',1.55);
  }
  function before(dt) {
    if(failed){
      failed=Math.max(0,failed-dt);
      if(!failed){reset();place();arenaRig.init(p)}
      return false;
    }
    if(floor===bottom){
      landTime+=dt;
      if(landTime>.58)enterRank();
      return false;
    }
    buffer=Math.max(0,buffer-dt);
    if(p.vx||!p.on||p.slash>0||p.castPose>0)running=true;
    if(running){
      jaw=Math.max(jaw+dt*(51+floor/bottom*24),p.y-142);
      const eaten=Math.floor((jaw-top)/step);
      if(eaten>swallowed){
        swallowed=eaten;tone(140,50,.09);
        for(let x=L+30;x<R;x+=85)g.fx(x,jaw,'#dd2945',3,0,1);
      }
      if(jaw>=Math.max(p.y,rows[floor].y)-30){fail(rows[floor],true);return false}
    }
    for(const r of nearby()){
      if(r.broken)continue;
      if(r.age>=0)r.age+=dt;
      if(r.double&&r.age>=0&&r.back==null){
        const h=hazard(r);
        if(!h||h.live&&(h.x-r.target)*h.dir>48)r.back=r.age;
      }
      if(r.kind==='>')r.x=r.home+Math.sin(g.t*2.5+r.n)*48;
      if(r.kind==='?'||r.kind==='<'){
        const approach=r.kind==='?'?r.n===floor:floor===r.n&&Math.abs(p.x-r.home)<183;
        if(approach||r.shift>0)r.shift=Math.min(1,r.shift+dt*3.8);
        const offset=r.kind==='?'?-74:72;
        r.x=r.home+r.dir*offset*(1-(1-r.shift)**3);
      }
      if(r.kind==='~'&&p.on&&r.n===floor)p.x-=r.dir*dt*136;
    }
    return true;
  }
  function after(dt,landed){
    if(landed&&landed.level>floor){
      floor=landed.level;
      const r=rows[floor];
      r.age=0;r.target=p.x;
      g.cache=Math.min(100,g.cache+4);
      if(r.kind==='+'||r.kind==='#'){
        checkpoint=floor;g.cache=Math.min(100,g.cache+18);
        g.fx(p.x,p.y-3,teal,24,0,-1);
        tone(640,920,.14);tone(880,1150,.18,.10);
        g.tip(floor===bottom?'已到底部 · 热榜加载中':channelAt(floor)+'频道 · 已保存进度',1.15);
      }
    }
    const target=Math.min(Math.max(p.y-top,step*floor),step*bottom-260);
    g.cameraY+=(target-g.cameraY)*(1-Math.exp(-dt*12));
    for(const r of nearby()){
      const h=hazard(r);
      if(!h||!h.live||p.y<r.y-h.h+4||p.y>r.y+4||Math.abs(p.x-h.x)>h.w/2+5)continue;
      fail(r);break;
    }
  }
  function status(){
    return {active,floor,running,jaw,broken,reason,checkpoint,channel:channelAt(floor),total:bottom,retries,failed,cameraY:g.cameraY,
      rows:nearby().map(r=>({n:r.n,y:r.y,gap:r.x,broken:r.broken,width:r.w,kind:r.kind,double:r.double,age:r.age,hazard:hazard(r)}))};
  }
  const photos=[
    ['爬树比赛，熊猫又抢跑了','山野影像'],['海湾入夜，万家灯火亮起','城市画报'],
    ['一列火车穿过雪国森林','冬日来信'],['日出时山脊变成粉色','远山摄影'],
    ['百年铁路桥亮起暖光','夜游指南'],['暴雪过后，枝头来了新客','自然观察'],['向北追踪冰原马群','地理周刊']
  ];
  const headlines={
    '^':['熊猫树下冒出一排竹笋','海边突现锋利礁石','列车前方发现碎冰','穿过雪山的锯齿线','铁路桥下栅栏突然升起','枝头的刺藏在雪里','马群跨过最后一道围栏'],
    '!':['树下刚刚传来一声脆响','警戒线锁定游客落脚点','列车经过，积雪松动','红色标记下的冰层开裂','不要在桥头停留','小鸟刚落下，树枝就断了','脚下的薄冰开始碎裂'],
    '?':['熊猫刚才还在这棵树上','地图上的码头消失了','车站临时更换站台','登山队发现假路标','旧入口竟是一张照片','这根枝条是影子','牧民说那不是出口'],
    '>':['熊猫踩上了会动的树枝','码头随潮水移动','站台边缘正在伸缩','积雪正沿着斜坡移动','桥面正在开合','风把树枝推向一边','草原上的移动栅栏'],
    '~':['下树比上树还费劲','海岸突发离岸流','列车突然开始倒退','翻越山脊时遭遇逆风','桥上通道改为单行','逆风的小鸟停在半空','马群顶着风向前走'],
    '<':['熊猫刚靠近，树枝弹开了','浮桥正向岸外滑去','车门在眼前滑开','雪坡出口突然远了','桥头的吊索猛地绷紧','枝条弹回原位','栅栏会在靠近时后退'],
    B:['谁在熊猫直播间刷屏','海边小镇涌入虚假游客','同一乘客发了百条评论','雪山照片遭遇刷赞','谁在桥下复制消息','同一声鸟鸣重复了一百次','草原上混进了机器马'],
    F:['熊猫突然扑向镜头','快艇划过防波堤','快车即将通过本站','雪崩预警刚刚发布','一束强光扫过桥面','飞鸟贴地掠过','马群正迎面冲来'],
    S:['熊猫假装睡着了','退潮后还有一个浪头','末班车临时晚点','落雪前的短暂平静','桥头的灯闪了两次','小鸟虚晃了一下','领头马突然停步']
  };
  function drawTile(r,x,w,main){
    const current=r.n===floor,save=r.kind==='+'||r.kind==='#';
    const ink=save?teal:current?red:'#61728b';
    const y=r.y;
    box(x,y+4,w,58,8,'#1e35560b');
    box(x,y,w,58,8,'#fff',current?ink:'#dbe1e9',1);
    line(x+6,y+1,x+w-6,y+1,ink,3);
    if(!main){
      if(w<62)return;
      if(save)label(r.n===0?'推荐':'断点续读',x+w/2,y+29,13,ink,'center',700,sans,w-10);
      else {
        const likes=1+(r.n*97%930)/100;
        const cx=x+w/2-(w>186?36:0);
        label('♥',cx-21,y+29,16,current?red:'#8593a9','center',700);
        label(likes.toFixed(1)+'w',cx+8,y+29,13,grey,'center',650,mono,w-20);
        if(w>186)label('分享 ↗',cx+78,y+29,13,grey,'center',550);
      }
      return;
    }
    const ix=(r.n*3+Math.floor(r.n/11)+1)%photos.length;
    const [original,source]=photos[ix];
    const title=r.kind==='.'?original:headlines[r.kind]?.[ix]||original;
    if(r.n===0){
      icon('search',x+28,y+29,19,grey);
      label('头条更新中，正在清理旧内容',x+50,y+29,17,dark,'left',650);
      box(x+w-98,y+10,88,38,19,red);
      label('实时快讯',x+w-54,y+29,15,'white','center',750);
      return;
    }
    const thumb=w>340;
    const margin=thumb?99:16;
    const offset=Math.min(62,w*.19);
    label(fmt(r.n),x+offset/2,y+29,21,ink,'center',800,mono);
    line(x+offset-4,y+14,x+offset-4,y+45,'#e0e6ee',1);
    const tx=x+offset+10,room=w-offset-margin-11;
    label(save?(r.n===bottom?'热榜就在眼前':channelAt(r.n)+'频道'):title,tx,y+20,16,dark,'left',700,sans,room);
    label(save?'断点续读':source+'　·　'+(83+37*r.n%617)+' 评论',tx,y+41,12,save?teal:grey,'left',500,sans,room);
    if(thumb)g.image('pic'+ix+'.jpg',x+w-89,y+7,81,45,5);
  }
  function drawHazard(r,h){
    const x=h.x,y=r.y;
    if(h.type==='spike'||h.type==='snap'){
      const q=h.type==='spike'?1:clamp(h.t*15,0,1);
      if(!h.live){
        c.save();c.setLineDash([4,4]);
        box(x-h.w/2,y-31,h.w,30,3,'#fa24430e',red,1.4);c.restore();
        label('! ! !',x,y-14,14,red,'center',800,mono);
      }else{
        for(let i=0;i<h.w/12;i++){
          const px=x-h.w/2+i*12+6;
          label('/|\\',px,y-6,9,'#a71931','center',800,mono);
          label('^',px,y-5-q*(h.h-14),21,red,'center',900,mono);
          label('A',px,y-5-q*5,12,red,'center',900,mono);
          label('|',px,y-7-q*4,12,red,'center',900,mono);
        }
      }
      line(x-h.w/2,y,x+h.w/2,y,red,3);
    }else if(h.type==='bug'){
      const phase=Math.sin(g.t*14)>0;
      [' \\ . / ','{>##<}','(o%%o)',phase?'/|  |\\':'/ \\/ \\'].forEach((s,i)=>
        label(s,x,y-31+i*8,11,i===2?dark:'#a33978','center',900,mono));
    }else{
      const color=h.bait?amber:red;
      c.save();
      if(!h.live){
        c.setLineDash([7,6]);line(x,y-12,x+h.dir*174,y-12,color,1.5);
        c.setLineDash([]);
        const remaining=clamp(-h.t/h.delay,0,1);
        if(r.age>=0){
          line(x-28,y-29,x+28,y-29,'#d5dce4',4);
          line(x-28,y-29,x-28+remaining*56,y-29,color,4);
        }
        label(h.returning?'!!':h.bait?'…':'!',x,y-40,19,color,'center',900,mono);
      }
      c.translate(x,y-12);c.scale(h.dir,1);
      label(h.live?'==>>>':'> > >',0,0,19,color,'center',950,mono);
      if(h.live){
        label('---==',-50,3,15,'#f0385466','center',700,mono);
        label('..---',-38,-6,12,'#f0385488','center',700,mono);
      }
      c.restore();
    }
  }
  function drawRow(r){
    if(!r.w){drawTile(r,L,R-L,true);return}
    const a=r.x-r.w/2,b=r.x+r.w/2;
    const mainLeft=a-L>=R-b;
    drawTile(r,L,a-L,mainLeft);
    drawTile(r,b,R-b,!mainLeft);
    if(!r.broken){
      const live=r.n===floor,ready=live&&aligned(r);
      const ink=ready?'#fff':teal;
      box(a+3,r.y,r.w-6,58,6,ready?teal:'#dcf5f4',teal,1.5);
      c.save();c.setLineDash([5,4]);
      for(const x of [a+13,b-13])line(x,r.y+6,x,r.y+52,ink,1);
      c.restore();
      const y=r.y+17+(live?3*Math.sin(g.t*6):0);
      label(r.kind==='>'?'↔':r.kind==='?'||r.kind==='<'?'?':'⌄',r.x,y-2,23,ink,'center',900,mono);
      label(ready?(navigator.maxTouchPoints?'下劈':'空格下劈'):'▼ ▼ ▼',r.x,r.y+39,14,ink,'center',800);
    }
    if(r.kind==='~'){
      const left=r.dir===1?L:b,right=r.dir===1?a:R;
      for(let x=left+10+((g.t*136*(-r.dir))%32+32)%32;x<right-10;x+=32)
        label(r.dir===1?'«':'»',x,r.y-8,16,teal,'center',900,mono);
    }
    const h=hazard(r);
    if(h)drawHazard(r,h);
  }
  function drawJaw(){
    const y=Math.max(jaw,g.cameraY+116), warning=running&&rows[floor].y-jaw<82;
    const color=warning?'#ac1936':'#202539';
    const open=Math.sin(g.t*(warning?21:10));
    const start=g.cameraY+86;
    if(y<start)return;
    box(L,start,R-L,Math.max(0,y-start-12),0,color);
    for(let i=0;i<44;i++){
      const t=Math.floor(g.t*9)+i*7;
      for(let j=0;j<5;j++){
        const y0=y-34-13*j;
        if(y0<start)break;
        label('01#/%+{}'[Math.abs(t*(j+3)+i)%8],L+i*18+9,y0,12,'#ffffff38','center',700,mono);
      }
      const x=L+9+i*18;
      const tip=y-6+open*3+Math.sin(i*1.7+g.t*14)*3;
      label('##',x,y-18,16,color,'center',900,mono);
      label('V',x,tip,21,color,'center',900,mono);
      label('v',x,tip-3,15,'#ff4658','center',900,mono);
      if(i%4===0)label('×',x,tip+8+6*Math.sin(i+g.t*8),10,red,'center',700,mono);
    }
    const x=clamp(p.x,L+65,R-65);
    for(let i=0;i<5;i++)label([' .+%@@@@@@%+. ',' /@@#@@@@#@@\\ ','|@@@@@@@@@@@@|',' \\#%@@@@%%#/ ','  V V vv V V  '][i],x,y-22+i*9,13,color,'center',900,mono);
    label(warning?'[ X  X ]':'[ >  < ]',x,y-9,14,'#fff','center',900,mono);
    label(open>0?'VvvvvV':'v----v',x,y+6,14,'#ff6776','center',900,mono);
  }
  function panels(){
    const zone=feed[floor].zone;
    const [channel,title]=sections[zone]||['热榜','热榜加载中'];
    box(16,102,158,508,10,'#fff','#e1e5ec');
    [...sections.map(item=>item[0]),'热榜'].forEach((name,i)=>{
      const y=137+i*47,current=i===zone;
      if(current)box(29,y-18,132,36,6,'#fff0f1');
      label(name,95,y,16,current?red:dark,'center',current?800:500);
    });
    line(35,365,155,365,'#e7eaf0',1);
    label('阅读进度',95,397,14,grey,'center',600);
    label(fmt(floor)+' / '+bottom,95,431,21,dark,'center',800,mono);
    box(36,456,118,5,2,'#e5ebf1');
    if(floor)box(36,456,118*floor/bottom,5,2,teal);
    const close=running&&rows[floor].y-jaw<82;
    label(!running?'等待出发':close?'即将吞没':'吞噬追击',95,513,16,close?red:dark,'center',750);
    for(let i=0;i<10;i++)box(36+i*12,535,9,16,2,i<(rows[floor].y-jaw-30)/10?(close?red:teal):'#e8ebf1');
    label('重试 '+retries+' 次',95,580,13,grey,'center',500);
    box(1006,102,258,508,13,'#fff','#e1e5ec');
    label('头条热榜',1025,131,19,dark,'left',800);
    label(channel,1244,131,14,red,'right',700);
    const pic=(zone+3)%7;
    g.image('pic'+pic+'.jpg',1024,155,222,120,8);
    label(title,1024,300,19,dark,'left',800);
    label('正在热议',1244,300,12,grey,'right',550);
    line(1024,325,1246,325,'#e7eaf0',1);
    const next=rows.slice(floor).filter(r=>r.kind!=='.'&&r.n!==0).slice(0,4);
    next.forEach((r,i)=>{
      const y=350+i*64,color=r.kind==='+'?teal:i===0?red:dark;
      label(fmt(r.n),1025,y,16,color,'left',800,mono);
      label(types[r.kind][0]+(r.double?' × 2':''),1067,y,15,color,'left',750);
      label(r.double?'第二刀从身后折返':types[r.kind][1],1025,y+23,13,grey,'left',500);
      if(r.n===floor)label('当前',1244,y,12,color,'right',700);
    });
    box(0,624,1280,36,0,'#fff');line(0,624,1280,624,'#d9e1eb',1);
    const hint=g.noticeTime>0?g.notice:!running?'劈穿青色裂口，甩开吞噬者':rows[floor].back!=null&&!rows[floor].cleared?'小心身后！跳过回刀或转身格挡':types[rows[floor].kind][1];
    label(hint,24,642,14,failed?red:teal,'left',700);
    label(navigator.maxTouchPoints?'摇杆移动　按住跳跃连续破层　实心处轻点跃过障碍':'← → 或 A / D 移动　 空格劈穿青色裂口 · 按住连劈　 其他位置按空格跃过障碍',1254,642,13,'#475668','right',550);
  }
  function draw(){
    box(0,86,1280,538,0,'#f1f4f8');
    c.save();c.beginPath();c.rect(L-12,86,R-L+24,538);c.clip();
    c.translate(0,-g.cameraY);
    // Dim previously read articles so the next gap stays in focus.
    for(const r of nearby()){
      c.globalAlpha=r.n<floor?.35:1;
      drawRow(r);
    }
    c.globalAlpha=1;
    if(floor<bottom)drawJaw();
    if(failed)c.globalAlpha=failed/.38;
    drawFighters(g);
    c.globalAlpha=1;
    c.restore();
    panels();
    if(landTime>.25)box(0,86,1280,574,0,'rgba(255,255,255,'+clamp((landTime-.25)*3,0,1)+')');
  }
  return {get active(){return active},get frozen(){return failed>0||floor===bottom},
    L,R,press,drive,before,after,build,attack,draw,status,enterRank};
}
