'use strict';
// One four-second loop for the news cover, the five collectibles and GIF export.
// Time comes from the game clock so the animation also stops when paused.
function drawGroomingCat(ctx,x,y,w,h,seconds){
 const ink='#422936',orange='#f89b3b',stripe='#c65828',cream='#fff9e9',shade='#f4d7bb',pink='#fa8589';
 const t=seconds%4,tau=2*Math.PI;
 const ease=(a,b)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
 const pulse=(a,b,d)=>ease(a,b)-ease(b,d);
 const surprise=ease(1.18,1.36)-ease(3.42,3.94);
 const jerk=pulse(1.18,1.34,1.54);
 const lick=pulse(.02,.22,.47)+pulse(.49,.69,.94)+pulse(.97,1.15,1.34);
 const glance=ease(2.54,2.81)-ease(3.46,3.92);
 const blink=pulse(2.13,2.20,2.28);
 const breathe=Math.sin(t*tau/2);
 const fill=(d,color,edge=ink,lw=3.5)=>{
  const p=new Path2D(d);
  if(color){ctx.fillStyle=color;ctx.fill(p)}
  if(edge){ctx.lineWidth=lw;ctx.strokeStyle=edge;ctx.stroke(p)}
 };
 const spot=(cx,cy,rx,ry,color,r=0)=>{
  ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,r,0,tau);ctx.fillStyle=color;ctx.fill()
 };
 const stroke=(d,color,width)=>fill(d,null,color,width);
 ctx.save();ctx.translate(x,y);
 ctx.beginPath();ctx.roundRect(0,0,w,h,Math.min(5,h*.085));ctx.clip();
 ctx.translate(w/2,h/2);
 const scale=Math.max(w/320,h/156);
 ctx.scale(scale,scale);ctx.translate(-160,-78);
 ctx.lineJoin='round';ctx.lineCap='round';
 // Afternoon light, warm floor, and a grounding shadow.
 ctx.fillStyle='#ffdfac';ctx.fillRect(0,0,320,156);
 fill('M0 0H114L13 123H0ZM128 0H178L78 123H28ZM295 0H320V120H196Z','#fff0cf',null);
 ctx.fillStyle='#f7bd86';ctx.fillRect(0,117,320,39);
 fill('M0 117H105L29 156H0ZM233 117H320V133L273 156H158Z','#ffda9e',null);
 spot(169,139,110,9,'#df895f');
 spot(153,139,76,6,'#bc6b54');
 // The tail tip follows the base with a delay and snaps up on the double take.
 const flick=9*Math.sin(t*tau/2-.6)+15*jerk+5*glance;
 const tail='M207 125C244 141 274 130 269 '+(102-flick*.4)+'C267 '+(82-flick)+' 250 '+(91-flick)+' 244 '+(81-flick);
 stroke(tail,ink,25);stroke(tail,orange,18);
 ctx.save();ctx.setLineDash([5,17]);ctx.lineDashOffset=-13;ctx.lineCap='butt';stroke(tail,stripe,18);ctx.restore();
 spot(244,81-flick,9,9,cream);
 // Haunch and belly
 const lift=4*surprise+1.4*breathe+3*jerk;
 fill('M96 116 Q89 75 133 '+(62-lift)+' C173 '+(42-lift)+' 229 66 232 114 Q234 142 202 142 H121 Q96 139 96 116Z',orange);
 fill('M212 79Q213 87 199 93Q207 81 204 72ZM226 99Q219 104 207 103Q217 98 222 91Z',stripe,null);
 fill('M113 110Q129 80 162 83Q190 92 196 128Q186 144 137 140Q111 137 113 110Z',cream,null);
 // Two forepaws braced against the floor.
 for(const side of [0,1]){
  ctx.save();ctx.translate(92+side*46,141);ctx.rotate(side?.105:.23);
  fill('M-9 -62 Q-13 -31 -12 -15 C-23 -9 -20 3 -9 3 H5 Q15 3 14 -11 L15 -62',cream);
  fill('M-8 -60 L13 -60 L12 -22 Q2 -29 -10 -23Z',orange,null);
  stroke('M-10 1Q-11 -2 -9 -5M-2 2Q-3 -1 -1 -4','#a37159',1.8);
  ctx.restore()
 }
 const pawX=184+4*lick+2*surprise+3*glance,pawY=86+9*lick-5*jerk+3*glance;
 // Keep the raised hind leg articulated at the hip, under the head.
 fill('M212 115Q216 140 198 141 Q171 145 167 115L'+(pawX-13)+' '+(pawY+1)+'L'+(pawX+12)+' '+(pawY-1)+'Q203 110 212 115Z',cream);
 fill('M177 125Q195 138 210 118Q210 141 188 138Z',shade,null);
 ctx.save();
 const hx=134+4*lick-6*surprise+3*glance;
 const hy=64+6*lick-6*surprise-2.5*jerk+4*glance+breathe;
 ctx.translate(hx,hy);ctx.rotate(-.23-.09*lick+.23*surprise+.09*jerk+.13*glance);
 // Ears flick independently before the eyes turn to the paw.
 for(const dir of [-1,1]){
  ctx.save();ctx.scale(dir,1);ctx.translate(31,-18);
  ctx.rotate(.10-.18*surprise+.26*lick+(dir<0?.36*pulse(1.88,1.97,2.08):.28*pulse(2.35,2.46,2.55)));
  fill('M-18 -7 Q-8 -19 8 -28 Q15 -33 15 -24 Q18 -9 13 9Z',orange);
  fill('M-7 -9L9 -22Q12 -16 8 -4Z',pink,null);
  ctx.restore()
 }
 fill('M-43 -15Q-37 -34 -10 -35Q26 -39 42 -17Q51 -7 51 6L55 11L49 12L53 18L46 19Q39 38 5 39Q-31 41 -46 21L-53 20L-50 14L-56 12L-51 7Q-51 -7 -43 -15Z',orange);
 // Paint across the bases of the ears.
 for(const dir of [-1,1]){
  ctx.save();ctx.scale(dir,1);
  fill('M17 -28L34 -32L43 -12L20 -10Z',orange,null);
  fill('M47 -6L30 1L48 0ZM49 5L32 9L48 12Z',stripe,null);
  ctx.restore()
 }
 fill('M-15 -32Q-12 -23 -7 -21L-9 -33ZM-4 -33Q-2 -18 2 -17Q6 -23 6 -33ZM12 -33L10 -21Q16 -25 19 -32Z',stripe,null);
 const faceX=8*(1-surprise)+5*glance;
 ctx.translate(faceX,3*(1-surprise)+1.8*glance);
 fill('M-36 18Q-33 11 -21 11C-6 11 -9 -8 0 -8S7 10 19 10Q32 10 34 19Q28 32 6 34Q-25 38 -36 18Z',cream,null);
 const eyes=(1-blink)*surprise;
 for(const dir of [-1,1]){
  ctx.save();ctx.scale(dir,1);
  spot(29,15,6,3,'#f68d73');
  if(eyes<.16)stroke('M11 4Q18 11 26 5',ink,3.7);
  else{
   const eyeX=18+dir*4*glance;
   spot(eyeX,4+3*glance,7.8,eyes*(10+jerk),ink);
   spot(eyeX-2*dir,1+3*glance,2.4,2.6*eyes,'#fffef9')
  }
  stroke('M33 12L56 7M33 17L54 21',ink,1.8);
  ctx.restore()
 }
 fill('M-5 11Q0 9 5 11Q4 15 0 16Q-4 15 -5 11Z',ink,null);
 const tongue=lick*(1-surprise)+.32*pulse(1.18,1.34,1.93);
 if(tongue>.015){
  const length=6+17*tongue;
  ctx.save();ctx.translate(1,20);ctx.rotate(-.32-.31*lick);
  fill('M-6 0L-6 '+(length-6)+'a6 6 0 0 0 12 0L6 0',pink,ink,2.3);
  stroke('M0 1V'+(length*.53),'#d55565',1.5);ctx.restore()
 }
 if(surprise>.9&&tongue<.02)spot(0,22,3,3.8,ink);
 else stroke('M-9 19Q-4 23 0 17Q3 23 9 19',ink,2.6);
 ctx.restore();
 // Pink toe beans face the viewer.
 ctx.save();ctx.translate(pawX,pawY);ctx.rotate(-.35-.09*lick+.12*surprise);
 fill('M-13 13Q-21 8 -19 -4Q-18 -14 -11 -14Q-6 -25 2 -20Q9 -23 13 -14Q22 -10 17 3Q16 10 12 14',cream);
 for(const [u,v,r] of [[-12,-6,-.4],[-4,-13,0],[5,-13,.1],[12,-6,.35]])spot(u,v,3,4,pink,r);
 fill('M-9 6C-12 1 -6 1 -4 -3Q0 -9 5 -2C8 1 13 2 9 7Q7 10 0 8Q-7 10 -9 6Z','#eb7880',null);
 ctx.restore();
 const pop=ease(1.19,1.31)-ease(1.81,2.12);
 if(pop>0){
  ctx.save();ctx.translate(193,37);ctx.scale(pop,pop);
  fill('M-7 -4L-4 -23L3 -21L-2 -3ZM3 0L17 -14L21 -8L6 4ZM7 9L22 7L21 13L7 13Z','#e95326',null);
  ctx.restore()
 }
 ctx.restore()
}
