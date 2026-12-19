'use strict';

// Page geometry is independent of the simulation. A shortcut is only an anchor
// for artwork until the moving pulse intersects its circular icon.
let W, H, pixel, layout;
const glyphHeights=[70,45,45,66,67,45];
function measurePage() {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  pixel = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * pixel);
  canvas.height = Math.round(H * pixel);
  const narrow = W < 540, short = H < 500;
  const shell = short ? 60 : narrow ? 76 : 88;
  const available = H - shell;
  const scale = Math.min(1, available / 530, W / 360);
  const logoScale = Math.min(scale, W * .57 / 272);
  const width = Math.min(W - 36, W >= 900 ? 746 : W >= 672 ? 561 : W >= 560 ? 449 : 337);
  const searchHeight = Math.max(short ? 29 : 42, 48 * scale);
  const logoY = shell + Math.min(148, available * (narrow ? .20 : .16));
  const searchTop = logoY + 92 * logoScale + 38 * scale;
  const tileSize = Math.min(112 * Math.max(scale,.68), (W-12) / (W < 590 ? 4 : 6));
  const radius = Math.min(24, tileSize * .26, 24 * Math.max(scale,.66));
  const iconY = searchTop + searchHeight + 32 * scale + radius;
  const indices = W < 590 ? [0,1,2,5] : [0,1,2,3,4,5];
  const anchors = indices.map((id,i) => ({
    id, x:W / 2 + (i-(indices.length-1)/2) * tileSize, y:iconY
  }));
  const navY=shell+(short?16:28);
  const mid=searchTop+searchHeight/2, unit=searchHeight/48;
  for(const [i,l] of letters.entries()){
    const height=glyphHeights[i];
    anchors.push({id:6+i,x:W/2+(l.x+l.w/2-136)*logoScale,y:logoY+(l.y+height/2)*logoScale,
      halfW:l.w*logoScale/2,halfH:height*logoScale/2});
  }
  anchors.push(
    {id:12,x:(W-width)/2+26*unit,y:mid},
    {id:13,x:(W+width)/2-66*unit,y:mid},
    {id:14,x:(W+width)/2-26*unit,y:mid},
    {id:15,x:W-82,y:navY},
    {id:16,x:W-33,y:navY}
  );
  anchors.push(...shellControls({narrow,short,shell,refreshX:narrow?74:96,navY}));
  return { shell, narrow, short, scale, logoY, logoScale, width, searchHeight,
    searchTop, radius, tileSize, anchors, floor:H-3, refreshX: narrow?74:96 };
}
function profile(x,y,r) {
  dot(x,y,r,'#d0e2ff');
  dot(x,y-r*.27,r*.33,'#3567bc');
  at(x,y,r/16,()=>path('M-10 8C-10-1 10-1 10 8Q0 17-10 8Z','#3567bc'));
}
// Each browser control owns its native bounds and painter. The same painter
// travels with the detached control, including the title and favicon of a tab.
function shellControls({narrow,short,shell,refreshX,navY}) {
  const parts=[];
  function add(id,name,x,y,w,h,paint){
    parts.push({id,name,x,y,halfW:w/2,halfH:h/2,paint});
  }
  const th=short?28:narrow?36:41, mid=(th+shell)/2;
  const ctrl=narrow?32:46;
  const start=narrow?36:45, tw=Math.max(74,Math.min(240,W-start-ctrl*3-78)), ty=short?3:6;
  const t=th-ty, button=narrow?26:th-9;
  add(17,'新标签页',start+tw/2,ty+t/2,tw,t,()=>at(-tw/2,-t/2,1,()=>{
    c.beginPath();
    c.moveTo(-9,t);c.quadraticCurveTo(0,t,0,t-9);c.lineTo(0,11);
    c.quadraticCurveTo(0,0,11,0);c.lineTo(tw-11,0);
    c.quadraticCurveTo(tw,0,tw,11);c.lineTo(tw,t-9);
    c.quadraticCurveTo(tw,t,tw+9,t);
    c.fillStyle=WHITE;c.fill();
    chrome(18,t/2,short?14:16);
    label('新标签页',35,t/2+.5,13,INK,'left',400,sans,tw-65);
    icon('close',tw-17,t/2,13,INK,2.2);
  }));
  add(18,'标签页菜单',5+button/2,th/2,button,button,()=>{
    box(-button/2,-button/2,button,button,9,'#cfdaec');icon('down',0,0,17,INK,2.2);
  });
  add(19,'新建标签',start+tw+25,ty+t/2,26,24,()=>icon('plus',0,0,19,INK,2.2));
  add(20,'最小化',W-ctrl*2.5,th/2,ctrl-4,th-6,()=>line(-5,0,5,0,INK,1.1));
  add(21,'最大化',W-ctrl*1.5,th/2,ctrl-4,th-6,()=>box(-4.5,-4.5,9,9,0,null,INK,1.1));
  add(22,'关闭',W-ctrl/2,th/2,ctrl-4,th-6,()=>icon('close',0,0,17,INK,1.55));
  const spacing=narrow?29:38;
  const ax=refreshX+spacing*.56, aw=W-ax-(narrow?69:127), ah=short?25:narrow?32:35;
  add(26,'地址栏',ax+aw/2,mid,aw,ah,(loose)=>{
    const w=loose?Math.min(aw,275):aw;
    box(-w/2,-ah/2,w,ah,ah/2,'#edf2fa');
    googleG(-w/2+18,0,short?13:16);
    label('chrome://newtab',-w/2+36,.5,narrow?12:14,MUTED,'left',400,sans,w-67);
  });
  add(27,'收藏',ax+aw-19,mid,24,24,()=>icon('star',0,0,short?15:18,INK,1.65));
  if(!narrow)add(28,'扩展程序',W-103,mid,28,24,()=>icon('puzzle',0,0,19,INK,1.75));
  add(29,'浏览器头像',W-(narrow?49:57),mid,24,24,()=>profile(0,0,short?10:12));
  add(30,'浏览器菜单',W-18,mid,22,24,()=>{
    for(let i=-1;i<=1;i++)dot(0,i*5,1.55,INK);
  });
  add(31,'Gmail 链接',W-179,navY,38,22,loose=>{label('Gmail',0,0,13,INK);if(!loose)line(-19,9,19,9,MUTED,.8);});
  add(32,'图片',W-130,navY,29,22,loose=>{label('图片',0,0,13,INK);if(!loose)line(-14.5,9,14.5,9,MUTED,.8);});
  const bw=narrow||short?34:140;
  add(33,'自定义 Chrome',W-bw/2-16,H-32,bw,32,()=>{
    shade(5,2,()=>box(-bw/2,-16,bw,32,16,'#d3e5fd'),'#27395338');
    icon('pencil',-bw/2+(bw===34?17:21),0,16,'#123c6c');
    if(bw>34)label('自定义 Chrome',-bw/2+38,.5,12,'#102944','left',500);
  });
  return parts;
}
function drawChrome() {
  const {short,narrow,shell}=layout;
  box(0,0,W,short?28:narrow?36:41,0,'#dfe7f5');
  if(!narrow)line(W-80,(shell+41)/2-10,W-80,(shell+41)/2+10,'#dadce0');
  box(0,shell-1,W,1,0,'#d5dae3');
  drawNav();
  if(typeof openedTabRects==='function'){
    for(const t of openedTabRects()){
      box(t.x,t.y,t.w,t.h,[9,9,0,0],'#eaf0fa','#c5d2e8',1);
      dot(t.x+14,t.y+t.h/2,5,t.color);
      label(t.label,t.x+24,t.y+t.h/2+.5,12,INK,'left',500,sans,t.w-42);
      label('✓',t.x+t.w-12,t.y+t.h/2+.5,11,'#16a34a','center',700);
    }
  }
}
function drawControl(t) {
  const attached=t.phase==='attached';
  const r=dropRadius();
  const isStair=typeof isStairTile==='function'&&isStairTile(t.id);
  at(t.x,t.y,1,()=>{
    if(attached){
      t.paint(false);
      if(isStair&&!boss){
        const pulse=.45+.35*Math.sin(gameTime*4.2);
        c.save();c.globalAlpha=pulse;
        box(-t.halfW-3,-t.halfH-3,t.halfW*2+6,t.halfH*2+6,10,null,'#4285f4',2);
        c.restore();
      }
      return;
    }
    const slot=t.phase==='docked'||t.phase==='docking'?stairSlot(t.id):null;
    const hw=slot?slot.hw:pieceHalf(t,r);
    c.rotate(t.spin);
    const wide=hw>r;
    if(wide)shade(5,2,()=>box(-hw,-r,hw*2,r*2,7,slot?'#eef5ff':'#e1e9f5',slot?'#4285f4':'#c2cede',slot?1.6:1));
    const natural=t.id===26?Math.min(137.5,t.halfW):t.halfW;
    const factor=Math.min(hw/(natural+(t.id===17?9:0)),r/t.halfH);
    at(0,0,factor,()=>t.paint(true));
  });
}
function drawNewTab() {
  const {shell,short,narrow,logoY,logoScale,searchTop,width,searchHeight:h}=layout;
  const x=(W-width)/2, mid=searchTop+h/2, scale=h/48;
  const suggesting=typeof newsLevel!=='undefined'&&newsLevel.suggesting;
  shade(6,1,()=>box(x,searchTop,width,h,suggesting?[h/2,h/2,0,0]:h/2,WHITE),'#20212447');
  if(searchReached)box(x,searchTop,width,h,h/2,null,'#8ab4f8',1.5);
  label(searchReached||suggesting?'toutiao.com':'搜索 Google 或输入网址',x+51*scale,mid+.5,Math.max(12,16*scale),
    MUTED,'left',400,sans,width-139*scale);
}
const elementNames=[...shortcutNames,...Array.from('Google'), '放大镜','麦克风','相机','应用菜单','头像'];
function drawElement(t) {
  if(t.paint)return drawControl(t);
  const {scale,tileSize,short}=layout;
  const r=t.phase==='attached'?layout.radius:dropRadius();
  const attached=t.phase==='attached';
  const isStair=typeof isStairTile==='function'&&isStairTile(t.id);
  const slot=(t.phase==='docked'||t.phase==='docking')&&typeof stairSlot==='function'?stairSlot(t.id):null;
  if(t.id>=6){
    at(t.x,t.y,1,()=>{
      c.rotate(t.spin);
      if(slot){
        shade(5,2,()=>box(-slot.hw,-r,slot.hw*2,r*2,8,'#eef5ff','#4285f4',1.6),'#1a73e826');
      }
      if(t.id<12) {
        const l=letters[t.id-6];
        const height=glyphHeights[t.id-6];
        const size=attached?layout.logoScale:2*r/Math.max(l.w,height);
        at(-l.w*size/2,-height*size/2,size,()=>path(l.shape,colors[l.color]));
      } else {
        const unit=attached?layout.searchHeight/48:r/12;
        if(t.id===12)icon('search',0,0,20*unit,MUTED,2.1);
        if(t.id===13)microphone(0,0,22*unit);
        if(t.id===14)lens(0,0,22*unit);
        if(t.id===15)at(0,0,attached?1:r/9,()=>{
          for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)dot(6*i,6*j,1.65,'#434951');
        });
        if(t.id===16){
          profile(0,0,attached?(short?12:16):slot?r*.74:r);
          if(attached&&isStair&&!boss){
            const pulse=.45+.35*Math.sin(gameTime*4.2);
            const pr=short?12:16;
            c.save();c.globalAlpha=pulse;
            box(-pr-4,-pr-4,(pr+4)*2,(pr+4)*2,pr+4,null,'#4285f4',2);
            c.restore();
          }
        }
      }
    });
    return;
  }
  const yText=t.y+r+Math.max(15,22*scale);
  if(attached && hover===t.id){
    box(t.x-tileSize/2,t.y-r-12*scale,tileSize,2*r+52*scale,6,'#20212413');
    if(t.id!==5)for(let i=-1;i<=1;i++)dot(t.x+tileSize/2-11,t.y-r+4+4*i,1.2,MUTED);
  }
  at(t.x,t.y,1,()=>{
    c.rotate(t.spin);
    if(slot){
      shade(5,2,()=>box(-slot.hw,-r,slot.hw*2,r*2,8,'#eef5ff','#4285f4',1.6),'#1a73e826');
      dot(0,0,r*.78,t.id===5?'#d5e6ff':'#ffffff');
      shortcut(t.id,0,0,r*.78);
    }else{
      dot(0,0,r,t.id===5?'#d5e6ff':'#f1f3f4');
      shortcut(t.id,0,0,r);
      if(attached&&isStair&&!boss){
        const pulse=.45+.35*Math.sin(gameTime*4.2);
        c.save();c.globalAlpha=pulse;
        box(-r-4,-r-4,(r+4)*2,(r+4)*2,r+4,null,'#4285f4',2);
        c.restore();
      }
    }
  });
  if(attached)label(shortcutNames[t.id],t.x,yText,short?10:13,INK,'center',400,sans,tileSize-8);
}
function drawSword(){
  const a=bladePose(),s=actorScale(),charge=bladeFx.power();
  const hot=charge===1,attack=player.cast>0||player.diving;
  const shine=hot?'#bc4b09':'#087399';
  if(charging!==null){
    const target=aimPoint();
    const caption=hot?'松开发波':inBattle()?'轻按横劈 · 按住发波':'按住蓄力 · 松开发波';
    const hx=clamp(player.x,87,W-87),hy=clamp(player.y-124*s,layout.shell+28,H-34);
    box(hx-77,hy-15,154,34,7,'#ffffffef','#bed4e0');
    label(caption,hx,hy-1,12,shine,'center',600);
    label('['+'='.repeat(Math.floor(12*charge))+'·'.repeat(12-Math.floor(12*charge))+']',hx,hy+11,9,shine,'center',700,mono);
    const steps=Math.max(1,Math.floor(Math.hypot(target.x-a.x,target.y-a.y)/11));
    for(let i=1;i<steps;i++){
      const u=i/steps;
      label('.',a.x+(target.x-a.x)*u,a.y+(target.y-a.y)*u,10,shine,'center',700,mono);
    }
    label(hot?'[*]':'[+]',target.x,target.y,14,shine,'center',700,mono);
    at(a.x,a.y,s,()=>{
      for(let i=0;i<28;i++){
        const t=(i*.618+gameTime*1.9)%1;
        const angle=i*2.4+gameTime*2;
        const radius=5+(1-t)*(35+charge*24);
        c.globalAlpha=Math.sin(t*Math.PI)*.92;
        label('+*.:;/'[i%6],Math.cos(angle)*radius,Math.sin(angle)*radius,8+4*t,shine,'center',700,mono);
      }
    });
  }
  if(inBattle()&&charging===null&&gameTime<boss.tip)
    label('距离太远，按住再松开发波',clamp(player.x,94,W-94),player.y-105*s,12,'#135c79','center',600);
  for(let i=0;i<5;i++){
    const w=i/4;
    label('+=#@+'[i],player.x+(a.handX-player.x)*w,player.y-32*s+(a.handY-player.y+32*s)*w,
      7*s,'#254156','center',700,mono);
  }
  at(a.handX,a.handY,s,()=>{
    c.rotate(a.angle);
    asciiSword(a.length/s,gameTime,{hot,attack});
  });
}
function drawStory(){
  if(boss)return;
  const mobile=navigator.maxTouchPoints>0;
  const dockedCount=tiles.filter(t=>isStairTile(t.id)&&(t.phase==='docked'||t.phase==='docking')).length;
  const near=searchReached&&isNearSearchLink();

  // 1. Dynamic 3-step objective guide bar (above logo / top center, never blocks dropdown)
  let stepText='';
  let stepBg='#edf4ff', stepFg='#194981', stepBorder='#c8dcfb';
  if(!searchReached){
    if(dockedCount<STAIR_IDS.length){
      stepText=mobile
        ?`① 点击打落带蓝框的 4 个页面元素搭成空中楼梯（已就位 ${dockedCount}/4）`
        :`① 用 K / 鼠标左键发波打落带蓝框的 4 个元素（2个快捷图标、地址栏、右上角头像）搭楼梯（${dockedCount}/4）`;
    }else{
      stepText='② 空中楼梯已搭好！沿着 4 级阶梯跳上中央「搜索栏」上方！';
    }
  }else if(entered){
    stepText='正在跳转到 今日头条 (toutiao.com)…';
    stepBg='#e8f8ef';stepFg='#166534';stepBorder='#a7e3be';
  }else if(near){
    stepText='③ 蓝色链接已就绪！按 E / F 或点击下方蓝色链接进入「今日头条」 👆';
    stepBg='#e6f0ff';stepFg='#174ea6';stepBorder='#8ab4f8';
  }else{
    stepText='③ 搜索栏已解锁！请跳回搜索栏 / 蓝色链接附近，再按 E / F 或点击进入';
    stepBg='#fff7ed';stepFg='#9a3412';stepBorder='#fdba74';
  }
  const barY=layout.short?layout.shell+14:Math.max(layout.shell+42,layout.logoY-28);
  const barW=Math.min(W-28,Math.max(260,stepText.length*13.2+34));
  const barH=layout.short?24:28;
  box((W-barW)/2,barY-barH/2,barW,barH,14,stepBg,stepBorder,1);
  label(stepText,W/2,barY+.5,layout.short?11:13,stepFg,'center',600,sans,barW-20);

  // 2. Proximity hand-pointer indicator when player is close enough to jump through link
  if(searchReached&&!entered&&near){
    const px=clamp(player.x,88,W-88), py=Math.max(layout.shell+46,player.y-76*actorScale());
    box(px-78,py-13,156,26,13,'#174ea6');
    label('👆 按 E / F 或点击进入',px,py+.5,12,'#ffffff','center',600);
  }

  // 3. Lightweight toast feedback (e.g. too far from link)
  if(guideToast&&gameTime<guideToastUntil){
    const ty=layout.searchTop-22;
    const tw=Math.min(W-24,guideToast.length*13.2+28);
    box((W-tw)/2,ty-13,tw,26,10,'#202124e8');
    label(guideToast,W/2,ty+.5,12,'#ffffff','center',500,sans,tw-16);
  }

  // 4. Clean keybind reference card (bottom-left, toggleable with H, hidden on narrow touch screens)
  if(!mobile&&W>=560){
    if(showKeyHelp){
      const lines=[
        '按键说明（按 H 隐藏）',
        'A / D 移动 · Space 跳跃',
        'J 近战挥砍（W 上挑 / 空中 S 下劈）',
        'K 或 鼠标左键 远程发波（打落页面图标）',
        'Z 或 鼠标右键 撤销召回图标 · R 重置',
        'E / F（靠近后）确认跳转蓝色链接',
      ];
      const cw=266, lh=18, ch=lines.length*lh+16;
      const cx=14, cy=layout.floor-ch-12;
      box(cx,cy,cw,ch,10,'#ffffffeb','#d8e2f0',1);
      label(lines[0],cx+12,cy+15,12,'#174ea6','left',700,sans,cw-24);
      for(let i=1;i<lines.length;i++){
        label(lines[i],cx+12,cy+15+i*lh,11.5,'#3c4043','left',400,sans,cw-24);
      }
    }else{
      box(14,layout.floor-34,116,24,12,'#ffffffde','#d8e2f0',1);
      label('按 H 显示按键说明',72,layout.floor-22,11,'#5f6368','center',500);
    }
  }
}

