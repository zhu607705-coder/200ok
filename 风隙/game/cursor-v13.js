'use strict';
const cursorV13=(()=>{
// Code 200 OK · Cursor v13 · Canvas 2D · No runtime dependencies.


const glyphs = " .:;+=#@";
// A rounded front meets a fuller rear contour.
const crown = [[-3.4,-3.6],[-1.25,-4.25],[.75,-4.0],[2.55,-3.05],[3.75,-1.65],[4.05,.15],[3.5,1.7],[2.1,3.0],[-.1,3.55],[-2.5,3.0],[-4.1,1.75],[-4.75,.3],[-4.65,-1.7]];
const cloakApex = [1.7,-9];
const idlePose = { base:19, lean:0, quarterView:true, steps:[[[-2,22],[-2,24]], [[2,22],[2,24]]] };
const idleWind = Array.from({ length:12 }, (_, index) => {
  const phase = index / 12 * Math.PI * 2;
  const wave = (1 - Math.cos(phase)) / 2;
  return { ...idlePose, spread:-2.1 + wave * .7, lift:-3.1 + wave * .65 };
});
const dashPose = {
  base:18, lean:8, sway:3.4, compression:.75,
  steps:[[[-3,20],[-6,21]], [[-4,18],[-7,19]]]
};
const poses = {
  idle: idleWind,
  run: [
    { base:19, lean:3.7, sway:.6, spread:1.5, lift:.25, running:true, steps:[[[0,22],[-1,24]], [[-4,21],[-8,23]]] },
    { base:18, lean:3.7, sway:1.8, spread:3.4, lift:.55, running:true, steps:[[[-3,21],[-6,24]], [[-4,19],[-4,21]]] },
    { base:19, lean:3.7, sway:.6, spread:1.5, lift:.25, running:true, steps:[[[-4,21],[-8,23]], [[0,22],[-1,24]]] },
    { base:18, lean:3.7, sway:1.8, spread:3.4, lift:.55, running:true, steps:[[[-4,19],[-4,21]], [[-3,21],[-6,24]]] }
  ],
  brake: [
    { base:19, lean:-3, spread:.1, lift:1.2, steps:[[[3,22],[5,24]], [[1,22],[3,24]]] }
  ],
  jump: [
    { base:18, lean:2, spread:2.3, lift:2.7, steps:[[[3,19],[2,22]], [[-3,19],[-4,21]]] }
  ],
  fall: [
    { base:19, lean:0, spread:1, lift:3.7, steps:[[[2,21],[3,24]], [[-2,21],[-3,23]]] }
  ],
  dash: [
    { ...dashPose, spread:4.2, lift:3.2 },
    { ...dashPose, spread:6.8, lift:4.3 },
    { ...dashPose, spread:5.8, lift:3.65 }
  ],
  // Anticipation, contact, follow-through. Air cuts get their own feet and
  // weight distribution instead of planting a foot in empty space.
  slash1: [
    // Windup: coil back low
    { base:19.8, lean:-2.8, sway:1.4, spread:3.0, lift:1.4, compression:.91,
      steps:[[[2,21],[4,24]], [[-4,21],[-7,24]]] },
    // Strike: aggressive forward lunge, deep crouch, cape whipping behind
    { base:20.8, lean:9.4, sway:4.2, spread:8.2, lift:3.6, compression:.78, running:true,
      steps:[[[5,21],[9,24]], [[-6,20],[-11,23]]] },
    // Follow-through: settled forward blade stance
    { base:20.0, lean:5.6, sway:2.2, spread:5.2, lift:2.0, compression:.87,
      steps:[[[4,21],[7,24]], [[-5,21],[-9,24]]] }
  ],
  slash2: [
    // Backhand coil: dropped shoulder
    { base:20.2, lean:4.5, sway:1.6, spread:3.6, lift:.8, compression:.88,
      steps:[[[4,22],[6,24]], [[-4,21],[-8,24]]] },
    // Backhand upward sweep: crisp lean-back counter twist
    { base:18.4, lean:-4.4, sway:3.6, spread:7.4, lift:4.2, compression:.96,
      steps:[[[5,20],[7,24]], [[-3,21],[-6,24]]] },
    // Recovery
    { base:19.2, lean:2.2, sway:1.4, spread:3.8, lift:1.8, compression:.94,
      steps:[[[3,21],[4,24]], [[-3,21],[-5,24]]] }
  ],
  slashUp: [
    // Crouch spring
    { base:20.2, lean:1.5, sway:1.2, spread:3.2, lift:.2, compression:.86,
      steps:[[[2,21],[3,24]], [[-3,21],[-5,24]]] },
    // Skyward rising uppercut: tall arch back, cape flung downward
    { base:16.6, lean:-5.0, sway:3.4, spread:5.6, lift:-2.2, compression:1.09,
      steps:[[[4,19],[5,23]], [[-2,20],[-4,24]]] },
    // High follow-through
    { base:17.8, lean:-2.2, sway:2.0, spread:3.4, lift:.6, compression:1.02,
      steps:[[[3,20],[3,23]], [[-2,20],[-3,23]]] }
  ],
  slashDown: [
    // Midair dive-pogo tuck: compact downward spike, cape flared upward
    { base:17.4, lean:6.0, sway:3.8, spread:7.2, lift:6.0, compression:.80,
      steps:[[[-2,19],[-5,21]], [[-5,17],[-8,19]]] },
    { base:18.0, lean:4.4, sway:2.6, spread:5.8, lift:5.0, compression:.85,
      steps:[[[-1,19],[-3,22]], [[-4,18],[-6,21]]] }
  ],
  castWave: [
    // Braced palm/blade thrust with slight backward recoil
    { base:19.8, lean:-3.4, sway:2.8, spread:6.2, lift:2.4, compression:.90,
      steps:[[[4,21],[7,24]], [[-4,21],[-8,24]]] },
    { base:19.4, lean:3.8, sway:1.8, spread:4.4, lift:1.4, compression:.93,
      steps:[[[3,21],[5,24]], [[-4,21],[-7,24]]] }
  ],
  slashAir: [
    {base:17.6,lean:-3.5,sway:1.7,compression:.94,spread:2,lift:.5,steps:[[[4,17],[3,21]],[[-3,19],[-7,18]]]},
    {base:17.1,lean:7.4,sway:3.6,compression:.86,spread:7,lift:3,steps:[[[6,18],[3,21]],[[-5,19],[-10,17]]]},
    {base:18.5,lean:5,sway:2.1,compression:.87,spread:5,lift:5,steps:[[[5,19],[7,22]],[[-4,20],[-8,19]]]}
  ],
  slashAir2: [
    {base:18.9,lean:5.3,sway:1,compression:.80,spread:3,lift:4,steps:[[[4,20],[6,23]],[[-6,19],[-7,17]]]},
    {base:17,lean:-5.8,sway:2.6,compression:.98,spread:6,lift:1,steps:[[[6,17],[8,21]],[[-3,21],[-6,21]]]},
    {base:18,lean:-2,sway:1.4,compression:1.01,spread:4,lift:0,steps:[[[4,18],[3,22]],[[-3,21],[-6,22]]]}
  ],
  vault: [
    {base:19,lean:3,sway:1,compression:.81,spread:3,lift:5,steps:[[[3,18],[5,21]],[[-4,18],[-6,17]]]},
    {base:17,lean:-4,sway:2.4,compression:1.06,spread:5,lift:-4,steps:[[[5,17],[4,20]],[[-4,20],[-7,23]]]},
    {base:17,lean:-2,sway:.7,compression:1.01,spread:4,lift:-1,steps:[[[4,18],[3,21]],[[-4,20],[-6,22]]]}
  ],
  airCast: [
    {base:17,lean:-4,sway:1.8,compression:.91,spread:4,lift:2,steps:[[[3,18],[5,21]],[[-4,18],[-5,21]]]},
    {base:17,lean:4,sway:3.2,compression:.9,spread:6,lift:2,steps:[[[4,18],[2,21]],[[-4,19],[-8,18]]]},
    {base:18,lean:-2,sway:.6,compression:.95,spread:4,lift:2,steps:[[[3,18],[4,22]],[[-3,20],[-5,21]]]}
  ],
  apex: [{base:17,lean:1.8,sway:.6,spread:4,lift:1,steps:[[[4,17],[3,21]],[[-4,19],[-7,18]]]}],
  windup: [
    {base:19,lean:-1,sway:.4,compression:.96,spread:2,lift:.6,steps:[[[2,21],[4,24]],[[-3,21],[-5,24]]]},
    {base:19.8,lean:-3,sway:1.4,compression:.92,spread:3,lift:1.2,steps:[[[3,21],[5,24]],[[-4,21],[-6,24]]]},
    {base:20.5,lean:-4.8,sway:2.2,compression:.87,spread:5,lift:2.7,steps:[[[4,21],[6,24]],[[-5,21],[-8,24]]]}
  ],
  brace:[{base:20.9,lean:4.4,sway:1,compression:.78,spread:4,lift:2,steps:[[[4,21],[3,24]],[[-4,22],[-6,24]]]}],
  // Three separate silhouettes on impact: fold, recoil, plant a foot.
  flinch:[
    {base:20.2,lean:4.8,sway:1.2,compression:.70,spread:5,lift:2,steps:[[[4,21],[6,24]],[[-3,20],[-4,23]]]},
    {base:18.4,lean:-8,sway:2,compression:.90,spread:2,lift:5,steps:[[[5,19],[7,22]],[[-2,21],[-6,24]]]},
    {base:20.3,lean:-3.7,sway:1.4,compression:.81,spread:3,lift:1,steps:[[[4,21],[7,24]],[[-3,21],[-6,24]]]}
  ],
  tumble:[
    {base:17,lean:-9,sway:1,compression:.77,spread:4,lift:2,steps:[[[6,18],[7,22]],[[3,19],[1,22]]]},
    {base:18,lean:-4,sway:1,compression:.91,spread:4,lift:4,steps:[[[4,20],[8,22]],[[-1,20],[-3,23]]]}
  ],
  pursue:[
    {base:20,lean:7,sway:3,compression:.8,spread:6,lift:1,running:true,steps:[[[5,21],[7,24]],[[-5,21],[-10,22]]]},
    {base:18,lean:6,sway:2,compression:.87,spread:5,lift:2,running:true,steps:[[[2,21],[-2,24]],[[-3,19],[-8,17]]]},
    {base:20,lean:7,sway:3,compression:.8,spread:6,lift:1,running:true,steps:[[[-5,21],[-10,22]],[[5,21],[7,24]]]},
    {base:18,lean:6,sway:2,compression:.87,spread:5,lift:2,running:true,steps:[[[-3,19],[-8,17]],[[2,21],[-2,24]]]}
  ]
};
// Sample the joints before rasterizing the glyphs. Only the short strike
// clips are tweened. Reuse the samples for both fighters and every replay.
function between(a,b,t){
 const out={};
 const mix=(v,w,u)=>v+(w-v)*u;
 for(const key of ['base','lean','sway','compression','spread','lift']){
  const fallback=key==='compression'?1:0;
  out[key]=mix(a[key]??fallback,b[key]??fallback,t);
 }
 out.steps=a.steps.map((leg,i)=>leg.map((joint,j)=>joint.map((v,k)=>mix(v,b.steps[i][j][k],t))));
 return out;
}
for(const key of ['slash1','slash2','slashUp','slashAir','slashAir2','vault','castWave','airCast']){
 const [pull,contact,finish=poses.idle[0]]=poses[key];
 const rest=['slashAir','slashAir2','vault','airCast'].includes(key)?poses.fall[0]:poses.idle[0];
 poses[key]=[pull,between(pull,contact,.43),contact,between(contact,finish,.29),finish,
  between(finish,rest,.22),between(finish,rest,.56),between(finish,rest,.84)];
}
poses.slashDown=[
 {base:16.6,lean:2.4,sway:2.8,compression:.72,spread:5,lift:4,steps:[[[4,16],[3,19]],[[-5,17],[-7,16]]]},
 ...poses.slashDown,
 {base:17.2,lean:1.7,sway:1.4,compression:.91,spread:5,lift:7,steps:[[[1,20],[-1,22]],[[-4,18],[-6,16]]]}
];

function dashFrameAt(remaining) {
  if (remaining > .105) return 0;
  return remaining > .05 ? 1 : 2;
}

function cloakOutline({ lean, compression, spread, lift, running }) {
  const corners = running ? [
    cloakApex, [5,1], [3.1,2.1],
    [-10.1 - spread,-2.7 - lift], [-8.7 - spread,-3.7 - lift]
  ] : [
    cloakApex, [4.25,-5.4], [5,1], [3.1,2.1], [-2.7,1.4],
    [-8.3 - spread,-1.1 - lift * .65], [-11.2 - spread,-4.1 - lift],
    [-6.5 - spread * .37,-4.5 - lift * .4], [-2.1,-7.1], [.1,-8.6]
  ];
  return corners.map(([x,y]) => [x - y / 13 * lean, y * compression]);
}

const cellKey=(x,y)=>(x+64)*131072+Math.round((y+64)*1024);
function drawSegment(a, b, radius, shade, grid) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  for (let y = Math.floor(Math.min(a[1], b[1]) - radius); y <= Math.ceil(Math.max(a[1], b[1]) + radius); y++) {
    for (let x = Math.floor(Math.min(a[0], b[0]) - radius); x <= Math.ceil(Math.max(a[0], b[0]) + radius); x++) {
      const t = lengthSquared ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / lengthSquared)) : 0;
      if (Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) <= radius) grid.set(cellKey(x, y), {x,y,shade});
    }
  }
}

