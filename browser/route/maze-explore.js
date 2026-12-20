'use strict';

// Build the optional guide on the same corridor centerlines as the QR mask.
// The player can leave the suggested path at any time.
function scanExplorer({ctx,cell,n,col,paths,p,reduce,seen,trail,clear}){
  const nodes=new Map();
  function node(x,y){
    const id=y*(n+1)+col(x);
    if(!nodes.has(id))nodes.set(id,{x:col(x),y,edges:new Set()});
    return nodes.get(id);
  }
  for(const path of paths){
    let [x,y]=path[0],prev=node(x,y);
    for(const [tx,ty] of path.slice(1)){
      while(x!==tx||y!==ty){
        x+=Math.sign(tx-x);y+=Math.sign(ty-y);
        const next=node(x,y);
        prev.edges.add(next);next.edges.add(prev);prev=next;
      }
    }
  }
  function links(target){
    const next=new Map([[target,null]]),queue=[target];
    for(const u of queue)for(const v of u.edges)if(!next.has(v)){
      next.set(v,u);queue.push(v);
    }
    return next;
  }
  const save=node(20,20),exit=node(29,0),toSave=links(save),toExit=links(exit);
  const tokens=[[12,38,0],[9,29,1],[18,32,1],[11,17,2],[25,16,2]].map(([x,y,id])=>({
    x:col(x)*cell+(col(12)===12?21:-21),y:y*cell-17,id,
  }));
  const found=new Set();
  let route=[],origin=null,hasSave=false,guide=false,map=false,burst=null,savePulse=-1,now=0,best=0;
  const teal='#008b78',warm='#ffb134',ink='#121b29';
  function updateRoute(saved){
    let nearest=null,dist=Infinity;
    for(const u of nodes.values()){
      const d=(p.x/cell-u.x)**2+((p.y-12)/cell-u.y)**2;
      if(d<dist){dist=d;nearest=u}
    }
    if(origin===nearest&&hasSave===saved)return;
    origin=nearest;hasSave=saved;
    const toward=saved?toExit:toSave;
    route=[];
    for(let u=nearest;u;u=toward.get(u))route.push(u);
  }
  function tick(time,saved,hand){
    now=time;
    if(saved&&!hasSave)savePulse=time;
    updateRoute(saved);
    best=Math.max(best,Math.min(100,Math.floor((n*cell-p.y)*100/((n-1)*cell))));
    if(burst&&time-burst.at>.8)burst=null;
    // Only the active part of the cut can collect a fragment. Never cut through a wall.
    if(!hand||p.slash<=.07||p.slash>.265)return;
    for(const token of tokens){
      if(found.has(token.id))continue;
      const dx=token.x-p.x,dy=token.y-(p.y-14);
      if(dx*hand < -9||Math.abs(dx)>39||Math.abs(dy)>24||
        !clear(Math.floor((p.x+dx*.5)/cell),Math.floor((p.y-14+dy*.5)/cell)))continue;
      found.add(token.id);burst={...token,at:time};
      tone(580,980,.09);tone(840,1380,.13,.07);
      if(found.size===3)tone(1020,1540,.19,.16);
    }
  }
  function poly(points,stroke,lw){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke();
  }
  function capsule(x,y,w,h,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function word(text,x,y,color,size=13){
    ctx.fillStyle=color;ctx.font='bold '+size+'px "PingFang SC",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y);
  }
  function diamond(x,y,r,fill,stroke){
    ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke();
  }
  function world(){
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    if(guide&&route.length>1){
      const points=route.map(v=>[v.x*cell,v.y*cell]);
      poly(points,'#05997818',6);
      ctx.setLineDash([1,10]);ctx.lineDashOffset=reduce.matches?0:-now*16;
      poly(points,'#00a88b95',2.4);ctx.setLineDash([]);
      for(let j=0;j<route.length-1;j++){
        const [x,y]=points[j],[a,b]=points[j+1];
        ctx.save();ctx.translate((x+a)*.5,(y+b)*.5);ctx.rotate(Math.atan2(b-y,a-x));
        poly([[-3,-4],[2,0],[-3,4]],teal,2);ctx.restore();
      }
    }
    for(const t of tokens){
      if(found.has(t.id))continue;
      const x=t.x,y=t.y+(reduce.matches?0:Math.sin(now*3+t.id)*1.85);
      const d=reduce.matches?0:Math.sin(now*3+t.id);
      capsule(x-9,y-9,18,18,2,'#201b22');
      capsule(x-7.5,y-7.5,15,15,1,'#ffb331');
      capsule(x-5,y-5,10,10,1,'#302031');
      word(String(t.id+1),x,y,'#fff6d3',8);
      ctx.fillStyle='#ec593b';
      ctx.fillRect(x+6,y-11-d,5,5);ctx.fillRect(x-12,y+6+d,4,4);
      if(!reduce.matches){
        const k=now*4+t.id;
        word('+',x+Math.cos(k)*14,y+Math.sin(k)*14,'#bc690a',8);
      }
    }
    if(burst&&!reduce.matches){
      const u=clamp((now-burst.at)/.5,0,1);
      ctx.globalAlpha=1-u;
      for(let i=0;i<9;i++){
        const a=i*2.4,r=(15+i%4*7)*Math.sqrt(u);
        const x=burst.x+Math.cos(a)*r,y=burst.y+Math.sin(a)*r+u*u*22;
        if(i%3===0)word('01+'[i/3],x,y,'#a14d00',6);
        else capsule(x-1,y-1,2.6,2.6,.2,i%2?'#ffaf1b':'#d34026');
      }
      ctx.globalAlpha=1;
    }
    if(savePulse>=0&&now-savePulse<.7&&!reduce.matches){
      const u=(now-savePulse)/.7;
      ctx.globalAlpha=1-u;ctx.beginPath();ctx.arc(save.x*cell,(save.y+1)*cell,6+53*u,0,Math.PI*2);
      ctx.lineWidth=2;ctx.strokeStyle=teal;ctx.stroke();
    }
    ctx.restore();
  }
  function overview(w,h){
    ctx.save();ctx.fillStyle='#080e1be0';ctx.fillRect(0,0,w,h);
    const space=Math.min(w-30,h-122),size=Math.max(84,space),u=size/n;
    const ox=(w-size)/2,oy=68+(h-122-size)/2;
    ctx.translate(ox,oy);
    capsule(-6,-6,size+12,size+12,8,'#394959');capsule(-4,-4,size+8,size+8,5,ink);
    for(let i=0;i<n*n;i++){
      const x=i%n,y=Math.floor(i/n);
      if(!clear(x,y))continue;
      ctx.fillStyle=trail.has(i)?'#15b79b':seen.has(i)?'#95bebe':'#465567';
      ctx.fillRect(x*u,y*u,u+.3,u+.3);
    }
    if(guide&&route.length){
      ctx.lineCap='round';ctx.lineJoin='round';
      poly(route.map(v=>[v.x*u,v.y*u]),'#80ffdb',Math.max(2,u*.32));
    }
    const r=clamp(u*.63,3,8);
    diamond(save.x*u,save.y*u,r+1,hasSave?'#58fec9':'white',ink);
    for(const t of tokens)if(!found.has(t.id)){
      const x=t.x/cell*u,y=t.y/cell*u;
      diamond(x,y,Math.max(8,r+2),warm,ink);
      word(String(t.id+1),x,y,'#472300',10);
    }
    const gx=exit.x*u;
    capsule(gx-u,0,2*u,4,2,'#76fbd7');
    capsule(gx-16,6,32,18,4,'#046951');
    word('出口',gx,15,'#fff',11);
    const px=p.x/cell*u,py=(p.y-12)/cell*u;
    ctx.beginPath();ctx.arc(px,py,r+1,0,Math.PI*2);ctx.fillStyle='#ff5349';ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();
    ctx.restore();
    const compact=w<420;
    if(h>460)word('同号噪点任选一个 · 共三组',w/2,oy+size+19,'#d9e6f4',11);
    if(!compact&&h>420&&w>860){
      const x=(w-size)/4;
      const lines=['A D   左右移动','空格   二段跳 / 蹬墙','S   下穿','J   挥刀','G   引路','M   收起地图'];
      for(let i=0;i<lines.length;i++)word(lines[i],x,h/2-80+i*32,'#ccdde9',14);
    }
    const gap=compact?70:103,base=w/2-1.5*gap;
    for(const [i,name] of ['你的位置','存档点','噪点','已暂停'].entries()){
      const x=base+gap*i;
      const color=['#ff655c','#80ffdb',warm,'white'][i];
      word(['●','◆','◆','Ⅱ'][i],x-(compact?25:34),h-23,color,12);
      word(name,x+6,h-23,'#fff',compact?11:14);
    }
  }
  function reset(){
    burst=null;savePulse=-1;map=false;updateRoute(hasSave);
  }
  updateRoute(false);
  return {tick,world,overview,reset,
    toggleMap(){map=!map},toggleGuide(){guide=!guide},
    get map(){return map},get guide(){return guide},get best(){return best},
    get count(){return found.size},
    status(){return {map,guide,best,collected:found.size,fragments:[...found],remaining:route.length-1}}
  };
}