function draw() {
  c.setTransform(pixel,0,0,pixel,0,0);
  c.lineCap='round';c.lineJoin='round';
  c.fillStyle=WHITE;c.fillRect(0,0,W,H);

  if(valley.active){desertView.draw();return;}
  drawChrome();
  drawNewTab();
  for(const tile of tiles)if(tile.phase==='attached')drawElement(tile);
  for(const tile of tiles)if(tile.phase!=='attached'){
    if(loose(tile)&&tile.id>=6&&widthUnits(tile)===1){
      dot(tile.x,tile.y,dropRadius(),'#edf3fc');
    }
    drawElement(tile);
  }
  drawBossWorld();
  drawBossHUD();
  for(const bit of sparks){
    c.globalAlpha=clamp(bit.life*4,0,1);
    box(bit.x,bit.y,bit.size,bit.size,0,bit.color);
  }
  c.globalAlpha=1;
  const s=actorScale();
  if(player.on!==null){
    c.fillStyle='#12213b1f';c.beginPath();
    c.ellipse(player.x,player.y,20*s,2.5*s,0,0,Math.PI*2);c.fill();
  }
  c.save();
  if(boss&&boss.inv>0&&Math.floor(boss.inv*13)%2)c.globalAlpha=.4;
  tabCursor.render(c,s);
  drawSword();
  c.restore();
  bladeFx.draw(c);
  drawStory();
  moveStick.draw(c);
}
