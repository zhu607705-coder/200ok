(() => {
  'use strict';
  const white = '#fff', ink = '#202124', grey = '#868b94', red = '#f04142';
  const left = (s,x,y,size=14,color=ink,weight=400,w) => label(s,x,y,size,color,'left',weight,sans,w);
  const right = (s,x,y,size=14,color=ink,weight=400,w) => label(s,x,y,size,color,'right',weight,sans,w);
  function fade(x,y,X,Y,...stops) {
    const grad = c.createLinearGradient(x,y,X,Y);
    stops.forEach((color, i) => grad.addColorStop(i/(stops.length-1),color));
    return grad;
  }
  function clip(x,y,w,h,fn) {
    c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); fn(); c.restore();
  }
  function photo(g,n,x,y,w,h,r=6) {
    box(x,y,w,h,r,'#c3cbd1');
    g.image('pic'+n+'.jpg',x,y,w,h,r);
  }
  function flame(x,y,col) {
    at(x,y,1,()=>path('M-8 0Q-8-4-5-6Q-6-1-4-1Q1-6-2-12Q5-9 5-3L7-5Q12 5 3 9Q5 4 0 1Q1 5-3 6L-2 9Q-8 7-8 0',col));
  }
  function carousel(words,x,y,w,offset) {
    clip(x,y-15,w,30,()=>{
      let dx=x-offset;
      for(let i=0;i<2;i++) for(const word of words) {
        label('#',dx+6,y,16,red,'center',600);
        left(word,dx+18,y,14,'#454545');
        dx+=word.length*14+54;
      }
    });
  }

  routeStage(1, () => {
    const stories = [
      [0,'两只大熊猫爬上同一棵树，','谁也不肯给谁让路','山野影像','630'],
      [2,'开往冬天的列车，穿过只见川','的第一场雪','沿途纪事','285'],
      [3,'雪山日出那一刻，整条山脊','都被晨光染成了粉色','远山来信','104'],
      [4,'一座桥下的冬日市集，点亮','黑森林的夜晚','城市画报','35','天色渐暗，谷地里亮起了灯。','每当列车从拱桥上驶过，摊主','和游客都会不约而同地抬头。'],
      [6,'冰岛马如何度过北大西洋','漫长的冬天','自然笔记','71','风吹过雪原，马群背对着风。','长长的鬃毛遮住了眼睛，夕阳','在冬毛边缘镀上了一层金色。'],
      [1,'蓝调时刻，海边小镇亮起','万家灯火','光影笔记','92','太阳落山后的十几分钟，天空','还留着一抹蓝色。走到防波堤','的尽头，回头就能看见整个港口。']
    ];
    const ranks = ['大熊猫雪地爬树太可爱了','坐着火车看雪是什么体验','用字符做游戏能有多酷','冬日限定的第一缕晨光','冰岛马在夕阳下奔跑','藏在百年铁路桥下的市集','雪中定格一只白腰朱顶雀','山脊线被朝阳染成粉色','海边小镇入夜有多美','新手拍雪景有哪些技巧','低温下跑步该注意什么','城市里的候鸟观测日记'];
    const topics = ['冷空气南下','山谷列车穿越林海雪原','大熊猫雪中同框','冬日海边的蓝调时刻','一起去看日照金山','北大西洋的冰岛马','记录身边的小美好'];
    const period = topics.reduce((n,word)=>n+word.length*14+54,0);
    const modes = [
      ['寒潮来袭，多地气温骤降','寒潮','-6°C',0,'#247ec3'],
      ['大风蓝色预警，阵风可达八级','大风','3°C',780,'#168978'],
      ['云散天晴，周末迎来暖阳','晴','12°C',0,'#dd8316'],
      ['冷空气再度南下，大风降温','大风','1°C',-780,'#168978']
    ];
    const cols=[40,332,624], tops=[410,454,383], open=[0,0,0], expanded=[false,false,false];
    let index=0, timer=0, cleared=false, offset=0;
    const top=i=>tops[i]-open[i]*95;
    function weather(g) {
      g.ice=index===0 && !cleared;
      g.wind=cleared?0:modes[index][3];
    }
    function refresh(g) {
      index=(index+1)%4; timer=0; cleared=false; offset=(offset+2)%ranks.length;
      weather(g);
    }
    function collect(g) {
      if(cleared) return;
      cleared=true; weather(g); g.sound(810); g.fx(865,511,red,22);
    }
    function card(g,i,x,y,h) {
      const [n,a,b,author,comments,...lines] = stories[i];
      const isLower=i>=3, more=isLower?open[i-3]*95:0;
      const imgH=h-89-more;
      box(x,y,272,h,7,white);
      photo(g,n,x,y,272,imgH);
      left(a,x+2,y+imgH+20,17,'#222',600,268);
      left(b,x+2,y+imgH+43,17,'#222',600);
      if(more) clip(x,y+imgH+58,272,more,()=>{
        lines.forEach((s,j)=>left(s,x+2,y+imgH+76+24*j,14,'#535963',400,264));
      });
      left(author+'   '+comments+'评论   '+(1+i)+'小时前',x+2,y+h-15,12,'#92959b');
      if(isLower&&!expanded[i-3]){
        box(x+189,y+h-27,83,24,5,'#fff3f3');
        left('展开全文',x+197,y+h-15,13,red,600);
        icon('down',x+260,y+h-15,14,red);
      } else icon('close',x+261,y+h-15,15,'#a4a7aa');
    }
    function atmosphere(g) {
      if(g.ice) {
        for(const {x,y,w} of g.platforms) {
          line(x,y,x+w,y,'#7fdcfa',3);
          for(let i=8;i<w-6;i+=31) {
            at(x+i,y,1,()=>path('M-4 0L0 9L4 0Z','#b2ebf6ce'));
          }
        }
        box(0,624,1280,6,0,'#71caef');
        for(let i=0;i<98;i++) {
          const y=(i*191+g.t*(42+i%9*5))%625;
          dot((i*217+g.t*17+Math.sin(y*.025+i)*14)%1280,y,i%3*.65+1,'#a9dcf8bd');
        }
      } else if(g.wind) {
        for(let i=0;i<35;i++) {
          const y=96+(i*179)%512;
          const u=(i*227+g.t*(380+i%8*25))%1430;
          const x=g.wind>0?u:1280-u, dx=Math.sign(g.wind)*(50+i%8*13);
          line(x-dx,y+4,x,y,fade(x-dx,y,x,y,'#aadbd900','#54b8ba95'),2);
        }
      }
    }
    return {
      init(g){g.accent=red; weather(g);},
      build(g){
        cols.forEach((x,i)=>{
          g.platform('lead-'+i,x,177,272);
          g.platform('story-'+i,x,top(i),272);
          g.platform('caption-'+i,x,521-open[i]*95,272);
          if(!expanded[i]) g.button('expand-'+i,x+186,577,89,34,()=>{
            if(expanded[i]) return;
            expanded[i]=true; g.sound(446); g.fx(x+225,593,red,16);
          });
        });
        [166,291,411,531].forEach((y,i)=>g.platform('ranking-'+i,938,y,298));
        g.button('refresh-weather',1145,168,94,43,refresh);
        if(!cleared) g.button('debunk',830,477,70,70,collect);
      },
      tick(g,dt){
        timer+=dt;
        if(timer>=6.4) refresh(g);
        for(let i=0;i<3;i++) if(expanded[i]) open[i]=Math.min(1,open[i]+dt*4.6);
        if(!cleared&&Math.abs(g.p.x-865)<45&&Math.abs(g.p.y-540)<58) collect(g);
      },
      draw(g){
        const [headline,condition,temp,,tint]=modes[index];
        box(0,0,1280,660,0,white);
        box(0,0,1280,91,0,'#101826');
        g.image('earth.mp4',0,0,1280,91);
        if(!g.image('toutiao.png',287,18,164,55)) label('今日头条',369,46,32,white,'center',900);
        box(475,22,533,47,24,white);
        left(headline,500,46,15,'#8b8d93');
        icon('search',976,46,26,'#27282c');
        left('杭州',40,44,15,white,500);
        icon('down',81,44,14,white);
        label(['❄','≋','☀','≋'][index],109,44,21,white);
        left(condition+'  '+temp,129,44,14,white);
        icon('pencil',1122,44,18,white);left('发布作品',1140,44,15,white,500);
        icon('down',1218,44,15,white);
        flame(51,112,red);left('实时热搜',69,112,15,red,700);
        box(145,101,42,22,4,cleared?red:tint);
        label(cleared?'辟谣':condition,166,112,13,white,'center',700);
        left(headline,200,112,14,ink,600,200);
        line(414,105,414,119,'#ddd');
        carousel(topics,435,112,806,(g.t*43)%period);
        line(38,132,1242,132,'#eee');
        ['关注','推荐','杭州','热点','视频','财经','科技','体育','国际','娱乐','社会','更多'].forEach((w,i)=>{
          const x=43+i*73;
          left(w,x,153,17,i===1?red:'#333',i===1?700:500);
          if(i===1)box(x+2,168,30,3,1.5,red);
          if(i===2||i===11)icon('down',x+46,153,14,'#444');
        });
        cols.forEach((x,i)=>{
          if(open[i]>=1) photo(g,stories[i][0],x,177,272,top(i)-188);
          else clip(x,177,272,top(i)-188,()=>card(g,i,x,177,tops[i]-190));
          card(g,i+3,x,top(i),610-top(i));
        });
        box(926,164,316,447,10,'#f8f9fa');
        flame(955,188,red);left('头条热榜',974,188,19,'#242424',700);
        icon('reload',1164,188,15,grey);left('换一换',1178,188,13,grey);
        line(943,211,1226,211,'#e6e8eb');
        for(let i=0;i<10;i++) {
          const y=231+i*40;
          label(''+(i+1),954,y,17,[red,'#fa722a','#f3a321'][i]||'#9b9fa4','center',700);
          const name=i===0?headline:ranks[(offset+i-1)%ranks.length];
          left(name,975,y,15,'#262626',i===0?600:400,219);
          if([0,1,4,6].includes(i)){
            box(1205,y-9,18,18,4,i===0||i===4?red:'#ff9030');
            label(i===0||i===4?'热':'新',1214,y,12,white,'center',600);
          }
          if(i%3===1) line(943,y+20,1226,y+20,'#e7e8eb');
        }
        box(0,624,1280,36,0,'#f6f7f8'); line(0,624,1280,624,'#dcdfe3',2);
        left('今日头条   ·   你关心的，才是头条',40,642,12,grey);
        right('关于头条     用户协议     隐私政策     帮助中心',1240,642,12,grey);
        atmosphere(g);
        if(!cleared) at(865,510+3*Math.sin(g.t*4),1,()=>{
          c.rotate(-.19); dot(0,0,31,'#fffef7'); box(-29,-29,58,58,29,null,red,2);
          box(-26,-26,52,52,26,null,red,1);
          label('★',0,-16,10,red);label('辟谣',0,1,19,red,'center',900);
          line(-16,14,16,14,red,2);
        });
      },
      status(){return {weather:modes[index][1],cleared,expanded:[...expanded],storyY:cols.map((_,i)=>top(i))};},
      leave(g){g.ice=false;g.wind=0;}
    };
  });

  // Model-space axes: length, height above the track, lateral offset.
  // The same geometry is reused for the orbit view and the moving test car.
  const paints=[
    ['#ebfcff','#b3f3fc','#5ad6e9','#279bad','#146275','#0e4456'],
    ['#fff9f5','#ffd7c6','#ff7947','#e8412b','#ac241a','#6b1714'],
    ['#fcfeff','#f3f6fc','#c6cdda','#959fab','#717d8e','#3c495b']
  ];
  const glass='#1b2e3d', carbon='#131c25';
  function vehicle(cx,cy,scale,yaw,paint,spin,low=false) {
    const cos=Math.cos(yaw),sin=Math.sin(yaw), side=cos>0?1:-1, end=sin>0?1:-1;
    const pitch=low?.035:.215, elevation=Math.sqrt(1-pitch*pitch);
    const project=([x,y,z])=>{
      const depth=x*sin+z*cos, k=scale*1440/(1440-(depth*elevation+y*pitch));
      return [cx+k*(x*cos-z*sin),cy+k*(depth*pitch-y*elevation)];
    };
    function poly(pts,color,stroke,lw) {
      c.beginPath();
      pts.forEach((p,i)=>{
        const [u,v]=project(p);
        if(i)c.lineTo(u,v); else c.moveTo(u,v);
      });
      if(color){c.closePath();c.fillStyle=color;c.fill();}
      if(stroke){c.lineWidth=lw*scale;c.strokeStyle=stroke;c.stroke();}
    }
    const edge=(a,col,lw=1)=>poly(a,null,col,lw);
    const across=(x,y,w)=>[[x,y,-w],[x,y,w]];
    const quad=(x,y,w,X,Y,W,col)=>poly([...across(x,y,w),[X,Y,W],[X,Y,-W]],col);
    const S=([x,y,z=96])=>[x,y,z*side];
    const flank=(pts,col)=>poly(pts.map(S),col);
    const trim=(pts,col,w=1)=>edge(pts.map(S),col,w);
    const [shine,light,mid,base,shadow,deep]=paints[paint];
    const tint=fade(cx,cy-163*scale,cx,cy,light,mid,base,shadow);
    const windowTint=fade(cx,cy-130*scale,cx,cy-50*scale,'#7b94ae','#2e465e','#152431');
    function wheel(x,face,full) {
      const rim=(r,a,z)=>[x+r*Math.cos(a),35+r*Math.sin(a),z*face];
      const disk=(r,z,color,n=32)=>poly(Array.from({length:n},(_,i)=>rim(r,Math.PI*i*2/n,z)),color);
      const center=project(rim(0,0,96)), f=face*cos*1440-96;
      if(full)disk(39,96,carbon);
      // A strip between the two rims gives each tyre its actual depth.
      const bearing=Math.atan2(-pitch,sin-x/1440);
      if(!full) for(let i=0;i<14;i++){
        const a=bearing-Math.PI/2+Math.PI*i/14,b=a+Math.PI/14;
        poly([rim(35,a,70),rim(35,b,70),rim(35,b,96),rim(35,a,96)],'#18212a','#18212a',.8);
      }
      if(!full||f<0)return;
      disk(35,97,'#10151c');disk(32,97,'#24282e');disk(29,97,'#101820');
      disk(26,98,'#bfc8d1');disk(24,98,'#131921');
      if(low&&Math.abs(cos)<.2)return;
      disk(19,98,'#4d555f');
      poly([rim(21,2.4,98),rim(20,3.82,98),rim(12,3.9,98),rim(12,2.4,98)],'#f0a128');
      for(let i=0;i<10;i++){
        const a=spin+i*.628319;
        poly([rim(6,a-.15,99),rim(25,a+.06,99),rim(25,a+.22,99),rim(11,a+.15,99),rim(6,a+.5,99)],i%2?'#85909a':'#e1e6ed');
      }
      disk(7,100,'#d0d4db',15);disk(5,100,'#17222b',12);
      dot(center[0],center[1],1.3*scale,white);
    }
    const sections=[
      [-227,83,76,74,81],[-192,95,84,81,87],[-154,96,88,83,94],
      [-98,96,88,74,126],[-62,96,88,71,137],[5,96,87,70,138],
      [35,96,86,70,131],[111,96,83,82,88],[157,96,80,85,84],
      [210,91,69,78,75],[229,78,58,74,61]
    ];
    const ends=[[-227,83,76],[229,78,58]];
    for(const x of [-150,151])for(const face of [-1,1])wheel(x,face,false);
    quad(-227,19,82,229,19,77,carbon);
    function fascia() {
      const [fx,fw,fh]=ends[end>0?1:0];
      quad(fx,18,fw,fx,fh,fw,tint);
      quad(fx,17,fw,fx,23,fw,carbon);
      if(end>0){
        quad(230,22,72,230,36,53,carbon);
        for(let j=0;j<4;j++)edge([[231,25+j*3,-55+j*3],[231,25+j*3,55-j*3]],'#40505a',.9);
        for(const z of [-1,1]){
          poly([[230,53,77*z],[231,43,57*z],[231,43,39*z],[230,54,46*z]],glass);
          edge([[231,52,76*z],[231,47,45*z]],'#f4ffff',3);
          poly([[230,40,75*z],[231,40,65*z],[231,26,69*z]],carbon);
        }
        quad(232,27,17,232,37,17,'#eff2f5');
        quad(233,29,14,233,35,14,'#151d24');
      } else {
        quad(-228,52,83,-228,63,83,carbon);
        edge([[-229,59,-83],[-229,59,83]],'#ff3242',4);
        quad(-228,32,19,-228,43,19,'#e5e8e9');
        quad(-228,18,79,-228,25,79,carbon);
        quad(-232,79,82,-222,83,81,deep);
      }
    }
    if(Math.abs(cos)>.44)fascia();
    const shoulder=sections.map(([x,w,y])=>[x,y,w]);
    flank([...shoulder,[229,18,78],[207,17,92],[-209,17,93],[-227,18,83]],tint);
    flank([[-227,18,83],[-190,16],[-125,15],[136,15],[217,19,90],[229,22,78],[216,24,88],[120,20],[-139,21],[-212,26,90]],carbon);
    flank([[-210,76,90],[-119,80],[74,79],[181,74],[116,66],[46,69],[-84,72]],'#ffffff40');
    flank([[-119,35],[-51,32],[132,43],[114,21],[-120,21]],'#071c3730');
    trim([[-205,74,91],[-134,78],[-30,78],[107,76],[179,72]],light,1.1);
    trim([[-119,25],[-52,27],[106,38]],mid,1.2);
    trim([[-127,88],[-114,72],[-106,42],[-91,25],[89,25],[102,45],[104,82]],deep,.85);
    trim([[-22,87],[-21,63],[-18,25]],deep,.9);
    for(const x of [-94,-5]){
      trim([[x,69],[x+17,69]],deep,2.3);trim([[x,70],[x+17,70]],shine,.8);
    }
    flank([[197,69,92],[211,68,91],[229,57,78],[229,49,78],[212,55,90]],carbon);
    trim([[201,67,93],[216,60,89],[229,54,78]],white,2);
    flank([[-227,65,83],[-199,69,94],[-210,60,90],[-227,53,83]],'#da203c');
    trim([[-227,60,83],[-205,64,93]],'#ff907b',1.8);
    if(Math.abs(cos)<=.44)fascia();
    for(let j=0;j<sections.length-1;j++){
      const i=end>0?j:sections.length-2-j;
      const [x,w,h,W,H]=sections[i], [u,v,k,V,K]=sections[i+1];
      const p=[x,h,-w*side], q=[u,k,-v*side], a=[x,H,-W*side], b=[u,K,-V*side];
      const isGlass=i>=2&&i<=6;
      const col=isGlass?windowTint:(i===0||i===9?mid:light);
      // Far window, roof strip, near window. Keep the hood continuous at oblique angles.
      poly([p,a,b,q],col,col,.8);
      const roof=i===6||i===2||i===3?windowTint:i===4||i===5?'#202e40':i===9?mid:light;
      poly([...across(x,H,W),[u,K,V],[u,K,-V]],roof,roof,.9);
      const pane=[[x,h,w],[x,H,W],[u,K,V],[u,k,v]];
      flank(pane,col);trim([pane[1],pane[2]],isGlass?base:shine,2);
      if(isGlass)trim([pane[0],pane[3]],carbon,2.8);
    }
    if(Math.abs(cos)>.32){
      flank([[-151,90,94],[-96,126,74],[-89,127,74],[-116,89,96]],base);
      flank([[-32,137,71],[-23,137,71],[-16,87],[-26,87]],carbon);
      flank([[29,132,71],[38,129,70],[111,83,96],[96,84,96]],deep);
      trim([[-110,114,79],[-63,133,72],[7,134,71],[31,128,71],[95,86,94]],'#eff7ffba',1.8);
    }
    if(sin>-.23) {
      for(const z of [-1,1]){
        edge([[117,88,57*z],[157,85,59*z],[210,76,51*z],[223,66,44*z]],shine,1.4);
        edge([[33,132,68*z],[111,88,81*z]],base,4);
      }
      poly([[43,126,-58],[52,122,-18],[99,95,-39],[87,102,-66]],'#eef5ff1c');
      quad(181,81,6,190,79,4,carbon);
    }
    const mirror=z=>{
      const points=arr=>arr.map(([x,y,w])=>[x,y,w*z]);
      poly(points([[79,86,94],[82,96,103],[104,99,109],[107,92,110],[99,87,107],[87,88,103]]),deep);
      poly(points([[80,96,103],[90,102,110],[104,100,109],[107,94,110],[90,94,110]]),mid);
    };
    if(Math.abs(cos)>.24||end>0) mirror(side);
    if(Math.abs(cos)<.13&&end>0)mirror(-side);
    if(Math.abs(cos)>.075)for(const x of [-150,151])wheel(x,side,true);
  }

  routeStage(2, () => {
    const amber='#ffbe00', blue='#3c7eff';
    const models=[
      {name:'后驱版',values:[299,5.28,21.59],paint:0},
      {name:'四驱 Max 版',values:[673,2.78,29.99],paint:1},
      {name:'长续航 Pro 版',values:[299,5.70,24.59],paint:2}
    ];
    const params=['最大马力 (Ps)','百公里加速 (s)','指导价 (万元)'];
    const maximum=[760,6.3,34], rows=[427,494,561];
    const barsX=[263,751], baseWidths=[445,445];
    let selected=0, paint=0, angle=.51, rotating=true, change=1, swapped=false;
    let elapsed=0, pass=0, jumped=false, victim=new Set();
    let from=[...models[0].values,...models[1].values];
    const rival=()=> (selected+1)%models.length;
    const model=j=>models[j?rival():selected];
    const dir=()=>pass%2?-1:1;
    const carX=()=>dir()>0?-141+(elapsed-3.8)*750:1421-(elapsed-3.8)*750;
    const driving=()=>elapsed>=3.8;
    const warning=()=>elapsed>=2.35&&!driving();
    function piston(i,j) {
      const t=clamp(change*1.36-i*.18,0,1);
      const ease=t*t*(3-2*t);
      const number=from[i*2+j]*(1-ease)+model(j).values[i]*ease;
      const lift=Math.sin(t*Math.PI)*(j===0?52:37);
      const width=baseWidths[j]*number/maximum[i]+lift*(i%2?-1.6:.55);
      return {x:barsX[j],y:rows[i]-lift,w:width,num:number,h:25+lift};
    }
    function select(g,n) {
      if(n===selected||change<.8)return;
      from=rows.flatMap((_,i)=>[piston(i,0).num,piston(i,1).num]);
      selected=n; paint=model(0).paint; change=0; swapped=false;
      g.sound(363);
    }
    function collision(g,a) {
      const front=(a.x-carX())*dir();
      if(a===g.p&&!jumped&&a.on==='test-roof'){
        jumped=true; a.on=null; a.vy=-1040; g.fx(a.x,a.y,amber,16); g.sound(770);
      } else if(front>65&&front<126&&a.y>580&&!victim.has(a)){
        victim.add(a); g.hit(a,a===g.e?5:2,dir()*670,-480);
        g.fx(a.x,a.y-20,'#ff833f',25); g.shake=.16;
      }
    }
    function studio(g) {
      box(0,65,1280,274,0,fade(0,65,0,339,'#e3e8f0','#f4f6fa','#d8dee6'));
      box(0,65,1280,274,0,fade(0,0,1280,0,'#ffffff33','#ffffff00','#ffffff8a'));
      const ellipse=(y,rx,ry,fill,stroke,width=1)=>{
        c.beginPath(); c.ellipse(632,y,rx,ry,0,0,Math.PI*2);
        if(fill){c.fillStyle=fill;c.fill();}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
      };
      ellipse(262,337,61,'#b4bfca');
      ellipse(255,337,62,fade(0,194,0,316,'#cdd4df','#f9fafd','#e7eaef'),white,1.8);
      ellipse(255,314,54,null,'#c5cdd8');
      for(let j=0;j<56;j++){
        const u=j*Math.PI/28+angle;
        line(632+315*Math.cos(u),255+54*Math.sin(u),632+324*Math.cos(u),255+56*Math.sin(u),'#a3adbb',1.2);
      }
      const rx=90+Math.abs(Math.cos(angle))*137;
      for(let k=0;k<12;k++)ellipse(254,rx*(1.18-k*.031),36-k*1.6,'#0b172d0b');
      vehicle(632,250,.98,angle,paint,0);
      left('小米汽车  /  小米SU7  /  车型对比',52,92,13,'#6b7484');
      left('小米SU7',51,139,34,'#151d2b',800);
      left('中大型车    纯电动',52,175,15,'#525c6d');
      left('厂商指导价',52,223,14,'#677286');
      left(model(0).values[2].toFixed(2),50,260,35,'#eb5225',800);
      left('万',142,264,18,'#eb5225',700);
      left('在售车型',1007,102,16,ink,700);
      models.forEach((m,i)=>{
        const y=124+i*39, active=i===selected;
        box(1007,y,215,32,4,active?'#fff6d6':'#ffffffb8',active?amber:'#d5dbe3',active?1.6:1);
        left(m.name,1020,y+17,14,ink,active?700:500);
        right(m.values[2].toFixed(2)+'万',1208,y+17,14,active?'#d8511f':'#596376',600);
      });
      left('车身颜色',1007,279,14,ink);
      paints.forEach((p,i)=>{
        dot(1094+41*i,279,15,paint===i?amber:'#c3ccd7');
        dot(1094+41*i,279,13,white);
        dot(1094+41*i,279,11,fade(0,268,0,290,p[1],p[2],p[4]));
      });
      box(574,300,116,29,15,'#273340e8');
      icon('reload',594,314,16,white);
      label('360°',631,315,15,white,'center',700);
      if(rotating){box(664,309,3,11,0,white);box(670,309,3,11,0,white);}
      else path('M664 308L674 314L664 320Z',white);
    }
    function table(g) {
      box(0,339,1280,285,0,white);
      box(52,352,6,23,0,amber);
      left('车型参数对比',70,364,21,ink,700);
      for(let j=0;j<2;j++){
        const x=barsX[j];
        dot(x+6,364,5,j?blue:amber);
        left('小米SU7  '+model(j).name,x+20,364,17,ink,700);
      }
      box(1093,346,135,36,4,amber);icon('reload',1117,364,17,ink);
      left('切换车型',1134,364,15,ink,700);
      box(51,390,180,218,0,'#f6f8fb');
      for(const x of [51,231,719,1228])line(x,390,x,608,'#e5e8ee');
      for(const y of [390,460,527,608])line(51,y,1228,y,'#e6e9ed');
      rows.forEach((y,i)=>{
        left(params[i],72,y,16,'#31394a',600);
        for(let j=0;j<2;j++){
          const {x,y:top,w,h,num}=piston(i,j);
          box(x,y-1,424,25,3,'#f1f4f8');
          box(x,top-1,w,h,3,j?'#c5ddff':'#ffe49a');
          box(x,top-1,w,5,2,j?blue:amber);
          line(x+w-2,top+1,x+w-2,top+h-2,j?blue:amber,3);
          left(num.toFixed(i?2:0),x,y-15,16,'#233045',700);
        }
      });
      if(warning()){
        const a=.56+.32*Math.sin(elapsed*21);
        box(0,575,1280,49,0,'#ffede8cf');
        line(0,619,1280,619,'#ff4a31',3);
        c.save();c.globalAlpha=a;
        for(let i=0;i<31;i++) at((i*46+elapsed*220*dir())%1426-56,598,1,()=>{
          c.scale(dir(),1);path('M-9 -12L6 0L-9 12H-2L13 0L-2 -12Z','#f04326');
        });
        c.restore();
        box(521,577,238,42,5,'#df3d21');
        label('碰撞测试   '+(3.8-elapsed).toFixed(1)+' s',640,599,20,white,'center',700);
      }
      if(driving()){
        const x=carX();
        at(x,624,1,()=>{
          c.scale(dir(),1);
          for(let i=0;i<6;i++)line(-235+i*18,-15-i*6,-66,-15-i*6,'#fc5d2655',2);
          box(-109,-3,218,6,3,'#17223035');
          vehicle(0,-2,.47,0,1,elapsed*-20,true);
        });
      }
    }
    return {
      init(g){g.accent=amber;},
      build(g){
        g.platform('podium',320,309,624);
        g.platform('showroom',51,339,1177);
        // Keep the upper ledges on the projected silhouette as the studio rotates.
        const cs=Math.cos(angle), sn=Math.sin(angle);
        const roofWidth=119*Math.abs(cs)+131*Math.abs(sn);
        g.platform('display-roof',632-24*cs-roofWidth/2,107-3*sn,roofWidth);
        if(sn>-.12){
          const hoodWidth=96*Math.abs(cs)+139*Math.abs(sn);
          g.platform('display-hood',632+161*cs-hoodWidth/2,167+24*sn,hoodWidth);
        }
        if(sn<.12){
          const trunkWidth=75*Math.abs(cs)+129*Math.abs(sn);
          g.platform('display-trunk',632-190*cs-trunkWidth/2,165-27*sn,trunkWidth);
        }
        g.platform('trim',1007,240,215);
        g.platform('trim-top',1007,124,215);
        g.platform('price',50,223,176);
        rows.forEach((v,i)=>{
          for(let j=0;j<2;j++) {
            const b=piston(i,j);
            g.platform('piston-'+i+'-'+j,b.x,b.y,b.w);
          }
        });
        g.button('compare',1086,343,149,42,()=>select(g,rival()));
        models.forEach((m,i)=>g.button('trim-'+i,1007,124+39*i,215,32,()=>select(g,i)));
        paints.forEach((p,i)=>g.button('paint-'+i,1078+i*41,263,33,33,()=>{paint=i;}));
        g.button('rotate',573,297,120,35,()=>{rotating=!rotating;});
        if(driving())g.platform('test-roof',carX()-66,558,107);
      },
      tick(g,dt){
        if(rotating)angle+=dt*.34;
        if(change<1){
          change=Math.min(change+dt*1.25,1);
          for(const a of [g.p,g.e]){
            if(change<.34&&a.on&&a.on.startsWith('piston-')){
              a.on=null;a.vy=-805;g.fx(a.x,a.y,amber,11);
            }
          }
          if(!swapped&&change>=.43){
            swapped=true;
            for(let i=0;i<3;i++)for(let j=0;j<2;j++) {
              const b=piston(i,j);
              for(const a of [g.e,g.p])if(a.x>b.x&&a.x<b.x+b.w&&a.y>=b.y-6&&a.y<=b.y+b.h+36){
                g.hit(a,a===g.e?3:1,210,-650);
              }
            }
          }
        }
        const before=elapsed;
        if(driving()){collision(g,g.p);collision(g,g.e);}
        elapsed+=dt;
        if(before<2.35&&elapsed>=2.35)g.sound(224);
        if(before<3.8&&driving())g.sound(105);
        if(elapsed>5.9){elapsed=0;pass++;jumped=false;victim.clear();}
      },
      draw(g){
        box(0,0,1280,660,0,white);
        box(50,13,41,40,10,amber);
        at(70,33,1,()=>{
          path('M-14 7C-16-13 12-16 14 2L9 3C6-9-10-6-9 7ZM-4 6L10-5L3 8Z','#121415');
          dot(-1,6,3,'#121415');
        });
        left('懂车帝',98,34,27,'#131519',900);
        ['首页','选车','车型对比','车友圈','二手车','排行榜'].forEach((s,i)=>{
          const x=[225,294,363,466,555,646][i];left(s,x,34,16,ink,i===2?700:500);
          if(i===2)box(x,54,64,4,2,amber);
        });
        box(775,14,352,38,5,white,amber,2);left('小米SU7',790,34,15,'#494e5e');
        box(1050,14,77,38,4,amber);label('搜索',1088,34,16,ink,'center',700);
        left('杭州',1170,34,15,ink,600);icon('down',1213,34,16,ink);
        studio(g);table(g);
        box(0,624,1280,36,0,'#242a36');line(0,624,1280,624,amber,2);
        left('懂车帝实测',53,643,14,amber,700);
        left('加速测试     ·     制动距离     ·     碰撞测试',161,643,13,white);
        right(warning()?'制动预警':driving()?'试驾中   /   120 km/h':'试车场   /   准备就绪',1228,643,14,warning()?'#ff805e':white,600);
      },
      status(){return {selected,rival:rival(),rotating,angle,change,paint,warning:warning(),car:driving()?carX():null,dir:dir(),jumped};}
    };
  });

  routeStage(3, () => {
    const coral='#fe3358', charcoal='#151619';
    const X=40,Y=78,W=816,H=459;
    const speeds=[.5,1,1.5,2], comments=[
      ['这就是我们的星球！',148,92,77,174],
      ['这画质也太清晰了吧',221,658,90,176],
      ['前方高能！！！',289,394,67,143],
      ['打卡  杭州  +1',362,582,123,137],
      ['每一帧都是壁纸',406,201,80,148],
      ['一起看日出吧',182,518,84,135],
      ['屏幕前的你也看到了吗',327,8,106,213],
      ['这段值得循环十次',255,671,95,164]
    ];
    const flowerComments=['一场花瓣上的雨','这也太治愈了','高能时刻！！','微距镜头太美了','水滴里有另一朵花','好像一颗钻石','这颜色也太好看了吧','春天的味道'];
    const recs=[
      [2,'雪国列车穿越山谷','沿途纪事','04:10','26.8万'],
      [0,'滚滚的雪地日记','山野影像','08:42','83.6万'],
      [6,'在冰岛，追着风奔跑','自然笔记','12:20','10.9万'],
      [1,'蓝调时刻的渔港','海岸线','03:54','5.3万'],
      [4,'冬夜的山谷亮起灯','城市画报','05:31','11.2万'],
      [3,'日照金山有多震撼','远山来信','06:24','8.4万']
    ];
    const peaks=[204,473,742],rail=482;
    let phase=0,offset=0,cool=0,active=-1,flow=0;
    function danmaku(emit) {
      for(let i=0;i<(phase?8:5);i++){
        const [text,y,start,v,w]=comments[i];
        const x=X+W+30-((W-start+30+flow*v)%(W+w+115));
        const x1=Math.max(X,x), x2=Math.min(X+W,x+w);
        if(x2>x1) emit(i,x,y,w,x1,x2,phase?flowerComments[i]:text);
      }
    }
    function peak(g,i) {
      if(cool>0)return;
      phase=1-phase; cool=1.25;active=i;
      offset=(peaks[i]-X-19)/(W-38);
      g.clearShots();g.e.lock=Math.max(g.e.lock,1.1);
      g.fx(peaks[i],rail,coral,32);g.sound(812);
    }
    function waveform() {
      const start=X+19,width=W-38;
      for(let i=0;i<=width;i+=4) {
        const x=start+i;
        const d=Math.min(...peaks.map(p=>Math.abs(p-x)));
        const h=(3+Math.sin(i*.17)**2*4+Math.cos(i*.12)**2*3)
          +(d<37?(37-d)*(.81+Math.sin(i*4)**2*.38):0);
        box(x,rail-h,3,h,1.5,d<17?(cool>0?'#f5abae':coral):i<width*offset?'#ff6d82a0':'#ffffff4f');
      }
      box(start,rail,width,4,2,'#ffffff72');
      box(start,rail,width*offset,4,2,coral);
      dot(start+width*offset,rail+2,6,white);
      peaks.forEach((x,i)=>{
        at(x,rail-47,1,()=>path('M0 -5L5 0 0 5 -5 0Z',i===active?white:coral));
      });
    }
    function time(seconds) {
      return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(Math.floor(seconds%60)).padStart(2,'0');
    }
    function controls(g) {
      box(X,Y+H-150,W,150,0,fade(0,Y+H-150,0,Y+H,'#0000','#0006','#000e'));
      waveform();
      box(62,503,4,16,1,white);box(70,503,4,16,1,white);
      path('M100 503L112 511L100 519ZM113 503H116V519H113Z',white);
      left(time(offset*328)+'  /  05:28',139,511,13,white,500);
      label('弹',503,511,15,white,'center',600);
      box(488,501,27,20,4,null,white,1.4);
      box(517,499,6,6,3,coral);
      path('M545 507H550L557 501V521L550 515H545ZM562 506Q567 511 562 516M566 502Q575 511 566 520',null,white,1.8);
      label('超清 1080P',644,512,14,white,'center',600);
      box(722,503,22,16,1,null,white,1.8);box(732,510,9,6,1,white);
      path('M777 507V502H772M762 507V502H767M762 515V520H767M772 520H777V515M817 508V502H823M828 502H834V508M817 514V520H823M828 520H834V514',null,white,2);
      box(X,537,W,55,0,'#202126');
      box(57,547,327,34,6,'#34353a');
      left('发个友善的弹幕吧',73,565,14,'#b4b5bc');
      line(306,554,306,574,'#535558');
      label('发送',345,565,14,'#dddfe8','center',500);
      left('倍速',445,565,15,'#c1c2c7');
      speeds.forEach((s,i)=>{
        const x=489+i*89, chosen=s===g.speed;
        box(x,547,80,35,6,chosen?coral:'#33343a');
        label(s.toFixed(1)+'x',x+40,565,17,white,'center',chosen?700:500);
      });
    }
    function recommend(g) {
      left('相关推荐',888,97,20,ink,700);
      right('自动连播',1188,97,14,'#575a61');
      box(1198,87,39,21,12,coral);dot(1226,97,8,white);
      recs.forEach(([n,title,author,dur,plays],i)=>{
        const x=888+i%2*183, y=129+Math.floor(i/2)*158;
        photo(g,n,x,y,167,94,7);
        box(x,y+61,167,33,[0,0,7,7],fade(0,y+61,0,y+94,'#0000','#000a'));
        at(x+10,y+80,1,()=>path('M0 -5L8 0 0 5Z',null,white,1.1));
        left(plays,x+24,y+80,12,white);
        right(dur,x+158,y+80,12,white,500);
        left(title,x,y+112,15,ink,600,167);left(author,x,y+135,13,grey);
      });
    }
    return {
      init(g){g.accent=coral;g.dark=true;},
      build(g){
        g.platform('player',X,537,W);
        g.platform('timeline',X+18,rail,W-36);
        for(let i=0;i<6;i++)g.platform('recommend-'+i,888+i%2*183,129+Math.floor(i/2)*158,167);
        danmaku((i,x,y,w,x1,x2)=>{
          if(x2-x1>9)g.platform('comment-'+i,x1,y,x2-x1,25,{block:true});
        });
        speeds.forEach((s,i)=>g.button('speed-'+s,489+i*89,545,80,40,()=>{
          g.speed=s; g.sound(320+s*180);g.fx(529+i*89,564,coral,10);
        }));
        if(cool<=0)peaks.forEach((x,i)=>g.button('peak-'+i,x-27,rail-55,54,61,()=>peak(g,i)));
      },
      tick(g,dt){
        offset=(offset+dt/328)%1;
        cool=Math.max(0,cool-dt);
        flow+=dt*(phase?1.36:1);
      },
      draw(g){
        box(0,0,1280,660,0,white);
        line(0,61,1280,61,'#e7e8ed');
        at(61,31,1,()=>{
          path('M-14-16C-5-21 13-14 19-3Q23 6 10 12C-8 22-18 17-19 5Q-21-11-14-16Z',coral);
          path('M-16-12Q-2-16 10-6Q21 1 6 9Q-10 19-17 9Q-12 22 7 14Q22 7 20-1Q15-15-7-18Z','#ff6935');
          path('M-5-8L8 0 -5 8Z',white);
        });
        left('西瓜视频',89,33,24,charcoal,900);
        ['首页','电影','电视剧','综艺','少儿'].forEach((s,i)=>left(s,[224,281,339,413,469][i],32,16,i===0?coral:'#353539',i===0?700:500));
        box(556,12,426,38,7,'#f4f5f8');
        left('自然纪录片   4K',576,32,14,'#92949d');line(892,21,892,42,'#d5d6dc');
        icon('search',916,32,19,ink);left('搜索',934,32,15,ink,600);
        at(1038,31,1,()=>{box(-9,-9,18,18,9,null,ink,1.6);path('M0-6V0L4 3',null,ink,1.6);});
        left('观看历史',1056,32,14,ink,500);
        box(1151,14,88,35,6,coral);icon('plus',1172,32,19,white);left('发布',1188,32,15,white,600);
        box(X,Y,W,H,0,'#111821');
        g.image(phase?'flower.mp4':'earth.mp4',X,Y,W,H);
        box(X,Y,W,H,0,phase?'#1a0d1d50':'#02040d0d');
        box(X,Y,W,69,0,fade(0,Y,0,Y+69,'#000b','#0000'));
        left(phase?'微距自然  ·  一场藏在花瓣里的雨':'蓝色星球  ·  从太空俯瞰地球的晨昏线',62,106,17,white,600);
        right(phase?'02  /  微观世界':'01  /  宇宙视角',831,105,14,'#ffffffe0',600);
        clip(X,Y,W,H,()=>{
          danmaku((i,x,y,w,x1,x2,t)=>{
            const hot=i===2||(phase&&i===5);
            const color=hot?'#ffe076':i%3===1?'#adedff':white;
            box(x,y,w,26,6,hot?'#89513099':'#0b102454');
            line(x+3,y,x+w-3,y,hot?'#ffcc4a':'#d9f8ff8a',1.8);
            c.save();c.shadowColor='#000';c.shadowBlur=3;c.shadowOffsetY=1;
            label(t,x+w/2,y+14,17,color,'center',700,sans,w-12);c.restore();
          });
        });
        controls(g);recommend(g);
        left(phase?'凑近一点，听见春天的声音':'离地面越来越远，天边慢慢亮了起来',40,609,18,ink,700);
        right('12.8 万次播放    ·    1,425 条弹幕',855,609,13,grey);
        line(0,624,1280,624,'#e5e6eb',2);
        photo(g,phase?5:1,41,630,24,24,12);
        left(phase?'山野的风':'看见星球',75,643,14,ink,600);
        left('＋ 关注',164,643,14,coral,600);
        right('点赞  1.2万          收藏  2,645          分享',850,643,14,'#575960');
      },
      status(g){return {phase,speed:g.speed,activePeak:active,progress:offset,comments:g.platforms.filter(p=>p.id.startsWith('comment-')).length};},
      leave(g){g.speed=1;g.dark=false;}
    };
  });
})();
