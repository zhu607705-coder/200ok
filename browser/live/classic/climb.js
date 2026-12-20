'use strict';

// The three manual clips occupy the same world space. Only their platforms
// change. The drawer then scales the video-space x coordinates around x=128.
function makeClassicClimb(){
  const pink='#fe2c55', cyan='#25f4ee', blue='#438afd', amber='#ffcf54', mint='#53f49e', white='#fff';
  const themes=['food','beat','chat'];
  const rails=[['up',152],['down',204],['like',290],['comment',382],['star',476],['share',555]];
  const gap=3.5, wallX=720, pickupRadius=62;
  let patrolHP=2,drop=null,stun=0,melt=0,sparkle=0,saved=0,armed=false,crossed=false;
  let hintUntil=0,pogos=0,previousPogo=0,lastPogoAt=-1,lastTheme='',done=false,atIce=false;
  const consumed=new Set();
  const dec=(n,dt)=>Math.max(0,n-dt);
  const dist=(g,x,y)=>Math.hypot(g.p.x-x,g.p.y-29-y);
  const close=(g,s,x,y)=>s==='blade'||s==='click'&&dist(g,x,y)<=100;
  const fit=g=>1-.28*g.drawer;
  const mapX=(g,x)=>128+(x-128)*fit(g)/.72;
  const laserX=g=>mapX(g,wallX);
  const patrolX=g=>570+92*Math.sin(g.video*1.26);
  function tip(g,s){
    if(g.time>=hintUntil){g.tip(s);hintUntil=g.time+.85;}
  }
  function feedback(g,s,x,y,color,freq) {
    g.fx(x,y,color,18);g.sound(freq);g.tip(s);hintUntil=g.time+.7;
  }
  function switchManual(g,n){
    if(g.phase!=='manual'||done)return;
    const i=themes.indexOf(g.theme),dest=themes[(i+n+3)%3];
    const seated=g.theme==='chat'&&g.p.on==='speaker'&&g.p.x>=862&&g.p.x<=1092&&Math.abs(g.p.y-246)<5;
    g.switchTo(dest);
    consumed.clear();lastTheme=dest;
    if(dest!=='food'||g.key)return;
    if(!seated){
      if(g.spark)tip(g,'在跑酷音响上切回厨房');
      return;
    }
    if(!g.spark){tip(g,'冰锁需要电音现场的火花');return;}
    g.key=true;g.spark=false;melt=.9;
    feedback(g,'冰层融化了 · 评论密钥',975,207,cyan,972);
    g.fx(962,214,amber,21);
  }
  function fightPatrol(g,source){
    if(stun>0||!patrolHP||g.theme!=='beat'||g.phase!=='manual')return;
    if(!close(g,source,patrolX(g),458)&&source!=='wave'&&source!=='ultimate')return;
    const x=patrolX(g);
    patrolHP=Math.max(0,patrolHP-(source==='ultimate'?2:1));
    stun=.17;g.shake=.08;g.fx(x,454,pink,10);g.sound(patrolHP?247:557);
    if(!patrolHP){
      drop={x,y:456};g.fx(x,455,amber,20);
    }
  }
  function openComments(g,s){
    if(g.phase!=='manual')return;
    if(!g.key){tip(g,'评论已锁定 · 缺少密钥');return;}
    if(!close(g,s,1216,382)){tip(g,'靠近评论图标再挥刀');return;}
    g.phase='climb';g.next=gap;g.heartLit=false;g.drawer=0;
    g.switchTo('beat');consumed.clear();lastTheme='beat';armed=false;
    previousPogo=g.pogos||0;
    feedback(g,'评论已解锁 · 自动连播',1216,382,blue,700);
  }
  function pause(g,s){
    if(g.phase!=='climb'||g.cool>0||g.frozen>0||done)return;
    if(!close(g,s,177,590)){tip(g,'靠近暂停键再挥刀');return;}
    g.frozen=4;g.cool=5;armed=true;crossed=false;
    feedback(g,'定格 4 秒',177,590,cyan,608);
  }
  function lock(g,s){
    if(done||g.phase!=='climb'||!close(g,s,800,211))return;
    if(g.frozen<=0){tip(g,'推流锁与激光同步');return;}
    if(g.p.x<=laserX(g)){tip(g,'穿过激光墙');return;}
    done=true;g.fx(800,211,amber,34);g.sound(1010);g.boss();
  }
  function reward(g,s){
    if(g.combo||!close(g,s,560,171))return;
    if(pogos<2){tip(g,'连续下劈白字或红心 · '+pogos+' / 2');return;}
    g.combo=true;feedback(g,'插件已激活 · 点赞连击',560,171,mint,920);
  }
  // Coords of automatic platforms are expressed at the drawer's final width.
  // Both colors share a wide neutral save point and the landing under the lock.
  function platforms(g,put){
    if(g.phase==='manual'){
      if(g.theme==='food'){
        put('food-low',235,507,173,'food');
        put('food-mid',514,399,183,'food');
        put('ice',872,246,210,'ice');
      }
      if(g.theme==='beat'){
        put('beat-low',186,513,122,'beat');
        put('patrol-deck',380,486,380,'beat');
        put('beat-mid',823,369,164,'beat');
      }
      if(g.theme==='chat'){
        put('chat-low',380,486,220,'plain');
        put('chat-mid',622,370,192,'plain');
        put('speaker',872,246,210,'speaker');
      }
      return;
    }
    const add=(id,x,y,w,kind)=>put(id,mapX(g,x),y,w*fit(g)/.72,kind);
    add('left-red',205,538,145,'beat');
    add('left-blue',254,427,124,'food');
    add('checkpoint',402,470,172,'save');
    add('right-red',596,384,108,'beat');
    add('right-blue',577,547,121,'food');
    add('high-blue',350,257,114,'food');
    add('high-red',246,305,100,'beat');
    add('exit',738,248,120,'exit');
    if(!g.combo)add('heart',524,216,72,'heart');
  }
  // The three looping white comments never leave their respective lanes.
  // Freezing at any phase leaves a traversable staircase to the exit.
  function comments(g,put){
    if(g.theme!=='chat'&&g.phase!=='climb')return;
    const t=g.video;
    if(g.phase==='manual'){
      for(let i=0;i<4;i++){
        const x=1152-(t*(119+i*19)+i*224+164)%1224;
        put('stream-'+i,x,[518,404,336,267][i],132,['666 这都行？','前方高能','好丝滑！','再来一次'][i],false);
      }
    }else{
      [[295,505,138,'666 走起！'],[465,385,150,'全场定住'],[647,270,124,'起飞啦！']].forEach(([x,y,w,txt],j)=>{
        const u=x+Math.sin(t*2*Math.PI/gap+j*2.13)*[35,34,22][j];
        put('float-'+j,mapX(g,u-w/2),y,w*fit(g)/.72,txt,false);
      });
    }
    const w=98,edge=128+1024*fit(g);
    const count=g.phase==='manual'?3:2;
    for(let j=0;j<count;j++){
      const x=edge-(t*(205+j*33)+j*334+27)%(edge-128+w+83);
      put('bad-'+j,x,(g.phase==='manual'?[303,445,166]:[324,417])[j],w,['别想跑','刷屏警告','重来！'][j],true);
    }
  }
  function drops(g,put){
    if(g.theme!=='food')return;
    const t=g.video, width=1024*fit(g), interval=g.phase==='climb'?.46:.85;
    const k=Math.floor(t/interval);
    for(let i=Math.max(0,k-5);i<=k;i++){
      const span=Math.min(width-119,g.phase==='manual'?653:514);
      const age=t-i*interval, x=182+((i*379+123)%span);
      const y=(x<390||Math.abs(x-560)<72?213:150)+Math.max(0,age-.47)**2*226;
      if(!consumed.has(i)&&y<618)put(i,x,y,age,i%6===3);
    }
  }
  function lasers(g,put){
    if(g.theme!=='beat')return;
    const t=g.video-.35;
    if(t<0)return;
    const k=Math.floor(t/1.48),age=t-k*1.48;
    if(age>.82)return;
    const edge=128+1024*fit(g);
    const y0=[358,508,272,531][k%4],y1=[358,265,422,531][k%4];
    put(146,y0,edge-14,y1,age);
  }
  function build(g){
    if(done)return;
    for(const [name,y] of rails)g.platform('rail-'+name,1174,y+34,84,5);
    platforms(g,(id,x,y,w,k)=>{
      if(k==='food'||k==='beat'){if(g.theme!==k)return;}
      g.platform(id,x,y,w,k==='heart'?14:8,{pogo:k==='heart'});
    });
    comments(g,(id,x,y,w,txt,bad)=>{
      const l=Math.max(128,x),r=Math.min(128+1024*fit(g),x+w);
      if(r-l>10&&(!bad||g.frozen>0))g.platform(id,l,y,r-l,14,{pogo:true});
    });
    drops(g,(i,x,y,a,green)=>{
      if(a<.47)return;
      if(green)g.button('drink-'+i,x-17,y-22,34,48,(world,s)=>{
        if(consumed.has(i)||world.theme!=='food')return;
        if(!close(world,s,x,y)&&s!=='wave'&&s!=='ultimate')return;
        consumed.add(i);world.cache=Math.min(100,world.cache+18);
        feedback(world,'缓存 +18',x,y,mint,845);
      });
      if(g.frozen>0)g.platform('cold-'+i,x-17,y-12,34,10,{pogo:true});
    });
    if(g.phase==='manual'){
      for(const [id,y,n] of [['prev',152,-1],['next',204,1]]){
        g.button(id,1184,y-22,64,44,(world,s)=>{
          if(s==='click'||s==='blade')switchManual(world,n);
        });
      }
      g.button('comments',1178,347,76,70,openComments);
      if(g.theme==='beat'&&patrolHP)g.button('patrol',patrolX(g)-27,430,54,56,fightPatrol);
      if(g.theme==='chat')g.button('return-food',997,188,96,50,(world,s)=>{
        if(!close(world,s,1045,215))return;
        if(world.p.on!=='speaker'){tip(world,'站稳音响再切片');return;}
        switchManual(world,1);
      });
    }else{
      if(g.drawer>.25)for(let i=0;i<3;i++){
        const x=890+287*(1-g.drawer),w=Math.min(226,1152-x);
        if(w>10)g.platform('review-'+i,x,470-i*110,w,9);
      }
      if(armed&&g.frozen<=0)g.platform('gate',laserX(g)-5,116,10,508,{wall:true});
      g.button('pause',144,559,66,62,pause);
      g.button('lock',767,174,66,70,lock);
      if(!g.combo)g.button('bonus',521,143,78,69,reward);
    }
  }
  function tick(g,dt){
    if(done)return;
    const moving=g.frozen<=0;
    if(lastTheme!==g.theme){lastTheme=g.theme;consumed.clear();}
    melt=dec(melt,dt);sparkle=dec(sparkle,dt);saved=dec(saved,dt);stun=dec(stun,dt);
    if(g.phase==='manual'){
      g.next=Infinity;
      const touchingIce=g.theme==='food'&&!g.key&&g.p.on==='ice';
      if(touchingIce&&!atIce)tip(g,g.spark?'在跑酷音响上切回厨房':'冰锁需要电音现场的火花');
      atIce=touchingIce;
      if(g.theme==='beat'){
        const x=patrolX(g);
        if(patrolHP&&!stun&&Math.abs(g.p.x-x)<31&&Math.abs(g.p.y-484)<42)g.hit(1,Math.sign(g.p.x-x||1)*165,-225);
        if(drop&&dist(g,drop.x,drop.y)<pickupRadius){
          g.spark=true;sparkle=1;feedback(g,'热门火花 · 已拾取',drop.x,drop.y,amber,776);drop=null;
        }
      }
    }else{
      g.drawer=Math.min(1,g.drawer+dt*2.35);
      if(g.p.on==='checkpoint'&&!g.checkpoint){
        g.checkpoint=true;saved=1;
        feedback(g,'已收藏 · 进度已保存',mapX(g,488),438,amber,825);
      }
      if(g.p.x<laserX(g)-23)armed=true;
      if(!moving&&g.p.x>laserX(g)+7)crossed=true;
      if(moving&&armed){
        const gate=laserX(g);
        if(crossed||g.p.x>=gate-19){
          if(g.p.x>gate-20)g.p.x=gate-20;
          if(g.p.vx>0)g.p.vx=0;
          g.hit(1,-228,-185);crossed=false;
        }
      }
      if(g.p.on==='floor')pogos=0;
      if(g.pogos!==undefined&&g.pogos>previousPogo){
        pogos=Math.min(2,pogos+g.pogos-previousPogo);
        previousPogo=g.pogos;lastPogoAt=g.time;
      }
      if(moving){
        g.next=Math.max(0,gap-g.video);
        if(g.next<=.0001){
          g.switchTo(g.theme==='beat'?'food':'beat');
          g.next=gap;consumed.clear();lastTheme=g.theme;
        }
      }
    }
    comments(g,(id,x,y,w,txt,bad)=>{
      if(g.p.x<128||g.p.x>128+1024*fit(g)||Math.abs(g.p.x-x-w*.5)>w*.5+9)return;
      if(bad&&moving){
        if(Math.abs(g.p.y-39-y)<32)g.hit(1,-190,-180);
      }else if(g.phase==='climb'&&g.pogos===undefined&&g.p.dive&&g.p.y<=y+4&&g.p.y+g.p.vy*dt>=y-1&&g.time-lastPogoAt>.17){
        pogos=Math.min(2,pogos+1);lastPogoAt=g.time;
      }
    });
    if(!moving)return;
    drops(g,(i,x,y,a,green)=>{
      if(!green&&a>.47&&Math.abs(g.p.x-x)<21&&Math.abs(g.p.y-y-30)<36){
        g.hit(1,g.p.x<x?-126:126,-193);consumed.add(i);g.fx(x,y,pink,9);
      }
    });
    lasers(g,(x,y,r,z,age)=>{
      if(age<.6||g.p.x<x||g.p.x>r)return;
      const yy=y+(z-y)*(g.p.x-x)/(r-x);
      if(Math.abs(g.p.y-yy-29)<32)g.hit(1,156,-260);
    });
  }

  // Renderers use the same lane iterators as collision detection. The only
  // time parameter for attacks is video time, including their warning cues.
  const heartShape='M0 13C-5 8-16 2-16-6C-16-15-5-17 0-10C5-17 16-15 16-6C16 2 5 8 0 13Z';
  const starShape='M0-17L5-6L17-5L8 4L11 16L0 10L-11 16L-8 4L-17-5L-5-6Z';
  function linear(x,y,X,Y,...colors){
    const gr=c.createLinearGradient(x,y,X,Y);
    colors.forEach((color,i)=>gr.addColorStop(i/(colors.length-1),color));
    return gr;
  }
  function bloom(x,y,r,color,opacity=.45){
    c.save();c.globalAlpha*=opacity;
    const fill=c.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,color);fill.addColorStop(1,color+'00');
    dot(x,y,r,fill);c.restore();
  }
  function ring(x,y,r,color,w=1){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function plaque(text,x,y,color,w){
    box(x-w/2,y-11,w,22,6,'#10131eef',color+'92');
    label(text,x,y+1,12,color,'center',600);
  }
  function fire(x,y,s,t) {
    at(x,y,s,()=>{
      bloom(0,0,36,'#ff9730',.84);
      c.scale(1,1+.07*Math.sin(t*11));
      path('M-6 14Q-20 7-11-9L-7-4Q-4-14-8-22Q4-17 5-5L10-12Q21 6 7 14Q0 17-6 14Z',
        linear(0,-21,0,16,'#fff79b','#ff7d27','#ff2e41'),'#ffe496',1.3);
      path('M-4 11Q-10 6-1-6L2 2L5-1Q11 8 4 12Q0 15-4 11Z','#fff499');
      for(let i=0;i<3;i++){
        const u=(i*.35+t*1.17)%1;
        dot(11*Math.sin(5*i+u*3),-18-u*20,1.9*(1-u),amber);
      }
    });
  }
  function key(x,y,s,t) {
    bloom(x,y,s*43,amber,.68+.14*Math.sin(t*4));
    at(x,y,s,()=>{
      c.rotate(-.61);
      line(-2,1,18,1,'#9a681e',8);line(-2,0,19,0,amber,6);
      line(16,0,16,9,amber,5);line(8,0,8,7,amber,4);line(-1,-2,19,-2,'#fff688',1.5);
      dot(-11,1,13,'#9a681e');dot(-11,0,12,amber);ring(-11,0,10,'#fffca4',1.5);
      dot(-11,0,5,'#593c27');
    });
  }
  function platform(g,x,y,w,kind){
    if(kind==='heart'){
      at(x+w/2,y+11,1,()=>{
        bloom(0,0,40,pink);
        path(heartShape,pink,white,1.4);
        path('M-11-5Q-10-10-6-9',null,white,2);
      });
      return;
    }
    const colored=kind==='beat'||kind==='food';
    const color=kind==='beat'?pink:kind==='food'||kind==='ice'?cyan:kind==='save'?amber:
      kind==='exit'?blue:kind==='speaker'?'#b89aff':'#dcd9ff';
    // A visible topic is always solid. Inactive clips leave no phantom ledges.
    if(colored&&g.theme!==kind)return;
    if(colored||kind==='plain'){
      const tag=kind==='food'?(y>480?'深夜食堂':'热油拌面'):kind==='beat'?(w>200?'电音现场':'跟拍'):'街头现场';
      box(x,y,w,28,14,'#10111bcc','#ffffff50',1);
      line(x+11,y,x+w-11,y,'#ffffffcf',1.8);
      label('# '+tag,x+w/2,y+15,15,white,'center',550);
      return;
    }
    box(x,y,w,6,3,color);
    line(x+5,y+1,x+w-5,y+1,'#ffffffb8',1.35);
    if(kind==='speaker'){
      box(x+8,y+12,w-16,72,6,'#110e23','#857597',1.5);
      for(let i=0;i<3;i++){
        const cx=x+43+i*62;
        box(cx-29,y+16,58,63,4,'#23213d','#423c5d');
        dot(cx,y+48,25,'#0a0a17');
        ring(cx,y+48,23,'#9f8bfb',1.6);ring(cx,y+48,18,'#4f4278',4);
        dot(cx,y+48,10+2*Math.sin(g.video*12),linear(cx,y+39,cx,y+59,'#71699a','#191928'));
      }
    }
  }
  function manualProps(g){
    const t=g.video;
    if(g.theme==='food'&&!g.key){
      // A glass case with a frosted lock, at precisely the speaker's location.
      box(872,151,210,94,8,linear(872,151,1080,242,'#337eab8c','#17466dbb','#46a4cc97'),'#a6efff',2);
      at(872,151,1,()=>{
        path('M0 7L44 0L17 29L0 33ZM8 94L29 59L51 94ZM210 22L167 0L132 0L165 62L210 37Z','#a1eaff30');
        path('M1 0L22 38L14 52L29 59L20 89M208 6L172 22L171 43L146 64L158 93M171 43L192 56L206 55M36 0L52 14L49 29L76 41M49 29L29 33',
          null,'#bef6ff82',1.6);
        for(let i=0;i<10;i++){
          const x=6+i*20;path('M'+x+' 0l6 '+(6+i*7%16)+'l8 -'+(6+i*7%16)+'Z','#c4f4ff99');
        }
      });
      key(977,189+2*Math.sin(3*t),1,t);
      plaque('评论密钥',977,227,'#b9faff',76);
    }
    if(g.theme==='beat'){
      if(patrolHP){
        const x=patrolX(g),dx=Math.cos(t*1.26);
        at(x,461,1,()=>{
          const bob=Math.sin(t*11)*2;
          for(const dir of [-1,1]) {
            line(dir*11,9,dir*15,20+dir*bob,'#151429',6);
            box(dir*13-7,18+dir*bob,15,6,2,'#cbeefa');
          }
          at(0,bob-4,1,()=>{
            c.rotate(dx*.075);
            line(0,-14,7,-24,white,2);dot(7,-24,3.5,pink);
            box(-23,-17,46,36,9,stun?'#ffeac5':'#211d38','#ff627f',2);
            box(-27,-9,6,19,3,pink);box(21,-9,6,19,3,pink);
            box(-18,-12,36,23,6,'#0f0e1f');
            label('404',dx*3,0,16,'#ff6b83','center',800,mono);
            box(-8,13,16,2,1,'#a788cb');
          });
          for(let i=0;i<2;i++)box(-16+17*i,-43,15,4,2,patrolHP>i?pink:'#2c2336',white,.7);
        });
        fire(x,392,.67,t);
      }else if(drop){
        fire(drop.x,drop.y+4*Math.sin(t*4),1.14,t);
        plaque('热门火花',drop.x,drop.y-46,amber,76);
      }
    }
    if(g.theme==='chat'){
      const lift=2*Math.sin(g.time*4);
      bloom(1045,216,54,blue,.5);
      box(999,196+lift,92,37,10,'#3677ed','#a7cfff',1.4);
      at(1015,214+lift,1,()=>path('M-6 3L0-3L6 3',null,white,2));
      label('回厨房',1055,215+lift,15,white,'center',650);
    }
    if(g.key&&melt>0) {
      c.save();c.globalAlpha*=Math.min(1,melt*2);
      key(977,206-64*(.9-melt),1.23,g.time);c.restore();
    }
  }
  function climbProps(g){
    const t=g.video,x=mapX(g,488),gate=laserX(g),exit=mapX(g,798),bx=mapX(g,560);
    at(x,436+Math.sin(t*3)*2,1,()=>{
      bloom(0,0,48,amber,g.checkpoint?.6:.33);
      path(starShape,g.checkpoint?amber:'#342b20',amber,2.3);
      if(g.checkpoint)path('M-6 1L-1 6L8-5',null,'#9c5b09',2.5);
      if(saved>0)ring(0,0,17+(1-saved)*40,amber+'9a',2);
    });
    if(!g.combo){
      at(bx,172,1,()=>{
        bloom(0,0,42,mint,.47);
        box(-34,-18,68,37,10,'#0f2827',mint,1.6);
        at(-15,0,.6,()=>path(heartShape,mint));
        label('×3',12,1,17,mint,'center',750,mono);
        for(let j=0;j<2;j++)box(-22+24*j,11,20,3,1.5,pogos>j?mint:'#477568');
      });
    }
    if(armed){
      const active=!g.frozen;
      if(active){
        box(gate-14,117,28,507,0,linear(gate-14,0,gate+14,0,'#fe2c5500','#fe2c55b4','#fe2c5500'));
        line(gate,119,gate,624,pink,6);line(gate,119,gate,624,'#fff4f8',2);
        for(let j=0;j<14;j++){
          const y=128+(j*43+260*t)%489;
          line(gate-7,y,gate+7,y+6,'#ff85af',2);
        }
      }else{
        c.save();c.setLineDash([6,17]);line(gate,121,gate,619,'#99faff80',1.6);c.restore();
      }
      for(const y of [118,610]){
        box(gate-14,y,28,13,3,'#1f233a',active?pink:cyan);
        box(gate-8,y+5,16,4,1,active?pink:cyan);
      }
    }
    const color=g.frozen?amber:'#bdc4d4';
    at(exit,211,1,()=>{
      bloom(0,0,48,g.frozen?amber:blue,.49);
      box(-25,-25,50,49,12,'#111a2aeb',color,1.5);
      path('M-8-3V-10A8 8 0 0 1 8-10V-3',null,color,3.8);
      box(-13,-5,26,20,5,color);
      dot(0,2,3,'#15213c');line(0,3,0,9,'#15213c',3.5);
      if(g.frozen){
        c.beginPath();c.arc(0,0,33,-Math.PI*.5,-Math.PI*.5+g.frozen*Math.PI*.5);
        c.strokeStyle=amber;c.lineWidth=3;c.stroke();
      }
      plaque('推流锁',0,-45,color,61);
    });
  }
  function hazards(g){
    const t=g.video;
    comments(g,(id,x,y,w,str,bad)=>{
      const danger=bad&&!g.frozen,stroke=danger?pink:g.frozen?cyan:'#ffffff88';
      if(danger){
        c.save();c.shadowBlur=8+4*Math.cos(t*12);c.shadowColor=pink;
        box(x,y,w,26,8,'#391426ef',stroke,2);c.restore();
      }else{
        box(x,y,w,26,9,g.frozen?'#1b4054df':'#121425b3',stroke,1);
        line(x+8,y,x+w-8,y,g.frozen?cyan:white,2);
      }
      label(str,x+w/2,y+14,15,danger?'#ff8793':white,'center',650,sans,w-7);
    });
    drops(g,(i,x,y,age,green)=>{
      const tint=green?mint:g.frozen?cyan:pink;
      if(age<.47){
        c.save();c.globalAlpha*=.7+.24*Math.sin(25*age);
        at(x,y,1,()=>path('M-9-6H9L0 5Z',tint));line(x,y+15,x,y+65,tint+'6e',1.4);
        c.restore();return;
      }
      bloom(x,y,28,tint,.53);
      if(green){
        at(x,y,1,()=>{
          path('M2-8L9-21',null,white,3);
          path('M-12-9H12L8 15H-8Z','#173732',mint,2);
          box(-8,-4,16,15,3,'#67dfa3');line(-14,-10,14,-10,white,3);
          path('M-5 3H5M0-2V8',null,'#102c25',2.7);
        });
      }else{
        at(x,y,1,()=>{
          path('M-7-17Q-13-23-7-29M2-22Q7-30 2-35',null,'#fff3d9a8',1.7);
          path('M0-18C-6-9-12-5-12 3A12 12 0 0 0 12 3Q12-4 0-18Z',
            g.frozen?'#3a8198':linear(0,-16,0,14,'#ffee61','#ff7919','#ff3916'),tint,3);
          path('M-6 6Q-9 0-4-4',null,white,2);
        });
      }
      if(g.frozen)line(x-17,y-12,x+17,y-12,cyan,2.4);
    });
    if(g.frozen)return;
    lasers(g,(x,y,r,z,age)=>{
      const fire=age>=.6;
      c.save();
      if(fire){
        c.shadowBlur=19;c.shadowColor=pink;
        line(x,y,r,z,pink,8);line(x,y,r,z,white,2.5);
      }else{
        c.setLineDash([12,9]);c.lineDashOffset=-age*36;
        c.globalAlpha*=.7+.2*Math.cos(age*32);
        line(x,y,r,z,'#ff365e',3.2);line(x,y,r,z,'#ffcfda',1.4);
      }
      c.restore();
      for(const [a,b] of [[x,y],[r,z]]){
        dot(a,b,8,pink);dot(a,b,fire?5:2,white);
      }
    });
  }
  function draw(g){
    c.save();c.lineCap='round';c.lineJoin='round';
    for(const [,y] of rails){
      if(y<260)line(1175,y+34,1257,y+34,'#555a735c',1.5);
      else for(const x of [1175,1242])line(x,y+34,x+16,y+34,'#70799589',1.5);
    }
    c.save();c.beginPath();c.rect(128,116,1024*fit(g),508);c.clip();
    platforms(g,(id,x,y,w,kind)=>platform(g,x,y,w,kind));
    if(g.phase==='manual')manualProps(g);
    else climbProps(g);
    hazards(g);
    c.restore();
    if(g.phase==='manual'){
      if(g.spark){
        const a=g.time*3;fire(g.p.x+31*Math.cos(a),g.p.y-32+20*Math.sin(a),.65+sparkle*.16,g.time);
      }else if(g.key)key(g.p.x-29*g.p.face,g.p.y-41+3*Math.sin(g.time*3),.5,g.time);
    }
    c.restore();
  }
  function status(g){
    const list=[];
    comments(g,(id,x,y,w,txt,bad)=>list.push({id,x:Math.round(x),y,w:Math.round(w),danger:bad&&!g.frozen}));
    return {
      patrol:patrolHP&&g.phase==='manual'&&g.theme==='beat'?{x:Math.round(patrolX(g)),y:458,hp:patrolHP}:null,
      fire:drop,carrying:g.spark?'spark':g.key?'key':null,
      aligned:g.theme==='chat'&&g.p.on==='speaker',
      gate:armed?(g.frozen?'frozen':'live'):'idle',crossed,checkpoint:g.checkpoint,
      combo:g.combo,pogos,comments:list
    };
  }
  return {build,tick,draw,status};
}
