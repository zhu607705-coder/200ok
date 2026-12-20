'use strict';

// Both ends of the drive use the same side view, roof collider and controls.
function createShowroomVan(g,place){
  const p=g.p;
  const gate={x:420,y:169,w:404,h:289};
  const tag={x:821,y:309,w:281};
  const switchBar={x:681,w:528};
  const roofId='van-roof',bigWidth=438,smallWidth=154;
  const v={x:247,vx:0,large:true,scale:1,spin:0,drag:null,hit:0,latched:false,
    blocked:0,crossed:false,driven:0,pressed:false,depth:0};
  const onRoof=()=>p.on===roofId;
  const inAds=()=>g.escort.phase==='ads';
  function geometry(){
    const w=smallWidth+(bigWidth-smallWidth)*v.scale;
    const base=624-(inAds()?0:21-10*v.depth);
    return {x:v.x,w,base,spin:v.spin,top:base-w*477/1194,roofWidth:.52*w,
      rear:v.x-w*.294,front:v.x+w*.335};
  }
  function mount(){
    const b=geometry();
    place(b.x,b.top,roofId);
    if(!g.platforms.some(a=>a.id===roofId))g.platform(roofId,b.x-b.roofWidth/2,b.top,b.roofWidth);
    g.fx(b.x,b.top,'#23858b',8);
  }
  function start(){
    Object.assign(v,{x:247,vx:0,scale:1,large:true,spin:0,hit:0,latched:false,
      drag:null,pressed:false,depth:0,crossed:false,driven:0,climbed:false});
    g.move=1;mount();
  }
  function zoom(){
    if(!inAds()||v.latched)return;
    if(!v.large&&inAds()&&v.x>gate.x-48&&v.x<gate.x+gate.w+48){
      collide();return;
    }
    v.large=!v.large;
    tone(v.large?265:690,v.large?690:245,.13);
  }
  function collide(){
    if(v.hit>0)return;
    v.hit=.48;v.blocked++;g.shake=.07;tone(194,73,.09);
  }
  function build(offset=0){
    const b=geometry();
    if(b.top+offset<625)g.platform(roofId,b.x-b.roofWidth/2,b.top+offset,b.roofWidth);
    if(inAds()){
      const y=v.latched?gate.y:0;
      g.platform('ad-top',gate.x,y,gate.w,gate.y+gate.h-y,{wall:true});
      if(v.latched)g.platform('ad-tab',tag.x,tag.y,tag.w);
    }
  }
  function tick(dt){
    const riding=onRoof(),prev=geometry();
    v.hit=Math.max(0,v.hit-dt);
    v.scale+=clamp((v.large?1:0)-v.scale,-dt*4.6,dt*4.6);
    const b=geometry();
    const direction=v.drag===null?+g.held('right')-g.held('left'):clamp((v.drag-v.x)/70,-1,1);
    if(riding){
      g.move=0;p.vx=0;
      if(direction)p.face=Math.sign(direction);
    }else g.move=1;
    const drive=riding||v.drag!==null;
    const goal=drive?direction*(v.large?458:548):0;
    const brake=drive?(direction?1620:3100):v.pressed||v.latched?5000:1400;
    v.vx+=clamp(goal-v.vx,-dt*brake,dt*brake);
    const prior=v.x;
    v.x=clamp(v.x+v.vx*dt,b.w/2+16,1264-b.w/2);
    if(inAds()){
      // The van AND its rider must fit beneath the banner.
      const edge=gate.x+gate.w;
      if(b.top-64<gate.y+gate.h){
        const pad=b.w*.304;
        if(v.x>gate.x-pad&&v.x<edge+pad){
          v.x=prior<640?gate.x-pad:edge+pad;
          if(Math.abs(v.vx)>40)collide();
          v.vx=0;
        }
      }
      if(v.x>edge+48&&!v.large)v.crossed=true;
      const pinned=v.crossed&&v.x>edge+89&&v.scale>.86;
      if(pinned&&!v.latched){tone(382,884,.12);g.fx(v.x,b.top,'#e0b319',10)}
      v.latched=pinned;
      if(p.on==='ad-tab'||p.on==='ad-top')v.climbed=true;
    }else{
      // The switch is pressed only when both wheel centres rest on it.
      const rear=v.x-b.w*.294,front=v.x+b.w*.335;
      const parked=rear>=switchBar.x&&front<=switchBar.x+switchBar.w;
      if(parked!==v.pressed){
        tone(parked?360:642,parked?766:268,.13);
        g.fx(switchBar.x+switchBar.w/2,615,'#00877d',12);
      }
      v.pressed=parked;
      v.depth=clamp(v.depth+(parked?1:-1)*dt*6,0,1);
    }
    if(Math.abs(v.x-prior)<.001)v.vx=0;
    v.driven+=Math.abs(v.x-prior);
    v.spin+=(v.x-prior)/b.w;
    const surface=g.platforms.find(o=>o.id===roofId),next=geometry();
    if(surface){
      surface.x=v.x-next.roofWidth/2;surface.y=next.top;surface.w=next.roofWidth;
      if(riding){
        p.x=v.x+clamp(p.x-prev.x,-next.roofWidth*.38,next.roofWidth*.38);
        p.y=next.top;p.vy=0;
      }
    }
  }
  function command(key){
    if(inAds()&&p.y>gate.y+gate.h&&(key==='jump'||key==='dash')&&p.x>gate.x-12&&p.x<gate.x+gate.w+12){
      collide();return true;
    }
    if(onRoof()&&(key==='left'||key==='right')){g.keys.add(key);return true}
    return false;
  }
  function use(){if(onRoof())g.act('jump');else mount()}
  function contains(q){
    const b=geometry();
    return q.x>=b.x-b.w/2&&q.x<=b.x+b.w/2&&q.y>=b.top&&q.y<=b.base;
  }
  function draw(offset=0,launch=null){
    const b=geometry(),stationary=Math.abs(v.vx)<4;
    if(b.top+offset>663)return;
    at(v.x+(launch?.dx||0),b.base+offset,1,()=>{
      if(launch){
        c.translate(0,-launch.lift);c.rotate(launch.angle);
        c.scale(1,1-launch.squash);
      }
      c.save();c.scale(b.w*.54,b.w*.027);
      const glow=c.createRadialGradient(0,0,.14,0,0,1);
      glow.addColorStop(0,'#151c2a66');glow.addColorStop(1,'#151c2a00');
      dot(0,0,1,glow);c.restore();
      if(Math.abs(v.vx)>170||launch?.dx>2){
        const dir=v.vx>0?1:-1;
        for(let i=0;i<4;i++){
          const x=-(launch?1:dir)*(b.w*.44+(v.driven+(launch?.dx||0)+i*51)%89);
          line(x,-12-10*i,x-dir*48,-12-10*i,'#919eae75',1.6);
        }
      }
      carFleet.shuttle.tracking(b.w,v.spin*b.w+(launch?.dx||0));
      if(onRoof()){
        const y=b.top-b.base;
        box(-b.w*.16,y-2,b.w*.32,3,1,'#009790');
        if(stationary&&!v.pressed&&!v.latched){
          const t=g.touch?'◀    ▶':'A  ◀     ▶  D';
          box(-54,-b.w*.21-13,108,26,4,'#202a37cd');
          label(t,0,-b.w*.21,15,'white','center',700);
        }
      }
    });
  }
  return {v,gate,tag,switchBar,onRoof,mount,start,build,tick,use,zoom,command,contains,draw,geometry,
    status(){return {...v,...geometry(),riding:onRoof(),gate,switchBar}}};
}
