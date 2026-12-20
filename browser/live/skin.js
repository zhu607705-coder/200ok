'use strict';

function makeLiveSkin() {
  const pink='#fe2c55', mint='#25f4ee', blue='#3b82f6', bg='#161823', white='#fff';
  const muted='#acafbf', rail='#1e202e', stroke='#3a3f58', tau=2*Math.PI;
  const X=128, Y=116, H=508, bottom=624, right=1152;
  const titles={
    food:{num:1,name:'小栗的深夜厨房',caption:'十二点以后，这碗面最香。   #深夜食堂  #热油拌面',music:'雨夜小馆',stats:['8.2万','951','1.3万','6841']},
    beat:{num:2,name:'低空飞行现场',caption:'把夜色点燃，下一拍一起跳！   #篝火派对  #电子音乐',music:'失重节拍',stats:['16.4万','1352','3.2万','9577']},
    chat:{num:3,name:'越过天台',caption:'翻过这道墙，能看到整座城市。   #街头跑酷  #夜行',music:'楼顶追风',stats:['12.8万','2591','2.6万','7521']}
  };
  const navGroups=[
    [
      ['精选','M12 2C7 2 4 6 4 11C4 16 7 20 12 20C17 20 20 16 20 11C20 6 17 2 12 2ZM9 10A1.2 1.2 0 1 0 9 10.1M15 10A1.2 1.2 0 1 0 15 10.1M9 14Q12 16.5 15 14'],
      ['推荐','M11 2Q12 11 21 12Q12 13 11 22Q10 13 1 12Q10 11 11 2ZM19 1V7M16 4H22'],
      ['AI抖音','M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5Z']
    ],
    [
      ['关注','M14 8A4.5 4.5 0 1 1 5 8A4.5 4.5 0 1 1 14 8M2 21Q2 15 9.5 15Q17 15 17 21M19 6V14M15 10H23'],
      ['朋友','M6 8A4 4 0 1 0 14 8A4 4 0 1 0 6 8M2 21Q2 14 10 14Q18 14 18 21M16 4Q23 8 16 12M18 14Q23 15 23 20'],
      ['我的','M7 8A5 5 0 1 0 17 8A5 5 0 1 0 7 8M3 22Q3 15 12 15Q21 15 21 22Z']
    ],
    [
      ['直播','M5 4H19Q22 4 22 7V17Q22 20 19 20H5Q2 20 2 17V7Q2 4 5 4ZM8 10V14M12 7V17M16 10V14'],
      ['放映厅','M3 8H21V20H3ZM3 8L2 4L20 1L21 5ZM9 12L14 15L9 18Z'],
      ['短剧','M5 2H19Q21 2 21 4V20Q21 22 19 22H5Q3 22 3 20V4Q3 2 5 2ZM9 8L16 12L9 16Z'],
      ['小游戏','M6 8H18Q22 8 22 12V15Q22 19 18 19H15L13 16H11L9 19H6Q2 19 2 15V12Q2 8 6 8ZM8 11V15M6 13H10M16 12H16.1M18 14H18.1']
    ]
  ];
  const categoryTabs=['全部','公开课','游戏','二次元','音乐','影视','美食','知识','小剧场','生活vlog','体育','旅行','亲子','动物','三农','汽车','美妆穿搭'];
  const headerTools=[
    ['充钻石','M6 4H18L22 9L12 21L2 9ZM2 9H22M12 4L8 9L12 21L16 9Z',false],
    ['客户端','M3 5H21V16H3ZM8 20H16M12 16V20',true],
    ['壁纸','M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5Z',false],
    ['通知','M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21S18 15 18 8M10 20A2 2 0 0 0 14 20',false],
    ['消息','M22 2L11 13M22 2L15 22L11 13L2 9Z',false],
    ['投稿','M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3ZM12 8V16M8 12H16',false],
  ];
  const feedCards={
    food:[
      ['深夜一碗热油拌面，香到隔壁敲门 #深夜食堂','@小栗的深夜厨房 · 2小时前','3.5万','07:18','#283c3c','#49312a'],
      ['凌晨两点街头炭火烧烤，一口沦陷 #美食探店','@夜宵研究所 · 1天前','12.3万','11:42','#3a2926','#1f2b38'],
      ['手工拉面教学：劲道爽滑的秘诀全在这 #厨房','@面点老张 · 3天前','8.0万','04:08','#2a3833','#3d2f24'],
      ['还原动漫里的黄金炒饭，粒粒分明！ #料理','@次元食客 · 5天前','24.1万','06:39','#3b3120','#22283a'],
      ['冰室限定甜品：零下十度锁鲜秘密 #甜品','@冰镇小馆 · 10月5日','5.1万','09:55','#1c3545','#24293b'],
      ['一锅浓郁豚骨汤底熬制全记录 #日式拉面','@雨夜拉面屋 · 11月10日','19.2万','14:29','#382b23','#242736'],
      ['挑战50元做一桌高颜值宵夜大餐 #生活vlog','@厨房小能手 · 12月7日','6.4万','08:15','#29333d','#362930'],
      ['为什么老店的辣椒油这么香？秘方揭晓','@川味实验室 · 昨天','31.8万','05:14','#3d2124','#232535']
    ],
    beat:[
      ['百大DJ现场：失重节拍点燃整座夜空 #电音','@低空飞行现场 · 刚刚','78.1万','07:24','#2c1738','#42162d'],
      ['合成器即兴演奏：赛博霓虹下的律动 #音乐','@霓虹音轨 · 2天前','16.4万','04:29','#1b1d3f','#3a183b'],
      ['黑胶唱片里藏着的80年代城市夜景 #CityPop','@午夜唱片行 · 4天前','9.8万','06:12','#261a3b','#1b2a40'],
      ['超燃踩点混剪：一秒进入高能节奏 #踩点','@节拍制造机 · 6天前','326.3万','01:08','#3c1630','#1e1d3b'],
      ['电子鼓手挑战200BPM极限手速！ #乐器','@鼓点实验室 · 10月12日','14.2万','03:45','#221c3d','#3c1b2c'],
      ['灯光舞美全纪实：万人电音节幕后 #现场','@舞台视觉 · 11月2日','5.3万','12:18','#1b263d','#32193c'],
      ['用浏览器音效做一首赛博朋克舞曲 #创意','@代码音乐人 · 3天前','42.6万','05:50','#1a2c38','#2e1b3b'],
      ['耳机警告！3D环绕低音炮测试曲 #无损音乐','@声场玩家 · 昨天','21.5万','04:14','#281938','#1d2236']
    ],
    chat:[
      ['第一视角越过天台：夜幕下的城市跑酷 #极限','@越过天台 · 3小时前','12.8万','04:18','#1d2240','#34244a'],
      ['城市霓虹摄影：如何拍出赛博电影感 #vlog','@夜行摄影师 · 1天前','19.2万','08:42','#1c2a3e','#2f2345'],
      ['从屋顶俯瞰凌晨三点的跨海大桥 #城市夜景','@高空视角 · 2天前','8.6万','03:25','#212542','#2c1f3d'],
      ['街头滑板少女：雨后广场的丝滑连招 #街头','@滑板日记 · 5天前','45.2万','02:56','#262240','#1f3042'],
      ['独立开发者的一天：用代码复刻整个互联网','@像素建筑师 · 10月5日','28.4万','11:30','#1b2538','#282442'],
      ['天台音响改造计划：把客厅搬上楼顶 #生活','@楼顶追风 · 11月18日','7.9万','09:12','#292142','#1f293c'],
      ['城市探索指南：藏在写字楼顶的秘密花园','@城市漫游 · 12月1日','15.6万','06:48','#1f2c3d','#312440'],
      ['极限挑战：一口气跑完城市最高观景台！','@极速光标 · 昨天','53.1万','05:33','#241f3f','#1d2d3d']
    ]
  };
  const heart='M12 21C9 18 1 13 1 7.9C1 1.2 8.1 .3 12 5C15.9 .3 23 1.2 23 7.9C23 13 15 18 12 21Z';
  const star='M12 1L15.4 8.1L23 9.4L17.5 15L18.8 23L12 19.2L5.2 23L6.5 15L1 9.4L8.6 8.1Z';
  const music='M10 1H15Q15 6 21 7V12Q17 12 15 10V16A7 7 0 1 1 8 9V14A2.5 2.5 0 1 0 10 16Z';
  const left=(s,x,y,size=14,col=white,weight=400,max)=>label(s,x,y,size,col,'left',weight,sans,max);
  const glyph=(d,x,y,size,col,fill=false,lw=1.8)=>at(x-size/2,y-size/2,size/24,()=>path(d,fill?col:null,fill?null:col,lw));
  function stops(gradient,colors){
    colors.forEach((col,i)=>gradient.addColorStop(i/(colors.length-1),col));return gradient;
  }
  const grad=(x,y,a,b,...colors)=>stops(c.createLinearGradient(x,y,a,b),colors);
  const glow=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors);
  function clip(x,y,w,h,r,fn){
    c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn();c.restore();
  }
  function ring(x,y,r,col,lw=1,amount=1,from=-Math.PI/2){
    c.beginPath(); c.arc(x,y,r,from,from+tau*amount);c.strokeStyle=col;c.lineWidth=lw;c.stroke();
  }
  function soft(x,y,r,col) {
    dot(x,y,r,glow(x,y,r,col,col.slice(0,7)+'00'));
  }
  function oval(x,y,rx,ry,col) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=col;c.fill();
  }
  function mark(x,y,size){
    glyph(music,x-size*.058,y-size*.038,size,mint,true);
    glyph(music,x+size*.061,y+size*.062,size,pink,true);
    glyph(music,x,y,size,white,true);
  }
  // Video coordinates use a common 1024 × 508 image. The open drawer crops its sides.
  function egg(x,y,theta){
    at(x,y,1,()=>{
      c.rotate(theta);
      oval(1,6,48,63,'#2c0d119a');
      oval(0,1,48,61,'#d9a865');
      oval(-1,-3,45,58,grad(-28,-37,18,52,'#fff9dc','#ffeab1','#f7c985'));
      dot(0,4,31,glow(-8,-4,39,'#ffdc56','#ffa321','#e96412'));
      path('M-20-5Q-16-15-6-16',null,'#fff6ad',4);
      dot(1,-17,3,'#fff6ad');
      for(let i=0;i<8;i++)oval(35*Math.cos(i*2),40*Math.sin(i*2),1.2,2.3,'#8d5e36');
    });
  }
  function pork(x,y,rot){
    at(x,y,1,()=>{
      c.rotate(rot);c.scale(1,.8);
      dot(0,3,57,'#561f11');dot(1,0,53,'#bc6235');
      dot(0,-1,49,glow(-20,-12,70,'#d58356','#dc8851','#8d3928'));
      path('M4 1Q-3 11-12 0Q-16-17 1-20Q26-24 28-1Q30 33-4 34Q-46 30-38-9Q-31-49 5-46',null,'#f4bb83',8);
      for(let i=0;i<18;i++)dot(43*Math.cos(i*3.21),42*Math.sin(i*3.21),1+i%3,'#77352c88');
    });
  }
  function kitchen(t){
    box(0,0,1024,H,0,grad(0,0,1024,H,'#133637','#392431','#264a48'));
    for(let i=-3;i<17;i++){
      const x=i*84;
      line(x,0,x+180,H,'#1618277a',4);
      line(x+2,0,x+182,H,'#67b9ae33',1);
    }
    for(let i=0;i<10;i++)line(0,55*i,1024,55*i-105,'#1c161b7a',3);
    soft(585,210,486,'#ff922166');soft(115,202,234,'#2baeb777');
    at(512+9*Math.sin(.57*t),267,1+.028*Math.sin(.8*t),()=>{
      c.rotate(-.055+.026*Math.cos(.45*t));
      // Striped cotton cloth, saucer and condiments under the main bowl.
      at(0,0,1,()=>{
        c.rotate(.23);
        box(-340,-312,660,624,0,'#174441');
        for(let j=-16;j<=16;j++)line(20*j,-312,20*j,312,'#59837852',2);
        for(let i=0;i<2;i++)for(let j=0;j<3;j++)line(-315+610*i+j*7,-312,-315+610*i+j*7,312,'#aacabe73',3);
      });
      at(-293,-136,1,()=>{
        dot(0,5,76,'#0b1316a6');dot(0,0,74,'#ba8c5a');dot(0,0,69,'#e6d1a1');
        dot(0,0,61,glow(0,0,65,'#8f4827','#522215','#2b1716'));
        for(let i=0;i<55;i++)dot(49*Math.cos(i*12),28*Math.sin(i*33),1+i%3,'#f6904182');
        path('M-50 14Q-40 44 0 51',null,'#fde0a557',4);
      });
      dot(6,19,232,'#0c0b11ad');
      dot(0,0,228,grad(-144,-144,174,196,'#fbe3ad','#a46538','#ffe6b3'));
      dot(0,0,220,'#35242b');ring(0,0,217,'#f3ae6b',2);ring(0,0,207,'#83635a',8);
      dot(0,0,201,glow(-15,-64,248,'#f7a140','#ab3c18','#60200e'));
      for(let i=0;i<64;i++){
        const a=i*13.1,r=168+13*Math.sin(i*5);
        ring(Math.sin(a)*r,Math.cos(a)*r,1+i%7,'#fcb74db8',1.5);
      }
      at(-26,-6,1,()=>{
        c.rotate(-.26);
        for(let i=0;i<27;i++){
          const y=-126+9.2*i, w=Math.sqrt(160*160-y*y);
          const noodle=new Path2D();
          noodle.moveTo(-w,y);
          for(let j=1;j<=6;j++){
            const x=-w+2*w*j/6;
            noodle.quadraticCurveTo(x-w/6,y+Math.sin(j*3.2+i*.27)*23,x,y);
          }
          path(noodle,null,'#9c4919',9);path(noodle,null,i%3?'#eaaa48':'#f4c465',6);
        }
      });
      for(let i=0;i<3;i++)at(-119+i*38,-107,1,()=>{
        c.rotate(-.7+i*.3);box(-33,-70,67,106,2,grad(-33,-70,33,33,'#264335','#202a21'));
        for(let j=-27;j<27;j+=5)line(j,-61,j,22,'#47604866',1);
      });
      pork(54,-104,-.34);pork(112,-66,.4);pork(134,-5,.65);
      egg(-129,12,-.33);egg(-87,103,-.68);
      for(let i=0;i<43;i++)at(78+66*Math.sin(i*57),91+42*Math.cos(i*33),1,()=>{
        c.rotate(i);c.scale(1,.62);ring(0,0,5+i%4,i%3?'#79af42':'#bad766',4);
      });
      for(let i=0;i<51;i++)at(95*Math.cos(i*13),80*Math.sin(i*22),1,()=>{
        c.rotate(i);oval(0,0,1.7,3.4,i%3?'#ffeec0':'#7a2312');
      });
      // The tips rise together. Each strand remains anchored in the broth.
      const lift=-149-13*Math.sin(t*1.4);
      for(let i=0;i<9;i++){
        const x=-5+i*5;
        const noodle=new Path2D();
        noodle.moveTo(x,lift);
        noodle.bezierCurveTo(x+11*Math.cos(2*t+i*.7),-75,x+22*Math.sin(t*2+i*.32),-44,9+x*1.3,22+i*3);
        path(noodle,null,'#a04a16',7);path(noodle,null,i%2?'#f1b159':'#ffdb80',4);
      }
      for(let i=0;i<2;i++){
        const x=-16+5*i,y=lift+i*14;
        line(x,y,490,-355+53*i,'#3b1714',11);line(x,y,490,-355+53*i,'#bf7440',7);
        line(x,y-2,490,-357+53*i,'#f8bd73',2);
      }
    });
    for(let i=0;i<6;i++){
      const p=(t*.4+i*.37)%1;
      at(427+i*38+14*Math.sin(2*t+i),220-p*180,.75+p*.42,()=>{
        c.globalAlpha*=Math.sin(Math.PI*p)*.39;
        path('M0 0C-66-55 59-71-7-153',null,grad(0,0,0,-153,'#ffe4c000','#ffefda','#fff2d700'),11);
      });
    }
    box(0,0,1024,H,0,'#100f1b65');
  }
  function dance(t){
    const kick=Math.pow(.5+.5*Math.cos(t*tau*2),4);
    box(0,0,1024,H,0,grad(0,0,0,H,'#110c24','#3b123b','#631631','#160f23'));
    soft(510,250,371,'#b22088a0');
    for(const dir of [-1,1]){
      at(512,0,1,()=>{
        c.scale(dir,1);
        for(let i=0;i<3;i++)at(93+i*152,12,1,()=>{
          c.rotate(.27+.57*Math.sin(t*1.6+i));
          path('M-7 0L-106 506H106L7 0Z',grad(0,0,0,506,i===0?'#9c54fc88':'#f552ba66','#db64fe00'));
          dot(0,0,9,'#ecc6ff');
        });
        for(let j=0;j<2;j++){
          const x=267+j*114,y=138+j*38;
          box(x,y,100,269,4,'#140f20','#603450',4);
          for(let i=0;i<2;i++){
            const cy=y+61+i*108;
            dot(x+50,cy,44,'#372337');
            ring(x+50,cy,39,'#9e4678',2);
            dot(x+50,cy,33+kick*3,glow(x+50,cy,36,'#965e99','#160c20','#3e2b45'));
            dot(x+50,cy,14+kick*2,'#704766');
          }
        }
      });
    }
    at(512,205,1+.023*kick,()=>{
      // Spinning vinyl and a circular spectrum above the DJ booth.
      for(let j=0;j<88;j++){
        const a=j*tau/88,r=145+16*kick+21*Math.pow(Math.sin(j*.76+t*3.6),4);
        const x=Math.cos(a),y=Math.sin(a);
        line(131*x,131*y,r*x,r*y,j%4?'#dc4088':'#9396fe',3);
      }
      dot(0,0,125,grad(-55,-123,60,134,'#b14794','#371447','#69226e'));
      dot(0,0,119,'#180e2b');
      for(let i=0;i<15;i++)ring(0,0,46+i*4.8,'#543960',1);
      at(0,0,1,()=>{
        c.rotate(t*1.8);
        for(const a of [0,Math.PI]){
          ring(0,0,81,'#e6b9e423',66,.075,a);
          ring(0,0,81,'#e6b9e413',66,.03,a+.54);
        }
        dot(0,0,44,'#d33375');ring(0,0,38,'#f3abc6',1.5);
        dot(0,0,7,'#221430');ring(0,0,24,'#facbe8',5,.2,0);
      });
    });
    box(253,344,518,70,0,grad(0,344,0,414,'#412144','#1f1328'));
    for(let i=0;i<54;i++){
      const h=14+kick*14+37*Math.pow(Math.sin(t*4+i*.3),4);
      box(269+i*9,388-h,6,h,1,i%3?'#d53866':'#a965bd');
    }
    for(let i=0;i<59;i++){
      const x=(i*101+19*Math.sin(i+t))%1024,y=407-((i*47+t*(19+i%6*5))%384);
      dot(x,y,1+i%3*.4,'#fec3ad86');
    }
    for(const x of [184,840]){
      soft(x,383,106,'#ff6927d8');
      for(let j=0;j<10;j++)at(x+32*Math.sin(j*8),411,.54+.41*Math.sin(j+t*6)**2,()=>{
        c.rotate(.19*Math.sin(t*4+j));
        path('M0 0C-42-22-10-69 1-112Q4-77 19-55Q38-12 0 0',j%2?'#fa7122':'#f0325e');
        path('M0 0Q-18-8 5-60Q20-10 0 0','#ffc554');
      });
    }
    for(let j=0;j<39;j++){
      const x=j*27, y=428+18*Math.cos(j*2)-11*Math.sin(t*4+j*.8);
      dot(x,y,18,'#100e1c');oval(x,y+78,34,66,'#100e1c');
      if(j%4===0)at(x+12,y+48,1,()=>{
        c.rotate(.4*Math.sin(t*3+j));
        path('M0 0L23-36L20-85M20-82L17-98M23-82L30-99M19-78L9-88',null,'#100e1c',8);
      });
    }
    box(0,0,1024,H,0,'#100b204d');
  }
  function street(t){
    box(0,0,1024,H,0,grad(0,0,0,425,'#100e33','#382466','#9653a6','#ff935a'));
    for(let i=0;i<83;i++){
      const x=(i*83+1024-(t*4)%1024)%1024,y=i*103%268;
      dot(x,y,.5+Math.sin(t*1.4+i)**2*.9,'#fff9ffc5');
    }
    soft(698,144,175,'#c5adff99');
    dot(698,144,72,grad(0,75,0,223,'#eedcff','#fd93b7'));
    for(let i=0;i<6;i++){
      const x=(i*233+1260-(t*15)%1260)%1260-110;
      line(x,111+i*19,x+50+i*15,111+i*19,'#e7acff50',2+i*.4);
    }
    // Independent parallax strips, with deterministic window lights.
    for(let d=0;d<3;d++){
      const step=[49,85,127][d],travel=t*[12,34,70][d];
      const shade=['#563679','#302454','#1c1939'][d];
      for(let i=0;i<Math.ceil(1024/step)+2;i++){
        const n=i+Math.floor(travel/step),x=(i-1)*step-travel%step;
        const y=228+d*69+Math.cos(n*7.5+d)*59;
        const w=step-3;
        box(x,y,w,H-y,0,shade);
        box(x+w*.82,y,w*.18,H-y,0,'#130f312f');
        box(x+8,y-11,w*.37,12,0,shade);
        if(n%4===0){
          line(x+w*.26,y,x+w*.26,y-44,shade,3);
          dot(x+w*.26,y-45,2+Math.sin(3*t)**2,'#ff7e93');
        }
        if(d===0)continue;
        for(let a=0;a<Math.min(9,(422-y)/14);a++){
          for(let b=0;b<5;b++)if(Math.sin(a*8+b*71+n)>-.3){
            box(x+6+b*w*.15,y+9+a*14,w*.093,5,0,(a+b+n)%5?'#b587d964':'#ffc0a18c');
          }
        }
      }
    }
    at(1890-t*270%3540,368,1,()=>{
      for(let i=0;i<5;i++){
        const x=201*i;box(x,-24,197,46,5,'#7662ab');
        box(x,9,197,4,0,'#f58fa5');
        for(let j=0;j<8;j++)box(x+9+j*23,-16,16,16,2,j%3?'#e8b2dc':'#ffe2b3');
        if(i===0)dot(x+2,8,4,'#ffeecc');
      }
    });
    box(0,393,1024,22,0,'#14142b');
    box(0,424,1024,84,0,grad(0,424,0,H,'#282342','#110f2a'));
    for(let i=0;i<14;i++){
      const x=i*96-(t*131)%96;
      line(x,425,x-68,H,'#40335c',4);
      line(x,413,x,428,'#16142b',8);
    }
    for(let i=0;i<2;i++){
      const x=(i*762+1390-t*100%1524)%1524-140;
      line(x,429,x,61,'#18152c',8);
      line(x+4,429,x+4,62,'#786699',1.8);
      line(x-63,86,x+42,86,'#18152c',6);
      path('M'+x+' 86q-370 113-762 0M'+x+' 98q-270 138-762 0',null,'#231c37',2.1);
      box(x+31,82,45,10,4,'#423b67');
      soft(x+54,91,56,'#a7edff82');line(x+36,92,x+72,92,'#bcf5f6',3);
    }
    box(0,0,1024,H,0,'#110a273f');
  }
  function drawStickyHeader(g){
    box(0,0,1280,128,0,bg);
    // 1. Left Logo: 抖音精选
    mark(28,79,24);left('抖音精选',47,80,18.5,white,800);

    // 2. Center Search Bar (y=64..96, x=396..844 — exact player spawn deck with full head clearance!)
    box(396,64,448,32,10,'#292b35','#3a3d4e',1);
    line(406,64,834,64,'#4d5166',1);
    left('搜索你感兴趣的内容',414,80,13,'#8e92a5');
    line(762,71,762,89,'#45485b',1);
    icon('search',781,80,14.5,white,2);
    left('搜索',796,80,13,white,600);

    // 3. Top-Right Authentic Douyin PC Utility Icons (充钻石 / 客户端[NEW] / 壁纸 / 通知 / 消息 / 投稿)
    headerTools.forEach(([name,d,isNew],i)=>{
      const cx=892+i*48;
      glyph(d,cx,71,14.5,'#c9ccd8',false,1.6);
      label(name,cx,89,9.2,'#9ea2b4','center',500);
      if(isNew){
        box(cx+4,58,24,11,5,pink);
        label('NEW',cx+16,63.5,7.2,white,'center',800,mono);
      }
    });

    // 4. Far-Right Authentic Red "登录" Pill Button
    box(1184,63,78,33,10,pink);
    glyph('M12 8A3.5 3.5 0 1 0 12 15A3.5 3.5 0 1 0 12 8M5 20Q5 15 12 15Q19 15 19 20',1205,79.5,14,white,true);
    left('登录',1217,80,13.5,white,700);

    // 5. Authentic 17-Tab Category Bar (y=102..128 across full width x=138..1258)
    const activeTab=g?.phase==='boss'?'全部':g?.theme==='food'?'美食':g?.theme==='beat'?'音乐':'生活vlog';
    const interactive=g?.phase==='manual';
    let tx=138;
    for(const tab of categoryTabs){
      if(tx>1232)break;
      const on=tab===activeTab;
      const isSwitch=interactive&&(tab==='美食'||tab==='音乐'||tab==='生活vlog');
      const tw=tab.length*13+4;
      left(tab,tx,114,13,on?white:isSwitch?'#dce6ff':'#9a9eb2',on?700:500);
      if(on)box(tx+3,125,Math.max(18,tw-10),2.5,1.5,pink);
      else if(isSwitch)box(tx+4,125,Math.max(14,tw-12),1.5,1,'#25f4ee55');
      tx+=tw+19;
    }
    line(396,128,1264,128,'#2e3347',1.5);
  }
  function shell(g){
    box(0,0,1280,660,0,bg);
    drawStickyHeader(g);
    // Fixed sidebar for single-screen Boss mode
    let ny=136;
    navGroups.forEach((group,gi)=>{
      group.forEach(([s,d],i)=>{
        const active=gi===0&&i===0;
        const col=active?white:'#b7bac9';
        if(active)box(10,ny,106,30,8,'#292b39');
        glyph(d,29,ny+15,15,col,active&&i===0,1.6);
        left(s,46,ny+15.5,13,col,active?700:500);
        if(s==='小游戏')dot(94,ny+15.5,3,pink);
        ny+=31;
      });
      if(gi<navGroups.length-1){
        line(18,ny+3,108,ny+3,'#252736',1);
        ny+=9;
      }
    });
    box(10,496,106,96,10,'#1e202c','#2b2e3d',1);
    box(18,505,17,17,5,'#11131d');mark(26.5,513.5,11);
    left('抖音精选',40,514,12,white,700);
    left('手机随时看更方便',18,534,9.5,'#8d91a5',400);
    box(18,551,74,24,6,mint);
    label('下载 APP',55,563,10.5,'#111420','center',750);
    left('2026 © 抖音',14,610,9.5,'#5c6073',400);
    left('京ICP备16016397号',14,624,9,'#4e5264',400);
  }
  function railIcons(g,data){
    const x=1216,boss=g.phase==='boss',manual=g.phase==='manual';
    const pulse=.5+.5*Math.cos(g.time*6);
    for(let i=0;i<2;i++){
      const y=152+52*i;
      dot(x,y,21,manual?'#373a4d':'#242635');
      ring(x,y,21,manual?'#60657c':'#383a48');
      at(x,y,1,()=>{
        if(i)c.rotate(Math.PI);
        path('M-7 3L0-4L7 3',null,manual?white:'#787c90',2.8);
      });
    }
    const lit=!!g.heartLit;
    if(lit){
      soft(x,290,50,'#fc285c9c');ring(x,290,28+4*pulse,'#ff3c62',2.5);
      glyph(heart,x,290,40+pulse*6,pink,true);
      for(let i=0;i<3;i++)box(x-24+i*17,327,14,5,2,i<g.likes?pink:'#5e4558');
      label('点赞  '+g.likes+'/3',x,346,13,'#ff98aa','center',700);
    }else{
      glyph(heart,x,290,37,white,true);label(data.stats[0],x,317,14,white,'center',600);
    }
    const unlocked=g.key||!manual;
    if(manual&&unlocked){
      soft(x,382,47,'#4382ffb0');ring(x,382,27+3*pulse,blue,2);
    }
    glyph('M22.6 11.4C22.6 6.1 18.4 2 12 2C5.8 2 1 5.8 1 11.4S5.8 20.8 12 20.8H13L19 23L18 19Q22.6 16.1 22.6 11.4Z',x,382,38,unlocked?'#619cff':white,true);
    for(let i=-1;i<=1;i++)dot(x+i*8,381,2.2,bg);
    if(!unlocked){
      dot(x+17,394,12,bg);
      at(x+17,394,1,()=>{
        path('M-4 0V-3A4 4 0 0 1 4-3V0',null,'#ffcf5b',2.4);
        box(-6,-1,12,9,2,'#ffcf5b');dot(0,3,1,bg);
      });
    }
    label(manual&&unlocked?'评论':data.stats[1],x,409,14,white,'center',600);
    if(g.checkpoint)soft(x,476,31,'#f6bb364f');
    glyph(star,x,476,37,g.checkpoint?'#ffcc44':white,true);
    label(g.checkpoint?'已收藏':data.stats[2],x,503,14,g.checkpoint?'#ffcf57':white,'center',600);
    glyph('M22 10L12 1V6C4 6 1 11 1 21C5 16 7 14 12 15V20Z',x,555,36,white,true);
    label(data.stats[3],x,582,14,white,'center',600);
    at(x,625,1,()=>{
      c.rotate(g.video*1.25);
      dot(0,0,20,'#080912');
      for(let j=0;j<3;j++)ring(0,0,13+3*j,'#393943');
      ring(0,0,15,'#bfc0d364',6,.09);ring(0,0,15,'#bfc0d364',6,.09,1.6);
      dot(0,0,10,boss?pink:'#444655');mark(0,0,13);
    });
  }
  function drawer(g,data,edge) {
    if(g.drawer<=0)return;
    const x=890+287*(1-g.drawer);
    clip(edge,Y,right-edge,H,0,()=>{
      box(edge,Y,right-edge,H,0,rail);line(edge,Y,edge,bottom,stroke,2);
      left('评论',x,149,19,white,700);left(data.stats[1],x+48,150,15,muted,500);
      glyph('M2 5H22M2 12H17M2 19H11',x+218,149,18,muted);
      left('热门',x,188,14,white,600);left('最新',x+59,188,14,muted);
      box(x+6,203,17,3,2,pink);
      line(x,207,x+226,207,'#393c4b');
      const comments=[
        ['凌晨两点半','刚刚那段必须再看一遍！','1.3万',3],
        ['西湖边吹风','暂停才发现这么多细节','8921',1],
        ['一颗小栗子','有谁也跟着节奏跳起来了','6114',0]
      ];
      comments.forEach(([author,text,likes,pic],i)=>{
        const y=250+i*110;
        dot(x+13,y-20,13,'#515466');
        g.image('pic'+pic+'.jpg',x,y-33,26,26,13);
        left(author,x+35,y-19,13,'#c4c6d3',600);
        label('热评 '+(i+1),x+205,y-19,12,i===0?'#ff8aa0':muted);
        box(x,y,226,41,[2,9,9,9],'#f4f5fa');
        line(x+2,y,x+219,y,white,2);
        left(text,x+13,y+21,15,'#232635',600,203);
        left(['2分钟前','4分钟前','6分钟前'][i]+'    回复',x+1,y+57,12,muted);
        glyph(heart,x+176,y+57,14,muted);
        left(likes,x+188,y+57,12,muted);
      });
      box(x-2,563,234,41,21,'#313443');
      left('说点什么吧…',x+13,584,14,'#b4b7c5');
      label('@',x+186,583,19,'#caccd4','center',600);
      glyph('M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M8 10H9M15 10H16M8 15Q12 19 16 15',x+213,583,19,'#caccd4');
    });
  }
  function playback(g,data,edge){
    const x=177,y=590,paused=g.frozen>0,ready=g.phase!=='manual'&&g.cool<=0;
    if(ready||paused)soft(x,y,42,'#378bff8e');
    dot(x,y,24,paused?'#2575c2':ready?blue:'#232534bf');
    ring(x,y,24,ready?'#8fc6ff':'#ffffff5c',1.8);
    if(paused||g.cool>0){
      const duration=paused?(g.phase==='boss'?2:4):(g.phase==='boss'?15:5);
      const secs=paused?g.frozen:g.cool;
      ring(x,y,24,paused?mint:'#6ba3ff',3,clamp(secs/duration,0,1));
      label(paused?secs.toFixed(1):Math.ceil(secs)+'s',x,y+1,16,white,'center',700);
    }else{
      for(const dx of [-7,2])box(x+dx,y-9,5,18,1,white);
      if(ready)ring(x,y,26+Math.sin(g.time*5),blue,1.5);
    }
    left('@'+data.name,217,573,18,white,700);
    left(data.caption,217,601,15,'#f2f3f5',500,edge-246);
    const auto=Number.isFinite(g.next);
    const length=g.phase==='boss'?8:g.phase==='climb'?3.5:15;
    const frac=auto?clamp(1-g.next/length,0,1):(g.video%length)/length;
    const end=X+(edge-X)*frac;
    line(X,bottom,edge,bottom,'#747584',3);
    line(X,bottom,end,bottom,paused?mint:white,3);dot(end,bottom,4.5,white);
    glyph('M8 17A3 3 0 1 1 5 14H8V5L20 2V14A3 3 0 1 1 17 11H20',X+21,643,18,muted);
    left(data.music+'  ·  原声',X+38,644,13,muted,500);
    label(auto?'自动连播':'连播',edge-279,644,13,'#d3d6de');
    box(edge-248,636,29,15,8,auto?pink:'#555969');dot(edge-(auto?227:240),643.5,5.5,white);
    label('清屏',edge-184,644,14,'#d3d6de');
    label('高清',edge-125,644,14,'#d3d6de');
    glyph('M2 9H6L11 4V20L6 15H2ZM15 8Q20 12 15 16M18 4Q27 12 18 20',edge-72,643,19,'#d3d6de');
    glyph('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',edge-22,643,19,'#d3d6de');
  }
  function countdown(g,data,edge){
    const x=144,y=138;
    if(!Number.isFinite(g.next)){
      box(x,y,90,31,16,'#0c0d19a8');
      glyph('M3 6H17V20H3ZM7 2H21V16',x+19,y+15,17,'#dcdfe9');
      left('0'+data.num+' / 03',x+33,y+16,14,white,600);
      return;
    }
    const secs=Math.max(0,g.next),urgent=secs<=1,paused=g.frozen>0;
    const bright=paused||urgent;
    const col=paused?'#abd9ff':mint;
    const text=paused?'画面定格':urgent?'即将上滑切屏':'自动连播';
    const w=urgent&&!paused?190:151;
    if(bright){
      const a=paused?.65:.45+.4*Math.cos(secs*3*tau);
      c.save();c.globalAlpha*=a;
      box(X,Y,edge-X,40,0,grad(X,Y,X,Y+40,col+'cc',col+'00'));c.restore();
      line(X,Y+2,edge,Y+2,col,4);
      if(!paused)for(let i=0;i<3;i++){
        box(x+w+9+i*9,y+10,5,13,2,i<Math.ceil(secs*3)?mint:'#ffffff69');
      }
    }
    box(x,y,w,32,16,bright?col:'#121323d4');
    const fg=bright?'#111a24':white;
    if(paused){
      for(let i=0;i<2;i++)box(x+13+i*7,y+10,4,12,1,fg);
    }else glyph('M5 12L12 5L19 12M5 19L12 12L19 19',x+19,y+16,17,bright?fg:mint,false,2.5);
    left(text,x+32,y+17,14,fg,700);
    label((paused?g.frozen:Math.ceil(secs*10)/10).toFixed(1)+'s',x+w-14,y+17,15,fg,'right',700,mono);
  }
  function drawScrollBar(g,edge){
    if(g.worldH<=660)return;
    const maxCam=Math.max(1,g.worldH-660);
    const trackX=1271, trackY=136, trackH=510;
    const ratio=clamp(g.camY/maxCam,0,1);
    const thumbH=Math.max(52,trackH*(532/g.worldH));
    box(trackX,trackY,5,trackH,3,'#ffffff12');
    box(trackX,trackY+ratio*(trackH-thumbH),5,thumbH,3,'#ffffff55');
  }
  function drawStickySidebar(g){
    box(0,128,126,532,0,bg);
    const sub=g?.subPage||'feed';
    const nearLeft=(g?.p?.x??999)<=540;
    const pulse=.5+.5*Math.sin((g?.time||0)*5);
    const sideItems=[
      {y:134,label:'精选',page:'feed',ico:'M12 2C7 2 4 6 4 11C4 16 7 20 12 20C17 20 20 16 20 11C20 6 17 2 12 2ZM9 10A1.2 1.2 0 1 0 9 10.1M15 10A1.2 1.2 0 1 0 15 10.1M9 14Q12 16.5 15 14',fill:true},
      {y:166,label:'推荐',ico:'M11 2Q12 11 21 12Q12 13 11 22Q10 13 1 12Q10 11 11 2ZM19 2V7M16.5 4.5H21.5'},
      {y:198,label:'AI抖音',ico:'M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5Z'},
      {y:240,label:'关注',divBefore:true,ico:'M14 8A4.5 4.5 0 1 1 5 8A4.5 4.5 0 1 1 14 8M2 21Q2 15 9.5 15Q17 15 17 21M19 6V14M15 10H23'},
      {y:272,label:'朋友',ico:'M6 8A4 4 0 1 0 14 8A4 4 0 1 0 6 8M2 21Q2 14 10 14Q18 14 18 21M16 4Q23 8 16 12M18 14Q23 15 23 20'},
      {y:304,label:'我的',ico:'M7 8A5 5 0 1 0 17 8A5 5 0 1 0 7 8M3 22Q3 15 12 15Q21 15 21 22Z'},
      {y:346,label:'直播',divBefore:true,ico:'M5 4H19Q22 4 22 7V17Q22 20 19 20H5Q2 20 2 17V7Q2 4 5 4ZM8 10V14M12 7V17M16 10V14'},
      {y:378,label:'放映厅',page:'cinema',ico:'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2ZM9 8L16 12L9 16Z'},
      {y:410,label:'短剧',ico:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3ZM9 8L16 12L9 16Z'},
      {y:442,label:'小游戏',page:'minigame',dot:true,ico:'M6 8H18Q22 8 22 12V15Q22 19 18 19H15L13 16H11L9 19H6Q2 19 2 15V12Q2 8 6 8ZM8 11V15M6 13H10M16 12H16.1M18 14H18.1'},
    ];
    for(const item of sideItems){
      const y=item.y;
      if(item.divBefore)line(18,y-6,108,y-6,'#232635',1);
      const isCur=item.page&&item.page===sub;
      const unlocked=item.page==='feed'||(item.page==='minigame'&&g?.mgUnlocked)||(item.page==='cinema'&&g?.cinUnlocked);
      const locked=item.page&&!unlocked;
      const needSpark=item.page==='minigame'&&unlocked&&!g?.spark&&!g?.key;
      const needKey=item.page==='cinema'&&unlocked&&g?.spark&&!g?.key;
      const canClick=item.page&&unlocked&&(sub!=='feed'||nearLeft);
      if(isCur){
        box(10,y,106,29,8,'#292b35');
      }else if((needSpark||needKey)&&canClick){
        const col=needSpark?'#f59e0b':mint;
        box(10,y,106,29,8,col+'26',col+(pulse>.5?'cc':'66'),1.3);
      }else if(canClick){
        box(10,y,106,29,8,'#ffffff0c','#ffffff28',1);
      }
      glyph(item.ico,28,y+14.5,15,isCur?white:locked?'#5b5f73':(needSpark?'#fcd34d':needKey?mint:'#a5a8b8'),!!item.fill&&isCur,1.6);
      left(item.label,44,y+15,13,isCur?white:locked?'#666b80':(needSpark?'#fde68a':needKey?'#a5f3fc':'#c2c5d4'),isCur||needSpark||needKey?700:500);
      if(locked){
        label('🔒',108,y+15,10,'#7e8399','right',500);
      }else if(item.page==='minigame'&&g?.spark){
        left('✓',94,y+15,12,'#53f49e',800);
      }else if(item.page==='cinema'&&g?.key){
        left('✓',94,y+15,12,'#53f49e',800);
      }else if(item.page&&!isCur&&canClick){
        label('按 E',111,y+15,8.5,needSpark?'#fcd34d':needKey?mint:'#8fd8ff','right',700);
      }else if(item.dot&&!locked&&!g?.spark&&!g?.key){
        dot(94,y+15,3,pink);
      }
    }
    // Authentic bottom-left "抖音精选 · 下载 APP" card + ICP footer + 3 bottom icons
    box(10,484,106,96,10,'#1c1e2a','#282b3a',1);
    box(18,493,18,18,5,'#0f111a');mark(27,502,12);
    left('抖音精选',41,502,12,white,700);
    left('手机随时看更方便',18,523,9.5,'#8d91a5',400);
    box(18,541,74,24,6,mint);
    label('下载 APP',55,553,10.5,'#111420','center',750);
    left('2026 © 抖音',14,598,9.2,'#595d70',400);
    left('京ICP备16016397号-3',14,613,8.6,'#4c5063',400);
    glyph('M12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8M12 2V5M12 19V22M2 12H5M19 12H22',24,640,13.5,'#6e7285',false,1.6);
    glyph('M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z',56,640,13.5,'#6e7285',false,1.5);
    glyph('M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2M9.5 9A2.5 2.5 0 1 1 12 12V14M12 17.5H12.1',88,640,13.5,'#6e7285',false,1.6);
  }
  function drawTallBackdrop(g,type,time,edge){
    // Clean authentic #161823 Douyin PC page canvas spanning feed area 126..1280
    box(126,128,1154,g.worldH-128,0,bg);
  }
  const film={food:kitchen,beat:dance,chat:street};
  let current=null,previous=null,stamp=0;
  return {
    drawShell(g){
      c.save();c.lineCap='round';c.lineJoin='round';
      box(0,0,1280,660,0,bg);
      drawStickyHeader(g);
      drawStickySidebar(g);
      c.restore();
    },
    drawWorld(g){
      c.save();c.lineCap='round';c.lineJoin='round';
      const edge=typeof g.edge==='number'?g.edge:right-1024*.28*g.drawer;
      if(current!==g.theme){previous=current;current=g.theme;}
      const shift=previous?H*clamp(g.slide,0,1)**2:0;
      if(shift>0){
        c.save();c.translate(0,shift-H);drawTallBackdrop(g,previous,stamp,edge);c.restore();
        c.save();c.translate(0,shift);drawTallBackdrop(g,current,g.video,edge);c.restore();
      }else{
        drawTallBackdrop(g,current,g.video,edge);
        stamp=g.video;
      }
      if(g.frozen>0)box(X,116,edge-X,g.worldH-116,0,'#438bdb28','#8fe4ff',4);
      c.restore();
    },
    drawDrawer(g){
      if(g.drawer<=0)return;
      c.save();c.lineCap='round';c.lineJoin='round';
      const edge=typeof g.edge==='number'?g.edge:1264-286*g.drawer;
      const dx=edge+16;
      clip(edge,128,1264-edge,532,0,()=>{
        box(edge,128,1264-edge,532,0,rail);line(edge,128,edge,660,stroke,1.5);
        left('评论区',dx,150,16,white,700);
        left('可当攀爬借力台阶',dx,172,11,muted,500);
        c.save();c.translate(0,-g.camY);
        const comments=[
          ['凌晨两点半','刚刚那段必须再看一遍！','1.3万',3],
          ['西湖边吹风','顺着评论区台阶爬好丝滑！','8921',1],
          ['一颗小栗子','切屏节奏抓准就稳了','6114',0],
          ['夜宵爱好者','厨房冰室要从短片3进！','4820',2],
          ['极速光标','左上角暂停键定格弹幕！','3910',4],
          ['满分通关','冲上最顶层打碎推流锁！','2750',5],
        ];
        comments.forEach(([author,text,likes],i)=>{
          const cy=1110-i*165;
          box(dx,cy,252,42,[2,9,9,9],'#f4f5fa');
          line(dx+2,cy,dx+246,cy,white,2);
          left(author+' · '+likes,dx+10,cy-12,11,'#c4c6d3',600);
          left(text,dx+12,cy+21,13.5,'#232635',600,228);
        });
        c.restore();
      });
      c.restore();
    },
    drawOverlay(g){
      c.save();c.lineCap='round';c.lineJoin='round';
      const edge=typeof g.edge==='number'?g.edge:1264-286*g.drawer;
      const data=titles[g.theme];
      drawScrollBar(g,edge);
      if(Number.isFinite(g.next))countdown(g,data,edge);
      // Authentic tiny floating blue-white side helper ball on far-right edge (exact detail from real screenshot!)
      dot(1265,332,12,'#3b82f6');
      dot(1265,332,9.5,white);
      dot(1265,332,5.5,'#3b82f6');
      dot(1267,330,1.8,white);
      // Subtle translucent floating keybind pill at bottom-right corner
      box(886,626,374,26,13,'#1a1d2bd8','#ffffff1f',1);
      const sub=g.subPage||'feed';
      const hint=sub==='minigame'?'微缩挑战 · J 挥刀砍怪 · E/Q 返回精选 · 穿越三房夺「🔥」'
        :sub==='cinema'?'微缩影院 · J 砍定格与融冰 · E/Q 返回精选 · 穿越三房拿「🔑」'
        :'Q 切频道 · J 挥刀弹射/机关 · E 进出已解锁密室 · Shift 冲刺';
      label(hint,1073,639.5,10.2,'#c7d2fe','center',500);
      c.restore();
    },
    draw(g){
      c.save();c.lineCap='round';c.lineJoin='round';
      shell(g);
      const edge=typeof g.edge==='number'?g.edge:right-1024*.28*g.drawer;
      const w=edge-X,data=titles[g.theme];
      if(current!==g.theme){
        previous=current;
        current=g.theme;
      }
      const shift=previous?H*clamp(g.slide,0,1)**2:0;
      clip(X,Y,w,H,10,()=>{
        const frame=(top,type,time)=>at(X+(w-1024)/2,top,1,()=>{
          if(shift>0)clip(0,0,1024,H,0,()=>film[type](time));
          else film[type](time);
        });
        if(shift>0)frame(Y+shift-H,previous,stamp);
        frame(Y+shift,current,g.video);
        box(X,Y,w,H,0,grad(X,Y,edge,Y,'#0b0d1c66','#0b0d1c0d','#0b0d1c66'));
        box(X,424,w,200,0,grad(0,424,0,bottom,'#03041100','#08091637','#03050de5'));
        if(g.phase==='boss')box(X,Y,w,H,0,'#07081859');
        if(g.frozen>0)box(X,Y,w,H,0,'#438bdb3d','#8fe4ff',5);
        countdown(g,data,edge);
      });
      if(!shift)stamp=g.video;
      drawer(g,data,edge);
      playback(g,data,edge);
      railIcons(g,data);
      c.restore();
    }
  };
}
