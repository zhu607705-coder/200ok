'use strict';
const pixel=2;
const soft='#abb2c7',base='#11141e',faint='#303544';
const previewPlayer=(()=>{
 const actor={x:854,y:790,px:854,py:790,id:1,face:1,vx:0,vy:0,ground:0,dash:0,land:0,brake:0};
 const mix=lerpPreview,rand=Math.random,mist=[],spray=()=>{};
 let frame=0,clock=0;
 function lerpPreview(x,y,q){return x+(y-x)*q}
 const font=cursorGlyphs.font;
 function label(g,ch,x,y,col){cursorGlyphs.paint(g,ch,x,y,col,true)}
 /* @preview */
 cursorV13.init(actor);
 return t=>{
  const next=Math.floor(t*60);
  if(next!==frame){frame=clock=next;actor.face=Math.sin(t*1.9)<0?-1:1;cursorV13.step(actor)}
  cursorV13.render(c,actor,1,false,.98)
 }
})();
let inspect=false;
function sheet(t){
 const z=inspect?1:.625;
 const open=Math.max(0,Math.min(1,(t-.06)/.84));
 c.setTransform(2,0,0,2,0,0);
 box(0,0,1440,900,0,base);
 label('200',62,58,28,WHITE,'left',900,mono);
 label('OK',121,58,28,'#82e5c4','left',900,mono);
 label(' /  小怪图鉴',172,58,21,'#c9cddd','left',650);
 label('热榜小怪图鉴  →',1145,58,18,'#9bf4db','right',650);
 box(1180,34,195,48,7,'#222837','#41475b');
 label(inspect?'−  恢复缩小版':'+  放大查看细节',1277,58,16,'#9bf4db','center',600);
 line(62,102,1378,102,faint);
 for(let j=0;j<2;j++){
  const x=64+j*688,color=j?'#ff8675':'#bb99ff';
  label(j?'02':'01',x,153,22,color,'left',800,mono);
  label(j?'尖刺广告小弹窗':'卡顿杂点小虫',x+50,153,28,'#f3f4fa','left',740);
  label(j?'低空悬浮  /  一击破碎':'地面游荡  /  三刀清除',x+616,153,16,soft,'right',500);
  if(open<1)pests.rise(j?'ad':'bug',x+308,181,x+308,270,2.75,open,true);
  c.save();c.globalAlpha=Math.min(1,Math.max(0,(open-.75)*4));
  if(!j){
   pests.bug(x+310+Math.sin(t)*8,285+80*z,2.235*z,3,t,-1,false,0,true);
   label('三节甲壳',x+87,242,15,color);
   label('受击脱落',x+87,267,14,soft);
   label(inspect?'---+':'----------+',x+(inspect?165:202),inspect?245:268,14,color,'center',600,mono);
   label('错帧残影',x+535,313,15,color);
   label('~ : .',x+532,340,14,soft,'center',500,mono)
  }else{
   pests.ad(x+305,278-62*z+Math.sin(t*3)*5,1.99*z,t,false,true);
   label('青色顶沿',x+91,219,15,'#80f2d2');
   label('下劈借力',x+91,243,14,soft);
   label(inspect?'----->':'---------->',x+(inspect?177:199),inspect?219:256,14,'#80f2d2','center',600,mono);
   label('红色尖刺',x+530,325,15,color);
   label('接触受伤',x+530,351,14,soft);
   label(inspect?'<-----':'<----------',x+(inspect?437:412),inspect?325:302,14,color,'center',600,mono)
  }
  c.restore();
  const captions=j?['悬停诱导','下劈命中','碎片消散']:['三节满甲','受击掉甲','残血闪烁'];
  for(let i=0;i<3;i++){
   const dx=x+101+i*206;
   if(i)line(dx-102,408,dx-102,519,faint);
   if(!j)pests.bug(dx,445+38*z,1.11*z,3-i,t+(i===2?t:0),-1,false,i===1?.8:0,true);
   else if(i===2)pests.debris(dx,459,.97*z,.28+.45*((t*.7)%1),'ad',true);
   else {
    pests.ad(dx,445-29*z,.94*z,t,i===1,true);
    if(i===1)pests.debris(dx,445-15*z,.72*z,.28,'ad',true);
   }
   label(captions[i],dx,515,16,soft,'center',520)
  }
  line(x,554,x+616,554,faint);
  label(j?'空中 S + 攻击':'J  /  鼠标左键',x,596,18,color,'left',700);
  label(j?'避开侧刺，从上方击碎弹窗。':'每刀击落一节甲壳，填入一格缓存。',x+(j?146:166),596,17,'#e6e8ef','left',500)
 }
 line(720,135,720,620,faint);
 box(58,655,1324,185,12,'#1a1d2b');
 label('正义的群殴',92,711,25,'#f0efff','left',750);
 label('三波出场  /  双虫巡逻',92,753,16,soft,'left',500);
 label('进入试玩   →',92,797,16,'#9ffae2','left',650);
 for(const sign of [-1,1]){
  const x=854+sign*(204+121*Math.cos(1.5*t)+170*(1-open));
  pests.bug(x,787,1.34*z*1.3,3,t,Math.sign(-sign*Math.sin(1.5*t))||1,false,0,true)
 }
 previewPlayer(t);
 label('- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -',854,806,15,'#575374','center',400,mono)
}
const onMarks=()=>location.hash!=='#tutorial';
let first=null;
function animate(now){if(first===null)first=now;(onMarks()?markSheet.draw:sheet)((now-first)/1000);requestAnimationFrame(animate)}
canvas.onclick=e=>{
 if(onMarks())return markSheet.click(e);
 const x=1440*e.offsetX/canvas.clientWidth,y=900*e.offsetY/canvas.clientHeight;
 if(x>960&&x<1164&&y>25&&y<92){location.hash='marks';return}
 if(e.offsetY/canvas.clientHeight<=.71){inspect=!inspect;return}
 if(e.offsetY/canvas.clientHeight>.71)location.href='序章·输入框劫持.html#swarm'};
canvas.onpointermove=e=>onMarks()?markSheet.point(e):browserPointer.set(canvas,'link');
requestAnimationFrame(animate);