function containsPoint(polygon, x, y) {
  let inside = false;
  for (let i = 0, previous = polygon.length - 1; i < polygon.length; previous = i++) {
    const [ax, ay] = polygon[previous];
    const [bx, by] = polygon[i];
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
  }
  return inside;
}

// The face opening turns out toward the viewer at rest and narrows in profile.
function hoodShape(pose) {
  const pulse = pose.sway ?? 0;
  const trailing = pose.quarterView ? (pose.spread + 2.1) * .27 : .6 + pulse * 1.17;
  const hood = [
    [-.85,-5.65], [4,-4], [5.8,-1.95], [5.45,1.55],
    [2.85,4.15], [-.15,4.55], [-3.7,3.2],
    [-7.45 - trailing,-1.55 - trailing * .56], [-3.7,-4.5]
  ];
  return {
    hood,
    faceWidth:pose.quarterView ? 1.03 : .76,
    faceOffset:pose.quarterView ? .48 : 1.38, openFringe:pose.quarterView ? .58 : 0
  };
}

function hoodShade(shape, x, y) {
  if (!containsPoint(shape.hood, x, y)) return;
  const faceX = (x - shape.faceOffset) / shape.faceWidth;
  const faceY = (y - .25) / .76;
  if (containsPoint(crown, faceX, faceY)) {
    const fringe = Math.max(-1.25 - faceY * .22, 1.15 - (faceY + 1.75) * 1.24);
    if (faceY < -1.85 || faceX < fringe - shape.openFringe) return "hair";
    if (faceY > -.65 && faceY < .6 && faceX > .95 && faceX < 2.45) return "crownLight";
    return faceX > 2.4 ? "crownFace" : "crown";
  }
  if (containsPoint(crown, faceX / 1.22, faceY / 1.2)) {
    return faceX < -.7 ? "hoodRim" : "hoodLining";
  }
  return x < -4.1 || (y < -2.25 && x < -.25) ? "hoodBack" : "hood";
}

