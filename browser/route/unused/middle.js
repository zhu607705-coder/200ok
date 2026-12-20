// Site-native arenas, chapters 4–6. All coordinates are in the page's own CSS space.
(() => {
  'use strict';
  const white = '#fff';
  function glyph(d,x,y,size,color,fill=false,lw=1.7) {
    at(x-size/2,y-size/2,size/24,()=>{
      c.lineJoin='round'; c.lineCap='round';
      path(d,fill?color:null,fill?null:color,lw);
    });
  }
  function clipRect(x,y,w,h,r,fn){
    c.save(); c.beginPath(); c.roundRect(x,y,w,h,r); c.clip(); fn(); c.restore();
  }
  function fade(x,y,x2,y2,...stops) {
    const grad=c.createLinearGradient(x,y,x2,y2);
    stops.forEach((color,i)=>grad.addColorStop(i/(stops.length-1),color));
    return grad;
  }
  function shadow(fn,blur=14,dy=4,color='#151e3824') {
    c.save(); c.shadowColor=color; c.shadowBlur=blur; c.shadowOffsetY=dy; fn(); c.restore();
  }
  function dots(x,y,color,r=1.6) {
    for(const dx of [-6,0,6]) dot(x+dx,y,r,color);
  }
  const menu='M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1';
  const heart='M12 21C8 18 1 13 1 7.6C1 1 9 0 12 5C15 0 23 1 23 7.6C23 13 16 18 12 21Z';
  const moon='M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z';
  const speech='M12 2C-1 2-2 17 6 19L5 22C9 21 22 22 22 11Q22 2 12 2Z';
  const plus='M4 12H20M12 4V20';
  const table='M3 4h18v16H3ZM3 9h18M3 14.5h18M9 9v11';
  const cal='M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4M8 14h3M8 17h6';
  const circlePerson='M4 21Q4 14 12 14Q20 14 20 21ZM16 7.5a4 4 0 1 0-8 0a4 4 0 1 0 8 0Z';
  const ease=u=>u*u*(3-2*u);
  const approach=(a,b,n)=>a+clamp(b-a,-n,n);
  const dec=(v,dt)=>Math.max(0,v-dt);

  routeStage(4,()=>{
    const serif='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';
    const red='#fa542d';
    const tones=[
      ['#ede6d5','#fff8e7','#382e24','#877c6b','#ece3ca','#fffdf7','#b47939'],
      ['#ccdbca','#e6f1e5','#273c32','#637e6c','#cddfcf','#f4faf3','#59865e'],
      ['#0c0c10','#131418','#3c3c41','#88888d','#26272d','#202127','#ffdb87']
    ];
    const rows=[
      ['光标落在纸上，洇开了一粒墨点。',22],
      ['书页轻轻抖了一下。那粒墨点长出了手脚，也跟着站了起来。',0],
      ['“你到底还要跟我多久？”',117],
      ['他在空白处写下这句话。等了半晌，纸背才传来笔尖的沙沙声。',0],
      ['“等到你写完这一章。”',63],
      ['他猛地翻过书页。背面空无一字，只有自己的影子。',0],
      ['如果影子先走了一步，谁才是跟在后面的人？',284],
      ['他抬起脚。纸上已经有了一排脚印。',16]
    ];
    const comments=['前方高能！','他真的回头了','好家伙，伏笔！','等一下，脚印是谁的？','快跑啊！！','我鸡皮疙瘩起来了'];
    const chapters=['新标签页','第二次点击','重叠视窗','纸上的脚印','上滑之后','全体成员'];
    let theme=0, paper=0, font=22, target=22, toc=false, debris=[], cd=rows.map(()=>0);
    function layout(i) {
      const [txt,n]=rows[i], x=273+2*font, y=220+i*50+(i-3)*(font-22)*.56;
      return {x,y,w:Math.min(699,font*txt.length),h:font,txt,n,gold:i===2||i===6};
    }
    function stealth(g){
      return theme===2 && ![2,6].some(i=>{
        const a=layout(i);
        return g.p.x>a.x-32 && g.p.x<a.x+a.w+32 && Math.abs(g.p.y-a.y-14)<70;
      });
    }
    function burst(g,i) {
      if(cd[i]>0) return;
      cd[i]=6.5;
      const {x,y,w}=layout(i);
      const cx=x+w+23;
      g.fx(cx,y+10,red,16);g.sound(780);
      for(let k=0;k<6;k++) {
        const dir=k%2?1:-1;
        debris.push({x:cx,y:y+10,vx:dir*(195+k*20),vy:[-155,-135,-45,5,96,125][k],
          text:comments[(i+k)%6],life:2.55,dir});
      }
    }
    function change(g,k){
      theme=k; if(k<2) paper=k;
      g.dark=theme===2; g.e.noShots=stealth(g); g.sound(g.dark?265:500);
    }
    return {
      init(g){g.accent=red;},
      build(g){
        const size=n=>{target=clamp(target+n,16,26); g.sound(320+target*10);};
        g.button('catalog',1105,122,68,67,()=>{toc=!toc;});
        g.button('font-plus',1105,194,68,53,()=>size(2));
        g.button('font-minus',1105,266,68,52,()=>size(-2));
        g.button('paper-yellow',1100,330,38,54,()=>change(g,0));
        g.button('paper-green',1138,330,39,54,()=>change(g,1));
        g.button('night',1105,394,68,69,()=>change(g,theme===2?paper:2));
        if(toc) g.button('close-catalog',12,122,202,289,()=>{toc=false;});
        rows.forEach((_,i)=>{
          const a=layout(i);
          g.platform('line-'+i,a.x,a.y,a.w,a.h,{block:true});
          if(a.n&&!cd[i]) g.button('comment-'+i,a.x+a.w-1,a.y-8,50,a.h+16,()=>burst(g,i));
        });
      },
      tick(g,dt){
        font=approach(font,target,dt*19);
        g.e.noShots=stealth(g);
        cd=cd.map(v=>dec(v,dt));
        for(const b of debris) {
          b.life-=dt;b.x+=dt*b.vx;b.y+=dt*b.vy;b.vy+=dt*38;
          for(const a of [g.e,g.p]){
            if(Math.abs(a.x-b.x)<14+7*b.text.length && Math.abs(a.y-29-b.y)<34){
              g.hit(a,a===g.e?2:1,b.dir*158,-115); g.fx(b.x,b.y,red,5); b.life=0;break;
            }
          }
        }
        debris=debris.filter(b=>b.life>0&&b.x>-80&&b.x<1360&&b.y<660);
      },
      draw(g){
        const [bg,paperFill,ink,muted,border,tools,mark]=tones[theme], dark=theme===2;
        const title=dark?'#a3a4ac':ink;
        box(0,0,1280,660,0,bg);box(0,0,1280,64,0,dark?tools:white);
        at(54,33,1,()=>{
          path('M-17 0C-15-14-5-12 0-10C15-15 22-1 15 9C6 23-22 16-17 0Z',red);
          path('M-10-9L-4-11L-9-16L0-13L6-19L5-13L13-12L4-9L6-5L-2-9L-9-6Z','#49ad5a');
          path('M-9-1Q-7 6 6 2Q12 0 9-2Q7-4 6 0M-9-2Q-11 1-7 2',null,'#fff',2.2);
        });
        label('茧灯小说网',81,34,21,title,'left',800);
        ['首页','书库','书架','作家专区','版权专区','作家福利'].forEach((s,i)=>label(s,[252,326,398,489,590,693][i],33,15,title));
        box(828,13,293,38,19,dark?bg:'#f5f5f5');label('搜索书名、作者',846,33,14,muted,'left');
        icon('search',1098,32,20,muted);label('阅读记录',1197,33,14,title);
        label('首页    >    科幻末世    >    断线之后    >    第4章 纸上的脚印',211,88,13,muted,'left');
        box(209,108,862,552,7,paperFill);
        label('第4章  纸上的脚印',273,148,29,title,'left',700,serif);
        label('本章字数：2,036 字      更新时间：12-19  07:55',274,185,13,muted,'left');
        glyph('M6 3H18V21L12 17L6 21Z',1028,146,22,muted);
        if(dark){
          [2,6].forEach(i=>{
            const a=layout(i);
            at(a.x+a.w*.5,a.y+12,1,()=>{
              c.scale((a.w+236)/230,1);
              const grad=c.createRadialGradient(0,0,4,0,0,115);
              grad.addColorStop(0,'#ffcf7248');grad.addColorStop(1,'#ffcf7200');dot(0,0,115,grad);
            });
          });
        }
        rows.forEach((_,i)=>{
          const a=layout(i), {x,y,w,h}=a;
          if(a.gold) {
            box(x,y+h*.67,w,7,2,dark?'#ffcd662d':'#f3bd413d');
            line(x,y+h+2,x+w,y+h+2,mark,1.3);
          }
          label(a.txt,x,y+h*.5,font,dark&&a.gold?mark:ink,'left',400,serif,w);
          if(a.n&&!cd[i]) {
            const bx=x+w+6, by=y+h*.5-12;
            box(bx,by,36,22,9,dark?'#392a28':'#ffefe2',dark?'#72433a':'#ffc4aa');
            line(bx+5,by+21,bx+4,by+25,'#ffb19c');line(bx+4,by+25,bx+11,by+21,'#ffb19c');
            label(''+a.n,bx+18,by+11.8,12,dark?'#ff9071':red,'center',600);
          }
        });
        box(1105,122,68,67,8,tools);glyph(menu,1139,145,23,title);label('目录',1139,173,13,title);
        box(1105,197,68,121,8,tools);
        label('A+',1139,222,21,title,'center',500);label(''+target,1139,257,13,red,'center',600);
        line(1114,257,1125,257,border);line(1153,257,1164,257,border);
        label('A−',1139,291,20,title,'center',500);
        box(1105,329,68,54,8,tools);
        for(let i=0;i<2;i++) {
          const x=1124+30*i;
          dot(x,356,12,i===theme?red:border);dot(x,356,10.5,i?'#b9dabb':'#ffeab2');
          if(i===theme)glyph('M5 12l5 5 9-10',x,356,16,title,false,2);
        }
        box(1105,394,68,69,8,tools);
        if(!dark) glyph(moon,1139,417,23,title);
        else {dot(1139,417,6,mark);for(let i=0;i<8;i++)at(1139,417,1,()=>{c.rotate(i*Math.PI/4);line(9,0,12,0,mark,2);});}
        label(dark?'日间':'夜间',1139,445,13,title);
        if(toc){
          shadow(()=>box(11,122,203,289,8,tools));label('断线之后',29,150,17,title,'left',700);
          icon('close',190,150,16,muted);
          chapters.forEach((s,i)=>label('第'+(i+1)+'章    '+s,29,193+i*38,14,i===3?red:title,'left'));
        }
        box(0,624,1280,36,0,tools);line(0,624,1280,624,border);
        label('断线之后',214,643,13,muted,'left'); label('第 4 章 / 9 章',640,643,13,muted);
        label('44%',1066,643,13,muted,'right');box(874,641,149,3,2,border);box(874,641,66,3,2,red);
        for(const b of debris){
          c.save();c.globalAlpha*=Math.min(1,b.life*3);
          shadow(()=>label(b.text,b.x,b.y,16,b.dir>0?'#ff6a43':'#fff','center',700),4,1,'#30140b');
          c.restore();
        }
      },
      status(g){return {theme:['yellow','green','night'][theme],font,target,catalog:toc,stealth:stealth(g),barrage:debris.length,popped:cd.map(t=>t>0)};}
    };
  });

  routeStage(5,()=>{
    const pink='#fe2c55', dim='#c2c2cb', shell='#161722';
    const clips=[
      {kind:'自然',src:'flower',bg:'#363127',who:'山野的风',pic:5,caption:'凑近一点，看一场藏在花瓣里的雨',tags:'#微距  #雨后  #治愈系风景',
        stats:['2.5万','362','2068','414'],lines:['水珠里倒映着整片天空','原来春天是这个颜色！','镜头再往前一点','好像闻到了花香']},
      {kind:'美食',src:'',bg:'#543322',who:'小栗厨房',pic:0,caption:'五分钟的早餐，也要有颗溏心蛋',tags:'#早餐日记  #美食  #今日份治愈',
        stats:['8.2万','951','1.3万','6841'],lines:['好饿啊！！','这个焦边看着就好吃','今天也要好好吃饭','下一顿就做这个']},
      {kind:'电音',src:'earth',bg:'#10192f',who:'低空飞行',pic:1,caption:'听见了吗？地球在打拍子。',tags:'#电子音乐  #太空漫游  #耳机党',
        stats:['7.5万','813','5423','2385'],lines:['开头就爱上了','这段贝斯太绝了！','听见了宇宙的心跳','求完整版！！！']}
    ];
    const duration=8, rail=78;
    let i=0,prev=0,time=0,slide=0,dir=1,drawer=0,open=false,auto=true,combo=0,chain=0,hot=0;
    let followed=[false,false,false],saved=[false,false,false],liked=[false,false,false],hearts=[],packs=[];
    let nextPack=.85, packCount=0, share=0;
    const edge=()=>1220-323*ease(drawer);
    const buttons=['follow','like','comments','save','share'];
    const ys=[187,266,345,424,503];
    const xButton=()=>edge()-47;
    const offset=()=>dir*568*ease(slide);
    function switchTo(g,n) {
      if(slide>0) return;
      prev=i; dir=n; i=(i+3+n)%3;time=0;slide=1;open=false;auto=true;
      packs=[];nextPack=.85;packCount=0;
      g.gravity=[.87,1.12,.72][i];g.haste=i===2?1.6:1;g.move=i===2?1.37:1;
      g.wind=0;g.sound([447,590,880][i]);
      for(const a of [g.p,g.e]) if(a.x>rail&&a.x<edge()-90) {a.vy=-345;a.on=null;}
    }
    function like(g){
      if(hot>0)return;
      combo++;chain=2.3;liked[i]=true;g.sound(450+combo*78);
      const x=xButton();
      hearts.push({x:x-24,y:267,age:0,dir:combo%2?1:-1});
      if(combo<4)return;
      hot=2.5;combo=0;chain=0;g.clearShots();g.p.guard=Math.max(g.p.guard||0,1);
      g.hit(g.e,3,250*Math.sign(g.e.x-g.p.x),-340);g.shake=.22;g.fx(g.e.x,g.e.y-30,pink,36);
      for(let k=0;k<12;k++)hearts.push({x:126+k*84,y:350+150*Math.sin(k*3),age:-.02*k,dir:k%2?1:-1});
    }
    function tracks(index,dy,fn) {
      const w=edge()-rail-82;
      clips[index].lines.forEach((s,j)=>{
        const width=32+15*s.length;
        // Keep the same scrolling phase when the comment panel changes width.
        const u=((time*.056+j*.287+(j%2)*.175+.13)%1)*(w+width);
        const x=rail+w-u,y=dy+147+j*108;
        fn(x,y,width,j,s);
      });
    }
    function background(g,index,t){
      const clip=clips[index],w=edge()-rail,cx=rail+w/2;
      box(rail,56,w,568,0,clip.bg);
      if(clip.src)g.image(clip.src+'-cover.jpg',rail,56,w,568);
      box(rail,56,w,568,0,fade(rail,0,edge(),0,'#111119d8','#0a081585','#111119df'));
      clipRect(cx-199,56,398,568,0,()=>{
        if(clip.src){
          if(!g.image(clip.src+'.mp4',cx-199,56,398,568))g.image(clip.src+'-cover.jpg',cx-199,56,398,568);
        }else breakfast(cx,t);
        if(index===2){
          const pulse=Math.pow(.5+.5*Math.cos(4*Math.PI*t),4);
          for(let j=-19;j<20;j++){
            const h=(18+26*pulse)*(1.5+Math.cos(t*6.4+j*.81));
            box(cx+j*10-3,434-h,6,h+2,3,fade(0,335,0,436,'#fd3878','#6edbff96'));
          }
          box(cx-199,56,398,568,0,'rgba(75,86,255,'+pulse*.16+')');
        }
      });
      box(rail,56,w,568,0,fade(0,375,0,624,'#0000','#0001','#020209c7'));
      clipRect(rail,56,w-82,568,0,()=>tracks(index,0,(x,y,width,j,s)=>{
        shadow(()=>label(s,x+width*.5,y+11,15,j%2===1?'#fff1b8':white,'center',600),3,1,'#15151d');
      }));
      shadow(()=>{
        label('@'+clip.who,102,521,18,white,'left',600);
        label(clip.caption,102,552,16,white,'left',500);
        label(clip.tags,102,581,15,'#ffe392','left',500);
      },4,1,'#0007');
    }
    // Hand-drawn breakfast short, with a slow push-in and rising steam.
    function breakfast(x,t){
      box(x-200,56,400,568,0,fade(x-200,56,x+200,590,'#feb77a','#9d5433'));
      at(x,341,1+t*.022,()=>{
        c.rotate(-.19);
        shadow(()=>dot(0,0,219,'#efe4ce'),22,15,'#5325158c');
        dot(0,0,201,'#fdf7e9');dot(0,0,183,'#e8decb');dot(0,3,180,'#fff9ed');
        shadow(()=>box(-119,-141,242,288,36,'#9d451d'),20,13,'#5a2d1759');
        box(-112,-135,227,267,31,fade(-80,-130,120,124,'#da7c29','#ffd588','#b15a21'));
        box(-105,-128,213,254,27,'#f6bd6d');
        for(let k=0;k<170;k++)dot(96*Math.sin(k*62),112*Math.sin(k*37),1+k%5,'#ac542929');
        const egg='M-76 -72Q-48 -109-16 -94Q31 -118 64 -71Q108 -54 92 -16Q113 30 86 73Q58 104 9 99Q-24 117 -65 91Q-103 77 -94 27Q-108 -26 -76 -72Z';
        shadow(()=>path(egg,'#fffdf4','#fff3c6',7),8,4,'#aa532777');
        const yolk=c.createRadialGradient(-21,-29,5,0,-9,59);
        yolk.addColorStop(0,'#ffda56');yolk.addColorStop(.6,'#ffa90d');yolk.addColorStop(1,'#e55f05');
        shadow(()=>dot(0,-8,57,yolk),7,4,'#ffaf44a3');
        path('M-37 -27Q-35 -38 -20 -43',null,'#fffece9e',6);
        for(let k=0;k<52;k++){
          at(87*Math.sin(k*42),93*Math.sin(k*14),1,()=>{
            c.rotate(k);box(-2,-1,k%5===0?11:3,k%5===0?5:2,1,k%5===0?'#539039':'#693a24b0');
          });
        }
        for(let k=0;k<3;k++){
          at(-152+302*(k%2),-99+k*94,1,()=>{
            dot(0,0,29,'#d44124');dot(-2,-3,25,'#ff6743');dot(-2,-3,19,'#e83821');
            for(let a=0;a<6;a++)dot(13*Math.sin(a),13*Math.cos(a),2,'#ffe7a3');
          });
        }
      });
      for(let k=0;k<4;k++)at(x-64+k*45+7*Math.sin(3*t+k),248-62*((t+k*.52)%2),1,()=>{
        path('M0 0C-35 -31 29 -39 0 -74',null,'#fff3df59',4);
      });
    }
    function actions(g){
      const x=xButton(),clip=clips[i];
      dot(x,ys[0],23,white);g.image('pic'+clip.pic+'.jpg',x-21,ys[0]-21,42,42,21);
      dot(x,ys[0]+22,10,followed[i]?white:pink);
      glyph(followed[i]?'M5 12L10 17L20 7':plus,x,ys[0]+22,17,followed[i]?pink:white,false,2.4);
      shadow(()=>{
        glyph(heart,x,ys[1],34,liked[i]?pink:white,true);
        glyph(speech,x,ys[2],35,white,true);dots(x,ys[2]-1,shell,2);
        glyph('M12 1L15.4 8.1L23 9.3L17.5 15L18.9 23L12 19L5.1 23L6.5 15L1 9.3L8.6 8.1Z',x,ys[3],34,saved[i]?'#ffcc39':white,true);
        glyph('M22 10L12 1V6C6 6 1 10 1 21C5 16 7 14 12 15V20Z',x,ys[4],33,white,true);
        clip.stats.forEach((n,k)=>label(n,x,ys[k+1]+30,14,white,'center',600));
        dots(x,577,white,2.7);
        if(combo||hot){
          box(x-138,250,105,30,15,pink);label(hot?'上热门！':'上热门  '+combo+'/4',x-85,266,14,white,'center',600);
        }
        if(share>0) {box(x-160,487,129,30,15,'#282837');label('已添加到转发草稿',x-96,502,13,white);}
      },4,1,'#0006');
    }
    function comments(g) {
      const x=edge();
      clipRect(x,56,1221-x,604,0,()=>{
        box(x,56,323,604,12,'#242431');
        label('评论   '+clips[i].stats[1],x+22,91,17,white,'left',600);icon('close',x+294,91,21,white);
        line(x+20,122,x+303,122,'#ffffff17');
        clips[i].lines.forEach((s,j)=>{
          const y=155+j*106;
          g.image('pic'+[1,6,3,0][j]+'.jpg',x+19,y-12,34,34,17);
          label(['阿南','白日梦','风过无痕','栗子酱'][j],x+64,y,13,'#b6b6c2','left');
          label(s,x+64,y+29,15,white,'left');
          label((j+3)+'分钟前    回复',x+64,y+57,12,'#a6a6b4','left');
          glyph(heart,x+258,y+57,14,dim);label(''+(97-j*29),x+271,y+57,12,dim,'left');
        });
        box(x+17,594,289,46,22,'#ffffff13');label('留下你的精彩评论',x+33,617,14,'#a9a9b3','left');
        label('@',x+277,617,19,dim);
      });
    }
    return {
      init(g){g.dark=true;g.accent=pink;g.gravity=.87;g.right=edge()-16;},
      build(g){
        buttons.forEach((id,j)=>{
          const x=xButton(),y=ys[j];
          g.platform('icon-'+j,x-25,y-(j?16:23),50,12);
          g.button(id,x-30,y-25,60,66,()=>{
            if(j===0) followed[i]=!followed[i];
            if(j===1) like(g);
            if(j===2) {open=!open;auto=false;}
            if(j===3) saved[i]=!saved[i];
            if(j===4) share=1.3;
          });
        });
        for(let k=0;k<2;k++){
          g.button(k?'next':'prev',1231,304+k*43,39,43,()=>switchTo(g,k?1:-1));
        }
        if(drawer>.9)g.button('close-comments',edge()+270,68,46,48,()=>{open=false;auto=false;});
        for(let j=0;j<4;j++)g.platform('nav-'+j,10,68+j*65,58,9);
        if(!slide)tracks(i,0,(x,y,w,j)=>{
          const l=Math.max(x,rail),r=Math.min(x+w,edge()-82);
          if(r-l>15)g.platform('danmu-'+j,l,y,r-l,16);
        });
        g.platform('caption',100,509,101,9);
      },
      tick(g,dt){
        time+=dt;slide=dec(slide,dt/.56);chain=dec(chain,dt);hot=dec(hot,dt);share=dec(share,dt);
        if(!chain)combo=0;
        if(time>=duration)switchTo(g,1);
        if(auto) open=time>=3.35&&time<6.4;
        drawer=approach(drawer,+open,dt*3);g.right=edge()-16;
        if(g.p.x<rail)g.p.guard=Math.max(g.p.guard||0,.065);
        if(g.e.x<rail+19)g.e.x=rail+19;
        hearts=hearts.filter(h=>(h.age+=dt)<1.05);
        if(i===1&&time>=nextPack){
          packs.push({x:188+((packCount++*321+124)%660),y:80,v:62});nextPack+=1.85;
        }
        packs=packs.filter(p=>{
          p.v+=dt*128;p.y=Math.min(604,p.y+p.v*dt);
          if(Math.abs(p.x-g.p.x)<29&&Math.abs(p.y-g.p.y+30)<44&&g.p.hp<g.p.max){
            g.heal(g.p,2);g.fx(p.x,p.y,'#58dc93',14);g.sound(765);return false;
          }
          return true;
        });
      },
      draw(g){
        const end=edge();
        box(0,0,1280,660,0,shell);
        g.image('douyin.ico',24,12,32,32,7);label('抖音',66,29,22,white,'left',800);
        box(414,7,450,42,12,'#34343f','#51515b');label('搜索你感兴趣的内容',432,29,16,'#a5a5b1','left');
        line(777,19,777,37,'#656571');icon('search',802,28,19,white);
        label('搜索',835,29,15,white);glyph('M6 3H18V21L12 17L6 21Z',1230,27,19,dim);label('收藏',1258,28,13,dim);
        [ ['精选','M5 4h14v16H5ZM10 9l5 3-5 3Z'],['推荐','M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z'],
          ['关注','M10 13A5 5 0 1 0 10 3A5 5 0 1 0 10 13ZM2 21Q2 14 10 14T18 21M16 9h7M19.5 5.5v7'],['我的',circlePerson]
        ].forEach(([s,d],j)=>{
          const y=68+j*65;if(j===1) box(10,y,58,58,12,'#ffffff18');
          glyph(d,39,y+18,22,j===1?white:dim,j===1);label(s,39,y+43,13,j===1?white:dim);
        });
        line(19,339,59,339,'#ffffff26');
        if(g.p.x<rail)box(0,347,rail,277,0,fade(0,347,0,624,'#44ffe000','#44ffe021'));
        clipRect(rail,56,end-rail,568,12,()=>{
          if(slide)at(0,offset()-dir*568,1,()=>background(g,prev,duration));
          at(0,offset(),1,()=>background(g,i,time));
          for(const p of packs) {
            shadow(()=>box(p.x-16,p.y-14,32,28,7,'#ff4359',white,2));
            glyph(plus,p.x,p.y,23,white,false,5);
          }
          for(const h of hearts) if(h.age>0)at(h.x-154*h.age,h.y-154*h.age+h.dir*27*Math.sin(7*h.age),1,()=>{
            c.rotate(h.dir*.15);c.globalAlpha*=Math.max(0,1-h.age);glyph(heart,0,0,38+h.age*52,pink,true);
          });
          actions(g);
        });
        box(rail,624,end-rail,36,0,'#0e0f14');line(rail,624,end,624,'#ffffff52',3);
        const xp=rail+(end-rail)*time/duration;line(rail,624,xp,624,white,3);dot(xp,624,4,white);
        glyph('M7 5v14M17 5v14',105,642,18,white,false,4);label('00:0'+Math.floor(time)+' / 00:08',131,643,14,dim,'left');
        box(end-332,636,25,14,7,pink);dot(end-314,643,5,white);
        ['连播','清屏',i===2?'1.5×':'倍速'].forEach((s,k)=>label(s,end-284+k*55,643,14,dim));
        glyph('M2 9h4l6-5v16l-6-5H2ZM16 9l6 6M22 9l-6 6',end-117,643,19,white);
        glyph('M3 4h18v16H3ZM3 8h18',end-70,643,19,white);glyph('M3 9V3H9M15 3h6v6M21 15v6h-6M9 21H3v-6',end-24,643,19,white);
        box(1231,304,39,86,20,'#ffffff0e');line(1240,347,1260,347,'#ffffff16');
        glyph('M6 14L12 8L18 14',1250,328,21,dim,false,2.8);icon('down',1250,366,21,dim,2.8);
        if(drawer>0)comments(g);
      },
      status(g){return {clip:i,theme:clips[i].kind,elapsed:time,slide,comments:open,drawer,right:g.right,likes:combo,hot,packs:packs.length,safe:g.p.x<rail};}
    };
  });

  routeStage(6,()=>{
    const blue='#336df5',ink='#1f2329',gray='#646a73',lineC='#e4e7ec',red='#f54a45',green='#13a582';
    const people=['林小满','阿南','小树','陈默'], hues=['#7256df','#00a87b','#eb7360','#3370ff'];
    const tasks=[
      ['新标签页交互设计',0,1,0,100,0,3],
      ['搜索栏 · 指针动效',1,0,0,100,1,3],
      ['断线后的恢复策略',2,0,1,85,2,4],
      ['阅读器排版适配',3,1,1,70,4,3],
      ['推荐页视频剪辑',0,2,1,55,3,5],
      ['协作光标同步',2,0,1,40,6,3],
      ['多窗口联调',1,1,1,25,5,5],
      ['全链路回归测试',3,0,2,0,8,3],
      ['发布与复盘',0,2,2,0,9,3]
    ];
    const cols=[210,262,498,616,752,859,1013,1219,1280],top=184,rh=46;
    const zones=[[1,2],[4,6],[6,7],[3,4],[1,3],[5,7],[3,5],[6,7],[1,2]];
    const gantt='M3 3v18h18M7 6h7M11 11h9M7 16h9';
    let chart=false,focus=0,until=1.8,cursor=0,op='Delete',row=5,edits=0,seed=947;
    let wall=null,removed=tasks.map(()=>0),meet=0,closing=0,nextMeet=11,ding=0,alarm=0,nextDing=6.1;
    let aim=100,note=0,toast=3.25,nextNote=4.2;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    function cell(j) {
      const [a,b]=zones[j], task=tasks[j];
      return chart?{x:499+task[5]*65,y:top+rh*j+9,w:65*task[6]-4,h:28}:
        {x:cols[a],y:top+rh*j,w:cols[b]-cols[a],h:rh};
    }
    function edit(g) {
      const a=cell(row);edits++;
      if(op==='Delete'){
        removed[row]=4.4;
        if(g.p.on==='row-'+row)g.p.on=null;
        if(g.e.on==='row-'+row)g.e.on=null;
        g.fx(a.x+a.w*.5,a.y,red,13);g.sound(300);
      }else{
        // Keep the wall vaultable even if a meeting pulls both boundaries inward.
        const y=Math.min(a.y,460);
        wall={x:clamp(a.x+a.w*.5-14,478,895),y,bottom:Math.min(624,y+184),age:3.75,color:hues[cursor]};
        g.fx(wall.x+14,wall.y,wall.color,14);g.sound(565);
      }
      focus=0;until=1.72+random()*.58;
    }
    function target(g){
      cursor=(cursor+1+Math.floor(random()*3))%4;
      const under=String(g.p.on).match(/^row-(\d)$/);
      op=under||edits%2===0?'Delete':'Insert';
      row=under?+under[1]:Math.floor(random()*9);
      if(removed[row]>0) row=removed.findIndex(n=>!n);
      focus=1.28;
    }
    function urgent(g){
      if(ding||alarm)return;
      aim=g.p.x;ding=1.65;nextDing=8.7;g.shake=.18;g.sound(918);note=1;toast=2.8;
    }
    function meeting(g){
      if(meet||closing>0)return;
      meet=5.8;nextMeet=17;note=2;toast=2.35;g.sound(674);g.clearShots();
    }
    function avatar(n,x,y,r=12){
      dot(x,y,r,hues[n]);label(people[n].slice(-1),x,y+.6,r,white,'center',600);
    }
    function navigation(){
      box(0,0,209,624,0,'#f5f6f8');
      at(21,15,1,()=>{
        path('M0 0L22 10L10 17Z','#04c2b3');
        path('M0 0L9 17L18 12Z','#00a2e9');
        path('M1 23L16 13L28 3Q28 26 1 23Z','#3370ff');
      });
      label('飞输',58,29,19,ink,'left',700);line(105,21,105,37,'#c4c9d1');
      label('多维表格',118,30,15,ink,'left',600);
      box(13,63,182,34,7,'#e9ebee');icon('search',32,80,17,gray);label('搜索',50,81,14,'#89909c','left');label('⌘ K',172,81,12,gray);
      label('工作空间',21,125,13,gray,'left',500);icon('plus',176,125,16,gray);
      [
        ['项目进度表',table],['本周日程',cal],['需求池','M4 5h16v15H4ZM8 10h8M8 15h5'],
        ['仪表盘','M3 3h8v9H3ZM15 3h6v5h-6ZM3 16h8v5H3ZM15 12h6v9h-6Z'],
        ['团队成员',circlePerson]
      ].forEach(([s,d],j)=>{
        const y=160+39*j;
        if(!j)box(12,y-17,184,35,6,'#e1eaff');
        glyph(d,33,y,18,j?gray:blue);label(s,54,y+1,14,j?ink:blue,'left',j?400:600);
      });
      line(18,349,190,349,lineC);
      label('我的日程',21,374,13,gray,'left',500);glyph(cal,176,374,17,gray);
      box(14,395,180,133,8,white,'#dbe2f1');
      box(14,408,3,52,1.5,meet?red:blue);
      label('项目同步会',29,419,15,ink,'left',600);
      label('07:55 – 08:10',29,443,13,gray,'left');
      [0,1,2].forEach((p,k)=>avatar(p,39+24*k,468,10));label('+2',110,469,12,gray);
      box(26,488,156,29,6,meet?'#ffebe9':'#eaf1ff');
      label((meet?'会议中  ':'加入会议  ')+Math.ceil(meet||nextMeet)+' s',104,503,13,meet?red:blue,'center',500);
    }
    function header(){
      box(210,0,1070,146,0,white);
      glyph('M4 5h16M4 12h16M4 19h16',235,29,18,gray);
      box(258,16,26,26,6,'#635af6');glyph(table,271,29,18,white, false,2);
      label('断线之后 · 项目协作',295,30,17,ink,'left',600);
      icon('star',469,29,18,'#89909c');glyph('M4 12l5 5 11-11',500,29,14,'#88919c');
      label('已保存',512,30,12,'#89909b','left');
      for(let k=0;k<4;k++){dot(912+k*23,29,15,white);avatar(k,912+k*23,29,13);}
      box(1012,12,84,34,6,'#f2f3f5');label('自动化',1054,30,14,ink);
      box(1106,12,80,34,6,blue);label('分享',1146,30,14,white,'center',600);dots(1210,29,gray);avatar(0,1249,29,15);
      line(210,58,1280,58,lineC);
      [['表格视图',table],['甘特图',gantt]].forEach(([name,d],j)=>{
        const x=225+123*j,sel=+chart===j;
        glyph(d,x+12,81,18,sel?blue:gray);label(name,x+29,82,14,sel?blue:ink,'left',sel?600:400);
        icon('down',x+101,81,13,gray);
        if(sel)box(x,101,112,3,1.5,blue);
      });
      icon('plus',497,81,19,gray);line(210,104,1280,104,lineC);
      box(225,112,111,28,6,blue);glyph(plus,242,126,15,white);label('添加记录',289,127,14,white);
      const tools=[
        [364,table,'字段配置'],[470,'M3 4h18L14 12v7L10 21v-9Z','筛选'],
        [550,'M4 6h16M4 12h13M4 18h9','分组'],[625,'M6 4v16l-4-4m4 4 4-4M17 20V4l-4 4m4-4 4 4','排序'],
        [702,'M4 6h16M4 12h16M4 18h16','行高']
      ];
      for(const [x,d,s] of tools){glyph(d,x,126,16,gray);label(s,x+15,127,13,ink,'left');}
      box(777,112,125,29,5,'#fff2e8');label('@全体成员',821,127,13,'#bd5117','center',500);
      label('加急',878,127,12,'#e85912','center',600);
      icon('search',1242,126,18,gray);line(210,146,1280,146,lineC);
    }
    function sheet(){
      box(210,147,1070,37,0,'#f6f8fa');
      box(229,159,13,13,3,white,'#bcc1ca');
      glyph('M3 5h18M12 5v14m-4 0h8',285,166,17,gray);
      label('任务名称',304,167,14,gray,'left',500);
      if(chart){
        for(let k=0;k<12;k++) {
          const x=498+k*65;
          if(k%7===5||k%7===6)box(x,184,65,440,0,'#f8f9fb');
          line(x,146,x,624,lineC);
          label('12/'+(14+k),x+32,166,13,k===5?blue:gray,'center',500);
        }
      }else{
        [['状态','◉'],['负责人','人'],['优先级','◉'],['截止日期','日'],['完成进度','%']].forEach(([s,icon],k)=>{
          const x=cols[k+2];
          if(k===1||k===3)glyph(k===1?circlePerson:cal,x+20,165,15,gray);
          else label(icon,x+20,166,14,gray);
          label(s,x+38,166,14,gray,'left',500);
        });
        icon('plus',1249,165,18,gray);
      }
      for(const x of cols.slice(0,chart?3:8))line(x,146,x,624,lineC);
      tasks.forEach(([s,n,priority,state,pct,start,len],j)=>{
        const a=cell(j), y=top+j*rh,mid=y+23;
        line(210,y,1280,y,lineC);
        label(''+(j+1),235,mid,13,gray);
        if(removed[j]>0){
          box(263,y+1,1016,rh-2,0,'#f6f7f9');
          label('已删除',281,mid,13,'#adb4c0','left');
          return;
        }
        label(s,280,mid,14,ink,'left');
        if(chart) {
          box(a.x,a.y,a.w,a.h,5,hues[n]+'24');
          if(pct)box(a.x,a.y,a.w*pct/100,a.h,4,hues[n]+'42');
          box(a.x,a.y,3,a.h,2,hues[n]);label(s,a.x+10,mid,13,ink,'left',500);
        }else{
          box(a.x+1,a.y+1,a.w-2,a.h-1,0,'#f2f6ff');
          if(a.x===262) label(s,280,mid,14,ink,'left');
          line(a.x,a.y,a.x+a.w,a.y,'#92b5fc',2);
          box(511,mid-12,70,24,12,['#e0f5e9','#e1eaff','#ebedf0'][state]);
          label(['已完成','进行中','待开始'][state],546,mid+1,13,[green,blue,gray][state]);
          avatar(n,639,mid,11);label(people[n],658,mid,14,ink,'left');
          box(765,mid-12,45,24,12,['#ffe0dd','#ffefcf','#e2f1ff'][priority]);
          label('P'+priority,787,mid,13,['#ce3530','#a36602','#2b63c0'][priority],'center',600);
          label('2026/12/'+(13+start+len),875,mid,14,ink,'left');
          box(1032,mid-4,115,8,4,'#e9ecf1');if(pct)box(1032,mid-4,115*pct/100,8,4,pct===100?green:blue);
          label(pct+'%',1199,mid,13,gray,'right');
        }
      });
      if(chart){line(855.5,184,855.5,624,'#ff7c71',1);dot(855.5,184,3,red);}
      line(210,598,1280,598,lineC);icon('plus',235,612,16,gray);
      box(0,624,1280,36,0,white);line(0,624,1280,624,lineC);
      label('共 '+removed.filter(v=>!v).length+' 条记录',229,643,13,gray,'left');
      label('最近更新    刚刚',1252,643,13,gray,'right');
    }
    function collaborator(g) {
      if(wall){
        const a=wall;
        box(a.x,a.y,28,a.bottom-a.y,4,a.color+'cf');glyph(plus,a.x+14,a.y+16,18,white);
        for(let y=a.y+rh;y<a.bottom;y+=rh)line(a.x,y,a.x+28,y,'#ffffff87');
      }
      const a=cell(row), active=focus>0, color=hues[cursor];
      if(active){
        box(211,top+rh*row,1068,rh,0,color+'14',color,1.5);
        box(a.x,a.y,a.w,a.h,1,color+'22',color,2);
      }
      const x=active?a.x+a.w/2:594+217*Math.cos(g.t*.94),y=active?a.y+4:311+110*Math.sin(g.t*1.2);
      at(x,y,1,()=>{
        path('M0 0L6 22L11 13L22 10Z',color,white,1.5);
        const w=active?127:63;
        box(14,17,w,24,6,color);label(people[cursor]+(active?'  '+op:''),14+w/2,30,13,white,'center',600);
      });
    }
    function notices() {
      if(toast<=0)return;
      c.save();c.globalAlpha*=Math.min(1,toast*3);
      shadow(()=>box(958,63,307,76,10,white,'#e3e7ef'),17,4);
      avatar([0,3,1,2][note],988,101,18);
      label(['林小满 · 研发组','陈默 · 加急','日历助手','小树 · 设计组'][note],1017,85,14,note===1?red:ink,'left',600);
      label(['刚刚更新了任务进度','@全体成员  这里有一条加急消息','项目同步会已开始','新版动效已同步到表格'][note],1017,115,14,gray,'left');
      icon('close',1243,85,15,gray);c.restore();
    }
    return {
      init(g){g.accent=blue;},
      build(g){
        g.button('table',222,59,119,45,()=>{chart=false;});
        g.button('gantt',345,59,119,45,()=>{chart=true;});
        g.button('ding',777,110,125,32,()=>urgent(g));
        g.button('meeting',14,395,180,133,()=>meeting(g));
        if(toast>0)g.button('dismiss',1220,65,42,38,()=>{toast=0;});
        tasks.forEach((_,j)=>{
          if(removed[j]>0)return;
          const a=cell(j);g.platform('row-'+j,a.x,a.y,a.w,chart?12:7,{block:true});
        });
        g.platform('calendar',14,395,180,7);
        if(wall)g.platform('wall',wall.x,wall.y,28,wall.bottom-wall.y,{wall:true,block:true});
      },
      tick(g,dt){
        removed=removed.map(v=>dec(v,dt));
        if(wall&&(wall.age-=dt)<=0)wall=null;
        if(focus>0){focus=dec(focus,dt);if(!focus)edit(g);}
        else if((until-=dt)<=0)target(g);
        toast=dec(toast,dt);
        if((nextNote-=dt)<=0&&!toast){note=note===3?0:3;toast=2.5;nextNote=4.8;}
        if((nextDing-=dt)<=0)urgent(g);
        alarm=dec(alarm,dt);
        if(ding>0) {
          ding=dec(ding,dt);
          if(ding>.46)aim=g.p.x;
          if(!ding) {
            alarm=.36;g.shake=.22;g.sound(246);
            for(const a of [g.p,g.e])if(Math.abs(a.x-aim)<48)g.hit(a,2,a.x<aim?-175:175,-300);
            g.fx(aim,595,red,30);
          }
        }
        if((nextMeet-=dt)<=0)meeting(g);
        meet=dec(meet,dt);closing=approach(closing,meet>0?1:0,dt*1.55);
        g.left=14+386*ease(closing);g.right=1266-272*ease(closing);g.e.aggression=meet?1.25:1;
      },
      draw(g){
        box(0,0,1280,660,0,white);navigation();header();sheet();collaborator(g);
        if(closing>0){
          const l=g.left-13,r=g.right+13;
          box(0,145,l,479,0,'#2b427a28');box(r,145,1280-r,479,0,'#2b427a28');
          box(l,145,r-l,479,6,'#336df506',blue,3);
          box((l+r)/2-103,145,206,30,6,blue);
          label('项目同步会  ·  '+(meet?'00:0'+Math.ceil(meet):'已结束'),(l+r)/2,161,14,white,'center',600);
        }
        if(ding||alarm){
          const tint=ding>.46?'#ff8c38':red;
          box(aim-36,148,72,476,0,alarm?'#ff483649':'#f8504017');
          line(aim-36,148,aim-36,624,tint,2);line(aim+36,148,aim+36,624,tint,2);
          if(alarm)box(aim-23,148,46,476,4,red+'a9');
          const tx=clamp(aim,75,1205);
          box(tx-69,165,138,28,6,tint);label('@全体成员  '+(ding?ding.toFixed(1)+'s':'加急'),tx,180,13,white,'center',600);
        }
        notices();
      },
      status(g){return {view:chart?'gantt':'table',selected:focus?row:null,op,edits,removed:removed.map(v=>v>0),wall:wall&&wall.x,ding,aim,meeting:meet,left:g.left,right:g.right};}
    };
  });
})();
