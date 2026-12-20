'use strict';
// Shared art for the main feed. Build the soft-focus layer once per headline,
// then composite it under the live platforms. Cache only the current and previous images.
const feedScenery=(()=>{
 const cache=new Map();
 const photoByKey={train:3,signal:4,raccoon:1,relay:1,hurdle:7,pulse:4};
 function make(story){
  const src=document.createElement('canvas'),dst=document.createElement('canvas');
  src.width=dst.width=384;src.height=dst.height=210;
  const q=src.getContext('2d'),soft=dst.getContext('2d');
  const rect=(x,y,w,h,color)=>{q.fillStyle=color;q.fillRect(x,y,w,h)};
  const sky=(top,bottom)=>{
   const g=q.createLinearGradient(0,0,0,210);
   g.addColorStop(0,top);g.addColorStop(1,bottom);rect(0,0,384,210,g);
  };
  const id=photoByKey[story.key];
  if(id){
   if(!photos[id].naturalWidth)return;
   q.drawImage(photos[id],0,0,384,210)
  }else if(story.rival===12){
   if(!twinCities.every(city=>city.image.naturalWidth))return;
   twinCities.forEach((city,i)=>q.drawImage(city.image,i*192,0,192,210))
  }else if(story.rival===20){
   hotCover(q,0,0,384,210)
  }else if(story.key==='catch'){
   drawGroomingCat(q,0,0,384,210,1.4)
  }else if(story.key==='dive'){
   sky('#6b423d','#cb855e');
   const colors=['#40607a','#cf5c44','#daa159','#c1bb8d','#296966'];
   for(let y=83;y<290;y+=80){
    for(let i=0;i<26;i++){
     const h=41+(i*23+y)%37;
     rect(15*i,y-h,14,h,colors[(i*i+y+i)%colors.length]);
     rect(15*i,y-12,14,3,'#f1d980')
    }
    rect(0,y,384,7,'#50282b')
   }
  }else if(story.key==='repeat'){
   sky('#282052','#5760a9');
   for(let i=0;i<24;i++)rect(i*47%380,i*79%142,4,4,'#daffff');
   q.fillStyle='#389ac2';q.beginPath();q.arc(238,330,244,0,TAU);q.fill();
   q.strokeStyle='#91faff';q.lineWidth=9;q.stroke()
  }else{
   sky('#4f99cd','#ffe8ba');
   for(const x of [0,80,160,240,320])rect(x,0,7,210,'#31567c');
   rect(0,128,384,7,'#325277');
   rect(0,168,384,42,'#294569');
   q.fillStyle='#254364';q.fill(new Path2D('M97 95l87-18 24-50 15-3-6 48 56-5 10-16 10-1-3 26-109 21z'))
  }
  // Overscan keeps a dark blur edge out of the page. Downsampling also
  // preserves depth on browsers without CanvasRenderingContext2D.filter.
  if('filter' in soft){
   soft.filter='blur(6px)';soft.drawImage(src,-18,-12,420,234)
  }else{
   dst.width=30;dst.height=16;soft.drawImage(src,0,0,30,16)
  }
  return dst
 }
 function layer(story,top,h,alpha){
  if(!story||alpha<=0)return;
  let image=cache.get(story.index);
  if(!image){
   image=make(story);if(!image)return;
   if(cache.size>=2)cache.delete(cache.keys().next().value);
   cache.set(story.index,image)
  }
  const zoom=Math.max(W/image.width,h/image.height);
  const sw=W/zoom,sh=h/zoom,sy=(image.height-sh)/2;
  c.save();c.globalAlpha*=alpha;
  c.drawImage(image,(image.width-sw)/2,sy,sw,sh,0,top,W,h);
  c.restore()
 }
 return (f,top)=>{
  const h=layout.floor-top,story=currentStory(f)||mainFeedStories.at(-1);
  const mix=stillFeed.matches||!f.cleared||f.depart?1:smooth((35-f.flash)/24);
  if(mix<1)layer(mainFeedStories[f.cleared-1],top,h,1);
  layer(story,top,h,mix);
  const veil=c.createLinearGradient(0,top,0,layout.floor);
  veil.addColorStop(0,'#fffdf6a1');veil.addColorStop(.54,'#fffef8b8');veil.addColorStop(1,'#fffaf197');
  box(0,top,W,h,0,veil)
 }
})();

