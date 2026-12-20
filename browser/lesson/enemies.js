'use strict';
// Glyph runs are the whole sprite, including the highlights and the particles.
// The contact anchors are the beetle's feet and the ad's mint ridge.
const pests=(()=>{
 const paper={
  v:['#8661b0','#6730af','#5425a0','#441179','#2b104f'],
  d:['#938ba6','#625675','#453c5e','#291f45','#171330'],
  m:['#60dac9','#18b6a7','#008680','#00665c','#004746'],
  r:['#efa5a7','#f27670','#e73139','#e00b29','#861534'],
  g:['#f2b26e','#e67845','#d14925','#b42e21','#76162b'],
  i:['#bbb1bc','#76627b','#593453','#35223b','#281526']
 };
 const night={
  v:['#503582','#7953c8','#986afa','#bd9bff','#f1deff'],
  d:['#25283e','#444861','#797f9f','#c0c7de','#f2f5ff'],
  m:['#096965','#19a49a','#42d3b9','#78ffdc','#edfff9'],
  r:['#6f223a','#ab324a','#ee4658','#ff8471','#ffe0c5'],
  g:['#8a361b','#e36228','#ff9455','#ffcf78','#ffffd9'],
  i:['#292038','#52304c','#96526e','#de7b83','#ffb39b']
 };
 const reverse={'/':'\\','\\':'/','<':'>','>':'<','[':']',']':'[','(':')',')':'(','{':'}','}':'{'};
 const rank=ch=>'@8MWQB$'.includes(ch)?4:'0%#&HNXOUD'.includes(ch)?3:'ZkPmhagbq*dwpYAVR'.includes(ch)?2:"-,.:;'`_ ".includes(ch)?0:1;
 const composeCache=new Map(),textCache=new Map(),miniCache=new Map(),stampCache=new Map();
 function composeRaw(kind,hp,beat,hurt){
  const ad=kind==='ad',rows=Array.from({length:ad?30:23},()=>[]);
  function run(x,y,text,mat='d',tone=null){
   for(const [i,ch] of [...text].entries())rows[y][x+i]={ch,mat,tone:tone??rank(ch)}
  }
  function stamp(x,y,lines,m,index=null){
   lines.forEach((row,i)=>run(x,y+i,row,m,index))
  }
  function mirror(x,y,text,m,tone=null){
   run(x,y,text,m,tone);
   run((ad?51:43)-x-text.length,y,[...text].reverse().map(ch=>reverse[ch]||ch).join(''),m,tone)
  }
  if(!ad){
   // The front feet and the two low articulated legs cross on alternate beats.
   for(const [x,y] of [[0,13],[3,16],[9,18]]){
    const q=beat===1?1:beat===3?-1:0;
    const offset=y===16?-q:q;
    mirror(x+2,y,'_gKKp','d');
    mirror(x+1,y+1,'dMDTYb','v');
    mirror(x,y+2,'jH/  \\','d');
    mirror(x+1+offset,y+3,'8/','d');
    mirror(x+offset+1,y+4,'Y','v');
   }
   mirror(1,18,'V7','v');
   mirror(4,21,'Y','d');
   mirror(8,22,'+HMX*','v');
   mirror(3,1,'+%o','m');
   mirror(2,2,'j@@B','m');
   mirror(3,3,'V8P','m');
   mirror(5,4,'Xb','d');
   mirror(6,5,'Y#u','v');
   mirror(7,6,'+KBb','v');
   stamp(6,8,[
    '    .-+shDMN8B@8MWN8BQ9t+-.',
    '  ,gB@W0XgNmP0#%%KPW@BQ#X#N#o',
    ' +#W0qOpPo,-;;::::;~+xYUK#B#Vx',
    'dY888dY*=-:...   ...:;~+k#M8@Dk',
    '8gMKP*;-::...........:::~+*#M@N',
    'QMWK+;-... ........... .::+KW@B',
    '0Q#HJ~:..  ....:.....  ..:rVQ%Q',
    'YB#MKx+-..    ....    ..:r*XP8P',
    ' V0BWMX*x+=-:......:~+*k%#B@W7',
    "  'XgMM#8N&##*+=+*#KMNWB@8UX'",
    "    '-~YXUqxVwzxdwKXdhYZ+-'",
    "        --==*##%##*=-''"
   ],'d');
   for(let j=0;j<3;j++){
    const x=5+11*j,y=j===1?3:5;
    const plate=[
     '   .-++-.  ',
     '  x8@@QXh; ',
     ' j@8X%ODXt.',
     '/B%Kx+zuPKx',
     'M#X+:.-rU0k',
     'HP+;:..-kYf',
     'y+;.   .:;:'
    ];
    if(j<hp){
     for(let i=0;i<(j===1?7:5);i++)run(x,y+i,plate[i],'v');
     run(x+1,y+4,'#Oz;:~xYN','v');
    }else{
     stamp(x+1,7,['   ...  ','.::z+==:.','.;ikxvv;-'],'d',1)
    }
   }
   mirror(6,5,'Yg','v');mirror(7,6,'Yk','v');
   mirror(6,10,'gMW%','v');
   mirror(5,11,'+W#K','v');
   mirror(5,12,'QX8','v');
   mirror(5,13,'YhW','v');
   mirror(6,14,'wP','v');
   mirror(7,15,'7k','v');
   for(let i=0;i<5;i++){
    const shape=hurt?['     ','~*X+.','  *8@','~*X+.', '     ']:[' .x+ ',' 8@B ',' Q@W ',' O8# ','  +  '];
    mirror(12,11+i,shape[i],'m');
   }
   mirror(16,11,'yxr;:','d',1);
   mirror(17,12,'z;..','d',1);
   mirror(17,13,'+:..','d',1);
   mirror(16,14,'t=;..','d',1);
   run(19,15,hurt?' (o) ':"'wvw'",'d',3);
   mirror(10,16,'//','v',2);
   mirror(10,18,'7i*#k','v');
   mirror(9,19,'jK7i#','d');
   mirror(12,20,'L','v');
   run(14,19,'-+XK##o+o##KX+-','v');
   mirror(1,17,'Yp','v');
   mirror(2,18,'7','v');
   mirror(3,19,'dK','v');
   mirror(4,20,'KM','d');
   mirror(3,21,'uXb','d');
   if(beat===1||beat===3){
    mirror(8,22,'     ');
    mirror(beat===1?7:10,22,'+HMX*','v');
   }
  }else{
   // A raised window behind the active tab, plus two serrated hinges.
   mirror(21,0,'\\Hk','m');mirror(22,1,'\\#Q','m');
   run(24,2,'vWv','m');run(25,3,'V','m');
   for(let i=0;i<2;i++){
    const y=9+i*6;
    ['      .+w','   .-xQMD','.+K@MW##K',' \'+TXg0DX','    *xz+Y','       \\v'].forEach((r,k)=>mirror(0,y+k,r,'r'));
   }
   for(const x of [12,25,38]){
    const teeth=['\\#M8BQWN#X/','\\8Q@M%XP/','Y#@W%MHV/','\\QBM0X/','Y@8WKP/','\\#@Q/','V8#P/','\\@/','Y@/','V','!'];
    teeth.forEach((row,j)=>{
     const i=x-Math.floor(row.length/2);
     run(i,19+j,row,'r',j<2?2:3);
     if(j<7)run(i+1,19+j,'/','g',4);
    })
   }
   run(12,4,'_..-==+*#%0QQB8QQ0%#*+==-.._','m');
   run(9,5,'+UX#H88M8MMW@8W@@@WM8WMQ8MHXN0h+','m');
   stamp(7,6,[
    ' +K#8WWM8BN@@QMW8W#M8W8M#8@#W@W8%X+ ',
    'X8WQMP9bHMMQNKMDXQQUXURXKWM%H0WQ8BN%7',
    'M#QwX8#KQ0XdhhqUXXUGmXnvkbW#VRU#8QQ0K',
    'XHYxz+UHwYViL+rtrxyyxIkJzIPUDXuxzqXY7',
    'gQKBW88MWNU8KXMK#K8KM@NN#R0WMMX#9W0QX'
   ],'r');
   run(11,8,' AD ', 'd',4);run(34,8,' [x] ','d',4);
   run(19,8,['+--..:::-.','-+--..::-:','--+--..::-','---+--..::'][beat],'i',1);
   stamp(7,11,[
    'MBAkuv*=--::::..:::::::..::-=+vkGX%MB',
    'NX%Y=+:.. ..       ..      :~+xtwXWKp',
    'BXqv-:..       .      .   ..-vx+YgMKH',
    'KDyzi:..                 ...-;r+qGXB8',
    '0ZXo+;:..     ..  ...    ...;=tU0GDQ8',
    'Hq6y-+;:.... ....... ...::::-+XU8d%MP',
    'PRBgVysx+==-----::--==+++zkbBK%MM#@K7',
    ' +NWK0Q#MMWggbkgdmUWN#&WMKXXM#WPZ0Yf '
   ],'i');
   for(const [j,slit] of (hurt?['   ~-.  ','  ===%8*','    .~  ']:['x+-.    ','#W8Q0*+.'," 'TY%8BK","    '~~'"]).entries())mirror(14,12+j,slit,'g');
   run(23,16,hurt?' >.< ':' /~\\ ','r',3);
   mirror(12,11,'v9kz-:','i',2);
   mirror(11,15,';;~~::','i',1);
   mirror(18,16,';;=+:','i',1);
   mirror(9,12,'#X','r');mirror(9,13,'WM','r');mirror(9,14,'#%','r');mirror(9,15,'Qh','r');
   run(11,18,'+zUMQ8NWQ#8W8kHHKQQ#@WK88XbY=','r');
  }
  const body=[],flex=[];
  for(let j=0;j<rows.length;j++){
   const target=(ad?j>=4:j<18)?body:flex;
   rows[j].forEach((cell,i)=>{
    if(!cell||cell.ch===' ')return;
    target.push({i,j,ch:cell.ch,rev:reverse[cell.ch]||cell.ch,mat:cell.mat,tone:cell.tone});
   });
  }
  rows.body=body;rows.flex=flex;
  return rows
 }
 function compose(kind,hp,t,hurt){
  const ad=kind==='ad',beat=((Math.floor(t*7)%4)+4)%4,hKey=hurt?1:0,hpKey=ad?1:hp;
  const key=(ad?32:0)|(hpKey<<3)|(beat<<1)|hKey;
  let hit=composeCache.get(key);
  if(!hit){hit=composeRaw(kind,hpKey,beat,Boolean(hKey));composeCache.set(key,hit)}
  return hit;
 }
 function getBodyStamp(type,hp,beat,face,flash,qHurt,black,glitch,qScale){
  const ad=type==='ad';
  const key=`p|${ad?1:0}|${ad?1:hp}|${beat}|${ad?-1:face}|${flash?1:0}|${qHurt}|${black?1:0}|${glitch?1:0}|${qScale}`;
  let st=stampCache.get(key);
  if(st)return st;
  if(stampCache.size>=256)stampCache.clear();
  const dx=ad?2.22:2.12,dy=ad?3.15:3.05;
  const boxX=ad?-68:-62,boxY=ad?-14:-80,boxW=ad?136:124,boxH=ad?104:76;
  const cvs=document.createElement('canvas');
  cvs.width=Math.max(1,Math.ceil(boxW*qScale));
  cvs.height=Math.max(1,Math.ceil(boxH*qScale));
  const oc=cvs.getContext('2d');
  oc.scale(qScale,qScale);
  oc.translate(-boxX,-boxY);
  oc.textAlign='center';oc.textBaseline='middle';
  oc.font='bold '+(black?(ad?3.83:3.62):(ad?4.44:4.17))+'px Menlo,Consolas,monospace';
  if(flash){oc.shadowColor='#763acb';oc.shadowBlur=2*(typeof pixel==='number'?pixel:1)}
  const grid=compose(type,hp,beat/7+.001,qHurt>.3);
  const pal=black?night:paper,flip=!ad&&face===1,yMul=dy*(1-.15*qHurt);
  let lastFill='';
  for(let k=0;k<grid.body.length;k++){
   const cell=grid.body[k];
   const shift=glitch&&cell.j===12?1.3:0;
   const gx=(cell.i-(ad?25:21)+shift)*dx*(ad?1:-face);
   const gy=(cell.j-(ad?4.6:22.5))*yMul;
   const col=flash?WHITE:pal[cell.mat][cell.tone];
   if(col!==lastFill){oc.fillStyle=col;lastFill=col}
   oc.fillText(flip?cell.rev:cell.ch,gx,gy);
  }
  st={cvs,boxX,boxY,w:cvs.width/qScale,h:cvs.height/qScale};
  stampCache.set(key,st);
  return st;
 }
 function paint(type,x,y,s,hp,t,face,flash,hurt,black){
  const ad=type==='ad',dx=ad?2.22:2.12,dy=ad?3.15:3.05;
  const beat=((Math.floor(t*7)%4)+4)%4;
  const grid=compose(type,hp,t,hurt>.3);
  const glitch=!ad&&Math.sin(t*7)>.91;
  const m=c.getTransform(),dprScale=Math.hypot(m.a,m.b)||1;
  const qScale=Math.min(8,Math.max(.5,Math.round(dprScale*s*16)/16));
  const qHurt=Math.round(Math.max(0,Math.min(1,hurt))*20)/20;
  const stamp=getBodyStamp(type,hp,beat,face,flash,qHurt,black,glitch,qScale);
  const bodyBob=ad?0:Math.sin(t*11)*1.1;
  at(x,y,s,()=>{
   c.drawImage(stamp.cvs,stamp.boxX,stamp.boxY+bodyBob,stamp.w,stamp.h);
   c.textAlign='center';c.textBaseline='middle';
   c.font='bold '+(black?(ad?3.83:3.62):(ad?4.44:4.17))+'px Menlo,Consolas,monospace';
   const pal=black?night:paper,flip=!ad&&face===1,yMul=dy*(1-.15*hurt);
   const topBob=ad?Math.sin(5*t)*1.9:0,legSin=!ad?Math.sin(t*13):0;
   if(flash){c.shadowColor='#763acb';c.shadowBlur=2*pixel}
   for(let k=0;k<grid.flex.length;k++){
    const {i,j,ch,rev,mat,tone}=grid.flex[k];
    const gx=(i-(ad?25:21))*dx*(ad?1:-face);
    const sway=!ad&&j>18&&(i<15||i>27);
    const step=sway?(i<21?1:-1)*legSin*(j-18)*.5:0;
    const gy=(j-(ad?4.6:22.5))*yMul+topBob;
    c.fillStyle=flash?WHITE:pal[mat][tone];
    c.fillText(flip?rev:ch,gx+step,gy);
   }
   if(flash)c.shadowBlur=0;
   if(!ad&&!flash){
    for(let i=0;i<9;i++){
     const u=(i*.38+t*1.15)%1;
     c.globalAlpha=(1-u)*.97;c.fillStyle=pal[i%2?'m':'v'][2];
     c.fillText('.:+~#>;-x'[i],-face*(39+u*24),-22+Math.sin(i*43)*9-u*4)
    }
   }
  })
 }
 // Small glyph tables preserve open eyes and distinct spike tips at half scale.
 function miniatureRaw(kind,hp,step,hurt){
  const result=[];
  function add(x,y,s,mat='d',tone=3){
   for(const [i,ch] of [...s].entries())if(ch!==' ')result.push({x:x+i,y,ch,rev:reverse[ch]||ch,mat,tone})
  }
  if(kind==='bug'){
   add(-8,-10,'@               @','m');
   add(-7,-9,'\\             /');
   for(let j=0;j<hp;j++){
    const x=5*j-7;
    add(x,-8-(j===1?1:0),'g8Rb','v',2);
    add(x,-7-(j===1?1:0),'W#MK','v',4);
    if(j===1)add(x,-7,'x%#x','v',2)
   }
   add(-7,-6,'gMXU%+xXz*%UXMh','v');
   add(-8,-5,'#P:..:~:::-.:.+8K','d',1);
   add(-8,-4,'K%    .:..:    QB');
   add(-8,-3,'V8X+:.  w  .:+UM/');
   add(-7,-2,'YTH#X%kkx%#HDY','v');
   for(const x of [-5,4])add(x,-4,hurt?'><':'@@','m');
   for(const x of [-10,8])add(x,-3,'/H\\','v');
   for(const x of [-8,-4,3,7]){
    add(x,-1,'Yk');
    add(x+(x<0?-step:step),0,'w');
   }
  }else{
   add(-2,-3,'\\   /','m',2);add(-1,-2,'\\v/','m',3);
   add(-5,0,'=+#@@@@@#+=','m',3);
   add(-8,1,'+##WWW@W@WWWW###+','r');
   add(-8,2,'B AD ###x#   [x]M','r',4);
   add(-8,3,'Y##+===++===+##W#','r');
   add(-8,4,'#H :        . X8Q','i',2);
   add(-8,5,'KX .        :  8B','i',3);
   add(-8,6,'&X-..  /\\  ..-kWM','i',3);
   add(-8,7,'Y@W##%8MK%M#%%@WH','r',4);
   add(-5,4,'#%x     x%#','g',2);add(-4,5,'Y@     @Y','g',3);
   add(-11,3,' .+');add(9,3,'+. ');
   add(-13,4,'<@W##','r',3);add(9,4,'##W@>','r',3);
   add(-11,5,'Y%X','r',2);add(9,5,'X%Y','r',2);
   for(const x of [-6,0,6]){
    add(x-2,8,'\\#W#/','r',3);add(x-1,9,'\\@/','r',3);
    add(x,10,'V','r',3);add(x,11,'V','r',3);add(x,12,'!','r',3);
   }
  }
  return result
 }
 function miniature(kind,hp,t,hurt){
  const bug=kind==='bug',step=bug?(Math.round(Math.sin(t*12))||0):0,hKey=hurt?1:0,hpKey=bug?hp:1;
  const key=`${bug?1:0}|${hpKey}|${step}|${hKey}`;
  let hit=miniCache.get(key);
  if(!hit){hit=miniatureRaw(kind,hpKey,step,Boolean(hKey));miniCache.set(key,hit)}
  return hit;
 }
 function getSmallStamps(type,hp,step,face,flash,qHurt,black,qScale){
  const ad=type==='ad';
  const key=`s|${ad?1:0}|${ad?1:hp}|${step}|${ad?-1:face}|${flash?1:0}|${qHurt}|${black?1:0}|${qScale}`;
  let st=stampCache.get(key);
  if(st)return st;
  if(stampCache.size>=256)stampCache.clear();
  const k=ad?2.08:2.15,mirror=!ad&&face===1,pal=black?night:paper;
  const cells=miniatureRaw(type,ad?1:hp,step,qHurt>.3);
  const makeLayer=(upper,boxY,boxH)=>{
   const boxX=-42,boxW=84;
   const cvs=document.createElement('canvas');
   cvs.width=Math.max(1,Math.ceil(boxW*qScale));
   cvs.height=Math.max(1,Math.ceil(boxH*qScale));
   const oc=cvs.getContext('2d');
   oc.scale(qScale,qScale);oc.translate(-boxX,-boxY);
   oc.textBaseline='middle';oc.textAlign='center';
   oc.font='bold '+(ad?4.32:4.3)+'px Menlo,Consolas,monospace';
   if(flash){oc.shadowBlur=2*(typeof pixel==='number'?pixel:1);oc.shadowColor='#9a5ceb'}
   for(let idx=0;idx<cells.length;idx++){
    const cell=cells[idx];
    if((cell.y<-1)!==upper)continue;
    const glyph=mirror?cell.rev:cell.ch;
    const px=cell.x*k*(mirror?-1:1),py=(cell.y-(ad?0:.6))*3.15*(1-.16*qHurt);
    if(ad&&cell.y>=8){
     oc.fillStyle=black?'#ff6f57':'#e20a21';
     oc.fillText(glyph,px+.5,py);
    }
    oc.fillStyle=flash?WHITE:pal[cell.mat][cell.tone];
    oc.fillText(glyph,px,py);
   }
   return {cvs,boxX,boxY,w:cvs.width/qScale,h:cvs.height/qScale};
  };
  st={upper:makeLayer(true,-48,48),lower:makeLayer(false,-12,64)};
  stampCache.set(key,st);
  return st;
 }
 function small(type,x,y,s,hp,t,face,flash,hurt,black=false){
  const bug=type==='bug',step=bug?(Math.round(Math.sin(t*12))||0):0;
  s*=2;
  const m=c.getTransform(),dprScale=Math.hypot(m.a,m.b)||1;
  const qScale=Math.min(8,Math.max(.5,Math.round(dprScale*s*16)/16));
  const qHurt=Math.round(Math.max(0,Math.min(1,Number(hurt)||0))*20)/20;
  const {upper,lower}=getSmallStamps(type,hp,step,face,flash,qHurt,black,qScale);
  const lift=Math.sin(t*10)*.65;
  at(x,y,s,()=>{
   c.drawImage(lower.cvs,lower.boxX,lower.boxY,lower.w,lower.h);
   c.drawImage(upper.cvs,upper.boxX,upper.boxY+lift,upper.w,upper.h);
  })
 }
 // The entry and death effects use the same glyphs and palette as the actor.
 // Small pairs of slashes open and close in flight like beating wings.
 function flutter(x,y,r,phase,col){
  const wing=Math.sin(phase);
  at(x,y,1,()=>{
   for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.rotate(.32*wing);
    label(wing>0?'\\':'/',-r*.24,-wing*r*.11,r,col,'center',800,mono);
    c.restore()
   }
  })
 }
 function seed(i){const n=Math.sin(i*13.83+4.1)*14636;return n-Math.floor(n)}
 function stream(kind,x,y,s,t,black,alpha=1){
  const ad=kind==='ad',width=ad?16:12;
  // Low frequency gusts carry loose type away from both silhouettes.
  const palette=black?night:paper;
  for(let i=0;i<(black?26:15);i++){
   const u=(seed(i)+t*(.49+.28*seed(i+50)))%1;
   const side=seed(i+41)>.31?1:-1;
   const r=seed(i+19);
   const px=x+side*(width*(.58+.4*r)+u*(9+r*25))*s;
   const py=y+((ad?9:-10)+11*(seed(i+3)-.5)-u*(8+16*r)+3*u*Math.sin(t*4+i))*s;
   const tint=palette[i%6===1?'m':ad?'r':'v'][2+i%2];
   c.save();c.globalAlpha*=alpha*Math.sin(Math.PI*u)*(.7-.35*u);
   if(i%7===0)flutter(px,py,Math.round((3.8+2*r)*s*2)*.5,12*t+i,tint);
   else label(u>.8?'.':'.:x+;=%/'[i%8],px,py,Math.round((3.8+2*r)*s*2)*.5,tint,'center',700,mono);
   c.restore()
  }
 }
 function rise(kind,x0,y0,x1,y1,s,p,black=false){
  const ad=kind==='ad',sign=ad?1:-1;
  c.save();
  const palette=black?night:paper;
  const glyphs=miniature(kind,3,0,false);
  for(let i=0;i<glyphs.length;i++){
   const r=seed(i+9),q=Math.max(0,Math.min(1,(p-.32*seed(i))/.67));
   const u=q*q*(3-2*q),f=Math.sin(q*Math.PI);
   const a=glyphs[i],wing=i%11===0;
   const px=x0*(1-u)+(x1+a.x*1.31*s)*u+sign*f*s*(24+46*r+Math.sin(q*6+i)*9);
   const py=y0*(1-u)+(y1+a.y*1.96*s)*u+(r-.5)*f*s*82;
   c.globalAlpha=Math.min(1,q*7)*(1-q**5);
   const color=palette[a.mat][a.tone];
   if(wing&&q<.91)flutter(px,py,Math.round((6+r*4)*s*2)*.5,i+q*19,color);
   else label(q<.47?'.:;='[i%4]:a.ch,px,py,Math.round((2.65+2.1*f)*s*2)*.5,color,'center',750,mono);
  }
  c.restore()
 }
 function disperse(x,y,s,t,kind,black){
  const ad=kind==='ad',palette=black?night:paper;
  const base=miniature(kind,3,0,false);
  c.save();
  for(let i=0;i<base.length;i++){
   const a=base[i],v=seed(i+47);
   const age=Math.min(1,Math.max(0,(t-seed(i)*.16)/.84));
   const u=1-(1-age)**3;
   const side=a.x>=0?1:-1;
   const spread=side*(9+v*29);
   const drift=u*spread+age*age*(14+v*28);
   const X=x+s*(a.x*1.31+drift+Math.sin(i+age*7)*4*u);
   const Y=y+s*((a.y+(ad?-4:5))*1.97-u*seed(i+73)*31-age*age*41+Math.cos(age*9+i)*7*u);
   const tint=palette[a.mat][a.tone];
   c.globalAlpha=(1-age**1.5)*(.62+v*.38);
   if(i%8===0&&age>.12)flutter(X,Y,Math.round((5+v*3)*s*2)*.5,i+age*22,tint);
   else label(age>.63?'.':age>.33?'+:/.'[i%4]:a.ch,X,Y,Math.round((3+2.8*v)*s*2)*.5,tint,'center',800,mono)
  }
  c.restore()
 }
 function bug(x,y,s,hp,t,face=-1,flash=false,hurt=0,black=false){
  if(!flash)stream('bug',x,y,black?3.16*s:s,t,black,1);
  if(black&&s>=.8)paint('bug',x,y,s,hp,t,face,flash,hurt,true);
  else small('bug',x,y,black?s:s*.3125,hp,t,face,flash,hurt,black)
 }
 function ad(x,y,s,t,hurt=false,black=false){
  stream('ad',x,y,black?3.16*s:s,t,black,.9);
  if(black&&s>=.8)paint('ad',x,y,s,1,t,-1,false,Number(hurt),true);
  else small('ad',x,y,black?s:s*.3125,1,t,-1,false,hurt,black)
 }
 function debris(x,y,s,t,kind,black=false){
  disperse(x,y,s*(black?1.7:1),t,kind,black)
 }
 function text(kind,hp=3){
  const key=kind+'|'+hp;
  let hit=textCache.get(key);
  if(hit===undefined){
   hit=compose(kind,hp,0,false).map(row=>Array.from(row,c=>c?.ch||' ').join('').trimEnd()).join('\n');
   textCache.set(key,hit);
  }
  return hit;
 }
 return {bug,ad,debris,text,miniature,rise,flutter}
})();
