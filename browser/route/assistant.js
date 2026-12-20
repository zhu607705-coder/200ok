'use strict';

routeStage(3,()=>{
  const prompts=echoPrompts;
  const s={time:0,phase:1,route:-1,age:0,printing:false,platforms:[],traced:false,
    question:'我只点了一次，怎么有两条请求？',intro:'豆姐工作',width:438,
    answer:'有个回声在模仿你的落点。选一个追问，我来铺路。',
    tint:'#4e62d8',stageLabel:'复写落点',caption:'',target:null,
    remaining:0,opened:0,charging:false,interrupts:0,casts:0,won:false};
  let draft,ui,links,fire=1,warning='',until=0,flash=false;
  const touch=()=>navigator.maxTouchPoints>0||W<650;
  const linked=()=>links.filter(l=>l.linked);
  const nearStop=p=>Math.hypot(p.x-1145,p.y-605)<=123;
  function note(g,text,duration=1.35){
    warning=text;until=g.t+duration;
  }
  function ask(g,text,i){
    if(g.phase==='won'||g.phase==='lost')return;
    g.begin();
    if(i==null)i=/掩护|防|保护|屏障|盾|挡|弹幕|躲|安全/.test(text)?1:
      /桥|台阶|代码|跳/.test(text)?0:/找|追踪|视频|真相|来源|录像|线索|时间|移动/.test(text)?2:0;
    s.route=i;s.question=text;s.age=0;s.printing=true;s.width=48;s.answer='';
    s.platforms=[];until=0;g.sound(535);
  }
  function stream(){
    if(s.route===-1)return;
    const t=s.age,full=prompts[s.route].answer;
    const n=Math.min(full.length,Math.ceil(t*18));
    s.answer=full.slice(0,n);s.printing=n<full.length;
    s.width=48+n*15;
    const platforms=[];
    const add=(i,kind,x,y,w,text,start,duration)=>{
      const width=Math.floor(w*clamp((t-start)/duration,0,1));
      if(width>=30)platforms.push({id:kind+'-'+i,kind,x,y,w:width,h:34,text,cover:kind==='block'});
    };
    switch(s.route){
      case 0:
        add(0,'code',338,326,540,'01　还原现场　　同一帧里，为什么出现了两次点击？',.16,1.9);
        add(1,'code',525,405,235,'02　核对第二条请求',.3,.7);break;
      case 1:
        add(0,'block',333,408,194,'✓　过滤重复请求',.12,.49);
        add(1,'block',508,345,196,'✓　吸收弹幕',.39,.5);
        add(2,'block',694,284,206,'✓　隔离异常回复',.67,.54);break;
      case 2:
        add(0,'seek',Math.round(594-217*Math.cos(t*1.48)),Math.round(355+42*Math.cos(t*1.48)),192,'▷　江畔剧场　00:17',.1,.45);break;
    }
    s.platforms=platforms;
  }
  function phase(g,next){
    s.phase=next;s.target=null;fire=1.65;flash=true;until=0;
    g.sound(810);
    if(next===2){
      // Restore a corrupted copy if all of a category was cleared in advance.
      ui.expand();
      for(const kind of ['task','history']){
        const group=links.filter(l=>l.kind===kind);
        const l=group.find((v,i)=>i>0&&!v.broken)||group.find(v=>!v.broken)||group[0];
        l.broken=false;l.linked=true;
      }
      s.intro='豆姐工作 · 检测到两条强制引用';
      s.tint='#db492c';s.stageLabel='强制引用';
    }else{
      charge();
    }
  }
  function charge(){
    s.intro='豆姐工作 · 回声接管了生成按钮';
    s.stageLabel='深度思考';s.tint='#db344e';
    s.charging=true;s.remaining=4;s.opened=0;
  }
  function stop(g,source){
    if(!s.charging||source==='wave')return;
    if(!nearStop(g.p)){
      note(g,'离得太远了，先移动到右下角的红色方块附近。');return;
    }
    s.charging=false;s.remaining=0;s.opened=4.5;s.interrupts++;
    s.stageLabel='生成中断';s.tint='#078875';s.intro='豆姐工作 · 已停止生成';
    until=0;g.clearShots();g.fx(1145,590,s.tint,18);g.sound(988);
  }
  function breakLink(g,l,source){
    if(l.broken)return;
    if(source==='click'){
      // A click aims a real shot. It can hit a nearer entry on its way.
      g.act('wave',true,{x:l.x+l.w-5,y:l.y+17});
      g.act('wave',false);return;
    }
    const active=l.linked;
    l.broken=true;l.linked=false;
    g.fx(l.x+l.w-16,l.y+15,active?'#fb6940':'#4e7aff',20);
    g.sound(active?727:411);
    if(!active)return;
    g.heal(g.p,1);s.target=null;fire=1.65;flash=true;
    if(!linked().length){
      s.intro='豆姐工作 · 引用已解除';s.tint='#7861cc';s.stageLabel='护盾解除';
      note(g,'两条引用都已断开，继续攻击回声。');
    }
  }
  function fan(g,x,y,angle,count,speed,spread){
    for(let i=0;i<count;i++){
      const a=angle+spread*(i-(count-1)/2);
      g.shot('e',x,y,Math.cos(a)*speed,Math.sin(a)*speed,1,'#ef4b5a');
    }
    g.sound(210);
  }
  function tick(g,dt){
    s.time+=dt;s.age+=dt;
    if(flash){g.clearShots();flash=false}
    const {e,p}=g;
    const dx=s.opened?956:1000+Math.sin(g.t*1.22)*64;
    const dy=s.opened?455:324+Math.sin(g.t*1.76)*40;
    e.x+=(dx-e.x)*dt*6;e.y+=(dy-e.y)*dt*6;
    if(s.route===-1)return;
    if(!s.traced&&(p.on==='typed'||s.platforms.some(b=>b.id===p.on))){
      s.traced=true;g.fx(p.x,p.y,'#148b9e');g.sound(755);
      note(g,touch()?'已定位回声。点「波」远攻，或靠近后点「斩」。':'已定位回声。按 K 发波，或靠近后按 J 攻击。',2);
    }
    if(s.phase===3){
      if(s.charging){
        s.remaining=Math.max(0,s.remaining-dt);
        if(s.remaining<=0){
          s.casts++;fan(g,e.x,e.y-30,0,16,324,Math.PI/8);
          fan(g,e.x,e.y-30,Math.atan2(p.y-32-(e.y-30),p.x-e.x),3,405,.12);
          charge();
        }
      }else if((s.opened=Math.max(0,s.opened-dt))===0)charge();
      return;
    }
    if(s.target){
      const a=s.target;
      a.delay-=dt;
      if(a.delay<=0){
        const angle=Math.atan2(a.y-e.y+30,a.x-e.x);
        fan(g,e.x,e.y-30,angle,s.phase===1?3:5,s.phase===1?345:394,.15);
        for(const l of linked())fan(g,l.x+l.w,l.y+17,Math.atan2(a.y-l.y-17,a.x-l.x-l.w),1,285,0);
        s.target=null;fire=s.phase===1?1.55:1.17;
      }
    }else if((fire-=dt)<=0){
      s.target={x:p.x,y:p.y-32,delay:.78};
    }
  }
  function caption(g){
    if(s.won)return touch()?'点现场录像前往抖音':'点击现场录像或按 Enter 前往抖音';
    if(until>g.t)return warning;
    if(s.route===-1)return '选一个技能或输入问题，追踪第二次点击';
    if(!s.traced&&draft.has())return touch()?'点 ↓ 落到你写的字上':'按 S 落到字块上，按 E 编辑，退格拆字';
    if(touch()){
      if(!s.traced)return '点 ↓ 穿过回复，落在刚生成的平台上';
      if(s.charging)return nearStop(g.p)?'点红色方块停止生成':'移动到输入框右下角，点红色方块打断回声';
      if(linked().length)return '点左边标红的任务和历史记录，斩断引用';
      if(!s.opened)return '点「斩」近战，点「波」远攻。换个追问试试新路线';
    }
    if(!s.traced)return '踩上生成的平台来定位回声　按 S 向下穿过回复，空格跳跃';
    if(s.charging)return nearStop(g.p)?'点击红色方块或按 E 停止生成':'移动到输入框右下角，按 S 落下，再点 ■ 停止生成';
    if(s.opened)return '护盾消失了，立刻攻击！';
    if(linked().length)return '点击左边标红的任务与历史记录，或靠近后按 J 斩断引用';
    return 'A / D 移动　空格跳跃　S 下落　J 近战　K 剑波　Q 换路线';
  }
  return {
    workspace:true,spawn:{x:640,y:200,on:'reply'},
    init(g){
      Object.assign(g.e,{x:1000,y:324,radius:42,on:null});
      draft=createTypeBridge(g,s);
      ui=g.echo=mountEchoWorkspace(g,{state:s,draft,prompts,ask:(text,i)=>ask(g,text,i),next:()=>{if(s.won)g.nextStation=4}});
      links=ui.links;
      g.askEcho=(text,route)=>ask(g,text,route);
      g.takeLog=({first,interval,paint,car})=>{
        s.testDrive={first,interval,paint,car};
        s.intro='豆姐工作 · '+car+' 的两次点击相隔 '+interval+' 毫秒';
      };
    },
    leave(){ui.destroy()},
    build(g){
      stream();draft.build();
      if(s.route===-1)g.platform('landing',337,200,440,8);
      g.platform('question',856,103,324,41);
      g.platform('reply',337,200,Math.max(s.width,340),34);
      g.platform('input',330,516,850,8);
      for(const b of s.platforms)g.platform(b.id,b.x,b.y,b.w,b.h,{cover:b.cover});
      for(const l of links)if(!l.broken&&!l.hidden){
        g.platform(l.id,l.x,l.y,l.w,6);
        g.button(l.id,l.x,l.y,l.w,l.h,(_,src)=>breakLink(g,l,src));
      }
      if(s.charging)g.button('stop',983,562,192,56,stop);
      else g.button('ask',1120,563,53,53,(_,src)=>{if(src==='click')ui.focus()});
    },
    idle(dt){s.time+=dt},
    command(g,key){
      if(s.won){if(key==='use')g.nextStation=4;return true}
      if(g.phase==='lost')return true;
      if(s.route===-1&&!['use','switch'].includes(key))ask(g,prompts[0].text,0);
      if(key==='switch'){
        const i=(s.route+1)%3;ask(g,prompts[i].text,i);return true;
      }
      if(key==='use'){
        if(s.charging)stop(g,'use');else ui.focus();
        return true;
      }
      return false;
    },
    aim(g,key){
      if(key!=='wave'||!g.held('left'))return;
      const l=linked()[0];
      if(l)return {x:l.x+l.w-6,y:l.y+17};
    },
    melee(g){
      if(s.charging&&nearStop(g.p))return g.buttons.find(b=>b.id==='stop');
      const {x,y}=g.p;
      return g.buttons.filter(b=>b.x<230&&x<b.x+b.w+79&&Math.abs(y-29-b.y-17)<42)
        .sort((a,b)=>Math.abs(y-a.y-46)-Math.abs(y-b.y-46))[0];
    },
    damage(g,n){
      if(!s.traced||linked().length||s.charging)return 0;
      const left=g.e.hp-(3-s.phase)*12;
      const hit=Math.min(left,s.opened?n*2:n);
      if(hit===left&&s.phase<3)phase(g,s.phase+1);
      return hit;
    },
    tick,
    finish(g,result){
      s.won=result==='won';s.target=null;
      if(s.won){s.stageLabel='已清除';s.tint='#078875';s.opened=0;g.bullets=[]}
    },
    draw(g){
      s.caption=caption(g);ui.render(s);draft.draw();if(!ui.home)drawEcho(g,s,links);
    },
    status(){
      return {...s,links:linked().map(l=>l.id),broken:links.filter(l=>l.broken).map(l=>l.id),editing:ui.editing()};
    }
  };
});
