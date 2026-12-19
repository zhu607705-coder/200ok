// Page-space stages. Each visit gets its own stream, diff and prompt state.
(() => {
  'use strict';
  const W='#fff', ink='#202125', gray='#858891', blue='#306bfa', mint='#39ed91';
  const txt=(s,x,y,size=14,color=ink,weight=400,w)=>label(s,x,y,size,color,'left',weight,sans,w);
  const code=(s,x,y,size,color,weight=400)=>label(s,x,y,size,color,'left',weight,mono);
  function glyph(d,x,y,size,color=ink,lw=1.65) {
    at(x-size/2,y-size/2,size/24,()=>{
      c.lineCap=c.lineJoin='round';
      path(d,null,color,lw);
    });
  }
  function dots(x,y,color) {
    for (let i=-1;i<=1;i++) dot(x+i*5.3,y,1.25,color);
  }
  function glow(x,y,r,color) {
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color); grad.addColorStop(1,color.slice(0,7)+'00');
    dot(x,y,r,grad);
  }
  function arc(x,y,r,t,color,w=2,start=-Math.PI/2) {
    c.beginPath(); c.arc(x,y,r,start,start+Math.PI*2*t);
    c.strokeStyle=color; c.lineWidth=w; c.stroke();
  }
  const plus='M4 12h16M12 4v16',check='M4 12l5 5L20 6',copy='M7 14H4V3h11v4M8 8h12v13H8z';
  const send='M12 20V4m-7 7 7-7 7 7', right='M9 6l6 6-6 6';
  const branch='M6 8a2.5 2.5 0 1 1 .1 0M6 8v8m0 0a2.5 2.5 0 1 1-.1 0M6 16q0-4 6-4t6-4m0 0a2.5 2.5 0 1 1 .1 0';
  const pencil='M13 4H6Q3 4 3 7v11q0 3 3 3h11q3 0 3-3v-6M10 11l8-8a2.1 2.1 0 0 1 3 3l-8 8-4 1z';
  const sidebar='M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3M9 4v16';
  const folder='M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2z';
  const mic='M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4';
  const loop='M12 7C7-1 2 7 2 12s5 13 10 5c5 8 10 0 10-5s-5-13-10-5Zm0 0L8 13m4 4 4-6';
  function avatar(g,x,y,s) {
    dot(x,y,s/2,'#e2ecfe');
    g.image('work.png',x-s/2,y-s/2,s,s,s/2);
  }
  function doubaoChrome(g) {
    box(0,0,1280,660,0,W);
    box(0,0,228,660,0,'#f7f8fa');
    line(227.5,0,227.5,660,'#efeff2');
    avatar(g,34,32,34); txt('豆包',59,33,19,ink,650);
    icon('search',167,32,20,'#53565e');
    glyph(sidebar,202,32,20,'#53565e');
    box(13,68,202,41,12,W,'#e4e5ea');
    glyph(pencil,35,88,19); txt('新对话',55,89,15,ink,550);
    label('⌘ K',189,89,12,'#92949b');
    [
      ['AI 创作','M3 8h18v12H3zM3 16l5-5 5 5 3-3 5 5M7 4h10'],
      ['云盘','M7 19a5 5 0 1 1 0-10 6 6 0 0 1 12 1 4.6 4.6 0 0 1-1 9z'],
      ['智能体','M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v6H4zM14 18h6m-3-3v6'],
      ['项目',folder],
    ].forEach(([name,d],i)=>{
      glyph(d,34,138+i*39,19,'#474a53');
      txt(name,55,139+i*39,14,'#353741',500);
      if (i===3) glyph(plus,191,138+i*39,16,gray);
    });
    txt('历史对话',23,303,12,gray); glyph(right,79,303,11,gray);
    const chats=['追踪第二次点击','一条没有回音的消息','浏览器离线时发生了什么','小恐龙的像素画','做一个会呼吸的光标','异步事件与时间差','雨夜列车的分镜'];
    chats.forEach((v,i)=>{
      const y=341+37*i;
      if(!i){box(12,y-17,204,34,10,'#e8eaef');dots(193,y,gray);}
      txt(v,24,y,14,i?'#50535d':ink,i?400:550);
    });
    dot(32,626,15,'#d6e6ff');label('H',32,627,15,'#3062a7','center',700);
    txt('HUSH',55,627,14,ink,550); dots(196,626,ink);
    txt('追踪第二次点击',254,29,16,ink,600); icon('down',379,28,16,gray);
    glyph('M4 11v7q0 3 3 3h10q3 0 3-3v-7M12 15V3M7 8l5-5 5 5',1197,28,18);
    txt('分享',1212,29,13); dots(1255,29,ink);
    box(1273,289,5,209,3,'#e6e6ea');
  }
  function replyTools(x,y) {
    const actions=[copy,'M3 11h4v10H3zM7 11q4-3 5-9 4 0 2 7h5q3 0 2 4l-2 7H7',
      'M3 13h4V3H3zM7 13q4 3 5 9 4 0 2-7h5q3 0 2-4l-2-7H7',
      'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14'];
    actions.forEach((d,i)=>glyph(d,x+i*32,y,16,gray));
    icon('reload',x+128,y,16,gray,1.65);
    dots(x+160,y,gray);
  }

  routeStage(3,()=>{
    const asks=[
      [848,76,316,'我只点了一次，为什么会有两个请求？'],
      [895,226,269,'能帮我找出第二次是谁点的吗？']
    ];
    const answers=[
      ['我查到了另一条记录，它跟你的点击只差了一帧。','const echo = events.find(e => e.time === first.time + 16);'],
      ['两个请求坐标完全相同，但第二条的来源是一支虚拟指针。','const source = echo.pointerType ?? "unknown";'],
      ['这支指针正在逐帧重放你的动作，连撤销也没落下。','const replay = history.filter(e => e.pointerId === 404);']
    ];
    let elapsed=0,index=0,stopped=0,burst=0,interrupts=0,casts=0,miss=0;
    const chargeAt=4.45,fireAt=8.45,bx=1129,by=588;
    function stream(){
      const [answer,snippet]=answers[index];
      const words=answer.slice(0,7+Math.floor(elapsed*9));
      const chars=snippet.slice(0,8+Math.floor(Math.max(0,elapsed-2.15)*25));
      return {words,chars,w:words.length*16+46,bridge:136+chars.length*7.9,
        charging:elapsed>=chargeAt && !stopped && !burst};
    }
    function restart(){
      index=(index+1)%answers.length;
      stopped=burst=elapsed=0;
    }
    function stop(g,source) {
      if(stopped||burst) return;
      if(source!=='blade' && Math.hypot(g.p.x-bx,g.p.y-30-by)>132) {
        miss=.65; return;
      }
      if(stream().charging) {
        interrupts++;
        g.e.lock=Math.max(g.e.lock,1.45); g.e.stun=Math.max(g.e.stun,1.1);
        g.fx(g.e.x,g.e.y-35,blue,22);
        g.clearShots();
      }
      stopped=1.65; g.fx(bx,by,blue,14);g.sound(330);
    }
    function compose(g,charging) {
      c.save(); c.shadowColor='#1c294b19'; c.shadowBlur=19; c.shadowOffsetY=4;
      box(340,516,824,108,24,W,'#dedfe5'); c.restore();
      txt('发消息或输入 / 选择技能',362,544,16,'#a0a3ac');
      box(358,571,34,34,17,W,'#e5e6ea'); glyph(plus,375,588,19);
      box(402,571,119,34,17,'#edf3ff');
      glyph(loop,421,588,17,blue); txt('深度思考',436,589,14,blue,500); icon('down',503,588,14,blue);
      box(530,571,104,34,17,W,'#eaebef');
      glyph('M3 12h18M12 3q8 9 0 18-8-9 0-18M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0',548,588,17);
      txt('联网搜索',562,589);
      glyph(mic,1090,588,20);
      if(charging || miss>0){
        arc(bx,by,23+2*Math.sin(g.t*9),1,miss>0?'#4276fa':'#a8c4ff',2.5);
        box(982,572,84,32,16,'#edf4ff');
        label('停止生成',1024,589,14,blue,'center',550);
      }
      dot(bx,by,18,stopped||burst?'#e8e9ed':charging?blue:ink);
      if(stopped||burst) glyph(send,bx,by,21,gray);
      else box(bx-6,by-6,12,12,2,W);
      line(228,624.5,1280,624.5,'#f2f3f6');
      label('内容由 AI 生成，请仔细甄别',752,644,12,'#999ca6');
    }
    return {
      init(g){
        g.accent=blue;g.e.hp=g.e.max=22;
        Object.assign(g.e,{x:913,y:516,on:'composer'});
        g.p.x=284;
      },
      build(g){
        const {w,bridge}=stream();
        g.platform('composer',340,516,824);
        g.platform('answer-1',388,139,513);
        g.platform('stream',388,289,w);
        g.platform('code-bridge',388,348,bridge);
        g.platform('history',12,324,204);
        asks.forEach(([x,y,width],i)=>g.platform('ask-'+i,x,y,width));
        if(!stopped && !burst) g.button('stop',1104,563,50,50,stop);
        if(stream().charging) g.button('stop-text',982,572,84,32,stop);
      },
      tick(g,dt){
        miss=Math.max(0,miss-dt);
        if(stopped>0){stopped-=dt;if(stopped<=0) restart();return;}
        if(burst>0){burst-=dt;if(burst<=0) restart();return;}
        elapsed+=dt;
        if(elapsed<chargeAt)return;
        const e=g.e;
        e.lock=Math.max(e.lock,.06);
        if(elapsed<fireAt)return;
        const aim=Math.atan2(g.p.y-e.y,g.p.x-e.x);
        for(let i=-6;i<=6;i++){
          const a=aim+i*Math.PI*2/13;
          g.shot('e',e.x,e.y-30,315*Math.cos(a),315*Math.sin(a),2,blue);
        }
        g.fx(e.x,e.y-30,blue,30);g.sound(132);g.shake=.18;
        burst=1.65;casts++;
      },
      draw(g){
        const {words,chars,w,bridge,charging}=stream();
        doubaoChrome(g);
        for(const [x,y,width,text] of asks) {
          box(x,y,width,44,18,'#edf3ff');
          label(text,x+width/2,y+23,16,ink,'center',400,sans,width-24);
        }
        avatar(g,357,160,34);avatar(g,357,310,34);
        box(388,139,513,44,18,'#f7f8fa');
        txt('这两次请求的时间戳不同。你还记得第二次点击的位置吗？',404,162,16);
        replyTools(404,204);
        box(388,289,w,44,18,'#f7f8fa');txt(words,404,312,16);
        if(!stopped && elapsed<2.15) dot(388+w-16,311,4,blue);
        box(388,348,bridge,90,13,'#f7f8fa','#ebecf0');
        const end=388+bridge;
        txt('JavaScript',404,367,13,'#646876',550);
        glyph(copy,end-61,367,15,gray); txt('复制',end-48,368,13,'#656872');
        line(389,385,end-1,385,'#e7e9ed');
        const cx=404+code(chars.slice(0,5),404,411,14,'#8d46b3',500);
        const pos=cx+code(chars.slice(5),cx,411,14,'#22518b');
        if(!charging && !stopped && !burst) box(pos+2,402,2,17,1,blue);
        compose(g,charging);
        const ratio=clamp((elapsed-chargeAt)/(fireAt-chargeAt),0,1);
        const state=stopped?'已停止生成':burst?'已完成思考':charging?'深度思考中':'正在生成';
        glyph(loop,399,469,20,charging?blue:gray);
        txt(state,417,470,14,charging?blue:gray,500);
        if(charging){
          txt(Math.floor(elapsed-chargeAt)+' 秒',500,470,13,'#7096ed');
          box(388,489,bridge,3,2,'#e7efff');
          box(388,489,bridge*ratio,3,2,blue);
          const x=g.e.x,y=g.e.y-32,r=43+ratio*17;
          glow(x,y,94,'#408aff42');
          arc(x,y,r,1,'#6ca4ff55',3); arc(x,y,r,ratio,blue,3);
          for(let i=0;i<10;i++){
            const a=i*Math.PI/5+elapsed*2;
            const d=r+24*(1-(elapsed*1.6+i*.23)%1);
            dot(x+Math.cos(a)*d,y+Math.sin(a)*d,2,'#609aff');
          }
        }else if(!stopped && !burst){
          for(let i=0;i<3;i++)dot(486+7*i,470+1.8*Math.sin(g.t*6-i),1.65,gray);
        }
      },
      status(){
        const s=stream();
        return {charging:s.charging,stopped:stopped>0,charge:clamp((elapsed-chargeAt)/4,0,1),
          streamWidth:s.w,codeWidth:s.bridge,interrupts,casts};
      }
    };
  });


})();
