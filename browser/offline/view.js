'use strict';
const desertView=(()=>{
  const {X,Y,scale,ground,ux}=valley;
  let a,s,night,ink,muted,soft,bg,teal,red,gold;
  const faces=['Google','今日头条','豆包工作','抖音','断网诊断','飞书'];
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
  function pixelGrid(rows,x,y,k,color){
    const half=rows[0].length*.5;
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='#')box(Math.round(x+(i-half)*k),Math.round(y+j*k),Math.ceil(k),Math.ceil(k),0,color);
    });
  }
  function brand(i,x,y,k){
    if(i===0)return googleG(x,y,k);
    at(x,y,k/16,()=>{
      if(i===1){box(-8,-8,16,16,3,'#e74747');label('头',0,1,11,WHITE,'center',700);}
      if(i===2){dot(0,0,8,'#87b8f0');dot(0,-1,5,WHITE);dot(2,-2,1.5,INK);}
      if(i===3){box(-8,-8,16,16,4,'#111');label('♪',1,1,14,WHITE,'center',700);}
      if(i===4)wifi(0,0,16,0,'#425c76');
      if(i===5){path('M-8-5L0-4 8-8 3 3-6 6Z','#126bf6');path('M-8-5L0-4 3 3-2 0Z','#00bf93');}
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
    label(online?'feishu.cn  /  消息':'feishu.cn',ax+36,mid+.5,13,MUTED,'left',400,sans,w-64);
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
    if(night)for(let j=1;j<67;j++){
      const x=(j*113.7)%W,y=layout.shell+14+(j*77.3)%(f-layout.shell-57);
      c.globalAlpha=.16+.26*Math.pow(Math.sin(a.t*.85+j),2);
      label(j%8?'·':'+',x,y,10,WHITE,'center',600,mono);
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
    const alignment=i=>a.locks[i]?clamp((a.t-a.lockTimes[i])/.42,0,1):0;
    function band(x,y,r,color,width,alpha=1,dash=false){
      c.save();c.globalAlpha=alpha;
      c.beginPath();c.arc(x,y,r,-Math.PI*.75,-Math.PI*.25);
      c.lineCap='round';c.strokeStyle=color;c.lineWidth=Math.max(1,width);
      if(dash)c.setLineDash([3,6]);
      c.stroke();c.restore();
    }
    const position=i=>[43,87,131][i]*k;
    if(!finished)for(let i=0;i<3;i++)if(!a.locks[i])
      band(cx,cy,position(i),muted,2*k,.39,true);
    for(let i=0;i<3;i++){
      const pt=valley.lockAt(i),r=position(i);
      const u=alignment(i),t=u*u*(3-2*u);
      const theta=[-.48,0,.48][i];
      const x=X(pt.x)-r*Math.sin(theta),y=Y(pt.h)+r*Math.cos(theta);
      const ax=x+(cx-x)*t,ay=y+(cy-y)*t;
      const color=a.locks[i]?teal:ink;
      band(ax,ay,r,color,(finished?12:7)*k);
      if(u>0&&u<1)band(cx,cy,r+23*u*k,teal,3*k,1-u);
      if(!a.locks[i]){
        const lx=X(pt.x),ly=Y(pt.h);
        const approach=Math.abs(a.hero.x-pt.x)<97&&Math.abs(a.hero.h+36-pt.h)<54;
        const size=clamp(24*s,17,28);
        at(lx,ly,size/24,()=>{
          c.globalAlpha=.23+.13*Math.sin(a.t*5+i);
          dot(0,0,20,approach?teal:gold);c.globalAlpha=1;
          box(-6,-15,12,12,5,bg,approach?teal:ink,3);
          box(-11,-8,22,19,3,approach?teal:gold,bg,1.8);
          label(String(i+1),0,2,13,night?bg:WHITE,'center',900,mono);
        });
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
    dot(cx,cy,Math.max(4,9*k),finished?teal:ink);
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
    c.save();
    if(night)c.filter='invert(1)';
    if(a.dino?.hurt>0)c.globalAlpha=.54;
    if(seated||act==='brake'){
      const pose=seated?Math.sin(Math.min(1,(a.age-.78)*3)*Math.PI)*.1:0;
      k*=1.15;
      if(act==='brake')k*=.94+.06*Math.cos(a.age*26);
      at(x,Y(h),k,()=>{
        c.scale(dir,1-pose);
        if(!seated)c.rotate(-.13);
        c.imageSmoothingEnabled=false;
        c.drawImage(dinoMask,0,0,80,69,-40,-72,80,64);
        box(-16,-11,12,11,0,'#535353');box(1,-11,13,11,0,'#535353');
        for(const xx of [8,27]){
          dot(xx,-61,8.5,WHITE);
          line(xx-3.6,-64.6,xx+3.6,-57.4,'#343434',2.2);
          line(xx-3.6,-57.4,xx+3.6,-64.6,'#343434',2.2);
        }
        label('_',17,-59,11,WHITE,'center',900,mono);
      });
    }else{
      const pose=air?'leap':act==='chargeTell'?'dashTell':act==='stompTell'?'jumpTell':
        act==='rush'||act==='pace'?'dash':'idle';
      if(act==='rush'){
        for(let i=3;i>0;i--){
          c.globalAlpha=.26-i*.065;dinoSprite(x-i*22*dir*k,Y(h),k,dir,'dash',a.t);
        }
        c.globalAlpha=1;
      }
      dinoSprite(x,Y(h),k,dir,pose,a.t);
      if(act==='breath'){
        at(x,Y(h),k,()=>{
          c.scale(dir,1);
          box(20,-60,16,8,0,'#535353');
          box(14,-60,28,8,0,'#f8f8f8');
          box(9,-52,30,4,0,'#535353');
        });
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
  function errorPage(){
    const {left,tiny,small,size,y,right,listY,items,signalX,signalW}=trackEdges.diagnostic();
    const active=a.stage==='cable'?0:a.stage==='wifi'?1:2;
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
    if(a.stage==='cable'){
      guardian(X(914),0,s,-1,'guard');
      label('z',X(945),Y(97+Math.sin(a.t*3)*4),14,muted,'center',600,mono);
      label('z',X(966),Y(114+Math.cos(a.t*3)*4),10,muted,'center',600,mono);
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
        ({chargeTell:'回身冲撞',stompTell:'重踏',swarm:'翼龙俯冲',breath:'错误码吐息',rest:'刹车中 · 反击'})[d.act];
      if(message)label(message,W/2,lineY,14,d.act==='rest'?teal:red,'center',700);
      if(d.act==='stompTell'||d.act==='stomp'){
        line(X(d.goal-56),Y(6),X(d.goal+56),Y(6),red,4);
        label('!',X(d.goal),Y(20),15,red,'center',700,mono);
      }
      if(d.act==='swarm'&&d.elapsed<1){
        for(let i=0;i<4;i++)label('<<',X(1061),Y(120+i*53),16,red,'center',700,mono);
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
        c.save();c.setLineDash([10,8]);line(X(d.x),Y(23),X(d.goal),Y(23),red,2.5);c.restore();
      }
      for(const t of a.hazards)drawHazard(t);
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
    guardian(X(d.x),d.h,1.06*s,d.face,d.act);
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
    label('第 6 站  /  飞书',W/2,cy+82,15,'#2465cd','center',600);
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
      ['离线守门人','飞书助手','收藏'].forEach((name,i)=>{
        const y=top+126+65*i;
        if(!i)box(bar+9,y-29,side-18,58,7,'#dfebff');
        dot(bar+36,y,16,['#8a9fbc','#2a77ed','#f0ae36'][i]);
        label(['R','F','★'][i],bar+36,y,14,WHITE,'center',600);
        label(name,bar+61,y,14,INK,'left',500);
      });
    }
    label('离线守门人',tx,top+30,17,INK,'left',600);
    label('第 6 站 · 飞书',W-18,top+30,12,'#2963cb','right',500);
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
    c.save();
    if(night)c.filter='invert(1)';
    if(a.inv>0&&Math.floor(a.inv*10)%2)c.globalAlpha=.55;
    tabCursor.render(c,s);
    c.restore();
    if(a.stage==='farewell'||a.stage==='story')return;
    const holding=a.charge!=null,ready=a.charge===1;
    const t=q.cast>0?1-q.cast/(q.heavy?.42:.32):0;
    const beam=valley.isBattle()||a.stage==='feishu';
    if(holding){
      const hx=clamp(X(q.x),80,W-80),hy=clamp(Y(q.h+124),layout.shell+28,ground()-31);
      const col=ready?gold:teal;
      const msg=ready?(beam?'松开发波':'松开重击'):(beam?'按住蓄力 · 松开发波':'轻按挥剑 · 按住重击');
      box(hx-76,hy-16,152,34,6,bg,col);
      label(msg,hx,hy-4,12,col,'center',700);
      label('['+'='.repeat(Math.floor(a.charge*12))+'.'.repeat(12-Math.floor(a.charge*12))+']',hx,hy+9,10,col,'center',700,mono);
      if(beam){
        for(let j=1;j<32;j++){
          const px=X(q.x)+q.face*(55*s+j*18);
          label(j%4===0?(q.face>0?'>':'<'):'.',px,Y(q.h+36),12,col,'center',800,mono);
        }
      }
      for(let i=0;i<14;i++){
        const f=(i*.621+a.t*2)%1,u=i*2.4,r=(1-f)*30*s;
        label('+*.;'[i%4],X(q.x)+q.face*58*s+Math.cos(u)*r,Y(q.h+36)+Math.sin(u)*r,11,col,'center',700,mono);
      }
    }
    if(q.on===null&&q.h>30&&!q.dive&&q.cast<=0&&q.recover<=0){
      const targets=[...a.hazards.map(t=>({x:t.x,h:t.h+t.height})),...valley.cacti.map(([x,h])=>({x,h}))];
      if(valley.isBattle())targets.splice(-3,3,{x:a.dino.x,h:a.dino.h+88});
      if(targets.some(target=>q.h>target.h&&q.h-target.h<148&&Math.abs(target.x-q.x)<30)){
        label('v',X(q.x),Y(q.h-12),15,teal,'center',900,mono);
      }
    }
    at(X(q.x)+10*q.face*s,Y(q.h+33),s,()=>{
      c.scale(q.face,1);
      const sweep=clamp((t-.18)/.38,0,1);
      c.rotate(q.dive?Math.PI*.5:holding?0:q.recover>0?.6:q.cast>0?-1.05+1.9*sweep:-.49+.06*Math.sin(a.t*4));
      asciiSword(q.dive?46:q.cast>0?77:55,a.t,{hot:ready||q.heavy&&q.cast>0,attack:q.cast>0||q.dive,night});
    });
  }
  function footer(){
    const tip=a.t<a.tipUntil?a.tip:{
      cable:'靠近开关轻按挥剑，或长按重击水晶头',
      wifi:'借仙人掌下劈弹起，按两次空格二段跳，在空中击中锁点',
      dns:'沿 DNS 气流上升，踩下运行诊断',meter:'测速完成后自动进入昼夜诊断',
      diagnose:night?'向左穿过 IP 桥，踩中密码块':'等夜幕降临，左侧的桥会显形',
      story:'轻按继续',run:'空格二段跳   S 下劈借力   轻按挥剑   长按剑波',
      rage:'下劈可踩翼龙和错误码，留意两侧砂浪',
      defeat:'轻按重试',farewell:a.pat>=1?'跳起敲响 ↻ 重新加载':'',
      feishu:'移动穿过 404 区域，试试下劈弹跳和蓄力剑波'
    }[a.stage]||'';
    if(valley.touchMode()){
      networkControls.stick.draw(c,night);
      const x=106+(W-111)/2;
      const mob=tip.replace('按两次空格','连点空白').replace('空格二段跳   S 下劈借力','连点跳跃   下滑下劈').replace('空格','轻按');
      label(mob,x,H-43,11,ink,'center',600,sans,W-122);
      label('点空白跳跃 · 点目标挥剑 · 下滑下劈',x,H-20,11,muted,'center',500,sans,W-122);
    }else{
      const y=H-(layout.short?10:21);
      if(!layout.short)label('A D  移动     Space  跳跃     S  下劈',22,y,12,muted,'left',500,mono);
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
      if(['cable','wifi','dns','diagnose','meter'].includes(a.stage))errorPage();
      else fight();
    }
    for(const e of a.particles){
      c.globalAlpha=Math.min(1,e.life*5);
      box(X(e.x),Y(e.h),3*s,3*s,0,({gold,red,teal,gray:muted})[e.color]);
    }
    c.globalAlpha=1;
    c.save();if(night)c.filter='invert(1)';bladeFx.draw(c);c.restore();
    c.restore();
    hero();
    if(a.stage==='reconnect')flood();
    else footer();
  }
  return {draw};
})();
