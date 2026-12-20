'use strict';
// In this page the selectors, scale, pedal and report have world coordinates.
// The action model and the drawing both use the same platform data.
function drawCarPage(g,s,{width:carWidth,index:frame,x:carX,base},recording,pose){
  const {p,e,t}=g;
  const black='#171a1f',yellow='#ffdb13',red='#ec382e',teal='#007f86';
  const paper='#fff',lineColor='#e4e7ec',grey='#687180',blue='#285e9e';
  const {phase,mode}=s;
  const driving=phase==='run',duel=phase==='duel',ended=phase==='report'||phase==='exit';
  const left=(v,x,y,f=16,k=black,b=500)=>label(v,x,y,f,k,'left',b);
  const mid=(v,x,y,f=16,k=black,b=600)=>label(v,x,y,f,k,'center',b);
  const num=(v,x,y,f=16,k=black,b=600,align='left')=>label(v,x,y,f,k,align,b,mono);
  const pulse=.5+.5*Math.sin(t*7);
  const reviewLine='贝飞特急刹，怎么脚感发软？';
  const tape='#23262c';
  function thread(){
    const x=370,y=85;
    const pinned=s.post==='pinned',folded=s.post==='folded';
    const published=recording==='published';
    const tag=pinned?'置顶':folded?'已折叠':published?'已公开':s.post==='restored'?'已恢复':'车友圈';
    const col=pinned?'#986000':folded?'#fff':published||s.post==='restored'?teal:blue;
    box(x,y-13,68,27,4,pinned?'#fff2ca':folded?tape:col===teal?'#dff6f2':'#eef5fc');
    mid(tag,x+34,y+1,14,col,700);
    const text=pinned?'★★★★★    贝飞特，重新定义安全':published?'原片可算放出来了，支架真断了。':reviewLine;
    const w=left(text,x+81,y+1,16,pinned?'#9b6600':black,600);
    if(folded){
      box(x+79,y-10,(w+6)*clamp((t-s.editedAt)*2.45,0,1),22,2,tape);
      left('仅自己可见',x+106+w,y+1,14,grey);
    }else if(pinned)left('已折叠 1 条',x+106+w,y+1,14,grey);
    if(!duel)return;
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
    left('懂车帝',94,32,26,black,900);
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
    const ok=phase==='exit';
    dot(1063,88,4,ok?teal:red);
    num(ok?'200 OK':'409 CONFLICT',1076,88,15,ok?teal:grey,650);
    const active=duel?0:driving||phase==='wreck'?5:phase==='final'?6:7;
    ['车系首页','实拍大图','参数配置','车友圈','懂车分','懂车帝实测','视频','文章'].forEach((v,i)=>{
      const x=[50,154,259,365,457,547,678,748][i];
      const w=left(v,x,128,17,i===active?black:'#475361',i===active?750:500);
      if(i===active)box(x,145,w,4,1,yellow);
    });
    rule(150,0,1280);
    thread();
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
    left(price[0]+' – '+price[2]+' 万',601,295,29,red,800);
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
    ['询底价','分期购车'].forEach((v,i)=>{
      const x=905+i*166;box(x,rail,155,43,5,i?'#fff':yellow,i?'#cdd4dc':null);
      mid(v,x+77,rail+23,16,black,700);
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
    const test=driving||phase==='wreck';
    title(test?'懂车帝实测':carFleet.van.model+' · 实测报告',49,188);
    if(test)left(carFleet.van.model+'    /    制动测试',235,188,16,grey);
    else if(!ended)left('实测视频',320,188,16,grey);
    right(year+'    '+trim[2],1228,188,15,grey);
    rule(217);
    if(!test){
      left('制动踏板支架',50,252,15,grey);
      left('断裂',50,289,24,red,750);
      left('制动记录',1034,252,15,grey);
      left(recording==='removed'?'404':recording==='deleting'?'删除中':recording==='published'?'已公开':'已存档',1034,289,22,recording==='deleting'||recording==='removed'?red:teal,700);
    }
  }
  function vehicle(){
    const x=carX,w=carWidth;
    const skid=s.run==='skid',broken=pose.bracket==='broken';
    const warning=s.run==='windup'&&s.runTime<.78;
    const tilt=s.crash*.19+(skid?s.brakeCD*.028:0);
    const pop=s.change>0?Math.sin(s.change*Math.PI/.42):0;
    c.save();c.translate(x,base-6);c.scale(w*.57,duel?14:18);
    const f=c.createRadialGradient(0,0,.18,0,0,1);
    f.addColorStop(0,'#1018216b');f.addColorStop(1,'#10182100');dot(0,0,1,f);c.restore();
    at(x,base,1,()=>{
      const pivot=w*.35*s.dir;
      c.translate(pivot,-pop*12);c.rotate(tilt*s.dir);c.translate(-pivot,0);
      if(driving&&s.run==='charge'){
        c.save();c.scale(s.dir,1);
        for(let i=0;i<8;i++){
          const y=-27-i*16,dx=(i*37+g.t*443)%98;
          line(-w/2-dx-49,y,-w/2+12,y,'#7e89925c',1.6);
        }
        c.restore();
      }
      if(s.model)carFleet.shuttle.draw(frame,0,0,w);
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
      if(phase==='wreck'||phase==='final'||ended){
        for(let i=0;i<7;i++){
          const u=(t*.74+i/7)%1;
          c.save();c.globalAlpha=1-u;
          num('~',w*.39+Math.sin(i+u*4)*20,-111-u*112,20+u*18,grey);
          c.restore();
        }
      }
    });
  }
  function pedalPad(){
    const w=s.pedal.w;
    box(-w/2,-17,w,48,11,'#12151b');
    const rim=c.createLinearGradient(-w/2,0,w/2,0);
    ['#606973','#dfe4e9','#818b97','#e5e8ec','#737f8c'].forEach((v,i)=>rim.addColorStop(i/4,v));
    box(-w/2,-21,w,46,10,rim,'#252a31',2);
    box(-w/2+6,-17,w-12,37,7,'#21262c','#424a51',1.6);
    for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
      at(17*i,1+j*10,1,()=>{
        path('M-6 -1L0 2L6 -1',null,'#11151a',6);
        path('M-6 -2L0 1L6 -2',null,'#535960',4);
        path('M-6 -3L0 0L6 -3',null,'#92989b',1);
      });
    }
    for(const k of [-1,1]){
      dot(71*k,1,3.2,'#b2bbc3');line(71*k-1.5,0,71*k+1.5,2,'#49535d',1);
    }
  }
  function metalArm(dx,dy,bent){
    const x=dx*.55+(bent?13:0),y=dy*.55-(bent?14:0);
    const arm='M0 0Q'+dx*.08+' '+dy*.28+' '+x+' '+y+'L'+dx+' '+dy;
    path(arm,null,'#1f252d',18);path(arm,null,'#677280',13);
    c.save();c.translate(1,-3);path(arm,null,'#aeb8c1',3);c.restore();
    if(bent)at(x,y,1,()=>path('M-6 6L-2 -1L3 0L7 -6',null,'#ff6b3b',2.7));
  }
  function testRig(){
    const speed=s.run==='braking'?Math.round(120*clamp((s.runTime-.8)/.4,0,1)):
      s.run==='windup'&&s.brakes===1?Math.round(120*clamp((1.22-s.runTime)/.65,0,1)):
      s.run==='skid'?Math.floor(120*(1-s.runTime/1.85)):s.run==='crash'?Math.floor(120+45*(.58-s.runTime)):Math.min(120,Math.floor(120*s.age));
    left('车速',51,252,15,grey);
    const tw=num(String(speed),50,292,34,black,800);
    num('km/h',60+tw,298,16,grey,500);
    left('制动踏板支架',1034,252,15,grey);
    left({intact:'正常',bent:'形变',broken:'断裂'}[pose.bracket],1034,289,24,pose.bracket==='intact'?black:red,750);
    if(s.brakes)right('第 '+s.brakes+' 次',1228,289,15,grey);
    assembly(pose,false);
  }
  function assembly({bracket,load,dy,dx,age},replay){
    const {x,y}=s.pedal,damaged=bracket!=='intact',snapped=bracket==='broken';
    const px=x-130,py=y-85;
    at(px,py,1,()=>{
      box(-44,-22,87,21,4,'#565e67',black);
      for(const k of [-1,1]){dot(k*35,-12,5,'#c4ccd4');dot(k*35,-12,2,'#505968')}
      path(snapped?'M-23 -14H20L16 -4L6 -8L-2 1L-9 -6L-21 5Z':'M-23 -14H20L15 6Q6 25 -15 12Z','#87919b',black,2);
      if(!snapped){
        metalArm(dx,dy,damaged);
        dot(0,0,12,'#293039');dot(0,0,8,'#c7cdd4');dot(0,0,4,'#4e5662');
        if(damaged)path('M-21 -10L-13 -2L-17 3L-8 7L-9 15',null,'#ff4829',3);
        at(dx,dy,1,()=>{c.rotate(load*.085);pedalPad()});
        if(!replay&&!s.pressing){
          const w=s.pedal.w-14;
          box(dx-w/2,dy-24,w,3,1,'#d3dae0');
          box(dx-w/2,dy-24,w*(1-s.brakeCD/3.35),3,1,damaged?red:teal);
        }
      }else{
        path('M-21 5L-9 -6L-2 1L6 -8L16 -4',null,red,2);
        for(let i=0;i<9;i++)at((i-4)*age*63,age*(610*age-60-i*13),1,()=>{
          c.rotate(age*(i+6));path('M-3 -4L6 0L-2 5Z',i%3?'#4e5662':red);
        });
      }
    });
  }
  function loosePedal(d){
    at(d.x,d.y,1,()=>{
      c.rotate(d.angle);
      const dx=Math.sqrt(130**2+106**2-144**2);
      at(-dx,-144,1,()=>{
        metalArm(dx,144,true);dot(0,0,13,black);dot(0,0,8,'#b4bac0');
        path('M-11 0L-12 -22L-6 -16L2 -23L7 -10L14 -15L10 2Z','#687484',black,2);
      });
      c.rotate(.085);pedalPad();
    });
  }
  function floorUI(){
    box(0,624,1280,36,0,'#fff');line(0,624,1280,624,black,2);
    if(duel){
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
          mid(['百万级气场','重新定义安全','刹车很稳'][q.copy%3],q.x,q.y+52,17,black,700);
          mid('置顶好评',q.x,q.y+80,14,grey);
          c.restore();
        }
      }
    }else if(phase==='final'){
      const nodes=[152,636,1120];
      line(152,641,1120,641,'#bbc3cc',3);
      if(mode==='charge')line(636,641,636+484*(1-s.timer/s.duration),641,red,5);
      nodes.forEach((x,i)=>{
        const active=(mode==='charge'&&i===2)||(mode.startsWith('chain')&&i===s.node);
        box(x-49,628,98,27,4,active?red:'#fff');
        num(['00:00','00:30','404'][i],x,642,18,active?'#fff':black,700,'center');
      });
      if(mode==='charge'){
        box(898,579,203,26,3,'#fff',red,1.5);
        box(902,583,195*(1-s.timer/s.duration),18,2,red);
        line(1101,592,1120,623,red,2);
        mid('删除原片',999,563,16,red,800);
        if(s.seal)at(900,592,1,()=>{
          path('M0 -20L17 -13V1Q17 12 0 21Q-17 12-17 1V-13Z',yellow,black,1.8);
          num('×',0,0,23,black,900,'center');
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
  // The clip that was attached to the opening comment. Its visibility
  // follows the same timer as the slow effect and the boss's 404 shield.
  function video(){
    if(duel||ended)return;
    const hidden=recording==='removed',blocked=recording==='buffering';
    const deleting=recording==='deleting';
    const active=recording==='live';
    const x=driving?731:455,y=240,w=driving?257:368;
    const dark=blocked||hidden;
    box(x,y,w,64,5,dark?tape:'#f2f5f8');
    if(dark){
      if(blocked){
        at(x+31,y+32,1,()=>{
          c.rotate(t*6);for(let i=0;i<10;i++){c.globalAlpha=.2+i*.08;c.rotate(.628);line(10,0,16,0,'#fff',3)}
        });
      }else num('404',x+30,y+32,20,'#ff7063',800,'center');
      left(blocked?'原片缓冲中':'原片已下架',x+62,y+33,17,'#fff',650);
      return;
    }
    carFleet.shuttle.draw(12,x+54,y+50,94);
    dot(x+119,y+21,4,active||deleting?red:teal);
    left(active?'实测录像':deleting?'正在删除原片':'原片已保留',x+130,y+22,15,black,650);
    num('00:0'+Math.min(6,Math.floor(s.age))+' / 00:06',x+115,y+44,14,grey,500);
    if(deleting)box(x,y,w*(1-s.timer/s.duration),64,4,'#191e27ee');
  }
  function outcome(){
    if(phase==='report'&&s.age<.65)return;
    const {x,y,w}=s.report,done=phase==='exit',l=x-w/2;
    const margin=l+17,film=g.brakeClip;
    shade(13,6,()=>box(l,y,w,158,9,'#fff'),'#20283f2a');
    box(l,y,w,158,9,'#fff','#cfd7df');
    box(l+1,y,w-2,5,2,done?teal:yellow);
    left('车友圈',margin,y+26,16,black,800);
    left(carFleet.van.model,margin+71,y+26,14,grey);
    right(done?'已发布':'草稿',l+w-19,y+26,14,done?teal:grey,600);
    rule(y+44,margin,w-34);
    const top=y+54,tw=164,th=91;
    const progress=(s.age*15%film.length)/film.length;
    const sample=film[Math.floor(progress*film.length)];
    c.save();c.beginPath();c.roundRect(margin,top,tw,th,4);c.clip();
    box(margin,top,tw,th,0,'#edf0f4');
    if(sample)at(margin+81,top+36,.365,()=>{
      c.translate(-571,-316);assembly(sample,true);
      if(sample.part)loosePedal(sample.part);
    });
    box(margin,top+th-4,tw*progress,4,1,teal);
    box(margin+4,top+4,48,17,3,'#232632d9');
    num('0.5×',margin+28,top+13,12,'#fff',600,'center');
    c.restore();
    const bx=margin+180;
    left(carFleet.van.brand+'连续制动实测',bx,y+68,18,black,750);
    left('踏板支架',bx,y+95,15,grey);
    left('断裂',bx+71,y+95,15,red,750);
    right('懂车分  '+s.score.toFixed(2),l+w-18,y+95,14,grey);
    box(bx,y+111,274,33,5,done?'#e3f6f2':yellow);
    mid(done?'✓  已发布至车友圈':'发布原片',bx+137,y+128,16,done?teal:black,750);
    if(done){
      const open=clamp(s.age*2,0,1);
      box(1279-124*open,399,125*open,225,3,'#d9f6ef');
      box(1279-124*open,399,5,225,2,teal);
      num('200 OK',1215,477,17,teal,800,'center');
      mid('豆包工作',1215,518,18,teal,750);
      c.save();c.globalAlpha=.5+.4*pulse;icon('forward',1214,553,25,teal,2.2);c.restore();
    }else{
      at(x,y-12-3*pulse,1,()=>{for(let i=0;i<3;i++)box(-14+i*11,-4,7,7,1,teal)});
    }
  }
  header();
  if(duel)gallery();else article();
  floorUI();vehicle();video();
  if(driving)testRig();
  if(ended)outcome();
  if(s.debris)loosePedal(s.debris);
  signals();
}

// Station 2 keeps the shared hero, body rig and effects. Only the escort's
// weapon and short reactions are rendered here.
function drawCarFighters(g){
  const s=g.escort,e=g.e;
  const {x,y,face}=e,red='#d72638',dark='#252a31',rage=s.rage>0;
  const wind=['wind','chainWind','bar','intercept','crossWind'].includes(s.mode);
  const stunned=s.mode==='stunned'||s.mode==='kneel';
  if(s.mode!=='gone'&&x<1300){
    c.save();
    if(e.on){c.beginPath();c.ellipse(x,y,19,3,0,0,Math.PI*2);c.fillStyle='#18283e34';c.fill()}
    if(e.inv>.2&&Math.floor(e.inv*16)%2===1)c.globalAlpha=.55;
    arenaRig.draw(e,false);
    at(x+face*10,y-30,1,()=>{
      c.scale(face,1);
      const u=e.slash>0?clamp(1-e.slash/.22,0,1):0;
      const sweep=stunned?.34:wind?-1.2:e.slash>0?-1.26+u*1.85:-.46;
      if(e.slash>0)for(let i=0;i<6;i++){
        const a=sweep-i*.17;
        label(i%2?'#':'/',Math.cos(a)*63,Math.sin(a)*63,17,rage?red:dark,'center',900,mono);
      }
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
      intro:'贝飞特公关部，专修刹车口碑。',
      pin:'差评折叠，五星置顶。',
      unpin:'谁把原评放出来了？',
      rage:'谁给贝飞特打的差评？！',
      camera:'拍内饰！别拍支架！',
      retract:'恶意评测，物理撤稿。',
      seal:'豪华座驾，无需刹车。',
      pursue:'柔性形变，继续追责！',
      buffer:'这段先让它转会儿。',
      cut:'把刚才那三脚剪掉！',
      remove:'原片进 404，贝飞特 零缺陷。',
      removed:'这下没差评了。',
      caught:'原片怎么还在？',
      defeat:'这单，贝飞特 不结账了。'
    };
    const text=lines[s.speech];
    if(text&&y>170&&x>4&&x<1276){
      const w=text.length*16+30,bx=clamp(x+face*29-w/2,18,1262-w),by=s.phase==='report'?y-124:y-151;
      const tip=clamp(x,bx+12,bx+w-12),col=rage?red:dark;
      box(bx,by,w,34,5,col);
      path('M'+(tip-6)+' '+(by+33)+'l6 8 6-8Z',col);
      label(text,bx+w/2,by+18,15,'#fff','center',600,sans,w-19);
    }
  }
  drawFighters({...g,e:null});
}
