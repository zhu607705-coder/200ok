'use strict';

// Local epilogue. All content stays in this game session, including drafts.
const messenger=(()=>{
 let root,roamButton,dialog,session;
 const impact=makeBladeContact();
 let targets=[],moving=null;
 function settle(){
   if(!moving)return;
   moving.style.translate=moving.style.rotate=moving.style.filter='';
   moving=null;
 }
 function tick(){
   const stop=impact.tick(),hit=impact.hit;
   if(moving){
     if(!hit||hit.age>=16)settle();
     else if(!combatMotion.matches){
       const t=hit.age/16;
       const k=hit.side*Math.sin(t*2*Math.PI)*(1-t)**2;
       const badge=moving.tagName==='I';
       moving.style.translate=(k*(badge?45:14))+'px '+(-Math.sin(t*Math.PI)*(badge?26:4))+'px';
       moving.style.rotate=(k*3)+'deg';
       if(hit.age>=5)moving.style.filter='';
     }
   }
   return stop;
 }
 // A swept segment tests the same visible bounds as the platform layer.
 function strike(x,y,dx,dy,power=0,back=false,wave=false){
   let best=null,dist=Infinity;
   const pad=(wave?8:13)*valley.scale();
   for(const target of targets){
     const {left,right,top,bottom}=target;
     if(Math.max(x,x+dx)<left||Math.min(x,x+dx)>right||
        Math.max(y,y+dy)<top-pad||Math.min(y,y+dy)>bottom+pad)continue;
     const hx=clamp(x+dx*.5,left,right),hy=clamp(y+dy*.5,top,bottom);
     const d=Math.hypot(hx-x,hy-y);
     if(d<dist){best={target,hx,hy};dist=d}
   }
   if(!best)return false;
   const {target,hx,hy}=best;
   settle();
   moving=target.node;
   if(moving)moving.style.filter='brightness(1.06) drop-shadow(0 0 5px #398affab)';
   impact.strike(hx,hy,Math.sign(dx)||valley.data.hero.face,wave?'wave':target.kind,power,back,valley.sound);
   return true;
 }
 const svg={
  message:'M4 4h16v13H10l-5 4v-4H3V4z M7 9h10 M7 13h6',
  doc:'M5 2h9l5 5v15H5z M14 2v6h5M8 12h8M8 16h6',
  calendar:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2',
  people:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a7 6 0 0 1 14 0v2M17 4q5 4 0 8M19 14q3 1 3 6',
  search:'M16 16l5 5M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0',
  star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  inbox:'M3 12l3-8h12l3 8v8H3zM3 12h6q3 6 6 0h6',
  close:'M5 5l14 14M5 19L19 5',back:'M15 4l-8 8 8 8',
  game:'M7 6h10q3 0 4 5l1 7q-1 5-7-1H9q-6 6-7 1l1-7q1-5 4-5M6 12h5M8.5 9.5v5M16 13h.1M18 10h.1',
  send:'M2 3l20 9-20 9 4-9ZM6 12h16',smile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 9h.1M16 9h.1M8 14q4 6 8 0',
  plus:'M4 12h16M12 4v16',pin:'M14 3l7 7-2 2-2-1-5 6-5-5 6-5-1-2zM9 15l-6 6',
  bot:'M3 8h18v12H3zM12 8V4M10 3h4M8 12v3M16 12v3',
  play:'M6 4v16l14-8Z',folder:'M2 5h8l2 3h10v12H2z',
  file:'M5 2h10l5 5v15H5zM15 2v6h5M9 13l-2 2 2 2M15 13l2 2-2 2',
  flag:'M5 22V4q3-3 7 0t8 0v11q-3 3-8 0t-7 0'
 };
 const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+svg[n]+'"/></svg>';
 const button=(id,name,body)=>'<button type="button" data-fs="'+id+'" aria-label="'+name+'" title="'+name+'">'+body+'</button>';
 const text=s=>String(s).replace(/[&<>"]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[k]));
 const $=q=>root.querySelector(q);
 function avatar(id){
   const a=id==='me'?['你','#2367e9']:session.threads[id];
   return '<span class="fs-avatar" style="--avatar:'+a[1]+'">'+(id==='rex'?'<canvas width="80" height="86" aria-hidden="true"></canvas>':a[2]?icon(a[2]):text(a[0][0]))+'</span>';
 }
 function pictures(){
   for(const img of root.querySelectorAll('.fs-avatar canvas')){
     const pen=img.getContext('2d');pen.clearRect(0,0,80,86);pen.drawImage(dinoMask,0,0);
   }
 }
 function chatData(){
   return {
    rex:['离线守门人','#ddecff',null,'刚刚',['信号回来了。我在离线缓存里找到了这个。','@log','喂，下一次断网，还一起跑吗？']],
    team:['第二次点击调查组','#3574ed','people','刚刚',['最后一台设备上线了。','大家都收到了两条请求，时间只差了 83 毫秒。','@log']],
    bot:['飞输助手','#7161dd','bot','1 分钟前',['网络连接已恢复，离线消息同步完成。','@heart']],
    radio:['夜航电台','#252a47','play','3 分钟前',['刚才直播间忽然安静了。','你定住的最后一条弹幕，落在了唱片上。']],
    echo:['回声','#467de5','message','7 分钟前',['输入框里落下的字，还能铺成一座桥。','我还留着那几个字。']],
    car:['试驾记录','#e47a30','doc','12 分钟前',['原片已保存。','试驾结束时检测到两次点击，第二个光标晚了 5 帧。','@log']],
    feed:['热榜速递','#e94558','flag','18 分钟前',['12 条新闻已修复。','置顶解除，热榜终于安静了。']],
    file:['文件助手','#16998a','folder','昨天',['你可以在这里查看旅途中留下的文件。','@log','@heart']]
   };
 }
 const title=k=>k==='log'?'第二次点击.log':'离线内核';
 function attachment(k){
   const info=k==='log'?'2 条请求 · 83 ms':'移速 +15%　弹跳 +15%　弱网免疫';
   return '<button type="button" data-fs="'+k+'" data-ledge class="fs-card '+k+'">'+
     (k==='log'?'<canvas width="760" height="176" class="fs-landscape" aria-hidden="true"></canvas>':'')+
     '<span class="fs-file"><i>'+(k==='log'?icon('file'):'♥')+'</i><span><b>'+title(k)+'</b><small>'+info+'</small></span><span class="fs-open">›</span></span></button>';
 }
 function landscapes(){
   for(const node of root.querySelectorAll('.fs-landscape')){
     const g=node.getContext('2d'),w=760,h=176;
     g.imageSmoothingEnabled=false;
     const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#b8d6ff');bg.addColorStop(1,'#ecf6ff');
     g.fillStyle=bg;g.fillRect(0,0,w,h);
     g.fillStyle='#fff5c8';g.beginPath();g.arc(584,67,40,0,Math.PI*2);g.fill();
     for(const [x,y,l] of [[72,44,96],[312,68,78],[642,33,46],[220,19,54]]){
       g.fillStyle='#ffffffba';g.fillRect(x,y,l,6);g.fillRect(x+12,y-6,l*.56,6);g.fillRect(x+29,y-12,17,6);
     }
     for(let j=0;j<2;j++)for(let x=0;x<w;x+=8){
       const y=8*Math.round((119+j*22+14*Math.sin(x*.026+j)+15*Math.sin(x*.013+2*j))/8);
       g.fillStyle=j?'#93bbed':'#b0cff4';g.fillRect(x,y,8,h-y);
     }
     g.fillStyle='#6699ce';g.fillRect(0,148,w,4);
     for(let i=0;i<45;i++)g.fillRect((i*173)%w,157+(i%3)*6,8+i%4*3,3);
     g.drawImage(dinoMask,126,62,80,86);
     g.font='bold 22px monospace';g.fillStyle='#285582';g.fillText('200 OK',612,138);
     g.setLineDash([6,8]);g.lineWidth=3;g.strokeStyle='#4076c9';g.beginPath();g.moveTo(213,101);g.quadraticCurveTo(322,30,448,74);g.stroke();
     for(const [x,y,col] of [[477,52,'#f25554'],[455,64,'#1c3e71']]){
       g.save();g.translate(x,y);g.fillStyle=col;g.fill(new Path2D('M0 0L2 42L13 31L22 49L30 45L21 27H38Z'));g.restore();
     }
   }
 }
 // A miniature of the actual player waits with the dinosaur on the composer.
 function companions(){
   if(!session||session.play)return;
   const node=$('.fs-pair'),g=node.getContext('2d');
   g.clearRect(0,0,node.width,node.height);
   g.save();g.scale(2,2);
   g.save();g.translate(40-player.x,75-player.y);tabCursor.render(g,.86);g.restore();
   g.imageSmoothingEnabled=false;
   g.translate(116,75);g.scale(-1,1);g.drawImage(dinoMask,-24,-52,48,52);
   if(session.replied){
     g.fillStyle='#f05a65';
     ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,y)=>{
       for(let i=0;i<row.length;i++)if(row[i]==='1')g.fillRect(31+i*2,y*2-62,2,2);
     });
   }
   g.restore();
 }
 function active(){return !!root}
 function editing(){return !!root&&(dialog.open||root.contains(document.activeElement)&&document.activeElement.matches('input,textarea,[contenteditable]'))}
 function roam(on){
   if(!root)return;
   if(dialog.open)dialog.close();
   networkControls.clear();
   settle();impact.reset();
   session.play=on;
   root.classList.toggle('playing',on);
   if(on)root.classList.remove('list-open');
   root.inert=on;
   canvas.classList.toggle('fs-playing',on);
   roamButton.innerHTML=icon(on?'message':'game')+(on?'回到消息':'漫游');
   if(on)canvas.focus({preventScroll:true});else roamButton.blur();
   measure();
 }
 function mode(id){
   session.mode=id;session.query='';session.group='all';
   root.classList.add('list-open');
   list();
 }
 function list(){
   const {threads,mode,group,query,unread,pins}=session;
   const nav=[['message','消息'],['doc','云文档'],['calendar','日历'],['people','通讯录']];
   $('.fs-nav').innerHTML=nav.map(([key,word])=>button('nav-'+key,word,icon(key)+'<span>'+word+'</span>')).join('');
   $('[data-fs=nav-'+mode+']').setAttribute('aria-pressed','true');
   const groups=[['all','inbox','全部'],['unread','message','未读'],['pinned','pin','置顶'],['people','people','单聊'],['group','people','群组'],['star','star','收藏']];
   $('.fs-groups').innerHTML='<strong>消息分组</strong>'+groups.map(([key,i,name])=>button('group-'+key,name,icon(i)+name+(key==='unread'&&unread.size?'<small>'+unread.size+'</small>':''))).join('');
   $('[data-fs=group-'+group+']').setAttribute('aria-pressed','true');
   $('.fs-groups').hidden=mode!=='message';
   $('[data-fs=unread]').setAttribute('aria-pressed',group==='unread');
   $('.fs-list-title').textContent=mode==='message'?(groups.find(x=>x[0]===group)[2]+'消息'):nav.find(x=>x[0]===mode)[1];
   const matches=s=>s.toLowerCase().includes(query.toLowerCase().trim());
   let ids=Object.keys(threads).filter(id=>{
     if(mode==='people'&&id==='team')return false;
     if(mode==='message'&&group==='unread'&&!unread.has(id))return false;
     if(mode==='message'&&group==='pinned'&&!pins.has(id))return false;
     if(mode==='message'&&group==='group'&&id!=='team')return false;
     if(mode==='message'&&group==='people'&&id==='team')return false;
     return matches([threads[id][0],...threads[id][4].map(v=>typeof v==='string'?(v.startsWith('@')?title(v.slice(1)):v):v.body)].join(' '));
   });
   ids.sort((a,b)=>Number(pins.has(b))-Number(pins.has(a)));
   const resources=mode==='doc'||group==='star';
   let content;
   if(resources){
     content=['log','heart'].filter(key=>matches(title(key))&&(group!=='star'||session.stars.has(key))).map(key=>
       button(key,title(key),icon(key==='log'?'file':'star')+'<span>'+title(key)+'</span>')).join('');
   }else if(mode==='calendar'){
     content=[['feed','09:00','热榜修复'],['car','09:12','试驾复盘'],['echo','09:17','核对点击记录'],['radio','09:21','夜航直播'],['rex','09:24','恢复网络']].filter(r=>matches(r.join(' '))).map(([id,t,x])=>button('chat-'+id,x,'<time>'+t+'</time>'+x)).join('');
   }else{
     content=ids.map(id=>{
       const [name,,,when,msg]=threads[id],v=msg.at(-1),last=typeof v==='string'?(v.startsWith('@')?'[文件] '+title(v.slice(1)):v):v.body;
       return button('chat-'+id,name,avatar(id)+'<span class="fs-row"><span><b>'+name+'</b>'+(pins.has(id)?icon('pin'):'')+'<time>'+when+'</time></span><small>'+text(last)+'</small></span>'+(unread.has(id)?'<i></i>':''));
     }).join('');
   }
   $('.fs-list').innerHTML=content||'<p>'+(group==='star'?'还没有收藏文件':'没有匹配的内容')+'</p>';
   $('.fs-list').classList.toggle('resources',resources||mode==='calendar');
   $('.fs-list [data-fs=chat-'+session.id+']')?.setAttribute('aria-pressed','true');
   $('.fs-search input').value=query;$('.fs-count').textContent=unread.size||'';
   pictures();
 }
 function chat(){
   const id=session.id,[name,,,,messages]=session.threads[id];
   $('.fs-person').innerHTML=avatar(id)+'<span><b>'+name+'</b><small>'+(id==='team'?'群聊 · 6 位成员':'在线')+'</small></span>';
   $('[data-fs=pin]').setAttribute('aria-pressed',session.pins.has(id));
   $('.fs-stream').innerHTML='<div class="fs-date">'+(id==='rex'?'网络已恢复　·　刚刚':'今天')+'</div>'+
     messages.map((m,i)=>{
       const own=typeof m!=='string';
       const body=own?m.body:m;
       const asset=!own&&body.startsWith('@');
       const first=i===0||typeof messages[i-1]!==typeof m;
       return '<div class="fs-msg '+(own?'mine':'')+'">'+(first?avatar(own?'me':id):'<span class="fs-spacer"></span>')+
         (asset?attachment(body.slice(1)):'<div data-ledge class="fs-bubble">'+text(body)+'</div>')+'</div>';
     }).join('');
   const input=$('.fs-write');
   input.placeholder='发送给 '+name;input.value=session.drafts[id]||'';
   $('.fs-quick').hidden=id!=='rex';
   $('[data-fs=yes]').hidden=$('[data-fs=later]').hidden=session.replied;
   $('[data-fs=home]').hidden=!session.replied;
   $('.fs-pair').hidden=id!=='rex';
   $('.fs-stream').classList.toggle('fs-replied',id==='rex'&&session.replied);
   $('.fs-send').disabled=!input.value.trim();
   $('.fs-stream').scrollTop=$('.fs-stream').scrollHeight;
   pictures();landscapes();measure();companions();
 }
 function send(value){
   const v=value.trim();if(!v)return;
   const t=session.threads[session.id];t[4].push({body:v});t[3]='刚刚';
   session.drafts[session.id]='';
   if(session.id==='rex'&&!session.replied){
     session.replied=true;
     const agreed=v==='一起跑！'||v==='下次换我等你';
     t[4].push(agreed?'那就说好了。下次见！':'收到啦。这回，只响了一声。');
   }
   if(valley.sound)tone(612,930,.10);
   list();chat();
 }
 function details(key){
   session.detail=key;
   const isLog=key==='log';
   dialog.innerHTML='<div class="fs-detail-head">'+icon(isLog?'file':'star')+'<b>'+title(key)+'</b>'+button('save','收藏文件',icon('star'))+button('close','关闭',icon('close'))+'</div>'+
     (isLog?'<canvas width="760" height="176" class="fs-landscape" aria-hidden="true"></canvas><p>离线缓存已恢复</p><div class="fs-request"><span>第 1 次点击</span><b>+ 0 ms</b><small>打开今日头疼</small></div><div class="fs-request alert"><span>第 2 次点击</span><b>+ 83 ms</b><small>404 请求访问其他标签页</small></div><p>你只点了一次。83 毫秒后，404 模仿你的动作，试图访问其余标签页。</p>':
      '<h2>♥　离线内核已装备</h2><p>移动速度 +15%　下劈弹跳 +15%　弱网免疫</p>')+
      '<div class="fs-detail-foot">'+button('close','返回会话','返回会话')+'</div>';
   dialog.querySelector('[data-fs=save]').setAttribute('aria-pressed',session.stars.has(key));
   dialog.showModal();landscapes();
 }
 function measure(){
   if(!root)return;
   root.style.top=layout.shell+'px';
   roamButton.style.top=(layout.shell+32)+'px';
   settle();targets=[];session.edges=[];
   if(!session.play)return;
   const area=$('.fs-stream').getBoundingClientRect();
   const listBox=$('.fs-list').getBoundingClientRect();
   for(const dot of root.querySelectorAll('.fs-list i')){
     const r=dot.getBoundingClientRect();
     if(r.width&&r.top>=listBox.top&&r.bottom<=listBox.bottom)
       targets.push({node:dot,kind:'badge',left:r.left,right:r.right,top:r.top,bottom:r.bottom});
   }
   const cx=valley.X(623),s=valley.scale();
   targets.push({kind:'wall',left:cx-13*s,right:cx+13*s,top:valley.Y(48),bottom:valley.Y(0)});

   for(const [i,node] of Array.from(root.querySelectorAll('[data-ledge]')).entries()){
     const r=node.getBoundingClientRect();
     if(r.width<16||r.top<layout.shell)continue;
     if(node.closest('.fs-stream')&&(r.top<area.top||r.top>=area.bottom))continue;
     const y=node.classList.contains('fs-head')?r.bottom:r.top;
     if(y>=valley.ground())continue;
     session.edges.push(['fs-'+i,r.left,y,r.width]);
     if(node.matches('.fs-card,.fs-bubble'))
       targets.push({node,kind:'message',left:r.left,right:r.right,top:r.top,bottom:Math.min(area.bottom,r.bottom)});
   }
   // A double jump gains about 196 world units. Fill larger gaps with typing bubbles.
   const step=valley.scale()*155;
   const rows=session.edges.slice().sort((a,b)=>b[2]-a[2]);
   const center=r=>r[1]+r[3]/2;
   for(let i=1;i<rows.length;i++){
     const lower=rows[i-1],upper=rows[i],gap=lower[2]-upper[2];
     const count=Math.ceil(gap/step);
     const w=clamp(104*valley.ux(),52,116);
     for(let j=1;j<count;j++){
       const x=clamp(center(upper)+(j%2?1:-1)*valley.ux()*85,w,W-w);
       const top=lower[2]-gap*j/count;
       session.edges.push(['typing-'+i+'-'+j,x-w/2,top,w]);
       targets.push({kind:'message',left:x-w/2,right:x+w/2,top,bottom:top+clamp(22*s,16,27)});
     }
   }
 }
 function key(e){
   if(!root||e.isComposing)return false;
   if(e.code==='Escape'){
     if(dialog.open)dialog.close();
     else if(editing())document.activeElement.blur();
     else if(session.play)roam(false);
     else if(W<=740&&root.classList.contains('list-open'))root.classList.remove('list-open');
     else return false;
     return true;
   }
   if(editing()||e.metaKey||e.ctrlKey||e.altKey)return false;
   if(!session.play&&!e.repeat&&['KeyA','KeyD','KeyJ','KeyK','KeyW','KeyS','Space','ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].includes(e.code)){
     if(e.code==='Space'&&e.target.matches?.('button'))return false;
     roam(true);
   }
   return false;
 }
 function open(){
   if(root)close();
   session={threads:chatData(),id:'rex',mode:'message',group:'all',query:'',drafts:{},unread:new Set(['team','bot']),pins:new Set(['rex']),stars:new Set(),edges:[],play:false,replied:false};
   root=document.createElement('div');root.id='fs-desk';
   root.innerHTML='<aside class="fs-rail"><div class="fs-self">'+avatar('me')+'<span class="fs-count"></span></div><nav class="fs-nav"></nav>'+button('saved','收藏',icon('star')+'收藏')+'</aside>'+
     '<div class="fs-groups"></div><aside class="fs-inbox"><div class="fs-search">'+icon('search')+'<input type="search" placeholder="搜索" aria-label="搜索会话或消息" maxlength="64"></div><div class="fs-list-head"><strong class="fs-list-title"></strong>'+button('unread','筛选未读',icon('inbox'))+'</div><div class="fs-list"></div></aside>'+
     '<section class="fs-chat"><div class="fs-head" data-ledge>'+button('back','会话列表',icon('back'))+'<div class="fs-person"></div>'+button('pin','置顶会话',icon('pin'))+button('find','搜索消息',icon('search'))+button('files','会话文件',icon('folder'))+'</div>'+
     '<div class="fs-stream"></div><div class="fs-quick">'+button('yes','一起跑！','一起跑！')+button('later','下次换我等你','下次换我等你')+button('home','回到桌面','回桌面找林晓　↗')+'</div>'+
     '<div class="fs-compose" data-ledge><canvas class="fs-pair" width="304" height="150" aria-hidden="true"></canvas><textarea rows="2" maxlength="600" class="fs-write" placeholder="发送消息" aria-label="输入游戏消息"></textarea><div class="fs-actions">'+button('smile','添加表情',icon('smile'))+button('attach','查看附件',icon('plus'))+'<button type="button" class="fs-send" data-fs="send" aria-label="发送">'+icon('send')+'</button></div></div></section><dialog class="fs-detail"></dialog>';
   dialog=$('dialog');document.body.append(root);
   dialog.addEventListener('close',()=>{if(session)session.detail=null});
   roamButton=document.createElement('button');roamButton.type='button';roamButton.id='fs-roam';
   roamButton.onclick=()=>roam(!session.play);
   document.body.append(roamButton);
   const write=$('.fs-write');
   root.addEventListener('input',e=>{
     if(e.target===write){session.drafts[session.id]=write.value;$('.fs-send').disabled=!write.value.trim()}
     else if(e.target.matches('input')){session.query=e.target.value;list()}
   });
   write.addEventListener('keydown',e=>{
     if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
       e.preventDefault();if(!e.repeat)send(write.value);
     }
   });
   root.addEventListener('click',e=>{
     const b=e.target.closest('button[data-fs]');if(!b)return;
     const [action,k]=b.dataset.fs.split('-');
     switch(action){
       case 'nav':mode(k);break;
       case 'group':session.group=k;session.query='';session.mode='message';list();break;
       case 'chat':session.id=k;session.unread.delete(k);root.classList.remove('list-open');list();chat();break;
       case 'saved':mode('message');session.group='star';list();break;
       case 'pin':if(session.pins.has(session.id))session.pins.delete(session.id);else session.pins.add(session.id);list();chat();break;
       case 'unread':session.group=session.group==='unread'?'all':'unread';session.mode='message';list();break;
       case 'find':mode('message');$('.fs-search input').focus();break;
       case 'back':root.classList.add('list-open');break;
       case 'files':case 'attach':details(session.id==='bot'?'heart':'log');break;
       case 'log':case 'heart':details(action);break;
       case 'save':{
         const item=session.detail;
         if(session.stars.has(item))session.stars.delete(item);else session.stars.add(item);
         b.setAttribute('aria-pressed',session.stars.has(item));list();break;
       }
       case 'close':dialog.close();break;
       case 'smile':if(write.value.length-(write.selectionEnd-write.selectionStart)>write.maxLength-2)break;write.setRangeText('😊',write.selectionStart,write.selectionEnd,'end');write.dispatchEvent(new Event('input',{bubbles:true}));write.focus();break;
       case 'yes':case 'later':send(b.textContent);break;
       case 'home':networkControls.clear();valley.leave();location.hash='home';break;
       case 'send':send(write.value);write.focus();break;
     }
   });
   session.resize=new ResizeObserver(measure);session.resize.observe(root);
   session.resize.observe($('.fs-stream'));
   $('.fs-stream').addEventListener('scroll',measure);
   measure();list();chat();roam(false);
   offlineSource.decode().then(()=>{if(root){pictures();landscapes();companions()}}).catch(()=>{});
 }
 function close(){
   if(!root)return;
   settle();targets=[];impact.reset();
   session.resize.disconnect();dialog.close();root.remove();roamButton.remove();
   canvas.classList.remove('fs-playing');root=roamButton=dialog=session=null;
 }
 return {open,close,active,editing,key,measure,tick,strike,drawHit:impact.draw,get playing(){return !!session?.play},
   edges:()=>session?.edges||[],status:()=>session&&({thread:session.id,impact:impact.state(),playing:session.play,reply:session.replied,log:session.detail})};
})();
