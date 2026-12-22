'use strict';
// A simulated desktop. No OS integration, permissions or real navigation.
const desktopEscape=(()=>{
 const enabled=()=>!document.body.classList.contains('work-playing')&&(location.hash==='#home'||(['','#desktop'].includes(location.hash)&&['','prologue'].includes(document.body.dataset.story||'')));
 const originalLabel=canvas.getAttribute('aria-label'), originalTitle=document.title;
 let grab,active=false,stage,age,clock,wall,rects,mouse,ghost,choice,typed,zoom,hero,notice,until,stepTime;
 const picker=createLevelPicker(route=>{
   if(!active||stage!=='desk')return;
   enableAudio();leave();location.hash=route;
 });
 const keys=new Set(),touches=new Map(),phrase='怎么回到电脑桌面';
 const dark='#172844',blue='#2166cf',glass='#f6fafff5';
 // Feishu official artwork: https://lf-package-cn.feishucdn.com/obj/feishu-static/lark/open/website/favicon-logo.svg
 const feishu=new Image(),cover=new Image(),story=lessonRun.sharedStory();
 const messageText='你昨天是不是也在这站？';
 let chat,shell,chatReturn='desk',desktopDirty=false;
 // Only an opened conversation counts as read. A draft is not a reply.
 const pending=()=>!!chat&&!chat.replied;
 const compact=()=>W<580;
 function phase(name){
   if(stage==='chat')chat?.hide();
   picker.show(name==='desk');
   stage=name;age=0;desktopDirty=true;editor.blur();shell.stage(name);
   if(stage==='chat'){
     chat??=createDesktopChat(story,messageText,act);
     chat.open();shell.attachChat(chat.element);
     if(chatReturn==='free')chat.arrive();
   }
   canvas.style.cursor=contested()?'none':'default';
   keys.clear();touches.clear();notice='';until=0;
   const descriptions={closed:'桌面，另一个光标正在抢走控制',restore:'Chrome 恢复页面',desk:'电脑桌面，打开飞书未读消息',chat:'飞书，打开同事分享的新闻链接',article:'末班车新闻，点击站台照片查看大图',ask:'模拟浏览器权限弹窗，选择阻止或允许',play:'输入文字，缩小网页，左右移动并跳到关闭按钮'};
   if(descriptions[name])canvas.setAttribute('aria-label',descriptions[name]);
 }
 function enter(){
   if(!enabled())return;
   // Retain the detached conversation (including its draft) for this trip through the tabs.
   if(location.hash!=='#home')chat=null;
   chatReturn='desk';
   feishu.src=siteUI.asset('feishu.svg');cover.src=story.cover;
   document.body.classList.add('intro-running');
   shell=createDesktopShell({
     story,opening:messageText,openBrowser:go,openNews:()=>phase('article'),
     openChat:()=>{
       if(stage==='delivery')rescue();
       chatReturn=returning()?stage:'desk';
       ding();phase('chat');
     },
     closeChat:()=>phase(chatReturn)
   });
   active=true;clock=stepTime=0;typed='';zoom=1;hero=null;choice='';
   mouse={x:W*.64,y:H*.68};ghost={...mouse};rects=[];phase('desk');
   if(location.hash==='#home'){
     phase('delivery');hero={x:W-64,y:H-107,vx:0,vy:0,face:-1,on:'message'};
     tabCursor.init(hero);ding()
   }
   document.title='桌面 · 200 OK';canvas.style.cursor='default';paint();
 }
 function leave(){
   picker.show(false);
   chat?.hide();shell?.destroy();shell=null;
   document.body.classList.remove('intro-running');
   editor.blur();active=false;keys.clear();touches.clear();canvas.style.cursor='';
   canvas.setAttribute('aria-label',originalLabel);document.title=originalTitle;
   releaseAll();tabCursor.init();last=carry=0;
 }
 window.addEventListener('hashchange',()=>{
   if(active)leave();
   if(enabled())enter();
 },true);
 function hint(s,duration=2.3){notice=s;until=age+duration}
 function hit(id,x,y,w,h){rects.push({id,x,y,w,h})}
 function under(x,y){return rects.findLast(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)?.id}
 function text(s,x,y,size=14,color=dark,bold=400,max=W){label(s,x,y,size,color,'left',bold,sans,max)}
 function ding(){tone(740,790,.16);tone(990,990,.32,.09)}
 function panel(x,y,w,h,r=14){
   shade(28,9,()=>box(x,y,w,h,r,glass,'#ffffffa8'),'#10183944')
 }
 // Cache the painted mountain layers at desktop resolution.
 function wallpaper(width=W,height=H,ratio=pixel){
   const W=width,H=height,pixel=ratio;
   const key=canvas.width+'x'+canvas.height;
   if(wall?.key===key){c.drawImage(wall,0,0,W,H);return}
   wall=document.createElement('canvas');wall.width=canvas.width;wall.height=canvas.height;wall.key=key;
   const g=wall.getContext('2d');g.scale(pixel,pixel);
   const sky=g.createLinearGradient(0,0,0,H);
   ['#416caf','#95bce0','#ffdbc1','#eea998','#687ea5','#284878'].forEach((v,i)=>sky.addColorStop(i/5,v));
   g.fillStyle=sky;g.fillRect(0,0,W,H);
   let seed=390;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
   const sun=W*.62,sy=H*.397,r=Math.min(W,H)*.057;
   g.fillStyle='#fff6d9';g.shadowColor='#ffe6af';g.shadowBlur=r;g.beginPath();g.arc(sun,sy,r,0,7);g.fill();g.shadowBlur=0;
   for(let i=0;i<78;i++){
     const x=rnd()*W,y=H*(.12+rnd()*.32);
     g.fillStyle='#ffefe12b';g.fillRect(x,y,rnd()*W*.105,rnd()*3+.5)
   }
   const hills=['#a598ad','#787fa2','#51678c','#324e77','#193653','#102540'];
   hills.forEach((color,j)=>{
     g.fillStyle=color;
     for(let x=0;x<W+2;x+=2){
       const u=x/W;
       const y=H*(.45+j*.085+.06*Math.sin(6*u+j*2)+.035*Math.cos(u*13-j)+.012*Math.sin(39*u+j)+.003*Math.sin(140*u)+rnd()*.004);
       g.fillRect(x,y,2.1,H-y);
       if(j>2&&rnd()<.35){
         const h=H*(.007+Math.pow(rnd(),4)*.009*(j-2)**2);
         for(let k=0;k<4;k++){
           g.beginPath();g.moveTo(x,y-h+k*h*.18);g.lineTo(x-h*(.07+k*.026),y-h*.52+k*h*.19);g.lineTo(x+h*(.07+k*.026),y-h*.52+k*h*.19);g.fill()
         }
       }
     }
   });
   g.strokeStyle='#233857';g.lineWidth=1.6;
   for(const [x,y,s] of [[.51,.31,8],[.55,.285,5],[.49,.33,4],[.71,.36,6]]){
     g.beginPath();g.moveTo(W*x-s,H*y-3);g.quadraticCurveTo(W*x,H*y-3,W*x,H*y+2);g.quadraticCurveTo(W*x+2,H*y-3,W*x+s,H*y-4);g.stroke()
   }
   c.drawImage(wall,0,0,W,H)
 }
 function app(name,x,y,size){
   at(x,y,size/40,()=>{
     if(name==='飞书'){
       if(!feishu.src)feishu.src=siteUI.asset('feishu.svg');
       if(feishu.naturalWidth)c.drawImage(feishu,-20,-20,40,40)
     }else if(name==='Chrome'){
       ['#ee493d','#ffbf16','#29a65a'].forEach((col,i)=>{
         c.beginPath();c.moveTo(0,0);c.arc(0,0,19,-2.63+i*2.095,-.53+i*2.095);c.fillStyle=col;c.fill()
       });dot(0,0,9,WHITE);dot(0,0,7.6,'#2380ea')
     }else if(name==='开始'){
       for(const i of [-18,1])for(const j of [-18,1])box(i,j,17,17,0,'#0885ea')
     }else if(name==='回收站'){
       path('M-14 -12H14L11 17H-11Z','#e5f5ffcc',WHITE);box(-16,-16,32,5,2,WHITE);
       label('♻',0,3,21,'#337bc6')
     }else if(name==='新建文件夹'){
       box(-19,-14,19,10,3,'#ffbd32');box(-19,-10,38,24,3,'#ffaa17');box(-16,-7,32,16,1,WHITE);box(-19,-4,38,20,3,'#ffda64')
     }else{
       box(-13,-18,27,36,1,WHITE);box(-19,-8,22,22,2,'#245abe');label('W',-8,3,15,WHITE,'center',700);
       for(let y=-13;y<15;y+=6)line(5,y,11,y,blue)
     }
   })
 }
 function message(x,y,w,h,s){
   panel(x,y,w,h);app('飞书',x+26,y+25,25);text('飞书',x+47,y+25,13,MUTED);
   text('林晓',x+19,y+54,15,dark,650);text(s,x+19,y+80,14,dark,400,w-34)
 }
 function returning(){return stage==='delivery'||stage==='free'}
 function desktop(){
   wallpaper();
   // The non-interactive closing animation is the only desktop painted into the canvas.
   if(stage==='closed'){
     const gap=Math.min(96,(H-56)/4);
     ['回收站','新建文件夹','最终版_真的最终版.docx','Chrome'].forEach((name,i)=>{
       const y=gap*(i+.47);
       if(Math.abs(mouse.x-55)<49&&Math.abs(mouse.y-y)<gap*.45)box(6,y-26,98,gap-2,4,'#ffffff28','#ffffff44');
       app(name,55,y,Math.min(40,gap*.46));
       shade(3,1,()=>label(name,55,y+gap*.36,12,WHITE,'center',500,sans,96),'#000');
     });
     box(0,H-48,W,48,0,'#dceaf9ef');
     const center=compact()?W*.37:W/2;
     ['开始','新建文件夹','Chrome','飞书'].forEach((s,i)=>{
       const x=center+(i-1.5)*46;
       app(s,x,H-24,26);
     });
     if(!compact())text('☀   19°C   晴',18,H-24,13);
     label('中    ◔    08:59',W-18,H-24,13,dark,'right');
   }
   if(returning()){
     rects=[];
     if(stage==='delivery'){
       const w=Math.min(354,W-24),x=W-w-12,y=H-184;
       message(x,y,w,116,'看见你了！我拉你出来。');
       hit('reply',x,y,w-110,116);
       hit('rescue',hero.x-38,hero.y-72,76,86);
       if(age>4&&!touches.size)voice('把我拖出去试试。')
     }else if(age<4)voice(chat?.resolved?'终于回上了。':'出来了！赶紧回林晓。');
     tabCursor.render(c,heroScale(),true);
     if(stage==='free'&&!chat?.resolved){
       const x=W-186,y=H-(phoneGlass.active()?112:82);
       box(x-70,y-17,140,34,17,'#e7f1ff','#91b5eb');
       app('飞书',x-49,y,18);label('回复林晓  ↗',x+10,y,13,'#154faa','center',600);
       hit('reply',x-70,y-17,140,34);
     }
     if(stage==='free'&&age>2){
       box(W-109,14,95,32,16,'#10223f88');label('再来一次',W-62,30,13,WHITE);hit('again',W-109,14,95,32)
     }
     return
   }
 }
 let nextLetter=0,flash=0,flashStart=0,walked=0,fromSuggestion=false;
 const editor=document.createElement('input');
 editor.setAttribute('aria-label','Google 搜索');
 editor.style.cssText='position:fixed;opacity:0;left:0;top:0;width:1px;pointer-events:none;font-size:16px';
 editor.tabIndex=-1;editor.maxLength=128;editor.autocomplete='off';
 document.body.append(editor);
 editor.addEventListener('compositionstart',()=>{nextLetter=0});
 editor.addEventListener('input',e=>{
   if(active&&stage==='play'&&!e.isComposing)adjust('input')
 });
 editor.addEventListener('compositionend',()=>{if(active&&stage==='play')adjust('input')});
 function geometry(){
   const top=layout.shell,space=layout.searchTop-top;
   const bar=top+space*zoom,mid=top+space*zoom*.5;
   const width=layout.width*zoom,left=(W-width)/2,unit=layout.searchHeight/48;
   const begin=left+51*unit*zoom,capacity=layout.width-139*unit;
   const font=Math.max(12,16*unit);
   c.save();c.font='400 '+font+'px '+sans;
   const ink=c.measureText(typed).width;c.restore();
   const pen=begin+Math.min(capacity,ink)*zoom;
   const ledge=W/2+146*layout.logoScale*zoom;
   return {top,bar,mid,width,left,begin,pen,space,ledge,font,capacity,ink}
 }
 function chrome(){
   if(phoneGlass.active()&&!reading())phoneGlass.sky(c,W,H,pixel);
   else box(0,0,W,H,0,WHITE);
   if(phoneGlass.active()){
     if(stage==='play'){
       box(W-42,4,36,34,17,'#ffffffbd');icon('close',W-24,21,16,INK);
       hit('exit',W-48,0,48,44);
     }
     return;
   }
   drawChrome();
   for(const t of tiles)if(t.id>=15&&t.phase==='attached')drawElement(t);
   const a=layout.anchors.find(t=>t.id===26),right=a.x+a.halfW;
   const cy=a.y;
   if(reading()||stage==='play'){
     box(a.x-a.halfW+32,cy-a.halfH+2,a.halfW*2-63,a.halfH*2-4,0,phoneGlass.active()?'#f8fbff':'#edf2fa');
     if(reading())text('touteng.example / news / metro',a.x-a.halfW+36,cy,13,MUTED,400,a.halfW*2-70);
     else{
       if(a.halfW>140)text('kake://newtab',a.x-a.halfW+36,cy,14,MUTED);
       const x=right-119;
       label('−',x,cy,22,blue);label(Math.round(zoom*100)+'%',x+37,cy,13,blue);
       label('+',x+74,cy,20,blue);hit('minus',x-18,cy-18,36,36);hit('plus',x+56,cy-18,36,36)
     }
   }
   hit('exit',W-42,0,42,layout.short?27:36)
 }
 function reading(){return ['article','photo','ask','steal','pull'].includes(stage)}
 function article(){
   const {top}=geometry(),short=H<500;
   const w=Math.min(W-40,660),x=(W-w)/2,base=top+(short?22:34);
   if(stage==='article'&&age<.36){
     box(0,top,W*age/.36,2,0,blue);return
   }
   text('今日头疼',x,base,short?17:22,'#e33733',800);
   line(x,base+18,x+w,base+18,'#e4e6e9');
   const titleY=base+(short?41:51),two=W<574;
   (two?story.title.split('，'):[story.title]).forEach((t,i)=>{
     text(t,x,titleY+i*29,short?19:24,'#16191e',700,w)
   });
   const meta=titleY+(two?63:short?26:36);
   text(story.source,x,meta,14,MUTED);
   const y=meta+(short?19:26),h=Math.min(w*.59,H-y-42-(stage==='article'?phoneGlass.bottom():0));
   if(h>0&&cover.naturalWidth){
     const scale=Math.max(w/cover.naturalWidth,h/cover.naturalHeight);
     const sw=w/scale,sh=h/scale;
     c.drawImage(cover,(cover.naturalWidth-sw)/2,(cover.naturalHeight-sh)/2,sw,sh,x,y,w,h);
     box(x+w-107,y+h-37,98,28,5,'#10151bcc');
     label('查看大图',x+w-58,y+h-23,13,WHITE);
     text('航天城站资料照  ·  Liuxingy / Wikimedia Commons',x,y+h+20,12,MUTED,400,w);
     hit('photo',x,y,w,h)
   }
   if(stage==='photo'||stage==='ask'||stage==='steal'||stage==='pull'){
     const t=stage==='photo'?Math.min(1,age*4):1;
     const z=Math.min((W-30)/cover.naturalWidth,(H-top-24)/cover.naturalHeight);
     const dw=z*cover.naturalWidth,dh=z*cover.naturalHeight;
     c.save();c.globalAlpha=t;
     box(0,top,W,H-top,0,'#11141bef');
     c.drawImage(cover,(W-dw)/2,top+(H-top-dh)/2,dw,dh);
     c.restore()
   }
   if(stage==='article'){
     hit('back',0,top*.45,44,top*.55);hit('back',W-48,0,48,top*.45);
   }
 }
 function google(){
   const g=geometry(),{left,width,bar,begin,pen,top,mid}=g;
   c.save();c.translate(W/2,top);c.scale(zoom,zoom);c.translate(-W/2,-top);
   drawNewTab();
   for(const t of tiles)if(t.id<15&&t.phase==='attached')drawElement(t);
   if(hero&&typed){
     const x=(W-layout.width)/2+51*layout.searchHeight/48;
     box(x-2,layout.searchTop+4,g.capacity+5,layout.searchHeight-8,0,WHITE);
     text(typed,x,layout.searchTop+layout.searchHeight/2,g.font,dark,400,g.capacity);
   }
   c.restore();
   if(!hero)return;
   const h=layout.searchHeight*zoom;
   hit('edit',left,bar,width,h);
   if(typed){
     line(begin,bar,pen,bar,'#5e9aff',2);
     if(flash>0){
       c.save();c.globalAlpha=flash/.23;c.shadowColor='#348aff';c.shadowBlur=7;
       line(begin+flashStart*zoom,bar,pen,bar,'#126af1',4);
       c.restore()
     }
   }
   line(pen,bar,pen,bar+h-5,Math.sin(clock*6)>0?blue:'#8db6ff',2);
   box(pen-2,bar-2,4,4,2,blue);
   if(!nextLetter&&typed.length<phrase.length&&(age>=6.5||typed.length)){
     const sy=bar+h+6;
     box(left,sy,width,38,10,'#eef5ff');
     text('↗  '+phrase,left+11,sy+19,13,blue,500,width-18);
     hit('fill',left,sy,width,38)
   }
   const y=mid+2;
   box(g.ledge,y,W-g.ledge-10,30,15,'#eaf1fc');
   icon('star',g.ledge+16,y+15,15,blue);
   if(W-g.ledge>101)text('显示桌面',g.ledge+31,y+15,13,blue,500,W-g.ledge-44);
   line(g.ledge,mid,W-22,mid,'#90b7ee',2);
   hit('bookmark',g.ledge,mid,W-g.ledge,36);
   if(hero.on==='top')line(hero.x,top,W-20,top,'#6b9be7',2);
 }
 function prompt(){
   const w=Math.min(382,W-22),x=(W-w)/2,y=Math.max(9,Math.min(80,H-248)),btn=y+185;
   panel(x,y,w,238);rects=[];
   text('touteng.example 想要',x+22,y+29,17,dark,650);
   ['读取剪贴板','获取你的位置信息','访问你'].forEach((v,i)=>{
     const row=y+71+i*34;
     box(x+22,row-8,16,16,3,blue);label('✓',x+30,row,13,WHITE);
     text(v,x+53,row,15,i===2?'#c5393b':dark,i===2?700:400)
   });
   text('游戏内模拟',x+18,btn+18,11,MUTED);
   for(const [id,s,offset] of [['block','阻止',192],['allow','允许',100]]){
     const bx=x+w-offset;
     box(bx,btn,80,36,19,id==='block'?'#e3edfc':blue);
     label(s,bx+40,btn+18,14,id==='block'?blue:WHITE);hit(id,bx,btn,80,36)
   }
   if(stage==='steal'){
     const t=clamp(age/.55,0,1),k=t*t*(3-2*t);
     const dx=ghost.x+(x+w-57-ghost.x)*k,dy=ghost.y+(btn+19-ghost.y)*k;
     browserPointer.draw(c,'arrow',dx,dy,31);
     if(t===1){
       dot(dx,dy,Math.max(0,(age-.55)*58),'#d8f0ff80');
       if(age>.55+5/60){
         dot(dx+14,dy+21,5,'#f64653');
         label('+83 ms',dx,btn-11,12,'#b42a39','center',600,mono)
       }
     }
   }else{
     c.globalAlpha=.62;browserPointer.draw(c,'arrow',ghost.x,ghost.y,26);c.globalAlpha=1
   }
 }
 function contested(){return stage==='photo'||stage==='closed'||stage==='restore'||stage==='steal'}
 function chromeIcon(){return {x:55,y:Math.min(96,(H-56)/4)*3.47}}
 function restoreButton(){return {x:W-81,y:Math.min(93,H-206)+103}}
 function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
 function restoreBox(){
   const w=Math.min(360,W-22),x=W-w-11,y=Math.min(93,H-206);
   const btn=restoreButton();
   panel(x,y,w,138);rects=[];
   text('恢复页面？',x+20,y+27,17,dark,600);
   text('Chrome 未正确关闭。',x+20,y+58,14);
   box(btn.x-49,btn.y-18,98,36,18,age>=2.25?'#12429f':blue);
   label('恢复',btn.x,btn.y,14,WHITE)
 }
 // Only the cursor drawn inside the game is pulled. The real pointer stays free.
 function contest(){
   const reopening=stage==='closed';
   const goal=reopening?chromeIcon():restoreButton();
   const start=reopening?grab:chromeIcon();
   const clicked=reopening?3.55:2.25;
   const t=ease((age-(reopening?1.05:.48))/(reopening?2.32:1.59));
   const resistance=Math.sin(Math.PI*t);
   const pull=(reopening?.17:.08)*resistance;
   const sx=start.x+(goal.x-start.x)*t+(mouse.x-W/2)*pull;
   const sy=start.y+(goal.y-start.y)*t+(mouse.y-H/2)*pull;
   const x=clamp(sx+Math.sin(age*13)*resistance*16,6,W-9);
   const y=clamp(sy+Math.sin(age*8)*resistance*34,6,H-9);
   const target=age-clicked;
   if(reopening&&t>.91)box(goal.x-47,goal.y-28,94,67,5,target>=0?'#92d5ff66':'#ffffff24','#ffffff70');
   const distance=Math.hypot(x-mouse.x,y-mouse.y);
   if(distance>15){
     c.save();c.setLineDash([4,6]);line(mouse.x,mouse.y,x,y,reopening?'#f9fcffb0':'#96a6c7',1.3);c.restore()
   }
   browserPointer.draw(c,'arrow',mouse.x,mouse.y,26);
   const color='#f64653';
   if(target>=0&&target<.54){
     c.save();c.globalAlpha=1-target/.54;
     c.beginPath();c.arc(x,y,6+target*56,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=2;c.stroke();c.restore()
   }
   dot(x,y,6,color);browserPointer.draw(c,'arrow',x,y,target>=0&&target<.13?24:32);
   dot(x+16,y+22,4.5,color)
 }
 function voice(s){
   if(!s)return;
   const narrow=H<510;
   const y=stage==='play'?(narrow?H-(phoneGlass.active()?86:26):H-(mobile()?94:62)-phoneGlass.bottom()):
     stage==='delivery'?H-212:stage==='free'?H-158:stage==='closed'?H-81:H-38;
   const w=Math.min(W-(narrow&&mobile()&&stage==='play'?Math.min(240,W*.4):22),s.length*15+80);
   const x=(W-w)/2+(narrow&&mobile()&&stage==='play'?36:0);
   const start=clock*10;
   c.save();box(x,y-19,w,38,11,'rgba(50,53,59,.87)','#ffffff40');
   for(let i=0;i<9;i++){
     const amp=1+Math.sin((i+1)*Math.PI/10)*(3+6*Math.abs(Math.sin(start+i*1.35)));
     const bx=x+14+i*3;
     line(bx,y-amp,bx,y+amp,'#f2f4f7',1.7)
   }
   text(s,x+50,y,14,WHITE,450,w-61);c.restore()
 }
 function controls(){
   if(!hero)return;
   if(age<until)voice(notice);
   if(!mobile()&&H>510&&age>8&&age<19)label('A / D  移动      空格  跳跃',W/2,H-27,13,MUTED);
   const lift=phoneGlass.bottom();
   if(mobile())for(const [id,t,x] of [['left','◀',43],['right','▶',110],['jump','↑',W-47]]){
     if(phoneGlass.active())phoneGlass.pane(c,x-28,H-73-lift,56,56,28,id==='jump'?'blue':'white');
     else dot(x,H-45,28,'#d7e7fa');
     label(t,x,H-45-lift,21,phoneGlass.active()&&id==='jump'?WHITE:blue);hit(id,x-32,H-77-lift,64,64)
   }
   if(age>.45&&age<7.8&&age>=until&&(!typed||pending())){
     if(age<2.4)voice(choice==='block'?'我明明点的阻止啊？':'等等，访问……我？');
     else if(age<5)voice(pending()?'糟了，林晓那边都显示「已读」了。':'我怎么跑到网页里来了？');
     else voice(pending()?'得赶紧回桌面，回她一句！':'得回桌面，让林晓拉我出去！');
   }
 }
 function mobile(){return compact()||navigator.maxTouchPoints>0}
 function heroScale(){return clamp(H/780,.55,1.12)}
 function paint(){
   c.save();c.setTransform(pixel,0,0,pixel,0,0);c.lineCap=c.lineJoin='round';rects=[];
   if(returning()||['desk','chat','closed'].includes(stage)){
     desktop();
     if(stage==='closed'){
       if(age>.38){
         contest();
         voice(age<1.45?(pending()?'飞书！快，趁现在回她。':'桌面！'):age<2.85?'等等，我没动鼠标啊。':'别点！别再打开了！')
       }
       const k=Math.max(0,1-age*2.5)**2;
       if(k>0){c.save();c.translate(W*.5*(1-k),H*(1-k));c.scale(k,k);chrome();google();c.restore()}
     }
   }else{
     c.save();
     if(stage==='pull'){
       const t=Math.min(1,age/.78),k=1-t*t,g=geometry();
       box(0,0,W,H,0,'#dfeeff');
       c.translate(mouse.x*(1-t)+g.pen*t,mouse.y*(1-t)+g.bar*t);
       c.scale(k,k);c.translate(-mouse.x,-mouse.y)
     }
     chrome();if(reading())article();else google();c.restore();
     if(stage==='photo'){
       browserPointer.draw(c,'arrow',mouse.x,mouse.y,26);
       if(age>.25){
         const t=ease((age-.25)/.65),x=ghost.x+(W*.48-ghost.x)*t,y=ghost.y+(H*.43-ghost.y)*t;
         browserPointer.draw(c,'arrow',x,y,28);
         dot(x+14,y+21,4.5,'#f64653')
       }
     }
     if(stage==='ask'||stage==='steal')prompt();
     if(stage==='pull'){
       const t=Math.min(1,age/.78),g=geometry(),x=mouse.x*(1-t)+g.pen*t,y=mouse.y*(1-t)+g.bar*t;
       c.fillStyle='#ffffff';c.globalAlpha=t;c.fillRect(0,0,W,H);c.globalAlpha=1;
       for(let i=0;i<11;i++){
         const a=i*.571+t*1.9,r=(1-t)*Math.min(W,H)*.45;
         browserPointer.draw(c,'arrow',x+Math.cos(a)*r,y+Math.sin(a)*r,32*(1-t)+1,a-2.3)
       }
     }
     if(stage==='play'){
       if(age<.45){
         const t=1-age/.45;
         box(0,0,W,H,0,'rgba(255,255,255,'+t+')')
       }
       tabCursor.render(c,heroScale());controls()
     }
     if(stage==='restore'){
       if(age<2.55)restoreBox();
       if(age<2.95)contest();
       if(age>=2.3)voice('它又替我点了。')
     }
     if(stage==='ask'&&age>1&&H>370)voice('访问……我？');
     if(stage==='steal'){
       browserPointer.draw(c,'arrow',mouse.x,mouse.y,26);
       if(choice==='block'&&age>.45&&H>370)voice('等一下，我点的是左边！')
     }
   }
   if(age<until&&stage!=='play')voice(notice);
   if(stage==='play'||(stage==='desk'&&age>7)){
     const w=88,x=stage==='desk'?W-100:12,y=stage==='play'?geometry().top+10:phoneGlass.active()&&W<=500&&W<H?H-127:10;
     box(x,y,w,28,14,stage==='play'?'#edf2f8':'#18283c66');
     label('跳过序章 ›',x+44,y+14,12,stage==='play'?MUTED:WHITE);hit('skip',x,y,w,28)
   }
   c.restore()
 }
 function spawn(){
   phase('play');nextLetter=flash=flashStart=walked=0;const g=geometry();
   hero={x:g.pen,y:g.bar-100,vx:0,vy:0,face:1,on:null};tabCursor.init(hero);
   tone(880,220,.28)
 }
 function adjust(action){
   const old=geometry();
   if(action==='minus'||action==='plus'){
     zoom=clamp(Math.round(zoom*100)+(action==='minus'?-20:20),60,100)/100;
   }else{
     if(action!=='reveal')nextLetter=0;
     typed=action==='input'?editor.value:action==='reveal'?phrase.slice(0,typed.length+1):action==='erase'?Array.from(typed).slice(0,-1).join(''):typed+action;
     while(typed&&geometry().ink>old.capacity)typed=Array.from(typed).slice(0,-1).join('');
     if(editor.value!==typed)editor.value=typed;
     if(geometry().ink>old.ink){flashStart=old.ink;flash=.23}else flash=0
   }
   const g=geometry();
   if(hero.on==='bar'){
     hero.x=clamp(g.begin+(hero.x-old.begin)*g.width/old.width,g.begin,g.pen);hero.y=g.bar
   }else if(hero.on==='bookmark'){
     hero.x=clamp(hero.x+g.ledge-old.ledge,g.ledge,W-13);hero.y=g.mid
   }
   tone(470+typed.length*50,680,.05)
 }
 function jump(){
   if(hero.on===null)return;
   hero.takeoff=hero.on;hero.vy=-geometry().space*1.76;hero.on=null;tone(340,620,.11)
 }
 function closePage(){
   if(hero.on!=='top'||hero.x<W-69){hint('它又把我的鼠标推开了。');return}
   grab={x:W-23,y:geometry().top*.22};
   phase('closed');hero=null;zoom=1;tone(520,130,.32)
 }
 function go(){
   leave();reset();location.hash='google'
 }
 function act(id){
   if(id==='skip'){go();return}
   if(stage==='desk'){
     if(id==='飞书')shell.launch('chat');
   }else if(stage==='chat'){
     if(id==='link'){phase('article');tone(650,590,.06)}
     if(id==='back')phase(chatReturn)
   }else if(stage==='article'){
     if(id==='photo'&&cover.naturalWidth){phase('photo');ghost={...mouse};tone(650,590,.06);tone(600,530,.06,.42)}
     if(id==='back')phase('chat')
   }else if(stage==='ask'&&(id==='allow'||id==='block')){
     choice=id;phase('steal');tone(580,470,.06)
   }else if(stage==='play'){
     if(id==='fill'){
       if(!phrase.startsWith(typed)){editor.value='';adjust('input')}
       nextLetter=.04
     }
     if(id==='edit'||id==='fill'){
       fromSuggestion=id==='fill';
       editor.value=typed;editor.focus({preventScroll:true});editor.setSelectionRange(typed.length,typed.length)
     }else editor.blur();
     if(id==='jump')jump();
     if(id==='minus'||id==='plus')adjust(id);
     if(id==='exit')closePage();
     if(id==='bookmark')hint('链接失效了……但好像能站上去。')
   }
 }
 function motion(dt){
   flash=Math.max(0,flash-dt);
   if(nextLetter){
     nextLetter-=dt;
     if(nextLetter<=0){
       const before=typed;
       adjust('reveal');
       nextLetter=typed===phrase||typed===before?0:.125
     }
   }
   const p=hero,g=geometry(),dir=Number(keys.has('right'))-Number(keys.has('left'));
   const surfaces=[['bar',g.begin-13,g.pen+13,g.bar],['bookmark',g.ledge,W-8,g.mid],['top',0,W,g.top]];
   p.vx=dir*clamp(W*.44,220,560);if(dir)p.face=dir;
   // The run-up is only as long as the ink. Keep the jump range in page units.
   if(!p.on&&p.takeoff==='bar'){
     const range=(g.ledge-g.begin)-Math.min(g.capacity*.89,18*g.font)*zoom;
     p.vx=dir*Math.max(15,range)/.61
   }
   p.x=clamp(p.x+p.vx*dt,9,W-10);
   if(p.on==='bar'){
     p.x=clamp(p.x,g.begin,g.pen);
     walked=(p.x-g.begin)/zoom
   }
   if(p.on==='bookmark'&&p.x<g.ledge-6)p.on=null;
   if(!p.on){
     const prev=p.y;p.vy+=g.space*4.15*dt;p.y+=p.vy*dt;
     if(p.vy>0)for(const [id,l,r,y] of surfaces){
       if(prev<=y&&p.y>=y&&p.x>=l-6&&p.x<=r+6){
         p.on=id;p.y=y;p.vy=0;tone(225,170,.07);break
       }
     }
     if(p.y>H+32){
       Object.assign(p,{x:Math.min(g.pen,g.begin+walked*zoom),y:g.bar,on:'bar',vx:0,vy:0});tabCursor.init(p);
       hint('还好有光标接住我。',1.1)
     }
   }
   tabCursor.step(p);
   if(p.on==='top'&&dir>0&&p.x>W-44)closePage()
 }
 function update(dt){
   const previousAge=age;
   clock+=dt;age+=dt;shell.tick(clock);
   // Windows and controls update in the DOM. The wallpaper only changes on resize or scene changes.
   if(stage==='desk'||stage==='chat'){
     if(desktopDirty||dt===0||(stage==='desk'&&previousAge<=7&&age>7))paint();
     desktopDirty=false;
     return;
   }
   if(returning()){
     if(stage==='free'){
       hero.vx=(Number(keys.has('right'))-Number(keys.has('left')))*240;
       hero.x=clamp(hero.x+hero.vx*dt,15,W-15);
       if(hero.vx)hero.face=Math.sign(hero.vx);
       hero.vy+=1100*dt;hero.y+=hero.vy*dt;
       if(hero.y>=H-48){hero.y=H-48;hero.on='desktop';hero.vy=0}
     }
     tabCursor.step(hero);paint();return
   }
   if(stage==='photo'&&age>1.15){ghost={x:W*.48,y:H*.43};phase('ask')}
   if(stage==='ask'){
     ghost.x+=(mouse.x-ghost.x)*Math.min(1,dt*3);
     ghost.y+=(mouse.y-ghost.y)*Math.min(1,dt*3)
   }
   if(stage==='steal'&&age>1.16){phase('pull');tone(650,480,.05);tone(230,1140,.5,.07)}
   if(stage==='pull'&&age>.9)spawn();
   if(stage==='closed'){
     if(age>=3.55&&age-dt<3.55){tone(610,350,.07);tone(610,350,.07,.15)}
     if(age>4.05)phase('restore')
   }else if(stage==='restore'){
     if(age>=2.25&&age-dt<2.25)tone(620,400,.08);
     if(age>=4.45){go();return}
   }
   if(stage==='play'){
     stepTime+=dt;
     while(stepTime>=1/60&&stage==='play'){motion(1/60);stepTime-=1/60}
   }
   paint()
 }
 const arrows={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
 function key(e){
   if(!active||picker.contains(e.target)||phoneBrowser.contains(e.target))return;
   if(shell.key(e)&&!chat?.contains(e.target))return;
   if(stage==='chat'){
     if((e.metaKey||e.ctrlKey)&&e.code==='KeyF'){
       e.preventDefault();e.stopImmediatePropagation();
       if(e.type==='keydown'&&!e.repeat)chat.search();
       return;
     }
     if(chat.contains(e.target))return;
     if(e.key==='Escape'&&e.type==='keydown'){e.preventDefault();act('back');return}
   }
   if(e.metaKey||e.altKey||e.ctrlKey||e.key==='Tab')return;
   if(e.target===editor){
     e.stopImmediatePropagation();
     if(e.isComposing||e.keyCode===229)return;
     if(!(fromSuggestion&&['KeyA','KeyD','KeyW'].includes(e.code))&&!['Enter','Escape','ArrowRight','ArrowLeft','ArrowUp','Space','Minus','Equal'].includes(e.code))return;
     editor.blur();
     if(['Enter','Escape'].includes(e.code))return;
   }
   e.stopImmediatePropagation();e.preventDefault();
   const dir=arrows[e.code];
   if(e.type==='keyup'){if(dir)keys.delete(dir);return}
   enableAudio();
   if(returning()){
     if(e.key==='Enter'&&!e.repeat){
       if(stage==='delivery')rescue();
       else if(!chat?.resolved)shell.launch('chat');
     }
     if(stage==='free'&&dir)keys.add(dir);
     if(stage==='free'&&e.code==='Space'&&hero.on){hero.on=null;hero.vy=-430}
     return
   }
   if(e.key==='Enter'&&!e.repeat){
     if(stage==='play'&&typed)return;
     act(({desk:'飞书',chat:'link',article:'photo',ask:'block',play:'fill'})[stage]);return
   }
   if(stage!=='play')return;
   if(dir)keys.add(dir);
   else if(['Space','ArrowUp','KeyW'].includes(e.code)){if(!e.repeat)jump()}
   else if(e.key==='Backspace')adjust('erase');
   else if(['-','+','='].includes(e.key))adjust(e.key==='-'?'minus':'plus');
   else if(e.key.length===1)adjust(e.key)
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,key,true);
 function rescue(){
   phase('free');hero.on=null;hero.vy=-220;tone(510,970,.24)
 }
 function pointerEvent(e){
   if(!active)return;
   if(e.type==='pointerdown'&&shell.visible)shell.dismiss();
   e.stopImmediatePropagation();e.preventDefault();
   mouse={x:e.offsetX,y:e.offsetY};
   if(contested()){canvas.style.cursor='none';return}
   const id=under(mouse.x,mouse.y);
   if(returning()){
     if(e.type==='pointerdown'&&id==='reply'){shell.launch('chat');return}
     if(e.type==='pointerdown'&&id==='again'){location.hash='desktop';return}
     if(stage==='free'){
       if(e.type==='pointerdown')canvas.setPointerCapture(e.pointerId);
       if(e.type==='pointerdown')keys.add(mouse.x<hero.x?'left':'right');
       if(e.type!=='pointerdown'&&e.type!=='pointermove')keys.clear();
       return
     }
     if(e.type==='pointerdown'&&id==='rescue'){
       canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,'rescue')
     }
     if(touches.has(e.pointerId)){
       hero.x=clamp(mouse.x,14,W-14);hero.y=clamp(mouse.y+22,64,H-48);
       if(e.type!=='pointermove'&&e.type!=='pointerdown'){
         touches.clear();
         if(hero.y<H-184||hero.y>H-68||hero.x<W-366)rescue();
         else{hero.x=W-64;hero.y=H-107}
       }
     }
     canvas.style.cursor=touches.size?'grabbing':id?'grab':'default';return
   }
   if(e.type==='pointermove'){canvas.style.cursor=id?'pointer':'default';return}
   if(e.type==='pointerdown'){
     enableAudio();
     if(id==='left'||id==='right'){
       canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,id);keys.add(id)
     }else act(id);
   }else{
     keys.delete(touches.get(e.pointerId));touches.delete(e.pointerId)
   }
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])
   canvas.addEventListener(type,pointerEvent,true);
 canvas.addEventListener('wheel',e=>{
   if(active&&stage==='play'){e.preventDefault();adjust(e.deltaY>0?'minus':'plus')}
 },{passive:false});
 window.addEventListener('blur',()=>{keys.clear();touches.clear()});
 canvas.addEventListener('contextmenu',e=>{if(active&&shell.visible)shell.context(e)});
 function resizeActor(){
   shell?.resize();
   if(!hero)return;
   if(returning()){hero.x=W-64;hero.y=H-(stage==='free'?48:107);tabCursor.init(hero);return}
   const g=geometry();
   hero.x=hero.on==='top'?W-95:hero.on==='bookmark'?g.ledge+15:Math.min(g.pen,g.begin+walked*zoom);
   hero.y=hero.on==='top'?g.top:hero.on==='bookmark'?g.mid:g.bar;
   hero.on=hero.on||'bar';hero.vy=0;tabCursor.init(hero)
 }
 return {enter,update,resizeActor,wallpaper,app,get active(){return active},get stage(){return stage},
   mobileAction(id,q){
     if(id==='type'&&stage==='play'){editor.value=q;adjust('input')}
     else if(id==='refresh'){if(stage==='play'){editor.value='';adjust('input')}else age=0}
     else if(id==='back'){if(stage==='play')closePage();else act('back')}
     else if(id==='minus'||id==='plus')adjust(id);
     else shell?.mobileAction(id,q);
   },
   get pendingReply(){return pending()},
   relay(text){chat?.receive(text)},
   opening:messageText,openChat(){if(active)shell.launch('chat')},
   get volume(){return shell?.volume??1},get quiet(){return shell?.quiet??false},
   info:()=>({page:'desktop-escape',stage,age,lin:chat?.resolved?'resolved':pending()?'read':chat?'answered':'unread',zoom,typed,bridge:geometry(),player:hero,targets:shell.visible?[...rects,...shell.targets(),...(stage==='chat'?chat.targets():[])]:rects,choice})}
})();

