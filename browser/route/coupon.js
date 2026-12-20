'use strict';

const couponQuestion='豆姐，这辆车有优惠券吗？';

function showCouponSelection(hud,{model},ask){
  const sheet=document.createElement('section');
  sheet.className='coupon-showroom';
  sheet.setAttribute('aria-label','试驾后的车型划选');
  sheet.innerHTML=`<p class="coupon-thought">试驾结束了，问问豆姐这辆车有没有优惠券。</p>
    <section class="coupon-car">
      <div class="coupon-selection">
        <div class="coupon-tools" role="group" aria-label="车型划词工具" hidden>
          <button type="button" data-ask><span aria-hidden="true">“</span>问问豆姐</button>
          <button type="button" data-copy>复制车型</button>
        </div>
        <h1 tabindex="0" class="coupon-model"></h1>
      </div>
      <div class="coupon-selection-actions">
        <small data-select-hint aria-live="polite">拖动鼠标，选中车型</small>
        <button type="button" data-select-mobile>选择车型</button>
      </div>
      <small class="coupon-unlock">已解锁蹬墙跳</small>
    </section>`;
  const title=sheet.querySelector('.coupon-model'),button=sheet.querySelector('[data-ask]');
  const tools=sheet.querySelector('.coupon-tools'),copy=sheet.querySelector('[data-copy]');
  const hint=sheet.querySelector('[data-select-hint]'),touchSelect=sheet.querySelector('[data-select-mobile]');
  const thought=sheet.querySelector('.coupon-thought');
  title.textContent=model;
  let selected=false,frame='';
  const select=()=>{
    selected=true;
    title.classList.add('selected');
    hint.textContent='已选中车型';
    touchSelect.hidden=true;
    tools.hidden=false;
  };
  function onSelection(){
    const selection=window.getSelection();
    if(selection?.toString().trim()&&title.contains(selection.anchorNode)&&title.contains(selection.focusNode))select();
  }
  document.addEventListener('selectionchange',onSelection);
  title.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'){ev.preventDefault();select();button.focus()}
  });
  touchSelect.addEventListener('click',select);
  tools.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse')ev.preventDefault()});
  button.addEventListener('click',()=>{window.getSelection()?.removeAllRanges();ask(model)});
  copy.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(model);
      hint.textContent='已复制车型';
    }catch{hint.textContent='请按 Ctrl + C 复制选中的车型'}
  });
  hud.append(sheet);
  return {model,layout(v,ride,paused){
    sheet.hidden=paused;
    if(paused)return;
    const w=1280*v.sx,h=660*v.sy;
    const key=[v.x,v.y,w,h].join('/');
    if(key!==frame){
      frame=key;
      sheet.style.cssText=`left:${v.x}px;top:${v.y}px;width:${w}px;height:${h}px`;
      sheet.classList.toggle('coupon-portrait',!v.rot&&v.w<580&&v.h>v.w);
    }
    const width=Math.min(274,w-16),anchor=ride.x*v.sx;
    const x=clamp(anchor-width*.28,8,w-width-8);
    const y=Math.max(8,ride.y*v.sy-95*v.sy-62);
    thought.style.cssText=`width:${width}px;left:${x}px;top:${y}px;--tail:${clamp(anchor-x,14,width-14)}px`;
  },release(){},act(){},
    get phase(){return 'select'},
    status(){return {phase:'select',model,selected}},
    destroy(){document.removeEventListener('selectionchange',onSelection);sheet.remove()}
  };
}

