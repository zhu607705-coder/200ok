'use strict';
// Keep the game projectiles, gift tray and chat names in sync.
const liveGifts = [
  ['人气票','🎟️'], ['小心心','💗'], ['鲜花','💐'], ['棒棒糖','🍭'],
  ['热气球','🎈'], ['火箭','🚀'], ['大火箭','🚀'], ['舰长','⚓'], ['烟花','🎆'],
];
// Shared local broadcast UI. All engagement is scoped to the current room.
function makeStreamRoom(
  host,
  { battle = false, onGift, asset = siteUI.asset, onLayout = () => {}, onFocus = () => {} } = {},
) {
  const el = document.createElement('section');
  el.className = 'stream-room' + (battle ? ' battle-room' : '');
  el.setAttribute('aria-label', '抖音直播间');
  const streams = battle
    ? [['夜航电台', '看见地球 · 一起听歌看日出', 3, 'earth']]
    : [
        ['看见星球', '地球慢直播 · 等一场太空日出', 3, 'earth'],
        ['江畔第一排', '江畔剧场 · 灯光秀现场', 4, 'river-theatre-lights-0718'],
        ['山野的风', '雨后花园 · 微距慢直播', 5, 'flower'],
        ['风隙', '像素山谷 · 对战实况', 3, 'wind'],
      ];
  const gifts = battle ? liveGifts : [
    ['人气票', '🎟️'],
    ['小心心', '💗'],
    ['鲜花', '💐'],
    ['棒棒糖', '🍭'],
    ['加油鸭', '🐥'],
    ['比心', '🫶'],
    ['热气球', '🎈'],
    ['星星', '🌟'],
    ['烟花', '🎆'],
  ];
  const audience = [
    ['听风的人', 42, 1],
    ['山海之间', 35, 2],
    ['云朵收藏家', 31, 3],
    ['柠檬汽水', 22, 6],
    ['糖炒栗子', 19, 0],
    ['天台的猫', 27, 4],
    ['一颗星', 12, 5],
    ['枕月', 8, 2],
    ['闲云', 16, 3],
    ['小熊打烊', 24, 0],
    ['清晨六点', 33, 4],
    ['无糖乌龙', 15, 6],
    ['橘子汽水', 5, 1],
    ['我', 1, 0],
  ];
  const chatter = battle
    ? [
        '从上一条追过来的',
        '这个节奏我好喜欢',
        '我也到这里了！',
        '等一下，画面中间那个音符会动',
        '今晚的歌单可以分享一下吗',
        '怎么突然切了',
        '弹幕护体！',
        '这个转场卡得刚刚好',
        '又见面啦',
        '打到这里不容易啊',
        '加油加油！',
        '蓝色的那条线是大气层吗',
      ]
    : [
        '刚刚那一帧好漂亮',
        '这个画面好适合当壁纸',
        '我又来了，晚上好呀',
        '刚下班，来这里放空一会儿',
        '能不能再看一遍',
        '这个颜色好舒服',
        '蹲到开播了',
        '有人跟我一样看了很久吗',
        '来啦来啦',
        '前排坐好',
        '这也太美了吧',
        '好喜欢这个视角',
        '随手一点就不想走了',
        '今天好热闹呀',
      ];
  const lines = [
    ['地球的轮廓慢慢亮起来了', '那条蓝线是大气层吗', '沿着海岸的灯光好漂亮', '在这里看一场日出'],
    [
      '灯亮起来那一下，鸡皮疙瘩都起来了',
      '今晚江边的风好大',
      '在现场，手机快没电了',
      '刚刚是不是停了一下？',
    ],
    ['水珠里能看到旁边的叶子', '这是在下雨吗', '镜头好近啊，花瓣好像透明的', '那颗水珠要掉了！'],
    ['披风也是字拼的？', '这下接住了', '山那边还有个人！', '好快的刀'],
  ];
  const paths = {
    muted: 'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m-6 0 6-6',
    audio: 'M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8m3-11q6 7 0 14',
    play: 'M6 4v16l14-8Z',
    pause: 'M6 4h3v16H6Zm9 0h3v16h-3Z',
    search: 'M17 17L22 22M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5',
    broadcast: 'M5 4H19Q22 4 22 7V17Q22 20 19 20H5Q2 20 2 17V7Q2 4 5 4ZM8 10V14M12 7V17M16 10V14',
    heart: 'M12 21C7 17 2 13 2 8a5.4 5.4 0 0 1 10-2.2A5.4 5.4 0 0 1 22 8q0 6-10 13Z',
    full: 'M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5',
    chat: 'M3 4h18v14H9l-4 3v-3H3ZM7 9h10M7 13h6',
    people: 'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20a7 7 0 0 1 14 0ZM16 5q6 3 0 7m2 2q4 2 4 6',
    send: 'M12 20V4M5 11l7-7 7 7',
    smile: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 10v.5m8-.5v.5M8 15q4 4 8 0',
    arrow: 'M9 6l6 6-6 6',
    close: 'M6 6l12 12M6 18L18 6',
    swap: 'M5 7h15l-4-4M19 17H4l4 4',
  };
  const icon = (n, size = 18) =>
    `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play', 'pause', 'heart'].includes(n) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
  const btn = (id, title, key, txt = '') =>
    `<button type="button" data-room="${id}" title="${title}" aria-label="${title}">${icon(key)}${txt}</button>`;
  el.innerHTML = `<div class="sr-layout">
    <div class="sr-field">
      ${battle ? '' : '<video muted loop playsinline preload="none" aria-label="直播画面"></video><div class="sr-shade"></div>'}
      <div class="sr-top">
        <div class="sr-host"><img alt=""><div><strong></strong><small></small></div><button data-room="follow" type="button" aria-pressed="false">＋ 关注</button></div>
        <div class="sr-live"><i></i><i></i><i></i>直播中</div>
        ${battle ? '<div class="sr-heat"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="#ff4664" d="M13 1Q21 8 21 14A9 9 0 1 1 3 14L7 8L9 12Q14 7 13 1Z"/></svg><span>直播间热度</span><b>999,999</b></div>' : btn('switch', '换一间', 'swap', '换一间')}
        ${btn('chat', '收起互动区', 'chat')}
      </div>
      <div class="sr-float" aria-hidden="true"></div>
      <div class="sr-toast" hidden></div>
      ${battle ? '' : `<div class="sr-controls">${btn('play', '暂停直播画面', 'pause')}${btn('volume', '取消静音', 'muted')}<span class="sr-title"></span>${btn('like', '点赞', 'heart', '<span></span>')}<button data-room="clean">清屏</button>${btn('full', '网页全屏', 'full')}</div>`}
    </div>
    <div class="sr-gifts" aria-label="互动礼物">${gifts.map(([name, shape], i) => `<button title="送出${name}" data-gift="${i}"><span>${shape}</span>${name}</button>`).join('')}</div>
    <aside class="sr-panel">
      <div class="sr-board"><button data-room="rank" aria-expanded="false">${icon('people', 17)}<b>在线观众</b><span></span>${icon('arrow', 14)}</button>
       ${btn('hide', '关闭互动区', 'close')}<ol></ol>
      </div>
      <div class="sr-feed" role="log" aria-label="直播聊天" aria-live="off"></div>
      <button class="sr-resume" data-room="latest" hidden>↓ 查看新消息</button>
      <form class="sr-form"><input maxlength="60" placeholder="与大家互动一下…" aria-label="发送直播弹幕" autocomplete="off">${btn('emoji', '表情', 'smile')}<button type="submit" aria-label="发送" disabled>${icon('send', 15)}</button></form>
    </aside>
  </div>`;
  host.append(el);
  const $ = (sel) => el.querySelector(sel),
    control = (id) => $(`[data-room="${id}"]`);
  const field = $('.sr-field'),
    video = $('video'),
    log = $('.sr-feed'),
    input = $('input'),
    form = $('.sr-form');
  const send = $('[type=submit]'),
    follow = control('follow');
  const follows = new Set(),
    counts = [28642, 15983, 32194, 9542];
  let active = 0,
    visible = false,
    running = true,
    seconds = 0,
    next = 0,
    serial = 0,
    likeTotal = 0;
  let gameTime = 0,
    oldTheme = '',
    oldHeat = 999999,
    oldFreeze = 0,
    oldLikes = 0,
    oldOver = false;
  let timer,
    toastTimer,
    emoji = 0;
  if(battle){
    // Keep these controls in the live room, outside the collision surface.
    const chrome=document.createElement('div');
    chrome.className='sr-site';
    chrome.innerHTML=`
      <img class="sr-logo" alt="抖音" src="${asset('douyin.ico')}">
      <form role="search" class="sr-find">
        <input type="search" maxlength="40" aria-label="搜索直播间弹幕" placeholder="搜索直播间弹幕">
        <button type="submit">${icon('search',17)}搜索</button>
      </form>
      <button type="button" data-room="clean">清屏</button>
      <div class="sr-nav">
        ${btn('audience','查看在线榜单','people','榜单')}
        ${btn('focusChat','发弹幕','chat','弹幕')}
        ${btn('favorite','关注主播','heart','关注')}
        ${btn('widen','切换宽屏','full','宽屏')}
        ${btn('showRoom','直播间','broadcast','直播')}
      </div>`;
    el.append(chrome);
    const search=chrome.querySelector('input');
    search.onfocus=()=>onFocus(true);
    search.onblur=()=>onFocus(false);
    search.onkeydown=e=>{
      if(e.key==='Escape'){
        e.preventDefault();search.value='';applyFilter('');search.blur()
      }
    };
    search.oninput=()=>{if(!search.value)applyFilter('')};
    chrome.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      toggleChat(true);el.classList.remove('rank-open');rank();
      applyFilter(search.value.trim());
      search.blur();
    };
  }
  let filter='';
  function applyFilter(text){
    filter=text.toLowerCase();
    let count=0;
    for(const row of log.children){
      row.hidden=!!filter&&!row.textContent.toLowerCase().includes(filter);
      if(!row.hidden)count++;
    }
    if(filter)announce('找到 '+count+' 条弹幕');
    log.scrollTop=log.scrollHeight;
  }
  function rank() {
    const expanded = el.classList.contains('rank-open');
    const scores = [2897, 1732, 1278, 956, 729, 541, 413, 327, 298];
    $('.sr-board ol').innerHTML = audience
      .slice(0, expanded ? 9 : 3)
      .map(
        ([user, lv, img], i) =>
          `<li><i>${i + 1}</i><img src="${asset('pic' + img + '.jpg')}" alt=""><b>${user}</b><em>${lv}级</em><small>${scores[i] + Math.floor(seconds / (5 + i))}</small></li>`,
      )
      .join('');
    control('rank').setAttribute('aria-expanded', expanded);
  }
  function announce(text) {
    const toast = $('.sr-toast');
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), 2200);
  }
  function count() {
    const online =
      3264 + active * 83 + Math.round(Math.sin(seconds * 0.37) * 11) + Math.floor(seconds / 3);
    $('[data-room=rank] span').textContent = online.toLocaleString('zh-CN');
    $('.sr-host small').textContent =
      ((battle ? 95300 + likeTotal : counts[active] + likeTotal) / 10000).toFixed(1) + '万本场点赞';
    if (!battle)
      $('[data-room=like] span').textContent = (counts[active] + likeTotal).toLocaleString('zh-CN');
  }
  function add(i, txt, kind = 'chat') {
    const [name, lv] = audience[i];
    const bottom = log.scrollHeight - log.scrollTop - log.clientHeight < 20;
    const row = document.createElement('div');
    row.className = 'sr-row ' + kind;
    if (kind !== 'event') {
      const level = document.createElement('em');
      level.textContent = '◆ ' + lv;
      level.className = lv >= 30 ? 'gold' : lv >= 20 ? 'violet' : '';
      const who = document.createElement('b');
      who.textContent = name + (kind === 'chat' ? '：' : ' ');
      row.append(level, who);
    }
    const msg = document.createElement('span');
    msg.textContent = txt;
    row.append(msg);
    if(filter)row.hidden=!row.textContent.toLowerCase().includes(filter);
    log.append(row);
    if (log.children.length > 65) log.firstElementChild.remove();
    if (bottom || i === 13) {
      log.scrollTop = log.scrollHeight;
      control('latest').hidden = true;
    } else control('latest').hidden = false;
  }
  function activity() {
    const i = serial++ % 13;
    if (i === 4 || i === 10) {
      const d = gifts[(serial + active) % gifts.length];
      add(i, '送出了 ' + d[1] + ' ' + d[0] + ' × 1', 'gift');
    } else if (i === 1 || i === 7) add(i, '进入了直播间', 'joins');
    else {
      const pool = !battle && serial % 3 === 0 ? lines[active] : chatter;
      add(i, pool[(serial * 5 + active) % pool.length]);
    }
  }
  function burst(glyph, many = 1) {
    for (let i = 0; i < many; i++) {
      const piece = document.createElement('span');
      piece.textContent = glyph;
      piece.style.setProperty('--swerve', Math.random() * 95 - 68 + 'px');
      piece.style.animationDelay = i * 0.1 + 's';
      $('.sr-float').append(piece);
      piece.addEventListener('animationend', () => piece.remove(), { once: true });
      setTimeout(() => piece.remove(), 3000);
    }
  }
  function followButton() {
    const on = follows.has(active);
    follow.textContent = on ? '已关注' : '＋ 关注';
    follow.setAttribute('aria-pressed', on);
  }
  function reset() {
    const [user, title, img, src] = streams[active];
    $('.sr-toast').hidden = true;
    $('.sr-float').replaceChildren();
    el.classList.remove('rank-open');
    $('.sr-host img').src = asset(src === 'earth' ? 'earth-cover.jpg' : 'pic' + img + '.jpg');
    $('.sr-host strong').textContent = user;
    $('.sr-host').title = title;
    serial = 0;
    likeTotal = 0;
    seconds = 0;
    next = 1.4;
    if (video) {
      $('.sr-title').textContent = title;
      video.poster = asset(src + '-cover.jpg');
      video.src = asset(src + '.mp4');
      running = true;
    }
    input.value = '';
    send.disabled = true;
    log.replaceChildren();
    followButton();
    rank();
    count();
    add(0, '欢迎来到「' + user + '」的直播间', 'event');
    for (let i = 0; i < 12; i++) activity();
    if(battle)add(3,'看见那张唱片了吗？打中它，热度就会降下来');
    log.scrollTop = log.scrollHeight;
    control('latest').hidden = true;
  }
  function tick(time) {
    seconds = time;
    if (seconds < next) return;
    next = seconds + 1.4 + Math.random() * 1.15;
    count();
    activity();
    if (serial % 5 === 0) rank();
  }
  let lastCast=null;
  function sync(g) {
    if (!battle) return;
    if (!gameTime || gameTime > g.time) {
      next = g.time + 1.5;
      oldTheme = '';
      oldHeat = 999999;
      oldFreeze = 0;
      oldOver = false;
      oldLikes = 0;
    }
    if (g.time === gameTime) return;
    const meter=$('.sr-heat b');
    if(g.heat!==oldHeat||!oldTheme){
      meter.textContent=g.heat.toLocaleString('zh-CN');
      meter.classList.toggle('low',g.heat<250000);
    }
    if(g.giftCast && g.giftCast!==lastCast){
      lastCast=g.giftCast;
      const {sender,name,count}=lastCast;
      add(sender,'送出了 '+name+' × '+count,'gift');
    }
    gameTime = g.time;
    tick(g.time);
    if (g.theme !== oldTheme) {
      if (oldTheme)
        add(
          0,
          { beat: '下一首，跟上节拍', chat: '弹幕时间到了', food: '礼物连击！躲开红线，定格后能踩' }[g.theme],
          'event',
        );
      oldTheme = g.theme;
    }
    if (g.likes > oldLikes) {
      burst('💗', 2);
      likeTotal += 55;
      count();
    }
    if (g.frozen > 0 && !oldFreeze) add(6, '定住了！还有两秒');
    if (g.heat <= 500000 && oldHeat > 500000) add(1, '已经打掉一半了！');
    if (g.likes === 3 && !oldOver) add(3, '三连！核心在缓冲了');
    oldLikes = g.likes;
    oldFreeze = g.frozen;
    oldHeat = g.heat;
    oldOver = g.likes === 3;
  }
  function updatePlayback() {
    if (!video) return;
    clearInterval(timer);
    if (visible && running && !document.hidden) {
      video.play().catch(() => {});
      timer = setInterval(() => tick(seconds + 0.5), 500);
    } else video.pause();
    control('play').innerHTML = icon(running ? 'pause' : 'play');
    control('play').title = running ? '暂停直播画面' : '播放直播画面';
    control('play').setAttribute('aria-label', control('play').title);
  }
  function compactRoom() {
    const layout = $('.sr-layout');
    if(el.closest(".live-stack"))return false;
    return layout.clientWidth < 810 || layout.clientHeight < 398;
  }
  function toggleChat(force) {
    const compact = compactRoom();
    if (compact) el.classList.toggle('drawer-open', force ?? !el.classList.contains('drawer-open'));
    else el.classList.toggle('no-chat', force === undefined ? !el.classList.contains('no-chat') : !force);
    const showing = compact ? el.classList.contains('drawer-open') : !el.classList.contains('no-chat');
    control('chat').setAttribute('aria-expanded', showing);
    control('chat').title = showing ? '收起互动区' : '展开互动区';
    control('chat').setAttribute('aria-label', control('chat').title);
    input.blur();
    onLayout();
    if (
      (!compact && !el.classList.contains('no-chat')) ||
      (compact && el.classList.contains('drawer-open'))
    )
      log.scrollTop = log.scrollHeight;
  }
  function post() {
    const text = input.value.trim();
    if (!text) return;
    add(13, text);
    input.value = '';
    send.disabled = true;
    const bubble = document.createElement('span');
    bubble.className = 'sr-danmu';
    bubble.textContent = text;
    $('.sr-float').append(bubble);
    setTimeout(() => bubble.remove(), 7200);
  }
  function togglePlay() {
    running = !running;
    updatePlayback();
  }
  el.addEventListener('click', (event) => {
    event.stopPropagation();
    const b = event.target.closest('button');
    if (!b) {
      if (event.target === video) togglePlay();
      return;
    }
    if (battle && !b.closest('form')) canvas.focus({ preventScroll: true });
    if (b.dataset.gift !== undefined) {
      const [name, glyph] = gifts[+b.dataset.gift];
      if(battle&&!onGift?.(+b.dataset.gift)){
        announce('礼物冷却中，稍后再送');
        return;
      }
      add(13, '送出了 ' + glyph + ' ' + name + ' × 1', 'gift');
      burst(glyph, 4);
      announce('我  送出 ' + name + '  × 1');
      return;
    }
    switch (b.dataset.room) {
      case 'favorite':
        follow.click();break;
      case 'audience':
        toggleChat(true);control('rank').click();break;
      case 'focusChat':
        toggleChat(true);el.classList.remove('rank-open');rank();input.focus();break;
      case 'widen':
        toggleChat();break;
      case 'showRoom':
        toggleChat(true);el.classList.remove('rank-open');rank();
        el.classList.remove('quiet');control('clean').textContent='清屏';
        $('.sr-find input').value='';applyFilter('');break;
      case 'follow':
        if (follows.has(active)) follows.delete(active);
        else follows.add(active);
        followButton();
        announce(follows.has(active) ? '已关注 ' + streams[active][0] : '已取消关注');
        break;
      case 'switch':
        active = (active + 1) % streams.length;
        reset();
        updatePlayback();
        break;
      case 'chat':
        toggleChat();
        break;
      case 'hide':
        toggleChat(false);
        break;
      case 'latest':
        log.scrollTop = log.scrollHeight;
        b.hidden = true;
        break;
      case 'rank':
        el.classList.toggle('rank-open');
        rank();
        break;
      case 'clean':
        b.textContent = el.classList.toggle('quiet') ? '退出清屏' : '清屏';
        break;
      case 'like':
        likeTotal++;
        count();
        burst('💗', 3);
        break;
      case 'play':
        togglePlay();
        break;
      case 'full': {
        const on = el.classList.toggle('room-wide');
        b.title = on ? '退出网页全屏' : '网页全屏';
        b.setAttribute('aria-label', b.title);
        break;
      }
      case 'volume':
        video.muted = !video.muted;
        b.innerHTML = icon(video.muted ? 'muted' : 'audio');
        b.title = video.muted ? '取消静音' : '静音';
        b.setAttribute('aria-label', b.title);
        break;
      case 'emoji':
        input.value = (input.value + ['✨', '💕', '👍', '👏', '🌙'][emoji++ % 5]).slice(0, 60);
        input.focus();
        send.disabled = !input.value.trim();
        break;
    }
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    post();
    if (battle) {
      input.blur();
      canvas.focus({ preventScroll: true });
    }
  };
  input.oninput = () => (send.disabled = !input.value.trim());
  input.onfocus = () => onFocus(true);
  input.onblur = () => onFocus(false);
  input.onkeydown = (e) => {
    if (e.key === 'Escape') input.blur();
  };
  log.onscroll = () => {
    if (log.scrollHeight - log.scrollTop - log.clientHeight < 20) control('latest').hidden = true;
  };
  el.addEventListener('keydown', (e) => {
    if (e.target === input) e.stopPropagation();
  });
  const resize = new ResizeObserver(() => {
    const small = compactRoom();
    const open = small ? el.classList.contains('drawer-open') : !el.classList.contains('no-chat');
    control('chat').setAttribute('aria-expanded', open);
    control('chat').title = open ? '收起互动区' : '展开互动区';
    control('chat').setAttribute('aria-label', control('chat').title);
  });
  resize.observe(el);
  reset();
  return {
    el,
    field,
    sync,
    togglePlay,
    visible(on, show = on) {
      visible = on;
      el.hidden = !show;
      if (!on) {
        input.blur();
        el.classList.remove('room-wide', 'drawer-open');
      } else log.scrollTop = log.scrollHeight;
      updatePlayback();
    },
    closeOverlays() {
      el.classList.remove('room-wide', 'drawer-open', 'rank-open', 'quiet');
      rank();
    },
    destroy() {
      resize.disconnect();
      visible = false;
      clearInterval(timer);
      clearTimeout(toastTimer);
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      input.blur();
      el.remove();
    },
  };
}
