'use strict';
// The showroom, pedal and fight share world coordinates.
// The action model and the drawing both use the same platform data.
function drawCarPage(g,s,{width:carWidth,index:frame,x:carX,base},recording,pose){
  const {p,e,t}=g;
  const black='#171a1f',yellow='#ffdb13',red='#ec382e',teal='#007f86';
  const paper='#fff',lineColor='#e4e7ec',grey='#687180',blue='#285e9e';
  const {phase,mode}=s;
  const browsing=phase==='browse',driving=phase==='run',duel=browsing||phase==='duel',ended=phase==='exit';
  const left=(v,x,y,f=16,k=black,b=500)=>label(v,x,y,f,k,'left',b);
  const mid=(v,x,y,f=16,k=black,b=600)=>label(v,x,y,f,k,'center',b);
  const num=(v,x,y,f=16,k=black,b=600,align='left')=>label(v,x,y,f,k,align,b,mono);
  const pulse=.5+.5*Math.sin(t*7);
  const reviewLine=g.garage.reviewText;
  const tape='#23262c';
  function thread(){
    const x=370,y=85;
    const pinned=s.post==='pinned',folded=s.post==='folded';
    const published=recording==='published';
    const tag=pinned?'置顶':folded?'已折叠':published?'已公开':s.post==='restored'?'已恢复':'车友圈';
    const col=pinned?'#986000':folded?'#fff':published||s.post==='restored'?teal:blue;
    box(x,y-13,68,27,4,pinned?'#fff2ca':folded?tape:col===teal?'#dff6f2':'#eef5fc');
    mid(tag,x+34,y+1,14,col,700);
    const text=pinned?'★★★★★':reviewLine||'★☆☆☆☆';
    const w=Math.min(304,label(text,x+81,y+1,16,pinned?'#9b6600':black,'left',600,sans,304));
    if(folded){
      box(x+79,y-10,(w+6)*clamp((t-s.editedAt)*2.45,0,1),22,2,tape);
      left('仅自己可见',x+106+w,y+1,14,grey);
    }else if(pinned)left('已折叠 1 条',x+106+w,y+1,14,grey);
    if(!duel||browsing)return;
    const r=s.review;
    box(r.x,r.y,r.w,r.h,5,s.rage?'#fff0ec':'#fff',s.rage?red:'#e7a69e',1.3);
    at(r.x+24,86,.86,()=>path('M-10 -8H-5V4H-10Z M-2 -8H9Q13 -8 12 -4L10 2Q9 4 6 4H3L4 10Q1 12 -1 8L-4 3V-6Z',null,red,1.8));
    mid(s.score<=1?'已评 1 星':s.rage?'已差评':isVan?'差评':'云轩差评',r.x+70,87,15,red,700);
  }
  const isVan=s.model===1,vehicleInfo=isVan?carFleet.van:carFleet.sport;
  const {model,brand,year,trims:trim}=vehicleInfo;
  const price=vehicleInfo.prices.map(n=>n.toFixed(2));
  const right=(v,x,y,f=15,k=black,b=500)=>label(v,x,y,f,k,'right',b);
  const rule=(y,x=48,w=1184)=>line(x,y,x+w,y,lineColor);
  function header(){
    box(0,0,1280,660,0,paper);
    box(48,12,39,39,9,yellow);
    at(68,32,1.02,()=>{
      path('M-14 6C-16-13 12-16 14 2L9 3C6-9-10-6-9 6ZM-4 6L10-5L3 8Z',black);dot(-1,6,3,black);
    });
    left('懂车王',94,32,26,black,900);
    ['首页','选车','二手车','新能源'].forEach((v,i)=>left(v,[207,265,322,396][i],32,16,black,i===1?700:500));
    box(265,55,32,4,1,yellow);
    box(478,12,358,40,5,'#fff','#ffca13',2);
    icon('search',499,32,18,grey);left(model,517,32,15);
    box(760,12,77,40,4,yellow);mid('搜索',798,33,15,black,700);
    left('排行榜',884,32);left('资讯',971,32);left('视频',1038,32);
    line(1116,22,1116,42,lineColor);
    left('杭州',1155,32);icon('down',1208,32,16);
    rule(62,0,1280);
    left('首页   /   选车   /   '+brand+'   /   '+model,50,88,14,grey);
    const ok=browsing||phase==='exit';
    if(!browsing)dot(1063,88,4,ok?teal:red);
    if(!browsing)num(ok?'200 OK':'409 CONFLICT',1076,88,15,ok?teal:grey,650);
    const active=duel?0:driving?5:3;
    ['车系首页','实拍大图','参数配置','车友圈','懂车分','懂车王实测','视频','文章'].forEach((v,i)=>{
      const x=[50,154,259,365,457,547,678,748][i];
      const w=left(v,x,128,17,i===active?black:'#475361',i===active?750:500);
      if(i===active)box(x,145,w,4,1,yellow);
    });
    rule(150,0,1280);
    if(browsing)return;
    if(duel)thread();
    const angry=s.rage>0;
    box(826,114,89,27,4,angry?red:'#fbeeea');
    mid(angry?'狂暴':'贝飞特公关',871,128,14,angry?'#fff':red,800);
    left('控评护航员',929,128,15,angry?red:black,650);
    const hp=ended?0:e.hp/e.max*6;
    for(let i=0;i<6;i++){
      const x=1026+i*35;
      box(x,122,30,11,2,lineColor);
      if(hp>i)box(x,122,30*Math.min(hp-i,1),11,2,s.shield?yellow:red);
    }
    if(s.shield)box(1026,137,205*s.shield/4,4,2,yellow);
  }
  function title(text,x,y){
    box(x,y-10,5,20,1,'#ffc310');left(text,x+14,y,20,black,750);
  }
  function score(){
    line(934,181,934,330,lineColor);
    left('懂车分',960,193,16,black,700);
    const value=isVan?s.score.toFixed(2):'4.07';
    left(value,958,238,33,isVan&&s.votes?red:'#d79708',800);
    if(isVan){
      for(let j=0;j<5;j++)mid('★',967+j*19,267,16,j<Math.round(+value)?'#f6b400':'#dedfe4');
    }
    left('分',1035,245,14,'#b97e00');
    left('同级车均值',960,293,14,grey);left('4.08 分',960,316,16,black,650);
    const points=(r,ratios)=>Array.from({length:6},(_,i)=>{
      const a=i*Math.PI/3-Math.PI/2,v=r*(ratios?.[i]??1);
      return [1136+Math.cos(a)*v,251+Math.sin(a)*v];
    });
    const poly=a=>'M'+a.map(v=>v.join(' ')).join('L')+'Z';
    for(let j=1;j<=4;j++)path(poly(points(14*j)),null,lineColor,1);
    points(56).forEach(([x,y])=>line(1136,251,x,y,lineColor));
    path(poly(points(56,isVan?[.93,.99,.9,.91,.74,.97]:[.98,.81,.69,.84,.94,.84])),'#ffca324d','#e9aa06',2);
    points(74).forEach(([x,y],i)=>mid(['外观','内饰','空间','配置','动力','舒适'][i],x,y,12,grey));
  }
  function gallery(){
    const {left:x,width:w,rail}=s.gallery;
    const f=c.createLinearGradient(0,157,0,402);
    f.addColorStop(0,'#e9eef4');f.addColorStop(.5,'#f8fafd');f.addColorStop(.83,'#e8edf2');f.addColorStop(1,'#fff');
    box(x,160,w,240,8,f);
    box(x,rail,w,2,1,'#c9d2dd');
    box(61,rail+8,136,32,16,'#27313fed');icon('reload',82,rail+24,16,'#fff');
    mid(s.spin?'暂停 360°':'360° 看车',142,rail+25,14,'#fff',600);
    const paints=isVan?['#191919','#fafafa','#17171a','#592b31','#544036','#addbdc']:['#147484','#ef572d','#777f89'];
    const names=vehicleInfo.colors;
    right(names[s.paint],isVan?303:390,rail+25,14,black,600);
    paints.forEach((k,i)=>{
      const cx=isVan?335+42*i:427+47*i;
      dot(cx,rail+24,15,s.paint===i?'#ffbf07':'#ccd3dc');dot(cx,rail+24,13,'#fff');dot(cx,rail+24,11,k);
      if(isVan)at(cx,rail+24,1,()=>path('M-11 0a11 11 0 0 1 22 0Z',['#191919','#656c73','#cbbfa9','#d4d7db','#cfbda8','#ececf3'][i]));
    });
    left(model,601,188,30,black,820);
    const badge=787;
    box(badge,174,86,26,3,'#fff2cb');mid(year,badge+43,188,14,'#885d13');
    left(brand+(isVan?'    /    大型 MPV    /    增程式':'    /    中大型车    /    纯电动'),603,222,15,grey);
    left('经销商报价',603,261,15,grey);
    const cut=browsing&&g.garage.cut>0;
    left((cut?(+price[0]-.8).toFixed(2):price[0])+' – '+price[2]+' 万',601,295,29,red,800);
    if(cut){
      const u=1-g.garage.cut;
      left('−8,000',817,278-30*u,17,teal,680);
      if(u<.78)for(let i=0;i<4;i++)at(638+i*24+u*(i-2)*30,294-95*u+382*u*u,1,()=>{
        c.rotate(u*(i-2));c.globalAlpha=1-u/.78;
        num(i?'0':'8',0,0,22,red,800,'center');
      });
    }
    left('厂商指导价    '+price[s.trim]+' 万    '+trim[s.trim],603,329,14,grey);
    score();
    for(const [i,t] of s.tabs.entries()){
      const chosen=i===s.model;
      const a=t.x-t.w/2;
      box(a,t.y,t.w,43,5,chosen?'#fff7dc':'#fff',chosen?'#e9ae0c':'#a7b4c2',1.3);
      box(a+1,t.y,t.w-2,chosen?4:2+pulse,2,chosen?'#ffc20d':teal);
      dot(a+15,t.y+23,4,chosen?'#ffb800':teal);
      mid(i?carFleet.van.brand:carFleet.sport.brand,t.x-3,t.y+23,16,black,700);
      if(!chosen)at(a+t.w-18,t.y+23,1,()=>{
        path('M-6 6L4 -4L7 -5L6 -2L-4 7ZM-7 1L-1 7',null,teal,1.7);
      });
    }
    (browsing?[isVan?'立即试驾':'试驾已约满','车型对比']:['询底价','分期购车']).forEach((v,i)=>{
      const x=905+i*166;
      if(browsing&&!isVan&&!i){
        box(x,rail,155,43,5,'#eff1f4','#e1e5eb');
        mid(v,x+77,rail+23,16,'#87919b',650);
        return;
      }
      box(x,rail,155,43,5,i?'#fff':yellow,i?'#cdd4dc':null);
      mid(v,x+(browsing&&!g.touch?62:77),rail+23,16,black,700);
      if(browsing&&!g.touch){
        box(x+109,rail+11,23,21,4,'#ffffff87','#16223542');
        mid(i?'Q':'E',x+120.5,rail+22,14,black,650);
      }
    });
    if(mode==='tag'||mode==='takeover')box(750,rail,140,43,5,null,red,2);
    title(model+' · 车型列表',48,421);
    left('在售',366,421,15,black,700);box(366,434,30,3,1,yellow);left(year,431,421,15,grey);
    left('指导价',703,421,14,grey);left('经销商报价',866,421,14,grey);
    // The divider below the first row is a ledge. Leave the area below the prices clear
    // for the two fighters, including their overhead health bars.
    const h=34,first=s.gallery.listing-h;
    trim.forEach((v,i)=>{
      const y=first+i*h,chosen=i===s.trim;
      if(chosen)box(48,y,1184,h,0,'#fffae8');
      rule(y);dot(68,y+17,5,chosen?'#ffbf00':'#d1d7df');
      left(year+'    '+v,87,y+18,16,black,chosen?700:500);
      left('参数      图片      对比',443,y+17,14,blue);
      left(price[i]+' 万',700,y+18,16);left(price[i]+' 万',867,y+18,17,red,700);
      box(1101,y+4,111,26,4,'#fff','#d6dce4');mid('询底价',1156,y+18,14);
    });
    rule(first+3*h);
    box(48,s.gallery.listing-1,1184,2,1,'#a8b7c7');
  }
  function article(){
    title(driving?'懂车王实测':carFleet.van.model+' · 车友圈',49,188);
    if(driving)left(carFleet.van.model+'    /    加速测试',235,188,16,grey);
    else if(!ended)left('口碑详情',320,188,16,grey);
    right(year+'    '+trim[2],1228,188,15,grey);
    rule(217);
    if(!driving){
      left('我的评价',50,252,15,grey);
      left('★ 差评',50,289,24,red,750);
      left('审核状态',1034,252,15,grey);
      left(recording==='removed'?'已删除':recording==='deleting'?'删除中':s.blocks?'已恢复':'已存档',1034,289,22,recording==='deleting'||recording==='removed'?red:teal,700);
    }
  }
  function vehicle(){
    const x=carX,w=carWidth;
    const accelerating=s.run==='accelerate'||s.run==='surge',broken=pose.bracket==='broken';
    const warning=s.run==='windup'&&s.runTime<.78;
    const tilt=accelerating?-(s.run==='surge'?.033:.018)*Math.max(0,1-(s.pedal.returnTime-s.pedalCD)*1.6):0;
    const pop=s.change>0?Math.sin(s.change*Math.PI/.42):0;
    c.save();c.translate(x,base-6);c.scale(w*.57,duel?14:18);
    const f=c.createRadialGradient(0,0,.18,0,0,1);
    f.addColorStop(0,'#1018216b');f.addColorStop(1,'#10182100');dot(0,0,1,f);c.restore();
    at(x,base,1,()=>{
      const pivot=-w*.35*s.dir;
      c.translate(pivot,-pop*12);c.rotate(tilt*s.dir);c.translate(-pivot,0);
      if(driving&&(s.run==='charge'||accelerating||s.run==='coast')){
        c.save();c.scale(s.dir,1);
        c.globalAlpha=Math.min(1,s.kmh/75);
        for(let i=0;i<8;i++){
          const y=-27-i*16,dx=(i*37+s.roll*2)%98;
          line(-w/2-dx-s.kmh*.75,y,-w/2+12,y,'#7e89925c',1.6);
        }
        c.restore();
      }
      if(driving&&(frame===12||frame===30))carFleet.shuttle.tracking(w,s.roll,frame===30);
      else if(s.model)carFleet.shuttle.draw(frame,0,0,w);
      else carFleet.studio.drawFrame(frame,s.paint,0,0,w);
      c.scale(s.dir,1);
      if(s.model&&!s.turning&&(warning||broken||s.run==='charge')){
        const hot=warning||s.run==='charge';
        c.save();c.shadowBlur=14;c.shadowColor=hot?red:'#ffae00';
        if(hot||Math.sin(10*t)>0)box(w/2-29,-92,21,6,2,hot?'#ff4527':'#ffbf16');
        c.restore();
      }
      if(warning){
        const px=w/2+24;
        mid('!',px,-128,34,red,950);
      }
    });
  }
  function testRig(){
    const cut=pose.bracket==='broken';
    left(cut?'动力中断':'车速',51,252,15,cut?red:grey);
    const tw=num(String(Math.round(s.kmh)),50,292,34,black,800);
    num('km/h',60+tw,298,16,grey,500);
    box(51,319,158,4,2,lineColor);
    if(s.kmh)box(51,319,158*s.kmh/150,4,2,cut?red:teal);
    left('油门踏板',1034,252,15,grey);
    left({intact:'正常',bent:'形变',broken:'断裂'}[pose.bracket],1034,289,24,pose.bracket==='intact'?black:red,750);
    if(s.presses)right('第 '+s.presses+' 次',1228,289,15,grey);
    s.pedal.draw(pose,s.pressing?null:s.pedalCD);
  }
  function floorUI(){
    box(0,624,1280,36,0,'#fff');line(0,624,1280,624,black,2);
    if(browsing){
      if(!g.touch)left('车型报价       经销商       车主口碑',50,643,14,grey);
    }else if(duel){
      const x=s.bar?.x??1090;
      left('动力',50,643,14,black,650);box(96,640,449,6,3,lineColor);
      box(96,640,s.model?294:398,6,3,yellow);
      left('刚性',699,643,14,black,650);box(745,640,461,6,3,lineColor);
      box(745,640,s.model?155:301,6,3,black);
      if(mode==='bar')box(743,637,466,13,4,null,red,2);
      if(s.bar){
        const col=s.bar.returning?teal:black;
        const w=Math.max(124,1150-x);
        box(x-26,578,w,38,3,col);
        left(s.bar.returning?'恢复原评':'评论已折叠',x-13,597,16,'#fff',700);
        for(let u=x+102;u<1110;u+=57)num('####',u,598,17,'#ffffff50');
        for(let i=0;i<2;i++)box(x+75+8*i,587,4,20,1,i<s.bar.hits?yellow:'#ffffff63');
      }
      for(const q of s.praise){
        if(q.broken)continue;
        if(q.age<.64){
          box(q.x-85,616,170,7,3,'#ffe1e1');box(q.x-85,616,170*q.age/.64,7,3,red);
          mid('★★★★★',q.x,597,20,red);
        }else{
          c.save();c.beginPath();c.rect(q.x-88,q.y,176,625-q.y);c.clip();
          box(q.x-84,q.y,168,108,5,'#fff8e0','#ebad00',2);
          box(q.x-84,q.y,168,5,2,yellow);
          mid('★★★★★',q.x,q.y+25,20,'#cb8600');
          mid(['百万级气场','同级没对手','好开无脑冲'][q.copy%3],q.x,q.y+52,17,black,700);
          mid('置顶好评',q.x,q.y+80,14,grey);
          c.restore();
        }
      }
    }else if(phase==='final'){
      if(s.deletion){
        const d=s.deletion;
        const ratio=d.removed?1:1-s.timer/s.duration;
        box(0,624,1280,5,0,'#fde3df');
        box(d.x<640?1280*(1-ratio):0,624,1280*ratio,5,0,red);
        mid(d.removed?'已移入回收站':'删除中…',d.x,644,16,red,740);
      }else{
        const nodes=[152,636,1120];
        line(152,641,1120,641,'#bbc3cc',3);
        nodes.forEach((x,i)=>{
          const active=mode.startsWith('chain')&&i===s.node;
          box(x-49,628,98,27,4,active?red:'#fff');
          mid(['原评','折叠','下架'][i],x,642,18,active?'#fff':black,700);
        });
      }
    }else{
      for(let i=0;i<34;i++){
        const x=42*i-s.roll%42;
        line(x,625,x,625+(i%4?8:19),grey,1.6);
      }
    }
  }
  function roadsideAttacks(){
    const a=s.raid;
    if(a?.kind==='stamp'){
      const k=clamp(a.age/a.wind,0,1),y=a.bottom??a.y-155;
      c.save();
      c.globalAlpha=clamp((a.wind+a.fall+.22-a.age)/.18,0,1);
      box(a.x-76,y,152,Math.max(0,a.y-y),0,'#d7263811');
      c.setLineDash([4,5]);
      for(const x of [a.x-76,a.x+76])line(x,y,x,a.y,red,1.6);
      c.setLineDash([]);
      line(a.x-76,a.y,a.x+76,a.y,red,2);
      line(a.x-76*k,a.y-6,a.x+76*k,a.y-6,red,4);
      at(a.x,y,1,()=>{
        box(-24,-55,48,21,5,black);
        box(-14,-40,28,15,1,black);
        box(-70,-33,140,33,3,'#fff',red,2.5);
        box(-65,-28,130,23,1,'#fae4e6',red);
        num('[ DEL ]',0,-16,20,red,900,'center');
      });
      c.restore();
    }else if(a?.kind==='tape'){
      for(const strip of a.strips){
        if(strip.spent)continue;
        if(strip.x===null){
          const warning=strip.start-a.age;
          if(warning>.53)continue;
          const x=strip.dir>0?20:1260;
          c.save();c.setLineDash([10,8]);line(20,strip.y,1260,strip.y,'#d72638b5',2);c.restore();
          line(x,strip.y,x+strip.dir*125*(1-warning/.53),strip.y,red,5);
          num('[!]',x+strip.dir*22,strip.y-15,17,red,900,'center');
        }else{
          at(strip.x,strip.y,1,()=>{
            for(const dy of [-10,0,10])line(0,dy,-strip.dir*(114-Math.abs(dy)*2),dy,'#d7263855',3);
            box(-74,-16,148,32,3,'#21252c');
            num('##',-58,0,14,'#969fa9',700,'center');
            num('##',58,0,14,'#969fa9',700,'center');
            mid('已折叠',0,1,16,'#fff',750);
            box(strip.dir*70-3,-16,6,32,1,red);
          });
        }
      }
    }
    if(mode==='crossWind'||mode==='crossDash'){
      const a=s.cutLine,wind=mode==='crossWind';
      c.save();
      c.beginPath();c.moveTo(a.x,a.y-30);c.lineTo(a.lockX,a.lockY-30);c.lineTo(a.toX,a.toY-30);
      c.lineWidth=wind?25:12;c.strokeStyle=wind?'#d7263819':'#d7263840';c.stroke();
      c.lineWidth=2;c.strokeStyle=red;if(wind)c.setLineDash([7,6]);c.stroke();
      c.restore();
      if(wind){
        const r=17+15*s.timer/s.duration;
        at(a.lockX,a.lockY-30,1,()=>{
          for(let i=0;i<4;i++){
            c.rotate(Math.PI/2);
            line(-r,-r,10-r,-r,red,3);line(-r,-r,-r,10-r,red,3);
          }
        });
      }
    }
  }
  function signals(){
    if(s.edit){
      const a=s.edit,lens=a.kind==='lens',locked=!lens||a.age>=.53;
      const k=clamp((a.age-(lens?.53:.68))/(lens?.52:.76),0,1);
      const ink=locked?'#d82131':'#b27405',r=lens?82:a.span;
      at(a.x,a.y-39,1,()=>{
        box(-r,-64,r*2,128,4,a.hit?'#ffffffdf':locked?'#ff32231c':'#ffc40026');
        for(const sign of [-1,1]){
          c.save();c.scale(sign,1);c.translate(r,0);
          path('M-22-64H0V-41M0 41V64H-22',null,ink,4);
          if(!lens){
            box(-8,-62,16,124,3,ink);
            for(let i=-1;i<=1;i++)line(-4,i*6,4,i*6,'#fff',1.7);
          }
          c.restore();
        }
        box(-74,-96,148,25,4,ink);
        mid(lens?'●  焦点抓拍':'[   区间裁剪   ]',0,-83,15,'#fff',800);
        box(-74,-71,148*k,3,1,'#f7b200');
        if(lens){
          line(-13,0,13,0,ink,1.5);line(0,-13,0,13,ink,1.5);
          c.beginPath();c.arc(0,0,22-10*k,0,2*Math.PI);c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
        }else{
          for(let i=-r+17;i<r-10;i+=19)box(i,55,10,5,1,ink);
        }
      });
    }
    if(mode==='drop'){
      const x=s.flight.toX,k=1-s.timer/s.duration;
      box(x-62,609,124,15,2,'#ec382e24');
      line(x-62,621,x+62,621,red,2);
      line(x-62*(1-k),614,x+62*(1-k),614,red,3);
      // Leave the centre clear for the player and their white silhouette.
      for(const side of [-1,1]){
        const cx=x+56*side;
        dot(cx,594,11,'#fff');dot(cx,594,9,red);
        num('!',cx,594,15,'#fff',900,'center');
      }
    }
    for(const a of [p,e]){
      if(!duel&&(Math.abs(a.x-carX)>carWidth*.53||a.y<425))continue;
      const f=c.createRadialGradient(a.x,a.y-33,10,a.x,a.y-33,59);
      f.addColorStop(0,'#fffffff0');f.addColorStop(1,'#ffffff00');
      dot(a.x,a.y-33,59,f);
    }
    if(driving)roadsideAttacks();
    const wind=['wind','chainWind','bar','intercept','crossWind'].includes(mode);
    if(wind){
      const y=e.y-22;
      if(mode==='wind'||mode==='chainWind'){
        c.save();c.setLineDash([6,6]);line(e.x,y,s.aimX,y,'#d66e50',2);c.restore();
        const x0=Math.min(e.x,s.aimX),dx=Math.abs(e.x-s.aimX);
        box(x0,y-17,dx,30,2,'#e22f2510');
        for(let i=x0+8;i<x0+dx-42;i+=82)num('[DEL]',i,y-6,13,'#c42029ac');
      }
      at(e.x+40*e.face,e.y-54,.88+.2*pulse,()=>{
        path('M0 -20L4 -5L15 -12L7 0L19 5L5 6L0 19L-4 5L-16 12L-7 -1L-19 -6L-5 -6Z',yellow,'#91600a',1.4);
      });
    }
    if(mode==='dash'||mode==='chainDash'){
      for(let i=0;i<6;i++){
        line(e.x-e.face*(118+i*15),e.y-17-i*5,e.x,e.y-17-i*5,'#ec382e75',1.6);
      }
    }
    if(mode==='stunned'){
      mid('!',e.x,Math.max(19,e.y-107),24,red,900);
      for(let i=0;i<3;i++)dot(e.x+24*Math.sin(t*7+2.1*i),e.y-92+5*Math.cos(t*7+2.1*i),3,'#eca100');
    }
    if((duel&&s.post==='pinned'&&mode!=='stunned')||s.shield>0){
      at(e.x,e.y-34,1,()=>path('M0 -61L45 -44V-4Q45 32 0 54Q-45 32-45 -4V-44Z','#ffdb131a','#d59a00',2.5));
    }
    for(const b of s.rings){
      at(b.x,b.y,1,()=>{
        if(b.counter){
          dot(0,0,23,'#fff');dot(0,0,11,b.back?teal:red);
          num(b.back?'✓':'!',0,0,16,'#fff',900,'center');
        }
        c.rotate(t*7);
        for(let i=0;i<10;i++){
          c.rotate(Math.PI/5);c.globalAlpha=.2+i*.085;
          line(13,0,21,0,b.back?teal:b.counter?red:black,4);
        }
      });
    }
    if(s.slow)at(p.x,p.y-41,1,()=>{c.rotate(t*4);for(let i=0;i<9;i++){c.rotate(.7);dot(39,0,3,red)}});
    for(const q of s.shock)at(q.x,622,Math.sign(q.vx),()=>{
      c.scale(1,Math.sign(q.vx));path('M-51 0L-15 -13L-20 -37L4 -20L12 -51L22 0Z',red);
    });
    for(const a of s.marks){
      const u=1-a.life/a.max;
      c.save();c.globalAlpha=1-u;
      if(a.kind==='rating'){
        const score=a.max>1;
        num(score?'−'+a.drop:'* * *',a.x-88,a.y-10-45*u,score?21:18,red,900,'center');
        for(let i=0;i<5;i++)mid('★',a.x+(i-2)*52*u,a.y+(105*u-65+(i%3)*9)*u*3,18,'#de9100');
      }else if(a.kind==='gust'){
        for(let i=0;i<9;i++)line(600-580*u,440+i*20,680+580*u,440+i*20,'#099ab9',2);
      }else if(a.kind==='publish'){
        c.strokeStyle=teal;c.lineWidth=5;c.beginPath();c.ellipse(a.x,a.y,65+780*u,32+258*u,0,0,Math.PI*2);c.stroke();
      }else for(let i=0;i<9;i++){
        const d=i*2.4,r=31+u*(i%2?66:96);
        num(['*','/','\\'][i%3],a.x+Math.cos(d)*r,a.y+Math.sin(d)*r,22,i%2?red:'#bf8100',800,'center');
      }
      c.restore();
    }
  }
  function reviewCard(x,y,w,progress,deleted=false){
    box(x,y,w,75,6,paper,deleted?red:lineColor,1.5);
    dot(x+27,y+25,14,'#e6ecf5');mid('我',x+27,y+25,14,grey);
    left('★',x+50,y+25,21,'#e8a00b');
    left('★★★★',x+71,y+25,21,'#c8d0d9');
    left('我的评价',x+166,y+25,15,grey,650);
    label(reviewLine||'★ 差评',x+18,y+54,17,black,'left',550,sans,w-32);
    if(progress>0){
      const cut=x+w*(1-progress);
      c.save();c.beginPath();c.rect(cut,y,w*progress,75);c.clip();
      box(x,y,w,75,6,tape);
      for(let i=0;i<14;i++)line(x+24*i,y+4,x+24*i,y+72,'#ffffff13',3);
      if(deleted)mid('该评论已删除',x+w/2,y+38,20,paper,710);
      c.restore();
      line(cut,y-2,cut,y+77,red,4);
    }
  }
  function comment(){
    if(duel||ended||driving)return;
    const d=s.deletion;
    if(d){
      const u=clamp(d.age/.48,0,1),k=u*u*(3-2*u);
      const x=455+(d.x-158-455)*k,y=240+207*k;
      const progress=d.removed?1:clamp((d.age-.48)/(s.duration-.48),0,1);
      reviewCard(x,y,368-52*k,progress,d.removed);
      if(k===1){
        const a=d.x,b=d.y;
        for(const dx of [-46,46])line(a+dx,522,a+dx,b,red,2);
        box(a-81,b-26,162,52,8,black);
        box(a-81,b-30,162,52,8,yellow,black,2);
        at(a-46,b-4,1,()=>{
          path('M-10 13L-6 9M-13 3L-1 15M-6 4L8-12L15-14L13-6L-1 9Z',paper,black,2.5);
        });
        mid(d.removed?'撤销':'取消',a+12,b-4,22,black,840);
        at(a,b-42-4*pulse,1,()=>path('M-9-5H9L0 4Z',yellow,black,1.6));
      }
      return;
    }
    if(recording==='buffering'){
      box(455,240,368,75,6,tape);mid('正在折叠评论…',639,278,17,paper,650);return;
    }
    reviewCard(455,240,368,0);
    if(s.blocks&&t-s.restoredAt<2)right('已恢复',804,265,16,teal,750);
  }
  function outcome(){
    box(393,290,494,reviewLine?112:65,7,'white',lineColor);
    left('★',419,321,23,'#efa700');
    left('★★★★',442,321,23,'#cdd3dc');
    right('已发表',863,321,16,teal);
    if(reviewLine)label(reviewLine,417,367,20,black,'left',650,sans,434);
  }
  header();
  if(duel)gallery();else article();
  floorUI();vehicle();comment();
  if(driving&&!s.change)testRig();
  if(ended)outcome();
  if(s.debris)s.pedal.loose(s.debris);
  signals();
}

