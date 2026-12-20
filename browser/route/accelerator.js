'use strict';

// The tread and the heel are rigid links. The face, foot contact, spring and
// loose shard all use this same set of joints in world space.
function makeAccelerator(x=640,y=316){
  const scale=.68,heel=43,toe=99,rest=.54,stroke=.48,w=52,returnTime=2.25;
  const pivotX=x+(heel+toe)*Math.sin(rest),pivotY=y+(heel+toe)*Math.cos(rest);
  const steel='#29333e',edge='#101923',gold='#ffbb13';
  function joints(load,bracket,age){
    const broken=bracket==='broken';
    // Once disconnected the spring returns the surviving rocker to its stop.
    const compression=broken?Math.max(0,1-age*7)**2:load;
    const angle=rest+stroke*compression;
    const bend=bracket==='bent'?.285:0;
    const upper=angle+bend;
    const splitX=pivotX-heel*Math.sin(angle),splitY=pivotY-heel*Math.cos(angle);
    const tipX=splitX-toe*Math.sin(upper),tipY=splitY-toe*Math.cos(upper);
    return {angle,upper,bracket,age,load:compression,splitX,splitY,x:tipX,y:tipY,w};
  }
  // Keep the resting toe in double-jump range. Scale all moving contacts
  // around it, including the detached plate, with clearance above the roof.
  function lever(load,bracket='intact',age=0){
    const q=joints(load,bracket,age);
    return {...q,x:x+(q.x-x)*scale,y:y+(q.y-y)*scale,
      splitX:x+(q.splitX-x)*scale,splitY:y+(q.splitY-y)*scale};
  }
  function detach(pose){
    return {x:(pose.x+pose.splitX)/2,y:(pose.y+pose.splitY)/2,angle:-pose.upper,
      vx:-184,vy:-104,bounced:false,state:'fall',cd:0};
  }
  function bottom(angle){return scale*(Math.abs(Math.cos(angle))*(toe/2+3)+Math.abs(Math.sin(angle))*17)}
  function bolt(x,y,r){
    at(x,y,r/8,()=>{
      dot(0,0,9,edge);dot(0,0,7.2,'#b4c0ca');
      path('M-4 0L-2-3.5H2L4 0L2 3.5H-2Z',steel);
      line(-4,-4.6,0,-6,'#fff',1.25);
    });
  }
  function base(){
    // A slotted mounting rail, a return stop and two cheek plates.
    path('M-168 9L-149 0H6L29 8V15H-161Z',steel,edge,2);
    path('M-166 9L-150 1H7L28 8Z','#8996a3',edge,1.5);
    line(-156,12,-8,12,'#657280',2);
    for(const i of [-153,-77,14])box(i,5,13,3,1.5,edge);
    c.save();c.translate(-34,0);
    path('M-108 4V-21L-102-27H-79L-70-17V5Z','#374657',edge,2);
    path('M-105-20L-101-24H-80L-75-19Z','#919eaa');
    for(let i=0;i<4;i++)line(-106+i*5,-15,-106+i*5,0,'#657888',2);
    c.restore();
    path('M-32 5L-14-10Q3-29 15-4L20 6Z','#465363',edge,2);
    box(-67,-2,23,7,2,'#131f2c');line(-63,-3,-48,-3,'#68727a',1.4);
  }
  function linkage(pose){
    const {upper,bracket,splitX,splitY,age}=pose;
    const fixedX=pivotX-122,fixedY=pivotY-15;
    const loose=bracket==='broken';
    const travel=loose?clamp(age/.16,0,1):0;
    const jointX=loose?fixedX+43-16*travel:splitX-34*Math.sin(upper)-21*Math.cos(upper);
    const jointY=loose?fixedY-28*travel:splitY-34*Math.cos(upper)+21*Math.sin(upper);
    const length=Math.hypot(jointX-fixedX,jointY-fixedY);
    at(fixedX,fixedY,1,()=>{
      c.rotate(Math.atan2(jointY-fixedY,jointX-fixedX));
      box(0,-4,length,8,1,'#697583',edge,1.5);
      line(3,-1.5,length-3,-1.5,'#f9fbff',1.7);
      // The piston slides in its sleeve. Its coils change pitch under load.
      box(1,-8,Math.min(19,length*.46),16,3,steel,edge,1.5);
      const gap=(length-15)/6;
      for(let i=0;i<6;i++){
        const a=8+gap*i;
        line(a,-6,a+gap*.7,6,edge,4.7);
        line(a,-6,a+gap*.7,6,'#9badbd',2.5);
        line(a,-6,a+gap*.27,-1,'#fff',1.3);
      }
      box(length-9,-8,4,16,1,steel);
      bolt(0,0,6);
      bolt(length,0,5);
    });
  }
  // The fracture line is shared by both halves, including after separation.
  const seam='M-17 0L-10-4L-6 2L2-3L7 2L12-2L17 0';
  function plate(top,broken){
    const a=top?-toe:0,b=top?0:heel;
    const rim=c.createLinearGradient(-19,0,19,0);
    ['#7e8a91','#f6f4ec','#c1c6c5','#fffef9','#98a4ac'].forEach((v,i)=>rim.addColorStop(i/4,v));
    const cap='L14-92Q14-99 7-99H-7Q-14-99-14-92L-17 0';
    if(!broken){
      path('M-14 43L-23 37L-22-92L-14-99Z',steel,edge,1.8);
      path('M17 0'+cap+'L-17 37Q-17 43-11 43H11Q17 43 17 37Z',rim,edge,1.9);
    }else if(top){
      path('M-17 1L-22-3L-22-92L-14-98L-12 0Z',steel,edge,1.8);
      path(seam+cap+'Z',rim,edge,1.9);
    }else{
      path('M-21-2L-22 34L-12 44H12L18 0Z',steel,edge,1.7);
      path(seam+'L17 37Q17 43 11 43H-11Q-17 43-17 37Z',rim,edge,1.9);
    }
    for(const side of [-1,0,1]){
      const u=side*(top?8:9.5),v=side*9.5;
      const from=a+(top?8:5),to=broken?b-(top?5:8):heel-8;
      line(u,from,v,to,'#141b24',5.4);
      line(u-1.4,from+1,v-1.4,to-1,'#414952',1.15);
    }
    if(top)line(-9,-95,8,-95,'#fff',1.4);
    else line(-12,39,11,39,'#818d94',1.4);
    if(broken)path(seam,null,edge,2.4);
  }
  function draw(world,cooldown){
    const pose=joints(world.load,world.bracket,world.age);
    const {angle,upper,bracket,age,splitX,splitY}=pose;
    const bent=bracket==='bent',snapped=bracket==='broken';
    if(snapped&&age>.86)return;
    c.save();
    c.translate(x,y);c.scale(scale,scale);c.translate(-x,-y);
    if(snapped)c.globalAlpha=clamp((.86-age)/.32,0,1);
    at(pivotX,pivotY,1,base);
    linkage(pose);
    at(splitX,splitY,1,()=>{
      if(bracket==='intact'){
        c.rotate(-angle);plate(true,false);
        return;
      }
      c.save();c.rotate(-angle);plate(false,true);c.restore();
      if(bent){
        c.rotate(-upper);plate(true,true);
        path(seam,null,'#e04b2d',2.3);
      }else{
        for(let i=0;i<9;i++)at((i-4)*age*83,age*(640*age-115-i*31),1,()=>{
          c.rotate(age*(i+6));path('M-3 -4L6 0L-2 5Z',i%3?'#90979d':gold);
        });
      }
    });
    at(pivotX,pivotY,1,()=>{
      path('M-23 6L-13-6Q-6-18 6-11L18 5Z','#546171',edge,1.7);
      bolt(0,0,9);
      if(!snapped&&cooldown!==null){
        const u=clamp(1-cooldown/returnTime,0,1);
        box(-68,8,49,4,2,edge);
        if(u)box(-68,8,49*u,4,2,bent?'#ff694b':gold);
      }
    });
    if(!snapped&&cooldown===0){
      at(pose.x,pose.y-14,1,()=>path('M-9-6H9L0 3Z',gold,edge,1.4));
    }
    c.restore();
  }
  function loose(d){
    at(d.x,d.y,scale,()=>{c.rotate(d.angle);c.translate(0,toe/2);plate(true,true)});
  }
  return {x,y,w,scale,pivotX:x+(pivotX-x)*scale,pivotY:y+(pivotY-y)*scale,
    baseY:y+(pivotY+16-y)*scale,returnTime,lever,detach,bottom,draw,loose};
}
