'use strict';
// Phone surfaces follow the game's existing coordinate space. No canvas filters
// or screen readbacks: each pane uses a translucent body and two edge reflections.
const phoneGlass=(()=>{
 const touch=matchMedia('(any-pointer: coarse)');
 const solid=matchMedia('(prefers-reduced-transparency: reduce)');
 const active=()=>Math.min(innerWidth,innerHeight)<=600&&(navigator.maxTouchPoints>0||touch.matches);
 let inset=0;
 function bottom(){return active()?(innerWidth>innerHeight?0:68+inset):0}
 function sync(){
   if(active()){
     const safe=document.createElement('div');
     safe.style.cssText='position:fixed;visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px)';
     document.body.append(safe);inset=parseFloat(getComputedStyle(safe).paddingBottom)||0;safe.remove();
   }
   document.documentElement.classList.toggle('phone-glass',active())}
 sync();window.addEventListener('resize',sync);touch.addEventListener?.('change',sync);
 function pane(g,x,y,w,h,r=h/2,kind='clear'){
   if(w<2||h<2)return;
   const dark=kind==='night',blue=kind==='blue',light=kind==='white';
   const glass=g.createLinearGradient(x,y,x+w*.12,y+h);
   if(solid.matches){
     glass.addColorStop(0,dark?'#263651':blue?'#1473f1':'#f5f9ff');
     glass.addColorStop(1,dark?'#162033':blue?'#075abc':'#e8f0ff');
   }else{
     glass.addColorStop(0,dark?'#7b94be9c':blue?'#7fcaffee':light?'#fffffffa':'#ffffffda');
     glass.addColorStop(.4,dark?'#30466599':blue?'#2284f4ef':light?'#ffffffd9':'#f7fcff89');
     glass.addColorStop(1,dark?'#1e2b49bd':blue?'#0457d9e8':light?'#f6faffdd':'#e6f1ffc2');
   }
   g.save();
   const rim=g.createLinearGradient(x,y,x,y+h);
   rim.addColorStop(0,'#fff');rim.addColorStop(.36,'#ffffff8c');
   rim.addColorStop(.72,dark?'#abbfdf50':'#7798be42');rim.addColorStop(1,'#ffffffd6');
   // Three concentric strokes approximate a tight shadow at retina resolution.
   for(const [d,a] of [[2,'#234b8411'],[1,'#193d6822']]){
     g.strokeStyle=a;g.lineWidth=d+.7;g.beginPath();g.roundRect(x-d*.5,y+d,w+d,h+.5,r+d*.5);g.stroke();
   }
   g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=glass;g.fill();
   g.lineWidth=1.15;g.strokeStyle=rim;g.stroke();
   g.beginPath();g.roundRect(x+1.5,y+1.5,w-3,h-3,Math.max(0,r-1.5));
   g.strokeStyle=dark?'#bbdcff20':'#ffffff68';g.lineWidth=.75;g.stroke();
   g.restore();
 }
 // Translucent ribbons under the search field, painted once per viewport.
 let sheet;
 function sky(g,w,h,scale){
   const width=Math.round(w*scale),height=Math.round(h*scale);
   if(!sheet||sheet.width!==width||sheet.height!==height){
     sheet=document.createElement('canvas');sheet.width=width;sheet.height=height;
     const b=sheet.getContext('2d');b.scale(scale,scale);
     const base=b.createLinearGradient(0,0,w*.42,h);
     base.addColorStop(0,'#cfe6ff');base.addColorStop(.37,'#f2f8ff');
     base.addColorStop(.69,'#ecedff');base.addColorStop(1,'#cbe3fc');
     b.fillStyle=base;b.fillRect(0,0,w,h);
     function glow(x,y,r,color){
       const fill=b.createRadialGradient(x,y,0,x,y,r);fill.addColorStop(0,color);fill.addColorStop(1,color+'00');
       b.fillStyle=fill;b.fillRect(0,0,w,h);
     }
     glow(.05*w,.35*h,.52*h,'#e6ffff');glow(w,.4*h,.4*h,'#f9deee');
     glow(.4*w,.65*h,.44*h,'#fafaff');
     for(const [x,y,tilt,a,bottom] of [[1.13,.51,-.64,'#fefaffb0','#d6bcff25'],[-.3,.87,.32,'#ffffffa8','#87c4fb55'],[.89,1,-.48,'#f2ffffb3','#81adfb60']]){
       b.save();b.translate(x*w,y*h);b.rotate(tilt);
       const fill=b.createLinearGradient(0,-h*.22,0,h*.1);
       fill.addColorStop(0,a);fill.addColorStop(.09,bottom);fill.addColorStop(1,'#effaff00');
       b.beginPath();b.ellipse(0,0,Math.max(w*.8,h*.5),h*.22,0,0,Math.PI*2);
       b.fillStyle=fill;b.fill();b.strokeStyle='#ffffff94';b.lineWidth=1;b.stroke();b.restore();
     }
   }
   g.drawImage(sheet,0,0,w,h);
 }
 function stick(g,r,x,y,pressed,night){
   const tone=night?'night':'clear';
   pane(g,-r,-r,2*r,2*r,r,tone);
   g.save();g.rotate(-Math.PI/4);
   g.beginPath();g.arc(0,0,r-4,Math.PI,Math.PI*1.59);g.lineWidth=1.6;g.strokeStyle='#ffffffbf';g.stroke();g.restore();
   for(let i=0;i<4;i++){
     g.save();g.rotate(i*Math.PI/2);
     g.strokeStyle=night?'#e2edff':'#325781';g.lineWidth=1.8;g.lineCap='round';
     g.beginPath();g.moveTo(-3.5,-r*.73);g.lineTo(0,-r*.82);g.lineTo(3.5,-r*.73);g.stroke();g.restore();
   }
   const rad=r*(pressed?.49:.45);
   pane(g,x*r*.54-rad,y*r*.54-rad,rad*2,rad*2,rad,pressed?'blue':'white');
 }
 function mode(id){if(active()&&document.body.dataset.glass!==id)document.body.dataset.glass=id}
 return {active,pane,sky,stick,mode,bottom};
})();
