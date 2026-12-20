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
  input.placeholder='发消息或使用 / 选择技能';
  $('.db-work header strong').textContent='';
  side.scrollTop=0;
  const root=port.parentElement;
  const inline=root.classList.contains('from-workbench');
  const toolbar=root.querySelector('.toolbar').cloneNode(true);
  toolbar.classList.add('ec-chrome');
  toolbar.querySelector('.address span').textContent='doubao.com/work';
  toolbar.querySelectorAll('[data-action]').forEach(el=>{
    el.dataset.nav=el.dataset.action;delete el.dataset.action;
    el.disabled=el.dataset.nav==='next';
    el.classList.remove('desk-launch');
  });
  root.append(toolbar);
  const skills=[...page.querySelectorAll('.db-skills button')];
  const choices=[
    [0,0,'帮我围绕「第二次点击」整理选题，梳理事件时间线。'],
    [3,0,'把第二次点击的经过整理成一段口播。'],
    [4,1,'去掉重复的表达，过滤回声。'],
    [1,1,'给视频制作三张封面，帮我挡住弹幕。'],
    [2,2,'快速剪辑，找到第二次点击的原始画面。'],
    [5,0,'把点击记录按发生顺序排版。'],
    [6,2,'把原视频拆成分镜，找到异常的那一帧。']
  ];
  skills.forEach((b,i)=>{b.dataset.ask=choices[i][0]});
  const expand=()=>{page.classList.remove('ec-folded');for(const l of links)l.hidden=false};
  canvas.classList.add('echo-ink');
  const board=document.createElement('section');
  board.className='ec-board';
  board.innerHTML=`<div class="ec-question"></div>
    <div class="ec-intro"><img src="${siteUI.asset('work.png')}" alt=""><span></span></div>
    <div class="ec-answer"></div>
    <div class="ec-steps"></div>
    <div class="ec-caption"></div>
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
  if(!shelf.querySelector('button')){
    const blank=document.createElement('button');
    blank.textContent='第二次点击 · 视频分镜';
    shelf.append(blank);extra.push(blank);
  }
  const links=[];
  // Measure the actual navigation and history rows before scaling the stage.
  // A hidden menu or a different font must not shift a hit onto the next row.
  page.classList.add('ec-home');
  const base=port.getBoundingClientRect();
  for(const [kind,list] of [
    ['task',side.querySelectorAll('nav button')],
    ['history',shelf.querySelectorAll('button')],
  ]){
    [...list].slice(0,6).forEach((el,i)=>{
      const id=kind+'-'+i;
      el.dataset.echo=id;
      const rect=el.getBoundingClientRect();
      links.push({id,el,kind,x:rect.x-base.x,y:rect.y-base.y,w:rect.width,h:rect.height,broken:false,linked:false,hidden:false});
    });
  }
  const submit=()=>{
    const text=input.value.trim();
    if(!text)return;
    input.value='';input.blur();canvas.focus({preventScroll:true});
    commands.ask(text);
  };
  const menu=$('.db-menu');
  const editing=()=>document.activeElement===input||!menu.hidden;
  const workTool='.db-tools [data-tool],.db-menu';
  const openTool=target=>{
    const b=target.closest('.db-tools [data-tool]');
    if(!b)return;
    menu.dataset.echoTool=b.dataset.tool;
    const box=b.getBoundingClientRect(),base=port.getBoundingClientRect();
    const x=base.width>base.height?(box.left-base.left)/base.width:(box.top-base.top)/base.height;
    menu.style.setProperty('--tool-left',Math.max(300,Math.min(1050,x*1280))+'px');
  };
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
    if(ev.target.closest(workTool)){
      openTool(ev.target);
      if(ev.target.closest('.db-menu button')&&menu.dataset.echoTool==='skill'){
        ev.preventDefault();ev.stopPropagation();
        const i=[...menu.querySelectorAll('button')].indexOf(ev.target.closest('button'));
        menu.hidden=true;skills[i]?.click();
      }
      return;
    }
    menu.hidden=true;
    ev.stopPropagation();
    if(ev.target===input)return;
    ev.preventDefault();
    const b=ev.target.closest('button');
    if(!b)return;
    if(b.dataset.followup!==undefined){
      const i=Number(b.dataset.followup);
      enableAudio();input.blur();commands.ask(commands.prompts[i].text,i);
      canvas.focus({preventScroll:true});
    }else if(b.dataset.ask!==undefined){
      const [,route,text]=choices[skills.indexOf(b)];
      enableAudio();input.value='';input.blur();commands.ask(text,route);
      canvas.focus({preventScroll:true});
    }else if(b.dataset.action==='sidebar'){
      if(links.some(l=>l.linked))return;
      if(page.classList.contains('ec-folded'))expand();
      else{page.classList.add('ec-folded');for(const l of links)l.hidden=true}
    }else if(b.dataset.action==='attach'){
      input.focus({preventScroll:true});
    }else if(b===send&&input.value.trim())submit();
    else if(b.hasAttribute('data-watch'))commands.next();
  });
  function bindPointer(pointer,navigate){
    bind(toolbar,'click',ev=>{
      ev.stopPropagation();
      const b=ev.target.closest('[data-nav]');
      if(!b)return;
      if(b.dataset.nav==='star'){b.classList.toggle('marked');return}
      navigate(b.dataset.nav==='menu'?'more':b.dataset.nav);
    });
    bind($('.db-work header'),'pointerdown',ev=>ev.stopPropagation());
    bind($('.db-work header'),'click',ev=>ev.stopPropagation());
    bind(port,'click',ev=>{
      const btn=ev.target.closest('.db-work header [data-action]');
      if(!btn)return;
      if(btn.dataset.action==='new')navigate('reload');
      if(['config','more'].includes(btn.dataset.action))navigate('more');
    });

    for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','contextmenu']){
      bind(port,type,ev=>{
        if(port.classList.contains('ec-portrait')&&ev.target.closest('.db-send')&&commands.state.charging&&!input.value.trim()){
          if(type==='pointerdown'){ev.preventDefault();g.act('use')}
          return
        }
        if(ev.target.closest(workTool)||ev.target.closest('[data-action=attach]'))return;
        if(ev.target===input||ev.target.closest('[data-ask],[data-followup],[data-watch],.db-work header')||ev.target.closest('.db-send')&&input.value.trim())return;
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
    send.innerHTML=kind==='stop'?'<i></i>':kind==='send'?ico('send',19):ico('voice',20);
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
    const home=route===-1;
    page.classList.toggle('ec-home',home);
    set($('.db-work header strong'),home?'':'第二次点击');
    set($('.ec-question'),question);
    set($('.ec-intro span'),state.intro);
    set($('.ec-answer'),answer);
    $('.ec-answer').style.width=width+'px';
    $('.ec-answer').classList.toggle('ec-streaming',state.printing);
    set($('.ec-caption'),editing()?'输入中，战斗已暂停':state.caption);
    $('.ec-caption').classList.toggle('ec-warn',charging&&!editing());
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
    toolbar.hidden=v.top!==88;
    const t=(v.rot?'translateX('+W+'px) rotate(90deg) ':'')+'translate('+v.x+'px,'+v.y+'px) scale('+v.sx+','+v.sy+')';
    if(t!==lastTransform){
      port.style.transform=t;lastTransform=t;
      port.classList.toggle('ec-portrait',!!v.compactDesk);
      if(v.compactDesk){
        port.style.setProperty('--ec-normal','scale('+(1/v.sx)+','+(1/v.sy)+')');
        port.style.setProperty('--ec-header',(v.top-v.y)/v.sy+'px');
        port.style.setProperty('--ec-question-y',(v.top+58-v.y)/v.sy+'px');
        port.style.setProperty('--ec-caption-y',516+114/v.sy+'px');
      }
    }
  }
  function destroy(){
    token.abort();input.blur();menu.hidden=true;delete menu.dataset.echoTool;menu.style.removeProperty('--tool-left');
    canvas.classList.remove('echo-ink');
    page.classList.remove('echo-cleared','ec-home','ec-folded');
    toolbar.remove();skills.forEach(b=>delete b.dataset.ask);
    input.value=saved.value;input.placeholder=saved.placeholder;input.setSelectionRange(...saved.selection);
    input.scrollTop=saved.scrollTop;
    send.innerHTML=saved.send;send.setAttribute('aria-label',saved.name);delete send.dataset.kind;
    $('.db-work header strong').textContent=saved.title;
    for(const {el} of links){
      delete el.dataset.echo;el.classList.remove('ec-gone','ec-linked');
    }
    extra.forEach(el=>el.remove());board.remove();restore();
  }
  return {inline,links,port,expand,get home(){return commands.state.route<0},editing,bind:bindPointer,render,place,destroy,focus(){input.focus({preventScroll:true})}};
}
