'use strict';
// Local game ability. It never touches the browser profile or its history.
const incognito=(()=>{
 const allowed=()=>level.stage==='combat'||level.stage==='approach';
 const active=()=>allowed()&&level.hatTicks>0;
 const safe=()=>active()&&level.picked;
 function button(){
  const {dy}=toolbar();
  return {x:W-(layout.narrow?64:120),y:dy-14,w:layout.narrow?30:86,h:28}
 }
 function press(x,y){
  if(!allowed()||!inRect(x,y,button()))return false;
  if(active()){level.hatTicks=0;level.picked=false;hint('已关闭无痕插件');return true}
  if(level.coolHat){hint('插件恢复中，还需 '+Math.ceil(level.coolHat/60)+' 秒');return true}
  level.hatTicks=360;level.picked=false;level.intro=1;level.flight=0;
  hint('无头浏览器上线！穿过小虫，偷走广告的关闭键。',135);
  tone(430,900,.14);dispatch('plugin-start',{name:'headless'});return true
 }
 function step(){
  const L=level;
  if(L.coolHat)L.coolHat--;
  if(!L.hatTicks)return;
  if(!allowed()){L.hatTicks=0;L.picked=false;return}
  if(L.stage==='combat'&&L.age>=30){
   L.flight++;
   if(L.flight===24&&L.ad.alive){
    L.picked=true;clickSound();burst(L.ad.x,L.ad.y,'#047e84');
    hint('偷到 [x]！尖刺收起，跳到上方再下劈。',108);
    dispatch('plugin-steal',{target:'ad'})
   }
   if(--L.hatTicks===0){L.coolHat=180;L.picked=false;hint('插件到期，注意红刺。',62)}
  }
 }
 function drawButton(){
  if(!allowed())return;
  const b=button(),on=active(),tint=on?'#97ffe0':WHITE;
  box(b.x,b.y,b.w,b.h,14,level.coolHat?'#717787':'#343541');
  at(b.x+15,b.y+14,.77,()=>{
   path('M-9 -3L-6 -11L0 -9L6 -11L9 -3Z',tint);line(-12,-1,12,-1,tint,2);
   for(const dx of [-6,6]){c.beginPath();c.arc(dx,6,4,0,TAU);c.strokeStyle=tint;c.lineWidth=2;c.stroke()}
   line(-2,5,2,5,tint,1.5)
  });
  if(!layout.narrow)label(on?'无头 '+Math.ceil(level.hatTicks/60)+'s':level.coolHat?'恢复中':'无痕插件',b.x+30,b.y+14,12,tint,'left',600);
  if(on)box(b.x+4,b.y+26,(b.w-8)*level.hatTicks/360,2,1,'#43d2b1')
 }
 function render(s){
  if(!active()){tabCursor.render(c,s);return}
  const p=player,L=level;
  const lineY=p.y-44*s,baseY=p.y-58*s;
  c.save();c.beginPath();c.rect(0,lineY,W,H);c.clip();tabCursor.render(c,s);c.restore();
  const ready=L.flight>=24;
  const q=smooth(L.flight/24)*smooth(L.hatTicks/24);
  const x=lerp(p.x,L.ad.x+17*s,q),y=lerp(baseY-14*s,L.ad.y-25*s,q)-Math.sin(q*Math.PI)*65*s;
  c.save();c.translate(x-p.x,y-baseY);c.beginPath();c.rect(p.x-25*s,p.y-84*s,50*s,40*s);c.clip();tabCursor.render(c,s);c.restore();
  if(ready&&safe())label('[x]',x+21*s,y-12*s,13*s,teal,'center',800,mono);
  else if(layout.narrow)label('无头浏览器',x,y-22*s,11,teal,'center',600)
 }
 return {active,safe,step,render,press,drawButton,allowed,button}
})();
