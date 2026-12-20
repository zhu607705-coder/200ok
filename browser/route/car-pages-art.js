'use strict';

function makeCarPageArt(g,van,ad,scraps,feed,pen,cursor,log){
  const white='#fff',ink='#151a20',grey='#697584',rule='#e0e5eb',gold='#ffda16',red='#de3c2a',teal='#007e79';
  const left=(v,x,y,f=17,k=ink,b=550)=>label(v,x,y,f,k,'left',b);
  const mid=(v,x,y,f=17,k=ink,b=650)=>label(v,x,y,f,k,'center',b);
  const right=(v,x,y,f=16,k=grey,b=550)=>label(v,x,y,f,k,'right',b);
  const num=(v,x,y,f=16,k=ink)=>label(v,x,y,f,k,'left',740,mono);
  function header(tab){
    box(0,0,1280,84,0,'#fff');
    box(45,19,43,43,9,gold);
    at(66,41,1,()=>{path('M-14 6C-16-13 12-16 14 2L9 3C6-9-10-6-9 6ZM-4 6L10-5L3 8Z',ink);dot(-1,6,3,ink)});
    left('懂车王',97,41,27,ink,900);
    left('首页',243,42,17,grey);left('选车',324,42,17,grey);
    const editor=tab==='发表评论',club=editor||tab==='车友圈';
    left(club?'车友圈':tab,408,42,19,editor?grey:ink,editor?520:760);
    if(club&&feed.atTop){
      icon('pencil',506,42,19,ink,2);
      left('发表评论',522,42,19,ink,editor?760:600);
    }
    box(editor?522:407,65,(club&&!editor?3:tab.length)*19,4,1,gold);
    box(630,19,372,42,5,'white','#ffcc0c',2);
    icon('search',651,40,20,grey);left(carFleet.van.model,670,41,16);
    box(925,19,77,42,4,gold);mid('搜索',963,41,16);
    right('杭州',1103,42,16,ink);icon('down',1117,42,16);
    dot(1185,41,18,'#ebf0f7');mid('我',1185,41,15,grey);
    line(0,84,1280,84,rule);
  }
  function carControls(viewer=false){
    const buttons=[{x:1032,k:'E',text:van.onRoof()?'跳车':'上车'}];
    box(612,1,630,80,0,white);
    if(viewer&&!van.v.latched){
      buttons.unshift({x:859,k:'Q',text:van.v.large?'缩略图':'原图'});
      const pct=Math.round(100*van.geometry().w/438);
      right(carFleet.van.model,734,41,17,grey);
      num(pct+'%',763,41,18);
    }else right(carFleet.van.model,996,41,17,grey);
    for(const b of buttons){
      const active=b.k==='Q';
      box(b.x,18,157,45,6,active?gold:white,van.v.hit&&active?ink:'#d6dce4',van.v.hit&&active?2:1);
      if(active)at(b.x+24,40,1,()=>{
        dot(0,0,9,null,ink,2);line(6,7,12,13,ink,2);
        line(-4,0,4,0,ink,1.8);
        if(!van.v.large)line(0,-4,0,4,ink,1.8);
      });
      mid(b.text,b.x+(g.touch?78:62)+(active?10:0),41,18,ink,730);
      if(!g.touch){
        box(b.x+112,29,24,23,4,'#ffffffaa','#29354542');
        mid(b.k,b.x+124,41,15,ink,760);
      }
    }
  }
  function adStage(drop,launch){
    const {gate:b,v,tag}=van;
    const {x,y,w,h}=b,latched=v.latched;
    const car=van.geometry(),fold=clamp((v.scale-.24)/.72,0,1)*(v.crossed?1:0);
    const hit=drop*drop,slide=launch*launch;
    const swing=-Math.asin(clamp((v.x-101-x-w)/h,.17,.46));
    const dy=car.top+18-y-h*Math.cos(swing);
    box(0,0,1280,660,0,white);
    c.save();c.beginPath();c.rect(0,84,1280,577);c.clip();
    c.translate(-slide*1120,0);
    left(carFleet.van.model,48,157,28,ink,800);
    left('2026 款',48,196,17,grey);
    line(48,220,339,220,rule);
    left('经销商报价',48,254,15,grey);
    left('45.80 万起',48,289,26,red,780);
    line(0,625,3000,625,'#9eaabb',2);
    if(!v.crossed&&!ad.closed)for(let i=0;i<4;i++){
      at(516+i*75,560,1,()=>path('M-5-10L5 0L-5 10',null,v.large?'#ced5de':'#dda600',4));
    }
    if(!latched&&!ad.closed){
      const col=v.hit?'#d49704':'#aab8c5';
      for(const side of [-1,1])for(const up of [0,1]){
        const px=car.x+side*(car.w/2+3),py=up?car.top-6:car.base-1;
        line(px,py,px-side*16,py,col,2);line(px,py,px,py+(up?16:-16),col,2);
      }
      if(v.hit||v.driven<6){
        const px=car.x+car.w*.39,py=car.top+17;
        dot(px,py,16,white,col,1.6);dot(px-2,py-2,7,null,ink,1.8);
        line(px+3,py+3,px+8,py+8,ink,2);line(px-5,py-2,px+1,py-2,ink,1.6);
        if(!v.large)line(px-2,py-5,px-2,py+1,ink,1.6);
      }
    }
    van.draw(0,ad.closed?{dx:slide*784+Math.min(118,launch*460),lift:Math.sin(launch*Math.PI)*58,
      angle:-.084*Math.sin(launch*Math.PI),squash:.11*Math.max(0,1-10*launch)}:null);
    for(const sx of [x+58,x+w-58]){
      line(sx,85,sx+hit*15,y+6-26*hit,'#87919c',3);
      box(sx-13,85,26,5,2,'#475462');
    }
    if(!ad.closed){
      // The quote swings out on the right hinge as the roof raises it.
      at(tag.x,tag.y,1,()=>{
        c.rotate((1-fold)*.52);
        const width=186+(tag.w-186)*fold;
        box(0,0,width,47,5,latched?gold:'#f1f3f6','#b6bfcb');
        box(0,0,width,4,2,ink);
        dot(13,24,4,'#78808b');
        mid(latched?'直降 9.9 万':'¥  询底价',width/2+5,25,20,ink,760);
        if(latched)path('M239 29L247 21L255 29',null,ink,2.5);
      });
      if(v.crossed){
        const bottom=537-88*fold;
        line(991,tag.y+47,991,bottom,latched?teal:'#aab7c4',3);
        box(928,bottom-5,126,7,3,latched?teal:'#9ca8b8');
        if(!v.large)at(991,bottom-22,1,()=>path('M-10 4L0-6L10 4',null,'#deaa0c',3));
      }
    }
    c.save();
    c.translate(x+w+(v.hit?Math.sin(g.t*82)*3:0)-slide*76,y+hit*dy+slide*152);
    c.rotate(hit*swing-launch*.36);
    c.translate(-w,0);
    const light=c.createLinearGradient(0,0,0,h);
    light.addColorStop(0,'#182230');light.addColorStop(.42,'#414f61');
    light.addColorStop(.7,'#adaca8');light.addColorStop(1,'#373941');
    shade(13,7,()=>box(0,0,w,h,8,light),'#121b2b22');
    box(12,12,44,22,3,'#ffffff21');
    mid('广告',34,23,13,'#e1e6ed');
    mid('云轩  ·  限时免息',w/2,46,28,'#fff4df',800);
    mid('首付  0  元',w/2,83,22,'#f2d49d',760);
    ellipseShadow(w/2,231,151);
    carFleet.shuttle.draw(37,w/2,232,275);
    box(0,h-36,w,36,3,v.hit?red:'#202732');
    for(const ox of [0,w-109])for(let i=0;i<5;i++){
      at(ox+14+i*20,h-18,1,()=>path('M-11 14L1-14H12L0 14Z',gold));
    }
    mid('↕   限高',w/2,h-18,18,'#fff',770);
    if(!ad.closed){
      const px=ad.closeX-x,py=ad.closeY-y;
      dot(px,py,19,v.climbed?gold:'#ffffffed');
      icon('close',px,py,26,ink,2.6);
    }else path('M338 0L373 31L404 10V0Z',white);
    c.restore();
    if(drop>=1&&launch<.35){
      const k=launch/.35;
      at(v.x-100,car.top+20,1,()=>{
        for(let i=0;i<9;i++){
          c.rotate(.698);
          line(12+k*76,0,47+k*48,0,i%2?gold:'#f19a00',4*(1-k));
        }
      });
    }
    for(const b of scraps){
      c.save();c.globalAlpha=clamp(1-b.age/.7,0,1);
      mid(['×','+','/','¥'][b.i%4],b.x,b.y,17,b.i%2?red:'#c18b00');c.restore();
    }
    c.restore();
    header('车型实拍');carControls(true);
  }
  function ellipseShadow(x,y,w){
    at(x,y,1,()=>{
      c.scale(w,13);
      const f=c.createRadialGradient(0,0,.15,0,0,1);
      f.addColorStop(0,'#13171d96');f.addColorStop(1,'#13171d00');dot(0,0,1,f);
    });
  }
  function thumb(x,y,active){
    at(x,y,1,()=>{
      path('M-17 -1H-11V14H-17Z M-7-1L-3-6L0-16Q6-15 4-6H13Q19-6 16 2L13 12Q12 15 9 15H-7Z',
        active?'#f75947':'#fff',active?'#d6342d':'#d29b13',2);
    });
  }
  function post(b,i){
    const {x,w,top:t,count,pinned,age}=b;
    if(t<-132||t>691)return;
    const hot=!!count;
    at(x,t,1,()=>{
      shade(6,3,()=>box(0,0,w,117,6,white),'#2132461d');
      box(0,0,w,117,6,null,'#cbd5df');
      box(0,0,w,4,2,hot?red:gold);
      dot(29,33,16,['#ead5b0','#bfe1de','#b8cbe4','#f5d9c7'][i]);
      mid(['杭','路','云','车'][i],29,34,14,ink,750);
      left(b.title,54,33,15,grey,640);
      if(pinned){box(126,19,49,26,4,'#e0f4fc');mid('置顶',151,33,14,'#17658c')}
      right('★☆☆☆☆',w-16,33,17,'#dd9420');
      left(b.text,17,69,19,ink,670);
      left('回复',17,98,14,grey);
      const pop=hot&&age<.45?Math.sin(Math.PI*age/.45):0;
      at(b.thumbX-x,-19,1+pop*.19,()=>{
        box(-47,-20,94,41,20,hot?'#fff1ec':'#fff9df',hot?red:'#e3ad0b',2);
        at(-21,-1,.8,()=>thumb(0,0,hot));
        mid(36+i*7+count,17,1,18,hot?red:ink);
        if(pop>0)mid('+1',21,-36-age*80,22,red,830);
      });
    });
  }
  function comments(){
    const d=feed.scroll,result=log(),open=feed.open;
    const {switchBar:bar,v}=van;
    box(0,0,1280,660,0,'#fff');
    c.save();c.beginPath();c.rect(0,84,1280,576);c.clip();
    if(d<430){
      c.save();c.globalAlpha=clamp(1-d/394,0,1);
      const y=140+d;
      left(carFleet.van.model,52,y,28,ink,800);
      left('车主口碑',52,y+51,17,grey);
      num('4.89',50,y+99,34,'#cc8b00');
      left('★★★★★',154,y+96,18,'#eaaa00');
      line(51,y+143,315,y+143,rule);
      left(result?.crash?'试驾结束':'试驾完成',52,y+182,16,grey);
      num((result?.time??0).toFixed(1)+' s',51,y+206,24);
      left('碰桶  '+(result?.hits||0),159,y+206,16,grey);
      c.restore();
    }
    if(open<1){
      c.save();c.globalAlpha=1-open;
      box(433,119,774,257,6,'#f7f9fb',rule);
      left('车主真实好评',465,157,19,ink,760);right('全部评论',1177,157,15,grey);
      for(let i=0;i<2;i++){
        const y=198+i*82;
        line(464,y-16,1175,y-16,rule);
        dot(490,y+21,19,i?'#ddebeb':'#eadac3');
        mid(i?'车':'杭',490,y+21,15,ink);
        left(i?'车友 042':'杭州车主',529,y+7,15,grey);
        left(i?'后排能伸开腿，放行李也宽裕':'空间真大，全家出门坐着不挤',529,y+36,17,ink,600);
        right('★★★★★',1160,y+19,21,'#f7b415');
      }
      c.restore();
    }
    if(d<229){
      const y=603+d+10*v.depth;
      box(bar.x,y+5,bar.w,40,7,v.pressed?'#badfd5':'#d4a200');
      box(bar.x,y,bar.w,41,7,v.pressed?'#dff6ef':gold);
      mid(v.pressed?'收起评论    ⌃':'展开全部评论    ⌄',bar.x+bar.w/2,y+21,19,v.pressed?teal:ink,780);
      line(0,603+d,bar.x,603+d,'#b6bfcb',2);
      line(bar.x+bar.w,603+d,1280,603+d,'#b6bfcb',2);
      if(!v.pressed){
        for(let i=0;i<3;i++)at(495+i*55,576+d,1,()=>path('M-6-9L4 0L-6 9',null,'#d9a514',4));
      }
    }
    if(open>0){
      for(const [i,b] of feed.comments.entries()){
        c.save();c.globalAlpha=clamp(open*1.66-.13*i,0,1);
        c.translate(0,(1-open)*148);post(b,i);c.restore();
      }
      box(1242,103,6,528,3,'#edf0f4');
      box(1242,528-d/feed.maxScroll*425,6,103,3,'#aab6c4');
    }
    van.draw(d);
    const shelf=feed.shelf;
    if(shelf>85){
      const top=shelf-174;
      box(57,top,1158,174,7,'#f7f9fb',rule);
      carFleet.shuttle.draw(0,186,top+103,190);
      left(carFleet.van.model+'车友圈',317,top+57,24,ink,760);
      line(80,top+115,1194,top+115,rule);
      left('车主口碑',96,shelf-30,17,grey);
      num('4.89',190,shelf-30,24,'#c7890b');
      left('★★★★★',262,shelf-30,18,'#ebab13');
      left('经销商报价',837,shelf-30,16,grey);
      left('45.80 – 66.80 万',945,shelf-30,21,red,760);
      line(57,shelf,1215,shelf,'#9baabc',3);
    }
    c.restore();
    header('车友圈');
    if(!feed.likes)carControls();
  }
  function editor(){
    const m=cursor;
    box(0,0,1280,660,0,'#f3f5f8');header('发表评论');
    box(154,112,972,465,8,'#fff','#dce3e9');
    left('贝飞特 云轩',204,157,23,ink,790);
    left('2026 款',392,159,16,grey);
    carFleet.shuttle.draw(0,1003,199,158);
    line(194,216,1084,216,rule);
    left('我的评分',205,252,17,grey);
    for(const b of pen.stars){
      const lit=b.index<=pen.selected;
      at(b.x,b.y,1+Math.max(0,1-m.age*4)*(m.mode==='spam'?.16:0),()=>{
        mid('★',0,-3,83,lit?'#ffb409':'#dce1e9',840);
      });
    }
    box(328,372,619,3,1,'#ccd7df');
    box(201,402,643,95,5,'#f7f8fa','#e0e6eb');

    const on=pen.ready&&pen.selected===1;
    box(869,425,165,65,6,on?gold:'#e8ebef');
    mid(pen.pressed?'已发表':'发表',952,458,22,on?ink:'#929daa');
    line(193,523,1088,523,'#98aabb',2);
    if(m.mode==='gone')return;
    at(m.x,m.y,1,()=>{
      const active=m.mode!=='watch';
      c.rotate(m.hit?Math.sin(g.t*47)*.21:m.mode==='dodge'?-.32:0);
      const shape='M0 0L4 67L20 50L34 78L49 70L34 43H57Z';
      c.save();c.shadowColor='#13182050';c.shadowBlur=7;c.shadowOffsetY=4;
      path(shape,m.hit?'#ffe399':active?'#343f50':'#181f2a','#fff',4);c.restore();
      if(active&&m.hp>0){
        for(let j=0;j<3;j++)box(j*16,-21,13,6,2,j<m.hp?red:'#dce2e7');
        if(m.mode==='spam'){
          c.beginPath();c.arc(0,0,8+20*((m.age*4)%1),0,Math.PI*2);
          c.strokeStyle='#efa6009e';c.lineWidth=2.4;c.stroke();
        }
      }
    });
  }
  return {ads:adStage,comments,rate:editor};
}
