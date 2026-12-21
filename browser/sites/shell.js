'use strict';
// Independent DOM views. Keep the scene and each tab's scroll / drafts alive in memory.
const siteUI = (() => {
  const files = {
    /* @site-files */
  };
  let assetNodes = null;
  const asset = (name) => {
    if (files[name]) return files[name];
    if (assetNodes === null) {
      assetNodes = Object.create(null);
      for (const el of document.querySelectorAll('script[type="text/plain"][data-site-asset]')) {
        assetNodes[el.dataset.siteAsset] = el;
      }
    }
    const node = assetNodes[name];
    if (node) {
      const data = node.textContent;
      files[name] = data;
      node.textContent = '';
      node.remove();
      delete assetNodes[name];
      return data;
    }
    return 'browser/sites/assets/' + name;
  };
  const icons = {
    back: 'M20 12H4l7-7M4 12l7 7',
    forward: 'M4 12h16l-7-7m7 7-7 7',
    reload: 'M20 6v5h-5M20 11a8 8 0 1 0-1.3 5.5',
    x: 'M6 6l12 12M6 18L18 6',
    plus: 'M5 12h14M12 5v14',
    more: 'M5 12h.2m6.7 0h.2m6.7 0h.2',
    down: 'M6 9l6 6 6-6',
    up: 'M6 15l6-6 6 6',
    right: 'M9 6l6 6-6 6',
    search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 5 5',
    settings:
      'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 0-4 0 2 2 0 0 0 4 0Zm8 10a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z',
    star: 'M12 2.8l2.9 5.9 6.6.9-4.8 4.7 1.2 6.6-5.9-3.1-5.9 3.1 1.2-6.6-4.8-4.7 6.6-.9Z',
    heart: 'M12 21C7 17 2 13.5 2 8.5a5.35 5.35 0 0 1 10-2.6 5.35 5.35 0 0 1 10 2.6C22 13.5 17 17 12 21Z',
    chat: 'M20.5 10.5c0 4-4.4 8.6-8.6 10.4l.3-3.1c-5.3.2-9-2.9-9-7.3S6.9 3 12 3s8.5 3 8.5 7.5Z',
    share: 'M3 19c1-8 4.4-10.8 10.5-11.6V3l8 8-8 8v-4.9Q6 14 3 19Z',
    sidebar: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM9 3v18',
    newtask: 'M11 4H7q-4 0-4 4v9q0 4 4 4h9q4 0 4-4v-5M9 15l.6-3L18 3.6q1.2-1.2 2.4 0t0 2.4L12 14.4Z',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6h4',
    stack: 'M2 8l10-5 10 5-10 5Zm5 3-5 4 10 6 10-6-5-4',
    cloud: 'M7 19h10a5 5 0 0 0 1-10A6.4 6.4 0 0 0 6 8a5.5 5.5 0 0 0 1 11ZM6 8v3',
    grid: 'M6 3h1a2.5 2.5 0 0 1 0 6H6a2.5 2.5 0 0 1 0-6Zm11 0h1a2.5 2.5 0 0 1 0 6h-1a2.5 2.5 0 0 1 0-6ZM6 15h1a2.5 2.5 0 0 1 0 6H6a2.5 2.5 0 0 1 0-6Zm11 0h1a2.5 2.5 0 0 1 0 6h-1a2.5 2.5 0 0 1 0-6Z',
    folder: 'M3 9h18M3 17V7a3 3 0 0 1 3-3h4l2 2h6a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z',
    laptop: 'M4 17V6q0-2 2-2h12q2 0 2 2v11M2 18h20l-1 1H3Z',
    send: 'M12 20V4m-7 7 7-7 7 7',
    voice: 'M3 10v4m4-9v14m5-16v18m5-14v10m4-7v4',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 8 0 0 1 16 0Z',
    follow: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-4 6a8 8 0 0 0-8 8h5m5-3 2.5 2.5 5-6',
    pick: 'M4 9Q2 11 2 15q1 7 9 7h6q5 0 5-5V9Q14 9 14 4q-1-4-4-1L9 8Q6 8 4 9ZM9 12v1m4-1v1m-5 3q4 2 8-1',
    stream: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 10v4m4-7v10m4-7v4',
    sparkle: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6ZM4 3v2M3 4h2m14 15h1',
    play: 'M6 4v16l14-8Z',
    pause: 'M6 4h3v16H6Zm9 0h3v16h-3Z',
    sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8m3-11q6 7 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m-6 0 6-6',
    expand: 'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4M3 15v4q0 2 2 2h4m6 0h4q2 0 2-2v-4',
    check: 'M4 12l5 5L20 6',
    panes: 'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1ZM12 4v16',
    overlap:
      'M12 17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M10 9h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z',
    window: 'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1Z',
    cinema: 'M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 10V9h2m4 6h2v-1',
    flame: 'M13 2c1 6-6 7-3 11 2-1 3-3 3-5 8 4 7 13-1 14C3 22 2 13 6 9c0 2 1 3 1 3C6 8 12 7 13 2Z',
  };
  function ico(key, size = 20, solid = false) {
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${key === 'more' ? 3 : 1.9}" stroke-linecap="round" stroke-linejoin="round" fill="${solid ? 'currentColor' : 'none'}"><path d="${icons[key]}"/>${key === 'chat' && solid ? '<path stroke="#393940" stroke-width="2.4" d="M8 10.5h.01m4 0h.01m4 0h.01"/>' : ''}</svg>`;
  }
  const btn = (action, label, key, size = 20) =>
    `<button data-action="${action}" title="${label}" aria-label="${label}">${ico(key, size)}</button>`;
  const pages = {};
  const register = (key, title, address, logo, mount) => {
    pages[key] = { title, address, logo, mount };
  };
  let root,
    active = '',
    exitScene,
    stack = [],
    index = -1,
    originalTitle,
    openTabs,
    desk;
  const get = (selector) => root.querySelector(selector);
  const helpers = { asset, ico, btn };
  function chrome() {
    root = document.createElement('section');
    root.id = 'sites';
    root.innerHTML = `<div class="tabbar">
      ${btn('menu', '切换标签页', 'down', 17)}
      <div class="tabs"></div>${btn('add', '打开新标签页', 'plus')}
      <div class="window-tools"><span>─</span>${btn('full', '全屏', 'window', 15)}${btn('exit', '返回游戏', 'x', 18)}</div>
    </div>
    <div class="toolbar">
      ${btn('back', '返回', 'back', 19)}${btn('next', '前进', 'forward', 19)}${btn('reload', '重新加载', 'reload', 19)}
      <div class="address">${ico('settings', 16)}<span></span>${btn('star', '收藏此页', 'star', 17)}</div>
      <button class="desk-launch" data-action="split" aria-label="分屏" title="分屏" aria-expanded="false" aria-controls="view-layout">${ico('panes', 18)}</button>
      <div class="profile">${ico('user', 16, true)}</div>${btn('menu', '更多选项', 'more', 18)}
    </div>
    <div class="switcher" hidden></div>
    <div id="view-layout" class="desk-modes" aria-label="窗口排列" hidden>
      ${Object.entries(pages).map(([key,p])=>`<button data-action="open" data-key="${key}">${p.logo}${p.title}</button>`).join('')}
      <hr>
      <button data-action="layout" data-layout-btn="stack">${ico('overlap', 17)}重叠排列</button>
      <button data-action="layout" data-layout-btn="tile">${ico('panes', 17)}平铺窗口</button>
      <button data-action="layout" data-layout-btn="single">${ico('window', 17)}仅显示当前页</button>
    </div>
    <div class="webviews"></div>`;
    document.body.append(root);
    desk = createSiteDesk(root, pages, ico, switchTo);
    const panel=get('.desk-modes');
    let anchor;
    function showPanel(on,trigger) {
      panel.hidden=!on;
      anchor?.setAttribute('aria-expanded','false');
      if(!on)return;
      anchor=trigger;
      anchor.setAttribute('aria-expanded','true');
      const box=anchor.getBoundingClientRect();
      panel.style.right=Math.max(5,Math.min(root.clientWidth-panel.offsetWidth-5,root.clientWidth-box.right))+'px';
      panel.style.top=Math.max(4,Math.min(root.clientHeight-panel.offsetHeight-4,box.bottom+4))+'px';
    }
    root.addEventListener(
      'pointerdown',
      (e) => {
        if (!e.target.closest('.desk-modes,.window-layout')) showPanel(false);
      },
      true,
    );
    root.addEventListener('click', (e) => {
      const item = e.target.closest('[data-action]');
      const menu = get('.switcher');
      if (!item || item.dataset.action !== 'menu') menu.hidden = true;
      if (!item?.matches('.window-layout')) showPanel(false);
      if (!item) return;
      const { action, key } = item.dataset;
      if(root.classList.contains('echo-open')&&item.closest('.tabbar')){
        routePlay.leave();
        if(action==='exit'||key==='doubao')return;
      }
      switch (action) {
        case 'split':
          if (desk.mode !== 'single') {
            showPanel(panel.hidden,item);
            return;
          }
          if(desk.priorMode){
            desk.change(desk.priorMode);
            switchTo(active);
          }else{
            // A fresh stack needs the two backing windows even on the first
            // visit to the workbench. Mounting a page doesn't clear its level.
            openTabs = Object.keys(pages);
            desk.change('stack', true);
            switchTo(openTabs.includes('doubao') ? 'doubao' : active);
          }
          break;
        case 'layout': {
          const next = item.dataset.layoutBtn;
          if (next !== 'single') {
            const unlockedList = Object.keys(pages).filter((id) => openTabs.includes(id) || (typeof openedLevels !== 'undefined' && openedLevels.has(id)));
            openTabs = unlockedList.length ? unlockedList : [active];
          }
          desk.change(next, next === 'stack');
          switchTo(next === 'stack' && openTabs.includes('doubao') ? 'doubao' : active);
          break;
        }
        case 'resume':
          routePlay.activate(Number(key));
          break;
        case 'add':
          if(typeof routePlay!=='undefined')routePlay.addTab();
          break;
        case 'route':
          routePlay.start(1);
          break;
        case 'trace':
          if (!desk.canEnter()) return;
          routePlay.start(1);
          break;
        case 'open':
          if (typeof openedLevels !== 'undefined' && !openedLevels.has(key) && !openTabs.includes(key)) return;
          switchTo(key);
          break;
        case 'close':
          openTabs = openTabs.filter((id) => id !== key);
          if (!openTabs.length) return exit();
          if (active === key) switchTo(desk.nextAfterClose() || openTabs[0]);
          else switchTo(active, true, false);
          break;
        case 'menu':
          menu.hidden = !menu.hidden;
          menu.innerHTML =
            Object.entries(pages)
              .map(([id, p]) => {
                const unlocked = typeof openedLevels === 'undefined' || openedLevels.has(id) || openTabs.includes(id);
                return unlocked
                  ? `<button data-action="open" data-key="${id}">${p.logo} ${p.title}${p.star ? ' ★' : ''}</button>`
                  : `<button disabled title="需先在流程中打开此关卡" style="opacity:.45;cursor:not-allowed">${p.logo} ${p.title} 🔒</button>`;
              })
              .join('') +
            '<hr><button data-action="route">进入主线</button><button data-action="split">排列窗口</button><button data-action="exit">返回游戏</button>';
          break;
        case 'exit':
          exit();
          break;
        case 'back':
          if (!index) exit();
          else switchTo(stack[--index], true);
          break;
        case 'next':
          if (index + 1 < stack.length) switchTo(stack[++index], true);
          break;
        case 'star':
          pages[active].star = !pages[active].star;
          drawTabs();
          break;
        case 'full':
          toggleFull(root);
          break;
        case 'reload': {
          const p = pages[active];
          p.view?.destroy?.();
          p.frame.remove();
          p.frame = p.el = p.view = null;
          switchTo(active, true);
        }
      }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        showPanel(false);
        anchor?.focus();
        return;
      }
      if (e.key === 'Escape' && !get('.switcher').hidden) {
        get('.switcher').hidden = true;
        return;
      }
      if (!e.target.matches('input,textarea,button,select')) pages[active]?.view?.key?.(e);
    });
    document.addEventListener('visibilitychange', updatePlayback);
  }
  async function toggleFull(el) {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (el.requestFullscreen) await el.requestFullscreen().catch(() => {});
  }
  function drawTabs() {
    get('.tabs').innerHTML = openTabs
      .map(
        (
          id,
        ) => `<div class="site-tab ${active === id ? 'selected' : ''} ${desk.minimized.has(id) ? 'reduced' : ''}">
      <button data-action="open" data-key="${id}" aria-pressed="${active === id}">${pages[id].logo}<span>${pages[id].title}</span></button>
      <button data-action="close" data-key="${id}" aria-label="关闭${pages[id].title}">${ico('x', 14)}</button></div>`,
      )
      .join('');
    if(typeof routePlay!=='undefined'){
      for(const {id,title} of routePlay.otherTabs()){
        const extra=document.createElement('div');extra.className='site-tab';
        const btn=document.createElement('button');btn.dataset.action='resume';
        btn.dataset.key=String(id);btn.textContent=title;extra.append(btn);get('.tabs').append(extra);
      }
    }
    get('.address span').textContent = pages[active].address;
    get('[data-action="star"]').classList.toggle('marked', !!pages[active].star);
    get('[data-action="next"]').disabled = index + 1 >= stack.length;
    document.title = pages[active].title + ' · 200 OK';
  }
  function mount(key) {
    const p = pages[key];
    if (p.el) return;
    p.running = undefined;
    p.el = document.createElement('section');
    p.el.className = 'site-page ' + key;
    p.el.tabIndex = -1;
    desk.mount(key);
    p.view = p.mount(p.el, { ...helpers, toggleFull, changeAddress(address){
      p.address=address;
      if(active===key)get('.address span').textContent=address;
    } });
    if(key==='doubao'&&document.getElementById('workbench-game')){
      const entry=document.createElement('button');
      entry.className='db-case-entry';
      entry.type='button';
      entry.innerHTML=ico('chat',18)+'<span>追踪第二次点击</span>';
      entry.onclick=e=>{ e.stopPropagation();routePlay.start(3); };
      p.el.querySelector('.db-recent').before(entry);
    }
  }
  function updatePlayback() {
    for (const [key, p] of Object.entries(pages)) {
      if (!p.frame) continue;
      const visible = !!active && !root.hidden && !document.hidden && !p.frame.hidden;
      const running =
        visible && (key !== 'douyin' || key === active || p.el.querySelector('.stream-room:not([hidden]) video, .dy-stage:not([hidden]) video')?.muted);
      if (running !== p.running) {
        p.view?.visible?.(running);
        p.running = running;
      }
    }
  }
  function switchTo(key, historyMove = false, focus = true) {
    if(key==='toutiao'&&typeof routePlay!=='undefined'){
      routePlay.start(1);return;
    }
    if (typeof openedLevels !== 'undefined') openedLevels.unlock(key);
    if (!openTabs.includes(key)) openTabs.push(key);
    if (!historyMove && key !== active) {
      stack.splice(++index);
      stack.push(key);
    }
    active = key;
    if (desk.mode === 'single') mount(key);
    else openTabs.forEach(mount);
    desk.paint(key, openTabs);
    drawTabs();
    if (focus) {
      pages[key].el.focus({ preventScroll: true });
      if (desk.mode === 'tile') pages[key].frame.scrollIntoView({ block: 'nearest' });
    }
    updatePlayback();
    if(typeof newsLevel!=='undefined')newsLevel.view(key,pages[key],desk.mode);
  }
  function enter(key = 'toutiao', onReturn, layout = 'single') {
    if (active || !Object.hasOwn(pages, key)) return;
    originalTitle = document.title;
    exitScene = onReturn;
    if (!root) chrome();
    root.hidden = false;
    if (typeof openedLevels !== 'undefined') openedLevels.unlock(key);
    openTabs = layout !== 'single' ? Object.keys(pages) : [key];
    if (!openTabs.includes(key)) openTabs.push(key);
    index = -1;
    stack = [];
    desk.reset();
    desk.change(layout);
    switchTo(key);
  }
  function exit() {
    if(typeof routePlay!=='undefined'&&routePlay.otherTabs().length)routePlay.leave(false);
    if(typeof newsLevel!=='undefined')newsLevel.view(null);
    root.hidden = true;
    get('.desk-modes').hidden = true;
    get('.desk-launch').setAttribute('aria-expanded', 'false');
    updatePlayback();
    if (document.fullscreenElement) document.exitFullscreen();

    active = '';
    document.title = originalTitle;
    if (exitScene) exitScene();
    else location.href = 'index.html';
  }
  return {
    register,
    // Lend the real workspace to the encounter. Keep its form, data and event
    // handlers intact, then restore the same node to its original window.
    borrowWorkbench(forCoupon=false){
      if(!root)chrome();
      mount('doubao');
      const page=pages.doubao.el, parent=page.parentElement;
      const hidden=page.hidden;
      const scrolls=[...page.querySelectorAll('.db-side,.db-messages,.db-skills,.db-content')].map(el=>[el,el.scrollTop,el.scrollLeft]);
      const port=document.createElement('div');
      const mode=forCoupon?'coupon-work-open':'echo-open';
      port.className=forCoupon?'coupon-work-port':'echo-port';
      root.classList.add(mode);
      root.hidden=false;
      page.hidden=false;
      root.append(port);port.append(page);
      return {port,page,ico,openConversation:pages.doubao.view.openConversation,restore(){
        parent.append(page);page.hidden=hidden;port.remove();
        root.classList.remove(mode);root.hidden=true;
        for(const [el,y,x] of scrolls){el.scrollTop=y;el.scrollLeft=x}
      }};
    },
    prepare(key){
      if(!pages[key].el){mount(key);pages[key].frame.hidden=true;}
      return pages[key];
    },
    select(key){ desk.change('single');switchTo(key); },
    enter,
    exit,
    suspend(){
      const id=active;
      const editor=pages[id]?.el?.parentElement;
      if(editor?.hasAttribute('data-work-page')){
        editor.hidden=true;editor.removeAttribute('id');active='';
        if(!root)chrome();
        root.id='sites';root.hidden=true;canvas.inert=false;
        root.classList.add('from-file');
        return ()=>{
          root.hidden=true;root.removeAttribute('id');root.classList.remove('from-file');
          editor.id='sites';editor.hidden=false;active=id;canvas.inert=true;
          document.body.classList.remove('work-playing');
          pages[id].view.visible?.(true);
        };
      }
      if(id==='doubao'&&desk.mode==='single')root.classList.add('from-workbench');
      if(typeof newsLevel!=='undefined')newsLevel.view(null);
      root.hidden=true;
      active='';
      canvas.inert=false;
      updatePlayback();
      return ()=>{
        root.classList.remove('from-workbench');
        root.hidden=false;
        canvas.inert=true;
        switchTo(id,true);
      };
    },
    asset, ico,
    standalone(key, element) {
      active = key;
      const p = pages[key];
      p.el = element;
      p.view = p.mount(element, helpers);
      p.view.visible?.(true);
    },
    get active() {
      return active;
    },
  };
})();
