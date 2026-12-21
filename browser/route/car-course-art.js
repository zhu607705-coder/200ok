'use strict';

function makeCourseView(course,state,skids,particles){
  const {path:points,cones,car,bridge,turn,straight,finish,gate,at:roadAt}=course;
  const s=state,gold='#ffda16',black='#16212c',white='#fff',grey='#65717d';
  const scale=.94,mid=(v,x,y,f=16,k=black,b=700)=>label(v,x,y,f,k,'center',b);
  const text=(v,x,y,f=16,k=black,b=600)=>label(v,x,y,f,k,'left',b);
  const number=(v,x,y,f=16,k=black,align='left')=>label(v,x,y,f,k,align,760,mono);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Static layers share the collision centreline, including the tapered bridge.
  // Keep the parking entrance open and extend the tarmac beyond both timing lines.
  const route=[{...points[0],y:520,dist:-520},...points];
  const last=points.at(-1);
  route.push({...last,x:last.x+550,dist:last.dist+550});
  const strip=(offset,side=1,start=-Infinity,end=Infinity)=>{
    const shape=new Path2D();
    for(const p of route){
      if(p.dist<start||p.dist>end)continue;
      const k=side*(typeof offset==='function'?offset(p):p.width+offset);
      shape.lineTo(p.x-Math.sin(p.angle)*k,p.y+Math.cos(p.angle)*k);
    }
    return shape;
  };
  const surface=new Path2D();
  for(const side of [-1,1])for(const p of side<0?route:route.slice().reverse()){
    surface.lineTo(p.x-Math.sin(p.angle)*side*p.width,p.y+Math.cos(p.angle)*side*p.width);
  }
  surface.closePath();
  const centre=strip(()=>0);
  const bends=[[670,1260],[2460,4320],[turn-50,turn+730],[turn+1020,straight+25]];
  const edges=[-1,1].map(side=>{
    const start=side>0?455:-Infinity;
    return {side,border:strip(-6,side,start),edge:strip(7,side,start),
      rail:strip(35,side,start),curbs:bends.map(([a,b])=>strip(7,side,a,b)),
      wear:[-16,16].map(k=>strip(p=>p.width*.32+k,side))};
  });
  // Build the grain, foliage and skid paths once, without consuming game randomness.
  let seed=417;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function texture(size,draw){
    const sheet=document.createElement('canvas');sheet.width=sheet.height=size;
    draw(sheet.getContext('2d'),size);return sheet;
  }
  const turf=texture(256,(g,n)=>{
    g.fillStyle='#729c70';g.fillRect(0,0,n,n);
    g.fillStyle='#9abb7640';
    for(let x=-n;x<n;x+=128){
      g.beginPath();g.moveTo(x,0);g.lineTo(x+64,0);g.lineTo(x+64+n,n);g.lineTo(x+n,n);g.fill();
    }
    for(let i=0;i<2150;i++){
      g.fillStyle=i%3?'#e2ee982e':'#27594640';g.fillRect(random()*n,random()*n,1+random()*4,1.6);
    }
  });
  const grain=texture(192,(g,n)=>{
    for(let i=0;i<6000;i++){
      g.fillStyle=i%2?'#ffffff10':'#0b192225';g.fillRect(random()*n,random()*n,1+random()*1.8,1.1);
    }
  });
  const trees=Array.from({length:6},(_,v)=>texture(128,g=>{
    function leaf(x,y,r,color){
      g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    }
    const shades=[['#234d45','#33694d','#508854','#76a35c','#98bf72'],
      ['#1d4441','#296459','#44856b','#64a279','#89c190'],
      ['#39583e','#557644','#749444','#9ab253','#c5ca6a']][v%3];
    leaf(70,76,44,'#183d3c42');leaf(66,70,41,'#1838334b');
    for(let i=0;i<54;i++){
      const a=i*2.4,r=35*Math.sqrt(random()),x=57+Math.cos(a)*r,y=54+Math.sin(a)*r;
      const k=10+random()*9,j=x+y<107?1:0;
      leaf(x+2,y+4,k+1,shades[j]);leaf(x,y,k,shades[j+1]);
      leaf(x-3,y-4,k*.77,shades[j+2]);leaf(x-5,y-7,k*.38,shades[j+3]);
    }
  }));
  const river=new Path2D('M950 1590 C1530 430 2250 370 2680 -454 C2980 -1030 3280 -488 3530 -690 S3980 -1060 4550 -940 S5700 -1200 6600 -1350');
  const scenery=[];
  for(let i=0;i<1250;i++){
    const x=random()*7200-1000,y=random()*3570-2150;
    if(Math.sin(x/142)+Math.cos(y/151)<-.49)continue;
    if(x>90&&x<420&&y>-540&&y<85)continue;
    if(points.some(p=>(p.x-x)**2+(p.y-y)**2<(p.width+115)**2))continue;
    scenery.push({x,y,r:25+random()*45,tree:trees[i%6]});
  }
  const tireMarks=[];
  for(const [a,b] of bends)for(let j=0;j<8;j++){
    const start=a+random()*165,end=b-random()*180,offset=random()*110-55;
    for(const k of [-14,14]){
      tireMarks.push(strip(p=>k+offset+17*Math.sin((p.dist-start)*.004+j),1,start,end));
    }
  }
  const tiles=new Map(),tileSize=512;
  function paintTile(tx,ty){
    const left=tx*tileSize,top=ty*tileSize;
    const near=(x,y,r=80)=>x>left-r&&x<left+tileSize+r&&y>top-r&&y<top+tileSize+r;
    return texture(tileSize+4,g=>{
      g.translate(2-left,2-top);g.lineJoin='round';
      const stroke=(shape,color,w,dash=[])=>{
        g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash);g.stroke(shape);
      };
      const fill=(shape,color)=>{g.fillStyle=color;g.fill(shape)};
      const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
      const align=(p,fn)=>{g.save();g.translate(p.x,p.y);g.rotate(p.angle);fn();g.restore()};
      rect(left-2,top-2,tileSize+4,tileSize+4,g.createPattern(turf,'repeat'));
      for(const t of scenery)if(near(t.x,t.y))g.drawImage(t.tree,t.x-t.r,t.y-t.r,t.r*2,t.r*2);
      stroke(river,'#476e56',356);stroke(river,'#b9ba89',334);stroke(river,'#8bc8bb',308);
      stroke(river,'#59acb1',284);stroke(river,'#459aa9',243);
      for(const [j,k] of [-87,-45,23,76].entries()){
        g.save();g.translate(0,k);stroke(river,'#d3f7ee60',2,[18+j*11,23,6,52]);g.restore();
      }
      // Cast the narrow deck's shadow on the water, below the road surface.
      const span=roadAt(bridge);
      rect(span.x-86,span.y+14,212,621,'#16445d54');
      // Gravel shoulders, metal edge strips and raised kerbs.
      stroke(surface,'#37574655',72);stroke(surface,'#b0b890',59);
      stroke(surface,'#d0c6a8',50);stroke(surface,'#8f927f',29);
      stroke(surface,'#303c40',10);fill(surface,'#505c66');
      fill(surface,g.createPattern(grain,'repeat'));
      for(const {side,border,edge,rail,curbs,wear} of edges){
        for(const mark of wear)stroke(mark,'#14243117',15);
        stroke(edge,'#bac2c0',10);
        for(const curb of curbs){
          stroke(curb,'#38434a',19);stroke(curb,'#f6f2e5',16);
          stroke(curb,'#e65747',16,[22,22]);stroke(curb,'#ffffff4a',2);
        }
        stroke(border,'#f5f4e9',3.2);
        g.save();g.translate(4,6);stroke(rail,'#162d3452',11);g.restore();
        stroke(rail,'#374957',9);stroke(rail,'#adbac0',6);stroke(rail,'#e7edef',2);
        for(let d=side>0?464:0;d<finish+355;d+=55){
          const p=roadAt(d,side*(course.width(d)+35));if(!near(p.x,p.y,12))continue;
          align(p,()=>{rect(-3,-6,6,12,'#485964');rect(-2,-5,4,6,'#f2f5f0')});
        }
      }
      for(const path of tireMarks)stroke(path,'#101a241c',3.8);
      stroke(centre,'#f5f5e5bd',2.7,[26,26]);
      // Concrete bridge deck, transverse expansion joints and hazard reflectors.
      const entrance=span;
      if(near(entrance.x,entrance.y+317,445))align(entrance,()=>{
        rect(-3,-97,640,194,'#465359');rect(0,-77,634,154,'#69747d');
        rect(0,-77,634,154,g.createPattern(grain,'repeat'));
        for(let x=0;x<=634;x+=79)rect(x,-76,2,152,'#34454e90');
        for(const side of [-1,1]){
          rect(0,side*65-2,634,3,'#efefdf');
          rect(0,side*80-6,634,12,'#b9c6ca');
          for(let x=0;x<634;x+=26)rect(x,side*80-5,13,10,x%52?'#f5cb42':'#25313c');
        }
        for(let x=6;x<622;x+=44)rect(x,-1,24,2,'#f0eddfc9');
      });
      // Chevron boards face the driver on the outside of each major curve.
      for(const [index,[a,b]] of bends.entries()){
        for(let d=a+74;d<b;d+=index===2?90:142){
          const side=Math.sign(roadAt(d-15).angle-roadAt(d+15).angle);
          if(!side)continue;
          const p=roadAt(d,side*(course.width(d)+42));if(!near(p.x,p.y))continue;
          align(p,()=>{
            rect(-15,-6,34,21,'#182e3a51');rect(-17,-11,34,21,'#1e2b36');rect(-15,-9,30,17,'#ffd142');
            fill(new Path2D('M-11 -8H-5L1 0L-5 7H-11L-5 0ZM1 -8H7L13 0L7 7H1L7 0Z'),'#1d2731');
          });
        }
      }
      for(let n=150;n<finish-350;n+=271){
        const lane=n>course.slalom&&n<course.slalom+1260?((Math.round((n-course.slalom-180)/221)%2)?-65:65):0;
        const p=roadAt(n,lane);if(!near(p.x,p.y))continue;
        align(p,()=>stroke(new Path2D('M-15 -13L0 0L-15 13M-2 -13L13 0L-2 13'),'#edf0e5a8',4));
      }
      // Rubber buffers sit outside the driving line, between the turn signs.
      for(let d=turn+52;d<turn+633;d+=12){
        const a=roadAt(d,200);
        if(!near(a.x,a.y,14))continue;
        align(a,()=>{
          for(let i=0;i<2;i++){
            const x=5*i,y=12*i;
            g.beginPath();g.arc(x+2,y+3,10.7,0,Math.PI*2);g.fillStyle='#24312568';g.fill();
            g.beginPath();g.arc(x,y,10.5,0,Math.PI*2);
            g.fillStyle=(Math.floor((d-turn)/48)%4===0)?'#f4ece0':'#222d35';g.fill();
            g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fillStyle='#0d191f';g.fill();
            g.beginPath();g.arc(x,y,8,Math.PI,Math.PI*1.73);g.strokeStyle='#ffffff42';g.lineWidth=1.5;g.stroke();
          }
        });
      }
      // The planted island ends at the actual cone arc.
      const island=roadAt(turn+Math.PI*106,-212);
      if(near(island.x,island.y,178)){
        for(const [dx,dy,r,i] of [[-11,-133,39,3],[11,-95,37,0],[-14,-60,29,2]]){
          g.drawImage(trees[i],island.x+dx-r,island.y+dy-r,r*2,r*2);
        }
        const x=island.x,y=island.y-4;
        rect(x-28,y-16,62,39,'#23393866');rect(x-31,y-19,62,37,'#243741');
        rect(x-30,y-18,60,3,'#ffcd35');g.textAlign='center';g.fillStyle='#faf6ea';
        g.font='bold 23px monospace';g.fillText('06',x,y+10);
      }
      for(const d of [75,finish-67]){
        const p=roadAt(d);if(!near(p.x,p.y,151))continue;
        align(p,()=>{for(let i=0;i<2;i++)for(let j=0;j<20;j++)
          rect(-14+i*14,j*14-140,14,14,(i+j)%2?'#fff':'#1b2834')});
      }
      const p=roadAt(straight);
      if(near(p.x,p.y,151))align(p,()=>rect(-2,-138,4,276,'#ffd142'));
    });
  }
  function paintTrack(){
    const x0=Math.floor((camera.x-700)/tileSize),y0=Math.floor((camera.y-330)/tileSize);
    const x1=Math.floor((camera.x+700)/tileSize),y1=Math.floor((camera.y+330)/tileSize);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const key=y*100+x;
      const sheet=tiles.get(key)||paintTile(x,y);
      tiles.delete(key);tiles.set(key,sheet);
      gTile(sheet,x*tileSize,y*tileSize);
    }
    while(tiles.size>16)tiles.delete(tiles.keys().next().value);
  }
  function gTile(sheet,x,y){
    // Align adjoining tiles to device pixels to prevent seams during camera motion.
    const m=c.getTransform();
    if(m.b===0&&m.c===0){
      const l=Math.round(m.a*x+m.e),t=Math.round(m.d*y+m.f);
      const r=Math.round(m.a*(x+tileSize)+m.e),b=Math.round(m.d*(y+tileSize)+m.f);
      c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(sheet,2,2,tileSize,tileSize,l,t,r-l,b-t);c.restore();
    }else c.drawImage(sheet,2,2,tileSize,tileSize,x,y,tileSize+.5,tileSize+.5);
  }
  const camera={x:0,y:0};
  function world(q){return {x:camera.x+(q.x-640)/scale,y:camera.y+(q.y-366)/scale}}
  const visible=(x,y,r=50)=>Math.abs(x-camera.x)<640/scale+r&&Math.abs(y-camera.y)<295/scale+r;
  function ellipse(x,y,w,h,ink){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=ink;c.fill();
  }
  function drawRoad(){
    c.lineJoin='round';c.lineCap='round';
    paintTrack();
    if(visible(221,-221,285)){
      box(128,-450,181,466,12,'#616f77');
      path('M140-437Q140-450 155-450H293Q309-450 309-434V0Q309 16 293 16H140',null,'#97a2af',2);
      for(const x of [149,248]){
        box(x,-275,57,122,2,'#56656e','#f6f7ef',3);
        mid('P',x+28,-213,23,'#cbd7da');
      }
      box(225,-277,24,126,9,'#638949','#fff',2);
      for(let i=0;i<4;i++)line(232,-253+i*26,241,-263+i*26,'#afceb4',2);
    }
    for(const a of skids)if(visible(a.x,a.y))at(a.x,a.y,1,()=>{
      c.rotate(a.a);c.globalAlpha=.24*Math.min(1,6-s.clock+a.t);
      for(const k of [-14,14])line(-23,k,-33,k,'#0e171e',3.7);
    });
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
    const col=s.takeover?'#ff5633':'#39f3d3';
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
      c.lineWidth=36;c.strokeStyle='#13252e4a';c.stroke();
      c.lineWidth=32;c.strokeStyle=col+'42';c.stroke();
      c.lineWidth=2.5;c.strokeStyle=col+'be';c.stroke();
      const phase=reduced?0:s.clock*94%80;
      for(let d=41+phase;d<span-13;d+=80){
        const q=point(d),r=point(d+4);
        at(q.x,q.y,1,()=>{
          c.rotate(Math.atan2(r.y-q.y,r.x-q.x));
          path('M-9 -8L1 0L-9 8',null,'#17383d',7);path('M-9 -8L1 0L-9 8',null,col,4.5);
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