// In-game notifications are transient. Never request OS notification permissions.
const updateRelay=(()=>{
 const lines=['人呢？','不是，你不会真在里面吧？我刚看见照片里有个小人在动。下面那条试驾视频也拍到你了。'];
 const root=document.createElement('aside');
 root.id='lin-relay';root.hidden=true;root.setAttribute('aria-label','飞书消息通知');
 root.innerHTML='<div class="lr-head"><img alt="">飞书<time>刚刚</time><button type="button" class="lr-close" aria-label="关闭通知">×</button></div>'+
   '<button type="button" class="lr-body"><span class="lr-face">晓</span><span><strong>林晓</strong><span class="lr-snippet" aria-live="polite"></span></span></button>';
 document.body.append(root);
 const body=root.querySelector('.lr-body'),snippet=root.querySelector('.lr-snippet');
 let current='',elapsed=0,expanded=false;
 const seen=new Set();
 function hide(){root.hidden=true;root.classList.remove('lr-out');expanded=false}
 root.querySelector('.lr-close').onclick=hide;
 body.onclick=()=>{
   if(desktopEscape.active){
     hide();desktopEscape.openChat();return;
   }
   if(windowLock.attempt()){hide();return}
   expanded=!expanded;
   body.setAttribute('aria-expanded',String(expanded));
   snippet.textContent=expanded?[desktopEscape.opening,...lines.slice(0,current==='google'?1:2)].join('\n'):lines[current==='google'?0:1];
   elapsed=0;
 };
 document.addEventListener('pointerdown',e=>{
   if(!root.hidden&&!root.contains(e.target))hide();
 },true);
 return dt=>{
   const stage=desktopEscape.stage;
   const key=desktopEscape.active?(stage==='desk'&&!desktopEscape.quiet?stage:''):
     siteUI.active||valley.active||routePlay.active&&!lessonRun.active||searchResults.active?'':lessonRun.active?(lessonRun.lockView()?.f.cleared>=2?'feed':''):location.hash==='#google'?'google':'';
   if(key!==current){
     hide();current=key;elapsed=0;
     if(!key||seen.has(key))return;
     const play=!desktopEscape.active;
     root.querySelector('img').src=siteUI.asset('feishu.svg');
     root.classList.toggle('lr-playing',play);
     if(play)body.setAttribute('aria-expanded','false');else body.removeAttribute('aria-expanded');
     if(key==='google')lines[0]=desktopEscape.pendingReply?'人呢？怎么已读不回呀？':'人呢？';
     snippet.textContent=play?lines[key==='google'?0:1]:desktopEscape.opening;
   }
   if(!key||expanded||(root.hidden&&seen.has(key)))return;
   if(!root.hidden&&(root.matches(':hover')&&matchMedia('(hover:hover)').matches||root.matches(':focus-within')))return;
   elapsed+=dt;
   if(!seen.has(key)&&elapsed>=(key==='desk'?.38:.15)){
     seen.add(key);root.hidden=false;
     if(key==='google'||key==='feed')desktopEscape.relay(snippet.textContent);
   }
   if(elapsed>6)hide();
   else if(elapsed>5.75&&!root.hidden)root.classList.add('lr-out');
 };
})();
