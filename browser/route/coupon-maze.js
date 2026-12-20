'use strict';

function createScanMaze(canvas,variant='classic'){
  const mirror=variant==='mirror',spring=variant==='spring';
  const col=i=>mirror?n-i:i;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=canvas.getContext('2d');
  const cell=44,n=41,width=n*cell,height=width;
  const start={x:col(12)*cell,y:height};
  const goalX=col(29)*cell,saveX=col(20)*cell;
  const eyes=[[1,1],[33,1],[mirror?33:1,33]];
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
        if(b>=0&&b<n)open[b*n+(mirror?n-1-a:a)]=1;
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
  for(const [key,rows] of Object.entries(shelves))for(const row of rows){
    const x=col(Number(key));
    if(clear(x,row)&&clear(x-1,row))platforms.push({x:(x-1)*cell,y:row*cell,w:2*cell});
  }
  let saved=false;
  function explore(){
    const x=Math.floor(p.x/cell),y=Math.floor((p.y-12)/cell);
    for(let j=y-3;j<=y+3;j++)for(let i=x-4;i<=x+4;i++)
      if(clear(i,j))seen.add(j*n+i);
    if(clear(x,y))trail.add(y*n+x);
  }
  // A rescue rests on a real one-way shelf. It never overrides the story save.
  let safe=null;
  function canRescue(){return !!safe&&p.y-safe.y>cell*2.5&&!done}
  function reset(near=false){
    release();blades.clear();impact.reset();struck=false;wall=lastWall=lock=0;airJump=1;
    const useSafe=near&&canRescue();
    const x=useSafe?safe.x:saved?saveX:start.x,y=useSafe?safe.y:saved?21*cell:start.y;
    if(!useSafe)safe=null;
    Object.assign(p,{x,y,px:x,py:y,vx:0,vy:0,on:'floor'});
    viewX=oldX=x;viewY=oldY=y-65;effects.length=0;contact=0;
    grace=queuedJump=0;explorer.reset();
    p.land=0;arenaRig.init(p);arenaRig.step(p,time);explore();
  }
  const keys=new Set();
  const p={id:1,scale:.8,...start,px:start.x,py:start.y,vx:0,vy:0,face:1,on:'floor',
    burst:0,hurt:0,land:0,brake:0,stun:0,slash:0,castPose:0};
  const blades=makeScanBlades(p),impact=makeBladeContact();
  let struck=false;
  const explorer=scanExplorer({ctx,cell,n,col,paths,p,reduce,seen,trail,clear});
  let grace=0,queuedJump=0;
  let wall=0,lastWall=0,lock=0,airJump=1,done=false,time=0,viewX=start.x,viewY=start.y-65;
  let oldX=viewX,oldY=viewY,contact=0;
  const effects=[];
  // No render-time chasing. Keep a stable horizontal pocket wide enough
  // for an entire shaft, then move the camera on the same fixed clock as p.
  function follow(dt){
    oldX=viewX;oldY=viewY;
    const dx=p.x-viewX,dy=p.y-65-viewY;
    viewX+=(dx-clamp(dx,-36,36))*(1-Math.exp(-13*dt));
    viewY+=(dy-clamp(dy,-27,27))*(1-Math.exp(-15*dt));
  }
  let impacts=0,bounces=0;
  function emit(kind,x,y,side=0){
    effects.push({kind,x,y,side,born:time});
    if(effects.length>12)effects.shift();
  }
  function boosted(){
    return spring&&(p.y===height||platforms.some(b=>b.y===p.y&&p.x+radius>b.x&&p.x-radius<b.x+b.w));
  }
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
    if(p.on||grace>0){
      const bounce=!!p.on&&boosted();grace=queuedJump=0;
      emit(bounce?'spring':'jump',p.x,p.y);
      if(bounce){bounces++;tone(198,880,.16);tone(440,990,.1,.048)}
      else tone(310,560,.067);
      p.land=0;p.on=null;p.vy=-(bounce?615:jumpSpeed);p.y-=1;return;
    }
    if(wall&&wall!==lastWall){
      emit('kick',p.x+wall*radius,p.y-11,wall);
      lastWall=wall;
      p.vx=-wall*340;p.vy=-525;p.face=-wall;lock=.2;wallJumps++;
      tone(270,610,.09);
    }else if(airJump){
      emit('double',p.x,p.y);
      airJump--;doubleJumps++;p.vy=-jumpSpeed;
      tone(380,730,.07);
    }else if(p.vy>0||Math.abs(p.vx)>90)queuedJump=.1;
  }
  function act(action,active=true){
    if(done)return;
    if(action==='rescue'&&active&&canRescue()&&!explorer.map){reset(true);tone(370,850,.13);return}
    if(action==='map'&&active){release(true);explorer.toggleMap();return}
    if(action==='guide'&&active){explorer.toggleGuide();return}
    if(explorer.map)return;
    if(action==='down'&&active&&p.on&&platforms.some(b=>b.y===p.y&&p.x-radius>=b.x&&p.x+radius<=b.x+b.w)){
      grace=queuedJump=0;p.y+=2;p.on=null;p.vy=95;return;
    }
    if(action==='blade'){if(!done)blades.press(active);return}
    if(action==='jump'){if(active)jump();return}
    if(action!=='left'&&action!=='right')return;
    if(active)keys.add(action);else keys.delete(action);
  }
  function release(keepCut=false){keys.clear();queuedJump=0;blades.release(keepCut)}
  function tick(dt){
    if(done||explorer.map)return;
    if(impact.tick()){
      oldX=viewX;oldY=viewY;p.px=p.x;p.py=p.y;
      return;
    }
    if(queuedJump>0&&(p.on||(wall&&wall!==lastWall))){queuedJump=0;jump()}
    grace=Math.max(0,grace-dt);queuedJump=Math.max(0,queuedJump-dt);
    p.px=p.x;p.py=p.y;
    time+=dt;blades.step(dt);
    if(blades.started)struck=false;
    while(effects.length&&time-effects[0].born>.48)effects.shift();
    if(p.land>0)p.land--;
    const axis=Number(keys.has('right'))-Number(keys.has('left'));
    lock=Math.max(0,lock-dt);
    if(!lock){
      const target=axis*287;
      p.vx+=clamp(target-p.vx,-2060*dt,2060*dt);
      if(axis)p.face=axis;
    }
    const speed=p.vx;
    let x=p.x+p.vx*dt,hit=0;
    for(const b of blocks){
      if(p.y<=b.y+.1||p.y-body>=b.y+b.h)continue;
      if(p.vx>0&&p.x+radius<=b.x+.01&&x+radius>b.x){x=b.x-radius;p.vx=0;hit=1}
      if(p.vx<0&&p.x-radius>=b.x+b.w-.01&&x-radius<b.x+b.w){x=b.x+b.w+radius;p.vx=0;hit=-1}
    }
    p.x=x;
    if(hit&&hit!==contact&&Math.abs(speed)>90){
      impacts++;emit('hit',p.x+hit*radius,p.y-12,hit);
      tone(174,50,.117);tone(485,86,.043);
    }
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
    if(floor){
      if(!p.on&&p.vy>185){
        emit('land',p.x,y);p.land=7;tone(142,64,.06);
      }
      if(platforms.includes(floor)&&(!safe||floor.y<safe.y))
        safe={x:floor.x+floor.w/2,y:floor.y};
      p.vy=0;p.on='floor';lastWall=0;airJump=1;
    }
    else{
      if(p.on)grace=.085;
      p.on=null;
    }
    p.y=y;
    contact=wall=wallsAt();follow(dt);
    explore();
    const lane=mirror?width-p.x:p.x;
    if(lane<10*cell)branches.add(mirror?'right':'left');
    if(lane>25*cell)branches.add(mirror?'left':'right');
    if(!saved&&Math.abs(p.x-saveX)<cell&&Math.abs(p.y-21*cell)<cell){
      if(!safe||safe.y>21*cell)safe={x:saveX,y:21*cell};
      saved=true;tone(530,810,.15);
    }
    // Resolve the noise first. A nearby wall must not swallow the same strike.
    const power=iaido.bonus(p),back=p.slashStyle==='slash2';
    const hand=!struck&&p.slash>.07&&p.slash<=(power?.265:back?.24:.22)?blades.hand:0;
    const reach=power?(85+63*power)*.49:39;
    const fragment=explorer.tick(time,saved,hand,reach);
    if(fragment){
      impact.strike(fragment.x,fragment.y,hand,'fragment',power,back);
      struck=true;
    }else if(hand){
      const ty=p.y-16;
      const edge=blocks.find(b=>ty>=b.y&&ty<b.y+b.h&&
        (hand>0?b.x-p.x:p.x-b.x-b.w)>=0&&(hand>0?b.x-p.x:p.x-b.x-b.w)<=reach);
      if(edge){
        impact.strike(hand>0?edge.x:edge.x+edge.w,ty,hand,'wall',power,back);
        struck=true;
      }
    }
    if(p.y<=cell&&Math.abs(p.x-goalX)<cell){
      done=true;release();blades.clear();tone(525,985,.24);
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
  for(const [x,y] of eyes)for(let i=0;i<3;i++){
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
    if(spring){
      c.fillStyle='#7949da';
      for(const b of platforms)c.fillRect(b.x/cell*s,b.y/cell*s,b.w/cell*s,s*.5);
    }
    for(const [x,y] of eyes)for(let i=-1;i<3;i++){
      c.fillStyle=i%2?'white':'black';
      c.fillRect((x+i)*s,(y+i)*s,(7-i*2)*s,(7-i*2)*s);
    }
  }
  // Short bursts in world coordinates; never move the camera to fake a hit.
  function drawMotion(c,events,now,quiet){
    for(const fx of events){
      const {kind,x,y,side}=fx;
      const age=now-fx.born;
      const hit=kind==='hit',double=kind==='double',kick=kind==='kick';
      const pad=kind==='spring',land=kind==='land';
      const duration=hit ? .34 : (double||pad) ? .42 : kick ? .3 : .24;
      const u=clamp(age/duration,0,1);
      if(u>=1)continue;
      const k=quiet?.5:1-(1-u)**3;
      const color=hit?'#ff8c32':kick?'#0fcdab':double?'#2282ff':pad?'#8354ff':'#09a88a';
      c.save();c.translate(x,y);
      c.lineCap='round';c.lineJoin='round';
      c.globalAlpha=1-u*u;
      function ring(rx,ry,w,col){
        c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);
        c.strokeStyle=col;c.lineWidth=w;c.stroke();
      }
      if(side){
        c.scale(side,1);
        c.fillStyle=color;
        c.fillRect(-1,-13-6*k,3,26+12*k);
        ring(2+9*k,7+15*k,2,color);
        if(!quiet){
          c.beginPath();
          for(let j=0;j<16;j++){
            const a=j*Math.PI/8,r=(j%2?5:14)*(1-u);
            c.lineTo(r*Math.cos(a),r*Math.sin(a));
          }
          c.closePath();c.fillStyle='#fff5bc';c.fill();
        }
        if(hit&&!quiet){
          for(let i=0;i<5;i++){
            c.save();c.translate(2,-7);c.rotate((i-2)*.51);
            c.fillStyle=i%2?'#ff7143':'#ffde84';
            const d=4+k*(15+(i*7%12));
            c.beginPath();c.moveTo(d*.28,-1.5);c.lineTo(d,0);c.lineTo(d*.28,1.5);c.closePath();c.fill();c.restore();
          }
        }
      }else{
        const r=4+(double||pad?28:17)*k;
        ring(r,2+4*k,1.7,color);
        if(double||pad){
          c.save();c.translate(0,5+7*k);
          ring(r*.73,2+3*k,1.25,color);c.restore();
          for(const dir of [-1,1]){
            c.beginPath();c.moveTo(dir*8,-1);c.lineTo(dir*(14+8*k),-6-8*k);
            c.lineTo(dir*(11+5*k),-2);c.lineTo(dir*9,1);
            c.fillStyle=color;c.fill();
          }
        }
      }
      if(!quiet){
        const count=land?5:double||side?8:6;
        for(let j=0;j<count;j++){
          const a=(j+.5)/count*Math.PI;
          const r=(5+k*(9+(j*13%21)))*(land?.73:1);
          const dx=side?-Math.sin(a)*r:Math.cos(a)*r;
          const dy=side?Math.cos(a)*r:-(land?.28:.6)*Math.sin(a)*r;
          c.fillStyle=j%3===0?(hit?'#ffda7c':'#95dcff'):color;
          const s=(j%3+1)*(1-u*.72);
          c.fillRect(dx,dy+14*u*u,s,s);
        }
      }
      c.restore();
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
    dot(col(29),1,3.5,'#6bfdb7');
    if(saved)dot(col(20),20,4,'#ffe790');
    dot(p.x/cell,(p.y-12)/cell,5+Math.sin(time*5), '#ff6049');
    ctx.restore();
  }
  function draw(reveal=1,alpha=1){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(explorer.map){
      ctx.fillStyle=ink;ctx.fillRect(0,0,w,h);explorer.overview(w,h);return;
    }
    const close=Math.min(w/338,h/335),wide=Math.min(w,h)/(width+90);
    const scale=wide+(close-wide)*reveal;
    if(impact.paused)alpha=1;
    const blend=(a,b)=>a+(b-a)*alpha;
    const px=blend(p.px,p.x),py=blend(p.py,p.y);
    const halfW=Math.min(width/2,w*.5/close),halfH=Math.min(height/2,h*.5/close);
    const camX=clamp(blend(oldX,viewX),halfW-50,width-halfW+50);
    const camY=clamp(blend(oldY,viewY),halfH-92,height-halfH+130);
    const x=width*.5+(camX-width*.5)*reveal;
    const y=height*.5+(camY-height*.5)*reveal;
    ctx.fillStyle=done?'#ecfdf7':ink;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w/2-x*scale,h/2-y*scale);ctx.scale(scale,scale);
    ctx.drawImage(texture,0,0);
    for(const b of platforms){
      ctx.fillStyle='#178b83';ctx.fillRect(b.x,b.y,b.w,3);
      ctx.fillStyle='#7fcdbe';
      for(let i=3;i<b.w;i+=9)ctx.fillRect(b.x+i,b.y+4,4,2);
    }
    if(spring){
      const pad=(x,y,w)=>{
        ctx.fillStyle='#5b2fd4';ctx.fillRect(x,y,w,5);
        ctx.fillStyle='#e6ddff';
        for(let k=x+7;k<x+w-5;k+=13){
          ctx.beginPath();ctx.moveTo(k-4,y+4);ctx.lineTo(k,y);ctx.lineTo(k+4,y+4);ctx.fill();
        }
      };
      for(const b of platforms)pad(b.x,b.y,b.w);
      pad(start.x-cell,start.y,2*cell);
    }
    ctx.fillStyle='#aedcd3';
    for(const k of trail){
      const a=k%n,b=Math.floor(k/n);
      if(!clear(a,b+1))ctx.fillRect((a+.5)*cell,(b+1)*cell-4,6,3);
    }
    if(!done&&reveal>.95)explorer.world();
    ctx.textAlign='center';ctx.font='bold 13px "Microsoft YaHei",sans-serif';
    ctx.fillStyle='#087464';ctx.fillText('确认登录',goalX,24);

    ctx.fillStyle=saved?'#058c77':'#5e6896';
    ctx.fillText(saved?'已存档':'存档点',saveX,21*cell-58);
    if(wall){
      const edge=px+wall*radius;
      ctx.fillStyle=mint;ctx.fillRect(edge-1,py-20,3,18);
      if(!p.on&&wall!==lastWall){
        ctx.save();ctx.translate(edge,py-17);ctx.scale(wall,1);
        ctx.fillStyle='#70ffda';
        for(let i=0;i<2;i++){
          const y=-9+i*9;
          ctx.beginPath();ctx.moveTo(4,y);ctx.lineTo(9,y-5);ctx.lineTo(14,y);
          ctx.lineTo(14,y+3);ctx.lineTo(9,y-2);ctx.lineTo(4,y+3);ctx.fill();
        }
        ctx.restore();
      }
    }
    drawMotion(ctx,effects,time,reduce.matches);
    const size=.49+.37*(1-reveal);
    // A short, foot-anchored spring pose. Keep the location marker and
    // collision shape stable when the sprite stretches during take-off.
    const impulse=effects.at(-1);
    const elapsed=impulse?time-impulse.born:1;
    const pulse=elapsed<.16&&!reduce.matches?Math.sin(elapsed*Math.PI/.16):0;
    const stretch=impulse?.kind==='land'?-.10:impulse?.kind==='hit'?-.045:.065;
    ctx.save();
    const cut=impact.hit;
    if(cut&&!reduce.matches&&cut.age<9){
      const recoil=(cut.light?1.2:cut.power===1?3:2)*Math.sin(Math.PI*(cut.age+1)/10);
      ctx.translate(px,py);ctx.transform(1,0,cut.side*recoil/34,1,0,0);ctx.translate(-px,-py);
    }
    ctx.translate(px,py);ctx.scale(size,size);ctx.translate(-px,-py);
    ctx.save();
    ctx.translate(px,py);
    ctx.fillStyle=airJump?'#fa553e':'#99a3ad';ctx.beginPath();
    ctx.moveTo(-8,-84);ctx.lineTo(8,-84);ctx.lineTo(0,-75);ctx.fill();
    ctx.restore();
    if(pulse){
      ctx.translate(px,py);ctx.scale(1-pulse*stretch,1+pulse*stretch);ctx.translate(-px,-py);
    }
    arenaRig.drawOn(ctx,p,false,alpha);
    if(!done){
      ctx.translate(px-p.x,py-p.y);
      blades.draw(ctx,time);
    }
    ctx.restore();
    impact.draw(ctx);
    ctx.restore();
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
  return {act,reset,explorer,canRescue,get saved(){return saved},release,tick,draw,preview,drawArrival,get done(){return done},
    status(){return {rescue:canRescue(),safe,exploration:explorer.status(),blades:blades.state(),impact:impact.state(),variant,impacts,bounces,saved,visited:trail.size,x:p.x,y:p.y,vx:p.vx,vy:p.vy,ground:!!p.on,wall,lastWall,airJump,doubleJumps,wallJumps,branches:[...branches],done}}
  };
}

// One buffered follow-up for rapid taps. A held button carries the same rhythm.
// All drawing is local to the maze avatar, in unscaled character units.
function makeScanBlades(p){
  const duration=.30,chain=.225;
  let held=false,queued=false,age=1,side=0,reverse=false,echo=null;
  function swing(){
    const combo=age<.73;
    if(age<duration)echo={age,side,reverse};
    side=combo?-side:p.face;
    reverse=combo&&!reverse;
    age=0;queued=false;
    p.slashDur=p.slash=duration;
    p.slashStyle=reverse?'slash2':'slash1';
    tone(reverse?1150:810,reverse?340:145,.095,0,.037,'triangle');
  }
  function press(active){
    if(iaido.single||p.iai){
      if(active){held=queued=false;iaido.begin(p)}
      else if(iaido.release(p,tone)){
        side=p.iai?.face||p.face;age=0;reverse=false;
        if(!p.iai)tone(810,145,.095);
        p.slashDur=p.slash=duration;p.slashStyle='slash1'
      }
      return
    }
    if(active&&!held){
      if(age>=chain)swing();else queued=true
    }
    held=active
  }
  function step(dt){
    if(iaido.single){held=queued=false;echo=null}
    iaido.tick(p,tone);
    if(echo&&(echo.age+=dt)>=duration+.13)echo=null;
    age+=dt;
    if(age>=chain&&(held||queued))swing();
    p.slash=Math.max(0,duration-age)
  }
  function clear(){
    iaido.cancel(p);held=queued=reverse=false;age=1;echo=null;side=0;p.slash=0
  }

  function draw(g,time){
    if(echo&&!iaido.single&&!combatMotion.matches){
      g.save();g.translate(p.x+echo.side*13,p.y-34);g.scale(echo.side,1);
      drawBladeArc(g,echo.reverse?'slash2':'slash1',Math.max(.39,echo.age/duration-.50),null,null,false,0,p.on===null,62,'echo');
      g.restore()
    }
    const pose=p.slash?p.slashStyle:'idle';
    drawCursorWeapon(g,{x:p.x,y:p.y,on:p.on,iai:p.iai,face:p.slash?side:p.face},1,time,
      {style:pose,progress:age/duration})
  }
  return {press,step,draw,clear,get started(){return age<=1/60+1e-6},get hand(){return p.slash?side:0},release(keepCut){
      held=queued=false;
      if(!keepCut||p.iai?.phase!=='cut')iaido.cancel(p);
    },
    state:()=>({weapon:iaido.weapon,iai:p.iai,hand:p.slash?side:0,style:p.slash?p.slashStyle:null,queued})}
}
