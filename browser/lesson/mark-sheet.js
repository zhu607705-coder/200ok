'use strict';
// Preview the same glyph animations used by the short Hot Rank encounter.
const markSheet=(()=>{
 const red='#c6293c',ink='#202631',muted='#626975',rule='#d9d8d4';
 const cast=[
   ['shout','标题党','喇叭一举，句号也得变成感叹号。'],
   ['echo','复读仔','前一个刚开口，后一个就跟着说。'],
   ['spin','加载虫','转到一半卡住，攒足力气再往前滚。'],
   ['army','小水军','一个账号发言，两个分身跟帖。'],
   ['slash','杠精','后仰蓄力，抡起斜杠横扫整行。'],
   ['pop','弹窗怪','指针刚要点中，关闭键又溜走了。']
 ];
 const times=cast.map(()=>-10);
 let time=0,previous=0,paused=false,hover=-1;
 // Pick a legible frame for each character in the printable guide.
 const poses=[.84,.65,1.32,.88,1.135,1.26];
 function draw(t,print=false){
   if(!print){
     if(!paused)time+=Math.min(.1,t-previous);
     previous=t;
   }
   c.setTransform(2,0,0,2,0,0);
   box(0,0,1440,900,0,'#fbfaf7');
   label('200',58,63,29,ink,'left',900,mono);
   label('OK',119,63,29,red,'left',900,mono);
   label(' /  热榜小怪图鉴',178,62,26,ink,'left',710);
   if(print){
     label('!   "   %   @   /   [x]',1380,62,24,red,'right',750,mono);
   }else{
     label('序章图鉴',984,61,19,hover===6?red:muted,'center',600);
     label(paused?'▶  继续':'Ⅱ  暂停',1136,61,19,hover===7?red:muted,'center',600);
     box(1224,34,156,54,5,hover===8?red:ink);
     label('进入热榜  ↗',1302,61,19,WHITE,'center',650);
   }
   line(60,111,1380,111,ink,2);
   line(60,461,1380,461,rule,1.5);
   for(const x of [500,940])line(x,135,x,785,rule,1.5);
   cast.forEach(([id,name,copy],i)=>{
     const dx=60+i%3*440,dy=111+350*Math.floor(i/3);
     const hit=print?Infinity:time-times[i];
     const phase=print?poses[i]:time+i*.43;
     const turn=Math.cos(phase*1.18)>=0?1:-1;
     const x=dx+220+(!print&&i<4?Math.sin(phase*1.18)*54:0);
     const y=dy+217;
     label('0'+(i+1),dx+29,dy+40,17,red,'left',700,mono);
     line(dx+75,y+1,dx+365,y+1,'#d8d7d3',1.5);
     if(hit<.10||hit>.62){
       c.save();
       if(hit<.9)c.globalAlpha=clamp((hit-.62)/.28,0,1);
       headlineMarks.draw(id,x,y,phase,i<4?turn:1,3.55,hit<.10?hit*10:0,hit<.10);
       c.restore();
     }
     if(hit>.08&&hit<.8){
       const u=(hit-.08)/.72;
       const glyphs=headlineMarks.symbols[id];
       c.save();c.globalAlpha=1-u**5;
       for(let k=0;k<24;k++){
         const theta=k*2.4,r=(k%7*8+78)*(1-Math.pow(1-u,4))*(1-clamp((u-.55)/.45,0,1)**2);
         label(glyphs[k%glyphs.length],x+r*Math.cos(theta),y-74+r*.66*Math.sin(theta)+22*Math.sin(u*Math.PI),
           17+k%4*3,k%2?red:ink,'center',800,mono);
       }
       c.restore();
     }
     label(name,dx+220,dy+262,27,!print&&hover===i?red:ink,'center',750);
     label(copy,dx+220,dy+305,18,muted,'center',450,sans,395);
   });
   line(60,811,1380,811,ink,2);
   label(print?'浏览器里的 ASCII 动作冒险':'点击小怪，看它散成标点。',60,851,18,muted,'left',520);
   label('ASCII   /   06',1380,851,17,ink,'right',650,mono);
 }
 function select(e){
   const x=e.offsetX*1440/canvas.clientWidth,y=e.offsetY*900/canvas.clientHeight;
   if(y>=111&&y<811&&x>=60&&x<1380)return Math.floor((x-60)/440)+3*Math.floor((y-111)/350);
   if(y>=27&&y<=95&&x>908&&x<1380)return x<1060?6:x<1224?7:8;
   return -1;
 }
 function point(e){hover=select(e);browserPointer.set(canvas,hover<0?'arrow':'link')}
 function click(e){
   const i=select(e);
   if(i===8)location.href='prologue.html#hotrank';
   else if(i===7)paused=!paused;
   else if(i===6)location.hash='tutorial';
   else if(i>=0){paused=false;times[i]=time}
 }
 return {draw,point,click};
})();
