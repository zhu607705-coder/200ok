const pixel=2;
window.renderPoster=(which,actor,style,stations)=>{
 // Preserve the actor's original ink by drawing it after the paper grain.
 let placement;
 function placeActor(x,y,s){
   placement=c.getTransform().translate(x,y).scale(s);
 }
 function renderActor(){
   c.save();c.setTransform(placement);
   for(const {mark,x,y,m,...attributes} of [...actor.body,...actor.sword]){
     c.save();c.transform(...m);Object.assign(c,attributes);c.fillText(mark,x,y);c.restore();
   }
   c.restore();
 }
 const red='#e42432',black='#17191d',paper='#f8f7f1',gray='#686966';
 const cn='"PingFang SC","Heiti SC",sans-serif',display='"Arial Black","Helvetica Neue",sans-serif';
 const W=1200,H=1800;
 canvas.width=W*pixel;canvas.height=H*pixel;
 c.scale(pixel,pixel);
 c.fillStyle=paper;c.fillRect(0,0,W,H);
 let seed=911;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function text(str,x,y,size,col=black,weight=600,family=mono,align='left'){
   c.fillStyle=col;c.textBaseline='middle';c.textAlign=align;c.font=weight+' '+size+'px '+family;
   c.fillText(str,x,y);
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function group(x,y,angle,fn){c.save();c.translate(x,y);c.rotate(angle);fn();c.restore()}
 function frame(){
   // Tab strip
   line(0,105,50,105,black,2);
   path('M50 105 Q60 105 60 95 L60 58 Q60 42 76 42 L323 42 Q339 42 339 58 L339 95 Q339 105 349 105 H1200',null,black,2);
   rect(83,66,14,14,red);
   text(which===1?'热榜':'新标签页',115,74,22,black,650,cn);
   text('×',309,74,26,black,500,mono,'center');text('+',380,74,27,black,500);
   text(stations?'03  /  TAB TO TAB':which?'02  /  HOT RANK':'01  /  SECOND CLICK',1140,73,20,black,700,mono,'right');
   gameTitle(style,60,164,1080,black,red);
   const left=stations?'一个字节，':which?'今天的热搜，':'你只点了一次。',right=stations?'跳过五个世界。':which?'活过来了。':'第二次是谁点的？';
   const size=stations?78:which?79:65;
   c.save();c.letterSpacing='1px';c.font='900 '+size+'px '+cn;
   const lw=c.measureText(left).width,rw=c.measureText(right).width;
   const start=(W-lw-rw+size*.55)/2;
   text(left,start,1640,size,black,900,cn);text(right,start+lw,1640,size,red,900,cn);c.restore();
 }
 function cursor(){
   // Perspective follows the browser pointer's 17:22 silhouette.
   const arrow=new Path2D('M0 0 L40 760 L240 560 L400 880 L560 800 L400 480 L680 480 Z');
   const codes='CLICK:/<>@#%?!.=+{}[]';
   function glitch(x,y,base,echo){
     group(x,y,0,()=>{
       c.fillStyle=base;c.fill(arrow);
       c.save();c.clip(arrow);
       for(let j=0;j<88;j++){
         const a=(j+1)*10;
         for(let i=0;i<99;i++){
           const b=i*7;
           const q=(echo?b/680:1-b/620)*.85+.17*Math.cos(a*.03);
           if(rand()<q*q*.46){
             rect(b,a-5,7.1,10.1,paper);
             text(codes[Math.floor(rand()*codes.length)],b+3.5,a,11.7,base,900,mono,'center');
           }
         }
       }
       c.restore();
       for(let k=0;k<58;k++){
         const yy=Math.floor(rand()*86)*10;
         const edge=yy<480?yy*17/12:400+(yy-480)*.5;
         const xx=echo?edge:yy/19;
         const dir=echo?1:-1;
         const amount=rand()**3*115;
         if(yy>797||yy<100||(echo&&yy>140&&yy<326)||(!echo&&yy>747))continue;
         if(rand()>.4)rect(xx-dir*3,yy,dir*(amount+4),2+rand()*5,base);
         else for(let n=0;n<amount/10;n++)
           text(codes[Math.floor(rand()*codes.length)],xx+dir*(6+n*10),yy,14,base,700);
       }
     });
   }
   glitch(352,592,red,true);
   glitch(178,517,black,false);
   // Two click positions.
   for(const [x,y,col] of [[178,517,black],[352,592,red]]){
     for(let k=0;k<8;k++){
       const a=k*Math.PI/4;
       if(k===1||k===2)continue;
       line(x+Math.cos(a)*32,y+Math.sin(a)*32,x+Math.cos(a)*65,y+Math.sin(a)*65,col,5);
     }
   }
   const x=692,y=592+(x-352)*12/17;
   placeActor(x,y-13,3.92);
 }
 function rank(){
   const draw=(id,x,y,s,t,face=1,angle=0)=>group(x,y,angle,()=>headlineMarks.draw(id,0,0,t,face,s));
   // Each headline is a walkable ledge.
   function strip(x,y,angle,num,title,w,reverse=false){
     group(x,y,angle,()=>{
       const ink=reverse?paper:black;
       rect(0,0,w,95,reverse?black:paper);
       line(0,1,w,1,black,4);line(0,94,w,94,black,2);
       text(num,139,49,49,red,900,display);
       text(title,250,50,38,ink,800,cn);
       text('↗',1222,50,43,reverse?paper:red,650,cn,'center');
     });
   }
   group(600,923,-.105,()=>{
     draw('shout',-49,76,10.55,.642,1,-.02);
     draw('echo',-364,76,4.4,.61);
     draw('spin',344,76,4.95,1.29,-1);
     strip(-692,79,0,'01','全网崩溃的源头竟在这里',1490,true);
   });
   group(600,1328,-.105,()=>{
     draw('army',-373,12,5,.61,1);
     draw('slash',-137,12,4.28,1.09);
     draw('pop',145,12,4.36,1.3);
     placeActor(433,13,2.6);
     strip(-692,17,0,'02','两只大熊猫爬树谁也不让路',1460);
   });

 }
 frame();if(stations)drawStations({stations,placeActor,black,red,paper,cn,text,group});else if(which)rank();else cursor();
 // Grain simulates the density variation of two inks on uncoated stock.
 const pixels=c.getImageData(0,0,canvas.width,canvas.height),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
   const a=(rand()+rand()-1)*8;
   d[i]+=a;d[i+1]+=a;d[i+2]+=a;
 }
 c.putImageData(pixels,0,0);
 renderActor();
 return canvas.toDataURL('image/png').split(',')[1];
};
