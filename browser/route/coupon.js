'use strict';

const couponQuestion='豆包豆包，你能给我这辆车的优惠券吗？';

function showCouponSelection(hud,{model},ask){
  const sheet=document.createElement('section');
  sheet.className='coupon-showroom';
  sheet.setAttribute('aria-label','试驾后的车型划选');
  sheet.innerHTML=`<p class="coupon-thought">这车开着不错，我来问问豆包有没有优惠券</p>
    <section class="coupon-car">
      <div class="coupon-selection">
        <div class="coupon-tools" role="group" aria-label="车型划词工具" hidden>
          <button type="button" data-ask><span aria-hidden="true">“</span>问问豆包</button>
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

function createCouponDesk(hud,model,next){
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
  const avatar=siteUI.asset('work.png');
  const conversation=document.createElement('div');
  conversation.className='coupon-conversation';
  conversation.innerHTML=`<div class="coupon-thread-quote"></div>
    <p class="coupon-sent"></p>
    <div class="db-reply coupon-thinking" role="status">
      <img src="${avatar}" alt="豆包" width="32" height="32">
      <span>正在思考</span><i></i><i></i><i></i>
    </div>
    <button type="button" data-resume hidden>登录后继续回答</button>
    <article class="db-reply coupon-reply" hidden>
      <img src="${avatar}" width="32" height="32" alt="豆包">
      <div>
        <canvas class="coupon-arrival" width="78" height="84" aria-label="角色恢复原来的大小"></canvas>
        <div class="coupon-answer" aria-live="polite"></div>
        <button type="button" data-next>继续浏览 →</button>
      </div>
    </article>`;
  conversation.firstElementChild.textContent=model;
  messages.append(conversation);
  const sheet=document.createElement('section');
  sheet.className='coupon-panel coupon-desk';
  sheet.innerHTML=`<section class="coupon-auth" aria-label="正在加载豆包">
      <div class="coupon-window-bar">
        <img src="${avatar}" alt="" width="18" height="18">
        <span>豆包助手 · 试驾咨询</span>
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
          <h2>扫码授权</h2>
          <button type="button" class="coupon-code" aria-label="进入二维码迷宫">
            <canvas width="328" height="328"></canvas>
            <img width="50" height="50" src="${siteUI.asset('douyin.ico')}" alt="">
          </button>
          <div class="coupon-scan-tip">点击 <b>「抖音二维码」</b> 进入迷宫</div>
          <button type="button" data-scan>进入扫码区</button>
        </div>
        <div class="coupon-login-copy">
          <div class="coupon-login-brand"><img src="${avatar}" alt="" width="28" height="28"><span><strong>豆包</strong>申请使用以下权限 ⓘ</span></div>
          <ul><li>获取用户公开信息<span>头像、昵称</span></li><li>抖音绑定的手机号</li></ul>
        </div>
      </div>
    </section>
    <section class="coupon-maze" data-screen="maze" aria-label="扫码迷宫" hidden>
      <canvas class="coupon-field" tabindex="-1" aria-label="从入口出发，探索迷宫，跳到顶部确认处"></canvas>
      <div class="coupon-maze-bar">
        <strong>扫码验证</strong><span>A / D 移动 · 空格二段跳 · 贴墙再跳 · S 下穿</span>
        <button type="button" data-reset>回入口</button>
      </div>
      <div class="coupon-touch" role="group" aria-label="迷宫触屏操作">
        <button type="button" data-maze-key="left" aria-label="向左">←</button>
        <button type="button" data-maze-key="right" aria-label="向右">→</button>
        <button type="button" data-maze-key="down" aria-label="下穿">↓</button>
        <button type="button" data-maze-key="jump" aria-label="跳跃">↑</button>
      </div>
    </section>`;
  const $=sel=>sheet.querySelector(sel);
  const question=conversation.querySelector('.coupon-sent'),reply=conversation.querySelector('.coupon-reply');
  const auth=$('.coupon-auth'),login=$('.coupon-modal'),mazePanel=$('.coupon-maze');

  const answer=reply.querySelector('.coupon-answer');
  const response='你刚才试驾的是'+model+'。我手里没有这款车的优惠券，没法直接发给你。\n\n要不问问试驾门店：「这款车现在有什么优惠？能和置换补贴一起用吗？」让他们把条件和落地价一起写清楚，比较起来更方便。';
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
  function scan(){
    if(phase!=='login')return;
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
        answer.textContent=response;
        messages.scrollTop=0;
      }
    }
  }
  function render(){
    if(!mazePanel.hidden)maze.draw(reveal);
  }
  hud.append(sheet);
  return {model,layout(top){sheet.style.top=port.style.top=top+'px'},act,tick,render,
    get phase(){return phase},
    release(){maze.release()},
    status(){return {phase,model,question:question.textContent||null,reveal,maze:maze.status()}},
    destroy(){
      maze.release();sheet.remove();
      if(closeConversation)closeConversation();
      else endGuest();
      restore();
    }
  };
}
