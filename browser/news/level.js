'use strict';
const newsLevel=(()=>{
  const sessionKey='200ok.toutiao.clue.v1';
  let data={homeClosed:false,closed:[],article:null,completed:false,quote:null,message:''};
  try{
    const saved=JSON.parse(sessionStorage.getItem(sessionKey));
    if(saved&&Array.isArray(saved.closed)&&[0,1,null].includes(saved.article))data=saved;
  }catch{}
  function save(){try{sessionStorage.setItem(sessionKey,JSON.stringify(data));}catch{}}
  let article=null,screen='',page,toolbar,selected,delay,reminder,transfer=null,askOpen=false;
  let bubble=null,selectionJob=0,assistant=null,waiting=false;
  let touchSelect=null,returnScroll=0,transition=0;
  const $=s=>page?.querySelector(s);
  const emit=(name,detail)=>canvas.dispatchEvent(new CustomEvent(name,{detail}));
  function rect(el){return el.getBoundingClientRect();}
  function stopPrompt(){
    clearTimeout(delay);clearTimeout(reminder);
    bubble?.remove();bubble=null;
    document.querySelectorAll('.story-nudge').forEach(el=>el.classList.remove('story-nudge'));
  }
  function position(el,where,offsetY=9){
    if(!where?.width)return;
    const b=rect(el);
    const left=clamp(where.left+where.width/2-b.width/2,7,innerWidth-b.width-7);
    const above=where.top-b.height-offsetY;
    const top=above>Math.max(8,layout.shell)?above:where.bottom+offsetY;
    el.style.left=left+'px';el.style.top=clamp(top,4,innerHeight-b.height-7)+'px';
    el.style.setProperty('--arrow',clamp(where.left+where.width/2-left,13,b.width-13)+'px');
    el.classList.toggle('under',top!==above);
  }
  function prompt(target,text,wait=2000){
    stopPrompt();if(!target)return;
    delay=setTimeout(()=>{
      if(!target.isConnected||!target.getClientRects().length||transfer||document.hidden)return;
      const r=rect(target);
      if(r.bottom<layout.shell||r.top>innerHeight)return;
      bubble=document.createElement('div');bubble.className='news-tip';
      bubble.setAttribute('role','status');bubble.textContent=text;
      document.body.append(bubble);position(bubble,r);
      if(target.matches('.db-compose')){
        const rr=rect(bubble);
        bubble.style.top=clamp(r.bottom+7,6,innerHeight-rr.height-5)+'px';
        bubble.classList.add('under');
      }
      reminder=setTimeout(()=>{if(target.isConnected)target.classList.add('story-nudge');},2100);
    },wait);
  }
  // Pointer coordinates belong to the viewport. Sample the current text lines
  // on impact too, so scrolling a target out of the shot genuinely misses.
  const commands=new WeakMap();
  function trigger(el,action){
    commands.set(el,action);
    el.onclick=e=>{
      e.preventDefault();
      const r=rect(el);
      fire(el,e.detail?e.clientX:r.left+r.width/2,e.detail?e.clientY:r.top+r.height/2);
    };
  }
  function activeTargets(){
    if(screen==='feed')return data.homeClosed?[...page.querySelectorAll('[data-report]')]:[$('.repeat-banner button')];
    if(screen!=='article')return [];
    if($('.article-plug'))return [$('.article-plug button')];
    if(article.classList.contains('plugged'))return [];
    if(toolbar&&!toolbar.hidden)return [toolbar.firstChild];
    return [$('.story-clue')];
  }
  function fire(el,x,y,range=null,kind='auto'){
    if(transfer||!el||!commands.has(el))return;
    stopPrompt();
    const token=transition;
    return newsActor.attack(x,y,(px,py)=>{
      if(token!==transition||!el.isConnected||!activeTargets().includes(el))return false;
      const boxes=range?range.getClientRects():el.getClientRects();
      if(!Array.from(boxes).some(b=>px>=b.left-2&&px<=b.right+2&&py>=b.top-2&&py<=b.bottom+2)){
        guide();return false;
      }
      commands.get(el)(range);
      return true;
    },kind);
  }
  function strikeAt(point,melee=false){
    if(transfer||!newsActor.active)return false;
    for(const el of activeTargets().filter(Boolean)){
      const r=[...el.getClientRects()].find(b=>point.x>=b.left&&point.x<=b.right&&point.y>=b.top&&point.y<=b.bottom);
      if(r&&el.contains(document.elementFromPoint(point.x,point.y)))
        return fire(el,point.x,point.y,null,melee?'melee':'wave');
    }
    return false;
  }
  function useAbove(){
    const {x,y}=newsActor.info;
    for(const el of activeTargets().filter(Boolean)){
      for(const r of el.getClientRects()){
        if(x<r.left-10||x>r.right+10||r.bottom<layout.shell||r.top>=y)continue;
        const px=clamp(x,r.left+1,r.right-1),py=(Math.max(layout.shell,r.top)+Math.min(y,r.bottom))/2;
        if(!el.contains(document.elementFromPoint(px,py)))continue;
        return fire(el,px,py);
      }
    }
    return false;
  }
  function aimFromHero(e){
    if(transfer||!['feed','article'].includes(screen)||e.button!==0)return false;
    const {x,y}=newsActor.info;
    if(Math.abs(e.clientX-x)>21||e.clientY>y+6||e.clientY<y-62)return false;
    if(e.target.closest('button,nav,form,.toolbar,.tabbar'))return false;
    e.preventDefault();e.stopImmediatePropagation();
    if(!useAbove())newsActor.attack(x,layout.shell+4);
    return true;
  }
  function markClue(range){
    if(!range){
      range=document.createRange();range.selectNodeContents($('.story-clue'));
    }
    const sel=getSelection();
    sel.removeAllRanges();sel.addRange(range);
    selectedText(true);
  }
  function guide(){
    const touch=navigator.maxTouchPoints>0;
    if(screen==='feed'){
      if(!data.homeClosed)prompt($('.repeat-banner button'),touch?'点 × 关闭重复推荐':'点 × 关闭，或走到下方按 E');
      else prompt($('.story-cards'),touch?'点一篇想看的报道':'选篇报道，点击或在下方按 E');
    }
    if(screen==='article'){
      if($('.article-plug'))prompt($('.article-plug button'),'关掉这条推荐，读下一段');
      else prompt($('.story-clue'),'拖选提到现场视频的句子');
    }
  }
  function bindFeed(el){
    if(el.querySelector('.story-feature'))return;
    const deck=document.createElement('section');deck.className='story-feature';
    deck.innerHTML='<div class="story-kicker"><b>现场</b> 江畔剧场演出中断</div><div class="story-cards"></div>';
    const cards=deck.querySelector('.story-cards');
    for(const [i,r] of theatre.reports.entries()){
      const card=document.createElement('button');card.dataset.report=i;
      card.innerHTML='<img alt=""><strong></strong><small></small>';
      card.querySelector('img').src=theatre.still(i);
      card.querySelector('strong').textContent=r.title;
      card.querySelector('small').textContent=r.author+'　'+r.time;
      trigger(card,()=>{if(data.homeClosed)read(i,card);});
      cards.append(card);
    }
    if(!data.homeClosed){
      cards.inert=true;
      const ad=document.createElement('div');ad.className='repeat-banner';
      ad.innerHTML='<span>相关推荐</span><strong>错过了开场？今晚的演出回顾再看一遍</strong><button aria-label="关闭重复推荐">×</button>';
      trigger(ad.querySelector('button'),()=>{
        if(data.homeClosed)return;
        data.homeClosed=true;cards.inert=false;save();stopPrompt();tone(750,300,.08);
        ad.style.pointerEvents='none';
        ad.animate([{opacity:1,transform:'scaleY(1)'},{opacity:0,transform:'scaleY(.1)'}],{duration:175,fill:'forwards'}).finished.then(()=>ad.remove());
        guide();
      });
      deck.append(ad);
    }
    el.querySelector('.tt-top').before(deck);
    const hot=document.createElement('div');hot.className='story-hot';
    hot.innerHTML='<span>热搜</span><button type="button">江畔剧场灯光突然熄灭</button><button type="button">观众点亮手机</button>';
    hot.onclick=()=>{el.querySelector('[data-cat="推荐"]').click();deck.scrollIntoView({block:'center'});};
    el.querySelector('.tt-brand').append(hot);
    const search=el.querySelector('.tt-brand form button');
    search.insertAdjacentHTML('beforeend','<span class="news-search-text">搜索</span>');
  }
  function closeArticle(){
    stopPrompt();resetSelection();transition++;
    if(article)article.remove();
    article=null;data.article=null;save();screen='feed';
    page.classList.remove('reading-story');page.scrollTop=returnScroll;
    page.focus({preventScroll:true});newsActor.start();guide();
  }
  function read(i,card){
    const r=theatre.reports[i];if(!r||!page)return;
    stopPrompt();resetSelection();
    const token=++transition;
    const img=card?.querySelector('img'),old=img&&rect(img);
    const oldTitle=card&&rect(card.querySelector('strong'));
    if(!article)returnScroll=page.scrollTop;
    if(article)article.remove();
    data.article=i;save();screen='article';
    page.classList.add('reading-story');
    article=document.createElement('div');article.className='story-reader';article.tabIndex=0;
    article.innerHTML='<div class="story-top"><button type="button">‹　返回推荐</button><span>今日头条</span></div>'+
      '<article><h1></h1><div class="story-by"></div><div class="story-text"><p></p><p class="story-line"></p><p></p></div>'+
      '<figure><img alt="江畔剧场现场"><figcaption></figcaption></figure></article>';
    article.querySelector('button').onclick=closeArticle;
    article.querySelector('h1').textContent=r.title;
    article.querySelector('.story-by').textContent=r.author+'　·　12 月 19 日 '+r.time+'　·　文化';
    const video=document.createElement('video');
    video.poster=theatre.still(i);video.src=siteUI.asset(theatre.clipId+'.mp4');
    video.preload='metadata';video.playsInline=true;video.controls=true;video.muted=true;
    video.dataset.clip=theatre.clipId;
    video.setAttribute('aria-label','江畔剧场 · 前排观众拍摄的七秒');
    article.querySelector('img').replaceWith(video);
    article.querySelector('figcaption').textContent=r.caption;
    const paras=article.querySelectorAll('p');
    paras[0].textContent=r.intro;
    const clue=document.createElement('span');clue.className='story-clue';clue.textContent=r.clue;
    commands.set(clue,markClue);
    paras[1].append(r.lead,clue,r.tail);paras[2].textContent=r.ending;
    if(!data.closed.includes(i)){
      const item=document.createElement('aside');item.className='article-plug';
      item.innerHTML='<b>相关推荐</b><span>今晚还有哪些演出值得一看？</span><button aria-label="关闭文章推荐">×</button>';
      paras[1].before(item);
      article.classList.add('plugged');
      trigger(item.querySelector('button'),()=>{
        if(data.closed.includes(i))return;
        data.closed.push(i);save();stopPrompt();tone(820,362,.085);
        const y=rect(clue).top;
        item.remove();
        const anim=paras[1].animate([{transform:'translateY('+(y-rect(clue).top)+'px)'},{transform:'none'}],{duration:190,easing:'ease-out'});
        anim.finished.then(()=>{
          if(transition!==token)return;
          article.classList.remove('plugged');guide();
        });
      });
    }
    page.append(article);page.scrollTop=0;
    article.addEventListener('scroll',onScroll,{passive:true});
    article.addEventListener('pointerdown',beginSelection);
    article.addEventListener('pointermove',touchMove,{passive:false});
    article.focus({preventScroll:true});newsActor.start();guide();
    if(old&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(const [sel,src] of [['video',old],['h1',oldTitle]]){
        const el=article.querySelector(sel),to=rect(el);
        const dx=src.left-to.left,dy=src.top-to.top;
        el.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+src.width/to.width+')',opacity:.7},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)',transformOrigin:'top left'});
      }
      article.querySelector('.story-text').animate([{opacity:0},{opacity:1}],{duration:380});
    }
  }
  function resetSelection(){
    cancelAnimationFrame(selectionJob);touchSelect=null;selected=null;
    toolbar?.remove();toolbar=null;
  }
  function textCaret(x,y){
    if(document.caretPositionFromPoint){
      const hit=document.caretPositionFromPoint(x,y);
      if(hit)return [hit.offsetNode,hit.offset];
    }
    const range=document.caretRangeFromPoint?.(x,y);
    return range?[range.startContainer,range.startOffset]:null;
  }
  let tap=null;
  function beginSelection(e){
    if(transfer||e.target.closest('button,video'))return;
    newsActor.cancelShot();
    tap=e.target.closest('.story-clue')?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;
    resetSelection();stopPrompt();
    if(e.pointerType==='touch'&&e.target.closest('.story-text')&&!article.classList.contains('plugged')){
      getSelection().removeAllRanges();
      const at=textCaret(e.clientX,e.clientY);
      if(at&&article.contains(at[0])){
        touchSelect={at,id:e.pointerId,x:e.clientX,y:e.clientY,scroll:article.scrollTop};
        article.setPointerCapture(e.pointerId);e.preventDefault();
      }
    }
  }
  function touchMove(e){
    const s=touchSelect;
    if(!s||s.id!==e.pointerId)return;
    const dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.mode&&Math.hypot(dx,dy)>5)s.mode=Math.abs(dy)>Math.abs(dx)*1.65?'scroll':'select';
    if(s.mode==='scroll'){article.scrollTop=s.scroll-dy;return;}
    const at=textCaret(e.clientX,e.clientY);
    if(s.mode==='select'&&at&&article.contains(at[0]))getSelection().setBaseAndExtent(...s.at,...at);
  }
  function rangeBox(range){
    const boxes=Array.from(range.getClientRects()).filter(b=>b.width>1&&b.height>1&&b.bottom>layout.shell+35&&b.top<innerHeight-14);
    return boxes.length?boxes[0]:null;
  }
  function onScroll(){
    stopPrompt();
    if(!selected||!toolbar||transfer)return;
    const r=rangeBox(selected.range);
    toolbar.hidden=!r;
    if(r)position(toolbar,r);
  }
  function selectedText(hit=false){
    if(screen!=='article'||transfer||!article||article.classList.contains('plugged'))return;
    const sel=getSelection();
    if(!sel.rangeCount||sel.isCollapsed){resetSelection();guide();return;}
    const range=sel.getRangeAt(0).cloneRange(),text=sel.toString().trim();
    if(!article.contains(range.commonAncestorContainer)||!text)return;
    const i=data.article,r=theatre.reports[i];
    const contains=range.intersectsNode($('.story-clue'))&&text.replace(/\s/g,'').includes(r.clue.replace(/[。！？]$/,''));
    const first=rangeBox(range);
    if(!first)return;
    resetSelection();
    if(!contains){
      prompt($('.story-clue'),'再划上提到现场视频的那句',60);return;
    }
    if(!hit){
      const b=rangeBox(range);
      fire($('.story-clue'),b.left+b.width/2,b.top+b.height/2,range);
      return;
    }
    selected={range,ref:{title:r.title,text,article:r.id,clipId:theatre.clipId}};
    toolbar=document.createElement('div');toolbar.className='story-toolbar';toolbar.setAttribute('role','toolbar');
    toolbar.innerHTML='<button data-ask><img alt="">问问豆包</button><button disabled>AI 搜索</button><button disabled>复制</button><button disabled>翻译</button>';
    toolbar.querySelector('img').src=siteUI.asset('work.png');
    toolbar.addEventListener('pointerdown',e=>e.preventDefault());
    trigger(toolbar.querySelector('[data-ask]'),beginTransfer);
    document.body.append(toolbar);position(toolbar,first);
    tone(490,620,.07);prompt(toolbar.firstChild,'问问豆包，带上这段原文');
  }
  window.addEventListener('pointerup',e=>{
    if(screen!=='article'||transfer||!article?.contains(e.target)||e.target.closest('button,video'))return;
    touchSelect=null;
    cancelAnimationFrame(selectionJob);
    const start=tap;tap=null;
    if(start&&start.id===e.pointerId&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<6&&!article.classList.contains('plugged')){
      fire($('.story-clue'),start.x,start.y);return;
    }
    selectionJob=requestAnimationFrame(()=>selectedText());
  });
  window.addEventListener('pointercancel',()=>{tap=null;touchSelect=null;});
  function beginTransfer(){
    if(transfer||!selected||screen!=='article')return;
    stopPrompt();const {range,ref}=selected;
    const at=rangeBox(range);if(!at)return;
    const source=page,frame=source.closest('.site-window');
    const next=siteUI.prepare('doubao');
    const panel=next.frame.cloneNode(true);
    panel.hidden=false;panel.classList.add('story-landing');panel.inert=true;
    const db=panel.querySelector('.doubao');
    db.hidden=false;db.classList.remove('db-editing','db-toggle');db.classList.add('db-quoted');
    db.querySelector('.db-editor').hidden=true;db.querySelector('.db-menu').hidden=true;
    db.querySelector('.db-skills').hidden=true;db.querySelector('.db-hero').hidden=true;
    const list=db.querySelector('.db-messages');
    list.hidden=false;
    list.innerHTML='<div class="ref-greeting"><img alt="" width="56" height="56"><h2>有什么想问的？</h2></div>';
    list.querySelector('img').src=siteUI.asset('work.png');
    db.querySelector('.db-work header strong').textContent='豆包';
    db.querySelector('.db-compose textarea').value='';
    const dest=theatre.card(ref);dest.style.visibility='hidden';db.querySelector('.ref-slot').replaceChildren(dest);
    db.querySelector('.ref-key').hidden=false;db.querySelector('.ref-key').textContent='走近输入框按 E，或直接点按输入';
    frame.parentElement.append(panel);
    const to=rect(dest),origin=newsActor.hand;
    const flight=document.createElement('div');flight.className='story-flight';
    const quote=theatre.card(ref);quote.classList.add('quote-flight');
    Object.assign(quote.style,{width:to.width+'px',left:to.left+'px',top:to.top+'px'});
    const pen=document.createElement('pre');pen.textContent='|\\\n|#\\\n|##>\n|/\\';
    const note=document.createElement('div');note.className='takeover-note';note.textContent='豆包正在阅读 · Esc 取回光标';
    flight.append(quote,pen,note);document.body.append(flight);
    const animations=[];
    const animate=(el,frames)=>{
      const anim=el.animate(frames,{duration:1380,fill:'both',easing:'linear'});animations.push(anim);
    };
    const shift=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
    animate(pen,[
      {transform:shift(origin.x,origin.y),offset:0},
      {transform:shift(at.left,at.top),offset:.17},
      {transform:shift(at.right-5,at.bottom),offset:.38},
      {transform:shift(at.right-5,at.bottom)+' scale(.68)',offset:.43},
      {transform:shift(to.left+12,to.top+16),offset:.81},
      {transform:shift(origin.x,origin.y),offset:1}
    ]);
    for(const r of range.getClientRects()){
      if(r.width<2||r.bottom<layout.shell||r.top>innerHeight)continue;
      const mark=document.createElement('i');
      Object.assign(mark.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
      flight.append(mark);
      animate(mark,[{transform:'scaleX(0)',offset:.16},{transform:'scaleX(1)',offset:.38},{opacity:0,offset:.54},{opacity:0}]);
    }
    animate(frame,[{transform:'none',offset:0},{transform:'none',offset:.38},{transform:'translateX(-100%)',offset:.86},{transform:'translateX(-100%)'}]);
    animate(panel,[{transform:'translateX(100%)',offset:0},{transform:'translateX(100%)',offset:.38},{transform:'none',offset:.86},{transform:'none'}]);
    const start=shift(at.left-to.left,at.top-to.top)+' scale('+clamp(at.width/to.width,.28,.94)+')';
    animate(quote,[{opacity:0,transform:start,offset:0},{opacity:0,transform:start,offset:.4},{opacity:1,transform:start,offset:.49},
      {opacity:1,transform:'translateY(-7px)',offset:.88},{opacity:1,transform:'none'}]);
    toolbar.hidden=true;
    newsActor.setHandoff(true);
    const busy={animations,flight,panel,range,ref,source};
    const followHand=()=>{
      if(transfer!==busy)return;
      const anim=animations[0],point=newsActor.hand;
      if(anim.currentTime>1080&&point){
        const frames=anim.effect.getKeyframes();
        frames.at(-1).transform=shift(point.x,point.y);
        anim.effect.setKeyframes(frames);
      }
      busy.raf=requestAnimationFrame(followHand);
    };
    busy.raf=requestAnimationFrame(followHand);
    transfer=busy;
    tone(650,840,.07);
    busy.click=setTimeout(()=>tone(1380,180,.07),555);
    busy.timer=setTimeout(()=>finishTransfer(busy),1380);
  }
  function clearFlight(){
    if(!transfer)return;
    const b=transfer;
    clearTimeout(b.timer);clearTimeout(b.click);cancelAnimationFrame(b.raf);
    b.animations.forEach(anim=>anim.cancel());
    b.panel.remove();b.flight.remove();transfer=null;
    newsActor.setHandoff(false);
  }
  function cancel(){
    if(!transfer)return;
    const {range}=transfer;
    clearFlight();
    const sel=getSelection();
    sel.removeAllRanges();sel.addRange(range);
    if(toolbar)onScroll();
  }
  function finishTransfer(b){
    if(transfer!==b)return;
    if(!b.source.isConnected||siteUI.active!=='toutiao')return cancel();
    const {ref}=b;
    clearFlight();
    resetSelection();getSelection().removeAllRanges();
    const first=!data.completed;
    const next=siteUI.prepare('doubao');
    waiting=true;
    try{siteUI.select('doubao');}finally{waiting=false;}
    next.view.newsChat.receive(ref);
    data.completed=true;data.quote=ref;data.message='';save();
    if(first)emit('level-complete',{level:1,...ref});
    emit('quote-delivered',{...ref});
    tone(610,920,.15);tone(930,1170,.15,.08);
  }
  function guard(e){
    if(!transfer)return;
    if(e.cancelable)e.preventDefault();
    e.stopImmediatePropagation();
  }
  for(const event of ['pointerdown','pointermove','pointerup','mousedown','mouseup','click','dblclick','contextmenu','wheel','touchstart','touchmove'])
    window.addEventListener(event,guard,{capture:true,passive:false});
  window.addEventListener('keydown',e=>{
    if(transfer){
      if(['KeyA','KeyD','KeyS','Space'].includes(e.code))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(e.code==='Escape')cancel();return;
    }
    if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
    if(askOpen){
      if(e.code==='Escape'){e.preventDefault();hideSearch();}
      if(['Enter','KeyE','KeyF'].includes(e.code)){
        e.preventDefault();e.stopImmediatePropagation();
        tryFollowSearchLink();
      }
      return;
    }
    if(!newsActor.active||e.target.closest?.('input,textarea,[contenteditable=true]'))return;
    if(['feed','article'].includes(screen)&&e.code==='KeyE'){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat&&!useAbove())prompt(activeTargets().find(Boolean),'走到这里的正下方，再按 E',0);
      return;
    }
    if(screen==='article'&&e.code==='Escape'){
      e.preventDefault();
      if(newsActor.info.projectile){newsActor.cancelShot();return;}
      if(toolbar){resetSelection();getSelection().removeAllRanges();}else closeArticle();
    }
    if(screen==='article'&&['ArrowDown','ArrowUp','PageUp','PageDown'].includes(e.code)){
      e.preventDefault();
      article.scrollBy(0,(e.code.startsWith('Page')?article.clientHeight*.78:54)*(e.code.endsWith('Up')?-1:1));
    }
    if(['chat','work','sent'].includes(screen)&&e.code==='KeyE'&&assistant){
      e.preventDefault();
      const input=page.querySelector('.db-compose'),area=input.getBoundingClientRect();
      if(newsActor.x>=area.left-42&&newsActor.x<=area.right+42){
        if(!assistant.edit())input.querySelector('textarea').focus({preventScroll:true});
      }
      else prompt(input,'用 A / D 走近输入框，再按 E',0);
    }
  },true);
  window.addEventListener('resize',()=>{if(transfer)cancel();else onScroll();});
  window.addEventListener('pagehide',clearFlight);
  window.addEventListener('hashchange',()=>{
    if(location.hash!=='#search')hideSearch();
    if(!siteUI.active&&!valley.active&&!routePlay.active){
      if(location.hash==='#search')showSearch(true);
      else if(location.hash==='#level1')routePlay.start(1);
    }
  });
  function view(key,site,mode){
    hideSearch();newsActor.cancelShot();
    if(key!=='toutiao')article?.querySelector('video')?.pause();
    stopPrompt();resetSelection();clearFlight();screen='';
    if(!key||mode!=='single'){
      newsActor.stop();return;
    }
    page=site.el;
    if(key==='toutiao'){
      const changed=!page.contains(article);
      bindFeed(page);page.classList.add('news-on');
      screen='feed';
      if(affectedArticle()) {
        if(changed){article=null;read(data.article);}
        else screen='article';
      }
      newsActor.start();
      guide();return;
    }
    if(key==='doubao'){
      assistant=site.view.newsChat;
      if(waiting)return;
      if(data.quote&&!site.el.classList.contains('db-quoted')&&!site.el.querySelector('.db-compose textarea').value)
        assistant?.receive(data.quote,data.message);
      if(site.el.classList.contains('db-quoted')){
        screen=data.message?'sent':'chat';newsActor.start(false);
        if(!data.message)prompt($('.db-compose'),'可以问「想看原视频」');
        return;
      }
      screen='work';newsActor.start(false);return;
    }
    newsActor.stop();
  }
  function affectedArticle(){return data.article!==null&&data.homeClosed;}
  function chatReady(el,task){
    page=el;assistant=siteUI.prepare('doubao').view.newsChat;screen=task.notes.length?'sent':'chat';
    newsActor.start(false);
    if(!task.notes.length)prompt($('.db-compose'),'可以问：想看原视频');
  }
  function sent(ref,text){
    stopPrompt();data.message=text;screen='sent';save();
    emit('doubao-message',{...ref,message:text});
  }
  function editing(){stopPrompt();}
  let suggestion, previewBypass=false;
  function hideSearch(){suggestion?.remove();suggestion=null;askOpen=false;previewBypass=false;}
  function syncSearchLinkState(){
    if(!askOpen||!suggestion)return;
    const btn=suggestion.querySelector('.story-search-link');
    if(!btn)return;
    const ready=previewBypass||isNearSearchLink();
    btn.classList.toggle('ready',ready);
    btn.classList.toggle('too-far',!ready);
    const sub=btn.querySelector('small');
    if(sub)sub.textContent=ready?'按 E / F 或点击进入':'跳回搜索栏后打开';
  }
  function tryFollowSearchLink(){
    if(!previewBypass&&!isNearSearchLink()){
      showGuideToast('距离太远！请先跳到搜索栏附近再按 E / F 或点击进入', 2.2);
      tone(220,160,.09);
      const btn=suggestion?.querySelector('.story-search-link');
      if(btn){btn.classList.remove('nudge-far');void btn.offsetWidth;btn.classList.add('nudge-far');}
      return;
    }
    if(typeof openedLevels!=='undefined')openedLevels.unlock('toutiao');
    followLink();
  }
  function showSearch(fromHash=false){
    if(lessonRun.active||siteUI.active||valley.active||boss||askOpen||routePlay.active)return;
    if(!fromHash&&!searchReached)return;
    previewBypass=Boolean(fromHash);
    askOpen=true;suggestion=document.createElement('div');suggestion.className='story-search-menu';
    suggestion.innerHTML=`<button class="story-search-link"><b>↗</b><span>今日头条　toutiao.com</span><small>按 E / F 或点击进入</small></button>
      <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg>怎么退出卡死的浏览器？</div>
      <div class="story-locked"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></svg>dongchedi.com / doubao.com / douyin.com …（未解锁）</div>`;
    Object.assign(suggestion.style,{width:(layout.width-2)+'px',left:((W-layout.width)/2)+'px',top:(layout.searchTop+layout.searchHeight-2)+'px'});
    suggestion.querySelector('button').onclick=e=>{e.preventDefault();e.stopPropagation();tryFollowSearchLink();};
    suggestion.children[1].onclick=()=>{suggestion.children[1].textContent='别试了，Alt+F4 已经被 404 吃掉了！';};
    document.body.append(suggestion);
    syncSearchLinkState();
  }
  function followLink(){
    if(typeof openedLevels!=='undefined')openedLevels.unlock('toutiao');
    hideSearch();
    if(location.hash==='#search'){lessonRun.start(true);return;}
    if(!routePlay.active){
      routePlay.start(1);
    }
  }
  function enter(){
    if(siteUI.active)return;
    hideSearch();enableAudio();tone(900,420,.09);
    if(typeof openedLevels!=='undefined')openedLevels.unlock('toutiao');
    siteBridge.visit('toutiao');
  }
  canvas.addEventListener('search-reached',()=>showSearch(false));
  window.addEventListener('resize',()=>{if(askOpen){const bypass=previewBypass;hideSearch();showSearch(bypass);}});
  function info(){
    return {screen:transfer?'takeover':screen,completed:data.completed,article:data.article,closed:data.closed,homeClosed:data.homeClosed,
      selection:selected?.ref?.text,quote:data.quote,message:data.message,actor:newsActor.info};
  }
  return {view,enter,aimFromHero,strikeAt,followLink,showSearch,hideSearch,syncSearchLinkState,chatReady,sent,editing,info,get suggesting(){return askOpen;}};
})();
