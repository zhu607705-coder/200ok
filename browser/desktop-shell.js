'use strict';

// A session-local desktop. All files, settings, apps and network states live here.
function createDesktopShell({story,openChat,openNews,openBrowser,closeChat,opening}){
 const root=document.createElement('div');
 root.id='win-desk';
 root.hidden=true;
 root.innerHTML=`
   <div class="wd-icons"></div><div class="wd-windows"></div>
   <section class="wd-panel" hidden></section>
   <nav class="wd-task" aria-label="任务栏"></nav>
   <div class="wd-light"></div>`;
 document.body.append(root);
 const $=q=>root.querySelector(q);
 const dock=$('.wd-task'),panel=$('.wd-panel'),space=$('.wd-windows'),icons=$('.wd-icons');
 const paths={
  up:'M5 15l7-7 7 7',next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',
  wifi:'M2 8q10-9 20 0M5 12q7-7 14 0M8.5 16q3.5-3.5 7 0M12 19v.3',
  offline:'M3 3l18 18M8 6a16 16 0 0 1 14 2M2 8l2-1M5 12l3-2M8.5 16q3.5-3.5 7 0M12 19v.3',
  speaker:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  bell:'M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 20q2 2 4 0M12 2v1',
  quiet:'M3 3l18 18M18 13V9a6 6 0 0 0-8-5M6 7v7l-2 3h12M10 20q2 2 4 0',
  moon:'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z',
  bt:'M6 6l12 12-6 4V2l6 4L6 18',plane:'M2 13l8-4V4q2-5 4 0v5l8 4v2l-8-2v5l3 2v1H7v-1l3-2v-5l-8 2Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1 1M19 19l1 1M4 20l1-1M19 5l1-1',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  close:'M5 5l14 14M19 5L5 19',min:'M4 12h16',max:'M5 5h14v14H5Z',restore:'M4 8h12v12H4zM8 8V4h12v12h-4',
  plus:'M12 4v16M4 12h16',edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  undo:'M4 10h10a5 5 0 1 1 0 10H9M9 5l-5 5 5 5',
  refresh:'M20 10a8.5 8.5 0 1 0 0 5M20 4v6h-6',
  save:'M4 3h13l4 4v14H4ZM8 3v6h8V3M8 21v-8h9v8',
  power:'M12 2v9M6 5a9 9 0 1 0 12 0',check:'M4 13l5 5L20 6',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0',
  settings:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  photo:'M3 4h18v16H3ZM3 17l6-6 4 4 3-3 5 5M15 8h1',note:'M5 3h10l4 4v14H5ZM9 11h6M9 15h6',
  battery:'M2 7h18v10H2ZM22 11v2M5 10h10v4H5Z',
 };
 const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
 const esc=v=>String(v).replace(/[&<>"]/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
 const button=(id,title,html=esc(title))=>'<button type="button" data-wd="'+id+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+html+'</button>';
 const item=(id,name,icon)=>button(id,name,svg(icon)+esc(name));
 const icon=k=>'<span class="wd-icon wd-'+k+'" aria-hidden="true">'+
   (k==='chat'?'<img src="'+siteUI.asset('feishu.svg')+'" alt="">':k==='date'?'<b>'+today.getDate()+'</b>':k==='doc'?'<b>W</b>':k==='bin'?svg('trash'):k==='photo'?svg('photo'):k==='settings'?svg(k):'')+'</span>';
 const apps={start:'开始',folder:'文件资源管理器',chrome:phoneGlass.active()?'Safari':'Chrome',chat:'飞书',bin:'回收站',doc:'文档',photo:'照片',settings:'设置'};
 const files=[
   {id:1,type:'folder',name:'新建文件夹',parent:0},
   {id:2,type:'doc',name:'最终版_真的最终版.docx',parent:0,body:'末班车采访提纲\n\n核对末班车二次开门的时间。\n确认站台照片里的乘客。\n\n原图在桌面的「新建文件夹」里。'},
   {id:3,type:'photo',name:'航天城站.jpg',parent:1},
   {id:4,type:'doc',name:'最终版_2.docx',parent:0,body:'昨天也有人在同一站看见了另一个光标。',deleted:true}
 ];
 const file=id=>files.find(f=>f.id===Number(id));
 const inside=(f,id)=>f.parent===id&&!f.deleted;
 const windows=new Map(),selected=new Date();
 let month=new Date(selected.getFullYear(),selected.getMonth(),1),serial=4;
 let current='',folder=0,doc,saved=[],stack=0,menuAt,unread=true,cleared=false,returning=false;
 let volume=65,level=100,lang='中',muted=false,shownTime='08:59',sort=false;
 const prefs={wifi:true,bt:true,plane:false,quiet:false,moon:false};
 const labels={wifi:'Wi-Fi',bt:'蓝牙',plane:'飞行模式',quiet:'免打扰',moon:'夜间模式'};
 const pad=n=>String(n).padStart(2,'0');
 const dateLabel=d=>d.getFullYear()+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate());
 const today=new Date();
 function reachable(f){
   for(let entry=f;entry;entry=file(entry.parent))if(entry.deleted)return false;
   return true;
 }
 function shortcuts(){
   const visible=files.filter(f=>inside(f,0));
   if(sort)visible.sort((a,b)=>a.name.localeCompare(b.name,'zh'));
   const tile=(id,title,type)=>button(id,title,icon(type)+'<span>'+esc(title)+'</span>');
   icons.innerHTML=tile('bin','回收站','bin')+visible.map(f=>tile('file-'+f.id,f.name,f.type)).join('')+tile('chrome',apps.chrome,'chrome');
 }
 function tasks(){
   const keys=['start','folder','chrome','chat',...[...windows.keys()].filter(k=>!['folder','chrome','chat'].includes(k))];
   const active=front();
   const scroll=dock.querySelector('.wd-launch')?.scrollLeft||0;
   dock.innerHTML=button('weather','天气',icon('sun')+'<span>19°C<small>晴</small></span>')+
    '<div class="wd-launch">'+keys.map(k=>button('task-'+k,apps[k],icon(k)+(k==='chat'&&unread?'<sup>'+(returning?1:3)+'</sup>':''))).join('')+'</div>'+
    '<div class="wd-tray">'+button('tray','隐藏的图标',svg('up'))+button('language','输入法',lang)+
    button('quick','快速设置',svg(prefs.wifi?'wifi':'offline')+svg(muted||!volume?'mute':'speaker')+svg('battery'))+
    button('calendar','通知中心和日历','<span class="wd-clock">'+shownTime+'<small>'+dateLabel(today)+'</small></span>'+svg(prefs.quiet?'quiet':'bell'))+
    button('desktop','显示桌面','')+'</div>';
   for(const k of keys){
     const b=dock.querySelector('[data-wd="task-'+k+'"]');
     b.classList.toggle('running',windows.has(k));
     b.classList.toggle('active',active===k||k==='start'&&current==='start');
   }
   dock.querySelector('[data-wd="'+current+'"]')?.classList.add('active');
   const row=dock.querySelector('.wd-launch');
   row.scrollLeft=scroll;
   const selected=row.querySelector('.active');
   if(selected&&selected.offsetLeft+selected.offsetWidth>row.scrollLeft+row.clientWidth)
     row.scrollLeft=selected.offsetLeft+selected.offsetWidth-row.clientWidth;
 }
 function front(){
   let top=0,id='';
   for(const [key,el] of windows)if(!el.hidden&&+el.style.zIndex>top){top=+el.style.zIndex;id=key}
   return id;
 }
 function focusWin(id){
   const el=windows.get(id);if(!el)return;
   el.hidden=false;
   if(!el.classList.contains('wd-full'))place(el,el.offsetLeft,el.offsetTop);
   if(front()!==id||!el.style.zIndex)el.style.zIndex=++stack;
   for(const win of windows.values())win.classList.toggle('wd-front',win===el);
   tasks();
 }
 function minimize(id){
   const w=windows.get(id);if(!w)return;
   w.hidden=true;focusWin(front());tasks();
 }
 function closeWin(id){
   const w=windows.get(id);if(!w)return;
   windows.delete(id);w.remove();
   if(id==='chat')closeChat();
   focusWin(front());tasks();
 }
 function maximize(el){
   const on=el.classList.toggle('wd-full'),b=el.querySelector('[data-wd="max"]');
   b.innerHTML=svg(on?'restore':'max');b.title=on?'还原':'最大化';b.setAttribute('aria-label',b.title);
 }
 function controls(){
   return button('min','最小化',svg('min'))+button('max','最大化',svg('max'))+button('close','关闭',svg('close'));
 }
 function place(el,x,y){
   el.style.left=clamp(x,0,Math.max(0,innerWidth-el.offsetWidth))+'px';
   el.style.top=clamp(y,0,Math.max(0,space.clientHeight-el.offsetHeight))+'px';
 }
 function register(id,el){
   el.dataset.win=id;space.append(el);windows.set(id,el);
   const head=el.querySelector('header');
   const shift=(windows.size-1)%4*18;
   place(el,(innerWidth-el.offsetWidth)/2+shift,(space.clientHeight-el.offsetHeight)/2+shift);
   head.ondblclick=e=>{if(!e.target.closest('button'))maximize(el)};
   head.onpointerdown=e=>{
     if(e.button||e.target.closest('button')||el.classList.contains('wd-full'))return;
     const dx=e.clientX-el.offsetLeft,dy=e.clientY-el.offsetTop;
     head.setPointerCapture(e.pointerId);
     head.onpointermove=ev=>place(el,ev.clientX-dx,ev.clientY-dy);
     head.onlostpointercapture=()=>{head.onpointermove=null};
   };
   focusWin(id);
 }
 function windowFor(id,title){
   if(!windows.has(id)){
     const w=document.createElement('section');w.className='wd-window';
     w.innerHTML='<header>'+icon(id)+'<strong></strong>'+controls()+'</header><div class="wd-body"></div>';
     register(id,w);
   }
   const el=windows.get(id);el.querySelector('header strong').textContent=title;
   focusWin(id);return el.querySelector('.wd-body');
 }
 function attachChat(el){
   unread=false;
   if(!el.querySelector('[data-wd="min"]')){
     el.querySelector('[data-chat=close]').insertAdjacentHTML('beforebegin',button('min','最小化',svg('min'))+button('max','最大化',svg('max')));
   }
   register('chat',el);
 }
 function launch(id){
   dismiss();
   if(windows.has(id)){focusWin(id);return}
   if(id==='chat'){openChat();return}
   if(id==='folder'){folder=0;explorer();return}
   if(id==='bin'){recycle();return}
   if(id==='chrome'){browser();return}
   if(id==='settings')show('quick');
 }
 function task(id){
   if(id==='start'){toggle(id);return}
   if(front()===id){dismiss();minimize(id)}else launch(id);
 }
 function hideAll(){
   const visible=[...windows].filter(([,el])=>!el.hidden);
   if(visible.length){
     saved=visible.sort((a,b)=>a[1].style.zIndex-b[1].style.zIndex).map(([id])=>id);
     visible.forEach(([,el])=>el.hidden=true);
   }else {saved.forEach(focusWin);saved=[]}
   tasks();
 }
 function browser(){
   const body=windowFor('chrome','新标签页');
   body.innerHTML='<div class="wd-browser"><div class="wd-mark">Google</div><form>'+svg('search')+
    '<input type="search" aria-label="搜索网页" placeholder="搜索游戏中的网页" maxlength="60"></form><div class="wd-sites">'+
    button('google','新标签页',icon('chrome')+'新标签页')+button('article','末班车新闻',icon('photo')+'末班车新闻')+
    button('chat','林晓的消息',icon('chat')+'飞书消息')+'</div><div class="wd-matches"></div></div>';
   if(phoneGlass.active()){
     body.querySelector('.wd-mark').textContent='个人收藏';
     const reading=document.createElement('section');reading.className='sf-reading';
     reading.innerHTML='<strong>阅读列表</strong>'+button('article',story.title,'<img alt=""><span>'+esc(story.title)+'<small>touteng.example</small></span>');
     reading.querySelector('img').src=story.cover;
     body.querySelector('.wd-browser').append(reading);
     body.querySelector('[data-wd=google]').innerHTML='<b>G</b>Google';
   }
   const input=body.querySelector('input'),results=body.querySelector('.wd-matches');
   input.oninput=()=>{
     const q=input.value.trim().toLowerCase();
     const pages=[['article',story.title],['chat','飞书 · 林晓的消息'],['google','Google 新标签页']];
     results.innerHTML=q?pages.filter(([,v])=>v.toLowerCase().includes(q)).map(([key,s])=>button(key,s)).join('')||'没有找到相关网页':'';
   };
   body.querySelector('form').onsubmit=e=>{e.preventDefault();if(input.value.trim())results.querySelector('button')?.click();else openBrowser()};
 }
 function fileButton(f){
   return button('file-'+f.id,f.name,icon(f.type)+'<span>'+esc(f.name)+'</span>');
 }
 function explorer(){
   const name=folder?file(folder).name:'桌面';
   const parent=folder?file(file(folder).parent):null;
   const body=windowFor('folder',name);
   body.innerHTML='<div class="wd-path">'+(folder?item('root',parent?.name||'桌面','prev')+'<span>›</span><b>'+esc(name)+'</b>':'<b>桌面</b>')+
     '<div>'+item('new-folder','新建文件夹','plus')+item('new-doc','新建文档','note')+'</div></div><div class="wd-files"></div>';
   const rows=body.querySelector('.wd-files');
   const docs=files.filter(f=>inside(f,folder));
   rows.innerHTML=docs.map(f=>'<div>'+fileButton(f)+button('rename-'+f.id,'重命名',svg('edit'))+button('delete-'+f.id,'移到回收站',svg('trash'))+'</div>').join('')||'<p>此文件夹为空</p>';
 }
 function recycle(){
   const body=windowFor('bin','回收站'),deleted=files.filter(f=>f.deleted);
   body.innerHTML='<div class="wd-path"><b>回收站</b>'+(deleted.length?item('restore-all','全部还原','undo'):'')+'</div><div class="wd-files">'+
    (deleted.map(f=>'<div>'+icon(f.type)+'<span>'+esc(f.name)+'</span>'+item('restore-'+f.id,'还原','undo')+'</div>').join('')||'<p>回收站为空</p>')+'</div>';
 }
 function refreshFiles(){
   shortcuts();
   const order=[...windows].map(([k,w])=>[k,w.hidden,w.style.zIndex]);
   if(windows.has('folder'))explorer();
   if(windows.has('bin'))recycle();
   for(const [id,hidden,z] of order){
     const win=windows.get(id);win.hidden=hidden;win.style.zIndex=z;
   }
   focusWin(front());tasks();
 }
 function openFile(f){
   if(!f||f.deleted)return;
   if(f.type==='folder'){folder=f.id;explorer();return}
   const body=windowFor(f.type,f.name);
   if(f.type==='photo'){
     body.innerHTML='<img class="wd-station" alt="航天城站站台">'+button('article','打开相关新闻','打开相关新闻 ↗');
     const image=body.querySelector('img');
     image.src=story.cover;
     image.title='放大或还原照片';
     image.onclick=()=>maximize(windows.get('photo'));
   }else{
     doc=f;
     body.innerHTML='<div class="wd-path">'+item('save','保存','save')+'<small>已保存</small></div><textarea aria-label="文档正文" spellcheck="false"></textarea>';
     const edit=body.querySelector('textarea');edit.value=f.draft??f.body;
     const status=body.querySelector('small');
     edit.oninput=()=>{f.draft=edit.value;status.textContent='未保存'};
     if(f.draft!==undefined)status.textContent='未保存';
   }
 }
 function save(){
   if(!doc)return;
   doc.body=doc.draft??doc.body;delete doc.draft;
   windows.get('doc').querySelector('small').textContent='已保存到本次桌面';
 }
 function nameFile(type,f,parent){
   const title=f?'重命名':type==='doc'?'新建文档':'新建文件夹';
   show('name','<form><strong>'+title+'</strong><input required maxlength="48" aria-label="文件名"><small role="alert"></small><div>'+button('dismiss','取消')+'<button type="submit">确定</button></div></form>');
   const input=panel.querySelector('input');input.value=f?f.name:title;input.focus();input.select();
   panel.querySelector('form').onsubmit=e=>{
     e.preventDefault();const value=input.value.trim();
     if(!value||files.some(row=>row!==f&&inside(row,parent)&&row.name===value)){
       panel.querySelector('small').textContent=value?'已有同名项目':'请输入名称';return;
     }
     if(f){
       f.name=value;
       if(f===doc&&windows.has('doc'))windows.get('doc').querySelector('header strong').textContent=value;
     }else files.push({type,id:++serial,name:value,parent,body:''});
     dismiss();refreshFiles();
   };
 }
 function dismiss(){
   if(!current)return;
   current='';panel.hidden=true;panel.replaceChildren();panel.style.cssText='';tasks();
 }
 function show(id,html){
   current=id;panel.dataset.panel=id;
   panel.innerHTML=html??panels[id]();panel.hidden=false;panel.style.cssText='';
   if(id==='context'){
     panel.style.left=clamp(menuAt.x,6,innerWidth-panel.offsetWidth-6)+'px';
     panel.style.top=clamp(menuAt.y,6,innerHeight-panel.offsetHeight-54)+'px';
   }
   tasks();
   if(id==='start'){
     const input=panel.querySelector('input');
     const grid=panel.querySelector('.wd-grid');
     const initial=grid.innerHTML;
     input.oninput=()=>{
       const q=input.value.toLowerCase().trim();
       const matches=[...gridItems(),...files.filter(reachable).map(f=>['file-'+f.id,f.name,f.type])];
       grid.innerHTML=q?matches.filter(([,s])=>s.toLowerCase().includes(q)).map(([k,s,i])=>button(k,s,icon(i)+esc(s))).join('')||'<small>无搜索结果</small>':initial;
     };
     input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)grid.querySelector('button')?.click()};
     if(!navigator.maxTouchPoints)input.focus();
   }
 }
 function toggle(id){if(current===id)dismiss();else show(id)}
 function gridItems(){
   return [['folder','文件资源管理器','folder'],['chrome',apps.chrome,'chrome'],['chat','飞书','chat'],['bin','回收站','bin'],['settings','设置','settings'],['calendar','日历','date']];
 }
 function calendar(){
   const year=month.getFullYear(),m=month.getMonth(),offset=(month.getDay()+6)%7;
   const days=new Date(year,m+1,0).getDate();
   const same=selected.getFullYear()===year&&selected.getMonth()===m;
   let grid=[...'一二三四五六日'].map(day=>'<span>'+day+'</span>').join('')+'<span></span>'.repeat(offset);
   for(let day=1;day<=days;day++){
     const date=new Date(year,m,day);
     grid+=button('day-'+day,dateLabel(date),String(day)).replace('<button','<button aria-pressed="'+(same&&selected.getDate()===day)+'"');
   }
   return '<div class="wd-notifications"><div class="wd-between"><strong>通知</strong>'+(!cleared?button('clear','全部清除'):'')+'</div>'+
     (cleared?'<p>暂无新通知</p>':button('chat','林晓的飞书消息',icon('chat')+'<span><b>林晓</b><small>'+opening+'</small></span>'))+
     '</div><div class="wd-month"><div class="wd-between"><strong>'+year+' 年 '+(m+1)+' 月</strong><div>'+button('prev','上个月',svg('prev'))+button('today','今天')+button('next','下个月',svg('next'))+
     '</div></div><div class="wd-days">'+grid+'</div><small>'+dateLabel(selected)+'　'+(dateLabel(selected)===dateLabel(today)?'08:59　林晓发来消息':'没有日程')+'</small></div>';
 }
 function quick(){
   const tiles=Object.keys(labels).map(k=>button('toggle-'+k,labels[k],'<span>'+svg(k)+'</span>'+labels[k])
     .replace('<button','<button aria-pressed="'+prefs[k]+'"'));
   const slider=(name,ic,value,low)=>'<div class="wd-slider">'+button('adjust-'+name,name==='亮度'?'恢复亮度':'切换静音',svg(ic))+
     '<input aria-label="'+name+'" type="range" min="'+low+'" max="100" value="'+value+'"><output>'+value+'</output></div>';
   return '<div class="wd-toggles">'+tiles.join('')+
     button('language','输入法','<span>'+lang+'</span>输入法')+'</div>'+
     slider('亮度','sun',level,35)+slider('音量',muted||!volume?'mute':'speaker',muted?0:volume,0)+
     '<div class="wd-between wd-strip"><span>'+svg('battery')+' 86%</span><span>'+(prefs.wifi?'桌面网络已连接':'桌面网络已断开')+'</span></div>';
 }
 function lighting(){
   $('.wd-light').style.background=prefs.moon?'rgba(178,73,0,'+(.12+(100-level)/190)+')':'rgba(0,0,0,'+((100-level)/125)+')';
 }
 const panels={
   start:()=>'<label class="wd-search">'+svg('search')+'<input placeholder="搜索应用和文件" aria-label="搜索应用和文件"></label><strong>已固定</strong><div class="wd-grid">'+
     gridItems().map(([k,s,i])=>button(k,s,icon(i)+s)).join('')+'</div><strong>推荐的项目</strong><div class="wd-recent">'+
     files.filter(f=>reachable(f)&&f.type!=='folder').slice(0,3).map(fileButton).join('')+'</div><div class="wd-between wd-strip">'+
     item('profile','林晓的同事','user')+button('power','电源',svg('power'))+'</div>',
   profile:()=>'<strong>本地用户</strong><p>访客 · 此次游戏桌面</p>'+item('folder','打开桌面文件','note')+item('start','返回开始菜单','prev'),
   power:()=>'<strong>桌面电源</strong>'+item('sleep','睡眠','moon')+item('restart','重新开始序章','refresh'),
   restart:()=>'<strong>重新开始序章？</strong><p>本次桌面的文件和草稿将重置。</p>'+button('dismiss','取消')+button('restart-confirm','重新开始'),
   sleep:()=>button('wake','唤醒桌面',svg('power')+'唤醒桌面'),
   weather:()=>'<div class="wd-weather">'+icon('sun')+'<div><strong>西安　19°C</strong><div>晴　·　微风</div></div></div>'+
      '<div class="wd-between"><span>上午　19°</span><span>午后　24°</span><span>夜间　14°</span></div>'+item('article','本地新闻 · 末班车','note'),
   language:()=>'<strong>键盘布局</strong>'+['中','英'].map((k,i)=>button('lang-'+k,i?'英语（美国）':'中文（简体）',
     '<b>'+k+'</b><span>'+(i?'英语（美国）<small>美式键盘</small>':'中文（简体）<small>微软拼音</small>')+'</span>'+(k===lang?svg('check'):'')).replace('<button','<button aria-pressed="'+(k===lang)+'"')).join(''),
   tray:()=>button('chat','飞书',icon('chat'))+button('quick','快速设置',icon('settings'))+button('calendar','通知',svg('bell')),
   quick,calendar,
   context:()=>menuAt.file?item('file-'+menuAt.file,'打开','note')+item('rename-'+menuAt.file,'重命名','edit')+item('delete-'+menuAt.file,'移到回收站','trash'):
     item('refresh','刷新','refresh')+item('sort',sort?'按原顺序排列':'按名称排序','up')+
     item('new-folder','新建文件夹','plus')+item('new-doc','新建文档','note')+item('quick','显示与声音','settings')
 };
 function context(e){
   const target=e.target.closest?.('[data-wd^="file-"]');
   if(e.target!==canvas&&!icons.contains(e.target))return;
   e.preventDefault();
   menuAt={x:e.clientX,y:e.clientY,file:target?.dataset.wd.split('-')[1]};show('context');
 }
 function command(id,el){
   const [op,arg]=id.split('-'),f=file(arg);
   if(op==='task'){task(arg);return}
   if(['min','max','close'].includes(id)){
     const win=el.closest('[data-win]');
     if(id==='max')maximize(win);
     else if(id==='min')minimize(win.dataset.win);
     else closeWin(win.dataset.win);
     return;
   }
   if(op==='toggle'){
     prefs[arg]=!prefs[arg];
     if(arg==='plane'&&prefs.plane){prefs.wifi=false;prefs.bt=false}
     if((arg==='wifi'||arg==='bt')&&prefs[arg])prefs.plane=false;
     lighting();show('quick');return;
   }
   if(op==='adjust'){
     if(arg==='亮度')level=100;
     else if(!volume){muted=false;volume=50}
     else muted=!muted;
     lighting();show('quick');return;
   }
   if(op==='lang'){lang=arg;root.lang=lang==='中'?'zh-CN':'en-US';dismiss();return}
   if(op==='day'){selected.setFullYear(month.getFullYear(),month.getMonth(),+arg);show('calendar');return}
   if(id==='prev'||id==='next'||id==='today'){
     if(id==='today'){month=new Date(today.getFullYear(),today.getMonth(),1);selected.setTime(+today)}
     else month.setMonth(month.getMonth()+(id==='prev'?-1:1));
     show('calendar');return;
   }
   if(id==='clear'){cleared=true;show('calendar');return}
   if(id==='restart-confirm'){
     if(location.hash==='#home')location.hash='desktop';
     else location.reload();
     return;
   }
   if(id==='sleep'){show('sleep');return}
   if(Object.hasOwn(panels,id)){toggle(id);return}
   if(op==='new'||op==='rename'){
     const parent=f?f.parent:current==='context'?0:folder;
     nameFile(arg,f,parent);return;
   }
   dismiss();
   if(op==='file')openFile(f);
   else if(op==='delete'){
     f.deleted=true;
     if(folder&&!reachable(file(folder)))folder=0;
     if(doc&&!reachable(doc)&&windows.has('doc'))closeWin('doc');
     if(!reachable(file(3))&&windows.has('photo'))closeWin('photo');
     refreshFiles();
   }else if(op==='restore'){
     for(const r of arg==='all'?files:[f]){
       for(let row=r;row;row=file(row.parent)){
         if(!row.deleted)continue;
         const name=row.name;
         let n=1;
         while(files.some(other=>inside(other,row.parent)&&other.name===row.name))
           row.name=name+' ('+(n++)+')';
         row.deleted=false;
       }
     }
     refreshFiles();
   }else if(id==='root'){folder=file(folder)?.parent||0;explorer()}
   else if(id==='save')save();
   else if(id==='desktop')hideAll();
   else if(id==='article')openNews();
   else if(id==='google')openBrowser();
   else if(id==='sort'||id==='refresh'){
     if(id==='sort')sort=!sort;
     shortcuts();
     if(!combatMotion.matches)icons.animate([{opacity:.2},{opacity:1}],{duration:190});
   }else if(apps[id])launch(id);
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-wd]');if(!b)return;
   enableAudio();command(b.dataset.wd,b);
 });
 root.oninput=e=>{
   if(e.target.type!=='range')return;
   const n=Number(e.target.value);
   if(e.target.ariaLabel==='亮度'){level=n;lighting()}
   else{volume=n;muted=false;tasks();panel.querySelector('[data-wd="adjust-音量"]').innerHTML=svg(n?'speaker':'mute')}
   e.target.nextElementSibling.textContent=n;
 };
 root.onchange=e=>{if(e.target.ariaLabel==='音量'){enableAudio();tone(560,680,.13)}};
 root.onpointerdown=e=>{
   if(!panel.contains(e.target)&&!dock.contains(e.target))dismiss();
   const win=e.target.closest('[data-win]');
   if(win&&front()!==win.dataset.win)focusWin(win.dataset.win);
 };
 root.oncontextmenu=context;
 root.onkeydown=e=>{
   if(e.key==='Escape'&&current){e.preventDefault();dismiss()}
   else if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'&&front()==='doc'){e.preventDefault();save()}
   e.stopPropagation();
 };
 root.onkeyup=e=>e.stopPropagation();
 function resize(){
   for(const el of windows.values()){
     if(el.hidden||el.classList.contains('wd-full'))continue;
     place(el,el.offsetLeft,el.offsetTop);
   }
   if(current==='context')dismiss();
 }
 function stage(name){
   root.hidden=!['desk','chat','delivery','free'].includes(name);
   returning=name==='free'||name==='delivery'||(name==='chat'&&returning);
   if(name!=='chat')windows.delete('chat');
   if(name==='desk'&&front())focusWin(front());
   dismiss();tasks();
 }
 function tick(t){
   if(root.hidden)return;
   const min=(returning?565:539)+Math.floor(t/60);
   const next=pad(Math.floor(min/60)%24)+':'+pad(min%60);
   if(shownTime!==next){shownTime=next;dock.querySelector('.wd-clock').firstChild.textContent=next}
 }
 function targets(){
   return [...root.querySelectorAll('[data-wd]')].filter(el=>el.getClientRects().length).map(el=>{
     const {x,y,width:w,height:h}=el.getBoundingClientRect();
     return {id:el.ariaLabel||el.title,x,y,w,h};
   });
 }
 function key(e){
   if(root.hidden)return false;
   if(e.type==='keydown'&&e.key==='Escape'&&!current&&front()&&front()!=='chat'){
     e.preventDefault();e.stopImmediatePropagation();closeWin(front());return true;
   }
   if(e.type==='keydown'&&e.key==='Escape'&&current){
     e.preventDefault();e.stopImmediatePropagation();dismiss();return true;
   }
   return e.target instanceof Node&&root.contains(e.target);
 }
 shortcuts();tick(0);
 function mobileAction(id,q){
   if(id==='closeBrowser')closeWin('chrome');
   else if(id==='reloadBrowser')browser();
   else if(id==='new')openBrowser();
   else if(id==='search'){
     if(/被困|出不去|桌面/.test(q)){openBrowser();return}
     const input=windows.get('chrome')?.querySelector('input');
     if(input){
       input.value=q;input.oninput();
       const hits=windows.get('chrome').querySelectorAll('.wd-matches button');
       if(hits.length===1)hits[0].click();
     }
   }
 }
 return {stage,tick,targets,attachChat,key,resize,context,dismiss,launch,mobileAction,
   get quiet(){return prefs.quiet||!!current||!!front()},get volume(){return muted?0:volume/65},
   get visible(){return !root.hidden},
   destroy(){root.remove()}};
}
