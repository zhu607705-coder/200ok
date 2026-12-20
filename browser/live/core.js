'use strict';

// Stage 3. The running clock drives attacks and cuts. Hit recovery uses player
// time so the two-second pause still leaves room for multiple sword strikes.
function makeLiveCore(){
  const red='#fe2c55',cyan='#25f4ee',white='#fff',dark='#111421',tau=2*Math.PI;
  const themes=['beat','chat','food'],maxHeat=999999;
  const bases=[
    ['core-track',232,546,816,9],
    ['core-tag-l',290,408,248,35],
    ['core-tag-r',742,344,255,35],
    ['core-like-step',1165,355,102,6],
    ['core-save-step',1165,514,102,9]
  ];
  const heart={x:1216,y:290},pause={x:177,y:590};
  const fanColors=['#6f68f8','#a250df'];
  let initialized=false,done=false,turn=0,t=0,over=0,flash=0;
  let hitLock=0,heartLock=0,heartUsed=false,healthTrail=maxHeat;
  let fans=[],cuts=0,interrupts=0,pauses=0,kills=0,lastDamage=0;
  const sliced=new Set();
  const theme=()=>themes[turn%3];
  const near=(g,o)=>Math.hypot(g.p.x-o.x,g.p.y-30-o.y)<=100;
  const physical=(g,src)=>src==='blade';
  const delay=v=>Math.max(0,v);
  const clock=()=>8*turn+t;
  const smooth=x=>x*x*(3-2*x);
  function core(){
    const lower=smooth(clamp(Math.min(2.5-over,over)/.29,0,1));
    return {x:640+Math.sin(clock()*1.12)*32*(1-lower),
      y:(323+Math.sin(clock()*1.92)*23)*(1-lower)+445*lower};
  }
  function prepare(g){
    if(initialized)return;
    initialized=true;
    Object.assign(g,{drawer:0,next:8,heat:maxHeat,likes:0,heartLit:false,frozen:0,cool:0});
    if(g.theme!==theme())g.switchTo(theme());
  }
  function cut(g){
    turn++;t=0;cuts++;heartUsed=false;g.likes=0;g.heartLit=false;sliced.clear();
    fans=theme()==='food'?[{i:0,x:207,y:472,recoil:0},{i:1,x:1073,y:449,recoil:0}]:[];
    g.switchTo(theme());g.next=8;g.sound(230);
  }
  function damage(g,src){
    const o=core();
    if(done||hitLock>0)return;
    if(!physical(g,src,o)&&src!=='wave'&&src!=='ultimate')return;
    const crit=src==='blade'&&g.strength===1.5;
    const raw=src==='ultimate'?48000:src==='wave'?11000:18500;
    lastDamage=Math.min(g.heat,Math.round(raw*(crit?1.5:1)*(over>0?1.65:1)));
    g.heat-=lastDamage;
    hitLock=.155;flash=.17;
    g.shake=Math.max(g.shake,src==='ultimate'?.2:.055);
    g.fx(o.x+(g.p.x<o.x?-42:42),o.y-4,crit?cyan:white,crit?22:11);
    g.sound(src==='ultimate'?105:crit?770:445);
    if(g.heat>0)return;
    done=true;g.heartLit=false;g.likes=0;g.next=Infinity;
    g.fx(o.x,o.y,red,44);g.fx(o.x,o.y,cyan,44);
    g.shake=.24;g.sound(82);g.win();
  }
  function like(g,src){
    if(done||!g.heartLit||heartLock>0||!physical(g,src,heart))return;
    heartLock=.16;g.likes++;g.fx(heart.x,heart.y,red,8);g.sound(420+g.likes*120);
    if(g.likes<3)return;
    over=2.5;heartUsed=true;g.heartLit=false;interrupts++;
    g.fx(heart.x,heart.y,red,26);g.fx(core().x,core().y,cyan,28);g.shake=.12;
  }
  function freeze(g,src){
    if(done||g.cool>0||g.frozen>0||!physical(g,src,pause))return;
    g.frozen=2;g.cool=15;pauses++;g.sound(325);g.fx(pause.x,pause.y,cyan);
  }
  function strikeFan(g,src,f){
    if(done||!fans.includes(f)||(!physical(g,src,f)&&src!=='wave'&&src!=='ultimate'))return;
    fans=fans.filter(v=>v!==f);kills++;g.cache=Math.min(100,g.cache+16);
    g.fx(f.x,f.y,cyan,20);g.sound(804);
  }

  // One geometry description per attack, used for both drawing and collision.
  function beat(){
    const o=core(),rays=[],spectrum=[];
    for(let k=0;k<2;k++){
      const age=t-(k?4.18:.55);
      if(age<0||age>=3.08)continue;
      const rot=(k?-.21:.21)+(k?-1:1)*Math.max(0,age-.60)*.74;
      if(age<2.78){
        for(let j=0;j<4;j++){
          const angle=rot+j*Math.PI/2,dx=Math.cos(angle),dy=Math.sin(angle);
          const len=Math.min(((dx>0?1152:128)-o.x)/dx,((dy>0?624:116)-o.y)/dy);
          rays.push({x:o.x,y:o.y,dx,dy,len,warning:age<.60,color:j%2?cyan:red});
        }
      }
      const ring=age-1.27;
      if(ring>=-.64&&ring<1.81)for(const side of [-1,1]){
        const x=640+side*(32+Math.max(0,ring)*302);
        if(x>99&&x<1181)spectrum.push({x,side,warning:ring<0});
      }
    }
    return {rays,spectrum};
  }
  function hitBeat(g){
    const {rays,spectrum}=beat(),p=g.p;
    if(p.x<128||p.x>1152||p.y<116)return;
    for(const r of rays){
      if(r.warning)continue;
      // Three points on the actor's vertical capsule avoid hurting a player
      // who is just outside a diagonal beam or standing on a side control.
      const dx=p.x-r.x;
      for(const h of [10,24,38]){
        const dy=p.y-h-r.y,u=dx*r.dx+dy*r.dy;
        if(u>=71&&u<=r.len+6&&Math.abs(dx*r.dy-dy*r.dx)<14){
          g.hit(1,dx<0?-180:180,-225);return;
        }
      }
    }
    for(const s of spectrum){
      if(!s.warning&&Math.abs(p.x-s.x)<40&&p.y>=624-93+Math.abs(p.x-s.x)*1.2){
        g.hit(1,s.side*210,-305);return;
      }
    }
  }
  const shouts=['前方高能','别眨眼！','再来一遍','根本停不下来','快看右边','谁在刷屏？','弹幕护体'];
  const cheers=['666666','来了来了','梦幻联动','这也行？！','极限操作'];
  // 5 spacious lanes (84px apart, 28px tall -> 56px vertical clearance > 38px player height).
  // Every wave guarantees a 2-lane-wide empty safe corridor + safe white stepping comment!
  const chatWaves=[
    {empty:[2,3],safe:[1]},
    {empty:[0,1],safe:[3]},
    {empty:[3,4],safe:[1]},
  ];
  function chat(){
    const out=[];
    for(let n=0;n<3;n++){
      const age=t-.15-2.25*n;
      if(age<0||age>4.25)continue;
      const wave=chatWaves[n];
      for(let i=0;i<5;i++){
        if(wave.empty.includes(i))continue;
        const id='core-msg-'+turn+'-'+n+'-'+i;
        if(sliced.has(id))continue;
        const safe=wave.safe.includes(i);
        const list=safe?cheers:shouts;
        const x=1152-Math.max(0,age-.78)*315;
        const width=148,y=192+i*84;
        if(x+width<=128)continue;
        out.push({id,x,y,width,h:28,safe,warning:age<.78,wave:n,
          text:list[(n*3+i)%list.length]});
      }
    }
    return out;
  }
  function hitChat(g){
    const p=g.p;
    for(const m of chat()){
      if(m.safe||m.warning)continue;
      if(p.x+9>Math.max(m.x,128)&&p.x-9<Math.min(m.x+m.width,1152)&&
        p.y-3>m.y&&p.y-38<m.y+m.h){g.hit(1,-200,-215);return;}
    }
  }
  // Melee slash can also cleave oncoming red bullet-comments!
  function slash(g){
    if(done||theme()!=='chat')return;
    const p=g.p, sx=p.x+p.face*46, sy=p.y-22;
    for(const m of chat()){
      if(m.safe||m.warning||sliced.has(m.id))continue;
      if(sx+54>=m.x&&sx-54<=m.x+m.width&&sy+38>=m.y&&sy-38<=m.y+m.h){
        sliced.add(m.id);
        g.cache=Math.min(100,g.cache+4);
        g.fx(clamp(sx,m.x,m.x+m.width),m.y+m.h/2,red,10);
        g.spawnImpact?.(clamp(sx,m.x,m.x+m.width),m.y+m.h/2,cyan,false);
        g.sound(680);
      }
    }
  }
  function rain(){
    const drops=[];
    for(let n=0;n<3;n++){
      const age=t-(.28+2.45*n);
      if(age<0||age>=2.35)continue;
      const d=Math.max(0,age-.82);
      for(let i=0;i<6;i++){
        const x=190+160*i+[0,74,34][n];
        const y=137+130*d+220*d*d;
        drops.push({x,y,warning:age<.82,splash:y>619,age});
      }
    }
    return drops;
  }
  function hitRain(g){
    const p=g.p;
    for(const v of rain()){
      if(!v.warning&&!v.splash&&Math.abs(p.x-v.x)<19&&p.y>v.y-10&&p.y-38<v.y+10){
        g.hit(1,p.x<v.x?-150:150,-205);return;
      }
    }
  }
  function moveFans(g,dt){
    if(t<.78||over>0)return;
    const p=g.p;
    for(const f of fans){
      const dx=clamp(p.x,169,1111)-f.x,dy=clamp(p.y-30,193,575)-f.y;
      if(f.recoil>0){
        f.recoil=delay(f.recoil-dt);
        f.x=clamp(f.x+f.dir*440*dt*f.recoil,157,1123);
        f.y=clamp(f.y-190*dt*f.recoil,193,575);
        continue;
      }
      const k=Math.min(1,(78+13*f.i)*dt/Math.max(.01,Math.hypot(dx,dy)));
      f.x+=dx*k;f.y+=dy*k;
      if(Math.abs(p.x-f.x)<29&&Math.abs(p.y-29-f.y)<39){
        f.recoil=.83;f.dir=p.x<f.x?1:-1;
        if(f.x<259)f.dir=1;
        if(f.x>1021)f.dir=-1;
        g.hit(1,p.x<f.x?-152:152,-205);
      }
    }
  }
  function build(g){
    prepare(g);
    if(done)return;
    for(const b of bases)g.platform(...b);
    const o=core();
    g.button('core',o.x-68,o.y-68,136,136,damage);
    if(g.cool<=0)g.button('core-pause',150,563,54,54,freeze);
    if(g.heartLit)g.button('core-like',1178,254,76,72,like);
    if(theme()==='chat')for(const m of chat()){
      const left=Math.max(128,m.x),right=Math.min(1152,m.x+m.width);
      if((m.safe||g.frozen>0)&&!m.warning&&right-left>2)
        g.platform(m.id,left,m.y,right-left,m.h);
    }
    if(t>=.78)for(const f of fans){
      g.button('core-fan-'+f.i,f.x-21,f.y-23,42,46,(g,src)=>strikeFan(g,src,f));
    }
  }
  function tick(g,dt){
    prepare(g);
    if(done)return;
    hitLock=delay(hitLock-dt);heartLock=delay(heartLock-dt);flash=delay(flash-dt);
    healthTrail=Math.max(g.heat,healthTrail-115000*dt);
    if(g.frozen>0)return;
    t+=dt;
    over=delay(over-dt);
    if(t>=8-1e-8)cut(g);
    g.next=8-t;
    g.heartLit=!heartUsed&&t>=1.25&&t<5.7;
    if(!g.heartLit&&over===0)g.likes=0;
    if(over>0)return;
    if(theme()==='beat')hitBeat(g);
    else if(theme()==='chat')hitChat(g);
    else {hitRain(g);moveFans(g,dt);}
  }

  function glow(x,y,r,col){
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
    dot(x,y,r,grad);
  }
  function arc(x,y,r,a,sweep,color,w=2){
    c.beginPath();c.arc(x,y,r,a,a+sweep);c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  function blend(x,x2,a,b){
    const grad=c.createLinearGradient(x,0,x2,0);
    grad.addColorStop(0,a);grad.addColorStop(1,b);return grad;
  }
  function panel(g){
    const x=411,y=129,ratio=g.heat/maxHeat;
    box(x,y,458,34,17,'#0d0e1eed','#ffffff38');
    at(x+19,y+17,.85,()=>{
      path('M-4 9C-13 4-5-5-6-8L-3-4Q2-9 0-13Q9-7 7 1L10-2Q11 7 5 9Z',red);
      path('M-1 9Q-5 6 1 0Q1 4 4 4Q6 7 3 9Z','#ffc28f');
    });
    label('直播间热度',x+69,y+18,14,white,'center',600);
    const bx=x+119;
    box(bx,y+13,243,8,4,'#39394a');
    box(bx,y+13,243*healthTrail/maxHeat,8,4,'#ffc2cf');
    box(bx,y+13,243*ratio,8,4,blend(bx,bx+243,red,'#ff8666'));
    if(ratio>0)dot(bx+243*ratio,y+17,4,'#fff5dc');
    const value=String(g.heat).replace(/\B(?=(\d{3})+(?!\d))/g,',');
    label(value,x+442,y+18,15+(flash>0?1.5:0),flash>0?'#ff8f9b':white,'right',700,mono);
  }
  function feet(g){
    const tracks=['','热门现场','无限刷屏'];
    for(let i=0;i<bases.length;i++){
      const [,x,y,w,h]=bases[i];
      if(!i){
        box(x,y+4,w,8,4,'#090a13aa');
        box(x,y,w,h,4,'#e3e7f8');
        box(x,y,w*t/8,h,4,blend(x,x+w,'#fe2c55','#ff769b'));
        dot(x+w*t/8,y+4,7,white);
      }else if(i<3){
        const color=i===1?cyan:'#ff708a';
        box(x,y+3,w,h,10,'#0a0a14ae');
        box(x,y,w,h,10,'#202431','#62677d');
        box(x+4,y,w-8,3,1.5,'#f1f3ff');
        label('#',x+22,y+19,21,color,'center',750);
        label(tracks[i],x+39,y+19,15,white,'left',600);
        for(let j=0;j<16;j++){
          const h=3+11*Math.sin(clock()*4+j*.71)**4;
          box(x+w-85+j*4.4,y+19-h/2,2.2,h,1,color);
        }
      }else{
        box(x,y+3,w,h,4,'#080811aa');
        box(x,y,w,h,4,'#515669','#71778a');
        box(x,y,w,3,2,i===3&&g.heartLit?'#ff657d':'#f0f1fd');
      }
    }
    if(g.heartLit){
      arc(heart.x,heart.y,33+2*Math.sin(t*6),-Math.PI/2,tau*(5.7-t)/4.45,'#ff5471',2);
    }
  }
  function visualBeat(g){
    const {rays,spectrum}=beat();
    c.save();c.lineCap='round';
    for(const r of rays){
      const x=r.x+r.dx*76,y=r.y+r.dy*76,X=r.x+r.dx*r.len,Y=r.y+r.dy*r.len;
      if(g.frozen>0||r.warning||over>0){
        c.setLineDash([11,10]);c.lineDashOffset=-clock()*32;
        line(x,y,X,Y,g.frozen>0?'#9cdef77d':r.color,2.5);
        c.setLineDash([]);
        dot(X,Y,5,r.color);
      }else{
        line(x,y,X,Y,r.color+'30',21);line(x,y,X,Y,r.color+'80',11);
        line(x,y,X,Y,r.color,7);line(x,y,X,Y,white,2.6);
        glow(X,Y,23,r.color+'db');
        for(let i=0;i<3;i++){
          const a=(i/3+clock()*1.8)%1;
          dot(x+(X-x)*a,y+(Y-y)*a,3,white);
        }
      }
    }
    for(const s of spectrum){
      const col=s.side<0?cyan:'#ff3958';
      if(s.warning){
        const x=s.x+s.side*(22+6*Math.sin(t*18));
        for(let i=0;i<3;i++)at(x+i*16*s.side,586,s.side,()=>path('M-7-11L3 0-7 11',null,col,3.5));
        continue;
      }
      glow(s.x,612,78,col+'9c');
      for(let i=-6;i<=6;i++){
        const h=88-10*Math.abs(i)+Math.sin(i*2+t*24)*6;
        const x=s.x+i*5;
        box(x-2,624-h,4,h,2,g.frozen>0?'#96e4ff':col);
        box(x-2,624-h,4,6,2,white);
      }
    }
    c.restore();
  }
  function visualChat(g){
    // Highlight the 2-lane-wide safe corridor during each wave's telegraph so player reads it instantly!
    for(let n=0;n<3;n++){
      const age=t-.15-2.25*n;
      if(age>=0&&age<.78){
        const lanes=chatWaves[n].empty;
        const yTop=192+lanes[0]*84-10, yBot=192+lanes[lanes.length-1]*84+38;
        box(128,yTop,1024,yBot-yTop,0,'#25f4ee12');
        label('◄ 安全通道',1126,(yTop+yBot)/2,13,cyan,'right',700);
      }
    }
    for(const m of chat()){
      const {x,y,width,h,safe}=m;
      if(m.warning){
        const color=safe?white:'#ff3e62';
        box(1142,y,7,h,3,color);
        at(1125+Math.sin(t*13)*4,y+h/2,1,()=>path('M7-7L-2 0 7 7',null,color,2.8));
        continue;
      }
      const frozen=g.frozen>0;
      if(safe||frozen){
        const fg=safe?white:'#bdf6ff';
        box(x,y,width,h,9,'#111427e6',fg,1.5);
        box(x+5,y,width-10,3,1,fg);
        label(m.text,x+width/2,y+h/2+1,16,fg,'center',750);
      }else{
        box(x-2,y-2,width+4,h+4,10,'#fe2c5530');
        box(x,y,width,h,8,'#310d1beb','#ff4364',1.8);
        label(m.text,x+width/2,y+h/2+1,16,'#ff607b','center',800);
        for(let i=0;i<2;i++)line(x+width+4,y+8+i*11,x+width+20-4*i,y+8+i*11,'#fe2c5588',2);
      }
    }
  }
  function visualFood(g){
    for(const {x,y,warning,splash} of rain()){
      if(warning){
        box(x-13,168,26,455,0,'#ff403118');
        c.save();c.setLineDash([6,9]);line(x,176,x,624,'#ff7274c4',1.5);c.restore();
        at(x,177+Math.sin(t*16)*3,1,()=>{
          path('M-12-13H12L0 8Z',red,white,1.3);
          label('!',0,-6,13,white,'center',800,mono);
        });
        continue;
      }
      if(splash){
        const a=clamp((y-619)/153,0,1);
        for(let j=-2;j<=2;j++)dot(x+j*a*18,624-22*Math.sin(a*3.14)*(1-.2*Math.abs(j)),4*(1-a),'#ffa040');
        continue;
      }
      glow(x,y,42,'#ff4010a8');
      at(x,y,1,()=>{
        for(let i=-1;i<=1;i++){
          const dx=7*Math.cos(t*16+i);
          at(i*6,-20,.8,()=>path('M0 0Q'+dx+'-10 0-17T0-35',null,'#fff3de9c',2));
        }
        path('M0-26C-5-14-15-6-14 3A14 14 0 0 0 14 3Q14-4 0-26Z','#ff9114',red,3);
        path('M-7 1Q-10 9-2 11',null,'#fff89b',3);
        dot(4,0,3,'#ffc438');
      });
    }
    for(const f of fans){
      const {x,y,i}=f;
      const a=t<.78?.7+Math.sin(t*24)*.25:1;
      at(x,y,a,()=>{
        if(f.recoil>0)c.rotate(f.dir*f.recoil*.43);
        glow(0,0,48,'#d438cb59');
        path('M-21 19V-3A21 21 0 0 1 21-3V19L10 14 1 21-10 15Z',fanColors[i],'#f1dfff',2);
        box(-15,-12,30,20,8,'#171531');
        for(const s of [-1,1])at(s*7,-2,1,()=>path('M-3-3L3 3M-3 3L3-3',null,'#ff7395',2.5));
        dot(17,13,9,red);path('M17 9V17M13 13H21',null,white,2);
        box(-27,-49,54,20,7,'#10101fdb');
        label('僵尸粉',0,-38,12,white,'center',600);
      });
    }
  }
  function drawNote(g){
    const {x,y}=core(),v=clock();
    const offset=5+Math.sin(v*19)*1.4+(flash>0?6:0);
    const mark='M-5-53H17Q18-26 46-24V-3Q29-4 17-13V18A34 34 0 1 1-14-16V6A13 13 0 1 0-5 18Z';
    at(x,y,1,()=>{
      glow(-26,-7,137,'#18ffef4d');glow(34,12,141,'#ff334c59');
      dot(0,0,78,'#0a0d1af5');
      arc(0,0,76,0,tau,'#45445e',2);
      for(let i=0;i<44;i++){
        const a=i*tau/44,b=over>0?82:83+8*Math.sin(v*6+11*i)**4;
        const dx=Math.cos(a),dy=Math.sin(a);
        line(80*dx,80*dy,dx*b,dy*b,i%2?'#87dfe995':'#fca0c990',2.5);
      }
      for(let i=0;i<2;i++){
        const start=v*(over?4:1.35)+i*Math.PI;
        arc(0,0,76,start,2.18,i?red:cyan,3);
        arc(0,0,76,start+2.3,.28,i?red:cyan,3);
      }
      c.save();
      const impact=clamp(flash/.17,0,1);
      c.rotate(-impact*.18);c.scale(1+.18*impact,1-.2*impact);
      at(-offset,-3,1,()=>path(mark,cyan));
      at(offset,4,1,()=>path(mark,red));
      path(mark,flash>0?'#fff2a7':white);c.restore();
      for(let i=0;i<6;i++){
        const phase=Math.floor(v*13)+i*3;
        const yy=Math.sin(phase*43)*59;
        box((i%2?-1:1)*(31+31*Math.sin(phase*9)**2),yy,9+12*Math.sin(phase)**2,1.7,0,i%2?cyan:red);
      }
      if(flash>0)arc(0,0,77+(.17-flash)*122,0,tau,'#ffffffab',2);
      if(over>0){
        dot(0,0,69,'#0b1024d4');
        arc(0,-14,22,v*7,tau,'#80889a6e',5);
        arc(0,-14,22,v*7,4.5,white,5);
        label('正在缓冲 99%…',0,27,15,white,'center',600);
      }
    });
  }
  function gesture(){
    if(t<7.22)return;
    const p=(t-7.22)/.78,u=smooth(p);
    at(988,451-u*228,1,()=>{
      c.globalAlpha*=Math.sin(Math.PI*p)*.91;
      c.lineJoin=c.lineCap='round';
      for(let i=0;i<2;i++)at(0,-78-i*19,1,()=>path('M-22 13L0-6 22 13',null,cyan,6));
      const hand='M-10-2V-46a10 10 0 0 1 20 0v29a10 10 0 0 1 19 4v5a10 10 0 0 1 19 5v5a9 9 0 0 1 18 0v30q0 17-12 30l-3 11H2L0 64q-12-6-19-21L-36 16q-5-11 7-14 8-2 19 15Z';
      at(5,2,1,()=>path(hand,red));
      at(-4,-2,1,()=>path(hand,cyan));
      path(hand,white,dark,3);
      path('M10-18V2M29-10V5M48-2V9',null,dark,3);
    });
  }
  function draw(g){
    if(done)return;
    c.save();c.lineJoin=c.lineCap='round';
    feet(g);
    c.save();c.beginPath();c.rect(128,116,1024,508);c.clip();
    drawNote(g);
    c.save();
    if(over>0)c.globalAlpha*=.28+.62*clamp(1-over/.48,0,1);
    if(theme()==='beat')visualBeat(g);
    else if(theme()==='chat')visualChat(g);
    else visualFood(g);
    c.restore();
    gesture();panel(g);
    c.restore();
    c.restore();
  }
  function status(g){
    return {core:core(),theme:theme(),elapsed:t,cuts,heat:g.heat,lastDamage,
      heartLit:g.heartLit,likes:g.likes,overload:over,interrupts,pauses,cool:g.cool,frozen:g.frozen,
      fans:fans.map(v=>({...v})),kills,done,platforms:bases.map(([id,x,y,w])=>({id,x,y,w})),
      beat:theme()==='beat'?beat():null,chat:theme()==='chat'?chat():[],rain:theme()==='food'?rain():[]};
  }
  return {build,tick,draw,status,slash};
}
