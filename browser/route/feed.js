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
        box(475,60,330,32,16,white,'#dfe3ee');
        left(headline,491,76,14,'#6e727e');
        icon('search',782,76,20,'#27282c');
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

  const paints=[
    ['#ebfcff','#b3f3fc','#5ad6e9','#279bad','#146275','#0e4456'],
    ['#fff9f5','#ffd7c6','#ff7947','#e8412b','#ac241a','#6b1714'],
    ['#fcfeff','#f3f6fc','#c6cdda','#959fab','#717d8e','#3c495b']
  ];
  routeStage('marshal', () => {
    const amber='#ffbe00', blue='#3c7eff';
    const {brand,model:carName,trims:versions,prices,colors:paintsByName}=carFleet.sport;
    const models=versions.map((name,i)=>({
      name,values:[[326,428,612][i],[5.6,4.4,3.2][i],prices[i]],paint:i
    }));
    const priceCard={x:50,y:206,w:188,h:79};
    const trims=models.map((_,i)=>({x:1007,y:124+i*39,w:215,h:32}));
    const params=['最大马力 (Ps)','百公里加速 (s)','指导价 (万元)'];
    const maximum=[740,6.3,40], rows=[427,494,561];
    const barsX=[263,751], baseWidths=[445,445];
    let selected=0, paint=0, angle=0, rotating=false, change=1, swapped=false;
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
        victim.add(a); g.hit(a,a===g.e?5:1,dir()*670,-480);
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
      const rx=90+Math.abs(Math.sin(angle-.66))*147;
      for(let k=0;k<12;k++)ellipse(254,rx*(1.18-k*.031),36-k*1.6,'#0b172d0b');
      carFleet.studio.draw(angle,paint);
      left(brand+'  /  '+carName+'  /  车型对比',52,92,13,'#6b7484');
      left(carName,51,139,30,'#151d2b',800);
      left('中大型车    纯电动',52,175,15,'#525c6d');
      const quote=priceCard;
      box(quote.x,quote.y,quote.w,quote.h,8,'#ffffffd9','#c9d2dc');
      line(quote.x+5,quote.y,quote.x+quote.w-5,quote.y,g.p.on==='price'?amber:'#92a1b2',2);
      left('厂商指导价',quote.x+13,quote.y+20,14,'#677286');
      left(model(0).values[2].toFixed(2),quote.x+12,quote.y+53,33,'#eb5225',800);
      left('万',quote.x+103,quote.y+56,18,'#eb5225',700);
      left(carFleet.sport.year,1007,102,16,ink,700);
      models.forEach((m,i)=>{
        const {x,y,w,h}=trims[i], active=i===selected;
        box(x,y,w,h,4,active?'#fff6d6':'#ffffffb8',active?amber:'#d5dbe3',active?1.6:1);
        left(m.name,1020,y+17,14,ink,active?700:500);
        right(m.values[2].toFixed(2)+'万',1208,y+17,14,active?'#d8511f':'#596376',600);
      });
      left(paintsByName[paint],1007,279,14,ink);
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
        left(carName+'  '+model(j).name,x+20,364,17,ink,700);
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
          box(x,top,w,h,3,j?'#c5ddff':'#ffe49a');
          box(x,top,w,5,2,j?blue:amber);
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
          carFleet.studio.draw(0,paint,true);
        });
      }
    }
    return {
      init(g){g.accent=amber;carFleet.studio.preload();},
      orbit(dx){rotating=false;angle+=dx*Math.PI/255;},
      idle(dt){if(rotating)angle+=dt*Math.PI/3.2;},
      build(g){
        g.platform('podium',500,312,264);
        g.platform('showroom',51,339,1177);
        carFleet.studio.platforms(g,angle);
        trims.forEach(({x,y,w,h},i)=>{
          g.platform(['trim-top','trim-middle','trim'][i],x,y,w);
          g.button('trim-'+i,x,y,w,h,()=>select(g,i));
        });
        g.platform('price',priceCard.x,priceCard.y,priceCard.w);
        rows.forEach((v,i)=>{
          for(let j=0;j<2;j++) {
            const b=piston(i,j);
            g.platform('piston-'+i+'-'+j,b.x,b.y,b.w);
          }
        });
        g.button('compare',1086,343,149,42,()=>select(g,rival()));
        paints.forEach((p,i)=>g.button('paint-'+i,1078+i*41,263,33,33,()=>{paint=i;}));
        g.button('rotate',573,297,120,35,()=>{rotating=!rotating;});
        if(driving())g.platform('test-roof',carX()-66,558,107);
      },
      tick(g,dt){
        if(rotating)angle+=dt*Math.PI/3.2;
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
          const x=[225,294,363,466,746,815][i];left(s,x,34,16,ink,i===2?700:500);
          if(i===2)box(x,54,64,4,2,amber);
        });
        left('新车资讯',891,34,15,ink,500);
        left('经销商',1002,34,15,ink,500);
        left('杭州',1170,34,15,ink,600);icon('down',1213,34,16,ink);
        studio(g);table(g);
        box(475,70,330,32,6,white,amber,2);left(carName,489,86,15,'#404653');
        box(742,70,63,32,5,amber);label('搜索',773,86,14,ink,'center',700);
        box(0,624,1280,36,0,'#242a36');line(0,624,1280,624,amber,2);
        left('懂车帝实测',53,643,14,amber,700);
        left('加速测试     ·     制动距离     ·     碰撞测试',161,643,13,white);
        right(warning()?'制动预警':driving()?'试驾中   /   120 km/h':'试车场   /   准备就绪',1228,643,14,warning()?'#ff805e':white,600);
      },
      status(){return {selected,rival:rival(),rotating,angle,frame:carFleet.studio.frame(angle),change,paint,warning:warning(),car:driving()?carX():null,dir:dir(),jumped};}
    };
  });


})();
