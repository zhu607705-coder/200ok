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

  routeStage(7,()=>{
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

  // The editor and the review pane share the same pending patch.
  const fg='#dddfe3', dim='#92969e', edge='#303237', green='#60da98', red='#ff7479';
  function traeMark(x,y,size,color=mint) {
    at(x-size/2,y-size/2,size/24,()=>{
      // TRAE's rectangular speech bubble and two diamond eyes.
      path('M0 3.4H24V20.6H3.43V17.14H0Z M3.43 6.85V17.14H20.57V6.85Z',color);
      for(const x of [9.6,16.45])at(x,12,1,()=>path('M0-2.42L2.42 0 0 2.42-2.42 0Z',color));
    });
  }
  function fileSymbol(x,y,type){
    const [cl,text]=type==='ts'?['#4fa8f5','TS']:type==='json'?['#edc75f','{}']:
      type==='css'?['#b994f4','#']:type==='md'?['#89c5fa','M↓']:['#f39957','<>'];
    label(text,x,y,12,cl,'center',750,mono);
  }
  const source=[
    "import { listen, dispatch } from './events'",
    '',
    'export function attach(target: Window) {',
    '  const seen = new Set<number>()',
    "  listen(target, 'click', (event) => {",
    '    const id = event.pointerId',
    '',
    '    dispatch(event.clone())',
    '    const frame = event.timeStamp',
    '    const key = frame + id',
    '',
    '    if (seen.has(key)) return',
    '    seen.add(key)',
    '    dispatch(event)',
    '    requestAnimationFrame(replay)',
    '  })',
    '}'
  ];
  const tokens=source.map(s=>s.split(/('[^']*'|\b(?:import|from|export|function|const|new|if|return|Set|Window|number)\b|\b\w+(?=\()|[{}()<>])/).filter(Boolean).map(v=>[v,
    v.startsWith("'")?'#fac197':/^(import|from|export|new|if|return)$/.test(v)?'#d6a1f1':
    /^(Set|Window|number)$/.test(v)?'#6ddbc1':/^(function|const)$/.test(v)?'#76b9f7':
    /^[{}()<>]$/.test(v)?'#f1ce72':/^\w+$/.test(v)?'#eddfa8':'#b3daff']));
  const row=i=>101+i*22;
  const diff=[3,7,11,14], pauseRows=[3,11];
  const acceptX=1098,rejectX=953,reviewY=387;
  function ideFrame(g){
    box(0,0,1280,660,0,'#191a1c');
    box(0,0,1280,38,0,'#161719');
    traeMark(21,19,21);txt('TRAE',40,20,15,W,750);
    ['文件','编辑','选择','查看','转到','运行','终端','帮助'].forEach((s,i)=>txt(s,101+i*45,20,13,'#c0c3ca'));
    icon('back',497,19,16,dim);icon('forward',524,19,16,'#595b61');
    box(550,6,290,26,7,'#232528',edge);icon('search',634,19,14,dim);
    label('second-click',700,20,13,fg);
    box(945,7,108,24,8,'#242529');box(946,8,51,22,7,'#3a3c40');
    label('IDE',971,20,12,W,'center',650);label('SOLO',1024,20,11,dim,'center',600);
    glyph(sidebar,1084,19,18,dim);glyph('M3 4h18v16H3zM3 14h18',1113,19,18,dim);
    glyph('M3 4h18v16H3zM15 4v16',1142,19,18,dim);
    line(1182,19,1193,19,dim);box(1217,14,10,10,1,null,dim);icon('close',1257,19,15,dim);
    line(0,37.5,1280,37.5,edge);
    const tools=['M4 3h11v15H4zM15 7h4v14H8v-3',null,branch,
      'M4 3l13 8-13 8zM15 15h6v6h-6z','M3 3h7v7H3zM14 4l5-2 2 6-5 2zM3 14h7v7H3zM14 14h7v7h-7z',
      'M4 5h16v12H9l-5 4zM8 9h8m-8 4h6'];
    tools.forEach((d,i)=>{
      if(!i){box(6,47,34,34,8,'#303236');box(0,50,2,28,1,mint);}
      if(d) glyph(d,23,64+i*46,21,i?dim:W);
      else icon('search',23,64+i*46,22,dim);
    });
    arc(23,556,10,1,dim,1.45);dot(23,553,3,dim);arc(23,565,6,.5,dim,1.5,Math.PI);
    arc(23,600,7.5,1,dim,2);arc(23,600,2.8,1,dim,1.4);
    for(let i=0;i<8;i++) at(23,600,1,()=>{c.rotate(i*Math.PI/4);line(0,7,0,10,dim,3);});
    line(46,38,46,624,edge);
    txt('资源管理器',62,59,13,fg,550);dots(222,59,dim);
    icon('down',61,90,14,dim);txt('SECOND-CLICK',74,91,12,fg,700);
    glyph(pencil,201,90,14,dim);glyph(folder,225,90,15,dim);
    const tree=[
      [0,'.trae'],[0,'node_modules'],[0,'public'],[0,'src',1],[1,'components'],
      [1,'core',1],[2,'events.ts'],[2,'pointer.ts'],[2,'render.ts'],[1,'styles'],
      [1,'main.ts'],[1,'style.css'],[0,'index.html'],[0,'package.json'],
      [0,'README.md'],[0,'tsconfig.json'],[0,'vite.config.ts']
    ];
    line(67,206,67,397,edge);line(81,253,81,330,edge);
    tree.forEach(([depth,name,open],i)=>{
      const x=62+depth*14,y=117+i*24,file=name.includes('.')&&name!=='.trae';
      if(i===7) box(47,y-12,198,24,0,'#263b32');
      if(!file){
        if(open)icon('down',x,y,14,dim);else glyph(right,x,y,14,dim);
        glyph(folder,x+17,y,16,open?green:'#c0a47e');
      }else fileSymbol(x+16,y,name.split('.').pop());
      txt(name,x+31,y+1,13.5,i===7?green:'#c5c8ce');
      if(i===7)txt('M',222,y,12,green);
    });
    ['大纲','时间线','引用'].forEach((s,i)=>{
      const y=547+i*31;
      line(46,y-15,245,y-15,edge);glyph(right,61,y,14,dim);txt(s,78,y,13,fg,500);
    });
    box(245,38,680,586,0,'#111214');
    box(245,38,680,36,0,'#191a1c');
    ['pointer.ts','events.ts','main.ts'].forEach((name,i)=>{
      const x=245+i*140;
      if(!i){box(x,38,140,36,0,'#111214');line(x,39,x+140,39,mint,2);}
      fileSymbol(x+18,56,'ts');txt(name,x+35,57,13,i?dim:green);
      if(!i){txt('M',x+102,57,12,green);icon('close',x+126,56,14,fg);}
      line(x+140,38,x+140,73,edge);
    });
    glyph('M6 4l13 8-13 8z',837,56,16,green);glyph('M3 4h18v16H3zM12 4v16',868,56,16,dim);dots(902,56,dim);
    txt('src   ›   core   ›',262,87,12,dim);fileSymbol(360,87,'ts');txt('pointer.ts   ›   ƒ  attach',376,87,12,dim);
    for (let i=0;i<55;i++){
      const y=108+i*2,w=(i*13%31)+9;
      box(853+(i%4)*4,y,w,1,0,i%7===3?'#4d745c':i%8===4?'#815152':'#414852');
    }
    box(846,101,66,89,0,'#ffffff0a');
    line(245,38,245,624,edge);line(925,38,925,624,edge);
    box(0,624,1280,36,0,'#1a1c1e');line(0,624,1280,624,'#383a3e');
    box(0,624,44,36,0,'#21664c');glyph('M6 6l6 6-6 6M18 6l-6 6 6 6',22,642,17,W);
    glyph(branch,65,642,17,fg);txt('main*',80,643,13,fg);icon('reload',132,642,15,dim);
    arc(169,642,6.4,1,dim,1.3);icon('close',169,642,9,fg);txt('1',181,643,13,fg);
    txt('△  0',201,643,13,fg);
    txt('行 12，列 24       空格: 2       UTF-8       LF        { }  TypeScript',788,643,12.5,fg);
    traeMark(1192,642,16);txt('TRAE',1207,643,12,fg,650);
    glyph('M3 18h18q-3-3-3-8a6 6 0 1 0-12 0q0 5-3 8M10 21h4',1258,642,16,dim);
  }
  function reviewPanel(choice,remaining){
    txt('AI 对话',945,58,14,fg,600);line(944,75,995,75,mint,2);
    txt('Webview',1014,58,13,dim);
    glyph(plus,1170,57,18,dim);icon('reload',1202,57,17,dim);dots(1234,57,dim);icon('close',1262,57,15,dim);
    line(926,76,1280,76,edge);
    box(984,101,273,75,13,'#282a2e');
    fileSymbol(1007,122,'ts');txt('pointer.ts',1024,123,13,'#a7b9d0');
    txt('检查一下为什么点击会重复触发。',1000,152,14,fg);
    traeMark(960,213,24);txt('Builder',981,214,16,W,650);icon('down',1048,213,14,dim);
    glyph(check,956,251,15,green,2);
    txt('已读取 2 个文件',973,252,13,dim);glyph(right,1072,251,12,dim);
    txt('同一帧里多分发了一次事件。我移除了重放',948,285,14,fg);
    txt('逻辑，并给指针事件加上了去重判断。',948,309,14,fg);
    box(943,341,316,89,10,'#1c1e21','#373a3e');
    fileSymbol(965,365,'ts');txt('pointer.ts',981,366,14,fg);
    code('+2',1177,366,13,green);code('-2',1206,366,13,red);
    glyph(right,1240,365,15,dim);
    for (const [kind,x] of [['Reject',rejectX],['Accept',acceptX]]) {
      const active=choice===kind,primary=kind==='Accept';
      const color=primary?'#10281e':fg;
      box(x,reviewY,141,32,7,primary?mint:'#2e3035');
      label(active?(primary?'Accepted':'Rejected'):kind,x+70,reviewY+17,13.5,color,'center',600);
      if(active){glyph(check,x+21,reviewY+16,15,color,2);box(x+5,reviewY+29,131*remaining/8,2,1,color);}
    }
    for(const [i,d] of [copy,branch].entries()) glyph(d,956+i*32,454,17,dim);
    icon('reload',1021,454,16,dim);dots(1053,454,dim);
    box(940,494,325,116,13,'#202225','#41444a');
    box(952,505,102,22,5,'#30333a');fileSymbol(966,516,'ts');txt('pointer.ts',980,517,12,fg);
    txt('输入 / 使用指令，@ 引用上下文',955,548,14,dim);
    glyph(plus,962,588,16,fg);txt('Builder',981,589,13,green,600);icon('down',1034,588,13,green);
    txt('Auto',1060,589,13,fg);icon('down',1103,588,13,dim);
    glyph(mic,1198,588,17,dim);box(1225,574,29,28,8,'#35383c');glyph(send,1239,588,17,dim);
  }
  function terminal(g,jets){
    box(246,477,678,147,0,'#161719');line(245,477,925,477,edge);
    ['问题   1','输出','调试控制台','终端','端口'].forEach((name,i)=>{
      txt(name,[263,333,387,482,536][i],498,13,i===3?W:dim);
    });
    line(481,512,510,512,mint,2);
    code('>_ zsh',718,498,13,dim);glyph(plus,797,498,16,fg);
    icon('down',819,498,13,dim);dots(850,498,dim);icon('close',902,498,14,dim);
    code('➜  second-click',266,532,13,green);code('git:(main)  npm run dev',411,532,13,fg);
    code('[vite]  Uncaught Error: duplicate pointer event',266,554,14,'#ff7575');
    code('        at attach (src/core/pointer.ts:15:5)',266,575,13,'#be8e91');
    for(const {x,height,warn} of jets){
      const v=height/166;
      if(warn||v>0)glow(x,624,96+v*42,'#ff35164d');
      box(x-70,620,140,4,2,warn||v>0?'#ff6243':'#893738');
      if(v>0){
        for(let i=-3;i<=3;i++){
          const u=x+i*16,h=height*(1-.164*Math.abs(i))*(.96+.04*Math.sin(i+23*g.t));
          const sway=Math.sin(g.t*18+i*1.5)*11;
          at(u,624,1,()=>{
            path('M-15 0Q-14 '+(-h*.6)+' '+sway+' '+(-h)+'Q2 '+(-h*.51)+' 15 0Z','#ff421bcb');
            path('M-9 0Q-5 '+(-h*.26)+' '+sway*.5+' '+(-h*.72)+'L11 0Z','#ffb52a');
          });
          const k=(g.t*2+i*.08)%1;
          code(i%2?'!':'0',u,613-h*k,12,'#ffdb9d');
        }
      }
      label(warn?'! Error !':'Error',x,606,15,v>0||warn?'#fff4d4':'#f26762','center',650,mono);
    }
  }
  routeStage(8,()=>{
    let choice='',remaining=0,freeze=0,breaker=-1,cool=0,breaks=0,standing=null;
    const towers=[[285,75],[405,90],[532,60]];
    const pick=kind=>g=>{
      if(remaining>0)return;
      choice=kind;remaining=8;g.sound(kind==='Accept'?740:415);
      g.fx((kind==='Accept'?acceptX:rejectX)+70,reviewY,kind==='Accept'?mint:red);
    };
    function debug(g,i){
      if(cool>0)return;
      freeze=2.2;cool=6;breaker=i;breaks++;
      g.e.lock=Math.max(g.e.lock,freeze);
      g.e.vx=0;g.fx(262,row(i)+11,red);g.sound(290);
    }
    function patch(t,i){
      const add=(i===3||i===11),w=add?(i===3?436:518):(i===7?506:461);
      const phase=(t+(i===3?1.8:i===7?.6:i===11?.53:2.1))%6;
      const ratio=choice?Number(add===(choice==='Accept')):add?
        clamp(Math.min(phase*1.55,(5.25-phase)*2),0,1):Number(phase<4.5);
      return {add,len:ratio*w,ttl:4.5-phase,color:add?green:red};
    }
    function flames(t){
      return [353,579,806].map((x,i)=>{
        const time=(t+1.9*i)%5.7;
        const height=time<4.5?0:166*Math.sin((time-4.5)*Math.PI/1.2);
        return {x,height,warn:time>=3.6&&time<4.5};
      });
    }
    return {
      init(g){
        g.dark=true;g.accent=mint;g.e.hp=g.e.max=24;
        Object.assign(g.e,{x:1120,y:494,on:'chat'});
      },
      build(g){
        towers.forEach(([y,x],i)=>g.platform('tree-'+i,x,y,245-x));
        g.platform('chat',940,494,325);
        g.platform('accept',acceptX,reviewY,141);g.platform('reject',rejectX,reviewY,141);
        if(!choice) {
          g.button('accept',acceptX,reviewY,141,32,pick('Accept'));
          g.button('reject',rejectX,reviewY,141,32,pick('Reject'));
        }
        for(const i of diff){
          const {len}=patch(g.t,i);
          if(len>=10)g.platform('diff-'+(i+1),277,row(i),len);
        }
        if(!cool)for(const i of pauseRows)g.button('breakpoint-'+(i+1),248,row(i)-4,28,30,g=>debug(g,i));
      },
      tick(g,dt){
        remaining=Math.max(0,remaining-dt);
        if(!remaining)choice='';
        if(!choice && g.p.on!==standing && (g.p.on==='accept'||g.p.on==='reject'))pick(g.p.on==='accept'?'Accept':'Reject')(g);
        standing=g.p.on;
        cool=Math.max(0,cool-dt);freeze=Math.max(0,freeze-dt);
        if(freeze>0){g.e.lock=Math.max(g.e.lock,freeze);g.e.vx=0;}
        for(const {x,height} of flames(g.t)) {
          const p=g.p,dx=Math.abs(p.x-x);
          if(height>8 && dx<63 && p.y>624-height*(1-.009*dx)) g.hit(p,1,(p.x<x?-1:1)*158,-380);
        }
      },
      draw(g){
        ideFrame(g);
        line(336,167,336,432,'#282b30');line(354,214,354,408,'#282b30');
        tokens.forEach((parts,i)=>{
          const y=row(i),cy=y+11;
          let x=333;
          if(diff.includes(i)){
            const {add,len,ttl,color}=patch(g.t,i);
            if(len>=10){
              box(277,y,len,22,0,add?'#163c2b':'#491f26');
              line(277,y+1,277+len,y+1,color,1.8);
              if(!add && !choice){
                box(277,y+20,len*ttl/4.5,2,0,red);
                code(ttl.toFixed(1)+'s',277+len-48,cy,12,red,600);
              }
            }
            code(add?'+':'-',311,cy,15,color,700);
            if(len<10){c.save();c.globalAlpha=.28;}
          }
          label(String(i+1),298,cy,12,'#83898f','right',400,mono);
          for(const [v,color] of parts) x+=code(v,x,cy,14,color);
          if(diff.includes(i)&&patch(g.t,i).len<10)c.restore();
        });
        for(const i of pauseRows){
          const y=row(i)+11,active=freeze>0&&breaker===i;
          dot(262,y,6.5,cool&&!active?'#703537':'#ec5358');
          if(active){glow(262,y,23,'#ff424283');arc(262,y,10,freeze/2.2,W,1.5);}
          else if(cool)arc(262,y,9,1-cool/6,red,1.5);
        }
        reviewPanel(choice,remaining);
        terminal(g,flames(g.t));
        if(freeze>0){
          const x=g.e.x,y=g.e.y-33;
          arc(x,y,48,freeze/2.2,red,2.4);glow(x,y,70,'#ff4e5d33');
          box(x+26,y-18,27,27,7,'#d74950');
          box(x+34,y-11,4,13,1,W);box(x+41,y-11,4,13,1,W);
        }
      },
      status(g){
        return {choice,remaining,freeze,cool,breaks,
          diff:diff.map(i=>patch(g.t,i).len),jets:flames(g.t)};
      }
    };
  });

  routeStage(9,()=>{
    const effects=[
      {name:'伤害 × 3',field:'power',value:3},
      {name:'攻速 × 3',field:'haste',value:3},
      {name:'闪避 0.08 s',field:'dashCD',value:.08},
      {name:'移速 × 2',field:'move',value:2}
    ];
    const base={move:1.37,haste:1.55,dashCD:.29,power:1};
    let active=null,prompt=null,cooldown=0,count=0,last=-1;
    function spawn() {
      const i=last<0?Math.floor(Math.random()*effects.length):
        (last+1+Math.floor(Math.random()*(effects.length-1)))%effects.length;
      last=i;prompt={x:Math.round(268+Math.random()*744),i,life:5.5};
    }
    function capsule(x,y,name,ratio) {
      c.save();c.shadowColor='#008e5325';c.shadowBlur=14;c.shadowOffsetY=5;
      box(x-77,y-19,154,38,19,'#dafce8','#64dfa2');c.restore();
      glyph('M14 2 4 14h7l-1 8 10-12h-7z',x-54,y,16,'#00824d',2);
      label(name,x+7,y+1,14,'#005e38','center',600);
      arc(x+58,y,6,1,'#9bdfbc',1.5);arc(x+58,y,6,ratio,'#009657',2);
    }
    return {
      init(g){
        Object.assign(g,base,{speed:1.17,accent:'#08ae66'});
        Object.assign(g.e,{noShots:true,aggression:1.4,hp:30,max:30});
        spawn();
      },
      build(){}, // No collision surfaces besides the page's baseline.
      tick(g,dt){
        if(active){
          active.life-=dt;
          if(active.life<=0){Object.assign(g,base);active=null;cooldown=1.1;}
        }else if(prompt){
          prompt.life-=dt;
          const p=g.p;
          if(Math.abs(prompt.x-p.x)<84 && p.y>=562){
            const buff=effects[prompt.i];
            active={i:prompt.i,life:3.8}; prompt=null;count++;
            g[buff.field]=buff.value;
            g.fx(p.x,p.y-34,'#00d681',19);g.sound(880);
          }else if(prompt.life<=0){prompt=null;cooldown=.65;}
        }else if((cooldown-=dt)<=0)spawn();
        if(g.e.hp<g.e.max*.5)g.e.aggression=1.68;
      },
      draw(g){
        box(0,0,1280,660,0,W);
        traeMark(557,222,48,'#12d67c');
        txt('TRAE',593,224,40,'#101512',800);
        box(710,206,62,28,7,'#e4faee');label('轻量版',741,221,14,'#007842','center',600);
        box(331,282,618,92,19,W,'#e2e5e4',1.2);
        txt('描述你想实现的功能…',353,309,15,'#a4a9a6');
        glyph(plus,360,350,18,'#585e5b');
        txt('Auto',389,351,13,'#5a605d',500);icon('down',429,350,14,gray);
        if(active) capsule(640,343,effects[active.i].name,active.life/3.8);
        box(903,331,34,32,10,active?mint:'#f0f2f1');
        glyph(send,920,347,20,active?'#0d633e':'#a9b0ad',2);
        box(0,624,1280,36,0,'#f8faf9');line(0,624,1280,624,'#dce5e0',1);
        if(prompt){
          const y=581+4*Math.sin(g.t*4);
          capsule(prompt.x,y,effects[prompt.i].name,prompt.life/5.5);
          box(prompt.x-25,622,50,2,1,'#9cdaba');
        }
        if(active){
          const x=g.p.x,y=g.p.y-31;
          glow(x,y,59,'#00d57d2e');
          arc(x,y,42,active.life/3.8,'#02c16e',2);
        }
      },
      status(g){
        return {prompt:prompt&&{...prompt,name:effects[prompt.i].name},buff:active&&{...active,name:effects[active.i].name},
          picked:count,speed:g.speed,haste:g.haste,move:g.move,dashCD:g.dashCD,power:g.power};
      }
    };
  });
})();
