'use strict';

// The same workbench DOM is used for editing and play. Only temporarily style
// the task buttons, never remove saved entries or submit the player's question.
function mountEchoWorkspace(g, commands) {
  const {port,page,ico,restore}=siteUI.borrowWorkbench();
  const $=selector=>page.querySelector(selector);
  const input=$('.db-compose textarea'),send=$('.db-send'),side=$('.db-side');
  const saved={value:input.value,placeholder:input.placeholder,send:send.innerHTML,
    name:send.getAttribute('aria-label'),title:$('.db-work header strong').textContent,
    selection:[input.selectionStart,input.selectionEnd],scrollTop:input.scrollTop};
  const token=new AbortController();
  const bind=(el,type,listener)=>el.addEventListener(type,listener,{capture:true,signal:token.signal});
  input.value='';
  input.placeholder='输入问题，或选一个追问…';
  $('.db-work header strong').textContent='追踪第二次点击';
  side.scrollTop=0;
  canvas.classList.add('echo-ink');
  const board=document.createElement('section');
  board.className='ec-board';
  board.innerHTML=`<div class="ec-search">${ico('search',16)}<span>搜索对话</span><kbd>⌘ K</kbd></div>
    <div class="ec-meter"><div><i></i><b>回声</b><span></span><strong></strong></div>
      <div class="ec-bars"><i></i><i></i><i></i></div></div>
    <div class="ec-question"></div>
    <div class="ec-intro"><img src="${siteUI.asset('work.png')}" alt=""><span></span></div>
    <div class="ec-answer"></div>
    <div class="ec-steps"></div>
    <div class="ec-caption"></div>
    <div class="ec-prompts" aria-label="追问">
    ${commands.prompts.map((v,i)=>`<button data-ask="${i}" type="button">${ico(['stack','sidebar','play'][i],16)}${v.title}</button>`).join('')}
    </div>
    <span class="ec-stop-label"></span>
    <div class="ec-finish" hidden><div class="ec-check">${ico('check',22)}</div>
      <h2>找到了，第二次点击来自 404。</h2>
      <p>它在重放你的操作。这是它藏起来的现场视频。</p>
      <button type="button" data-watch><img src="${siteUI.asset('river-theatre-lights-0718-cover.jpg')}" alt="">
        <span>江畔剧场 · 现场录像<small>前往抖音观看　↗</small></span>
        ${ico('play',22)}</button></div>`;
  page.append(board);
  // Suppress ordinary workbench clicks/submit during play. Text is handled
  // locally, including IME composition. Restoring the node restores the UI.
  const extra=[];
  const shelf=$('.db-recent');
  if(!shelf.querySelectorAll('button').length){
    const blank=document.createElement('button');
    blank.textContent='第二次点击 · 视频分镜';
    shelf.append(blank);extra.push(blank);
  }
  const links=[];
  for(const [kind,list,y,h] of [
    ['task',side.querySelectorAll('nav button'),68,38],
    ['history',shelf.querySelectorAll('button'),348,38],
  ]){
    [...list].slice(0,6).forEach((el,i)=>{
      const id=kind+'-'+i;
      el.dataset.echo=id;
      links.push({id,el,kind,x:14,y:y+i*h,w:208,h:34,broken:false,linked:false});
    });
  }
  const submit=()=>{
    const text=input.value.trim();
    if(!text)return;
    input.value='';input.blur();canvas.focus({preventScroll:true});
    commands.ask(text);
  };
  const editing=()=>document.activeElement===input;
  bind(port,'input',ev=>{ev.stopPropagation();if(ev.target===input)syncSend()});
  bind(port,'keydown',ev=>{
    if(ev.target!==input)return;
    ev.stopPropagation();
    if(ev.isComposing||ev.keyCode===229)return;
    if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();submit()}
    if(ev.key==='Escape'){ev.preventDefault();input.blur();canvas.focus({preventScroll:true})}
  });
  bind(port,'submit',ev=>{ev.stopPropagation();ev.preventDefault();submit()});
  bind(input,'focus',()=>g.release());
  bind(input,'blur',()=>g.release());
  bind(port,'click',ev=>{
    ev.stopPropagation();
    if(ev.target===input)return;
    ev.preventDefault();
    const b=ev.target.closest('button');
    if(!b)return;
    if(b.dataset.ask!==undefined){
      enableAudio();input.value='';input.blur();commands.ask(commands.prompts[+b.dataset.ask].text,+b.dataset.ask);
      canvas.focus({preventScroll:true});
    }else if(b===send&&input.value.trim())submit();
    else if(b.hasAttribute('data-watch'))commands.next();
  });
  function bindPointer(pointer){
    for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','contextmenu']){
      bind(port,type,ev=>{
        if(ev.target===input||ev.target.closest('[data-ask],[data-watch]')||ev.target.closest('.db-send')&&input.value.trim())return;
        pointer(ev);
      });
    }
  }
  let lastTransform='',lastMode='',lastButton='';
  const cells=[];
  function syncSend(){
    const kind=input.value.trim()?'send':commands.state.charging?'stop':'ask';
    if(lastButton===kind)return;
    lastButton=kind;
    send.dataset.kind=kind;
    send.setAttribute('aria-label',kind==='stop'?'停止生成':'发送问题');
    send.innerHTML=kind==='stop'?'<i></i>':ico('send',19);
  }
  const set=(el,text)=>{if(el.textContent!==text)el.textContent=text};
  function render(state) {
    const {phase,route,question,answer,width,platforms,charging,remaining,opened,won}=state;
    const mode=won?'won':charging?'charge':opened>0?'exposed':'phase'+phase;
    if(mode!==lastMode){
      lastMode=mode;board.dataset.mode=mode;
      $('.ec-finish').hidden=!won;
      page.classList.toggle('echo-cleared',won);
    }
    set($('.ec-meter span'),state.stageLabel);
    set($('.ec-meter strong'),g.e.hp+' / '+g.e.max);
    board.style.setProperty('--tint',state.tint);
    board.style.setProperty('--charge',charging?Math.max(0,1-remaining/4):0);
    board.querySelectorAll('.ec-bars i').forEach((el,i)=>el.style.setProperty('--fill',clamp((g.e.hp-i*12)/12,0,1)*100+'%'));
    set($('.ec-question'),question);
    set($('.ec-intro span'),state.intro);
    set($('.ec-answer'),answer);
    $('.ec-answer').style.width=width+'px';
    $('.ec-answer').classList.toggle('ec-streaming',state.printing);
    set($('.ec-caption'),editing()?'输入中，战斗已暂停':state.caption);
    $('.ec-caption').classList.toggle('ec-warn',charging&&!editing());
    board.querySelectorAll('[data-ask]').forEach((b,i)=>b.setAttribute('aria-pressed',i===route));
    $('.ec-stop-label').hidden=!charging||!!input.value.trim();
    set($('.ec-stop-label'),'停止生成  '+remaining.toFixed(1)+'s');
    syncSend();
    for(const link of links){
      link.el.classList.toggle('ec-gone',link.broken&&!won);
      link.el.classList.toggle('ec-linked',link.linked);
    }
    for(let i=0;i<Math.max(platforms.length,cells.length);i++){
      if(!cells[i]){
        const node=document.createElement('div');
        $('.ec-steps').append(node);cells.push(node);
      }
      const el=cells[i],b=platforms[i];el.hidden=!b;if(!b)continue;
      el.className='ec-step ec-'+b.kind;
      el.style.transform='translate('+b.x+'px,'+b.y+'px)';
      el.style.width=b.w+'px';el.style.height=b.h+'px';set(el,b.text);
    }
  }
  function place(v){
    const t=(v.rot?'translateX('+W+'px) rotate(90deg) ':'')+'translate('+v.x+'px,'+v.y+'px) scale('+v.sx+','+v.sy+')';
    if(t!==lastTransform){port.style.transform=t;lastTransform=t}
  }
  function destroy(){
    token.abort();input.blur();
    canvas.classList.remove('echo-ink');
    page.classList.remove('echo-cleared');
    input.value=saved.value;input.placeholder=saved.placeholder;input.setSelectionRange(...saved.selection);
    input.scrollTop=saved.scrollTop;
    send.innerHTML=saved.send;send.setAttribute('aria-label',saved.name);delete send.dataset.kind;
    $('.db-work header strong').textContent=saved.title;
    for(const {el} of links){
      delete el.dataset.echo;el.classList.remove('ec-gone','ec-linked');
    }
    extra.forEach(el=>el.remove());board.remove();restore();
  }
  return {links,port,editing,bind:bindPointer,render,place,destroy,focus(){input.focus({preventScroll:true})}};
}