function createCouponDesk(hud,model,next,interval,practice=false){
  const {port,page,openConversation,restore}=siteUI.borrowWorkbench(true);
  port.classList.add('coupon-guest');
  const get=sel=>page.querySelector(sel);
  const form=get('.db-compose'),input=form.querySelector('textarea');
  const hero=get('.db-hero'),messages=get('.db-messages'),title=get('.db-work header strong');
  // Keep the workbench's task list and draft intact outside this guest session.
  const history=get('.db-recent'),guestHistory=history.cloneNode(false);
  history.replaceWith(guestHistory);
  get('.db-side').scrollTop=0;
  const saved={draft:input.value,placeholder:input.placeholder,inert:form.inert,
    selection:[input.selectionStart,input.selectionEnd],inputScroll:input.scrollTop,
    title:title.textContent,hero:hero.hidden,messages:messages.hidden,form:form.hidden};
  input.value='';input.placeholder='发消息或使用 / 选择技能';
  form.inert=true;form.hidden=false;hero.hidden=true;messages.hidden=false;
  title.textContent='试驾咨询';
  const avatar=siteUI.asset('moli.svg');
  const conversation=document.createElement('div');
  conversation.className='coupon-conversation';
  conversation.innerHTML=`<div class="coupon-thread-quote"></div>
    <p class="coupon-sent"></p>
    <div class="db-reply coupon-thinking" role="status">
      <img src="${avatar}" alt="豆姐" width="32" height="32">
      <span>正在思考</span><i></i><i></i><i></i>
    </div>
    <button type="button" data-resume hidden>登录后继续回答</button>
    <article class="db-reply coupon-reply" hidden>
      <img src="${avatar}" width="32" height="32" alt="豆姐">
      <div>
        <canvas class="coupon-arrival" width="78" height="84" aria-label="角色恢复原来的大小"></canvas>
        <div class="coupon-answer" aria-live="polite"></div>
        <button type="button" data-deals>抖省省 · 查看试驾团购 ↗</button>
        <button type="button" data-next>追踪第二次点击 →</button>
      </div>
    </article>`;
  conversation.firstElementChild.textContent=model;
  messages.append(conversation);
  const sheet=document.createElement('section');
  sheet.className='coupon-panel coupon-desk';
  sheet.innerHTML=`<section class="coupon-auth" aria-label="正在加载豆姐">
      <div class="coupon-window-bar">
        <img src="${avatar}" alt="" width="18" height="18">
        <span>豆姐助手 · 试驾咨询</span>
      </div>
      <div class="coupon-loader" role="status">
        <img src="${avatar}" alt="" width="70" height="70">
        <span class="coupon-visually-hidden">正在加载</span>
      </div>
    </section>
    <section class="coupon-modal" role="dialog" aria-modal="true" aria-label="游戏内扫码登录" hidden>
      <div class="coupon-login">
        <button type="button" data-close-auth aria-label="关闭登录窗口">×</button>
        <div class="coupon-code-side">
          <h2>扫码迷宫</h2>
          <button type="button" class="coupon-code" aria-label="进入二维码迷宫">
            <canvas width="328" height="328"></canvas>
            <img width="50" height="50" src="${siteUI.asset('douyin.ico')}" alt="">
          </button>
          <div class="maze-modes" role="group" aria-label="迷宫变体">
            <button type="button" data-variant="classic" aria-pressed="true">经典</button>
            <button type="button" data-variant="mirror" aria-pressed="false">镜像</button>
            <button type="button" data-variant="spring" aria-pressed="false">弹力</button>
          </div>
          <div class="coupon-scan-tip">游戏内模拟，无需手机扫码</div>
          <button type="button" data-scan>进入扫码区</button>
        </div>
        <div class="coupon-login-copy">
          <div class="coupon-login-brand"><img src="${avatar}" alt="" width="28" height="28"><span><strong>豆姐</strong>请求验证试驾记录</span></div>
          <ul><li>核对车型<span>本次试驾</span></li><li>走到顶部确认，不读取账号信息</li></ul>
        </div>
      </div>
    </section>
    <section class="coupon-maze" data-screen="maze" aria-label="扫码迷宫" hidden>
      <canvas class="coupon-field" tabindex="-1" aria-label="从入口出发，探索迷宫，跳到顶部确认处"></canvas>
      <div class="coupon-maze-bar">
        <strong>经典迷宫</strong>
        <span class="maze-height" aria-label="最高攀爬进度"></span>
        <span class="maze-count" aria-label="噪点收集进度"></span>

        <button type="button" data-guide aria-pressed="false" title="引路 G">引路</button>
        <button type="button" data-map aria-pressed="false" title="地图 M">地图</button>
        <button type="button" data-switch-maze hidden>换图</button>
        <button type="button" data-reset>回入口</button>
      </div>
      <button type="button" data-rescue hidden>↥ 回上个落点</button>

      <div class="coupon-touch" role="group" aria-label="迷宫触屏操作">
        <button type="button" data-maze-key="left" aria-label="向左">←</button>
        <button type="button" data-maze-key="right" aria-label="向右">→</button>
        <button type="button" data-maze-key="down" aria-label="下穿">↓</button>
        <button type="button" data-maze-key="blade" aria-label="双刀连斩"><svg width="27" height="27" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 1l5 2 13 14-3 3L3 6zm20 0-1 5-6 6-3-3 5-6zM8 12l3 3-4 5-3-3z"/><path d="M3 14l7 7m4 0 7-7M2 22l4-4m12 0 4 4" stroke="currentColor" stroke-width="2"/></svg></button>
        <button type="button" data-maze-key="jump" aria-label="跳跃">↑</button>
      </div>
    </section>`;
  const $=sel=>sheet.querySelector(sel);
  const question=conversation.querySelector('.coupon-sent'),reply=conversation.querySelector('.coupon-reply');
  const auth=$('.coupon-auth'),login=$('.coupon-modal'),mazePanel=$('.coupon-maze');

  const answer=reply.querySelector('.coupon-answer');
  const response='你刚试驾的'+model+'有一张到店体验券。去抖省省下单后，在「订单」里找到「待使用」，向门店出示团购券。';
  let deals,dialog;
  const dealEntry=reply.querySelector('[data-deals]');
  dealEntry.addEventListener('click',()=>{
    if(dialog?.open)return;
    if(!dialog){
      dialog=document.createElement('dialog');
      dialog.className='game-deal-dialog';
      dialog.setAttribute('aria-label','抖省省游戏内团购');
      const phone=document.createElement('div');
      dialog.append(phone);document.body.append(dialog);
      deals=mountDeals(phone,{model,interval,asset:siteUI.asset,close:()=>dialog.close(),next});
      dialog.addEventListener('cancel',ev=>{ev.preventDefault();deals.back()});
    }
    dialog.showModal();
  });
  let closeConversation=null;
  function endGuest(){
    events.abort();conversation.remove();guestHistory.replaceWith(history);
    port.classList.remove('coupon-guest','coupon-side-collapsed');
    input.value=saved.draft;input.placeholder=saved.placeholder;form.inert=saved.inert;
    input.setSelectionRange(...saved.selection);input.scrollTop=saved.inputScroll;
    title.textContent=saved.title;hero.hidden=saved.hero;messages.hidden=saved.messages;form.hidden=saved.form;
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let phase='loading',elapsed=0,maze=createScanMaze($('.coupon-field'));
  let checkpoint=false,reveal=0,scanEdges=null;
  const go=value=>{phase=value;elapsed=0};
  const thinking=get('.coupon-thinking'),resume=get('[data-resume]');
  function showLogin(){
    go('login');
    port.inert=true;login.hidden=false;
    maze.preview($('.coupon-code canvas'));
    $('.coupon-code').focus({preventScroll:true});
  }
  const events=new AbortController();
  page.addEventListener('click',ev=>{
    const button=ev.target.closest('button');
    if(!button||conversation.contains(button))return;
    ev.preventDefault();ev.stopImmediatePropagation();
    if(button.dataset.action==='sidebar')port.classList.toggle('coupon-side-collapsed');
  },{capture:true,signal:events.signal});
  resume.addEventListener('click',showLogin);
  $('[data-close-auth]').addEventListener('click',()=>{
    if(phase!=='login')return;
    go('pending');
    port.inert=false;login.hidden=true;resume.hidden=false;resume.focus();
  });
  port.inert=true;
  for(const option of sheet.querySelectorAll('[data-variant]')){
    option.addEventListener('click',()=>{
      if(phase!=='login'||option.getAttribute('aria-pressed')==='true')return;
      for(const b of option.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===option));
      const pick=$('[data-variant][aria-pressed=true]');
      maze=createScanMaze($('.coupon-field'),pick.dataset.variant);
      maze.preview($('.coupon-code canvas'));
      $('.coupon-maze-bar strong').textContent=pick.textContent+'迷宫';
    });
  }
  function scan(){
    if(phase!=='login')return;
    enableAudio();
    const panel=sheet.getBoundingClientRect(),code=$('.coupon-code canvas').getBoundingClientRect();
    scanEdges=[code.top-panel.top,panel.right-code.right,panel.bottom-code.bottom,code.left-panel.left];
    mazePanel.hidden=false;
    if(reduced)login.hidden=true;
    else clipScan(1);
    reveal=reduced?1:0;
    go('shrinking');
    $('.coupon-field').focus({preventScroll:true});
  }
  function clipScan(amount){
    mazePanel.style.clipPath=amount>0?`inset(${scanEdges.map(edge=>edge*amount+'px').join(' ')})`:'';
  }
  $('[data-scan]').addEventListener('click',scan);
  $('.coupon-code').addEventListener('click',scan);
  reply.querySelector('[data-next]').addEventListener('click',next);
  $('[data-reset]').addEventListener('click',()=>{
    if(phase!=='maze')return;
    maze.reset();
    $('.coupon-field').focus({preventScroll:true});
  });
  const mapButton=$('[data-map]'),guideButton=$('[data-guide]'),controls=$('.coupon-touch');
  const badge=$('.maze-count'),heightLabel=$('.maze-height');
  const field=$('.coupon-field'),rescue=$('[data-rescue]');
  rescue.addEventListener('click',()=>{act('rescue');field.focus({preventScroll:true})});
  let lastHud='';
  function syncMaze(){
    const e=maze.explorer;
    const help=maze.canRescue()&&!e.map&&phase==='maze';
    const key=[iaido.single,e.count,e.best,e.guide,e.map,phase,help].join('|');
    if(key===lastHud)return;
    lastHud=key;
    const blade=$('[data-maze-key=blade]');
    blade.setAttribute('aria-label',iaido.single?'单刀居合':'双刀连斩');
    blade.classList.toggle('one-blade',iaido.single);
    heightLabel.textContent='↑ '+e.best+'%';
    badge.textContent='◆ '+e.count+'/3';
    badge.classList.toggle('complete',e.count===3);
    mapButton.setAttribute('aria-pressed',String(e.map));
    mapButton.textContent=e.map?'返回':'地图';
    guideButton.setAttribute('aria-pressed',String(e.guide));
    controls.hidden=e.map;rescue.hidden=!help;
    mazePanel.classList.toggle('is-map',e.map);
  }
  for(const [button,key] of [[mapButton,'map'],[guideButton,'guide']]){
    button.addEventListener('click',()=>{act(key);field.focus({preventScroll:true})});
  }
  field.addEventListener('pointerdown',ev=>{
    if(ev.button!==0||phase!=='maze')return;
    ev.preventDefault();field.setPointerCapture(ev.pointerId);
    field.focus({preventScroll:true});act('blade')
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    field.addEventListener(event,()=>act('blade',false));
  for(const button of sheet.querySelectorAll('[data-maze-key]')){
    const key=button.dataset.mazeKey;
    button.addEventListener('pointerdown',ev=>{
      ev.preventDefault();button.setPointerCapture(ev.pointerId);act(key,true);
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>act(key,false));
  }
  function act(key,active=true){
    if(phase==='maze'||!active)maze.act(key,active);
  }
  function tick(dt){
    elapsed+=dt;
    if(phase==='loading'&&elapsed>=.95){
      auth.hidden=true;port.inert=false;
      question.textContent=couponQuestion;

      messages.scrollTop=0;
      go('thinking');
    }else if(phase==='thinking'&&elapsed>=3){
      thinking.hidden=true;
      showLogin();
    }else if(phase==='shrinking'){
      const u=clamp(elapsed/.72,0,1);
      reveal=reduced?1:u*u*(3-2*u);
      if(!reduced)clipScan(1-reveal);
      if(u===1){login.hidden=true;go('maze')}
    }else if(phase==='maze'){
      maze.tick(dt);
      if(maze.saved&&!checkpoint){checkpoint=true;$('[data-reset]').textContent='回存档点'}
      if(maze.done)go('restoring');
    }else if(phase==='restoring'){
      const u=clamp(elapsed/1.28,0,1);
      const zoom=Math.min(1,u*1.5);
      reveal=reduced?0:1-zoom*zoom*(3-2*zoom);
      if(u===1){
        mazePanel.hidden=true;port.inert=false;resume.hidden=true;reply.hidden=false;go('done');
        endGuest();
        closeConversation=openConversation(model+' 优惠咨询',conversation);
        maze.drawArrival(reply.querySelector('.coupon-arrival'));
        answer.textContent=response+(maze.explorer.count===3?'\n\n噪点已还原。第二次点击只晚了 '+(interval??83)+' 毫秒。':'');
        messages.scrollTop=0;
      }
    }
  }
  function render(alpha){
    if(!mazePanel.hidden){
      syncMaze();
      maze.draw(reveal,phase==='maze'?alpha:1);
    }
  }
  hud.append(sheet);
  if(practice){
    auth.hidden=true;question.textContent=couponQuestion;thinking.hidden=true;
    const change=$('[data-switch-maze]');
    change.hidden=false;
    change.addEventListener('click',()=>{
      if(phase!=='maze')return;
      maze.release();mazePanel.hidden=true;
      checkpoint=false;$('[data-reset]').textContent='回入口';
      maze=createScanMaze($('.coupon-field'),maze.status().variant);
      showLogin();
    });
    showLogin();
  }
  return {model,practice,layout(top){sheet.style.top=port.style.top=top+'px'},act,tick,render,
    get phase(){return phase},
    get mapOpen(){return maze.explorer.map},
    get dealsOpen(){return !!dialog?.open},
    release(){maze.release()},
    status(){return {phase,model,deals:deals?.status(),question:question.textContent||null,reveal,maze:maze.status()}},
    destroy(){
      deals?.dispose();dialog?.close();dialog?.remove();
      maze.release();sheet.remove();
      if(closeConversation)closeConversation();
      else endGuest();
      restore();
    }
  };
}
