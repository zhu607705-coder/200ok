'use strict';

// The showroom transforms into a riverside road. All motion, including the
// cloth on the rider and the light trails, uses the same fixed step as combat.
function createDriveOutro(g,hud,actions,demo=false,{c,box,dot,path,line}=mainInk){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {paint}=g.status();
  const luxury=actions.luxury||g.trial?.checkpoint===2;
  const heading=luxury?-1:1;
  if(luxury)carFleet.preloadSaloon();
  const avatar=new Image();avatar.src=siteUI.asset('moli.svg');
  const end=actions.coupon?2.60:4.52,revealEnd=actions.coupon?3.02:5.36,land=1.46,tau=2*Math.PI;
  const step=(t,a,b)=>clamp((t-a)/(b-a),0,1);
  const ease=u=>u*u*(3-2*u);
  const fade=(t,a,b)=>ease(step(t,a,b));
  const mix=(a,b,t)=>a+(b-a)*t;
  const from=demo?{x:552,y:561,face:1}:{x:g.p.x,y:g.p.y,face:g.p.face};
  const enemy=demo?{x:637,y:561}:{x:g.e.x,y:g.e.y};
  // Five 60 Hz frames separate the player's input and the phantom copy.
  const echoDelay=5/60;
  const record={first:Math.round(g.t*1000),interval:Math.round(echoDelay*1000),paint,
    car:luxury?carFleet.saloon.model:carFleet.sport.model};
  const rider={id:1,x:from.x,y:from.y,px:from.x,py:from.y,face:from.face,vx:0,vy:0,
    on:'takeoff',burst:0,hurt:0,land:0,brake:0,stun:0,slash:0,castPose:0};
  let time=0,carX=0,width=0,road=0,travel=0,lastLayout='',portrait=false,cruising=false;
  let seed=528;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const bits=Array.from({length:46},(_,i)=>({
    x:random()*42-21,y:random()*64-32,dx:random()*650-226,dy:-80-random()*508,
    ink:['#ffc43b','#e95234','#324467','#fff'][i%4],symbol:'<>+=#~/'[i%7]
  }));
  const stars=Array.from({length:61},()=>[random()*1280,random()*202,.5+random()]);
  const sparks=Array.from({length:32},()=>[random()*1470,random()*98,random()*68+17]);
  const ui=document.createElement('div');
  ui.className='drive-actions';
  ui.setAttribute('role','group');
  ui.setAttribute('aria-label','懂车王试驾完成');
  ui.innerHTML=`<span class="drive-sr" role="status">${actions.coupon?'试驾完成。按空格或回车查看车型。':'试驾完成，即将进入豆姐工作。按空格或回车跳过。'}</span>
    <button type="button" data-drive="skip">跳过动画 <svg viewBox="0 0 20 20"><path d="M4 4l8 6-8 6ZM15 4v12"/></svg></button>`;
  hud.append(ui);
  ui.querySelector('[data-drive=skip]').addEventListener('click',e=>{
    e.stopPropagation();enableAudio();actions.next();
  });
  function layout(v,paused){
    const h=660*v.sy,w=1280*v.sx;
    ui.hidden=paused||cruising;
    const key=[v.x,v.y,w,h].join('/');
    if(key===lastLayout)return;
    lastLayout=key;
    portrait=v.y-v.top>95&&w<770;
    ui.style.cssText=`top:${v.y}px;left:${v.x}px;width:${w}px;height:${h}px;--drive-k:${Math.min(v.sx,v.sy)}`;
    ui.classList.toggle('small-drive',w<700||h<350);
  }
  // The landscape is cached by depth. Distant blocks drift much more slowly
  // than the deck, and elevator lights use a repeatable pattern on replay.
  const sky=document.createElement('canvas');
  // The two halves of the Douyin clip share one horizon and one sun.
  const wide=!!actions.panorama,span=wide?2560:1280,sun=wide?1280:983;
  sky.width=span;sky.height=660;
  const skyCtx=sky.getContext('2d');
  function gradient(ctx,y1,y2,stops){
    const grad=ctx.createLinearGradient(0,y1,0,y2);
    for(const [pos,col] of stops)grad.addColorStop(pos,col);
    return grad;
  }
  function halo(ctx,x,y,r,tint){
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,tint);grad.addColorStop(1,tint.slice(0,7)+'00');
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function makeSky(){
    const q=skyCtx;
    q.fillStyle=gradient(q,0,406,[[0,'#111c40'],[.26,'#405386'],[.5,'#8b799c'],[.75,'#eb8b76'],[1,'#ffd58b']]);
    q.fillRect(0,0,span,660);
    halo(q,sun,259,wide?740:414,'#ff885879');halo(q,sun,259,wide?240:170,'#ffb364a1');
    q.fillStyle=gradient(q,171,343,[[0,'#fff9cf'],[.56,'#ffdd86'],[1,'#ff954b']]);
    q.beginPath();q.arc(sun,wide?234:259,wide?132:88,0,tau);q.fill();
    for(const [x,y,r] of stars){q.fillStyle='#f3ffff83';q.fillRect(x*span/1280,y,r,r)}
    for(let i=0;i<55;i++){
      const x=random()*(span+220)-250,y=65+random()*251,w=random()*335+45;
      const a=q.createLinearGradient(x,y,x+w,y);
      a.addColorStop(0,'#ffcf9300');a.addColorStop(.55,'#ffdbb338');a.addColorStop(1,'#ffddad00');
      q.fillStyle=a;q.fillRect(x,y,w,random()*4+.45);
    }
    for(let j=0;j<3;j++){
      q.fillStyle=['#a7677d74','#7659799e','#514568ae'][j];
      q.beginPath();q.moveTo(0,419);
      for(let i=0;i<=span;i+=8){
        const h=260+j*32-35*Math.sin(i*.009+j*3)-12*Math.sin(i*.021+j*7)-8*Math.cos(i*.038)+random()*4;
        q.lineTo(i,h+47*Math.sin(i/480));
      }
      q.lineTo(span,420);q.fill();
    }
    q.fillStyle=gradient(q,384,478,[[0,'#935e7d'],[.65,'#42416b'],[1,'#242f50']]);
    q.fillRect(0,382,span,96);
    for(let j=0;j<340;j++){
      const x=random()*span,y=386+random()*76;
      q.fillStyle=Math.abs(x-sun-2)<85?'#ffb97f91':j%2?'#ffcea75c':'#8db8f647';
      q.fillRect(x,y,2+random()*18,random()*1.6+.4);
    }
    q.fillStyle=gradient(q,440,660,[[0,'#474868'],[.15,'#253452'],[.61,'#152038'],[1,'#090f20']]);
    q.fillRect(0,443,span,217);
    for(let j=0;j<3200;j++){
      q.fillStyle=j%2?'#edf5ff0b':'#070d1a1d';
      q.fillRect(random()*span,444+random()*216,random()*6+1,random()*1.4);
    }
  }
  function skyline(far){
    const layer=document.createElement('canvas');layer.width=1600;layer.height=402;
    const q=layer.getContext('2d'),bottom=far?376:389;
    let i=0;
    for(let x=0;x<1600;i++){
      const w=far?10+random()*28:24+random()*55;
      const h=far?24+random()*83:18+random()*93;
      const top=bottom-h;
      q.fillStyle=far?'#565379':'#272f51';
      q.fillRect(x,top,w,h+1);q.fillRect(x+w*.3,top-5,w*.34,5);
      if(i%4===1){q.fillRect(x+w*.55,top-22,1,20);q.fillStyle='#ff847b';q.fillRect(x+w*.55-.6,top-23,2.3,2.3)}
      q.fillStyle=far?'#fec6be33':'#ffae8252';q.fillRect(x+w-4,top,4,h);
      for(let y=top+6;y<bottom-4;y+=far?6:8)for(let column=x+3;column<x+w-6;column+=6){
        if(random()<.58)continue;
        q.fillStyle=random()>.55?'#ffca7fbb':'#b2dbfa75';q.fillRect(column,y,3,2);
      }
      x+=w+random()*9;
    }
    return layer;
  }
  makeSky();
  const far=skyline(true),near=skyline(false);
  const sep=(n,d)=>(n%d+d)%d;
  function city(){
    c.drawImage(sky,0,0);
    for(const [layer,f] of [[far,.026],[near,.058]]){
      const x=-sep(travel*f,layer.width);
      for(let left=x;left<span;left+=layer.width)c.drawImage(layer,left,0);
    }
    // Cable-stayed span on the far bank, silhouetted against the sunset.
    const x=sep(1195-travel*.109,506);
    for(let px=x-506;px<span+260;px+=506){
      if(px<-260)continue;
      c.save();c.translate(px,0);
      for(const d of [-1,1])for(let j=1;j<=10;j++){
        const y=165+j*7;
        line(0,y,d*(250-j*21),381,'#172d4dad',1.1);
      }
      path('M-22 390L-3 148L3 148L20 390L10 390L0 245L-13 390Z','#293455');
      dot(0,147,2.1,'#ff8567');c.restore();
    }
    box(0,380,span,7,0,'#262e49');
    for(let i=-2;i<(wide?98:51);i++)dot(i*28-sep(travel*.109,28),379,1.3,'#ffca8e');
    const lamps=wide?5:3;
    for(let j=0;j<lamps;j++){
      const x=sep(70+j*580-travel*.46,lamps*580)-190;
      line(x,442,x-1,247,'#141e37',6);
      line(x-1,247,x+46,231,'#141e37',5);
      line(x+39,233,x+64,233,'#101c32',7);
      line(x+42,236,x+62,236,'#ffe2a4',3);
      halo(c,x+53,238,34,'#ffbe6290');
    }
    for(let i=0;i<(wide?30:17);i++){
      const a=94*i-sep(travel*.76,94);
      box(a,408,5,36,0,'#192540');box(a,416,5,4,0,'#ff926b');
    }
    for(const y of [404,421,440]){line(0,y,span,y,'#121f3d',5);line(0,y-3,span,y-3,'#ffb483',.95)}
    line(0,465,span,465,'#ffcf6d',2.3);
    for(let j=0;j<4;j++){
      const speed=travel*(.86+.2*j),y=478+j*41;
      for(let i=0;i<(wide?10:6);i++){
        const x=340*i-sep(speed,340);
        line(x,y,x+158,y,j===2?'#d8e4f4ab':'#a5bbd71e',j===2?6:2);
      }
    }
    for(const [x,y,w] of sparks){
      line(sep(x*span/1280-travel*.81,span+190)-90,479+y,sep(x*span/1280-travel*.81,span+190)-90+w,479+y,'#b6d9ff23',1.1);
    }
  }
  function driveCar(){
    if(luxury){drawSaloon();return}
    c.save();c.translate(carX,road);
    const k=width/890;
    c.save();c.scale(1,.1);dot(0,4,width*.51,'#060c1f71');c.restore();
    c.save();c.translate(0,5);c.scale(1,-.39);c.globalAlpha=.12;
    carFleet.studio.tracking(paint,width,travel,c);c.restore();
    c.save();c.scale(k,k);
    const rear=c.createLinearGradient(-950,0,-433,0);
    rear.addColorStop(0,'#ff583300');rear.addColorStop(1,'#ff644eab');
    for(const y of [-165,-157,-146])line(-950,y,-414,y,rear,y===-157?4:1.3);
    const beam=c.createLinearGradient(398,0,858,0);
    beam.addColorStop(0,'#c7efff9b');beam.addColorStop(1,'#c2ecff00');
    path('M409 -132L865 -124L872 32L422 -115Z',beam);
    c.restore();
    carFleet.studio.tracking(paint,width,travel,c);
    c.save();c.scale(k,k);
    // The reflected light crosses the glass with each passing street lamp.
    const glint=sep((70-travel*.46-190-carX)/k+290/k,580/k)-290/k;
    c.save();c.translate(-445,-260);
    c.clip(new Path2D('M178 55Q248 20 360 18Q442 11 519 53L560 80Q240 81 186 68Q174 65 178 55Z'));
    const glass=c.createLinearGradient(0,12,0,82);
    glass.addColorStop(0,'#26234b8c');glass.addColorStop(1,'#fd8b563c');
    box(166,8,412,80,0,glass);
    c.transform(1,0,-.60,1,glint+468,0);
    box(-15,0,20,90,0,'#fff3c94a');box(14,0,4,90,0,'#fff9db59');
    c.restore();
    halo(c,-409,-171,43,'#ff392cbd');line(-428,-172,-385,-171,'#ff7a52',3);
    halo(c,404,-139,65,'#b7f5ffb0');line(369,-155,410,-135,'#dcffff',3);
    c.restore();c.restore();
  }

  function drawSaloon(){
    const k=width/1270;
    function body(){carFleet.showSaloon(0,0,width,travel,c)}
    c.save();c.translate(carX,road);
    c.save();c.scale(1,.08);dot(0,-2,width*.49,'#03071597');c.restore();
    c.save();c.globalAlpha=.14;c.translate(0,4);c.scale(1,-.37);body();c.restore();
    c.save();c.scale(k,k);
    const streak=c.createLinearGradient(545,0,1160,0);
    streak.addColorStop(0,'#ff443fce');streak.addColorStop(1,'#ff443f00');
    for(const j of [-1,1])line(552,-181+j*6,1150,-181+j*6,streak,4);
    const light=c.createLinearGradient(-625,0,-1170,0);
    light.addColorStop(0,'#f8f7e8ac');light.addColorStop(1,'#ffedb000');
    path('M-597 -185L-1210 -216L-1210 12L-598 -174Z',light);
    c.restore();
    body();
    c.save();c.scale(k,k);
    halo(c,576,-181,76,'#ff523766');halo(c,-598,-180,68,'#ffefcdaa');
    line(546,-185,606,-181,'#ff5347',3.2);
    c.restore();c.restore();
  }

  function updatePose(reset=false){
    const t=cruising?Math.min(time,end+.42):time;
    const slow=fade(t,2.95,4.65);
    const arrival=step(t,.38,land);
    carX=613-heading*1050*(1-arrival)**1.65+246*fade(t,1.18,3.91);
    width=581+108*fade(t,.56,2.32)-79*slow;
    // Integrate forward speed. It eases into the final tracking shot rather
    // than teleporting either the wheels or the scenery on the last frame.
    const motion=Math.max(0,(cruising?end:t)-.37);
    const u=clamp(motion,0,1.3),v=clamp(motion-2.6,0,1.7);
    travel=heading*(290*u+530*u*u+1668*Math.max(0,motion-1.3)-430*v*v-1462*Math.max(0,motion-4.3));
    if(cruising)travel+=heading*1668*Math.max(0,time-end);
    road=500+10*fade(t,1.1,2.15)+1.2*Math.sin(time*9)*(1-slow*.6);
    const landingX=carX-width*.045,landingY=road-width*carFleet.driveRoof(luxury);
    const a=step(t,.28,land);
    // Ballistic displacement above the moving landing point. Keep the
    // launch visible even when the finishing blow came from the top bar.
    const sizeAtLand=581+108*fade(land,.56,2.32);
    const xAtLand=613+246*fade(land,1.18,3.91)-sizeAtLand*.045;
    const yAtLand=500+10*fade(land,1.1,2.15)+1.2*Math.sin(land*9)-sizeAtLand*carFleet.driveRoof(luxury);
    const jumpHeight=Math.min(220,Math.max(28,(from.y+yAtLand)*.46-112));
    const x=t>=land?landingX:mix(from.x,xAtLand,a);
    const y=t>=land?landingY:mix(from.y,yAtLand,a)-4*jumpHeight*a*(1-a);
    rider.px=reset?x:rider.x;rider.py=reset?y:rider.y;
    rider.x=x;rider.y=y;
    rider.face=t<.28?from.face:heading;
    rider.vx=t>=land?0:(x-rider.px)*60;
    rider.vy=t>=land?0:(y-rider.py)*60;
    rider.on=t<=.28?'takeoff':t>=land?'roof':null;
    rider.land=t>=land?Math.max(0,8-(t-land)*60):0;
    rider.slashDur=.33;
    rider.slashStyle='slash2';
    rider.slash=!actions.coupon&&t>=2.56?Math.max(0,2.89-t):0;
    if(reset)arenaRig.init(rider);
    if(rider.cloth&&t>land)for(let i=1;i<rider.cloth.length;i++){
      const u=i/(rider.cloth.length-1);
      rider.cloth[i].vx-=heading*u*(28+18*Math.cos(t*11));
      rider.cloth[i].vy-=u*(17+14*Math.sin(t*8));
    }
    arenaRig.step(rider,g.t+time);
  }
  function drawRider(){
    const flight=step(time,.28,land);
    const scale=1+.22*fade(time,.7,1.55);
    const h=time<.28&&!demo?g.p:rider;
    c.save();
    if(time>.45){
      c.save();c.globalAlpha=fade(time,.45,1.1);
      halo(c,h.x,h.y-51,87,'#ffefcbdb');
      c.restore();
    }
    c.translate(h.x,h.y);c.scale(scale,scale);c.translate(-h.x,-h.y);
    if(flight>0&&flight<1){
      const lineWidth=2*Math.sin(flight*Math.PI);
      for(let j=-1;j<=1;j++)
        line(h.x-9*j,h.y-21,h.x-9*j-(h.x-h.px)*5,h.y-21-(h.y-h.py)*4,'#fff5cb9d',lineWidth);
    }
    if(demo&&time<.28){
      h.attackPose='slash1';h.attackProgress=.27+time*2.2;
    }
    arenaRig.draw(h,false);
    drawCursorWeapon(c,h,1,g.t+time,{style:h.attackPose||'idle',progress:h.attackProgress});
    c.restore();
  }
  function finishBlow(){
    const t=time,u=step(t,0,.89);
    g.draw();
    if(t<.27){
      c.save();c.globalAlpha=1-fade(t,.03,.27);
      c.translate(enemy.x-g.e.x,enemy.y-g.e.y);
      if(g.trial)g.trial.drawBoss();else arenaRig.draw(g.e,false);
      c.restore();
    }
    for(const b of bits){
      c.save();
      c.globalAlpha=1-fade(t,.27,.81);
      const x=enemy.x+b.x+b.dx*u*(1-u*.34);
      const y=enemy.y-30+b.y+b.dy*u+315*u*u;
      label(b.symbol,x,y,13,b.ink,'center',800,mono);
      c.restore();
    }
    if(t<.31){
      drawImpactCross(c,{x:enemy.x,y:enemy.y-33,ang:-.55,life:.31-t,maxLife:.31,len:108,thick:8,ink:'#ff9628'});
    }
    if(t<.24)return;
    // Horizontal comparison bars stretch out into reflected lane markings.
    const grow=fade(t,.24,.78);
    for(const [i,y] of [427,494,561].entries()){
      const len=step(t,.24+.07*i,.7+.07*i);
      line(263*(1-len),y,263+1017*len,y,'#ffbc27',4+grow*3);
      line(751*(1-len),y+12,751+529*len,y+12,'#52b4ff',3);
    }
    const edge=-220+1740*fade(t,.39,1.03);
    c.save();c.beginPath();c.moveTo(0,0);c.lineTo(edge-188,0);c.lineTo(edge+122,660);c.lineTo(0,660);c.clip();
    city();driveCar();c.restore();
    if(t<1.03){
      for(const [dx,weight,color] of [[0,16,'#ffc84f'],[20,4,'#fff7db'],[40,2,'#253960']])
        line(edge-188+dx,0,edge+122+dx,660,color,weight);
    }
  }
  function twinClick(){
    // The duplicate follows the same recorded path five frames later.
    for(const i of [0,1]){
      const u=step(time-i*echoDelay,1.54,2.64);
      if(u<=0||time>3.34)continue;
      const a=fade(u,0,.13)*(1-fade(time,2.79,3.34));
      const x=rider.x+heading*(82+530*(1-u)),y=rider.y-48-125*Math.sin(u*Math.PI)-51*(1-u)-i*13;
      const col=i?'#ff754f':'#79faff';
      c.save();c.globalAlpha=a;
      halo(c,x,y,46,col+'66');
      for(let j=0;j<3;j++){
        line(x+16*heading,y+11+j*4,x+heading*(24+70*(1-u)+j*4),y+9+j*4,col+'aa',1.3);
      }
      if(time<2.78)browserPointer.draw(c,'arrow',x,y,32,.18);
      if(u>=1){
        const w=step(time-i*echoDelay,2.64,3.36);
        const x2=mix(x,127+191*i,ease(w));
        const y2=mix(y,351,ease(w))-Math.sin(w*Math.PI)*133;
        c.beginPath();c.arc(x,y,6+w*76,0,tau);c.lineWidth=3*(1-w)+.2;c.strokeStyle=col;c.stroke();
        dot(x2,y2,7,col);dot(x2,y2,3,'white');
      }
      c.restore();
    }
  }
  function report(){
    const u=fade(time,2.92,3.77)*(1-fade(time,end+.08,end+.41));
    if(!u)return;
    c.save();c.globalAlpha=u;
    const wash=c.createLinearGradient(0,0,766,0);
    wash.addColorStop(0,'#071228f5');wash.addColorStop(.55,'#0c1939de');wash.addColorStop(1,'#0c153200');
    box(0,0,770,660,0,wash);
    c.translate(-24*(1-u),0);
    c.save();c.translate(81,133);c.transform(1,0,-.34,1,0,0);
    for(let i=0;i<3;i++)box(i*9,-10,5,20,0,i===0?'#ffbb00':i===1?'#ffd464':'#ffeea8');
    c.restore();
    label('懂车王   /   试驾完成',119,133,portrait?24:19,'#ffe199','left',650);
    label('多了一次点击',78,209,57,'#fff','left',800);
    label('你只点了一次，系统却收到了两条请求。',81,272,portrait?24:21,'#e9edff','left',450,sans,448);
    const q=fade(time,3.35,4.24);
    c.globalAlpha=u*q;
    const x0=82,y=351;
    line(x0,y,473,y,'#a0bdea63',1);
    for(let i=0;i<2;i++){
      const x=127+191*i,col=i?'#ff9974':'#78f4ff';
      const run=fade(time,3.29+.27*i,3.79+.27*i);
      c.save();c.beginPath();c.rect(x-20,y-40,112*run,86);c.clip();
      c.beginPath();c.moveTo(x-18,y);
      for(const [dx,dy] of [[-10,0],[-6,7],[0,-30],[7,19],[14,-9],[20,5],[25,0],[66,0]])c.lineTo(x+dx,y+dy);
      c.strokeStyle=col;c.lineWidth=2.4;c.stroke();
      dot(x,y-30,4,col);c.restore();
      label(i?'重复请求':'原始请求',x+1,y+45,16,col,'center',600);
    }
    label('+'+record.interval+' ms',222,328,16,'#dde6fa','center',550,mono);
    c.globalAlpha=u*fade(time,3.58,4.02)*(1-fade(time,end-.1,end+.16));
    dot(101,526,22,'#fff');
    if(avatar.naturalWidth)c.drawImage(avatar,79,504,44,44);
    label('正在交给豆姐工作',139,526,portrait?26:21,'#fff','left',600);
    const a=step(time,3.63,end);
    line(82,564,407,564,'#f6fbff3d',3);
    line(82,564,82+325*ease(a),564,'#ffce55',3);
    c.restore();
  }
  function draw(){
    if(time<1.03)finishBlow();
    else {city();driveCar()}
    drawRider();
    if(!actions.coupon){twinClick();report()}
    if(time>=.9){
      const bars=fade(time,.9,1.4);
      const vignette=gradient(c,0,660,[[0,'#000a2066'],[.23,'#020b1900'],[.68,'#020b1900'],[1,'#000412c2']]);
      c.save();c.globalAlpha=bars;
      box(0,0,1280,660,0,vignette);
      box(0,0,1280,18,0,'#071123');box(0,642,1280,18,0,'#071123');
      c.restore();
    }
  }
  // For the last few frames the real workbench is already mounted below the
  // transparent canvas. The two trails meet over its avatar and reveal it.
  function reveal(){
    draw();
    const cx=758,cy=234;
    const opening=fade(time,end+.18,revealEnd);
    for(const [i,ink] of ['#88f3ff','#ffae75'].entries()){
      const t=fade(time,end-.04+i*echoDelay,end+.23+i*echoDelay);
      if(t<=0||t===1)continue;
      const x0=127+191*i,y0=321;
      for(let j=0;j<17;j++){
        const u=clamp(t-j*.014,0,1);
        const x=mix(x0,cx,u),y=mix(y0,cy,u)+(i===1?67:-132)*Math.sin(u*Math.PI);
        dot(x,y,6.2*(1-j/18),ink);
        if(!j)halo(c,x,y,32,ink+'aa');
      }
    }
    if(opening>0){
      const radius=910*opening;
      c.save();
      c.globalCompositeOperation='destination-out';
      dot(cx,cy,radius,'#000');
      c.restore();
      for(const [offset,color] of [[1,'#ffffffdb'],[8,'#7edfff95'],[14,'#ffde86ae']]){
        c.beginPath();c.arc(cx,cy,radius+offset,0,tau);
        c.strokeStyle=color;c.lineWidth=offset===1?3:1.5;c.stroke();
      }
    }
  }
  function tick(){
    if(reduced)return;
    const prev=time;
    time+=1/60;
    updatePose();
    if(cruising)return;
    const crossed=at=>prev<at&&time>=at;
    if(crossed(.29))tone(211,845,.16);
    if(crossed(.54))tone(70,268,.56);
    if(crossed(1.25))tone(126,444,.44);
    if(crossed(land))tone(155,42,.14);
    if(!actions.coupon&&(crossed(2.64)||crossed(2.64+echoDelay))){tone(1100,430,.04);tone(490,230,.061,.014)}
    if(crossed(3.7))tone(620,831,.23);
    if(crossed(3.94))tone(831,1246,.27);
    if(crossed(end+.21))tone(439,879,.22);
  }
  time=reduced?revealEnd:actions.short?3.74:0;
  updatePose(true);
  // The merchant's clip uses the same light, car and parallax as the test drive.
  // A single timecode drives the camera, wheels, distant lights and roof collider.
  let travelOffset=null;
  function seek(seconds,joined=false){
    time=seconds;
    const u=seconds*tau/12;
    width=548;
    carX=joined?clamp(seconds/12*2560-1280,-1000,1000):650-heading*275*Math.cos(u);
    road=507+1.25*Math.sin(u*18);
    const distance=heading*(seconds*711+115*Math.sin(u));
    // Opening the full-width timeline must not jump the skyline.
    if(joined&&travelOffset===null)travelOffset=travel-distance;
    travel=distance+(travelOffset??0);
    return {x:carX-width*.045,y:road-width*carFleet.driveRoof(luxury)};
  }
  function film(){city();c.save();if(wide)c.translate(1280,0);driveCar();c.restore()}
  return {record,layout,tick,draw,film,seek,reveal,preview:demo,coupon:actions.coupon,next:actions.next,
    cruise(){
      cruising=true;time=Math.max(time,end);updatePose();
      ui.hidden=true;
    },
    destroy(){ui.remove()},
    get ready(){return time>=end},
    get finished(){return time>=revealEnd},
    status(){return {time:+time.toFixed(3),preview:demo,paint,car:record.car,delay:record.interval,
      travel,shot:cruising?'cruise':time>=end?'reveal':time>=3.3?'report':time<.39?'impact':time<land?'jump':time<2.64?'drive':'echo',
      x:rider.x,y:rider.y,on:rider.on,carX}}
  };
}