function makeGlyphFrame(pose) {
  const grid = new Map();
  for (const side of [1, 0]) {
    const shade = side ? "far" : "near";
    const [bend, tip] = pose.steps[side];
    const anchor = [side ? 1 : -2, pose.base - 1];
    drawSegment(anchor, bend, .8, shade, grid);
    drawSegment(bend, tip, .72, shade, grid);
    drawSegment(tip, [tip[0] + 1, tip[1]], .55, shade, grid);
  }

  const compression = pose.compression ?? 1;
  const [apexX, apexY] = cloakApex;
  const crownX = apexX - apexY / 13 * pose.lean;
  const crownY = apexY * compression - 3.25;
  const outline = cloakOutline({ ...pose, compression });
  const head = hoodShape(pose);
  for (let y = -19; y <= 2; y++) {
    for (let x = -20; x <= 15; x++) {
      const sampleX = x + .5;
      const sampleY = y + .5;
      let shade = hoodShade(head, sampleX - crownX, sampleY - crownY);
      if (!shade && containsPoint(outline, sampleX, sampleY)) {
        const localX = sampleX + y / 13 * pose.lean;
        shade = localX > 2.1 ? "rim" : localX < (sampleY + 1.4) * .44 ? "cloakShade" : "cloak";
      }
      if (!shade) continue;
      const row = y + pose.base;
      grid.set(cellKey(x, row), {x, y:row, shade});
    }
  }
  const out = [];
  for (const cell of grid.values()) {
    const cx = cell.x, cy = cell.y;
    const edge = !grid.has(cellKey(cx + 1, cy)) || !grid.has(cellKey(cx - 1, cy)) ||
      !grid.has(cellKey(cx, cy + 1)) || !grid.has(cellKey(cx, cy - 1));
    out.push({ x:cx, y:cy, shade:cell.shade, edge });
  }
  return out;
}

