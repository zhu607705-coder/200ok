'use strict';
// The owning arena supplies the hit test. Only simulation ticks advance this
// move, so a hit stop or a paused tab freezes the sword and its afterimage.
const iaido=(()=>{
 let single=false,owner=null;
 // One loadout throughout the current playthrough. No local storage or
 // cross-tab side effects. Editors and Ctrl+V keep their original shortcuts.
 const button=document.createElement('button');
 button.id='weapon-switch';button.type='button';
 button.setAttribute('aria-keyshortcuts','V');
 const style=document.createElement('style');
 style.textContent=`
 #weapon-switch{position:fixed;top:6px;right:151px;z-index:36;height:29px;min-width:74px;padding:0 7px;
  display:inline-flex;align-items:center;justify-content:center;gap:4px;cursor:pointer;touch-action:manipulation;
  border:1px solid #c1cee3;border-radius:8px;background:#f8fbff;color:#24334a;font:650 12px system-ui,sans-serif;white-space:nowrap}
 #field header #weapon-switch{position:static;min-width:0;height:2.5cqw;padding:0 .3cqw;font-size:1.15cqw}
 #field header #weapon-switch svg{width:1.6cqw;height:1.6cqw}
 #field header #weapon-switch kbd{display:none}
 #weapon-switch:hover{background:#fff} #weapon-switch:focus-visible{outline:2px solid #2469de}
 #weapon-switch svg{width:19px;height:19px} #weapon-switch kbd{font:600 10px monospace;color:#637086}
 #weapon-switch[aria-pressed=true]{border-color:#deab70;background:#fff4db;color:#773913}
 #run-hud header #weapon-switch{display:inline-flex;position:static;flex:none;z-index:auto;pointer-events:auto}
 #run-hud.short-bar #weapon-switch{height:25px}
 body:has(#sites:not([hidden])):not(:has(.news-actor))> #weapon-switch:not(.combat-active){display:none}
 @media(max-width:760px),(max-height:500px){
  body>#weapon-switch{top:auto;bottom:84px;right:9px}
  #weapon-switch,#run-hud header #weapon-switch{min-width:54px;padding:0 4px;gap:2px;font-size:11px}
  #weapon-switch kbd{display:none}
 }
 `;
 document.head.append(style);
 function paint(){
  const title=single?'单刀居合 · 按住近战蓄力，点击切换双刀':'双刀连斩 · 点击切换至单刀居合';
  button.title=title+'（V）';button.setAttribute('aria-label',title);
  button.setAttribute('aria-pressed',String(single));
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+
   (single?'<path stroke="#3d2832" d="M3 18L15 8M3 20l13-10M13 7l5 6"/><path stroke="#ce6011" d="M16 9l5-5"/>':
   '<path stroke="#bb5605" d="M3 3l18 18M14 20l6-6"/><path stroke="#a91f3c" d="M21 3L3 21m1-7 6 6"/>')+
   '</svg>'+(single?'居合':'双刀')+'<kbd>V</kbd>';
 }
 function toggle(){
  cancel(owner);single=!single;paint();button.blur()
 }
 function mount(header,standalone=false){
  button.classList.toggle("combat-active",standalone);
  if(header)header.insertBefore(button,header.querySelector('[data-run=restart]'));
  else document.body.append(button)
 }
 button.addEventListener('pointerdown',e=>e.stopPropagation());
 button.addEventListener('click',e=>{e.stopPropagation();toggle()});
 window.addEventListener('keydown',e=>{
  if(e.code!=='KeyV'||e.repeat||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||
     e.target.closest?.('input,textarea,select,[contenteditable=true],dialog'))return;
  if(!button.getClientRects().length)return;
  e.preventDefault();e.stopImmediatePropagation();toggle()
 },true);
 paint();mount();
 const mono='Consolas,"SF Mono",Menlo,monospace';
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const fullAt=42,finish=23;
 function begin(p,face=p.face){
  if(!single)return false;
  if(p.iai?.phase==='cut')cancel(p);
  if(p.iai||p.stun>0||p.dive||p.diving)return false;
  if(owner&&owner!==p)cancel(owner);
  owner=p;p.face=face;
  p.iai={phase:'hold',age:0,face,power:0};
  return true
 }
 function cancel(p){if(p)p.iai=null;if(p===owner)owner=null}
 function tick(p,sound){
  const m=p?.iai;if(!m)return;
  if(p.stun>0||p.dive||p.diving){cancel(p);return}
  m.age++;
  if(m.phase!=='cut')p.face=m.face;
  if(m.phase==='hold'){
   m.power=Math.min(1,m.age/fullAt);
   if(m.age===fullAt){
    m.phase='ready';sound(1150,1830,.09);sound(2050,2640,.08,.045)
   }
  }else if(m.phase==='cut'&&m.age>=finish)cancel(p);
 }
 function release(p,sound){
  const m=p?.iai;
  if(!m||m.phase==='cut')return false;
  if(m.age<12){cancel(p);return true}
  m.phase='cut';m.age=0;p.face=m.face;
  sound(1370,119,.145);if(m.power===1)sound(274,52,.17,.036);
  return true
 }
 function bonus(p){
  const m=p.iai;
  return m?.phase==='cut'&&m.age<=11?m.power:0
 }
 function draw(g,p,s,time,night){
  const m=p.iai,cut=m.phase==='cut',power=m.power,age=m.age;
  const ready=power===1;
  const dark=night?'#ffd2ae':'#261526',red=night?'#ff4251':'#ca1232',gold=night?'#ffda33':'#eb8407';
  const sat=v=>Math.max(0,Math.min(1,v));
  const drawOut=cut?sat(age/4):0,returning=cut?sat((age-12)/10):0;
  const extension=drawOut*(1-returning),quiet=calm.matches;
  g.save();g.translate(p.x,p.y);g.scale(m.face*s,s);
  const opacity=g.globalAlpha;
  g.textAlign='center';g.textBaseline='middle';
  function mark(ch,x,y,color,size,alpha=1){
   g.globalAlpha=opacity*alpha;g.font='900 '+size+'px '+mono;g.fillStyle=color;g.fillText(ch,x,y)
  }
  const hand=5+extension*17,waist=-28+power*4-extension*6;
  // Lacquered scabbard, gold fittings and a red binding at the mouth.
  g.save();g.translate(3,waist);g.rotate(-.30+.13*extension);
  for(let i=0;i<15;i++){
   const x=-3.28*i;
   mark(i===14?'<':i===1||i===12?'H':'%#MW'[i%4],x,0,i===1||i===12?gold:dark,8);
   if(i>1)mark('=:+/'[i%4],x,3,i%5?red:dark,6)
  }
  mark(']',0,0,ready?gold:red,14);
  if(!cut||extension<.15){
   mark('X#X',9,0,dark,8);mark('+',17,0,gold,9)
  }
  g.restore();
  if(!cut){
   const n=quiet?3:12;
   for(let i=0;i<n;i++){
    const u=(i*.618+(quiet?0:time*1.8))%1,a=i*2.4+u*.52;
    const r=4+u*u*(19+37*power);
    mark('+:/=x*'[i%6],4+Math.cos(a)*r,waist+Math.sin(a)*r*.62,i%3===0?dark:ready?gold:red,6+3*power,(1-u)*(.35+.65*power))
   }
   g.save();g.translate(4,waist);g.rotate(-.31);
   g.globalAlpha=opacity;
   g.fillStyle=ready?gold:red;g.fillRect(-44,-3,44*power,1.9);
   g.restore();
   if(ready){
    const flash=quiet?0:Math.max(0,1-(age-fullAt)/12);
    mark('*',4,waist,gold,16+flash*10);
    for(const d of [-1,1])for(let j=1;j<=6;j++)
     mark('-',4+d*j*5,waist,gold,9,(1-j/7)*(.42+flash*.58))
   }
  }else{
   // A single horizontal cut. Its reach grows with the actual stored charge.
   const reach=85+power*63;
   const fade=1-sat((age-5)/12);
   const end=reach*sat((age+.5)/3);
   if(fade>0){
    g.save();g.translate(0,waist);g.rotate(-.115);
    const width=(3+power*5)*fade;
    const color=ready?'#ffb62c':'#f72742';
    // Long ink stroke that tapers to the actual tip. No flash over the HUD.
    const stroke=(x0,x1,y,r,fill,alpha)=>{
      const l=x1-x0;
      g.globalAlpha=opacity*alpha*fade;g.fillStyle=fill;
      g.beginPath();g.moveTo(x0,y);
      g.quadraticCurveTo(x0+l*.35,y-r*1.4,x1,y-r*.25);
      g.lineTo(x1+3,y-r*.68);g.lineTo(x1,y+.4);
      g.quadraticCurveTo(x0+l*.67,y+r,x0,y);g.fill();
    };
    if(!quiet){
      stroke(-48,end+3,2,width*2.4,color,.16);
      stroke(-37,end*.79,-width*1.15,1.6,color,.9);
      stroke(15,end*.89,width*.92,1.2,night?'#ffedaa':'#912332',.9);
      stroke(-24,end*.56,width*1.35,1.5,'#ed3036',.83);
    }
    stroke(-24,end,0,width*1.2,night?'#ffe7ae':'#281725',1);
    stroke(-10,end,0,width*.84,ready?'#fc3526':color,1);
    stroke(0,end,-.3,width*.45,ready?'#ffbe2f':'#ff7951',1);
    stroke(6,end,0,width*.18,'#fffcea',1);
    if(!quiet){
      for(let i=0;i<12;i++){
        const v=(i+.4)/12;
        const k=i%2===0?1:-1;
        const y=k*(width+(i*7%13)+(1-fade)*11);
        mark('/·+=*'[i%5],end*v,y,i%3===0?dark:color,6+(i%3),fade*.86);
      }
      const flash=sat(1-Math.abs(age-4)/7);
      g.translate(end-2,0);g.rotate(-.77);
      g.scale(flash,flash);g.globalAlpha=opacity*fade;
      g.fillStyle=color;g.fill(new Path2D('M-24 0L-3 -2L0 -18L3 -2L24 0L3 2L0 18L-3 2Z'));
      g.fillStyle='#fffde0';g.fill(new Path2D('M-15 0L0 -2L15 0L0 2Z'));
    }
    g.restore();
   }
   if(extension>.12){
    g.save();g.globalAlpha=opacity;g.translate(hand,waist);g.rotate(-.10-.84*returning);
    const sword=typeof asciiSword==="function"?asciiSword:cursorV13.sword;
    sword(12+54*extension,time,{ctx:g,attack:true,night,back:ready});g.restore()
   }
   if(age>=19)mark('+',4,waist,gold,14,(finish-age)/4);
  }
  g.restore()
 }
 // Single blades resolve on release. Normal attacks and all directional
 // moves remain on the arena's original press/hold path.
 function bind(g){
  const actor=g.p,act=g.act,stop=g.release;
  let raise=false,lower=false,holding=false;
  g.release=()=>{raise=lower=holding=false;cancel(actor);stop.call(g)};
  g.act=(key,down=true,point)=>{
   if(key==='up')raise=down;
   if(key==='down')lower=down;
   if(down&&['wave','dash','guard','up','down','plunge','use','switch','ultimate'].includes(key))cancel(actor);
   if(key==='blade'){
    if(!down&&holding){
     holding=false;
     const face=actor.iai?.face;
     if(release(actor,tone)){
      const aim={x:actor.x+face*145,y:actor.y-30-(g.camY||0)};
      act.call(g,'blade',true,aim);act.call(g,'blade',false);
     }
     return
    }
    if(down&&single&&!raise&&!lower&&!g.trial?.blocking&&!g.trial?.cinematic&&!actor.dive){
     if(holding)return;
     holding=true;g.begin?.();
     begin(actor,point&&Math.abs(point.x-actor.x)>6?Math.sign(point.x-actor.x):actor.face);
     return
    }
   }
   return act.call(g,key,down,point)
  };
  g.stepIaido=()=>{
   if(!actor.iai)return;
   if(actor.hurt>0||actor.burst>0||actor.hp<=0||g.trial?.cinematic||g.drive){cancel(actor);return}
   tick(actor,tone)
  }
 }
 function shown(m){return single&&m&&(m.phase==='cut'||m.age>=5)}
 function sheath(g,p,s,face,night){
  g.save();g.translate(p.x+face*2*s,p.y-27*s);g.scale(face*s,s);g.rotate(-.31);
  g.textAlign='center';g.textBaseline='middle';g.font='900 8px Consolas,monospace';
  for(let i=0;i<15;i++){
   g.fillStyle=i===1||i===12?'#ef9823':night?'#ffdfbf':'#341b2c';
   g.fillText(i===14?'<':i===1||i===12?'H':'%#MW'[i%4],-3.28*i,0);
   if(i>1){g.fillStyle='#df203e';g.fillText('=:+/'[i%4],-3.28*i,3)}
  }
  g.restore()
 }
 return {begin,cancel,tick,release,bonus,draw,shown,bind,mount,sheath,get single(){return single},get weapon(){return single?'iaido':'dual'}}
})();
