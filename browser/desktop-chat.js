'use strict';

// The prologue uses the same local news item as the first playable story.
function createDesktopChat(story,opening,act){
  const root=document.createElement('section');
  root.id='lin-chat';
  root.setAttribute('aria-label','林晓的飞书会话');
  const icons={
    search:'M17 16l5 5M19 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M2 17h3M2 21h9',
    close:'M5 5l14 14M5 19L19 5',down:'M6 9l6 6 6-6',
    smile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9v1M15 9v1M7.8 14a5 5 0 0 0 8.4 0',
    mention:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 8v6a3 3 0 0 0 6 0v-2a10 10 0 1 0-4 8',
    add:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.5 12h9M12 7.5v9',
    expand:'M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7',
    shrink:'M21 3l-7 7m0-6v6h6M3 21l7-7m0 6v-6H4',
    send:'M2 3q-.4-1.7 1.4-.9L22 11.2q1 .8 0 1.6L3.4 22q-1.8.7-1.4-1L5 13l10-1-10-1Z'
  };
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
  const btn=(k,title,body=icon(k))=>'<button type="button" data-chat="'+k+'" title="'+title+'" aria-label="'+title+'">'+body+'</button>';
  const $=q=>root.querySelector(q);
  const action=k=>$('[data-chat="'+k+'"]');
  const followup='我怎么感觉照片里有你哈哈哈';
  root.innerHTML=`
    <header><img alt="飞书"><strong>林晓</strong>
      ${btn('search','搜索聊天记录')}${btn('close','关闭会话')}</header>
    <div class="lc-search" hidden>
      <label>${icon('search')}<input type="search" maxlength="100" autocomplete="off" placeholder="搜索聊天记录" aria-label="搜索聊天记录"></label>
      ${btn('cancel','取消搜索','取消')}
    </div>
    <div class="lc-list" role="log" aria-label="聊天记录">
      <time>08:59</time>
      <div class="lc-message"><span class="lc-avatar">晓</span><div class="lc-text"></div></div>
      <div class="lc-message"><button type="button" class="lc-article" data-chat="link"><span><b></b><small></small></span><img alt=""></button></div>
      <div class="lc-message"><div class="lc-text"></div></div>
    </div>
    <div class="lc-results" aria-label="搜索结果" hidden></div>
    <div class="lc-answer" hidden><button type="button" data-chat="return">我回来了！刚才真被吸进照片里了。</button></div>
    <div class="lc-compose">
      <div class="lc-pop" hidden></div>
      <textarea rows="1" maxlength="500" aria-label="发送给林晓" placeholder="发送给 林晓"></textarea>
      <div class="lc-tools">
        ${btn('style','显示格式工具栏','Aa')}${btn('smile','表情')}${btn('mention','提及林晓')}
        ${btn('add','更多操作')}${btn('expand','展开输入框')}
        <div class="lc-send">${btn('send','发送')}${btn('down','发送快捷键')}</div>
      </div>
    </div>`;
  $('header img').src=siteUI.asset('feishu.svg');
  $('.lc-text').textContent=opening;
  $('.lc-message:last-child .lc-text').textContent=followup;
  $('.lc-article b').textContent=story.title.replace('，','，\n');
  $('.lc-article small').textContent=story.source;
  $('.lc-article img').src=story.cover;
  const list=$('.lc-list'),results=$('.lc-results'),find=$('input'),write=$('textarea');
  const search=$('.lc-search'),box=$('.lc-compose'),pop=$('.lc-pop');
  let modifiedEnter=false,arrived=false,resolved=false;
  const answer=$('.lc-answer');
  function receive(value){
    const row=document.createElement('div');
    row.className='lc-message';
    row.innerHTML='<span class="lc-avatar">晓</span><div class="lc-text"></div>';
    row.lastChild.textContent=value;list.append(row);
    list.scrollTop=list.scrollHeight;
  }
  function arrive(){
    if(!arrived){
      arrived=true;
      const time=document.createElement('time');time.textContent='09:25';list.append(time);
      receive('看见你了！我拉你出来。');
    }
    refresh();list.scrollTop=list.scrollHeight;
  }
  const rows=()=>Array.from(list.querySelectorAll('.lc-message'));
  function refresh(){
    answer.hidden=!arrived||resolved||!search.hidden||!!write.value.trim();
    action('send').disabled=!write.value.trim();
    write.style.height='auto';
    write.style.height=write.scrollHeight+'px';
  }
  function dismiss(){
    if(pop.dataset.owner)action(pop.dataset.owner).setAttribute('aria-expanded','false');
    pop.hidden=true;pop.dataset.owner='';
  }
  function insert(value){
    const end=write.selectionEnd;
    if(write.value.length+value.length-(end-write.selectionStart)<=write.maxLength)
      write.setRangeText(value,write.selectionStart,end,'end');
    write.focus();refresh();
  }
  function menu(key,items){
    const same=pop.dataset.owner===key;
    dismiss();if(same)return;
    pop.replaceChildren();pop.dataset.owner=key;
    for(const [title,run] of items){
      const b=document.createElement('button');
      b.type='button';b.textContent=title;
      b.onclick=()=>{dismiss();run();write.focus()};
      pop.append(b);
    }
    pop.hidden=false;action(key).setAttribute('aria-expanded','true');
  }
  function send(){
    const value=write.value.trim();if(!value)return;
    const row=document.createElement('div');
    row.className='lc-message lc-own';
    const text=document.createElement('div');text.className='lc-text';
    text.textContent=value;text.style.fontWeight=write.style.fontWeight;
    text.style.fontStyle=write.style.fontStyle;text.style.textDecoration=write.style.textDecoration;
    const hadReply=!!list.querySelector('.lc-own');
    row.append(text);list.append(row);
    if(arrived&&!resolved){
      resolved=true;
      receive(hadReply?'你回来了！下次我还是发截图吧。':'你可算回了！我还以为你故意不理我呢。');
    }
    write.value='';write.removeAttribute('style');refresh();dismiss();
    expand(false);list.scrollTop=list.scrollHeight;write.focus();tone(650,880,.08);
  }
  function expand(on){
    box.classList.toggle('lc-expanded',on);
    const b=action('expand');b.innerHTML=icon(on?'shrink':'expand');
    b.title=on?'收起输入框':'展开输入框';b.setAttribute('aria-label',b.title);
    refresh();
  }
  function searchMode(on){
    dismiss();search.hidden=results.hidden=!on;list.hidden=box.hidden=on;
    action('search').setAttribute('aria-pressed',String(on));
    if(on){answer.hidden=true;find.value='';filter();find.focus()}
    else {refresh();action('search').focus({preventScroll:true})}
  }
  function filter(){
    const q=find.value.trim().toLowerCase();
    results.replaceChildren();
    for(const row of rows().reverse()){
      const article=!!row.querySelector('.lc-article');
      const title=article?story.title+' · '+story.source:row.querySelector('.lc-text').textContent;
      const index=title.toLowerCase().indexOf(q);
      if(index<0)continue;
      const b=document.createElement('button'),by=document.createElement('small');
      by.textContent=(row.classList.contains('lc-own')?'我':'林晓')+(article?'　·　链接':'');
      b.type='button';b.append(by,title.slice(0,index));
      if(q){const mark=document.createElement('mark');mark.textContent=title.slice(index,index+q.length);b.append(mark)}
      b.append(title.slice(index+q.length));
      b.onclick=()=>{
        searchMode(false);
        if(article){act('link');return}
        row.scrollIntoView({block:'center'});
        if(!combatMotion.matches)row.animate([{background:'#fff2b4'},{background:'transparent'}],{duration:1000});
      };
      results.append(b);
    }
    if(!results.childElementCount)results.textContent='没有找到相关消息';
  }
  action('link').onclick=()=>act('link');
  action('close').onclick=()=>act('back');
  action('search').onclick=()=>searchMode(search.hidden);
  action('cancel').onclick=()=>searchMode(false);
  find.oninput=filter;
  write.oninput=refresh;
  action('send').onclick=send;
  action('return').onclick=()=>{write.value=action('return').textContent;send()};
  action('expand').onclick=()=>{expand(!box.classList.contains('lc-expanded'));write.focus()};
  action('mention').onclick=()=>insert('@林晓 ');
  action('smile').onclick=()=>menu('smile',['😊','😂','😮','👍','👀','❤️'].map(s=>[s,()=>insert(s)]));
  action('style').onclick=()=>menu('style',[['粗体','fontWeight','bold'],['斜体','fontStyle','italic'],['下划线','textDecoration','underline']].map(
    ([name,key,v])=>[(write.style[key]?'✓ ':'')+name,()=>{write.style[key]=write.style[key]?'':v;refresh()}]));
  action('add').onclick=()=>menu('add',[['引用新闻标题',()=>insert('《'+story.title+'》')],['引用上一条消息',()=>insert('> '+followup+'\n')]]);
  action('down').onclick=()=>menu('down',[
    [(modifiedEnter?'':'✓ ')+'Enter 发送',()=>modifiedEnter=false],
    [(modifiedEnter?'✓ ':'')+'Ctrl / ⌘ + Enter 发送',()=>modifiedEnter=true]]);
  root.onpointerdown=e=>{if(!e.target.closest('.lc-pop,.lc-tools'))dismiss()};
  root.onkeyup=e=>e.stopPropagation();
  root.onkeydown=e=>{
    e.stopPropagation();
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'){
      e.preventDefault();
      if(!pop.hidden)dismiss();
      else if(!search.hidden)searchMode(false);
      else if(box.classList.contains('lc-expanded'))expand(false);
      else act('back');
    }else if(e.key==='Enter'&&e.target===find){
      e.preventDefault();if(!e.repeat)results.querySelector('button')?.click();
    }else if(e.key==='Enter'&&e.target===write&&!e.shiftKey&&!e.altKey&&(!modifiedEnter||e.ctrlKey||e.metaKey)){
      e.preventDefault();if(!e.repeat)send();
    }
  };
  return {
    element:root,receive,arrive,
    get replied(){return !!list.querySelector('.lc-own')},
    get resolved(){return resolved},
    open(){root.hidden=false;document.body.append(root);refresh()},
    hide(){dismiss();root.remove();search.hidden=results.hidden=true;list.hidden=box.hidden=false;action('search').setAttribute('aria-pressed','false')},
    contains:node=>node instanceof Node&&root.contains(node),
    search:()=>searchMode(true),
    targets(){
      const items=[['back',action('close')],['search',action('search')],['link',action('link')],['compose',write]];
      return items.filter(([,el])=>el.getClientRects().length).map(([id,el])=>{
        const {x,y,width:w,height:h}=el.getBoundingClientRect();return {id,x,y,w,h};
      });
    }
  };
}
