'use strict';

function createScanMaze(canvas){
  const ctx=canvas.getContext('2d');
  const cell=44,n=41,width=n*cell,height=width,start={x:12*cell,y:height};
  const radius=10,body=24,gravity=1360,jumpSpeed=520;
  // Coordinates are corridor centerlines. Each passage spans two modules.
  const paths=[
    [[12,41],[12,37],[18,37],[18,31],[26,31],[26,26],[20,26],[20,20],[25,20],[25,12],[29,12],[29,0]],
    [[12,37],[9,37],[9,24],[15,24],[15,20],[20,20]],
    [[15,20],[11,20],[11,11],[20,11],[20,5],[29,5]],
    [[26,31],[35,31],[35,19],[30,19],[30,22]],
    [[35,26],[30,26]],
    [[18,31],[14,31],[14,28]],
    [[18,37],[23,37],[23,35]],
    [[9,28],[4,28],[4,22],[6,22]],
    [[11,16],[4,16],[4,11],[6,11]],
    [[20,11],[20,15],[16,15]],
    [[20,5],[13,5],[13,2]],
    [[25,15],[35,15],[35,11]],
    [[35,31],[35,37],[29,37],[29,35]]
  ];
  const open=new Uint8Array(n*n),blocks=[],platforms=[],trail=new Set(),seen=new Set();
  const clear=(x,y)=>x>=0&&x<n&&y>=0&&y<n&&open[y*n+x];
  for(const path of paths)for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i];
    for(let a=Math.min(x,u)-1;a<=Math.max(x,u);a++)
      for(let b=Math.min(y,v)-1;b<=Math.max(y,v);b++)
        if(b>=0&&b<n)open[b*n+a]=1;
  }
  // Merge solid modules in each row. The texture and collisions share the same mask.
  for(let y=0;y<n;y++)for(let x=0;x<n;){
    if(clear(x,y)){x++;continue}
    const first=x++;
    while(x<n&&!clear(x,y))x++;
    blocks.push({x:first*cell,y:y*cell,w:(x-first)*cell,h:cell});
  }
  blocks.push({x:0,y:height,w:width,h:cell},{x:0,y:-cell,w:width,h:cell});
  // One-way ledges at corridor mouths. Long climbs require alternating wall jumps.
  const shelves={12:[38],18:[32],26:[27],20:[21,6,12],25:[16,13],29:[6,1],
    9:[29,25,34],15:[21],11:[17,12],35:[32,27,20],4:[23],14:[29],
    23:[36],13:[3],30:[20]};
  for(const [col,rows] of Object.entries(shelves))for(const row of rows){
    const x=Number(col);
    if(clear(x,row)&&clear(x-1,row))platforms.push({x:(x-1)*cell,y:row*cell,w:2*cell});
  }
  let saved=false;
  function explore(){
    const x=Math.floor(p.x/cell),y=Math.floor((p.y-12)/cell);
    for(let j=y-3;j<=y+3;j++)for(let i=x-4;i<=x+4;i++)
      if(clear(i,j))seen.add(j*n+i);
    if(clear(x,y))trail.add(y*n+x);
  }
  function reset(){
    release();wall=lastWall=lock=0;airJump=1;
    const x=saved?20*cell:start.x,y=saved?21*cell:start.y;
    Object.assign(p,{x,y,px:x,py:y,vx:0,vy:0,on:'floor'});
    viewX=x;viewY=y-80;explore();
  }
  const keys=new Set();
  const p={id:1,...start,px:start.x,py:start.y,vx:0,vy:0,face:1,on:'floor',
    burst:0,hurt:0,land:0,brake:0,stun:0,slash:0,castPose:0};
  let wall=0,lastWall=0,lock=0,airJump=1,done=false,time=0,viewX=start.x,viewY=start.y-100;
  let doubleJumps=0,wallJumps=0;
  const branches=new Set();
  arenaRig.init(p);
  arenaRig.step(p,0);

  function wallsAt(){
    for(const block of blocks){
      if(p.y-3<=block.y||p.y-body+3>=block.y+block.h)continue;
      if(Math.abs(p.x+radius-block.x)<2)return 1;
      if(Math.abs(p.x-radius-block.x-block.w)<2)return -1;
    }
    return 0;
  }
  function jump(){
    if(done)return;
    if(p.on){p.on=null;p.vy=-jumpSpeed;p.y-=1;return}
    if(wall&&wall!==lastWall){
      lastWall=wall;
      p.vx=-wall*340;p.vy=-525;p.face=-wall;lock=.2;wallJumps++;
      tone(270,610,.09);
    }else if(airJump){
      airJump--;doubleJumps++;p.vy=-jumpSpeed;
      tone(380,730,.07);
    }
  }
  function act(action,active=true){
    if(action==='down'&&active&&p.on&&platforms.some(b=>b.y===p.y&&p.x-radius>=b.x&&p.x+radius<=b.x+b.w)){
      p.y+=2;p.on=null;p.vy=95;return;
    }
    if(action==='jump'){if(active)jump();return}
    if(action!=='left'&&action!=='right')return;
    if(active)keys.add(action);else keys.delete(action);
  }
  function release(){keys.clear()}
  function tick(dt){
    if(done)return;
    p.px=p.x;p.py=p.y;
    time+=dt;
    const axis=Number(keys.has('right'))-Number(keys.has('left'));
    lock=Math.max(0,lock-dt);
    if(!lock){
      const target=axis*287;
      p.vx+=clamp(target-p.vx,-2060*dt,2060*dt);
      if(axis)p.face=axis;
    }
    let x=p.x+p.vx*dt;
    for(const b of blocks){
      if(p.y<=b.y+.1||p.y-body>=b.y+b.h)continue;
      if(p.vx>0&&p.x+radius<=b.x+.01&&x+radius>b.x){x=b.x-radius;p.vx=0}
      if(p.vx<0&&p.x-radius>=b.x+b.w-.01&&x-radius<b.x+b.w){x=b.x+b.w+radius;p.vx=0}
    }
    p.x=x;
    wall=wallsAt();
    p.vy=Math.min(p.vy+gravity*dt,wall&&axis===wall?102:670);
    let y=p.y+p.vy*dt,floor=null;
    for(const b of blocks){
      if(p.x+radius<=b.x||p.x-radius>=b.x+b.w)continue;
      if(p.vy>=0&&p.y<=b.y+.01&&y>=b.y){y=b.y;floor=b}
      if(p.vy<0&&p.y-body>=b.y+b.h-.01&&y-body<b.y+b.h){y=b.y+b.h+body;p.vy=0}
    }
    for(const b of platforms){
      if(p.vy>=0&&p.x+radius>b.x&&p.x-radius<b.x+b.w&&p.y<=b.y&&y>=b.y){y=b.y;floor=b}
    }
    if(floor){p.vy=0;p.on='floor';lastWall=0;airJump=1}
    else p.on=null;
    p.y=y;
    wall=wallsAt();
    explore();
    if(p.x<10*cell)branches.add('left');
    if(p.x>25*cell)branches.add('right');
    if(!saved&&Math.abs(p.x-20*cell)<cell&&Math.abs(p.y-21*cell)<cell){
      saved=true;tone(530,810,.15);
    }
    if(p.y<=cell&&Math.abs(p.x-29*cell)<cell){
      done=true;release();tone(525,985,.24);
    }
    arenaRig.step(p,time);
  }

  explore();
  const ink='#121922',mint='#16ba97';
  const texture=document.createElement('canvas');
  texture.width=texture.height=width;
  const art=texture.getContext('2d');
  art.fillStyle='#fff';art.fillRect(0,0,width,height);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(clear(x,y))continue;
    const edge=clear(x-1,y)||clear(x+1,y)||clear(x,y-1)||clear(x,y+1);
    art.fillStyle=!edge&&(x*37+y*53+x*y*7)%23<11?'#36424e':ink;
    art.fillRect(x*cell,y*cell,cell,cell);
  }
  for(const [x,y] of [[1,1],[33,1],[1,33]])for(let i=0;i<3;i++){
    art.fillStyle=i===1?'white':ink;
    art.fillRect((x+i)*cell,(y+i)*cell,(7-i*2)*cell,(7-i*2)*cell);
  }
  function preview(target){
    const c=target.getContext('2d'),s=target.width/n;
    c.fillStyle='#fff';c.fillRect(0,0,target.width,target.height);
    c.fillStyle='#070707';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      if(!clear(x,y)&&(x*37+y*53+x*y*7)%23>=9)c.fillRect(x*s,y*s,s,s);
    }
    for(const [x,y] of [[1,1],[33,1],[1,33]])for(let i=-1;i<3;i++){
      c.fillStyle=i%2?'white':'black';
      c.fillRect((x+i)*s,(y+i)*s,(7-i*2)*s,(7-i*2)*s);
    }
  }
  function minimap(w,h){
    const touch=matchMedia('(pointer:coarse)').matches;
    const size=Math.min(172,w*.26,h*.27),u=size/n;
    ctx.save();ctx.translate(18,h-size-(touch?90:18));
    ctx.fillStyle='#0d1424ed';ctx.strokeStyle='#ffffff80';ctx.lineWidth=1;
    ctx.beginPath();ctx.roundRect(-7,-7,size+14,size+14,9);ctx.fill();ctx.stroke();
    for(const cells of [seen,trail]){
      ctx.fillStyle=cells===trail?'#67dfca':'#8994a5';
      for(const k of cells)ctx.fillRect(k%n*u,Math.floor(k/n)*u,u+.35,u+.35);
    }
    function dot(x,y,r,color){
      ctx.beginPath();ctx.arc(x*u,y*u,r,0,Math.PI*2);
      ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#111827';ctx.stroke();
    }
    dot(29,1,3.5,'#6bfdb7');
    if(saved)dot(20,20,4,'#ffe790');
    dot(p.x/cell,(p.y-12)/cell,5+Math.sin(time*5), '#ff6049');
    ctx.restore();
  }
  function draw(reveal=1){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const close=Math.min(w/338,h/335),wide=Math.min(w,h)/(width+90);
    const scale=wide+(close-wide)*reveal;
    const targetX=clamp(p.x,w*.5/close-50,width-w*.5/close+50);
    const targetY=clamp(p.y-44,h*.5/close-92,height-h*.5/close+130);
    viewX+=(targetX-viewX)*.18;viewY+=(targetY-viewY)*.18;
    const x=width*.5+(viewX-width*.5)*reveal;
    const y=height*.5+(viewY-height*.5)*reveal;
    ctx.fillStyle=done?'#ecfdf7':ink;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w/2-x*scale,h/2-y*scale);ctx.scale(scale,scale);
    ctx.drawImage(texture,0,0);
    for(const b of platforms){
      ctx.fillStyle='#178b83';ctx.fillRect(b.x,b.y,b.w,3);
      ctx.fillStyle='#7fcdbe';
      for(let i=3;i<b.w;i+=9)ctx.fillRect(b.x+i,b.y+4,4,2);
    }
    ctx.fillStyle='#aedcd3';
    for(const k of trail){
      const a=k%n,b=Math.floor(k/n);
      if(!clear(a,b+1))ctx.fillRect((a+.5)*cell,(b+1)*cell-4,6,3);
    }
    ctx.textAlign='center';ctx.font='bold 13px "Microsoft YaHei",sans-serif';
    ctx.fillStyle='#087464';ctx.fillText('确认登录',29*cell,24);
    ctx.fillText('入口',start.x,height-61);
    ctx.fillStyle=saved?'#058c77':'#5e6896';
    ctx.fillText(saved?'已存档':'存档点',20*cell,21*cell-58);
    if(wall){ctx.fillStyle=mint;ctx.fillRect(p.x+wall*radius-1,p.y-20,3,18)}
    const size=.49+.37*(1-reveal);
    ctx.translate(p.x,p.y);ctx.scale(size,size);ctx.translate(-p.x,-p.y);
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.fillStyle='#fa553e';ctx.beginPath();
    ctx.moveTo(-8,-84);ctx.lineTo(8,-84);ctx.lineTo(0,-75);ctx.fill();
    ctx.restore();
    arenaRig.drawOn(ctx,p,false);ctx.restore();
    if(reveal>.98&&!done)minimap(w,h);
    if(done&&reveal<.4){
      ctx.fillStyle='#079974';ctx.beginPath();ctx.arc(w/2,h/2,54,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='white';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();
      ctx.moveTo(w/2-23,h/2);ctx.lineTo(w/2-6,h/2+17);ctx.lineTo(w/2+25,h/2-16);ctx.stroke();
    }
  }
  function drawArrival(target){
    const arrival=target.getContext('2d');
    arrival.clearRect(0,0,target.width,target.height);
    arrival.save();arrival.translate(target.width/2-p.x,target.height-9-p.y);
    arenaRig.drawOn(arrival,p,false);
    arrival.restore();
  }
  return {act,reset,get saved(){return saved},release,tick,draw,preview,drawArrival,get done(){return done},
    status(){return {saved,visited:trail.size,x:p.x,y:p.y,vx:p.vx,vy:p.vy,ground:!!p.on,wall,lastWall,airJump,doubleJumps,wallJumps,branches:[...branches],done}}
  };
}