const shapes=Object.fromEntries(Object.keys(poses).map(name=>[name,[]]));
const colors = { crown:"#f1e8d7", crownLight:"#f5dfbf", crownFace:"#ddc3a4", hair:"#ab98a9", hood:"#adc6c5", hoodBack:"#729fa2", hoodRim:"#c5ded4", hoodLining:"#8cb0ae", cloak:"#b8cbcb", cloakShade:"#8fa8ad", rim:"#a4ead8", near:"#c1d4d1", far:"#82999d" };

// Sample the v13 hood, body and feet. The cape is attached at the shoulder
// and simulated in world space, so reversing direction doesn't teleport it.
const warmPalette={...colors,hood:'#f0b394',hoodBack:'#b77166',hoodRim:'#ffe2bc',hoodLining:'#c49787',
 cloak:'#ed9976',cloakShade:'#c07e70',rim:'#ffd399',near:'#ffd6ac',far:'#c59384'};
const count=8;
function sample(name,index,action){
 const pose=poses[name][index];
 if(!shapes[name][index])shapes[name][index]=makeGlyphFrame(pose);
 return {name,index,pose,action};
}
function select(p){
 const draw=p.iai;
 if(draw&&draw.phase==='cut'){
  const index=draw.age<2?0:draw.age<6?2:draw.age<11?3:draw.age<15?4:draw.age<18?5:draw.age<21?6:7;
  return sample(p.ground<0?'slashAir':'slash1',index,'drawCut');
 }
 if(draw&&draw.age>=12)return sample('windup',Math.min(2,Math.floor((draw.age-12)/11)));
 if((p.hitFrames>0||p.stun>0)&&!p.attackPose){
  if(p.ground<0)return sample('tumble',p.hitFrames>5?0:1);
  return sample('flinch',p.hitFrames>9?0:p.hitFrames>4?1:2);
 }
 if(p.winding>0&&p.ground>=0&&!p.attackPose){
  const index=Math.min(2,Math.floor(3*p.winding));
  return sample('windup',index);
 }
 if(p.attackPose&&poses[p.attackPose]){
  const air=p.ground<0;
  const key=(air&&({slash1:'slashAir',slash2:'slashAir2',slashUp:'vault',castWave:'airCast'})[p.attackPose])||p.attackPose;
  const prog=clamp(p.attackProgress??.5,0,.999);
  const index=key==='slashDown'?Math.min(3,Math.floor(prog*4)):
    prog<.1?0:prog<.17?1:prog<.33?2:prog<.46?3:prog<.59?4:prog<.72?5:prog<.86?6:7;
  return sample(key,index,p.attackPose);
 }
 if(!p.dash&&p.ground>=0&&p.pursuit>0&&p.face*p.vx>75)
  return sample('pursue',Math.floor(frame/4)%4);
 const name=p.dash?'dash':p.ground<0?(Math.abs(p.vy)<(p.apexSpeed||95)?'apex':p.vy<0?'jump':'fall'):p.land>=5?'brace':p.brake?'brake':Math.abs(p.vx)>.5?'run':'idle';
 const index=name==='dash'?dashFrameAt(p.dash/60):Math.floor(frame*1000/(60*(name==='idle'?95:78)))%poses[name].length;
 return sample(name,index);
}
function attach(p,pose){
 return {x:p.x+p.face*pose.lean*1.12,y:p.y+(pose.base-24.45-3.35)*4.05}
}
function init(p){
 p.hitFrames=p.pursuit=p.lastFlash=0;
 const anchor=attach(p,idlePose);
 p.cloth=Array.from({length:count+1},(_,i)=>{
   const x=anchor.x-p.face*i*3.12,y=anchor.y+i*.99;
   return {x,y,ox:x,oy:y,vx:0,vy:0}
 });
 p.fabricV=0;p.fabricY=0;
}
function step(p){
 // Timers are visual only. Never steal input, advance during a hit stop,
 // or move the contact box to simulate a lunge.
 const flash=p.flash||0;
 p.hitFrames=flash>p.lastFlash?11:Math.max(0,(p.hitFrames||0)-1);
 p.lastFlash=flash;
 if(p.hitFrames)p.pursuit=0;
 else if(p.dash||p.attackPose==='slash1'||p.attackPose==='slash2'||p.action==='rush')p.pursuit=18;
 else if(p.pursuit)p.pursuit--;
 const {pose}=select(p),root=attach(p,pose);
 if(!p.cloth||Math.abs(root.x-p.cloth[0].x)>90)init(p);
 const points=p.cloth,dt=1/120;
 const speed=(p.x-p.px)*60,vertical=(p.y-p.py)*60;
 const ax=clamp((speed-p.fabricV)*60,-4400,4400);
 const ay=clamp((vertical-p.fabricY)*60,-3500,3500);
 p.fabricV=speed;p.fabricY=vertical;
 const run=clamp(Math.abs(speed)/310,0,1),dash=Number(p.dash>0),atk=Number(Boolean(p.attackPose));
 for(const n of points){n.ox=n.x;n.oy=n.y}
 for(let sub=1;sub<=2;sub++){
  const a=points[0];a.x=mix(a.ox,root.x,sub/2);a.y=mix(a.oy,root.y,sub/2);
  for(let i=1;i<=count;i++){
   const n=points[i],u=i/count;
   const wind=Math.sin(frame/14-3.2*u)+.38*Math.sin(frame/6.7-6*u);
   const len=24+run*11+dash*11+atk*12;
   const whipY=p.attackPose==='slashDown'?-14*u:p.attackPose==='slashUp'?10*u:atk*-6*u;
   const tx=a.x-p.face*len*u;
   const ty=a.y+u*(5-9*run-6*dash+wind*2.6)+whipY+Math.sin(u*Math.PI)*2;
   // Fixed 120 Hz semi-implicit integration. Gravity, cloth tension, drag
   // and inertial forces all use seconds and world-space pixels.
   const spring=440-302*u;
   const drag=2*Math.sqrt(spring)*.79;
   n.vx+=((tx-n.x)*spring-n.vx*drag-ax*u*.43-speed*(2.5+4*u))*dt;
   n.vy+=((ty-n.y)*spring-n.vy*drag+710*u-ay*u*.36-vertical*3*u)*dt;
   // Inherit part of the pin's travel, leaving enough lag for acceleration.
   n.x+=(n.vx+.40*speed)*dt;n.y+=(n.vy+.74*vertical)*dt;
  }
  for(let pass=0;pass<4;pass++)for(let i=1;i<=count;i++){
   const n=points[i],a=points[i-1],dx=n.x-a.x,dy=n.y-a.y;
   const dist=Math.hypot(dx,dy)||1,err=Math.max(0,1-(4.45+dash*1.62+run*.55)/dist);
   const share=i===1?1:.62;
   n.x-=dx*err*share;n.y-=dy*err*share;
   a.x+=dx*err*(1-share);a.y+=dy*err*(1-share);
   const high=root.y-3-20*i/count,low=Math.min(p.y-14,root.y+3+18*i/count);
   if(n.y>low){n.y=low;n.vy=Math.min(0,n.vy)}
   if(n.y<high){n.y=high;n.vy=Math.max(0,n.vy)}
  }
 }
 const tail=points[count];
 if(frame%(dash?2:run?4:8)===0){
   spray(tail.x,tail.y,-p.face*(.3+run*.8),-.3-rand()*.4,28+rand()*18,p.id===1?mist:warm,-.005,'~:;.+',10);
 }
}
const usedCloth=new Set();
const clothPos=new Float64Array(18);
const swordGuardPath=new Path2D('M-12 -2H-9V2H-12ZM1 -7L6 -10L8 -8L6 -4V4L8 8L6 10L1 7Z');
const swordEdgePath=new Path2D('M4 -7L6 -6V6L4 7L2 0Z');
function render(g,p,f,ghost=false,zoom=1){
 const {name,index,pose}=select(p);
 const x=mix(p.px,p.x,f),y=mix(p.py,p.y,f);
 const dir=p.face,ink=p.id===1?colors:warmPalette;
 const a=g.globalAlpha,t=Math.floor(clock*1000/(60*86));
 const squish=p.land?3*Math.sin(p.land*Math.PI/8):0;
 const bob=(name==='run'&&index===2?-1.6:0)+squish;
 const lean=p.recoil?-p.recoil*.34:p.stun?-3:0;
 const rows=shapes[name][index];
 const shine=p.hitFrames>8;
 if(!ghost&&(name==='pursue'||name==='dash'||name==='tumble'||name==='flinch')){
  const hurt=name==='flinch'||name==='tumble';
  const n=hurt?12:9;
  for(let i=0;i<n;i++){
   const u=((i*7+frame)%n)/n;
   g.globalAlpha=a*(1-u)*.83;
   const dx=hurt?9+u*31:-16-u*38;
   const dy=hurt?-38+(i%5-2)*(7+u*6):-18-i*3;
   label(g,hurt?'*+x!/'[i%5]:'-:=;/'[i%5],dx*dir,dy,hurt?'#ffad97':ink.rim)
  }
 }
 g.save();g.translate(x,y);g.scale(zoom,zoom);
 font(g,5.55);
 const draw=(col,row,shade,edge,id)=>{
  const n=Math.abs((Math.round(id)*59)^(t*131))%51;
  const foot=shade==='near'||shade==='far';
  const fade=name==='idle'&&edge&&!foot&&shade!=='rim';
  if(fade&&n<6)return;
  g.globalAlpha=a*(fade&&n<20?.51:1);
  const face=shade.startsWith('crown')||shade==='hair';
  const mark=foot?'i;lj+'[Math.abs(id)%5]:fade&&n<20?'.':edge?';:+i'[n%4]:
   face?'=#@'[n%3]:'=+#@m#0vx'[n%9];
  label(g,mark,col,row,shine?(edge?'#ff766c':'#ffe8c8'):ink[shade])
 };
 const nodes=p.cloth;
 if(!ghost&&nodes){
  // Interpolate the width across the moving spine of the fabric. Only
  // characters are painted, leaving genuine gaps on the trailing edge.
  const height=pose.compression||1,yOff=bob*.62;
  for(let idx=0;idx<=count;idx++){
   const nd=nodes[idx];
   clothPos[idx*2]=mix(nd.ox,nd.x,f)-x;
   clothPos[idx*2+1]=mix(nd.oy,nd.y,f)-y+yOff;
  }
  usedCloth.clear();
  for(let i=count;i>0;i--){
   const x1=clothPos[(i-1)*2],y1=clothPos[(i-1)*2+1],x2=clothPos[i*2],y2=clothPos[i*2+1];
   const steps=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/2.84));
   for(let k=0;k<steps;k++){
    const v=1-k/steps,u=(i-1+v)/count;
    const cx=mix(x1,x2,v),cy=mix(y1,y2,v);
    const half=(17-u*9+Math.sin(u*Math.PI)*1.6)*height;
    const lim=Math.floor(half/4);
    for(let j=-lim;j<=lim;j++){
     const yy=cy+j*4.04;
     if(yy>-7)continue;
     const xx=cx+dir*j*1.05*(1-u);
     const key=((Math.round(xx/2.75)+512)<<12)|((Math.round(yy/3.96)+512)&0xfff);
     if(usedCloth.has(key))continue;
     usedCloth.add(key);
     draw(xx,yy,j>0&&u<.38?'cloak':'cloakShade',i===count||Math.abs(j*4)+4>half,i*31+j*7+k);
    }
   }
  }
 }
 for(const cell of rows){
  const {x:cx,y:cy,shade,edge}=cell;
  if(!ghost&&shade==='cloakShade'&&cx<pose.lean*.39-1)continue;
  const upper=clamp((24-cy)/11,0,1);
  draw((cx*2.84+lean*upper)*dir,(cy-24.45)*4.04+bob*upper,shade,edge,cx*13+cy*3);
 }
 g.restore()
}
function asciiSword(len,time,{hot=false,attack=false,night=false,ctx,back=false,cast=false}={}){
  const ink=night?'#fff3d8':'#241a2e';
  const edge=cast?(hot?'#f89024':'#00a8b7'):back?'#f69c08':'#e71d3e';
  const deep=cast?'#0d4164':back?'#953c10':'#7d1635';
  const metal=night?'#37263d':'#12192c';
  const l=Math.max(6,len-7);
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  // Tsuba, braided grip, narrow spine and the negative-space point.
  ctx.fillStyle=metal;ctx.fillRect(-10,-2.35,18,4.7);
  ctx.strokeStyle=edge;ctx.lineWidth=1.6;
  for(let j=-9;j<=0;j+=3.5){
    ctx.beginPath();ctx.moveTo(j,-1.7);ctx.lineTo(j+2,1.7);ctx.stroke();
  }
  ctx.fillStyle=ink;ctx.fill(swordGuardPath);
  ctx.fillStyle=edge;ctx.fill(swordEdgePath);
  ctx.translate(6,0);
  ctx.beginPath();ctx.moveTo(0,-3.7);ctx.quadraticCurveTo(l*.76,-2.5,l+1,-7);
  ctx.lineTo(l-4,-1);ctx.quadraticCurveTo(l*.65,3.4,0,3.4);ctx.closePath();
  ctx.fillStyle=metal;ctx.fill();ctx.strokeStyle=night?'#ffefe1':deep;ctx.lineWidth=.85;ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,1);ctx.quadraticCurveTo(l*.7,1.5,l,-5.6);
  ctx.lineTo(l-4,-.6);ctx.quadraticCurveTo(l*.6,3.8,0,3.3);ctx.closePath();
  ctx.fillStyle=edge;ctx.fill();
  ctx.beginPath();ctx.moveTo(1,.75);ctx.quadraticCurveTo(l*.7,1.8,l-2,-4.6);
  ctx.strokeStyle=attack?'#ffffdb':'#ffefd5';ctx.lineWidth=attack?1.65:.95;ctx.stroke();
  ctx.font='bold 4.4px Consolas,Menlo,monospace';ctx.fillStyle=back?'#ffda87':'#ffd7d3';
  ctx.textAlign='left';ctx.textBaseline='middle';
  if(l>16)ctx.fillText(back?'//+':'#=/ ',2,-1.3,l*.46);
  if(attack&&l>25){
    ctx.fillStyle='#fff4bb';ctx.fillRect(l*.6,-1,l*.16,1);
  }
  ctx.restore();
}
return {init,step,render,select,sword:asciiSword};
})();
