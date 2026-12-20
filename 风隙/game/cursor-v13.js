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
  brace:[{base:20.9,lean:4.4,sway:1,compression:.78,spread:4,lift:2,steps:[[[4,21],[3,24]],[[-4,22],[-6,24]]]}],
  flinch:[{base:19,lean:-5,sway:1,compression:.9,spread:2,lift:2,steps:[[[4,20],[6,23]],[[-2,21],[-4,23]]]}]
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

function drawSegment(a, b, radius, shade, grid) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  for (let y = Math.floor(Math.min(a[1], b[1]) - radius); y <= Math.ceil(Math.max(a[1], b[1]) + radius); y++) {
    for (let x = Math.floor(Math.min(a[0], b[0]) - radius); x <= Math.ceil(Math.max(a[0], b[0]) + radius); x++) {
      const t = lengthSquared ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / lengthSquared)) : 0;
      if (Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) <= radius) grid.set(x + "," + y, {x,y,shade});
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
      grid.set(x + "," + row, {x, y:row, shade});
    }
  }
  return [...grid.values()].map(cell => ({
    ...cell,
    edge: [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => !grid.has((cell.x + dx) + "," + (cell.y + dy)))
  }));
}

const shapes=Object.fromEntries(Object.keys(poses).map(name=>[name,[]]));
const colors = { crown:"#f1e8d7", crownLight:"#f5dfbf", crownFace:"#ddc3a4", hair:"#ab98a9", hood:"#adc6c5", hoodBack:"#729fa2", hoodRim:"#c5ded4", hoodLining:"#8cb0ae", cloak:"#b8cbcb", cloakShade:"#8fa8ad", rim:"#a4ead8", near:"#c1d4d1", far:"#82999d" };

// Sample the v13 hood, body and feet. The cape is attached at the shoulder
// and simulated in world space, so reversing direction doesn't teleport it.
const warmPalette={...colors,hood:'#f0b394',hoodBack:'#b77166',hoodRim:'#ffe2bc',hoodLining:'#c49787',
 cloak:'#ed9976',cloakShade:'#c07e70',rim:'#ffd399',near:'#ffd6ac',far:'#c59384'};
