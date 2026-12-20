'use strict';
function liveAddress(address,broken=false,tint=v=>v){
  box(0,0,1280,42,0,'#fff');
  for(const [i,key] of ['back','forward','reload'].entries())icon(key,22+36*i,21,18,tint(i===1?'#9b9fa4':'#404650'));
  box(118,5,1090,32,18,tint('#eff3f9'));
  label('☷',138,21,17,tint('#5b6371'));
  label(address,160,21,14,tint(broken?'#b44033':'#363940'),'left',400,sans);
  icon('star',1185,21,17,tint('#677384'));icon('puzzle',1230,21,18,tint(broken?'#d53139':'#606571'));
  for(let i=-1;i<=1;i++)dot(1260,21+i*5,1.4,tint('#5c6576'));
}
function drawLiveTop(g){
  if(!g.domChrome&&g.phase!=='boss')liveAddress('https://www.douyin.com');
  const p=g.p;
  if(g.sendGift){
    label('HP',888,70,11,'#c8cad7','left',600,mono);
    for(let i=0;i<p.max;i++)box(918+13*i,65,10,9,2,i<p.hp?'#fe3862':'#484b5c');
    label('缓存',888,90,11,'#c8cad7','left');
    box(918,87,127,6,3,'#474858');if(g.cache)box(918,87,1.27*g.cache,6,3,'#2be6da');
    label('F5',1060,89,11,'#96f1ec','left',500,mono);
    if(g.combo)label('♥ 连击',1128,79,13,'#62ecad','center',550);
    if(g.ultimate)label('Ctrl+V',1214,79,14,g.cache>=50?'#ff5374':'#8592a7','center',600,mono);
    return;
  }
  // Tucked neatly into the empty dark space between "抖音精选" Logo and center Search Bar (x=148..380)
  box(148,62,232,34,9,'#1d202d','#2d3145',1);
  label('HP',158,72,10,'#b8bccd','left',600,mono);
  for(let i=0;i<p.max;i++)box(180+11*i,68,8.5,7.5,2,i<p.hp?'#fe2c55':'#3a3e52');
  label('缓存',158,87,10,'#b8bccd','left');
  box(184,84,108,5,2.5,'#373a4c');if(g.cache)box(184,84,1.08*g.cache,5,2.5,'#25f4ee');
  label('F5',298,86.5,10,'#96f1ec','left',600,mono);
  if(g.combo)label('♥×3',332,79,10.5,'#62ecad','left',700);
  if(g.ultimate)label('Ctrl+V',368,86.5,9.5,g.cache>=50?'#ff5374':'#7e8399','right',700,mono);
}
function drawLiveEnding(g){
  const t=g.transition;
  if(g.phase==='rest'){
    box(0,0,1280,660,0,'#161823');if(!g.domChrome)liveAddress('https://www.douyin.com');
    const halo=c.createRadialGradient(640,262,0,640,262,340);
    halo.addColorStop(0,'#314256');halo.addColorStop(1,'#16182300');dot(640,262,340,halo);
    if(t<1.35)for(let i=0;i<90;i++){
      const d=(48+220*t)*(1+(i%7)/9);
      c.save();c.globalAlpha=1-t/1.35;
      label(i%2?'+':'#',640+Math.cos(i*3.7)*d,290+Math.sin(i*3.7)*d,16,i%3?'#ff436a':'#25f4ee','center',600,mono);c.restore();
    }
    at(640,226,1,()=>{
      dot(0,0,54,'#b3e7fc');dot(22,-16,46,'#273346');
      for(const [x,y] of [[42,18],[22,-48],[66,-26]])at(x,y,1,()=>path('M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2Z','#ffe899'));
    });
    label('休息一下吧，你已经刷太久了',640,343,32,'#fff','center',550);
    label('200 OK',640,389,16,'#83e6c8','center',600,mono);
    for(const [i,text] of [g.touch?'闪电键  穿透弹幕波':'Ctrl+V  穿透弹幕波','点赞连击'].entries()){
      const x=i?680:451;
      box(x,439,i?151:212,46,12,'#ffffff0c','#ffffff24');
      dot(x+23,462,5,i?'#54eda3':'#fe3864');label(text,x+42,462,16,'#ebefff','left',500);
    }
    if(t>=.6){
      const k=1-clamp((t-.6)/.4,0,1);
      at(870+390*k*k*k,68,1,()=>{
        shade(17,4,()=>box(0,0,380,98,16,'#fff'));
        box(18,17,27,27,7,'#3370ff');label('输',32,31,18,WHITE,'center',800);
        label('飞输消息',55,31,16,'#1f2329','left',600);
        label('刚刚',353,31,12,'#8f959e','right');
        label('你有一条新的待处理工作通知',18,65,15,'#343942','left');
        label('前往 feishu.example ↗',354,65,14,'#246dff','right',550);
      });
    }
    return;
  }
  const gray=clamp((t-2.8)/.3,0,1);
  // Avoid per-primitive full-canvas Skia filter layers (~450ms/frame stall);
  // desaturate exact Rec.709 colors directly in sRGB instead.
  const tint=gray>0?col=>grayTone(col,gray):col=>col;
  c.save();
  box(0,0,1280,660,0,'#fff');
  if(!g.domChrome)liveAddress(t>=3.1?'ERR_INTERNET_DISCONNECTED':'https://www.feishu.example',t>=3.1,tint);
  const a=clamp((t-.3)/.5,0,1);
  if(t<3.1){
    box(0,42,1280*Math.min(.99,t*.45),3,1,tint('#3370ff'));
    c.save();c.globalAlpha=a*(1-gray);
    box(0,46,231,614,0,tint('#f6f7f9'));
    const skel=tint('#e5e9ef');
    for(let i=0;i<10;i++){
      const y=114+48*i;
      dot(44,y,11,skel);box(68,y-7,96+22*(i%3),14,6,skel);
    }
    box(279,103,289,28,6,tint('#e7eaf0'));
    const rowFill=tint('#f2f4f7');
    for(let i=0;i<7;i++)box(279,166+i*57,775-80*(i%3),14,7,rowFill);
    box(542,239,236,162,18,'#fff');
    at(660,304,1,()=>{
      c.rotate((t<2.2?t:Math.floor(t*6)/6)*6.5);
      c.beginPath();c.arc(0,0,22,0,4.8);c.strokeStyle=tint('#3370ff');c.lineWidth=4;c.stroke();
    });
    label(t<2.2?'正在加载…':'正在加载… 99%',660,359,17,tint('#64718a'));
    line(277,542,1210,542,tint('#dde0e9'),2);c.restore();
  }
  if(t>=2.8&&t<3.18){
    const slide=(t-2.8)*1800;
    const shardLight=tint('#ccd2dbab'),shardDark=tint('#161922bb');
    at(1030-slide,34,.88,()=>path('M-23 -12L0 -28 21 -14 32 10 5 6 -12 16 -44 15Z',tint('#161820')));
    for(let i=0;i<110;i++){
      const y=(i*137+slide*.7)%657;
      box((i*173+Math.sin(i)*slide+1700)%1280,y,38+i%13*16,2+i%6,0,i%6?shardLight:shardDark);
    }
  }
  if(t>=3.1){
    box(0,45,1280,615,0,'#f9f9f9');
    line(0,542,1280,542,'#565656',2);
    dinoSprite(955,542,1.09,t<3.3?1:-1,'idle',t);
    label('未连接到互联网',635,258,29,'#414141','center',500);
    label('ERR_INTERNET_DISCONNECTED',635,301,14,'#777','center',400,mono);
    label('离线模式不可用',1164,65,13,tint('#8d423e'),'right');
  }
  cursorGlyphs.setGray(gray);
  try{arenaRig.draw(g.p,false);}finally{cursorGlyphs.setGray(0);}
  c.restore();
}
