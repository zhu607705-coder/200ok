'use strict';

// One cell equals the diameter of a loose shortcut. Use a fixed scale per
// viewport, independent of the player's height and of the number of pieces.
function dropRadius(){
  const gap=layout.floor-layout.anchors[0].y+layout.radius;
  return Math.max(layout.radius,Math.min(42,W/11,gap/10.4));
}
const widthUnits=t=>t.id===17||t.id===26?2.45:t.id===33&&t.halfW>25?1.95:1;
const pieceHalf=(t,r)=>widthUnits(t)*r;
const loose=t=>t.phase==='falling'||t.phase==='landed';
const bodies=new Map(),anchorsById=new Map();
const {Engine,Bodies,Body,Composite,Sleeping}=Matter;
let engine,pusher;

function buildWorld(){
  bodies.clear();anchorsById.clear();
  engine=Engine.create({enableSleeping:true,positionIterations:12,velocityIterations:10});
  engine.gravity.scale=.00158*actorScale();
  const wall={isStatic:true,friction:1,frictionStatic:5,restitution:.025};
  Composite.add(engine.world,[
    Bodies.rectangle(W/2,layout.floor+40,W+160,80,wall),
    Bodies.rectangle(-40,H/2,80,H*3,wall),
    Bodies.rectangle(W+40,H/2,80,H*3,wall)
  ]);
  pusher=Bodies.rectangle(-100,-100,2*bodyHalf(),52*actorScale(),{
    isStatic:true,friction:.22,restitution:.05,chamfer:{radius:5*actorScale()}
  });
  Composite.add(engine.world,pusher);
  for(const t of tiles){
    if(loose(t))spawnPiece(t);
    if(t.phase==='docked')anchorPiece(t);
  }
}
function anchorPiece(t){
  const slot=stairSlot(t.id);
  const body=Bodies.rectangle(slot.x,slot.y,slot.hw*2,slot.hh*2,{isStatic:true,friction:.8});
  anchorsById.set(t.id,body);
  Composite.add(engine.world,body);
}
function spawnPiece(t){
  const r=dropRadius(),hw=pieceHalf(t,r);
  const material={friction:.82,frictionStatic:5,frictionAir:.012,restitution:.14,
    density:.001,sleepThreshold:42,slop:.025};
  const x=clamp(t.x,hw,W-hw);
  // The facets provide rolling resistance. Wide controls can tip over a ledge.
  const b=hw>r?Bodies.rectangle(x,t.y,hw*2,r*2,{...material,chamfer:{radius:.24*r}})
    :Bodies.polygon(x,t.y,12,r/Math.cos(Math.PI/12),material);
  Body.setInertia(b,b.inertia*1.6);
  Body.setAngle(b,t.spin);
  Body.setVelocity(b,{x:t.vx/60,y:t.vy/60});
  bodies.set(t.id,b);
  Composite.add(engine.world,b);
}
function removePiece(t){
  const b=bodies.get(t.id)||anchorsById.get(t.id);
  if(!b)return;
  Composite.remove(engine.world,b);
  anchorsById.delete(t.id);
  bodies.delete(t.id);
  // Losing a support wakes the neighbours. Gravity decides which ones fall.
  for(const other of bodies.values())Sleeping.set(other,false);
}
// Intersect the footprint of the player's shoes with the top edges of the
// current polygon. A sloping tab should not act like its bounding rectangle.
function pieceSurface(t,x){
  const b=bodies.get(t.id);
  const xs=b.vertices.map(v=>v.x),left=Math.min(...xs),right=Math.max(...xs);
  const u=clamp(x,left+.01,right-.01);
  let y=Infinity;
  for(let i=0;i<b.vertices.length;i++){
    const a=b.vertices[i],d=b.vertices[(i+1)%b.vertices.length];
    if(a.x===d.x || (u-a.x)*(u-d.x)>0)continue;
    y=Math.min(y,a.y+(d.y-a.y)*(u-a.x)/(d.x-a.x));
  }
  const margin=widthUnits(t)>1?0:dropRadius()*.2;
  return {id:t.id,x:(left+right)/2,y,w:right-left-2*margin};
}
// Transfer a sustained shove through contacting neighbours, including bodies
// put to sleep by the engine. A piece resting on top is carried by friction.
function shove(first,dir){
  const line=[first], r=dropRadius();
  for(const a of line){
    const aEdge=dir>0?a.bounds.max.x:a.bounds.min.x;
    for(const b of bodies.values()){
      if(line.includes(b)||(b.position.x-a.position.x)*dir<=0)continue;
      const gap=dir*((dir>0?b.bounds.min.x:b.bounds.max.x)-aEdge);
      const overlap=Math.min(a.bounds.max.y,b.bounds.max.y)-Math.max(a.bounds.min.y,b.bounds.min.y);
      if(gap<2.2 && overlap>r*.83 && Math.abs(a.position.y-b.position.y)<r*1.08)line.push(b);
    }
  }
  const front=dir>0?Math.max(...line.map(b=>b.bounds.max.x)):Math.min(...line.map(b=>b.bounds.min.x));
  const room=Math.max(0,dir>0?W-front:front);
  const speed=Math.min(room,actorScale()*Math.max(105,184-12*line.length)/60);
  for(const b of line){
    Sleeping.set(b,false);
    b.shoveTime=.08;
    // Prevent a rolling contact from locking two neighbouring icons together.
    b.friction=.075;b.frictionStatic=.15;
    Body.setAngularVelocity(b,b.angularVelocity*.65);
    Body.setVelocity(b,{x:dir*speed,y:b.velocity.y});
  }
}
function pushAcross(dx){
  const p=player,dir=Math.sign(dx);
  p.pushing=null;
  const held=drag||Number(pressed.has('right'))-Number(pressed.has('left'));
  if(!held)p.pushRecorded=false;
  if(!dir)return;
  let step=Math.abs(dx),contact=null;
  for(const [id,b] of bodies){
    if(id===p.on || (b.position.x-p.x)*dir<=0)continue;
    if(p.y<=b.bounds.min.y+4 || p.y-50*actorScale()>=b.bounds.max.y)continue;
    const near=dir>0?b.bounds.min.x:b.bounds.max.x;
    const gap=dir*(near-p.x)-bodyHalf();
    if(gap>step+.6||gap< -bodyHalf())continue;
    contact={id,b};step=clamp(gap,0,step);
  }
  if(contact && Math.sign(held)===dir && p.on==='floor'){
    if(!boss&&!p.pushRecorded){checkpoint();p.pushRecorded=true;}
    p.pushing=contact.id;
    shove(contact.b,dir);
  }
  const next=clamp(p.x+dir*step,bodyHalf(),W-bodyHalf());
  p.vx=(next-p.x)/dt;
  p.x=next;
}
function stepBodies(){
  const p=player,s=actorScale();
  // Grounded player is a moving obstacle. Airborne contacts are handled
  // by the swept foot/hood tests in movePlayer, allowing jumps onto pieces.
  const active=p.on==='floor'&&!p.jumpBuffer;
  Body.setPosition(pusher,active?{x:p.x,y:p.y-26*s}:{x:-200,y:-200});
  if(!bodies.size)return;
  for(const b of bodies.values()){
    if(b.shoveTime>0){
      b.shoveTime-=dt;
      if(b.shoveTime<=0){
        b.friction=.82;b.frictionStatic=5;
        Body.setVelocity(b,{x:b.velocity.x*.31,y:b.velocity.y});
        Body.setAngularVelocity(b,b.angularVelocity*.4);
      }
    }
  }
  const head=p.y-56*s;
  for(let i=0;i<3;i++)Engine.update(engine,1000/180);
  for(const t of tiles){
    const b=bodies.get(t.id);
    if(!b)continue;
    if(!active&&p.on!==t.id&&t.y+dropRadius()<=head&&b.bounds.max.y>=head&&
      b.bounds.min.x<p.x+bodyHalf()&&b.bounds.max.x>p.x-bodyHalf()&&b.velocity.y>0){
      Body.translate(b,{x:0,y:head-b.bounds.max.y});
      deflect(t);
    }
    t.x=b.position.x;t.y=b.position.y;t.spin=b.angle;
    t.vx=b.velocity.x*60;t.vy=b.velocity.y*60;
    const quiet=b.isSleeping|| (b.speed<.2 && b.angularSpeed<.025);
    t.quiet=quiet?(t.quiet||0)+1:0;
    t.phase=b.isSleeping||t.quiet>=5?'landed':'falling';
    if(t.phase==='landed'&&!t.landingAnnounced){
      t.landingAnnounced=true;
      tone(240,106,.09);
      notify('shortcut-land',t);
    }
  }
}
function deflect(t){
  const b=bodies.get(t.id);
  if(!b)return;
  Sleeping.set(b,false);
  Body.setVelocity(b,{x:(Math.sign(t.x-player.x)||player.face)*3*actorScale(),y:-4*actorScale()});
  tone(320,190,.08);
}