const hotWords=['硬控','猫式宕机','脑腐','班味','松弛感','已读乱回'];
function hotCover(q,x,y,w,h){
 q.save();q.translate(x,y);q.scale(w/200,h/96);
 q.beginPath();q.roundRect(0,0,200,96,8);q.clip();
 const g=q.createLinearGradient(0,92,200,0);
 g.addColorStop(0,'#92123e');g.addColorStop(.62,'#f52936');g.addColorStop(1,'#ff862a');
 q.fillStyle=g;q.fillRect(0,0,200,96);
 q.fillStyle='#fff279';q.fill(new Path2D('M0 69L44 31L71 47L96 24L126 44L171 13L158 9L194 4L188 36L182 23L125 63L97 45L73 64L45 49L0 87Z'));
 q.fillStyle='#a609397a';q.fill(new Path2D('M0 0H160L18 96H0ZM170 77L200 53V96H143Z'));
 q.translate(96,56);q.rotate(-.1);q.transform(1,0,-.12,1,0,0);
 q.font='1000 54px '+sans;q.textBaseline='middle';q.textAlign='center';
 q.lineJoin='round';q.strokeStyle='#a01230';q.lineWidth=9;
 q.strokeText('#'+hotWords[0],0,0);q.fillStyle='white';q.fillText('#'+hotWords[0],0,0);
 q.restore()
}

function cheeseWheel(e,card,k){
 const plan=cheeseRuns[e.pass%cheeseRuns.length],dir=e.direction;
 const r=Math.min(15*k,card.w*.046),x=card.x+card.w*e.sweep,y=card.y-r;
 const moving=e.run>plan.wait,fast=plan.roll<45;
 const paint=fast?'#e72341':'#a74b06';
 const spin=card.w*e.sweep/r;
 c.save();c.translate(x,y);
 c.scale(dir,1);
 if(moving){
  const len=(fast?4.2:2.4)*r;
  for(const i of [-1,0,1])line(-len+(i?8:0),i*r*.55,-r*.6,i*r*.55,i?'#ffb128':paint,2*k);
  path('M'+(-len)+' 0L0 '+(-r*.9)+'V'+(r*.9)+'Z',paint+'33')
 }else{
  const charge=1-e.run/plan.wait;
  label('»',r*1.7+charge*10*k,0,23*k,paint,'center',900);
  line(-r,-r-5*k,r*(1-2*charge),-r-5*k,paint,3*k)
 }
 c.rotate(dir*spin);
 dot(0,0,r+1.5,paint);dot(0,0,r,'#ffab14');dot(0,0,r*.78,'#ffed81');
 for(const [u,v,a] of [[-.3,.23,.24],[.28,-.28,.19],[-.31,-.45,.13],[.36,.39,.13]])
  dot(u*r,v*r,a*r,'#c47317');
 c.restore()
}

// Scores and usernames belong to the fictional feed. They never affect hitboxes.
const rankChat=[
 ['夜猫子','这条我能刷一宿'],['热评搬运工','再顶一下就第一了！'],['摸鱼搭子','谁还没被硬控'],
 ['循环播放','第 99 遍，还是想看'],['猫爪队长','给猫猫投一票'],['匿名游客','怎么又是你们几个'],
 ['守榜员','别掉下去啊！'],['热搜包年','前排集合，冲榜！'],['橘子汽水','这也能上热榜？']
];
function rankBarrage(f,b){
 const {left,field}=columns(),top=feedHead()+5;
 const small=layout.short||W<570;
 const lineH=layout.short?26:small?31:37;
 const space=b.y+f.scroll-132*layout.scale-top-12;
 const rows=Math.max(1,Math.min(b.rage?5:3,Math.floor(space/lineH)));
 const step=small?210:266,fs=small?12:14;
 const time=stillFeed.matches?0:f.event.age;
 c.save();c.beginPath();c.rect(left,top,field,rows*lineH);c.clip();
 for(let lane=0;lane<rows;lane++){
  const offset=time*(1.45+lane*.29)+lane*81;
  const first=Math.floor(offset/step);
  for(let j=first;j<=first+Math.ceil(field/step);j++){
   const i=j+lane*5,word=hotWords[(Math.floor(i/3)+lane)%hotWords.length];
   const [name,comment]=rankChat[(i+Math.floor(i/3))%rankChat.length];
   const px=left+j*step-offset+3,py=top+(lane+.5)*lineH;
   const hot=i%3===1;
   const text=hot?'#'+word+'#  ↑ '+(100+i*37+Math.floor(time/9))+' 人正在刷':name+'  '+comment;
   c.font='650 '+fs+'px '+sans;
   const width=Math.min(step-10,c.measureText(text).width+24);
   box(px,py-lineH*.39,width,lineH*.78,lineH*.39,hot?'#9d123bdf':'#fffef6e8');
   label(text,px+width/2,py,fs,hot?'#fff6c0':'#712742','center',650,sans,width-16)
  }
 }
 c.restore()
}
