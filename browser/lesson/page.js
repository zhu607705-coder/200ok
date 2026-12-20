'use strict';
const colorRed='#db3048',teal='#008378',dark='#202332',skyBlue='#1967d2';
const goURL='https://www.toutiao.com';
function toolbar(){
 const {short,narrow,shell,refreshX}=layout;
 const h=short?28:narrow?36:41,w=narrow?29:38;
 const x=refreshX+w*.56,aw=W-x-(narrow?69:127);
 const tw=Math.min(206,(W-(narrow?117:210))/2);
 return {h,dy:(shell+h)/2,step:w,x,aw,tw,tx:narrow?32:43}
}
function drawNav(){
 const {dy,step}=toolbar();
 ['back','forward','reload'].forEach((k,i)=>{
  const on=i===2||(i===0?level.feed:unlocked&&!level.feed);
  icon(k,layout.refreshX+(i-2)*step,dy,layout.short?15:18,on?INK:'#a7acb5',2.05)
 })
}
function chromeFrame(){
 const {narrow,short,shell}=layout;
 const {h,dy,x,aw,tw,tx}=toolbar();
 const opening=level.stage==='reflow',news=!!level.feed||opening,hasTab=unlocked||news;
 const progress=opening?sat(level.age/48):0;
 box(0,0,W,h,0,'#dfe7f5');box(0,h,W,shell-h,0,WHITE);
 drawNav();line(0,shell,W,shell,'#dadce0');
 for(const t of tiles){
  if([18,20,21,22,28,29,30].includes(t.id))drawElement(t)
 }
 for(let i=0;i<1+Number(hasTab);i++){
  const left=tx+i*tw,on=i===Number(news);
  const w=hasTab?tw:Math.min(237,W-tx-(narrow?128:185));
  const y=short?3:6,mid=(h+y)/2;
  if(on){box(left,y,w,h-y,9,WHITE);box(left,h-9,w,9,0,WHITE)}
  if(!i)chrome(left+16,mid,15);
  else {box(left+7,mid-8,17,17,4,'#ec3039');label('头',left+15,mid,12,WHITE,'center',800)}
  if(w>56)label(i?'今日头条':'新标签页',left+30,mid,narrow?11:13,INK,'left',450,sans,w-(w>134?63:36));
  if(w>134)icon('close',left+w-16,mid,13,INK);
  if(i===Number(hasTab))icon('plus',left+w+17,mid,15);
 }
 const ah=short?25:narrow?32:35;
 box(x,dy-ah/2,aw,ah,ah/2,'#edf2fa');
 if(news){dot(x+16,dy,7,'#ea3946');label('头',x+16,dy,10,WHITE,'center',850)}
 else googleG(x+17,dy,short?13:16);
 label(news?goURL:'chrome://newtab',x+33,dy+.5,narrow?12:14,INK,'left',400,sans,aw-56);
 icon('star',x+aw-17,dy,short?14:17,INK,1.6);
 if(opening)box(0,shell-2,W*easeOut(progress),3,0,'#2482ff');
}
function statusBar(){
 const p=player, s=layout.short?.78:layout.narrow?.87:1;
 const y=layout.shell+(layout.short?17:24);
 at(15,y,s,()=>{
  for(let i=0;i<5;i++){
   const ink=p.hp===1&&!level.feed?skyBlue:colorRed;
   at(8+i*18,0,.74,()=>path('M0 9L-8 1C-15-8-5-14 0-7C6-14 15-8 8 1Z',i<p.hp?ink:'#e2e6eb'))
  }
  label('缓存',107,0,12,MUTED,'left',600);
  for(let j=0;j<3;j++){
   if(level.cacheGlow&&j===p.cache-1)box(134+j*22,-9,23,18,4,'#baf3e4');
   box(136+j*22,-6,18,12,2,j<p.cache?teal:'#e2e8ed')
  }
  if(p.hp===1&&!level.feed)label('无痕保护',W<860?0:206,W<860?20:0,12,skyBlue,'left',700)
 });
}
function keyboardNote(text,x,y,w,accent='#536984'){
 if(!text)return;
 const small=layout.narrow||layout.short;
 const parts=text.match(/^\[([^\]]+)\]\s*(.*)/);
 const fs=small?12:15;
 if(!parts){label(text,x,y,fs,accent,'center',550,sans,w);return}
 c.font='600 '+fs+'px '+sans;
 const k=Math.min(w*.50,c.measureText(parts[1]).width+20),l=Math.min(w-15-k,c.measureText(parts[2]).width);
 const left=x-(k+l+11)*.5;
 box(left,y-fs*.97,k,fs*1.91,6,'#f1f5fb','#c7d5e6');
 label(parts[1],left+k/2,y,fs-1,accent,'center',650,sans,k-8);
 label(parts[2],left+k+11,y,fs,accent,'left',550,sans,l)
}
function instruction(){
 const L=level,t=layout.touch;
 if(L.finished)return;
 let msg=L.tipTime?L.tip:'';
 if(!msg&&L.stage==='combat'&&L.pack.some(v=>v.hp)&&L.packAge<120){
  msg=t?'[连续攻击] 左右迎击，或跳过虫群下劈':'[J / 左键] 左右迎击，或越过虫群下劈'
 }
 if(!msg)switch(L.stage){
  case 'approach':msg=t?'[摇杆] 走到搜索栏下方':'[A / D] 走到搜索栏下方';break;
  case 'combat':msg=L.bug.hp&&!L.adPogo&&L.misses===0?
   (t?'[点按攻击] 挥动光标刃，打掉三节甲壳':'[J / 鼠标左键] 挥动光标刃攻击'):
   L.assist?'[连跳两次] 借临时提示框登上搜索栏':
   t?'[上推跳跃，再下推] 踩中广告的青色顶沿':'[空中 S + 攻击] 下劈弹跳（Pogo） · 踩中青色顶沿';break;
  case 'lock':msg=player.on==='search'?(t?'[攻击] 斩断输入框的红色数据链':'[J / 鼠标左键] 斩断输入框的红色数据链'):'[跳跃] 返回搜索栏';break;
  case 'typing':msg='正在恢复输入…';break;
  case 'links':msg=player.on==='link1'?(t?'[双击蓝色链接] 点击链接跳转':'[按 E / F 或双击确认] 点击链接跳转'):
   player.on==='search'?(t?'[下推摇杆] 落到蓝色链接':'[S / ↓] 落到第一条蓝色链接'):player.on==='link2'||player.on==='link3'?'[跳跃] 向上回到蓝色链接':'[跳跃] 跳上联想列表';break;
  case 'feed':msg=feedHint();break
 }
 const y=layout.floor+(H-layout.floor)*.5;
 keyboardNote(msg,layout.touch?W/2+50:W/2,y,W-(layout.touch?118:26),player.on==='link1'?skyBlue:'#566b84');
}
function drawChain(x,y,s){
 at(x,y,s,()=>{
  c.globalAlpha=level.chainFlash?.4:.8+.2*Math.sin(clock/4);
  for(const angle of level.lock===2?[-.68,.68]:[-.68]){
   c.save();c.rotate(angle);
   for(let i=-2;i<=2;i++){
    box(i*9-6,-3.5,12,7,3,null,'#a81529',3);
    box(i*9-6,-3.5,12,7,3,null,'#ff5b61',1.5)
   }c.restore()
  }
 })
}
function search(){
 const {searchTop:y,searchHeight:h,width:w}=layout;
 const L=level,x=(W-w)/2,mid=y+h/2,s=h/48,err=L.stage==='combat';
 const shake=err&&L.age<33?Math.pow(1-L.age/33,1.2):0;
 c.save();c.translate(shake*Math.sin(L.age*2.4)*15,shake*Math.sin(L.age*1.65)*8);
 shade(7,1,()=>box(x,y,w,h,h/2,err?'#fff4f4':WHITE,err||L.stage==='lock'?'#ef5666':null,1.5),'#20212436');
 icon('search',x+26*s,mid,21*s,err?colorRed:MUTED,2.1);
 if(L.stage==='lock')drawChain(x+26*s,mid,s);
 const before=L.stage==='approach',url='toutiao.com';
 const value=before?(clock>76?'怎么多了一次点击？'.slice(0,Math.floor((clock-76)/4)):'搜索 Google 或输入网址'):err?'[ERR_404: 输入框已被劫持]':L.stage==='lock'?'输入已锁定  /  '+L.lock+' 条数据链':url.slice(0,L.stage==='typing'?Math.floor(L.age/2.5):url.length);
 const tx=x+52*s,room=w-139*s;
 const len=label(value,tx,mid,Math.max(12,16*s),err||L.stage==='lock'?colorRed:before?MUTED:INK,'left',err?700:450,err?mono:sans,room);
 if((!before||clock>76)&&!err&&L.stage!=='lock'&&clock%54<35)line(tx+len+3,mid-9*s,tx+len+3,mid+9*s,BLUE,1.6);
 microphone(x+w-65*s,mid,23*s);lens(x+w-26*s,mid,22*s);c.restore()
}
function hand(x,y,s){
 at(x,y,s,()=>{
  path('M-8 6L-14 -2Q-15 -6 -11 -6L-5 -2V-18Q-5 -23 0 -20L1 -8Q5 -11 7 -7Q10 -9 12 -5Q17 -7 17 0L15 9L12 13V17H-5V12Z',WHITE,'#202634',2.2);
  for(let i=0;i<3;i++)line(i*5+1,-6+i,i*5+1,-1,'#202634',1.25)
 })
}
function linkIcon(x,y,col){
 at(x,y,1,()=>{
  c.rotate(-.66);
  box(-11,-4.5,13,9,4.5,null,col,2);box(-2,-4.5,13,9,4.5,null,col,2);
  line(-5,0,5,0,WHITE,4);line(-5,0,5,0,col,2)
 })
}
function drawPanel(){
 const m=geometry(), w=layout.width,x=(W-w)/2,top=m.base,r=m.rowH;
 const active=player.on==='link1',s=m.s;
 const progress=level.stage==='reflow'?1:easeOut(level.age/11);
 c.save();c.translate(0,-(1-progress)*9);c.globalAlpha*=progress;
 shade(14,5,()=>box(x,top,w,r*3,Math.min(18,r*.34),WHITE,'#dfe5ee',1));
 const txt=x+(layout.narrow?39:53)*Math.min(1,r/46),available=w-(txt-x)-18;
 for(let k=0;k<3;k++){
  const y=top+r*(k+.5),on=player.on==='link'+(k+1);
  if(k)line(x+14,y-r*.5,x+w-14,y-r*.5,'#e6e9ee');
  if(on||k===0)box(x+3,y-r*.5+3,w-6,r-6,Math.min(r*.3,14),k===0?(active?'#d4e8ff':'#f1f7ff'):'#f5f7fa');
  const col=k===0?(active?'#053da1':'#1760cb'):k===1?'#515b68':'#89929f';
  const ix=x+(txt-x)*.5;
  if(k===0)linkIcon(ix,y,col);
  if(k===1)icon('search',ix,y,18,col,2.1);
  if(k===2)at(ix,y,.85,()=>{path('M-6 0V-5a6 6 0 0 1 12 0V0',null,col,2);box(-9,-2,18,13,2,col);dot(0,3,1.7,WHITE)});
  const lines=[['今日头条 toutiao.com','异常流量暴走 · 点击进入排查'],['怎么退出卡死的浏览器？'],['douyin.com / feishu.cn / trae.cn ...','剩余 8 个失控标签页待修复']][k];
  const two=available<465&&lines.length===2&&r>37;
  const title=two?lines[0]:lines.join('  —  ');
  const size=Math.min(k===0?17:15,Math.max(11,r*.32),layout.narrow?13:19);
  c.save();
  if(!k&&active){c.shadowColor='#6caaff';c.shadowBlur=6*pixel}
  const ty=y-(two?8:0);
  const len=label(title,txt,ty,size,col,'left',k===0?650:450,sans,available);
  if(k===0)line(txt,ty+size*.67,txt+len,ty+size*.67,col,1);
  if(two)label(lines[1],txt,y+9,11,col,'left',450,sans,available);
  c.restore()
 }
 c.restore()
}
function challengeButton(){
 return {x:W-122,y:layout.shell+(layout.short?33:52),w:107,h:29};
}
// The toolbar cursor sheds a flock of marks. The player can interrupt the
// materialisation with the first movement, jump or attack.
function arrival(){
 const L=level,s=layout.scale,p=player;
 if(L.stage!=='approach'||L.intro>=1)return;
 const t=L.intro,q=easeOut(t);
 const start=toolbar(),sx=start.x+start.aw*.27,sy=start.dy;
 const px=lerp(sx,p.x,q)+Math.sin(t*Math.PI)*68*s;
 const py=lerp(sy,p.y-33*s,smooth(t));
 c.save();
 for(let j=0;j<38;j++){
  const a=sat((t-j%7*.035)*1.32),r=Math.sin(a*Math.PI);
  const x=lerp(sx,p.x,easeOut(a))+s*r*(64+Math.sin(j*9+a*6)*(18+j));
  const y=lerp(sy,p.y-(7+j*1.7)*s,smooth(a))+r*Math.cos(j*17)*33*s;
  c.globalAlpha=r*.84;
  if(j%6===0)pests.flutter(x,y,8*s,j+t*19,'#145c70');
  else label('+.@/;*'[j%6],x,y,8*s,j%2?'#35778a':'#8665b9','center',800,mono)
 }
 c.globalAlpha=1-smooth((t-.66)*3);
 arrow(px,py,22*s,.18*Math.sin(t*6));
 c.restore()
}

