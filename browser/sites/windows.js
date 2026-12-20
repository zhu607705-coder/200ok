'use strict';

// Every site keeps its DOM and scroll position. The stacking order belongs to
// the frames, so even a fullscreen-style video cannot cover another title bar.
function createSiteDesk(root, pages, ico, select) {
  const surface = root.querySelector('.webviews');
  const all = ['toutiao', 'douyin', 'doubao'];
  const minimized = new Set();
  const damage = new Map();
  function repair(id){
    const frame=pages[id]?.frame;
    if(!frame)return;
    const d=damage.get(id);
    if(!d)return;
    d.hit?.cancel();d.fall?.cancel();d.layer.remove();d.fix.remove();
    frame.querySelector('.window-head').inert=false;
    frame.classList.remove('torn-window');
    damage.delete(id);
  }
  function cut(id){
    const frame=pages[id]?.frame;
    if(!frame||frame.hidden||mode==='single'||pointer)return;
    let d=damage.get(id);
    if(d?.n===3){repair(id);return}
    if(!d){
      const layer=document.createElement('canvas');
      layer.className='window-fracture';layer.setAttribute('aria-hidden','true');
      const fix=document.createElement('button');
      fix.className='window-repair';fix.type='button';fix.textContent='↶  装回标题栏';
      fix.hidden=true;fix.onclick=()=>repair(id);
      frame.append(layer,fix);
      d={layer,fix,n:0};damage.set(id,d);
    }
    const n=++d.n,w=frame.clientWidth,h=frame.clientHeight;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    d.hit?.cancel();
    if(!reduce)d.hit=frame.animate([{transform:'rotate(0)'},{transform:'rotate('+((n===2?-1:1)*n*1.65)+'deg) scale(.973)',offset:.18},{transform:'rotate(-.8deg)',offset:.52},{transform:'rotate(0)'}],{duration:430,easing:'ease-out'});
    const layer=d.layer;
    layer.width=w*2;layer.height=h*2;
    const ctx=layer.getContext('2d');ctx.scale(2,2);
    for(let j=0;j<n;j++){
      const x=j===0?w*.27:j===1?w*.81:w*.54;
      for(let i=0;i<8;i++){
        const a=Math.PI*i/7;
        ctx.save();ctx.translate(x,2);ctx.rotate(a);
        const l=Math.min(146,w*.26)*(.55+.36*Math.sin(i*9))*(1+j*.2);
        ctx.beginPath();ctx.moveTo(0,0);
        ctx.lineTo(l*.26,6);ctx.lineTo(l*.42,-2);ctx.lineTo(l*.69,5);ctx.lineTo(l,0);
        ctx.moveTo(l*.42,-2);ctx.lineTo(l*.53,-12);ctx.lineTo(l*.79,-15);
        ctx.strokeStyle='#ffffffec';ctx.lineWidth=3.4;ctx.stroke();
        ctx.strokeStyle='#173354';ctx.lineWidth=1.15;ctx.stroke();ctx.restore();
      }
    }
    if(typeof tone==='function')tone(1060-120*n,90,.15);
    if(n!==3)return;
    d.fix.hidden=false;
    const head=frame.querySelector('.window-head');
    head.inert=true;frame.classList.add('torn-window');
    if(!reduce){
      const y=h-42;
      d.fall=head.animate([
        {top:"0px",transform:"none"},{top:"0px",transform:'translateY(7%) rotate(7deg)',offset:.16},
        {top:"0px",transform:'translateY('+y+'px) rotate(-3deg)',offset:.69},
        {top:"0px",transform:'translateY('+(y-32)+'px) rotate(2deg)',offset:.82},
        {top:"0px",transform:'translateY('+y+'px) rotate(-1deg)'}
      ],{duration:850,easing:'ease-in',fill:'forwards'});
      d.fall.onfinish=()=>d.fall?.cancel();
    }
  }
  window.addEventListener('keydown',e=>{
    if(mode==='single'||root.hidden||!surface.getClientRects().length||e.repeat||
      e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    if(e.code==='KeyJ'){e.preventDefault();cut(active)}
    if(e.code==='KeyZ')repair(active);
  });
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const rects = new Map();
  let mode = 'single',
    order = [],
    open = [],
    active = '',
    pointer = null,
    size,
    target, priorMode=null;
  const gate = document.createElement('button');
  gate.className = 'desk-gate';
  gate.dataset.action='trace';
  gate.setAttribute('aria-label','追踪异常来源');
  gate.title='追踪异常来源';
  gate.innerHTML=`${ico('search',20)}<span>追踪来源</span>${ico('right',14)}`;
  const visible = () => order.filter((id) => open.includes(id) && !minimized.has(id));
  function reset() {
    for(const id of damage.keys())repair(id);
    mode = 'single';
    minimized.clear();
    order = all.slice();
    priorMode=null;
    rects.clear();
    size = null;
    pointer = null;
    target = all[Math.floor(Math.random() * 2)];
  }
  function mount(id) {
    const p = pages[id];
    const frame = document.createElement('section');
    frame.className = 'site-window';
    frame.dataset.window = id;
    frame.setAttribute('aria-label', p.title + '窗口');
    frame.innerHTML = `<div class="window-head">
      <div class="window-drag" title="拖动窗口，双击最大化">${p.logo}<strong>${p.title}</strong><i></i></div>
      <button type="button" class="window-strike" title="挥剑攻击窗口（J）" aria-label="挥剑攻击窗口"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 18l5-5M3 10l7 7M6 12L15 3l3-1-1 4-9 8"/></svg></button>
      <button data-action="split" class="window-layout" title="排列窗口" aria-label="排列窗口" aria-controls="view-layout" aria-expanded="false">${ico('panes',16)}</button>
      <button data-frame="min" title="最小化" aria-label="最小化${p.title}"><svg width="13" height="13" viewBox="0 0 12 12"><path d="M1 6h10" stroke="currentColor"/></svg></button>
      <button data-frame="max" title="最大化" aria-label="最大化${p.title}"><svg width="13" height="13" viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="9" height="9" rx="1" stroke="currentColor" fill="none"/></svg></button>
      <button data-action="close" data-key="${id}" title="关闭窗口" aria-label="关闭${p.title}窗口">${ico('x', 16)}</button>
    </div><div class="window-content"></div>
    <div class="window-size" title="拖动缩放窗口" aria-hidden="true"></div>`;
    p.frame = frame;
    frame.querySelector('.window-strike').onclick=()=>cut(id);
    frame.querySelector('.window-content').append(p.el);
    surface.append(frame);
  }
  function fit(r, w, h) {
    const width = clamp(r.w, Math.min(w, 304), w),
      height = clamp(r.h, Math.min(h, 246), h);
    return { x: clamp(r.x, 0, w - width), y: clamp(r.y, 0, h - height), w: width, h: height };
  }
  function setRect(id, r) {
    const el = pages[id].frame;
    const px = (n) => Math.round(n) + 'px';
    Object.assign(el.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h) });
  }
  function defaultRect(id, w, h) {
    const portrait = w < 690 && h > w * 0.84;
    const [x, y, width, height] = (
      portrait
        ? {
            toutiao: [0.019, 0.016, 0.926, 0.6],
            douyin: [0.055, 0.198, 0.925, 0.608],
            doubao: [0.025, 0.379, 0.945, 0.604],
          }
        : {
            toutiao: [0.022, 0.038, 0.548, 0.79],
            douyin: [0.546, 0.085, 0.432, 0.8],
            doubao: [0.195, 0.283, 0.565, 0.684],
          }
    )[id];
    const r = fit({ x: x * w, y: y * h, w: width * w, h: height * h }, w, h);
    // A short landscape still has to expose three draggable strips.
    if (!portrait && h < 365) {
      r.h = Math.max(160, h * 0.74);
      r.y = { toutiao: 0, douyin: 0.1, doubao: 0.25 }[id] * h;
    }
    return r;
  }
  function layout() {
    if (mode === 'single' || root.hidden) return;
    const w = surface.clientWidth,
      h = surface.clientHeight;
    if (!w || !h) return;
    const ids = all.filter((id) => open.includes(id) && !minimized.has(id));
    const compact = w < 690 && h > w * 0.84;
    if (size && compact !== size.compact) rects.clear();
    for (const id of all) {
      const r = rects.get(id);
      if (!r || !size) rects.set(id, defaultRect(id, w, h));
      else if (size.w !== w || size.h !== h) {
        rects.set(
          id,
          fit(
            {
              x: (r.x * w) / size.w,
              y: (r.y * h) / size.h,
              w: (r.w * w) / size.w,
              h: (r.h * h) / size.h,
            },
            w,
            h,
          ),
        );
      }
    }
    size = { w, h, compact };
    const gap = w < 700 ? 6 : 10;
    const across = Math.min(ids.length, Math.max(1, Math.floor((w - gap) / (304 + gap))));
    const rows = Math.ceil(ids.length / across);
    const rowHeight = Math.max(248, (h - (rows + 1) * gap) / rows);
    ids.forEach((id, n) => {
      if (mode === 'stack') return setRect(id, rects.get(id));
      const row = Math.floor(n / across),
        count = Math.min(across, ids.length - row * across);
      const colWidth = (w - (count + 1) * gap) / count;
      setRect(id, {
        x: gap + (n % across) * (colWidth + gap),
        y: gap + row * (rowHeight + gap),
        w: colWidth,
        h: rowHeight,
      });
    });
    if (mode === 'tile')
      surface.style.setProperty('--shelf', Math.ceil(rows * (rowHeight + gap) + gap) + 'px');
    else surface.style.removeProperty('--shelf');
  }
  function paint(id, tabs) {
    active = id;
    open = tabs.slice();
    minimized.delete(id);
    order = order.filter((key) => key !== id);
    order.push(id);
    root.dataset.layout = mode;
    // Multi-window mode uses the layout control in each window title bar.
    root.querySelector('.desk-launch').hidden = false;
    root.querySelector('.desk-modes').hidden = true;
    root.querySelector('.desk-launch').setAttribute('aria-expanded', 'false');
    for (const key of all) {
      const p = pages[key];
      if (!p.frame) continue;
      p.frame.hidden = mode === 'single' ? id !== key : !open.includes(key) || minimized.has(key);
      p.el.hidden = p.frame.hidden;
      p.frame.style.zIndex = order.indexOf(key) + 1;
      p.frame.classList.toggle('is-front', key === id);
    }
    const behind=open.filter(key=>key!=='doubao'&&pages[key]?.frame);
    if(mode==='single'||!behind.length)gate.remove();
    else{
      if(!behind.includes(target))target=behind[0];
      if(gate.parentElement!==pages[target].frame)pages[target].frame.append(gate);
    }
    const launch = root.querySelector('.desk-launch');
    launch.title = mode === 'single' ? '分屏' : '排列窗口';
    launch.setAttribute('aria-label', launch.title);
    for (const b of root.querySelectorAll('[data-layout-btn]'))
      b.setAttribute('aria-pressed', b.dataset.layoutBtn === mode);
    layout();
  }
  function change(next, restart = false) {
    if(next==='single'||restart)for(const id of damage.keys())repair(id);
    if(next==='single'&&mode!=='single')priorMode=mode;
    if (next === 'stack' && (restart || !rects.size)) {
      minimized.clear();
      rects.clear();
      order = all.slice();
    }
    if (next === 'tile') minimized.clear();
    mode = next;
    surface.scrollTo(0, 0);
  }
  function minimize(id) {
    const rest = visible().filter((k) => k !== id);
    if (!rest.length) {
      maximize(id);
      return;
    }
    minimized.add(id);
    select(rest.at(-1));
  }
  function focusFrame(e) {
    if (mode === 'single') return;
    const frame = e.target.closest('.site-window');
    if (frame && frame.dataset.window !== active) select(frame.dataset.window, false, false);
  }
  surface.addEventListener('focusin', focusFrame);
  surface.addEventListener(
    'pointerdown',
    (e) => {
      if (mode === 'single' || !e.isPrimary || e.button !== 0) return;
      focusFrame(e);
      const grip = e.target.closest('.window-drag,.window-size');
      if (!grip) return;
      const key = grip.closest('.site-window').dataset.window;
      e.preventDefault();
      const s = surface.getBoundingClientRect(),
        f = pages[key].frame.getBoundingClientRect();
      pointer = {
        key,
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        r: { x: f.left - s.left, y: f.top - s.top, w: f.width, h: f.height },
        resize: grip.classList.contains('window-size'),
        moving: false,
      };
      grip.setPointerCapture(e.pointerId);
    },
    true,
  );
  surface.addEventListener('pointermove', (e) => {
    const p = pointer;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (!p.moving && Math.hypot(dx, dy) < 3) return;
    if (!p.moving) {
      p.moving = true;
      if (mode === 'tile') {
        const s = surface.getBoundingClientRect();
        for (const key of visible()) {
          const f = pages[key].frame.getBoundingClientRect();
          rects.set(
            key,
            fit({ x: f.left - s.left, y: f.top - s.top, w: f.width, h: f.height }, s.width, s.height),
          );
        }
        change('stack');
        paint(active, open);
      }
      surface.classList.add('is-moving');
    }
    const { r, key } = p;
    const w = surface.clientWidth,
      h = surface.clientHeight;
    const next = p.resize
      ? { ...r, w: Math.min(w - r.x, r.w + dx), h: Math.min(h - r.y, r.h + dy) }
      : { ...r, x: r.x + dx, y: r.y + dy };
    const fitted = fit(next, w, h);
    rects.set(key, fitted);
    setRect(key, fitted);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    surface.addEventListener(name, (e) => {
      if (pointer?.id !== e.pointerId) return;
      pointer = null;
      surface.classList.remove('is-moving');
    });
  function maximize(id) {
    change('single');
    select(id);
  }
  surface.addEventListener('dblclick', (e) => {
    if (e.target.closest('.window-drag')) maximize(e.target.closest('.site-window').dataset.window);
  });
  surface.addEventListener('click', (e) => {
    const b = e.target.closest('[data-frame]');
    if (!b) return;
    const id = b.closest('.site-window').dataset.window;
    if (b.dataset.frame === 'min') minimize(id);
    else maximize(id);
  });
  // The entrance is an actual child of the obscured window. Verify that at
  // least its center is exposed even when invoked by keyboard or assistive tech.
  function canEnter() {
    if (mode === 'single' || !gate.isConnected) return false;
    const r = gate.getBoundingClientRect();
    return !!r.width && gate.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  }
  new ResizeObserver(layout).observe(surface);
  reset();
  return {
    reset,
    mount,
    paint,
    change,
    canEnter,
    minimized,
    get priorMode(){return priorMode},
    nextAfterClose: () =>
      visible()
        .filter((k) => k !== active)
        .at(-1),
    get mode() {
      return mode;
    },
  };
}
