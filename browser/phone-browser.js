'use strict';

// Compact mobile browser. Its controls call the game's own navigation only.
const phoneBrowser=(()=>{
 const portable=document.body.hasAttribute('data-lesson-browser');
 const glyphs={
  back:'M15 4L7 12l8 8',forward:'M9 4l8 8-8 8',
  reader:'M4 4h16v8H4zM4 16h16M4 20h16',
  refresh:'M12 3a9 9 0 1 0 8 5M12 3l4 0-3-3M16 3l-3 4',
  more:'M5 12h.1M12 12h.1M19 12h.1',
  close:'M5 5l14 14M5 19L19 5',new:'M12 4v16M4 12h16',
  tabs:'M8 8h13v13H8zM16 5V3H3v13h2',
  bookmark:'M6 3h12v18l-6-4-6 4Z',book:'M2 4q5-2 10 1 5-3 10-1v16q-5-2-10 1-5-3-10-1ZM12 5v16',
  mute:'M3 10h4l5-5v14l-5-5H3ZM16 8q4 4 0 8M19 5q6 7 0 14',
  pause:'M7 4v16M17 4v16',help:'M9 8a3 3 0 1 1 5 2l-2 2v2M12 18v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  find:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',undo:'M9 4l-6 6 6 6M4 10h10q8 0 8 10',
  hit:'M3 20l7-7M6 10l8 8M9 13L18 3l4-1-1 5-10 9'
 };
 const svg=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[id]+'"/></svg>';
 const button=(id,title,glyph=id)=>'<button type="button" data-sf="'+id+'" aria-label="'+title+'">'+svg(glyph)+'</button>';
 const root=document.createElement('div');
 root.id='sf-compact';root.hidden=true;
 root.innerHTML=`<div class="sf-status" aria-hidden="true"><strong>08:59</strong><svg viewBox="0 0 78 18" fill="currentColor">
  <rect x="1" y="11" width="3" height="5" rx="1"/><rect x="6" y="8" width="3" height="8" rx="1"/><rect x="11" y="5" width="3" height="11" rx="1"/><rect x="16" y="2" width="3" height="14" rx="1"/>
  <path d="M24 6Q34-3 44 6l-2.4 2.5Q34 2 26.5 8.5ZM28 10q6-5.5 12 0l-2.4 2.5q-3.6-3.2-7.2 0zm3.5 4q2.5-2.4 5 0L34 16.5Z"/>
  <rect x="50" y="3" width="24" height="12" rx="3.5" stroke="currentColor" fill="none" opacity=".5"/><rect x="51.5" y="4.5" width="21" height="9" rx="2"/><path d="M76 7q3 2 0 4Z"/></svg></div>
  <div class="sf-shield" hidden></div><section class="sf-sheet" hidden></section>
  <div class="sf-tools" role="group" aria-label="浏览器工具栏">
   ${button('back','上一页')}
   <div class="sf-address">${button('reader','页面菜单')}<button type="button" data-sf="url" aria-label="搜索或输入网站名称"></button>${button('refresh','重新载入')}</div>
   ${button('more','更多')}
  </div>`;
 document.body.append(root);
 const $=q=>root.querySelector(q),sheet=$('.sf-sheet'),shield=$('.sf-shield'),bar=$('.sf-tools');
 let mode='',domain='',menu='',anchor=null,swiped=false;
 const bookmarks=new Set();
 const route=sel=>document.querySelector('#run-hud '+sel);
 const items=new Map();
 // The card feed uses the lesson canvas but owns a regular route tab.
 const hasTabs=()=>!portable&&(mode==='route'||mode==='feed'&&routePlay.station===1);
 const closeTab=()=>hasTabs()?route('[data-run=close]')?.click():home();
 function dismiss(){
   sheet.hidden=shield.hidden=true;sheet.replaceChildren();menu='';items.clear();
   root.classList.remove('sf-open');
 }
 function add(name,icon,run,disabled=false){
   const el=document.createElement('button');el.type='button';el.innerHTML=svg(icon);
   const label=document.createElement('span');label.textContent=name;el.append(label);el.disabled=disabled;
   const id='item'+items.size;el.dataset.sf=id;items.set(id,run);sheet.append(el);
 }
 function home(){
   if(portable){reset();draw();return}
   if(mode==='route')route('[data-run=home]')?.click();
   else if(mode==='article'||mode==='play')desktopEscape.mobileAction('back');
   else if(mode==='feed')windowLock.attempt();
   else if(mode==='results')searchResults.back();
   else if(mode==='offline'){networkControls.clear();valley.leave()}
   else if(mode==='start')desktopEscape.mobileAction('closeBrowser');
   else location.hash='desktop';
 }
 function back(){
   if(portable){reset();draw();return}
   if(hasTabs())route('[data-run=back]')?.click();
   else if(mode==='tab'&&past.length)navigate(0);
   else if(mode==='feed')lessonRun.mobileBack();
   else home();
 }
 function reload(){
   if(portable){if(level.feed)startFeed(true);else reset();draw();return}
   if(mode==='route')route('[data-run=restart]')?.click();
   else if(mode==='tab')navigate(2);
   else if(mode==='feed')lessonRun.mobileReload();
   else if(mode==='results'){searchResults.close();searchResults.open()}
   else if(mode==='offline')networkControls.enter(valley.data.stage==='feishu'?'feishu':'offline');
   else if(mode==='start')desktopEscape.mobileAction('reloadBrowser');
   else desktopEscape.mobileAction('refresh');
 }
 function open(which){
   const old=menu;dismiss();if(old===which)return;
   sheet.dataset.page=which;
   menu=which;sheet.hidden=shield.hidden=false;root.classList.add('sf-open');
   const heading=document.createElement('strong');
   heading.textContent=({url:'搜索或输入网站名称',more:domain,reader:'页面菜单',tabs:'标签页'})[which];
   sheet.append(heading);
   if(which==='url'){
     const input=document.createElement('input');input.type='search';input.autocomplete='off';
     input.setAttribute('aria-label','搜索或输入网站名称');input.value=mode==='start'?'':domain;
     input.placeholder='搜索或输入网站名称';sheet.append(input);
     const visit=()=>{
       const q=input.value.trim();
       if(!q)return;
       if(q===domain){dismiss();return}
       if(mode==='start'){dismiss();desktopEscape.mobileAction('search',q);return}
       if(mode==='play'){dismiss();desktopEscape.mobileAction('type',q);return}
       if(hasTabs()){
         const tab=Array.from(document.querySelectorAll('#run-hud .run-tab[data-station]')).find(b=>b.textContent.includes(q));
         if(tab){dismiss();tab.click();return}
       }
       if(mode==='results'||mode==='tab'){
         if(/网页|浏览器|困|桌面|出去/.test(q)){
           dismiss();if(!searchResults.active)searchResults.open();return;
         }
       }
       let note=sheet.querySelector('small');
       if(!note){note=document.createElement('small');sheet.append(note)}
       note.textContent='未找到相关的游戏页面';
     };
     input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();visit()}};
     if(['tab','play','results','start'].includes(mode)){
       const query=mode==='play'?'怎么回到电脑桌面':'被困在浏览器里怎么办';
       add(query,'find',()=>{input.value=query;visit()});
     }
     if(mode==='tab'&&attached()&&canCast())add('击落地址栏','hit',strikeAddress);
     if(mode==='start')add('末班车新闻','book',()=>desktopEscape.mobileAction('search','末班车'));
     for(const name of bookmarks)add(name,'bookmark',()=>{input.value=name;visit()});
     input.focus({preventScroll:true});input.select();
   }else if(which==='tabs'){
     if(hasTabs()){
       for(const tab of document.querySelectorAll('#run-hud .run-tab[data-station]')){
         add(tab.querySelector('span')?.textContent||tab.title,'tabs',()=>tab.click());
         const b=sheet.lastElementChild;
         b.dataset.preview=tab.dataset.station;
         if(tab.hasAttribute('aria-current'))b.setAttribute('aria-current','page');
       }
     }else{
       add(domain,'tabs',()=>{});
       if(mode==='feed'||mode==='results')add('上一页','back',back);
     }
     add('新建标签页','new',()=>{
       if(hasTabs())route('[data-run=add]')?.click();
       else if(mode==='start')desktopEscape.mobileAction('new');
       else if(portable){home();return}
       else if(mode==='tab')location.hash='desktop';
       else if(mode==='feed')lessonRun.mobileBack();
       else home();
     });
     add('关闭当前标签页','close',closeTab);
   }else if(which==='reader'){
     if(mode==='play'){
       add('缩小网页','reader',()=>desktopEscape.mobileAction('minus'));
       add('放大网页','reader',()=>desktopEscape.mobileAction('plus'));
     }
     if(mode==='tab'){
       add('击落地址栏','hit',strikeAddress,!attached());
       add('撤回上一步','undo',requestUndo,!undoStack.length);
     }
     if(mode==='offline')add(valley.sound?'静音':'开启声音','mute',()=>valley.toggleSound());
     add('重新载入','refresh',reload);
     add('关闭标签页','close',closeTab);
   }else{
     add('所有标签页','tabs',()=>open('tabs'));
     if(hasTabs())add('前进','forward',()=>route('[data-run=forward]')?.click(),route('[data-run=forward]')?.disabled);
     if(mode==='route'&&routePlay.station>1){
       add('暂停游戏','pause',()=>route('[data-run=pause]')?.click());
       add('操作方式','help',()=>route('[data-run=help]')?.click());
     }
     if(mode==='tab'){
       add('前进','forward',()=>navigate(1),!future.length);
       add('撤回上一步','undo',requestUndo,!undoStack.length);
     }
     if(mode!=='start')add(bookmarks.has(domain)?'移除书签':'添加书签','bookmark',()=>bookmarks.has(domain)?bookmarks.delete(domain):bookmarks.add(domain));
     add('关闭标签页','close',closeTab);
   }
 }
 const attached=()=>tiles.some(t=>t.id===26&&t.phase==='attached');
 function strikeAddress(){
   const a=tiles.find(t=>t.id===26);
   if(a&&attached()&&canCast())launch(a,0,false);
 }
 root.onclick=e=>{
   const id=e.target.closest('button')?.dataset.sf;
   if(!id||swiped&&bar.contains(e.target))return;
   if(!portable)enableAudio();
   const handler=items.get(id);
   if(handler){dismiss();handler()}
   else if(id==='back'||id==='refresh'){dismiss();if(id==='back')back();else reload()}
   else if(id==='url'&&mode==='tab'&&attached()&&!menu&&canCast()&&e.detail&&performance.now()-pressTime>410)strikeAddress();
   else open(id);
 };
 shield.onpointerdown=e=>{e.preventDefault();dismiss()};
 root.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')dismiss()};
 root.onkeyup=e=>e.stopPropagation();
 let pressTime=0;
 bar.addEventListener('pointerdown',e=>{
   swiped=false;pressTime=performance.now();
   anchor={x:e.clientX,y:e.clientY};
   e.target.closest('button')?.setPointerCapture(e.pointerId);
 });
 bar.addEventListener('pointercancel',()=>{anchor=null});
 bar.addEventListener('pointerup',e=>{
   if(!anchor)return;
   const dx=e.clientX-anchor.x,dy=e.clientY-anchor.y;anchor=null;
   const lift=root.parentElement.classList.contains('turned')?-dx:-dy;
   if(lift>27){swiped=true;e.preventDefault();open('tabs');setTimeout(()=>{swiped=false},180)}
 });
 function sync(){
   let next='',title='',host=document.body,dark=false;
   if(phoneGlass.active()){
     if(portable){next='feed';title=level.feed?'touteng.example':'google.com'}
     else if(desktopEscape.active){
       const s=desktopEscape.stage;
       if(s==='article'){next=s;title='touteng.example'}
       else if(s==='play'){next=s;title='google.com'}
       else if(s==='desk'&&document.querySelector('#win-desk [data-win=chrome].wd-front:not([hidden])')){next='start';title='搜索或输入网站名称'}
     }else if(searchResults.active){next='results';title='google.com'}
     else if(lessonRun.active){next='feed';title=lessonRun.showingFeed?'touteng.example':'google.com'}
     else if(routePlay.active){
       const hud=document.getElementById('run-hud');
       if(hud&&!hud.classList.contains('standalone')&&hud.querySelector('.run-modal')?.hidden){
         next='route';host=hud;
         title=route('.site-url')?.textContent?.replace(/^https?:\/\/(www\.)?/,'')||'新标签页';
         dark=!!route('.run-touch.night-pad');
       }
     }else if(valley.active){next='offline';title=valley.data.stage==='feishu'?'feishu.example':'网页未连接';dark=valley.isNight()}
     else if(!siteUI.active){next='tab';title='google.com'}
   }
   if(next!==mode||title!==domain||host!==root.parentElement){
     dismiss();mode=next;domain=title;root.hidden=!mode;
     if(host!==root.parentElement)host.append(root);
     root.dataset.mode=mode;document.body.dataset.safari=mode;
     $('[data-sf=url]').textContent=title;
     $('.sf-status strong').textContent=next==='offline'?'09:24':next==='feed'||next==='route'?'09:00':'08:59';
   }
   root.classList.toggle('sf-dark',dark);
   root.classList.toggle('sf-broken',mode==='tab'&&tabFrame.off());
 }
 return {sync,contains:target=>target instanceof Node&&root.contains(target),get editing(){return !!menu}};
})();