function drawBrowser(){
 const L=level,m=geometry();
 const progress=L.stage==='reflow'?sat(L.age/48):0;
 const move=easeOut(progress);
 // The omnibox takes over before the first news card is painted.
 const collapse=easeOut(L.age/10);
 if(L.stage!=='reflow')search();
 else if(collapse<1){
  const bar=toolbar(),cy=layout.searchTop+layout.searchHeight/2;
  c.save();c.globalAlpha=1-collapse;
  c.translate(lerp(W/2,bar.x+bar.aw*.32,collapse),lerp(cy,bar.dy,collapse));
  c.scale(1-.68*collapse,1-.45*collapse);c.translate(-W/2,-cy);
  search();c.restore();
 }
 for(const t of tiles){
  if(!(t.id<12||t.id===15||t.id===16||t.id>=31&&t.id<33))continue;
  const shortcut=t.id<6;
  if(W<446&&t.id>=31)continue;
  if(W<540&&L.stage==='combat'&&L.pack.length&&[15,16].includes(t.id))continue;
  if(!progress&&shortcut&&['links','typing'].includes(L.stage))continue;
  c.save();
  if(t.id>=6&&t.id<12&&!['approach','combat'].includes(L.stage)){
   const q=L.stage==='lock'?smooth(L.age/16):1;
   const y=layout.logoY+40*layout.logoScale;
   c.translate(W/2,y-40*m.s*q);c.scale(1-q*.28,1-q*.28);c.translate(-W/2,-y)
  }
  if(shortcut&&L.stage!=='approach')c.globalAlpha=layout.short?.12:.35;
  if(progress){
   c.globalAlpha=1-progress;
   c.translate(t.x,t.y);
   c.translate((t.x-W/2+(t.id%2?110:-110))*move*2,Math.sin(t.id*8)*move*H);
   c.rotate(move*(t.id%2?1:-1)*.9);c.translate(-t.x,-t.y)
  }
  drawElement(t);c.restore()
 }
 if(L.stage==='links')drawPanel();
 if(L.stage==='reflow'&&L.age<8){
  c.save();c.globalAlpha=1-L.age/8;c.translate(0,-L.age*5);drawPanel();c.restore()
 }
 if(L.stage==='approach'){
  const r=challengeButton();
  box(r.x,r.y,r.w,r.h,7,'#f6f2ff','#d4c8f6');
  label('正义的群殴  ›',r.x+r.w/2,r.y+r.h/2,12,'#633bb4','center',650)
 }
 if(L.stage==='combat'){
  if(L.assist){
   const x=m.padX-62*m.s,y=m.padY;
   shade(7,2,()=>box(x,y,124*m.s,28*m.s,7*m.s,'#e4f7f3','#1b9d87'));
   label('临时悬浮提示框',m.padX,y+14*m.s,12*m.s,'#056c5c','center',600);
  }
  const b=L.bug,a=L.ad;
  const q=sat(L.age/30);
  const source=layout.searchTop+layout.searchHeight*.6;
  if(q<1){
   pests.rise('bug',W*.48,source,b.x,layout.floor,m.s,q);
   pests.rise('ad',W*.52,source,a.x,m.adY,m.s,q)
  }
  if(q>=.85&&(b.hp||b.flash)){
   c.save();c.globalAlpha=smooth((q-.85)/.15);
   pests.bug(b.x,layout.floor,m.s,b.hp||1,gameTime*(b.hp===1?1.5:1),b.dir,b.flash>0,b.hurt/10);
   c.restore()
  }
  const alive=L.pack.filter(v=>v.hp>0);
  if(alive.length||L.nextPair){
   for(const v of alive)pests.bug(v.x,v.y,m.s*patrolScale,v.hp,gameTime+v.side*.3,v.dir,v.flash>0,v.hurt/10);
   const y=layout.shell+(layout.short?17:24);
   const dx=W<540?W-13:W*.5;
   label((W<460?'':'正义的群殴  ')+(L.nextPair?'下一波 '+(L.pair+1):'第 '+L.pair+' 波')+' / '+pairCount,dx,y,layout.short||W<750?11:15,'#7433b5',W<540?'right':'center',700)
  }
  if(a.alive&&q>.82){
   c.save();c.globalAlpha=smooth((q-.82)/.18);
   pests.ad(a.x,a.y,m.s,gameTime,player.dive);c.restore()
  }
 }
}
function drawActor(){
 const p=player,L=level,s=layout.scale;
 c.save();
 if(L.stage==='airdrop'){
  const t=sat(L.age/31),head=p.y-26*s;
  for(let i=0;i<16;i++){
   const u=Math.max(0,t-i/65);
   const y=lerp(layout.shell+6,layout.floor,u*u)-26*s;
   c.globalAlpha=(1-i/16)*.85;
   label('>+:/.'[i%5],p.x+Math.sin(i*5)*7*s,y,14*s,i%2?'#dc202f':'#2681ea','center',800,mono);
  }
  c.globalAlpha=1-smooth((t-.65)/.28);
  arrow(p.x,head,27*s,2.75);
  if(t<.65){c.restore();return}
  c.globalAlpha=smooth((t-.65)/.28);
 }
 if(p.on){c.fillStyle='#23365629';c.beginPath();c.ellipse(p.x,p.y,20*s,2.7*s,0,0,TAU);c.fill()}
 if(p.inv&&clock%6<3)c.globalAlpha=.55;
 tabCursor.render(c,s);
 c.restore();
 if(p.dive){
  at(p.x,p.y-31*s,s,()=>{c.rotate(Math.PI/2);asciiSword(42,gameTime,{attack:true})});
 }else{
  const a=p.swing?1-p.swing/(L.feed?feedSwingFrames:12):0;
  at(p.x,p.y-30*s,s,()=>{
   c.scale(p.swing?p.bladeFace:p.face,1);
   if(p.swing){
    for(let j=0;j<26;j++){
     const ang=-1.26+(j/26)*2.45;
     const r=70+Math.sin(j/26*Math.PI)*9;
     c.globalAlpha=Math.sin(j/26*Math.PI)*(1-a);
     label('.+X/*'[j%5],Math.cos(ang)*r,Math.sin(ang)*r,15,'#008f9b','center',800,mono)
    }
    c.globalAlpha=1
   }
   const angle=!L.feed?lerp(-1.1,.91,easeOut(a)):
    a<.68?lerp(-1.1,.91,smooth(a/.68)):lerp(.91,-.42,smooth((a-.68)/.32));
   c.rotate(p.swing?angle:-.42);
   asciiSword(p.swing?76:50,gameTime,{attack:p.swing>0});
  })
 }
 if(p.on==='link1')hand(p.x+25*s,p.y-82*s+Math.sin(clock/8)*2,.77*s);
}
function draw(){
 c.setTransform(pixel,0,0,pixel,0,0);c.lineCap='round';c.lineJoin='round';
 const L=level;
 box(0,0,W,H,0,WHITE);
 if(L.feed||L.stage==='reflow')drawFeed();
 if(!L.feed)drawBrowser();
 c.save();
 if(L.feed){
  if(L.stage!=='airdrop'){c.beginPath();c.rect(0,feedHead(),W,layout.floor-feedHead());c.clip()}
  c.translate(0,L.feed.scroll)
 }
 if(L.stage!=='reflow'){
  if(L.stage!=='approach'||L.intro>.79)drawActor();
  if(L.feed?.event)drawFeedEvent();
  arrival()
 }
 for(const q of L.fragments)pests.debris(q.x,q.y,layout.scale,q.age/48,q.kind);
 for(const q of L.particles){c.globalAlpha=1-q.age/q.life;label(q.glyph,q.x,q.y,12*layout.scale,q.c,'center',800,mono)}
 c.restore();
 chromeFrame();
 if(L.stage!=='reflow'&&!L.feed)statusBar();
 if(L.popup&&player.on==='link2'){
  const w=Math.min(W-20,326),x=clamp(player.x-w/2,10,W-w-10);
  box(x,player.y-115*layout.scale,w,32,10,dark);
  label('别试了，Alt+F4 已经被 404 吃掉了！',x+w/2,player.y-115*layout.scale+16,13,WHITE,'center',500,sans,w-16)
 }
 if(L.stage!=='reflow'&&L.stage!=='airdrop'){
  line(0,layout.floor+1,W,layout.floor+1,'#dce1eb');
  box(0,layout.floor+2,W,H-layout.floor-2,0,'#fafbfd');
  instruction();if(layout.touch)drawTouch();if(L.finished&&!rivals.finishFrame())endCard()
 }
}