const count=8;
function select(p){
 if(p.stun>0&&!p.attackPose)return {name:'flinch',index:0,pose:poses.flinch[0]};
 if(p.attackPose&&poses[p.attackPose]){
  const air=p.ground<0;
  const key=(air&&({slash1:'slashAir',slash2:'slashAir2',slashUp:'vault',castWave:'airCast'})[p.attackPose])||p.attackPose;
  const frames=poses[key];
  const prog=clamp(p.attackProgress??.5,0,.999);
  const index=key==='slashDown'?Math.min(3,Math.floor(prog*4)):
    prog<.1?0:prog<.17?1:prog<.33?2:prog<.46?3:prog<.59?4:prog<.72?5:prog<.86?6:7;
  return {name:p.attackPose,key,index,pose:frames[index]};
 }
 const name=p.dash?'dash':p.ground<0?(Math.abs(p.vy)<(p.apexSpeed||95)?'apex':p.vy<0?'jump':'fall'):p.land>=5?'brace':p.brake?'brake':Math.abs(p.vx)>.5?'run':'idle';
 const index=name==='dash'?dashFrameAt(p.dash/60):Math.floor(frame*1000/(60*(name==='idle'?95:78)))%poses[name].length;
 return {name,index,pose:poses[name][index]};
}
function attach(p,pose){
 return {x:p.x+p.face*pose.lean*1.12,y:p.y+(pose.base-24.45-3.35)*4.05}
}
function init(p){
 const anchor=attach(p,idlePose);
 p.cloth=Array.from({length:count+1},(_,i)=>{
   const x=anchor.x-p.face*i*3.12,y=anchor.y+i*.99;
   return {x,y,ox:x,oy:y,vx:0,vy:0}
 });
 p.fabricV=0;p.fabricY=0;
}
function step(p){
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
function render(g,p,f,ghost=false,zoom=1){
 const {name,key=name,index,pose}=select(p);
 const x=mix(p.px,p.x,f),y=mix(p.py,p.y,f);
 const dir=p.face,ink=p.id===1?colors:warmPalette;
 const a=g.globalAlpha,t=Math.floor(clock*1000/(60*86));
 const squish=p.land?3*Math.sin(p.land*Math.PI/8):0;
 const bob=(name==='run'&&index===2?-1.6:0)+squish;
 const lean=p.recoil?-p.recoil*.34:p.stun?-3:0;
 const rows=shapes[key][index]??=makeGlyphFrame(pose);
 const shine=p.flash>1;
 g.save();g.translate(x,y);g.scale(zoom,zoom);
 font(g,5.55);
 const draw=(col,row,shade,edge,id)=>{
  const n=Math.abs((Math.round(id)*59)^((edge?t:0)*131))%51;
  const foot=shade==='near'||shade==='far';
  const fade=name==='idle'&&edge&&!foot&&shade!=='rim';
  if(fade&&n<6)return;
  g.globalAlpha=a*(fade&&n<20?.51:1);
  const face=shade.startsWith('crown')||shade==='hair';
  const mark=foot?'ikW/M'[Math.abs(Math.round(id))%5]:fade&&n<20?'.':edge?'+=/i'[n%4]:
   face?'=#@'[n%3]:'W+#@m#0Mv'[n%9];
  label(g,mark,col,row,shine?'#fffbee':ink[shade])
 };
 const nodes=p.cloth;
 if(!ghost&&nodes){
  // Interpolate the width across the moving spine of the fabric. Only
  // characters are painted, leaving genuine gaps on the trailing edge.
  const height=pose.compression||1;
  const positions=nodes.map(n=>[mix(n.ox,n.x,f)-x,mix(n.oy,n.y,f)-y+bob*.62]);
  const used=new Set();
  for(let i=count;i>0;i--){
   const [x1,y1]=positions[i-1],[x2,y2]=positions[i];
   const steps=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/2.84));
   for(let k=0;k<steps;k++){
    const v=1-k/steps,u=(i-1+v)/count;
    const cx=mix(x1,x2,v),cy=mix(y1,y2,v);
    const half=(17-u*9+Math.sin(u*Math.PI)*1.6)*height;
    for(let j=-Math.floor(half/4);j<=Math.floor(half/4);j++){
     const yy=cy+j*4.04,xx=cx+dir*j*1.05*(1-u);
     const key=Math.round(xx/2.75)+','+Math.round(yy/3.96);
     if(used.has(key)||yy>-7)continue;
     used.add(key);
     draw(xx,yy,j>0&&u<.38?'cloak':'cloakShade',i===count||Math.abs(j*4)+4>half,i*31+j*7+k);
    }
   }
  }
 }
 for(const cell of rows){
  const {x:cx,y:cy,shade,edge}=cell;
  if(!ghost&&shade==='cloakShade'&&cx<pose.lean*.39-3)continue;
  const upper=clamp((24-cy)/11,0,1);
  draw((cx*2.84+lean*upper)*dir,(cy-24.45)*4.04+bob*upper,shade,edge,cx*13+cy*3);
 }
 // The dark visor and two small bracket eyes stay fixed to the hood.
 if(!ghost){
  const hx=((1.7+9/13*pose.lean+(pose.quarterView?.25:1))*2.84+lean)*dir;
  const hy=(pose.base-9*(pose.compression||1)-3.25-24.45)*4.04+bob;
  g.globalAlpha=a;
  g.fillStyle=p.id===1?'#09283e':'#451f29';
  g.beginPath();g.ellipse(hx,hy,pose.quarterView?11.6:10.3,8.9,-.1*dir,0,Math.PI*2);g.fill();
  const eyes=p.id===1?'#8effff':'#ffc48c';
  g.font='bold 8px Menlo,Consolas,monospace';
  const blink=name==='idle'&&frame%210>201;
  for(const side of [-1,1]){
   g.fillStyle=shine?'#fff':eyes;
   const ex=hx+dir*(side*(pose.quarterView?4.8:4.2)+(pose.quarterView?.3:1.1));
   g.fillText(blink?'–':p.stun?'×':'[]',ex,hy+.6);
  }
  g.fillStyle=p.id===1?'#ffad36':'#fff0c6';
  g.font='bold 9px Menlo,Consolas,monospace';
  g.fillText('+',hx-3*dir,hy+13);
 }
 g.restore()
}
return {init,step,render,select};
})();