// Station 2 keeps the shared hero, body rig and effects. Only the escort's
// weapon and short reactions are rendered here.
function drawCarFighters(g){
  if(g.garage.driving||g.garage.boarded)return;
  const s=g.escort,e=g.e;
  const {x,y,face}=e,red='#d72638',dark='#252a31',rage=s.rage>0;
  const wind=['wind','chainWind','bar','intercept','crossWind'].includes(s.mode);
  const stunned=s.mode==='stunned'||s.mode==='kneel';
  if(s.mode!=='gone'&&x>0&&x<1300){
    c.save();
    if(e.on){c.beginPath();c.ellipse(x,y,19,3,0,0,Math.PI*2);c.fillStyle='#18283e34';c.fill()}
    if(e.inv>.2&&Math.floor(e.inv*16)%2===1)c.globalAlpha=.55;
    c.translate(-face*7*clamp((e.hurt||0)/.11,0,1),0);
    arenaRig.draw(e,false);
    at(x+face*10,y-30,1,()=>{
      c.scale(face,1);
      const u=e.slash>0?clamp(1-e.slash/(e.slashDur||.21),0,1):0;
      const style=e.slashStyle||'slash1';
      const sweep=stunned?.34:wind?-1.2:e.slash>0?bladeTrack(style,u).sweep:-.46;
      if(u&&!combatMotion.matches)drawBladeArc(c,style,u,rage?red:dark,red,false,0,false,53);
      c.rotate(sweep);
      label('+=',3,0,15,red,'center',900,mono);
      label(rage?'########':'######',29,0,13,dark,'center',950,mono);
      at(43,0,1,()=>{
        c.scale(face,1);
        box(-21,-9,42,18,2,rage?red:dark);
        label('[DEL]',0,0,13,'#fff','center',800,mono);
      });
    });
    c.restore();
    const hx=clamp(x,33,1247),hy=Math.max(15,y-86);
    box(hx-27,hy-4,54,8,4,'#1d2638d9','#fff9',1);
    if(e.hp>0)box(hx-25,hy-2,50*e.hp/e.max,4,2,rage?'#ff203c':'#fb5b42');
    if(e.hurt>0){c.save();c.globalAlpha=e.hurt/.11;dot(x,y-28,15,'#fff9');c.restore()}
    const lines={
      rage:'谁打的一星？',pin:'这条置顶。',remove:'删了。',defeat:'尾款我不要了。'
    };
    const text=lines[s.speech];
    if(text&&y>170&&x>4&&x<1276){
      const w=text.length*16+30;
      const bx=s.edit?clamp(s.edit.x+(s.edit.x<640?1:-1)*326-w/2,18,1262-w):clamp(x+face*29-w/2,18,1262-w);
      const by=s.edit?Math.max(64,y-171):s.phase==='exit'?y-124:y-151;
      const tip=clamp(x,bx+12,bx+w-12),col=rage?red:dark;
      box(bx,by,w,34,5,col);
      if(!s.edit)path('M'+(tip-6)+' '+(by+33)+'l6 8 6-8Z',col);
      label(text,bx+w/2,by+18,15,'#fff','center',600,sans,w-19);
    }
  }
  drawFighters({...g,e:null});
}
