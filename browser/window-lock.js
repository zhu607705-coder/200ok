'use strict';
// The desktop, the boundary and its controls all belong to the game canvas.
const windowLock=((baseLayout)=>{
 let W,H,layout,pixel;
 let owner,previous=0,contact=0,peek=null,impact=null,target=null;
 const red='#ef3550',ink='#18263c';
 const soft=combatMotion;
 function scene(){
   if(desktopEscape.active||searchResults.active||siteUI.active||(routePlay.active&&!lessonRun.active)||valley.active||boss)return;
   const view=lessonRun.active?lessonRun.lockView():null;
   if(lessonRun.active&&!view)return;
   W=canvas.clientWidth;H=canvas.clientHeight;pixel=canvas.width/W;
   layout=view?.layout||baseLayout();
   if(view)return view;
   if(location.hash==='#google')return {p:player,top:layout.shell,bottom:layout.floor,time:gameTime,scroll:0};
 }
 function sound(){
   tone(255,62,.15);tone(1080,380,.074,.018);
 }
 function hit(s,x,y,side){
   if(impact&&s.time-impact.at<.38)return;
   impact={at:s.time,x,y,side};
   sound();
 }
 function reveal(s,reason){
   if(!s)return;
   const side=s.p.x>W/2?-1:1;
   owner=s.p;previous=s.time;
   peek={at:s.time,side,reason,blocked:false};
   tone(320,185,.18);
 }
 function clasp(g,x,y,k,locked=true){
   g.save();g.translate(x,y);g.scale(k,k);
   g.strokeStyle='#fff';g.lineWidth=2.1;g.lineCap='round';
   g.beginPath();g.arc(0,-3,4.2,Math.PI,2*Math.PI);g.lineTo(4.2,0);g.stroke();
   g.fillStyle='#fff';g.beginPath();g.roundRect(-7,-2,14,11,2);g.fill();
   g.fillStyle=locked?red:ink;g.beginPath();g.arc(0,2,1.6,0,7);g.fill();g.fillRect(-.8,2,1.6,3.6);
   g.restore();
 }
 function collision(g,x,y,side,age,scale=1){
   if(age<0||age>.69)return;
   const u=age/.69,f=1-u;
   g.save();g.translate(x,y);g.scale(-side*scale,scale);
   g.globalAlpha=f;g.lineWidth=2;
   g.strokeStyle=red;
   g.beginPath();g.moveTo(0,-94*f);g.lineTo(0,94*f);g.stroke();
   if(!soft.matches){
     for(let i=0;i<3;i++){
       const r=9+Math.sqrt(u)*(22+i*17);
       g.globalAlpha=f*(1-i*.24);
       g.beginPath();g.ellipse(0,0,r*.51,r,0,-1.57,1.57);g.stroke();
     }
     for(let i=0;i<14;i++){
       const a=(i/13-.5)*2.94,r=(14+i*17%52)*Math.sqrt(u);
       g.save();g.translate(r*Math.cos(a),r*Math.sin(a)+u*u*23);g.rotate(a);
       g.fillStyle=i%3?red:'#ffad37';g.fillRect(0,-1,2+f*(i%5+4),2);g.restore();
     }
   }
   g.restore();
 }
 function wall(x,y,side,lo,hi,time){
   const age=impact?time-impact.at:1;
   const from=Math.max(lo,y-144),to=Math.min(hi,y+144);
   if(to<=from)return;
   c.save();c.translate(x,0);c.scale(-side,1);
   const grad=c.createLinearGradient(0,from,0,to);
   grad.addColorStop(0,'#fa2a5100');grad.addColorStop(.5,'#fa2a51');grad.addColorStop(1,'#fa2a5100');
   c.fillStyle=grad;c.fillRect(0,from,3,to-from);
   for(let j=-7;j<=7;j++){
     const yy=y+j*16;
     if(yy<lo+8||yy>hi-8)continue;
     c.globalAlpha=(1-Math.abs(j)/8)*.86;
     line(4,yy+6,12,yy-6,red,2);
   }
   c.restore();
   collision(c,x,y,side,age);
 }
 function tie(x,y,ax,ay,age,flash){
   const n=Math.max(4,Math.ceil(Math.hypot(ax-x,ay-y)/15));
   const sag=soft.matches?0:Math.min(34,Math.abs(ax-x)*.065)*(flash?0:1);
   function point(u){return [x+(ax-x)*u,y+(ay-y)*u+Math.sin(u*Math.PI)*sag]}
   c.save();c.beginPath();
   for(let i=0;i<=n;i++)c.lineTo(...point(i/n));
   c.strokeStyle='#42122494';c.lineWidth=3.3;c.stroke();
   c.strokeStyle=flash?'#fff':red;c.lineWidth=1.6;c.stroke();
   const glow=soft.matches?.5:(age*1.8)%1;
   for(let i=1;i<n;i++){
     const u=i/n,[xx,yy]=point(u);
     at(xx,yy,1,()=>{
       c.rotate(Math.atan2(ay-y+Math.cos(u*Math.PI)*Math.PI*sag,ax-x));
       box(-5,-2.5,10,5,1.8,ink,Math.abs(u-glow)<.08?'#fff':red,1.3);
       line(-2,0,2,0,'#ff8791',1);
     });
   }
   c.restore();
 }
 function crack(s,age,amount){
   const {p,scroll,top,bottom}=s;
   const dir=peek.side,small=W<570;
   const available=bottom-top;
   const panelW=width();
   const w=panelW*amount,x=dir>0?W-w:w;
   const outside=dir>0?x:0;
   const px=p.x,py=clamp(p.y+scroll-34*layout.scale,top+14,bottom-10);
   const cy=clamp(py-32,top+64,bottom-66);
   const since=peek.blocked?s.time-peek.blockedAt:-1;
   const flash=peek.blocked&&since<.35;
   c.save();c.beginPath();c.rect(0,top,W,available);c.clip();
   // The window pulls away just far enough to see Lin's message on the other side.
   c.save();c.beginPath();c.rect(outside,top,w,available);c.clip();
   desktopEscape.wallpaper(W,H,pixel);
   box(outside,top,w,available,0,'#12305232');
   const cw=panelW-24,ch=small?103:111;
   const bx=(dir>0?x:w-panelW)+12,by=cy-ch/2;
   box(bx,by,cw,ch,9,'#f7faff','#e4efff');
   desktopEscape.app('飞书',bx+20,by+19,19);
   label('林晓',bx+35,by+19,14,ink,'left',650);
   if(cw>174)label('飞书 · 刚刚',bx+cw-11,by+20,11,'#64748b','right',400);
   label(desktopEscape.pendingReply?'怎么已读不回呀？':'你还在里面吗？',bx+12,by+47,14,ink,'left',450,sans,cw-22);
   box(bx+10,by+ch-38,cw-20,28,5,peek.blocked?'#ffedef':'#e1edff');
   label(peek.blocked?'无法送达':'回复',bx+cw/2,by+ch-24,13,peek.blocked?'#bb243b':'#1559ca','center',600);
   if(amount>.86)target={x:bx,y:by,w:cw,h:ch};
   c.restore();
   const edge=c.createLinearGradient(x-dir*28,0,x+dir*22,0);
   edge.addColorStop(0,'#0b192b00');edge.addColorStop(.58,'#0b192bba');edge.addColorStop(1,'#0b192b00');
   box(x-28,top,56,available,0,edge);
   line(x,top,x,bottom,'#e7f8ff',4);
   line(x,top,x,bottom,flash?'white':red,1.6);
   for(let yy=top+6;yy<bottom;yy+=24)line(x-dir*2,yy,x-dir*7,yy+8,'#ffffffb0',1.6);
   const cuff=px+dir*9*layout.scale;
   tie(cuff,py,x,cy,age,flash);
   dot(cuff,py,4,red);dot(cuff,py,1.8,'white');
   dot(x,cy,18,ink);dot(x,cy,15,red);clasp(c,x,cy,1.15);
   if(flash)collision(c,x,cy,dir,since);
   if(peek.bumped)collision(c,x,py,dir,s.time-peek.bumpAt);
   if(since>=0&&since<1.65){
     // The reply hits the pane and falls back on the player's side.
     const flight=soft.matches?1:clamp(since/.21,0,1);
     const slide=soft.matches?0:Math.min(1,Math.max(0,since-.21)*3);
     const bw=Math.min(102,W-w-18);
     const mx=clamp(cuff+(x-dir*(bw/2+20)-cuff)*flight-dir*slide*9,
       dir>0?bw/2+3:x+bw/2+5,dir>0?x-bw/2-5:W-bw/2-3);
     const beside=Math.abs(cuff-x)>160;
     const y=beside?py-13:py-74*layout.scale;
     const my=clamp(y+slide*5,top+18,bottom-24);
     c.save();
     c.globalAlpha=clamp((1.65-since)*3,0,1);
     box(mx-bw/2,my-15,bw,30,8,'#e0ecff',flight===1?red:'#6d99eb');
     label('我在这儿！',mx-5,my,13,ink,'center',550);
     if(flight===1){dot(mx+bw/2-13,my,8,red);label('!',mx+bw/2-13,my,12,WHITE,'center',750)}
     c.restore();
   }
   c.restore();
 }
 function width(){return Math.min(W<570?W*.42:W*.31,286)}
 // The slit is solid on foot, but jumping immediately releases it so the next card stays reachable.
 function constrain(p,time){
   if(!peek||owner!==p||time-peek.at>=3.06||time<peek.at)return;
   if(p.jumpBuffer||(!p.on&&p.vy<0)){peek=null;target=null;return}
   const dir=peek.side;
   const x=dir>0?W-width():width();
   const margin=Math.max(12,16*layout.scale);
   if((p.x-x)*dir<=-margin)return;
   p.x=x-dir*margin;
   if(!peek.bumped){
     peek.bumped=true;peek.bumpAt=time;sound();
     p.vx=-dir*160;
   }else p.vx=0;
 }
 function paint(){
   const s=scene();target=null;
   if(!s){owner=null;peek=null;return}
   const {p,f,time,top,bottom,scroll}=s;
   if(owner!==p||time<previous){
     owner=p;peek=impact=null;contact=0;
   }
   previous=time;
   if(f&&f.cleared===1&&!f.lockSeen&&p.on==='card1'){
     f.lockSeen=true;reveal(s,'message');
   }
   const margin=(f?15:16)*layout.scale+.25;
   const side=p.x<=margin?-1:p.x>=W-margin?1:0;
   if(side&&!contact)hit(s,side>0?W-1:1,p.y+scroll-35*layout.scale,side);
   contact=side;
   c.save();c.setTransform(pixel,0,0,pixel,0,0);
   if(f&&peek){
     const size=layout.narrow?32:46;
     const h=layout.short?28:layout.narrow?36:41;
     box(W-size,0,size,h,0,red);
     clasp(c,W-size/2,h/2,.93);
   }
   if(impact&&time-impact.at<.69){
     c.save();c.beginPath();c.rect(0,top,W,bottom-top);c.clip();
     wall(impact.x,impact.y,impact.side,top,bottom,time);c.restore();
   }
   if(peek){
     const age=time-peek.at;
     const left=peek.side<0?p.x:W-p.x;
     if(age>=3.4||left<width()+9||(!p.on&&p.vy<0)){
       peek=null;
     }else{
       const k=soft.matches?1:Math.min(1,age/.24,(3.4-age)/.34);
       crack(s,age,1-(1-k)**3);
     }
   }

   c.restore();
 }
 function attempt(){
   const s=scene();
   if(!s)return false;
   if(!peek||!target)reveal(s,'close');
   else if(!peek.blocked||s.time-peek.blockedAt>.45){
     peek.blocked=true;peek.blockedAt=s.time;peek.at=s.time-.55;sound();
   }
   return true;
 }
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   const s=scene();if(!s)return;
   const x=e.offsetX,y=e.offsetY,h=layout.short?28:layout.narrow?36:41;
   const tabWidth=Math.min(206,(W-(layout.narrow?117:210))/2);
   const tabEnd=(layout.narrow?32:43)+2*tabWidth;
   const chrome=s.f&&y<h&&(x>W-(layout.narrow?96:138)||(tabWidth>134&&Math.abs(x-tabEnd+16)<13));
   const reply=target&&x>=target.x&&x<target.x+target.w&&y>=target.y&&y<target.y+target.h;
   if(!chrome&&!reply)return;
   e.stopImmediatePropagation();e.preventDefault();enableAudio();attempt();
 },true);
 return {paint,attempt,collision,clasp,constrain,info:()=>({side:contact,reason:peek?.reason,blocked:!!peek?.blocked,bumped:!!peek?.bumped,target})};
})(()=>layout);
