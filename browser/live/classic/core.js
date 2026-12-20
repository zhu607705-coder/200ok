'use strict';

// Stage 3. The running clock drives attacks and cuts. Hit recovery uses player
// time so the two-second pause still leaves room for multiple sword strikes.
function makeClassicCore(){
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
  let hitLock=0,heartLock=0,heartUsed=false;
  let fans=[],cuts=0,interrupts=0,pauses=0,kills=0,lastDamage=0;
  // The vinyl, comments and gift flight paths share the pausable live clock.
  let personal=null, cue=-1;
  const theme=()=>themes[turn%3];
  const near=(g,o)=>Math.hypot(g.p.x-o.x,g.p.y-30-o.y)<=100;
  const physical=(g,src,o)=>src==='blade'||(src==='click'&&near(g,o));
  const delay=v=>Math.max(0,v);
  const clock=()=>8*turn+t;
  const smooth=x=>x*x*(3-2*x);
  function core(){
    const lower=smooth(clamp(Math.min(2.5-over,over)/.29,0,1));
    return {x:640+Math.sin(clock()*1.12)*32*(1-lower),
      y:(323+Math.sin(clock()*1.92)*23)*(1-lower)+445*lower};
  }
  function ledges(){
    return bases.map(([id,x,y,w,h],i)=>{
      if(i===1)x+=Math.sin(clock()*.83)*56;
      if(i===2)x-=Math.sin(clock()*.65)*44;
      return [id,x,y,w,h];
    });
  }
  function prepare(g){
    if(initialized)return;
    g.giftCast=null;
    initialized=true;
    Object.assign(g,{drawer:0,next:8,heat:maxHeat,likes:0,heartLit:false,frozen:0,cool:0});
    if(g.theme!==theme())g.switchTo(theme());
  }
  function cut(g){
    turn++;t=0;cuts++;heartUsed=false;g.likes=0;g.heartLit=false;
    fans=theme()==='food'?[{i:0,x:207,y:472,recoil:0},{i:1,x:1073,y:449,recoil:0}]:[];
    cue=-1;g.giftCast=null;g.switchTo(theme());g.next=8;g.sound(230);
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
      for(const h of [13,30,47]){
        const dy=p.y-h-r.y,u=dx*r.dx+dy*r.dy;
        if(u>=71&&u<=r.len+6&&Math.abs(dx*r.dy-dy*r.dx)<15){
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
  function chat(){
    const out=[];
    for(let n=0;n<3;n++){
      const age=t-.12-2.12*n;
      if(age<0||age>3.62)continue;
      const gap=[4,2,5][n];
      for(let i=0;i<7;i++){
        if(i===gap)continue;
        const safe=i===[2,4,1][n]||i===[5,0,3][n];
        const list=safe?cheers:shouts;
        const x=1152-Math.max(0,age-.60)*399;
        const width=156,y=169+i*66;
        if(x+width<=128)continue;
        out.push({id:'core-msg-'+turn+'-'+n+'-'+i,x,y,width,safe,warning:age<.60,
          text:list[(n*3+i)%list.length]});
      }
    }
    return out;
  }
  function hitChat(g){
    const p=g.p;
    for(const m of chat()){
      if(m.safe||m.warning)continue;
      if(p.x+10>Math.max(m.x,128)&&p.x-10<Math.min(m.x+m.width,1152)&&
        p.y-4>m.y&&p.y-55<m.y+32){g.hit(1,-222,-235);return;}
    }
  }
  // Each viewer combo telegraphs its path before any part can deal damage.
  // The slow cross-traffic forces a change of height. The fan opens as it falls.
  const combos=[
    {start:0,kind:'lane',gift:4,y:511,count:3,sender:1},
    {start:.16,kind:'fan',gift:2,count:7,sender:3},
    {start:1.45,kind:'lane',gift:3,y:319,count:3,sender:5},
    {start:3.72,kind:'fan',gift:0,count:7,sender:2},
    {start:4.5,kind:'rocket',gift:5,count:2,sender:4},
    {start:5.55,kind:'rocket',gift:6,count:1,sender:6},
    {start:6.3,kind:'lane',gift:7,y:591,count:1,sender:0}
  ];
  function cast(g,i){
    if(done||g.frozen||over>0||personal&&clock()-personal.start<5.65)return false;
    personal={gift:i,start:clock(),y:clamp(g.p.y-29,170,590),count:1,kind:i===5||i===6?'rocket':'lane'};
    return true;
  }
  function gifts(){
    const shots=[];
    function emit(group,id,age){
      if(age<0)return;
      const {kind,gift,count}=group;
      for(let i=0;i<count;i++){
        let ax,ay,bx,by,duration;
        const delay=kind==='lane'?i*.45:0;
        const local=age-delay;
        if(local<0)continue;
        if(kind==='fan'){
          const mirror=gift===0?-1:1;
          ax=640-mirror*82+(i-3)*22;ay=143;
          bx=640+(i-3)*145+mirror*48;by=648;duration=2.63+.065*(i-3)**2;
        }else if(kind==='rocket'){
          ax=bx=gift===6?648:352+i*580;
          ay=617;by=89;duration=gift===6?1.24:1.65;
        }else{
          ax=gift===3||gift===7?147:1133;bx=1280-ax;
          ay=by=group.y;duration=gift===7?1.02:gift===4&&id!=='mine'?5.95:4.88;
        }
        const warning=local<.72,u=Math.max(0,(local-.72)/duration);
        if(u>=1)continue;
        const x=ax+(bx-ax)*u,y=ay+(by-ay)*u;
        const r=gift===6?34:gift===7?28:19;
        shots.push({id:'gift-'+id+'-'+i,gift,kind,x,y,r,warning,bx,by,angle:Math.atan2(by-ay,bx-ax)});
      }
    }
    if(theme()==='food')combos.forEach((group,j)=>emit(group,j,t-group.start));
    if(personal)emit(personal,'mine',clock()-personal.start);
    return shots;
  }
  function hitGifts(g){
    const p=g.p;
    const index=theme()==='food'?combos.findLastIndex(group=>t>=group.start):-1;
    if(index>=0&&index!==cue){
      cue=index;
      const group=combos[index];
      g.giftCast={...group,name:liveGifts[group.gift].join(' ')};
      g.sound(group.kind==='rocket'?265:580);
    }
    for(const v of gifts()){
      if(v.warning||p.x<128||p.x>1152||p.y<116)continue;
      const dy=clamp(v.y,p.y-46,p.y-10)-v.y;
      if(Math.hypot(p.x-v.x,dy)<v.r+7){
        g.hit(1,p.x<v.x?-155:155,-215);
        return;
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
    for(const b of ledges())g.platform(...b);
    if(g.frozen>0)for(const v of gifts()){
      if(v.warning||v.y-v.r<116)continue;
      const l=Math.max(128,v.x-v.r),r=Math.min(1152,v.x+v.r);
      if(r>l)g.platform(v.id,l,v.y-v.r,r-l,6,{pogo:true});
    }
    const o=core();
    g.button('core',o.x-68,o.y-68,136,136,damage);
    if(g.cool<=0)g.button('core-pause',150,563,54,54,freeze);
    if(g.heartLit)g.button('core-like',1178,254,76,72,like);
    if(theme()==='chat')for(const m of chat()){
      const left=Math.max(128,m.x),right=Math.min(1152,m.x+m.width);
      if((m.safe||g.frozen>0)&&!m.warning&&right-left>2)
        g.platform(m.id,left,m.y,right-left,32,{pogo:true});
    }
    if(t>=.78)for(const f of fans){
      g.button('core-fan-'+f.i,f.x-21,f.y-23,42,46,(g,src)=>strikeFan(g,src,f));
    }
  }
  function tick(g,dt){
    prepare(g);
    if(done)return;
    hitLock=delay(hitLock-dt);heartLock=delay(heartLock-dt);flash=delay(flash-dt);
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
    else moveFans(g,dt);
    hitGifts(g);
  }

  function glow(x,y,r,col){
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
    dot(x,y,r,grad);
  }
  function arc(x,y,r,a,sweep,color,w=2){
    c.beginPath();c.arc(x,y,r,a,a+sweep);c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  // The clickable bounds stay on the player's real track and topic links.
  function feet(g){
    const platforms=ledges();
    const [,x,y,w]=platforms[0];
    const u=clamp(t/8,0,1);
    box(x,y,w,5,2.5,'#ffffff5c');
    box(x,y,w*u,5,2.5,red);
    dot(x+u*w,y+2.5,5.5,white);
    for(const [i,text] of ['一起听歌','地球慢直播'].entries()){
      const [,left,top,width,height]=platforms[i+1];
      box(left,top,width,height,height/2,'#0c101acc','#ffffff38',1);
      line(left+15,top,left+width-15,top,'#ffffffa1',1.6);
      label('# '+text,left+16,top+height/2+1,17,white,'left',550);
      for(let j=0;j<5;j++){
        const h=4+13*Math.sin(clock()*4+j)**4;
        box(left+width-43+j*5,top+(height-h)/2,2.8,h,1,'#f7f8ff');
      }
    }
    for(const [,bx,by,bw] of bases.slice(3))line(bx+10,by,bx+bw-10,by,'#ffffff90',2);
    if(g.heartLit)arc(heart.x,heart.y,30,-Math.PI/2,tau*(5.7-t)/4.45,'#ff5471',2);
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
    for(const m of chat()){
      const {x,y,width,safe}=m;
      if(m.warning){
        const color=safe?white:'#ff3e62';
        box(1142,y,7,32,3,color);
        at(1125+Math.sin(t*13)*4,y+16,1,()=>path('M7-8L-2 0 7 8',null,color,3));
        continue;
      }
      const frozen=g.frozen>0;
      if(safe||frozen){
        const fg=safe?white:'#bdf6ff';
        box(x,y,width,32,16,'#10111ab5');
        box(x+5,y,width-10,3,1,fg);
        label(m.text,x+width/2,y+17,18,fg,'center',550);
      }else{

        box(x,y,width,32,16,'#390b19cc','#ff4364',1.4);
        label(m.text,x+width/2,y+17,18,'#ff8297','center',650);
        for(let i=0;i<3;i++)line(x+width+4,y+7+i*9,x+width+25-5*i,y+7+i*9,'#fe2c5599',2.5);
      }
    }
  }
  function drawGifts(g){
    for(const v of gifts()){
      const {x,y,r,angle,gift,warning,bx,by}=v;
      const color=g.frozen>0?'#8ceaff':'#ff526d';
      c.save();
      if(warning){
        c.setLineDash([5,10]);
        line(x,y,bx,by,color+'99',1.6);
        c.setLineDash([]);
        c.translate(x,y);c.rotate(angle);
        path('M-8 -7L3 0 -8 7',null,color,3);
      }else{
        c.translate(x,y);c.rotate(angle);
        for(let j=-1;j<=1;j++)line(-r,j*7,-r-(v.kind==='rocket'?68:28)+Math.abs(j)*12,j*7,color+'96',3);
        c.rotate(-angle);
        dot(0,0,r,'#151828e0');
        arc(0,0,r,0,tau,color,2);
        if(g.frozen>0)line(-r,-r,r,-r,'#bbfaff',4);
        if(v.kind==='rocket')c.rotate(-Math.PI/4);
        label(liveGifts[gift][1],0,2,r*1.38,white,'center',500);
      }
      c.restore();
    }
  }
  function visualFood(g){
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
  // A spinning record is the target. Its edge is the original damage radius.
  function drawNote(g){
    const {x,y}=core(),v=clock();
    at(x,y,1,()=>{
      const intensity=flash/.17;
      if(flash>0)glow(0,0,106,'#ff315968');
      dot(0,0,68,'#090b12ed');
      for(let i=0;i<6;i++)arc(0,0,42+4*i,0,tau,'#ffffff1c',1);
      for(const a of [v*.62,v*.62+Math.PI]){
        for(let j=0;j<6;j++)arc(0,0,42+j*4,a,.47,'#ffffff55',2);
      }
      arc(0,0,67,0,tau,'#ffffff75',1.4);
      arc(0,0,67,-Math.PI/2,tau*g.heat/maxHeat,red,3);
      dot(0,0,36,'#202537');
      const mark='M-5-53H17Q18-26 46-24V-3Q29-4 17-13V18A34 34 0 1 1-14-16V6A13 13 0 1 0-5 18Z';
      at(0,0,.43+.04*intensity,()=>{
        at(-4,-3,1,()=>path(mark,cyan));at(4,3,1,()=>path(mark,red));path(mark,white)
      });
      if(flash>0)arc(0,0,68+(.17-flash)*115,0,tau,'#ffffffab',2);
      if(over>0){
        dot(0,0,64,'#0b1024f7');
        arc(0,-13,18,0,tau,'#ffffff40',4);
        arc(0,-13,18,v*7,4.5,white,4);
        label('缓冲中 99%',0,23,15,white,'center',550);
      }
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
    drawGifts(g);
    c.restore();

    c.restore();
    c.restore();
  }
  function status(g){
    return {core:core(),theme:theme(),elapsed:t,cuts,heat:g.heat,lastDamage,
      heartLit:g.heartLit,likes:g.likes,overload:over,interrupts,pauses,cool:g.cool,frozen:g.frozen,
      fans:fans.map(v=>({...v})),kills,done,platforms:ledges().map(([id,x,y,w])=>({id,x,y,w})),
      beat:theme()==='beat'?beat():null,chat:theme()==='chat'?chat():[],gifts:gifts()};
  }
  return {build,tick,draw,status,cast};
}
