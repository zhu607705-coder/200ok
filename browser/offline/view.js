'use strict';
const desertView=(()=>{
  const {X,Y,scale,ground,ux}=valley;
  let a,s,night,ink,muted,soft,bg,teal,red,gold;
  const faces=['Google','今日头疼','豆姐工作','抖音','断网诊断','飞输'];
  const ptero=[
    '..##...................##..',
    '...####.............####...',
    '....#####....#....#####....',
    '......#####.###.#####......',
    '......###############......',
    '...###..#########..........',
    '##########...###...........',
    '.....###......##...........',
  ];
  const heart=['.##.##.','#######','#######','.#####.','..###..','...#...'];
  const crossCore=[
    '##...##',
    '###.###',
    '.#####.',
    '..###..',
    '.#####.',
    '###.###',
    '##...##',
  ];
  const crossWingUp=[
    '##...........##',
    '.###.......###.',
    '..##.......##..',
  ];
  const crossWingDn=[
    '..##.......##..',
    '.###.......###.',
    '##...........##',
  ];
  const wifiBirdFrames=[
    ['##...........##','.##.........##.','..##.......##..','...##.....##...','....##...##....','.....##.##.....','......###......'],
    ['...............','..###.....###..','##..##...##..##','.....##.##.....','......###......','...............','...............'],
    ['...............','...............','...###...###...','###...###...###','...............','...............','...............'],
    ['...............','...............','......###......','....###.###....','..###.....###..','.##.........##.','##...........##'],
  ];
  const wifiBirdCycle=[0,1,2,3,2,1];
  // Pre-baked offscreen canvases derived directly from original Chrome dinoMask (80x86)
  const dinoNightCanvas=document.createElement('canvas');
  dinoNightCanvas.width=80;dinoNightCanvas.height=86;
  const dinoFlashDay=document.createElement('canvas');
  dinoFlashDay.width=80;dinoFlashDay.height=86;
  const dinoFlashNight=document.createElement('canvas');
  dinoFlashNight.width=80;dinoFlashNight.height=86;
  let dinoCacheReady=false;
  function ensureDinoMasks(){
    if(dinoCacheReady||!offlineSource.naturalWidth)return;
    const src=dinoMask.getContext('2d').getImageData(0,0,80,86);
    if(!src.data.some((v,i)=>i%4===3&&v>0))return;
    const make=(cvs,r,g,b)=>{
      const ctx=cvs.getContext('2d');
      const img=ctx.createImageData(80,86);
      for(let i=0;i<src.data.length;i+=4){
        if(src.data[i+3]>0){img.data[i]=r;img.data[i+1]=g;img.data[i+2]=b;img.data[i+3]=src.data[i+3];}
      }
      ctx.putImageData(img,0,0);
    };
    make(dinoNightCanvas,232,237,242);
    make(dinoFlashDay,230,72,58);
    make(dinoFlashNight,255,130,115);
    dinoCacheReady=true;
  }
  function drawTallDino(x,y,k,dir,pose,isFlash=false){
    ensureDinoMasks();
    const baseImg=night?(dinoCacheReady?dinoNightCanvas:dinoMask):dinoMask;
    const img=isFlash&&dinoCacheReady?(night?dinoFlashNight:dinoFlashDay):baseImg;
    const running=pose==='run'||pose==='rush';
    const air=pose==='stomp';
    const stride=running?Math.floor(a.t*(pose==='rush'?18:12))%2:-1;
    const eyeFill=night?'#12161d':'#f8f9fa';
    const bodyFill=isFlash?(night?'#ff8273':'#e6483a'):(night?'#e8edf2':'#535353');
    const redEye=night?'#ff6e62':'#d4452f';

    at(Math.round(x),Math.round(y),k,()=>{
      c.imageSmoothingEnabled=false;
      c.scale(dir,1);
      if(pose==='charge'){c.translate(Math.sin(a.t*48)*1.3,0);c.scale(1.03,.92);}
      else if(pose==='rush')c.rotate(.10);
      else if(pose==='run')c.rotate(.03);
      else if(pose==='stomp')c.rotate(-.06);
      else if(pose==='knockback')c.rotate(-.17);
      else if(pose==='dizzy')c.rotate(.07);

      if(pose==='roar'){
        c.drawImage(img,0,22,80,48,-40,-64,80,48);
        c.save();c.translate(8,-64);c.rotate(-.27-.04*Math.sin(a.t*20));
        c.drawImage(img,0,0,80,22,-48,-22,80,22);
        box(10,-2,4,4,0,eyeFill);box(20,-2,4,4,0,eyeFill);
        c.restore();
        box(22,-62,4,3,0,eyeFill);
      }else{
        c.drawImage(img,0,0,80,70,-40,-86,80,70);
      }

      for(const [side,cut] of [20,34].entries()){
        const tucked=air||stride===side||(pose==='knockback'&&side===1);
        const h=tucked?10:16;
        c.drawImage(img,cut,70,14,16,cut-40+(tucked?-3:0),-16,14,h);
      }

      if(pose==='charge'||pose==='stomp'){
        box(8,-80,5,5,0,redEye);
      }else if(pose==='knockback'){
        box(5,-83,10,10,0,eyeFill);box(8,-80,4,4,0,bodyFill);
      }else if(pose==='dizzy'){
        box(5,-83,10,10,0,bodyFill);
        box(6,-82,2,2,0,eyeFill);box(12,-82,2,2,0,eyeFill);
        box(8,-80,4,4,0,eyeFill);
        box(6,-76,2,2,0,eyeFill);box(12,-76,2,2,0,eyeFill);
      }
    });
  }
  function pixelGrid(rows,x,y,k,color){
    const half=rows[0].length*.5;
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='#')box(Math.round(x+(i-half)*k),Math.round(y+j*k),Math.ceil(k),Math.ceil(k),0,color);
    });
  }
  function pixelLine(x0,y0,x1,y1,px,stepMul,col,phase=0){
    const dist=Math.hypot(x1-x0,y1-y0), step=px*stepMul;
    if(dist<1||step<1)return;
    const dx=(x1-x0)/dist, dy=(y1-y0)/dist, start=((phase%step)+step)%step;
    for(let d=start;d<=dist;d+=step){
      box(Math.round((x0+dx*d)/px)*px,Math.round((y0+dy*d)/px)*px,px,px,0,col);
    }
  }
  function pixelCornerBox(cx,cy,hw,hh,px,col,arm=3){
    const l=Math.round((cx-hw)/px)*px, r=Math.round((cx+hw)/px)*px;
    const t=Math.round((cy-hh)/px)*px, b=Math.round((cy+hh)/px)*px, len=arm*px;
    box(l,t,len,px,0,col);box(l,t,px,len,0,col);
    box(r-len+px,t,len,px,0,col);box(r,t,px,len,0,col);
    box(l,b,len,px,0,col);box(l,b-len+px,px,len,0,col);
    box(r-len+px,b,len,px,0,col);box(r,b-len+px,px,len,0,col);
  }
  function pixelChevron(cx,cy,dir,px,col){
    for(let i=0;i<3;i++){
      box(Math.round(cx-dir*i*px),Math.round(cy-i*px),px,px,0,col);
      box(Math.round(cx-dir*i*px),Math.round(cy+i*px),px,px,0,col);
    }
  }
  function brand(i,x,y,k){
    if(i===0)return googleG(x,y,k);
    at(x,y,k/16,()=>{
      if(i===1){box(-8,-8,16,16,3,'#e74747');label('疼',0,1,11,WHITE,'center',700);}
      if(i===2){dot(0,0,8,'#544adb');dot(0,0,5,WHITE);dot(-2,0,1,INK);dot(2,0,1,INK);}
      if(i===3){box(-8,-8,16,16,4,'#111');label('♪',1,1,14,WHITE,'center',700);}
      if(i===4)wifi(0,0,16,0,'#425c76');
      if(i===5){box(-8,-8,16,16,4,'#286cde');label('输',0,0,11,WHITE,'center',700);}
    });
  }
  function wifi(x,y,k,count,col){
    at(x,y,k/22,()=>{
      for(let j=0;j<3;j++){
        c.beginPath();c.arc(0,6,5+j*4,-2.37,-.77);
        c.strokeStyle=count>j?col:'#aab1bd';c.lineWidth=2.4;c.stroke();
      }
      dot(0,7,1.6,col);
    });
  }
  function shell(){
    const online=a.stage==='feishu',n=online?6:5;
    const th=layout.short?28:layout.narrow?36:41,ctrl=layout.narrow?32:46;
    const tw=Math.min(170,(W-3*ctrl-48)/n),ty=layout.short?4:6;
    const mid=(th+layout.shell)/2,winY=th/2;
    box(0,0,W,layout.shell,0,WHITE);box(0,0,W,th,0,'#dfe7f5');
    icon('down',17,winY,16,INK);
    for(let i=0;i<n;i++){
      const x=37+i*tw,y=(th+ty)/2;
      const ok=online||a.stage==='reconnect'&&a.age>i*.15+.23;
      if(i===n-1)box(x,ty,tw,th-ty,[9,9,0,0],WHITE);
      else line(x+tw-1,ty+6,x+tw-1,th-5,'#bdc8d7');
      c.save();if(!ok&&i<4)c.globalAlpha=.48;
      if(tw>88||!ok||i===5){
        if(i===4)wifi(x+Math.min(tw/2,16),y,17,a.signal,'#187866');
        else brand(i,x+Math.min(16,tw/2),y,15);
      }
      if(tw>(ok&&i<5?104:65))label(faces[i],x+30,y+.5,12,INK,'left',400,sans,tw-(ok&&i<5?86:45));
      c.restore();
      if(ok&&i<5){
        if(tw>88){
          box(x+tw-49,y-9,43,18,5,'#d2f6e4');label('200 OK',x+tw-28,y+1,10,'#107046','center',700,mono);
        }else label('200 OK',x+tw/2,y,9,'#086937','center',800,mono,tw-2);
      }
    }
    if(37+tw*n+36<W-3*ctrl)icon('plus',57+tw*n,winY,18,INK);
    line(W-ctrl*2.5-5,winY,W-ctrl*2.5+5,winY,INK);
    box(W-ctrl*1.5-4,winY-4,8,8,0,null,INK);
    icon('close',W-ctrl/2,winY,16,INK);
    const spacing=layout.narrow?29:38;
    ['back','forward','reload'].forEach((key,i)=>icon(key,layout.refreshX+(i-2)*spacing,mid,18,i===1?'#9aa5b4':INK));
    const ax=layout.refreshX+spacing*.56,w=W-ax-85,h=layout.short?24:32;
    box(ax,mid-h/2,w,h,h/2,'#edf2fa');
    wifi(ax+18,mid-1,19,a.signal,'#138166');
    label(online?'feishu.example  /  消息':'feishu.example',ax+36,mid+.5,13,MUTED,'left',400,sans,w-64);
    icon('star',ax+w-17,mid,17,INK);
    const mx=W-58;
    at(mx,mid,.78,()=>{
      path('M-10-3H-6L0-9V9L-6 3H-10Z',null,INK);
      path(valley.sound?'M4-5Q9 0 4 5M8-9Q17 0 8 9':'M4-4L12 4M12-4L4 4',null,INK);
    });
    for(let j=-1;j<=1;j++)dot(W-18,mid+j*5,1.5,INK);
    line(0,layout.shell-1,W,layout.shell-1,'#d2dae6');
  }
  function terrain(){
    const f=ground(),k=s;
    c.save();
    if(a.shake>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)c.translate(0,Math.sin(a.t*121)*a.shake*23);
    const span=145*k;
    for(let i=0;i<Math.ceil(W/span)+2;i++){
      const x=i*span-(a.road*.19*k)%span;
      const high=12+(i%3)*10;
      for(let j=0;j<14;j++){
        const y=f-(4+Math.max(0,Math.sin(j*Math.PI/13)*high))*k;
        box(x+j*10.37*k,y,11*k,f-y,0,soft);
      }
    }
    const len=88*s;
    for(let i=0;i<Math.ceil(W/len)+2;i++){
      const x=i*len-(a.road*s)%len;
      for(let j=0;j<5;j++){
        const px=x+j*16*s, h=[7,4,5,7,6][j]*s;
        box(px,f-h,17*s,2*s,0,ink);
        box(px+7*s,f+2*s+(j%3)*3*s,(j%2?3:6)*s,1.6*s,0,muted);
      }
    }
    c.restore();
    if(night)for(let j=1;j<55;j++){
      const x=Math.round((j*113.7)%W),y=Math.round(layout.shell+14+(j*77.3)%(f-layout.shell-57));
      c.globalAlpha=.18+.28*Math.pow(Math.sin(a.t*.85+j),2);
      const sz=j%8?2:3;
      box(x,y,sz,sz,0,WHITE);
    }
    c.globalAlpha=1;
    if(night){
      const moonX=W*(a.stage==='diagnose'?.73:.83);
      dot(moonX,layout.shell+98*s,20*s,ink);dot(moonX+9*s,layout.shell+91*s,18*s,bg);
    }
    for(let i=0;i<4;i++){
      const d=trackEdges.drift(i);
      if(!['farewell','story','reconnect','defeat'].includes(a.stage))
        cloud(d.x,d.y,d.size,valley.isBattle()?muted:soft);
    }
  }
  // Coordinate the visible crest with the one-way contact strip. Only the
  // little wisps at the ends sit lower than the supporting cloud.
  function cloud(x,y,z,col,platform=false,index=0){
    const k=z, w=platform?128*ux():92*k;
    const h=platform?Math.min(53*k,w*.43):31*k;
    const points=[[0,.75],[0,.52],[.05,.52],[.05,.42],[.11,.42],[.11,.33],
      [.22,.33],[.22,.4],[.26,.4],[.26,.22],[.30,.22],[.30,.1],[.37,.1],[.37,0],
      [.61,0],[.61,.1],[.69,.1],[.69,.22],[.74,.22],[.74,.4],[.80,.4],[.80,.33],
      [.88,.33],[.88,.42],[.95,.42],[.95,.54],[1,.54],[1,.76],[.95,.76],[.95,.88],
      [.86,.88],[.86,.97],[.15,.97],[.15,.9],[.05,.9],[.05,.75]];
    c.save();
    c.translate(Math.round(x-w/2),Math.round(y));
    const paint=(fill,stroke,lw)=>{
      c.beginPath();
      for(const [nx,ny] of points)c.lineTo(Math.round(nx*w),Math.round(ny*h));
      c.closePath();c.fillStyle=fill;c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='miter';c.stroke();}
    };
    const edge=platform?(night?'#87e2d2':'#466467'):col;
    const shade=platform?(night?'#215557':'#c9e0df'):bg;
    const lit=a.hero.on==='cloud'+index;
    paint(shade,lit&&platform?teal:edge,platform?Math.max(1.35,k*2):Math.max(1,k*1.7));
    c.clip();
    c.translate(0,-Math.ceil(h*.24));
    paint(platform?(night?'#204044':WHITE):bg,null);
    c.restore();
    if(platform){
      for(let i=0;i<3;i++){
        const fx=x+w*(i*.26-.38)+Math.sin(a.t*2+index+i)*w*.06;
        box(fx,y+h+5*k+4*k*(i%2),w*(.06+i*.038),Math.max(1,1.45*k),0,lit?teal:muted);
      }
    }
  }
  function renderSignal(){
    const finished=a.signal>1, focus=a.stage==='diagnose';
    const cx=X(608),cy=Y(focus?352:276);
    const k=Math.min(s,ux()*1.63)*(focus?.6:1);
    const litCount=finished?3:a.locks.filter(Boolean).length;
    function band(x,y,r,color,width,alpha=1,dash=false){
      c.save();c.globalAlpha=alpha;
      c.beginPath();c.arc(x,y,r,-Math.PI*.75,-Math.PI*.25);
      c.lineCap='round';c.strokeStyle=color;c.lineWidth=Math.max(1,width);
      if(dash)c.setLineDash([3,6]);
      c.stroke();c.restore();
    }
    const position=i=>[43,87,131][i]*k;
    for(let i=0;i<3;i++){
      const r=position(i);
      if(i<litCount){
        const ft=a.fillTimes?.[i];
        const u=ft!=null?clamp((a.t-ft)/.42,0,1):1;
        band(cx,cy,r,teal,(finished?11:8)*k,Math.max(.35,u));
        if(u>0&&u<1)band(cx,cy,r+24*u*k,teal,3*k,1-u);
      }else{
        band(cx,cy,r,muted,2*k,.39,true);
      }
    }
    if(!focus){
      const x=X(293),y=Y(83);
      c.save();c.strokeStyle=teal;c.lineWidth=1.5;c.globalAlpha=.44;
      c.setLineDash([3,8]);c.lineDashOffset=-a.t*23;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x,Y(242),X(451),cy,cx,cy);c.stroke();
      c.restore();
      for(let i=0;i<2;i++){
        const p=(a.t*.6+i*.5)%1;
        band(cx,cy,(12+25*p)*k,teal,1.5,.65*(1-p));
      }
    }
    dot(cx,cy,Math.max(4,9*k),litCount>0?teal:ink);

    if(a.stage!=='wifi')return;
    const bk=Math.max(1.4,s*2.25);
    for(let i=0;i<3;i++){
      if(a.locks[i])continue;
      const pt=valley.lockAt(i),lx=X(pt.x),ly=Y(pt.h);
      const approach=Math.abs(a.hero.x-pt.x)<97&&Math.abs(a.hero.h+36-pt.h)<54;
      const frame=wifiBirdFrames[wifiBirdCycle[Math.floor(a.t*9+i*2)%6]];
      const dir=pt.vx>=0?1:-1;
      for(let m=1;m<=2;m++){
        c.save();c.globalAlpha=.38-m*.12;
        box(Math.round(lx-dir*m*13*s),Math.round(ly+Math.sin(a.t*7+i+m)*3*s),Math.ceil(bk),Math.ceil(bk),0,muted);
        c.restore();
      }
      pixelGrid(frame,lx,ly-3.5*bk,bk,approach?teal:ink);
      if(approach){
        const r=19*s, px=Math.max(2,Math.round(3*s));
        pixelCornerBox(lx,ly,r,r,px,teal,3);
      }
    }
  }
  function signalArcs(){
    if(a.signal===0)return;
    for(const [i,[x,h]] of valley.clouds.entries()){
      if(!valley.cloudEnabled(i))continue;
      cloud(X(x),Y(h),s,teal,true,i);
    }
    for(const [x,h] of valley.cacti)cactus(X(x),Y(0),h*s);
    if(a.stage!=='meter')renderSignal();
    if(a.signal>1){
      const x=X(978),y=Y(352),w=154*ux();
      for(let i=0;i<18;i++){
        const p=(i*.406+a.t*.46)%1;
        label(i%2?'1':'0',x+Math.sin(i*7)*w*.32,Y(p*324),10,teal,'center',600,mono);
      }
      box(x-w/2,y,w,Math.max(20,32*s),4,teal);
      label(a.stage==='meter'?'测速中…':'运行诊断',x,y+Math.max(10,16*s),clamp(14*s,10,16),bg,'center',700,sans,w-8);
    }
  }
  function cactus(x,y,height,color=ink){
    at(x,y,height/61,()=>{
      path('M-6 0V-58H-3V-61H4V-58H6V-25H12V-43H15V-46H20V-43H22V-22H19V-18H6V0Z',color);
      path('M-6-34H-13V-50H-20V-47H-22V-31H-19V-26H-5Z',color);
      box(-3,-55,2,42,0,bg);
    });
  }
  function device(){
    const {wire:wires,rx,ry,start:startX,x:endX,y:endY,connected:plugged}=trackEdges.cable();
    const q=a.hero,k=s;
    for(let j=0;j<wires.length-1;j++)line(...wires[j],...wires[j+1],ink,4*k);
    at(rx,ry,k,()=>{
      for(const x of [-31,30]){
        box(x,-67,5,47,0,ink);box(x-2,-33,9,9,0,ink);
      }
      box(-42,-32,84,32,3,ink);
      box(-36,-26,23,15,0,bg);box(-33,-23,17,10,0,muted);
      for(let j=0;j<3;j++)box(-4+j*12,-18,6,6,0,plugged===1&&(a.age>1||Math.sin(a.t*24+j)>0)?'#4ee6a4':'#889093');
      box(8,-43,14,10,1,plugged?teal:red);
      box(-32,0,12,4,0,ink);box(20,0,12,4,0,ink);
    });
    at(endX,endY,k,()=>{
      box(-22,-8,27,16,1,'#dce7eb',ink,2);box(-25,-6,6,12,0,ink);
      for(let i=0;i<4;i++)box(-9+i*3,-5,2,9,0,'#a76d17');
      box(-18,-12,15,3,0,ink);
      if(!plugged){
        for(let i=0;i<7;i++){
          const t=a.t*2.7+i*2.3;
          label(i%2?'+':'*',9+Math.cos(t)*(6+i*2),Math.sin(t)*(8+i*2),i%2?10:14,gold,'center',800,mono);
        }
      }
    });
    if(!a.signal){
      label('RJ45',startX,Y(176),11,muted,'center',700,mono);
      label(Math.abs(q.x-270)<95?'砍开关':'开关',rx+8*s,Y(101),12,red,'center',600);
    }
  }
  function ipBridge(){
    if(a.stage!=='diagnose'||!night)return;
    for(const [i,[x,h]] of valley.bridge.entries()){
      const y=Y(h),w=137*ux(),done=a.bridge>i;
      const col=done?teal:i===1?gold:ink;
      box(X(x)-w/2,y,w,28*s,2,bg,col,2);
      label(['IP .01',a.key?'200':'密码块','IP .03','重连节点'][i],X(x),y+14*s,clamp(12*s,9,15),col,'center',700,mono,w-4);
      for(let j=0;j<5;j++)box(X(x)-w/2+j*w/5,y-4*s,3*s,4*s,0,col);
    }
  }
  function guardian(x,h,k,dir,act){
    const seated=act==='sit',air=act==='return'||act==='stomp';
    const d=a.dino;
    c.save();
    if(seated||act==='brake'){
      ensureDinoMasks();
      const img=night&&dinoCacheReady?dinoNightCanvas:dinoMask;
      const bodyC=night?'#e8edf2':'#535353', eyeBg=night?'#12161d':WHITE, xC=night?'#e8edf2':'#343434';
      const pose=seated?Math.sin(Math.min(1,(a.age-.78)*3)*Math.PI)*.1:0;
      k*=1.15;
      if(act==='brake')k*=.94+.06*Math.cos(a.age*26);
      at(x,Y(h),k,()=>{
        c.scale(dir,1-pose);
        if(!seated)c.rotate(-.13);
        c.imageSmoothingEnabled=false;
        c.drawImage(img,0,0,80,69,-40,-72,80,64);
        box(-16,-11,12,11,0,bodyC);box(1,-11,13,11,0,bodyC);
        for(const xx of [8,27]){
          dot(xx,-61,8.5,eyeBg);
          line(xx-3.6,-64.6,xx+3.6,-57.4,xC,2.2);
          line(xx-3.6,-57.4,xx+3.6,-64.6,xC,2.2);
        }
        label('_',17,-59,11,eyeBg,'center',900,mono);
      });
    }else{
      const knocked=valley.isBattle()&&d?.knockback>0;
      const isFlash=valley.isBattle()&&d?.flash>0&&Math.floor(a.t*38)%2===0;
      let pose='idle';
      if(knocked)pose='knockback';
      else if(act==='stunned'||act==='rest')pose='dizzy';
      else if(act==='chargeTell'||act==='stompTell')pose='charge';
      else if(act==='rush')pose='rush';
      else if(act==='pace')pose='run';
      else if(air)pose='stomp';
      else if(act==='breath'||act==='swarm')pose='roar';
      else pose='idle';

      if(act==='rush'&&!knocked){
        for(let i=3;i>0;i--){
          c.save();c.globalAlpha=.24-i*.06;
          drawTallDino(x-i*20*dir*k,Y(h),k,dir,'rush',false);
          c.restore();
        }
      }
      if((act==='chargeTell'||act==='stompTell')&&!knocked){
        for(let i=0;i<8;i++){
          const p=(a.t*2.4+i*.37)%1,r=(1-p)*58*k,ang=i*Math.PI/4+a.t*2;
          box(Math.round(x+Math.cos(ang)*r),Math.round(Y(h+42)+Math.sin(ang)*r),Math.ceil(3*k),Math.ceil(3*k),0,i%2?red:gold);
        }
      }
      const jx=valley.isBattle()&&d?.jitter>0?Math.sin(a.t*115)*6*k:0;
      drawTallDino(x+jx,Y(h),k,dir,pose,isFlash);

      if(valley.isBattle()&&d?.armor>0&&act!=='stunned'){
        const p=.52+.35*Math.sin(a.t*16), px=Math.max(3,Math.round(3.5*k));
        c.save();c.globalAlpha=p;
        pixelCornerBox(x,Y(h+45),44*k,46*k,px,red,4);
        pixelLine(x-38*k,Y(h+91),x+38*k,Y(h+91),px,2.5,red,a.t*28);
        c.restore();
        label('霸体',x,Y(h+102),11*k,red,'center',800,mono);
      }
      if(valley.isBattle()&&(act==='stunned'||act==='rest')){
        for(let i=0;i<3;i++){
          const ang=a.t*5.5+i*Math.PI*2/3;
          const sx=x+Math.cos(ang)*24*k,sy=Y(h+92)+Math.sin(ang)*6*k;
          label(act==='stunned'?'✦':'·',sx,sy,12*k,act==='stunned'?gold:muted,'center',800,mono);
        }
      }
      if(valley.isBattle()&&d?.interrupted>0){
        const u=1-clamp(d.interrupted/1.05,0,1);
        c.save();c.globalAlpha=clamp(d.interrupted*2.5,0,1);
        label('打断!',x,Y(h+106+u*28),16*k,red,'center',900);
        c.restore();
      }
    }
    c.restore();
  }
  function speedTest(){
    const m=a.test,{cx,w,cy,y,by,top,size,short}=trackEdges.meter();
    const fields=['延迟','下载','上传','丢包'];
    const units=['ms','Mbps','Mbps','%'];
    const active=m.step;
    label('网络诊断  ·  模拟测速',cx,top,short?11:14,muted,'center',600);
    const segs=41;
    const color=active===3?red:teal;
    for(let i=0;i<segs;i++){
      const angle=Math.PI*(1+i/(segs-1)),dx=Math.cos(angle),dy=Math.sin(angle);
      const r=size*(i%5===0?.86:.91);
      line(cx+dx*r,cy+dy*r,cx+dx*size,cy+dy*size,i/segs<m.load?color:soft,
        Math.max(2,size*.029));
    }
    const n=active<0?0:active;
    label(active===4?'弱网':m.values[n],cx,cy-size*.36,clamp(size*.32,16,44),active===4?red:ink,'center',750,mono);
    label(active===4?'夜间路由可用':fields[n]+'  '+units[n],cx,cy-size*.1,short?10:13,muted);
    for(let i=0;i<4;i++){
      const xx=cx+(i-1.5)*w/4;
      label(fields[i],xx,y,short?10:12,i===active?teal:muted);
      const readout=m.values[i]===null?'—':m.values[i]+' '+units[i];
      label(readout,xx,y+(short?14:21),short?10:clamp(w/28,11,15),i===3&&m.values[3]!==null?red:ink,'center',650,mono,w/4-5);
    }
    box(cx-w/2,by,w,4,2,soft);box(cx-w/2,by,w*m.progress,4,2,teal);
  }
  function introPage(){
    const small=layout.short||W<590;
    const topY=layout.shell+(layout.short?26:52);
    const titleSz=layout.short?20:small?23:28;
    label('未连接到互联网',W/2,topY,titleSz,ink,'center',700);
    label('请试试以下办法：检查网线、调制解调器和路由器  ·  重新连接到 Wi-Fi',W/2,topY+(layout.short?22:34),layout.short?11:13,muted,'center',400,sans,W-48);
    label('ERR_INTERNET_DISCONNECTED',W/2,topY+(layout.short?39:56),layout.short?10:12,muted,'center',600,mono);

    guardian(X(550),0,1.12*s,1,'guard');

    const pt=valley.flyCrossAt(),cx=X(pt.x),cy=Y(pt.h);
    const k=Math.max(1.3,s*2.05);
    const approach=Math.abs(pt.x-a.hero.x)<=118&&Math.abs(a.hero.h+36-pt.h)<70;
    for(let i=1;i<=3;i++){
      const tx=cx-Math.sign(pt.vx||1)*i*12*s;
      const ty=cy+Math.sin(a.t*9+i*1.7)*3.5*s;
      c.save();c.globalAlpha=.45-i*.11;
      box(Math.round(tx),Math.round(ty),Math.ceil(k),Math.ceil(k),0,ink);
      c.restore();
    }
    const flap=Math.floor(a.t*8)%2;
    const wings=flap?crossWingUp:crossWingDn;
    pixelGrid(wings,cx,cy-4.5*k+(flap?-1.5*k:1.5*k),k,muted);
    pixelGrid(crossCore,cx,cy-3.5*k,k,ink);
    if(approach){
      const r=17*s, px=Math.max(2,Math.round(3*s));
      pixelCornerBox(cx,cy,r,r,px,ink,3);
      label('挥剑砍 ×',cx,cy-r-10*s,10.5,ink,'center',700);
    }
  }
  function errorPage(){
    const {left,tiny,small,size,y,right,listY,items,signalX,signalW}=trackEdges.diagnostic();
    const active=a.stage==='cable'?0:a.stage==='wifi'?1:2;
    const rev=a.stage==='cable'&&a.revealAt>=0?clamp((a.t-a.revealAt)/.45,0,1):1;
    c.save();
    if(rev<1){c.globalAlpha=rev;c.translate(0,(1-rev)*14*s);}
    label('未连接到互联网',left,y,size,ink,'left',600);
    label('ERR_INTERNET_DISCONNECTED',left,y+size+5,small?10:12,muted,'left',500,mono);
    items.forEach((item,i)=>{
      const checked=i<a.signal,color=i===active?ink:checked?teal:muted;
      if(checked)label('✓',left+7,item.y,14,teal,'center',700);
      else box(left+2,item.y-5,10,10,2,i===active?color:null,color,1.5);
      label(item.str,item.x,item.y,item.fs,color,'left',i===active?600:400,sans,item.w);
      line(item.x,item.top,item.x+item.w,item.top,color,1);
    });
    if(a.stage==='diagnose'){
      const r=5-a.age%5;
      const cx=tiny?right-55:W*.405,cy=tiny?listY+23:layout.shell+(layout.short?34:61);
      label(night?'白天倒计时':'夜晚倒计时',cx,cy,12,muted);
      label(r.toFixed(1)+' s',cx,cy+25,20,ink,'center',700,mono);
    }
    const g=signalX;
    label('信号',g-8,y,12,muted,'right',500);
    for(let i=0;i<3;i++){
      const w=signalW;
      box(g+i*(w+4),y-4,w,8,2,i<a.signal?teal:soft,muted,.6);
    }
    device();
    c.restore();
    if(a.stage==='cable'){
      const hop=a.revealAt>=0?clamp((a.t-a.revealAt)/.55,0,1):1;
      const dx=550+(914-550)*hop, dh=hop<1?4*hop*(1-hop)*96:0;
      guardian(X(dx),dh,s,hop<1?1:-1,hop<1?'return':'guard');
      if(hop>=1){
        label('z',X(945),Y(97+Math.sin(a.t*3)*4),14,muted,'center',600,mono);
        label('z',X(966),Y(114+Math.cos(a.t*3)*4),10,muted,'center',600,mono);
      }
    }
    signalArcs();ipBridge();
    if(a.stage==='meter')speedTest();
  }
  function drawHazard(t){
    const x=X(t.x),y=Y(t.h),w=t.w*ux(),h=t.height*s;
    if(t.kind==='spine')cactus(x,y,h);
    if(t.kind==='sand'){
      for(let i=0;i<8;i++){
        const j=t.vx>0?i:7-i;
        const height=(1+Math.sin((8-i)*.58+1.9)*.23)*h*(i+1)/8;
        box(x-w/2+j*w/8,y-height,w/8+1,height,0,i%3===0?gold:ink);
        label('+',x-w/2+j*w/8,y-height-8*s-Math.sin(a.t*25+i)*5,11,gold,'center',700,mono);
      }
    }
    if(t.kind==='bird'){
      const bird=Math.floor(a.t*7)%2?ptero:ptero.slice().reverse();
      pixelGrid(bird,x,y-h,Math.max(1.15,s*2.6),ink);
      dot(x-15*s,y-h+8*s,2.2*s,red);
    }
    if(t.kind==='error'){
      box(x-w/2,y-h,w,h,0,ink);
      label('ERR_TIMED_OUT',x,y-h/2,clamp(12*s,8,14),bg,'center',800,mono,w-5);
      for(let i=0;i<5;i++)box(x-t.vx*.23*ux()+i*3*s,y-h+i*4*s,3,3,0,red);
    }
  }
  function knockout(d){
    const time=a.stage==='reconnect'?4:a.age;
    const title='G A M E   O V E R';
    c.save();
    for(let i=0;i<title.length;i++){
      if(title[i]===' ')continue;
      const n=clamp((time-.7-i*.035)/.43,0,1);
      const fs=clamp(29*s,16,34);
      c.globalAlpha=n;
      label(title[i],W/2+(i-8)*fs*.63,Y(368)+(1-n)**2*13,fs,ink,'center',800,mono);
    }
    c.globalAlpha=clamp((time-1.46)/.45,0,1);
    label(a.pat>0?'「我会带你一起走。」':'「你也要走了吗？」',W/2,Y(297),clamp(16*s,13,19),ink);
    c.restore();
    const x=X(a.friend),y=Y(158);
    if(time<.89){
      const t=clamp(time/.86,0,1),cx=X(d.from),cy=Y(d.altitude+40);
      c.save();
      c.globalAlpha=Math.max(0,1-t*1.5);
      for(let i=0;i<28;i++){
        const angle=i*2.4,r=s*(35+110*(1-(1-t)**3)),r2=r+s*(i%3?13:45);
        const cos=Math.cos(angle),sin=Math.sin(angle);
        line(cx+r*cos,cy+r*sin,cx+r2*cos,cy+r2*sin,i%3?teal:gold,2*s);
      }
      c.restore();
      for(let i=0;i<9;i++)box(X(d.x-a.side*(30+i*6)),Y(5+(i%3)*4),10*s,2*s,0,muted);
    }
    if(time>1.15){
      c.save();
      const k=clamp((time-1.15)/.46,0,1);
      const pulse=1+.06*Math.sin(a.t*6);
      c.globalAlpha=k;
      c.shadowColor='#45b9f8';c.shadowBlur=(12+6*Math.sin(a.t*5))*pixel;
      dot(x,y,28*s*k*pulse,teal);
      at(x,y,k,()=>{c.rotate((1-k)*-2);icon('reload',0,0,30*s,bg,2.7)});
      c.shadowBlur=0;
      for(let i=0;i<12;i++){
        const th=i*Math.PI/6+a.t*.65;
        label(i%3?'·':'+',x+38*s*Math.cos(th),y+38*s*Math.sin(th),10*s,teal,'center',800,mono);
      }
      c.restore();
    }
    if(a.pat>0){
      const lift=clamp(a.pat*2.8,0,1);
      const headX=X(d.x)+a.side*17*s;
      pixelGrid(heart,headX,Y(80+lift*31+4*Math.sin(a.t*5)),Math.max(1,3*s*lift),'#ff4658');
      if(a.pat<1){
        const handX=X(a.friend),wave=6*Math.sin(a.pat*15);
        for(let i=0;i<15;i++){
          const u=i/14;
          label('=+@#'[i%4],handX+(headX-handX)*u,Y(40+(36+wave)*u+8*Math.sin(u*Math.PI)),9*s,ink,'center',700,mono);
        }
      }
    }
  }
  function fight(){
    const d=a.dino,{sw,cy,x,w}=trackEdges.hud();
    if(a.stage==='story'){
      const idx=Math.min(2,Math.floor(a.age/3));
      label('离线守门人',W/2,Y(415),clamp(26*s,19,32),ink,'center',600);
      const words=['「每次网络恢复，你们就再也看不到我了。」','「404 说，只要守住刷新键，你就会一直陪我跑。」','「这次，能不能再晚一点走？」'];
      label(words[idx],W/2,Y(348),clamp(17*s,14,20),ink,'center',500,sans,W-32);
      const bx=X(920),by=Y(125);
      box(bx-66*s,by-17*s,132*s,34*s,17*s,'#1a73e8');
      label('↻  重新加载',bx,by,14*s,WHITE,'center',600);
    }else if(a.stage==='farewell'||a.stage==='reconnect'){
      knockout(d);
    }else{
      const title=a.stage==='defeat'?'再跑一次？':a.second?'守门人 · 夜间暴走':'守门人 · 失衡';
      label(title,x,cy,sw?12:14,ink,'left',600);
      const score=a.second?'HI 00700':String(a.score).padStart(5,'0');
      label(score,W-x,cy,sw?14:18,ink,'right',700,mono);
      box(x,cy+14,w,7,2,soft);
      box(x,cy+14,w*a.stagger/48,7,2,a.second?gold:teal);
      line(x+w/2,cy+12,x+w/2,cy+23,muted,1);
      for(let i=0;i<7;i++)box(W-x-10-i*14,cy+14,10,7,1,i<a.life?red:soft);
      const lineY=cy+(layout.short?43:61);
      const message=a.stage==='defeat'?(a.second?'轻按重试夜战':'轻按重新挑战'):
        ({chargeTell:'蓄力冲撞（挥剑/下劈可打断）',stompTell:'蓄力重踏（可打断）',swarm:'翼龙俯冲',breath:'错误码吐息（可打断）',rest:'喘气破绽 · 反击',stunned:'被打断！眩晕反击'})[d.act];
      if(message)label(message,W/2,lineY,14,d.act==='rest'||d.act==='stunned'?teal:red,'center',700);
      if(d.act==='stompTell'||d.act==='stomp'){
        const px=Math.max(3,Math.round(4*s));
        const xL=X(d.goal-56), xR=X(d.goal+56), gy=Math.round(Y(6)/px)*px;
        const blink=Math.floor(a.t*14)%2;
        for(let bx=Math.round(xL/px)*px;bx<=xR;bx+=px*2){
          box(bx,gy,px,px,0,blink?red:ink);
          box(bx+px,gy,px,px,0,blink?ink:red);
        }
        box(Math.round(xL/px)*px,gy-px*2,px,px*3,0,red);
        box(Math.round(xR/px)*px,gy-px*2,px,px*3,0,red);
        const ix=Math.round(X(d.goal)/px)*px, iy=Math.round(Y(28)/px)*px;
        box(ix,iy-px*4,px,px*3,0,red);
        box(ix,iy,px,px,0,red);
      }
      if(d.act==='swarm'&&d.elapsed<1){
        const px=Math.max(3,Math.round(3.5*s));
        const blink=Math.floor(a.t*14)%2;
        for(let i=0;i<4;i++){
          const sy=Y(120+i*53), sx=X(1061);
          pixelChevron(sx-px*3,sy,-1,px,blink?red:ink);
          pixelChevron(sx+px,sy,-1,px,blink?ink:red);
        }
      }
      if(d.act==='breath'){
        at(X(d.x)+d.face*33*s,Y(d.h+56),s,()=>{
          for(let i=0;i<15;i++){
            const t=(a.t*1.6+i*.347)%1,r=39*(1-t),angle=i*2.4+a.t;
            label('01#:'[i%4],Math.cos(angle)*r,Math.sin(angle)*r,10,gold,'center',700,mono);
          }
        });
      }
      if(d.act==='chargeTell'){
        const px=Math.max(3,Math.round(4*s));
        const x0=X(d.x), x1=X(d.goal), ly=Math.round(Y(23)/px)*px;
        const dir=x1>=x0?1:-1, dist=Math.abs(x1-x0), step=px*3;
        const shift=((a.t*95)%step);
        for(let dd=shift;dd<dist;dd+=step)box(Math.round((x0+dir*dd)/px)*px,ly,px*2,px,0,red);
        for(let i=0;i<3;i++)pixelChevron(x0+(x1-x0)*((a.t*1.8+i/3)%1),ly+px*.5,dir,px,red);
        box(Math.round(x1/px)*px,ly-px*2,px,px*5,0,red);
      }
      const hazList=a.lagFreeze>0&&a.lagSnap?a.lagSnap.hazards:a.hazards;
      for(const t of hazList)drawHazard(t);
    }
    if(a.stage==='rage'&&a.age<1.05){
      c.save();
      const k=a.age/1.05;
      for(let i=0;i<22;i++){
        const t=(k+i*.073)%1;
        c.globalAlpha=(1-k)*.7;
        label('1+0#'[i%4],W-x-58-(W-x)*t,cy+(ground()-cy)*t*(.1+((i*17)%19)/20),12,teal,'center',800,mono);
      }
      c.globalAlpha=(1-k)*.8;
      label('7 0 0',W/2,Y(250),Math.max(22,43*s)*(1+.34*k),teal,'center',800,mono);
      c.restore();
    }
    if(a.lagFreeze>0&&a.lagSnap){
      c.save();c.globalAlpha=.22;
      drawTallDino(X(d.x),Y(d.h),1.06*s,d.face,'run',false);
      c.restore();
      const gj=Math.sin(a.t*95)*3*s;
      guardian(X(a.lagSnap.dino.x)+gj,a.lagSnap.dino.h,1.06*s,a.lagSnap.dino.face,a.lagSnap.dino.act);
    }else{
      guardian(X(d.x),d.h,1.06*s,d.face,d.act);
    }
    if(a.lagTrail){
      const tr=a.lagTrail, u=clamp(tr.age/tr.max,0,1), px=Math.max(3,Math.round(4*s));
      const pixelTrail=(x0,y0,x1,y1,col)=>{
        const steps=Math.max(4,Math.min(24,Math.round(Math.hypot(x1-x0,y1-y0)/(px*3.2))));
        for(let i=0;i<=steps;i++){
          const f=i/steps;
          const bx=Math.round((x0+(x1-x0)*f)/px)*px;
          const by=Math.round((y0+(y1-y0)*f+((i%2?-1:1)*px*.6))/px)*px;
          box(bx,by,i%3===0?px*2:px,px,0,i%4===0?ink:col);
        }
      };
      c.save();c.globalAlpha=(1-u)*.85;
      pixelTrail(X(tr.hx0),Y(tr.hh0+28),X(tr.hx1),Y(tr.hh1+28),teal);
      pixelTrail(X(tr.dx0),Y(tr.dh0+44),X(tr.dx1),Y(tr.dh1+44),red);
      c.restore();
    }
    if(a.lagWarn>0){
      c.save();c.globalAlpha=.75+.25*Math.sin(a.t*32);
      label('⚠ 信号丢包预警',W/2,Y(310),13,gold,'center',750,mono);
      c.restore();
    }else if(a.lagFreeze>0){
      c.save();
      const px=Math.max(3,Math.round(4*s)), tick=Math.floor(a.t*16);
      for(let i=0;i<9;i++){
        const gy=Math.round((layout.shell+28+((i*89+tick*37)%(H-layout.shell-64)))/px)*px;
        const segs=5+(i%4);
        for(let j=0;j<segs;j++){
          const gx=Math.round((((i*271+j*193+tick*67)%Math.max(120,W-80)))/px)*px;
          const gw=(3+((i+j*3)%9))*px;
          const col=(i+j)%5===0?red:(i+j)%4===0?teal:(i+j)%2?ink:muted;
          c.globalAlpha=(i+j)%2?.42:.24;
          box(gx,gy,gw,px,0,col);
        }
      }
      c.globalAlpha=1;
      const bw=268,bh=30,bx=Math.round(W/2-bw/2),by=Math.round(Y(325)-bh/2);
      box(bx,by,bw,bh,0,bg,ink,2);
      box(bx-px,by-px,px,px,0,red);box(bx+bw,by-px,px,px,0,teal);
      box(bx-px,by+bh,px,px,0,teal);box(bx+bw,by+bh,px,px,0,red);
      label('⚠ 丢包卡顿 0.5s · 轨迹瞬移中',W/2,Y(325),12,ink,'center',800,mono);
      c.restore();
    }
  }
  function flood(){
    const k=clamp(a.age/.9,0,1),y=layout.shell+(H-layout.shell)*k;
    c.save();c.beginPath();c.rect(0,layout.shell,W,H-layout.shell);c.clip();
    const colors=['#4285f4','#ea4335','#fbbc05','#34a853','#1cc9dc'];
    if(a.age<1.36){
      for(let i=0;i<52;i++){
        const end=y+Math.sin(i*71)*44*s,top=layout.shell+(a.age-.37)*(H-layout.shell)/.9;
        c.globalAlpha=.75;
        box(i*W/52,top,W/52+1,Math.max(0,end-top),0,colors[i%5]);
        label('1+*0'[i%4],i*W/52,end,18,colors[i%5],'center',700,mono);
      }
    }
    c.globalAlpha=clamp((a.age-.62)*3,0,1);
    box(0,layout.shell,W,H-layout.shell,0,WHITE);
    const cy=layout.shell+(H-layout.shell)*.40;
    pixelGrid(heart,W/2,cy-72,6,'#ee4b57');
    label('离线内核  ·  T-Rex Heart',W/2,cy,clamp(22*s,18,28),INK,'center',700);
    label('移速与下劈弹跳高度 +15%   ·   免疫弱网减速',W/2,cy+37,14,MUTED,'center',500,sans,W-22);
    label('第 6 站  /  飞输',W/2,cy+82,15,'#2465cd','center',600);
    if(a.age>2.1){
      const dx=Math.pow((a.age-2.1)/1.1,2);
      for(let j=0;j<46;j++){
        const x=W/2+dx*W*.68-j*5;
        label('+=>0#'[j%5],x,Y(72)+Math.sin(6*j)*j*.33,14,colors[j%5],'center',800,mono);
      }
    }
    c.restore();
  }
  function feishu(){
    const top=layout.shell,{bar,start,tx,bw,y}=trackEdges.feishu(),side=start-bar;
    box(0,top,W,H-top,0,WHITE);
    box(0,top,bar,H-top,0,'#eff3fb');
    brand(5,bar/2,top+32,25);
    const labels=['消息','日历','云文档','会议'];
    for(let j=0;j<labels.length;j++){
      const y=top+85+j*57,col=j?'#4b5465':'#2468e8';
      if(j===0)box(6,y-22,bar-12,50,9,'#d9e8ff');

      at(bar/2,y-4,.85,()=>{
        if(!j)path('M-11-8H11V6H0L-6 11V6H-11ZM-6-2H6',null,col);
        if(j===1)path('M-10-8H10V10H-10ZM-5-11V-6M5-11V-6M-10-3H10',null,col);
        if(j===2)path('M-8-11H4L9-6V11H-8ZM-3-3H4M-3 3H4',null,col);
        if(j===3)path('M-11-6H4V6H-11ZM4-1L11-6V6L4 1Z',null,col);
      });
      label(labels[j],bar/2,y+14,11,col);
    }
    if(side){
      box(bar,top,side,H-top,0,'#f8f9fb');
      box(bar+15,top+15,side-30,30,6,'#e9edf2');
      icon('search',bar+30,top+30,15);label('搜索',bar+45,top+30,13,MUTED,'left');
      label('消息',bar+20,top+75,18,INK,'left',600);
      ['离线守门人','飞输助手','收藏'].forEach((name,i)=>{
        const y=top+126+65*i;
        if(!i)box(bar+9,y-29,side-18,58,7,'#dfebff');
        dot(bar+36,y,16,['#8a9fbc','#2a77ed','#f0ae36'][i]);
        label(['R','F','★'][i],bar+36,y,14,WHITE,'center',600);
        label(name,bar+61,y,14,INK,'left',500);
      });
    }
    label('离线守门人',tx,top+30,17,INK,'left',600);
    label('第 6 站 · 飞输',W-18,top+30,12,'#2963cb','right',500);
    line(start,top+58,W,top+58,'#e1e6ed');
    if(!layout.short){
      dot(tx+18,y,18,'#eff3f8');
      dinoSprite(tx+17,y+13,.31,1,'idle',a.t);
      label('T-Rex',tx+46,y-8,13,MUTED,'left');
      box(tx+46,y+9,bw,37,8,'#f1f4f8');
      label('喂，下一次断网，还一起跑吗？',tx+58,y+27,14,INK,'left',400,sans,bw-21);
      box(tx+46,y+56,bw,67,9,'#f1f7ff','#d5e4fa');
      pixelGrid(heart,tx+67,y+79,3,'#ed4a57');
      label('离线内核 · 已装备',tx+88,y+77,14,'#1c4ca4','left',600,sans,bw-52);
      label('移速 +15%   弹跳 +15%   弱网免疫',tx+58,y+102,12,'#4c6180','left',400,sans,bw-20);
    }
    const base=Y(0);
    box(X(396),base-54*s,304*ux(),54*s,0,'#fff3de');
    label('404  ·  免疫',X(491),base-30*s,11,'#935717','center',600,mono,155*ux());
    cactus(X(623),base,s*48,'#de8138');
    box(X(693),Y(124),282*ux(),34*s,7,'#dceaff');
    label('网络已恢复  ✓',X(834),Y(107),12,'#2459b9','center',500,sans,260*ux());
    line(0,base,W,base,'#d6dfed');
  }
  function hero(){
    const q=a.hero;
    if(q.on&&q.on!=='floor'){
      const foot=valley.floors().find(b=>b.id===q.on);
      if(foot){
        const x=X(q.x),y=Y(foot.h);
        line(Math.max(X(foot.x-foot.w/2),x-19*s),y,Math.min(X(foot.x+foot.w/2),x+19*s),y,teal,2.6);
        label('<',x-19*s,y-4,10,teal,'center',700,mono);
        label('>',x+19*s,y-4,10,teal,'center',700,mono);
      }
    }
    if(a.stage==='reconnect'&&a.age>.62)return;
    const lagHero=a.lagFreeze>0&&a.lagSnap;
    const lagDx=lagHero?X(a.lagSnap.hero.x)-X(q.x)+Math.sin(a.t*85)*2.5*s:0;
    const lagDy=lagHero?Y(a.lagSnap.hero.h)-Y(q.h):0;
    if(lagHero){
      c.save();c.globalAlpha=.26;tabCursor.render(c,s,night);c.restore();
    }
    c.save();
    if(lagHero)c.translate(lagDx,lagDy);
    if(q.crouch){
      const fx=X(q.x), fy=Y(q.h);
      c.translate(fx,fy);c.scale(1.16,.54);c.translate(-fx,-fy);
    }
    if(a.inv>0&&Math.floor(a.inv*10)%2)c.globalAlpha=.55;
    tabCursor.render(c,s,night);
    c.restore();
    if(a.stage==='farewell'||a.stage==='story')return;
    const holding=a.charge!=null,ready=a.charge===1;
    const beam=valley.isBattle()||a.stage==='feishu';
    if(holding){
      const hx=clamp(X(q.x),80,W-80),hy=clamp(Y(q.h+124),layout.shell+28,ground()-31);
      const col=teal;
      const msg=ready?(beam?'松开发波':'松开重击'):(beam?'按住蓄力 · 松开发波':'轻按挥剑 · 按住重击');
      box(hx-76,hy-16,152,34,6,bg,col);
      label(msg,hx,hy-4,12,col,'center',700);
      label('['+'='.repeat(Math.floor(a.charge*12))+'.'.repeat(12-Math.floor(a.charge*12))+']',hx,hy+9,10,col,'center',700,mono);
      if(beam&&valley.isBattle()&&a.dino){
        const ox=X(q.x),oy=Y(q.h+36),tx=X(a.dino.x),ty=Y(a.dino.h+46);
        const px=Math.max(2,Math.round(3*s));
        c.save();c.globalAlpha=.8;
        pixelLine(ox,oy,tx,ty,px,3.2,col,a.t*45);
        pixelCornerBox(tx,ty,22*s,22*s,px,col,3);
        c.restore();
        label('AUTO',tx,ty-22*s-10*s,10,col,'center',800,mono);
      }else if(beam){
        for(let j=1;j<32;j++){
          const px=X(q.x)+q.face*(55*s+j*18);
          label(j%4===0?(q.face>0?'>':'<'):'.',px,Y(q.h+36),12,col,'center',800,mono);
        }
      }
    }
    if(q.on===null&&q.h>30&&!q.dive&&q.cast<=0&&q.recover<=0){
      const targets=a.stage==='intro'?[{x:valley.flyCrossAt().x,h:valley.flyCrossAt().h+18}]
        :a.stage==='cable'?[]
        :[...a.hazards.map(t=>({x:t.x,h:t.h+t.height})),...valley.cacti.map(([x,h])=>({x,h})),
          ...(a.stage==='wifi'?[0,1,2].filter(i=>!a.locks[i]).map(i=>{const pt=valley.lockAt(i);return {x:pt.x,h:pt.h+16};}):[])];
      if(valley.isBattle())targets.splice(-3,3,{x:a.dino.x,h:a.dino.h+88});
      if(targets.some(target=>q.h>target.h&&q.h-target.h<148&&Math.abs(target.x-q.x)<36)){
        label('v',X(q.x),Y(q.h-12),15,teal,'center',900,mono);
      }
    }
    c.save();
    if(lagHero)c.translate(lagDx,lagDy);
    if(q.crouch){const fx=X(q.x), fy=Y(q.h);c.translate(fx,fy);c.scale(1,.62);c.translate(-fx,-fy);}
    drawCursorWeapon(c,player,s,a.t,{
      style:tabCursor.attack||'idle',progress:tabCursor.progress,
      hot:false,night,charge:holding?a.charge:null,rest:q.recover>0?.6:undefined
    });
    c.restore();
  }
  function footer(){
    const tip=a.t<a.tipUntil?a.tip:{
      intro:'跳起挥剑（J / 左键）击碎空中飞行的像素 ×，唤醒断网修复关卡',
      cable:'靠近开关轻按挥剑，或长按重击水晶头',
      wifi:'借仙人掌下劈弹起，按两次空格二段跳，挥剑击落空中三只像素飞鸟',
      dns:'沿 DNS 气流上升，踩下运行诊断',meter:'测速完成后自动进入昼夜诊断',
      diagnose:night?'向左穿过 IP 桥，踩中密码块':'等夜幕降临，左侧的桥会显形',
      story:'轻按继续',run:'W/空格二段跳 · 空中左键/J 从上往下斩反冲滞空 · S 地面下蹲/空中下劈 · K 自动剑波',
      rage:'空中左键/J 从上往下连斩滞空 · S 地面下蹲躲低鸟/空中下劈踩头 · 留意霸体',
      defeat:'轻按重试',farewell:a.pat>=1?'跳起敲响 ↻ 重新加载':'',
      feishu:'移动穿过 404 区域，试试下劈弹跳和蓄力剑波'
    }[a.stage]||'';
    if(valley.touchMode()){
      networkControls.stick.draw(c,night);
      const x=106+(W-111)/2;
      const mob=tip.replace('按两次空格','连点空白').replace('W/空格二段跳','连点跳跃').replace('空格','轻按');
      label(mob,x,H-43,11,ink,'center',600,sans,W-122);
      label('点空白跳跃 · 点目标挥剑 · 下滑下劈',x,H-20,11,muted,'center',500,sans,W-122);
    }else{
      const y=H-(layout.short?10:21);
      if(!layout.short){
        const controls='A D 移动  W/Space 二段跳  左键/J 挥剑(空中下斩)  S 下蹲/下劈  K 自动剑波';
        label(controls,16,y,11.5,muted,'left',500,mono,W*.48);
      }
      label(tip,W/2+(layout.short?0:Math.min(86,W*.11)),y,layout.short?11:13,ink,'center',500,sans,W*(layout.short?.9:.56));
    }
  }
  function draw(){
    a=valley.data;s=scale();night=valley.isNight();
    ink=night?'#f2f5f8':'#35393e';muted=night?'#b5c0cc':'#646971';soft=night?'#313946':'#e8ebef';
    bg=night?'#12161d':'#f8f9fa';teal=night?'#77e8db':'#067b72';gold=night?'#ffcf66':'#b45c00';red=night?'#ff9087':'#bd3a34';
    box(0,0,W,H,0,bg);
    shell();
    c.save();c.beginPath();c.rect(0,layout.shell,W,H-layout.shell);c.clip();
    if(a.stage==='feishu')feishu();
    else{
      terrain();
      if(a.stage==='intro')introPage();
      else if(['cable','wifi','dns','diagnose','meter'].includes(a.stage))errorPage();
      else fight();
    }
    for(const e of a.particles){
      c.globalAlpha=Math.min(1,e.life*5);
      box(X(e.x),Y(e.h),3*s,3*s,0,({gold,red,teal,gray:muted})[e.color]);
    }
    if(a.rings){
      for(const r of a.rings){
        const u=clamp(r.age/r.max,0,1);
        c.save();c.globalAlpha=(1-u)*.85;
        c.strokeStyle=({gold,red,teal,gray:muted})[r.color]||teal;
        c.lineWidth=Math.max(1.5,3*(1-u)*s);
        c.beginPath();c.ellipse(X(r.x),Y(r.h),(r.r0+(r.r1-r.r0)*u)*s,(r.r0+(r.r1-r.r0)*u)*.42*s,0,0,Math.PI*2);
        c.stroke();c.restore();
      }
    }
    if(a.slashes){
      for(const sl of a.slashes){
        const u=clamp(sl.age/sl.max,0,1), alpha=(1-u)*.92;
        const sx=X(sl.x), sy=Y(sl.h);
        const outerCol=teal, coreCol=night?'#c8fff8':WHITE;
        c.save();c.translate(sx,sy);c.globalAlpha=alpha;
        if(sl.style==='airDown'){
          const R=(sl.heavy?94:82)*s;
          c.scale(sl.dir,1);
          c.beginPath();c.arc(4*s,2*s,R,-.52*Math.PI,.62*Math.PI);
          c.strokeStyle=outerCol;c.lineWidth=Math.max(4,(1-u)*(sl.heavy?18:14)*s);c.lineCap='round';c.stroke();
          c.beginPath();c.arc(4*s,2*s,R*.92,-.44*Math.PI,.54*Math.PI);
          c.strokeStyle=coreCol;c.lineWidth=Math.max(2,(1-u)*(sl.heavy?8:6)*s);c.stroke();
        }else{
          const R=(sl.heavy?96:78)*s;
          c.scale(sl.dir,sl.style==='slash2'?-1:1);
          c.beginPath();c.arc(6*s,0,R,-.42*Math.PI,.34*Math.PI);
          c.strokeStyle=outerCol;c.lineWidth=Math.max(4,(1-u)*(sl.heavy?18:13)*s);c.lineCap='round';c.stroke();
          c.beginPath();c.arc(6*s,0,R*.93,-.36*Math.PI,.28*Math.PI);
          c.strokeStyle=coreCol;c.lineWidth=Math.max(2,(1-u)*(sl.heavy?8:5.5)*s);c.stroke();
        }
        c.restore();
      }
    }
    if(a.impacts){
      for(const im of a.impacts){
        const u=clamp(im.age/im.max,0,1), L=im.len*(.55+.75*u)*s;
        c.save();c.translate(X(im.x),Y(im.h));c.rotate(im.ang);c.globalAlpha=1-u;
        line(-L,0,L,0,teal,Math.max(2.5,(1-u)*7*s));
        line(-L*.65,0,L*.65,0,WHITE,Math.max(1.5,(1-u)*3*s));
        line(0,-L*.48,0,L*.48,teal,Math.max(2,(1-u)*4*s));
        c.restore();
      }
    }
    if(a.popups){
      for(const pp of a.popups){
        const u=clamp(pp.age/pp.max,0,1);
        const col=({gold,red,teal})[pp.color]||teal;
        c.save();c.globalAlpha=clamp((1-u)*1.8,0,1);
        label(pp.text,X(pp.x),Y(pp.h),clamp(15*s,12,18),col,'center',900,mono);
        c.restore();
      }
    }
    c.globalAlpha=1;
    bladeFx.draw(c);
    c.restore();
    hero();
    if(a.stage==='reconnect')flood();
    else footer();
  }
  return {draw};
})();
