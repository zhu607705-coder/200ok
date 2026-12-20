const pixel=2;
window.renderGuide=shots=>{
  const ink='#17191d',red='#e42432',paper='#f8f7f1',gray='#494b50';
  const cn='"PingFang SC","Heiti SC",sans-serif';
  canvas.width=2400;canvas.height=3600;c.scale(pixel,pixel);
  c.imageSmoothingQuality='high';c.fillStyle=paper;c.fillRect(0,0,1200,1800);
  function txt(t,x,y,size,color=ink,weight=700,align='left',font=cn){
    label(t,x,y,size,color,align,weight,font);
  }
  function key(x,y,t,w=56){
    box(x,y-24+4,w,48,7,ink);
    box(x,y-24,w,48,7,paper,ink,2.7);
    txt(t,x+w/2,y,28,ink,800,'center',t.length===1?mono:cn);
  }
  function section(num,y,title){
    line(60,y,1140,y,ink,2);
    txt(num,60,y+83,41,red,850,'left',mono);
    txt(title,140,y+81,55);
  }
  function actor(id,x,y,s){
    c.drawImage(shots[id],x-87.5*s,y-118.75*s,200*s,180*s);
  }
  // Browser tab and the same custom lettering as the key art.
  line(0,105,50,105,ink,2);
  path('M50 105 Q60 105 60 95 L60 58 Q60 42 76 42 L323 42 Q339 42 339 58 L339 95 Q339 105 349 105 H1200',null,ink,2);
  box(83,66,14,14,0,red);
  txt('玩法指南',115,74,23);
  txt('×',309,74,26,ink,500,'center',mono);txt('+',380,74,27,ink,500,'center',mono);
  txt('04  /  HOW TO PLAY',1140,73,21,ink,700,'right',mono);
  gameTitle('pixel',60,163,1080,ink,red);
  txt('操控字符剑士，穿过网页，追查第二次点击。',600,480,38,ink,620,'center');

  section('01',553,'跳上网页');
  key(63,731,'A');key(134,731,'D');txt('左右移动',212,731,32);
  key(63,815,'空格',127);txt('跳跃',212,815,32);
  // A search field and a tab become two ledges.
  box(496,822,237,55,27,'#fff',ink,2.5);
  icon('search',532,850,25,ink,2.3);
  line(565,839,565,862,red,3);
  box(939,744,201,60,10,'#fff',ink,2.5);
  line(944,744,1135,744,red,5);
  txt('新标签页',955,773,25);txt('×',1111,775,26,gray,500,'center',mono);
  c.save();c.setLineDash([2,14]);c.lineWidth=5;c.lineCap='round';c.strokeStyle=red;
  c.beginPath();c.moveTo(620,809);c.quadraticCurveTo(655,708,733,683);
  c.moveTo(873,680);c.quadraticCurveTo(948,670,1028,720);c.stroke();c.restore();
  path('M1004 723L1037 726L1023 698',null,red,5);
  actor('jump',807,755,2.14);

  section('02',921,'击退小怪');
  key(63,1094,'J');txt('近身挥剑',145,1094,32);
  key(63,1178,'K');txt('远程发射剑波',145,1178,32);
  line(500,1206,1135,1206,ink,3);
  actor('strike',667,1198,2.32);
  headlineMarks.draw('shout',1009,1201,.72,-1,4.23);
  for(let i=0;i<5;i++){
    txt(['!','+','*','·','+'][i],899+Math.sin(i*3.7)*27,1058+i*31,22+i*2,red,800,'center',mono);
  }
  section('03',1274,'点击搭桥');
  txt('在热榜点击「展开全文」，',62,1437,32,ink,600);
  txt('新闻卡片就会变长。',62,1493,32,ink,600);
  txt('踩上去，跳到对面。',62,1549,32,ink,600);
  const x=550,w=575;
  function card(img,y,width){
    c.drawImage(img,x,y,width,124);
    line(x+7,y,x+width-7,y,ink,3);
  }
  card(shots.before,1318,w*shots.before.width/shots.after.width);
  browserPointer.draw(c,'link',849,1413,77,-.16);
  c.save();c.setLineDash([6,7]);line(555,1447,555,1503,gray,2);line(922,1447,922,1503,gray,2);c.restore();
  card(shots.after,1504,w);
  line(923,1481,1116,1481,red,4);
  path('M1099 1469L1119 1481L1099 1493',null,red,4);
  line(924,1504,1119,1504,red,5);
  txt('网页，就是你的关卡。',600,1720,49,red,850,'center');
  return canvas.toDataURL().split(',')[1];
};
