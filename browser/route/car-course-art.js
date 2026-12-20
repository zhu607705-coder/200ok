'use strict';

function makeCourseView(course,state,skids,particles){
  const {path:points,cones,car,bridge,turn,straight,finish,gate,at:roadAt}=course;
  const s=state,gold='#ffda16',black='#16212c',white='#fff',grey='#65717d';
  const scale=.94,mid=(v,x,y,f=16,k=black,b=700)=>label(v,x,y,f,k,'center',b);
  const text=(v,x,y,f=16,k=black,b=600)=>label(v,x,y,f,k,'left',b);
  const number=(v,x,y,f=16,k=black,align='left')=>label(v,x,y,f,k,align,760,mono);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track=new Path2D(),outer=[[],[]];
  for(const p of [{...points[0],y:320},...points]){
    track.lineTo(p.x,p.y);
    for(const side of [-1,1]){
      outer[side<0?0:1].push([p.x-Math.sin(p.angle)*side*p.width,p.y+Math.cos(p.angle)*side*p.width]);
    }
  }
  const surface=new Path2D();
  for(const [x,y] of [...outer[0],...outer[1].reverse()])surface.lineTo(x,y);
  surface.closePath();
  const camera={x:0,y:0};
  function world(q){return {x:camera.x+(q.x-640)/scale,y:camera.y+(q.y-366)/scale}}
  const visible=(x,y,r=50)=>Math.abs(x-camera.x)<640/scale+r&&Math.abs(y-camera.y)<295/scale+r;
  function atRoad(dist,offset,paint){
    const a=roadAt(dist,offset);
    if(!visible(a.x,a.y,270))return;
    at(a.x,a.y,1,()=>{c.rotate(a.angle);paint()});
  }
  function ellipse(x,y,w,h,ink){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=ink;c.fill();
  }
  function drawRoad(){
    c.lineJoin='round';c.lineCap='round';
    c.fillStyle='#e2e6eb';c.fill(surface);
    c.strokeStyle='#97a2af';c.lineWidth=2;c.stroke(surface);
    c.save();c.setLineDash([30,30]);c.lineCap='butt';
    c.lineWidth=3;c.strokeStyle='#fff';c.stroke(track);c.restore();
    // Short rails follow the playable clearance on the narrow section.
    for(const side of [-1,1]){
      atRoad(bridge+315,side*78,()=>{
        box(-313,-3,626,6,2,'#97a2af');
        for(let j=-303;j<=303;j+=101)box(j-5,-5,10,10,2,'#586575');
      });
      for(let i=0;i<5;i++)atRoad(turn+61+134*i,side*153,()=>{
        path('M-7 -7L1 0L-7 7',null,'#637386',3);
      });
    }
    for(let n=150;n<finish-350;n+=271){
      const slalom=n>course.slalom&&n<course.slalom+1260;
      const lane=slalom?((Math.round((n-course.slalom-180)/221)%2)?-65:65):0;
      atRoad(n,lane,()=>{
        path('M-15 -13L0 0L-15 13M-2 -13L13 0L-2 13',null,'#8997a6',4);
      });
    }
    if(visible(221,-221,285)){
      box(137,-450,172,466,15,'#e2e6eb');
      path('M140-437Q140-450 155-450H293Q309-450 309-434V0Q309 16 293 16H140',null,'#97a2af',2);
      for(const x of [160,248]){
        box(x,-275,68,122,2,'#edf1f4','#fff',4);
        mid('P',x+34,-213,23,'#9ca9b7');
      }
      box(225,-277,24,126,9,'#82a990','#fff',2);
      for(let i=0;i<4;i++)line(232,-253+i*26,241,-263+i*26,'#afceb4',2);
    }
    for(const a of skids)if(visible(a.x,a.y))at(a.x,a.y,1,()=>{
      c.rotate(a.a);c.globalAlpha=.24*Math.min(1,6-s.clock+a.t);
      for(const k of [-14,14])line(-23,k,-33,k,'#637283',3.7);
    });
    for(const d of [75,finish-67])atRoad(d,0,()=>{
      for(let i=0;i<2;i++)for(let j=0;j<20;j++)
        box(-14+i*14,j*14-140,14,14,0,(i+j)%2?'#fff':'#465463');
    });
    atRoad(straight,0,()=>line(0,-138,0,138,'#e8b208',4));
  }
  function drawCone(o){
    const k=o.barrel?1.65:1;
    at(o.x,o.y,k,()=>{
      c.rotate(o.angle);
      ellipse(4,6,15,13,'#131b2266');
      if(o.barrel){
        if(o.hit){
          box(-9,-11,34,22,4,'#ee551c','#9e3112',1);
          for(const x of [-4,10])box(x,-11,6,22,0,'#fff5ee');
          ellipse(-8,0,4,11,'#a3370a');ellipse(24,0,3,11,'#ff7c33');
        }else{
          dot(1,2,15,'#28262a');dot(0,0,14,'#fa681d');dot(0,0,11,'#ffead9');
          dot(-1,-1,9,'#e44d0d');dot(-2,-2,7,'#ff8b39');
          for(let j=-1;j<=1;j++)line(-5,j*3,4,j*3,'#e35513',1.5);
        }
        return;
      }
      box(-12,-12,24,24,3,'#252830','#141c22',1.5);
      if(o.hit){
        path('M-4-10L23-4V5L-4 10Z','#ff682d','#b94518',1.5);
        path('M5-8L12-6V7L5 8Z','#f6f3e8');
        box(-9,-12,6,24,2,'#242e36');
      }else{
        dot(0,0,11,'#fc5619','#bf3c12',1);
        dot(-1,-1,8,'#fff5e4');dot(-1,-1,5.6,'#ff651a');
        dot(-2,-2,2.1,'#a93710');
      }
    });
  }
  function van(){
    const {x,y,heading,steer,braking}=car;
    at(x,y,1,()=>{
      c.rotate(heading+Math.PI/2);
      box(-19+5*Math.cos(heading),-40+5*Math.sin(heading),43,91,10,'#111a2590');
      for(const i of [-1,1])for(const j of [-1,1])at(18*i,26*j,1,()=>{
        if(j<0)c.rotate(steer*.37);
        box(-3.6,-7,7.2,14,2,'#14181c');
      });
      const metal=c.createLinearGradient(-20,0,20,0);
      for(const [u,k] of [[0,'#8a775c'],[.11,'#e8d7be'],[.35,'#f4e7ce'],[.8,'#c7b496'],[1,'#796951']])metal.addColorStop(u,k);
      box(-20,-44,40,88,9,'#111720','#0a1117',2);
      box(-19,-44,38,78,8,metal,'#80817c',1.3);
      path('M-18-33Q0-39 18-33L17 33Q0 42-17 33Z','#17242e','#635e57',1);
      path('M-16-31Q0-38 16-31L13-17Q0-20-13-17Z','#2b4453');
      path('M-15-31L2-34L-12-19Z','#6e8992ad');
      box(-14,-18,28,47,4,metal);
      box(-11,-15,22,27,3,'#15242e');
      box(-10,15,20,9,2,'#21323e');
      path('M-10 8V-14H4Z','#334952');
      for(const i of [-1,1]){
        box(i*20-3,-23,6,5,2,'#2f383d','#0b151b');
        line(i*17,-17,i*17,27,'#97aba9',.95);
        line(i*9,-42,i*15,-40,'#fffbe6',3);
        if(braking){c.shadowBlur=11;c.shadowColor='#ff3624'}
        line(i*10,39,i*17,37,braking?'#ff5137':'#d53720',3);
        c.shadowBlur=0;
      }
      line(-13,39,13,39,'#df4231',1.7);
      box(-6,40,12,3,1,'#57ceb6');
      box(-6,-45,12,2,1,'#29303b');
    });
  }
  function overlay(){
    box(0,0,1280,73,0,white);
    box(28,15,42,42,9,gold);
    at(49,36,1,()=>{path('M-14 6C-16-13 12-16 14 2L9 3C6-9-10-6-9 6ZM-4 6L10-5L3 8Z',black);dot(-1,6,3,black)});
    text('懂车王',80,36,27,black,850);
    text('场地试驾',197,36,22,black,740);
    text('贝飞特 云轩',326,36,18,grey);
    const mm=Math.floor(s.time/60),ss=(s.time%60).toFixed(1).padStart(4,'0');
    if(s.dist<440){
      box(458,13,141,46,6,s.parked?'#d2f0df':'#ebf0f4');
      mid(s.parked?'泊车完成':s.parking?'泊车中':s.touch?'自动泊车':'泊车  E',529,36,18);
    }
    number(mm+':'+ss,638,37,20,black);
    text('碰桶',757,37,17,grey);number(s.hits,811,37,21,s.bump?'#e94f32':black);
    box(919,13,107,46,6,'#fff','#d6dce3');
    mid(s.touch?'复位':'复位  R',972,36,18);
    const exited=s.takeover&&!s.smart,blocked=s.parking||s.settling||s.dist>=gate-118;
    const ink=s.smart||exited?white:blocked?grey:black;
    box(1046,13,205,46,6,s.takeover?'#d33823':s.smart?'#047a73':blocked?'#eff3f7':gold);
    at(1079,36,1,()=>{
      c.rotate(car.steer*1.84);
      dot(0,0,14,null,ink,2.7);
      path('M-13 -3L0 1L13 -3M0 1V13',null,ink,3);
      dot(0,1,4,ink);
    });
    mid(exited?'智驾已退出':s.takeover?'请接管':s.smart?'智驾中':'智驾',exited||s.touch?1166:1145,36,19,ink);
    if(!s.touch&&!exited){
      box(1202,24,26,24,4,null,ink,1.1);mid('Q',1215,36,16,ink);
    }
    line(0,72,1280,72,'#dce2ea',1);
    if(s.bump>0&&!reduced){
      c.globalAlpha=s.bump;
      box(0,73,1280,585,0,null,'#ff6937',13);
      c.globalAlpha=1;
    }
  }
  function setCamera(){
    const now=roadAt(s.dist+104);
    camera.x=car.x+clamp((now.x-car.x)*1.22,-155,155);
    camera.y=car.y+clamp((now.y-car.y)*1.06,-112,112);
  }
  function assistance(){
    const col=s.takeover?'#dd3d25':'#03877e';
    const span=s.locked?gate-s.dist:Math.min(470,gate+70-s.dist);
    function point(u){
      const q=course.guide(s.dist+u),k=clamp(u/103,0,1);
      q.x=car.x+(q.x-car.x)*k;
      q.y=car.y+(q.y-car.y)*k;
      return q;
    }
    if(s.smart){
      c.save();
      c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(car.x,car.y);
      for(let d=12;d<span;d+=12){
        const q=point(d);c.lineTo(q.x,q.y);
      }
      c.lineWidth=35;c.strokeStyle=col+'40';c.stroke();
      c.lineWidth=3;c.strokeStyle=col+'ae';c.stroke();
      const phase=reduced?0:s.clock*94%80;
      for(let d=41+phase;d<span-13;d+=80){
        const q=point(d),r=point(d+4);
        at(q.x,q.y,1,()=>{
          c.rotate(Math.atan2(r.y-q.y,r.x-q.x));
          path('M-9 -8L1 0L-9 8',null,col,5);
        });
      }
      c.restore();
    }
    for(const o of cones){
      if(o.hit||o.dist<s.dist-24||o.dist-s.dist>(o.barrel?680:354)||!visible(o.x,o.y))continue;
      const r=o.barrel?(s.locked?38:48):18;
      at(o.x,o.y,r/38,()=>{
        for(let i=0;i<4;i++){
          path('M-38 -21V-38H-21',null,o.barrel&&s.locked?'#e23f20':col,3.5);
          c.rotate(Math.PI/2);
        }
      });
    }
    if(s.takeover){
      at(car.x,car.y-70,1,()=>{
        path('M-17 11L0-18L17 11Z','#df3b22',white,2);
        mid('!',0,1,19,white,900);
      });
    }
  }
  function ground(){
    drawRoad();
    if(s.smart||s.takeover&&!s.barrelHit)assistance();
    for(const o of cones)if(visible(o.x,o.y))drawCone(o);
  }
  // The starting stripe sweeps past the camera as the van clears the sign.
  function launch(t){
    if(reduced){if(t>.5)draw();return}
    const k=clamp((t-.29)/.66,0,1);
    if(k<=0)return;
    const x=1360-1500*k*k*(3-2*k);
    c.save();c.beginPath();c.rect(x,0,1450,660);c.clip();
    draw(true,252*(1-k)**2);
    c.restore();
    if(k<1)for(let i=0;i<2;i++)for(let j=0;j<30;j++){
      box(x+24*i-24,j*24,24,24,0,(i+j)%2?'#fff':'#33404f');
    }
  }
  // The parked van returns to the same photo on the owner page.
  function reveal(t,b){
    const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
    const k=ease(t);
    if(reduced){if(t>=.5)draw();return}
    setCamera();
    const cx=640+(car.x-camera.x)*scale,cy=366+(car.y-camera.y)*scale;
    const x=b.x+b.w*.119,y=b.base-b.w*.309;
    const px=x+(cx-x)*k,py=y+(cy-y)*k;
    const radius=875*k;
    c.save();
    c.beginPath();c.arc(px,py,radius,0,Math.PI*2);c.clip();
    const zoom=1+.56*(1-k);
    c.translate(px,py);c.scale(zoom,zoom);c.translate(-cx,-cy);
    draw(false);
    c.restore();
    if(k<.92){
      c.save();c.globalAlpha=.58*(1-ease((k-.43)/.49));
      c.beginPath();c.arc(px,py,radius,0,Math.PI*2);c.strokeStyle='#1e2b38';c.lineWidth=3;c.stroke();
      c.restore();
    }
    if(k>.27){
      c.save();
      c.globalAlpha=ease((k-.27)/.26);box(0,0,1280,84,0,white);
      c.globalAlpha=ease((k-.53)/.35);overlay();c.restore();
    }
  }
  function draw(withToolbar=true,arrival=0){
    setCamera();
    box(0,73,1280,587,0,'#f9fafb');
    c.save();c.beginPath();c.rect(0,73,1280,587);c.clip();
    c.translate(640,366);c.scale(scale,scale);c.translate(-camera.x,-camera.y);
    if(!reduced&&s.shake)c.translate(Math.cos(s.clock*151)*s.shake*18,Math.cos(s.clock*88)*s.shake*14);
    ground();
    c.save();c.translate(0,arrival);van();c.restore();
    for(const a of particles){
      c.save();c.globalAlpha=Math.min(1,a.life*3);
      number(['#','+','*','~'][a.k%4],a.x,a.y,22,a.k%2?'#fff':'#ff9947');c.restore();
    }
    c.restore();
    if(withToolbar)overlay();
  }
  return {draw,world,turn:reveal,launch};
}
