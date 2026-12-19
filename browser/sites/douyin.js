'use strict';
siteUI.register(
  'douyin',
  '抖音',
  'douyin.com/?recommend=1',
  `<img src="${siteUI.asset('douyin.ico')}" alt="">`,
  (page, { asset, ico, btn, toggleFull, changeAddress }) => {
    const clips = [
      {
        id: 'flower',
        user: '山野的风',
        caption: '凑近一点，看一场藏在花瓣里的雨',
        tags: '#微距  #雨后  #治愈系风景',
        likes: 24612,
        stars: 2068,
        avatar: 5,
        comments: ['水珠里还能看到另一朵花。', '春天的颜色，好喜欢！'],
      },
      {
        id: 'wind',
        user: '风隙',
        caption: '一个字符也可以有风。十秒看完这场山间对决。',
        tags: '#独立游戏  #像素风  #动作设计',
        likes: 8246,
        stars: 703,
        avatar: 3,
        comments: ['最后一下反弹好帅', '披风的细节！', '好想自己试一下'],
      },
      {
        id: 'earth',
        user: '看见星球',
        caption: '离地面越来越远，天边慢慢亮了起来',
        tags: '#星空  #地球  #蓝色时刻',
        likes: 75022,
        stars: 5423,
        avatar: 1,
        comments: ['像坐在太空舱的舷窗边。', '晚安，蓝色星球。'],
      },
    ];
    const side = [
      ['精选', 'pick'],
      ['推荐', 'sparkle'],
      ['关注', 'follow'],
      ['我的', 'user'],
      ['直播','stream'],
    ];
    page.innerHTML = `<header class="dy-header"><button data-dy="home" aria-label="抖音推荐"><img src="${asset('douyin.ico')}" width="28" alt=""> <b>抖音</b></button>
      <form role="search"><input placeholder="搜索你感兴趣的内容" type="search" aria-label="搜索视频" maxlength="50"><button>${ico('search', 19)}搜索</button></form>
      <button data-dy="saved">${ico('star', 18)}收藏</button>
    </header>
    <nav class="dy-nav">${side.map(([text, i], n) => `<button data-section="${n===4?5:n}">${ico(i, 21)}${text}</button>`).join('')}</nav>
    <section class="dy-stage">
      <div class="dy-screen">
        <video muted playsinline preload="metadata" aria-label="视频"></video>
        <button class="dy-surface" data-dy="toggle" aria-label="播放或暂停">${ico('play', 58, true)}</button>
        <div class="dy-copy"><h2></h2><p></p><div></div></div>
        <div class="dy-actions">
          <button data-dy="follow" aria-label="关注作者"><img alt=""><span>+</span></button>
          ${[
            ['like', '点赞', 'heart'],
            ['comments', '评论', 'chat'],
            ['save', '收藏视频', 'star'],
            ['share', '分享', 'share'],
          ]
            .map(
              ([id, text, icon]) =>
                `<button data-dy="${id}" aria-label="${text}">${ico(icon, 25, true)}<span></span></button>`,
            )
            .join('')}
          <button data-dy="more" aria-label="更多操作">${ico('more', 24)}</button>
        </div>
        <div class="dy-controls">
          <input type="range" aria-label="播放进度" min="0" max="1000" value="0">
          <button data-dy="toggle" aria-label="播放控制">${ico('pause', 20, true)}</button>
          <time>00:00 / 00:00</time>
          <button data-dy="auto" aria-pressed="false">连播</button>
          <button data-dy="clear" aria-pressed="false">清屏</button>
          <button data-dy="speed">倍速</button>
          <button data-dy="sound" aria-label="声音">${ico('mute')}</button>
          <button data-dy="cinema" aria-label="网页全屏">${ico('cinema')}</button>
          <button data-dy="full" aria-label="全屏">${ico('expand')}</button>
        </div>
        <div class="dy-popup" hidden></div>
        <aside class="dy-comments" hidden>
          <h3>评论 <button data-dy="comments" aria-label="收起评论">${ico('x')}</button></h3>
          <div></div>
          <form><input placeholder="说点什么..." maxlength="120" aria-label="写评论"><button>发送</button></form>
        </aside>
      </div>
      <div class="dy-step"><button data-dy="prev" title="上一条" aria-label="上一条">${ico('up')}</button><button data-dy="next" title="下一条" aria-label="下一条">${ico('down')}</button></div>
    </section>
    <section class="dy-library" hidden><h2></h2><div></div></section>`;
    const $ = (s) => page.querySelector(s),
      all = (s) => page.querySelectorAll(s),
      control = (id) => $(`[data-dy="${id}"]`);
    const screen = $('.dy-screen'),
      video = $('video'),
      range = $('[type=range]'),
      panel = $('.dy-comments'),
      popup = $('.dy-popup'),
      library = $('.dy-library');
    let room;
    let i = 0,
      visible = false,
      playing = !matchMedia('(prefers-reduced-motion: reduce)').matches,
      mode = 1,
      auto = false,
      speed = 1,
      lastScroll = -1000,
      touch = null;
    const count = (n) => (n >= 10000 ? (n / 10000).toFixed(1) + '万' : n);
    function playback() {
      if (visible && mode === 1 && playing)
        video.play().catch((err) => {
          if (err.name !== 'AbortError') {
            playing = false;
            markPlay();
          }
        });
      else video.pause();
    }
    function markPlay() {
      screen.classList.toggle('paused', video.paused);
      $('.dy-controls [data-dy=toggle]').innerHTML = ico(video.paused ? 'play' : 'pause', 20, true);
    }
    function update() {
      const clip = clips[i];
      for (const [key, state, n] of [
        ['like', clip.liked, clip.likes],
        ['save', clip.saved, clip.stars],
      ]) {
        control(key).setAttribute('aria-pressed', !!state);
        control(key).querySelector('span').textContent = count(n + Number(!!state));
      }
      control('follow').setAttribute('aria-pressed', !!clip.followed);
      control('follow').querySelector('span').innerHTML = clip.followed ? ico('check', 14) : '+';
      control('comments').querySelector('span').textContent = clip.comments.length;
      control('share').querySelector('span').textContent = '分享';
      $('.dy-comments div').replaceChildren(
        ...clip.comments.map((text, n) => {
          const p = document.createElement('p');
          const b = document.createElement('b');
          b.textContent = ['小树', '白日梦', '阿南'][n] || '我';
          p.append(b, text);
          return p;
        }),
      );
    }
    function switchClip(index) {
      i = (index + clips.length) % clips.length;
      const clip = clips[i];
      panel.hidden = popup.hidden = true;
      $('.dy-comments input').value = '';
      control('follow').querySelector('img').src = asset('pic' + clip.avatar + '.jpg');
      $('.dy-copy h2').textContent = '@' + clip.user;
      $('.dy-copy p').textContent = clip.caption;
      $('.dy-copy div').textContent = clip.tags;
      video.poster = asset(clip.id + '-cover.jpg');
      video.src = asset(clip.id + '.mp4');
      video.playbackRate = speed;
      video.loop = !auto;
      video.setAttribute('aria-label', clip.caption);
      video.classList.toggle('planet', clip.id === 'earth');
      video.classList.toggle('macro', clip.id === 'flower');
      screen.style.setProperty('--poster', 'url("' + video.poster + '")');
      video.animate(
        [
          { opacity: 0.4, transform: 'translateY(4%)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180 },
      );
      update();
      playback();
      markPlay();
      progress();
    }
    function choose(index) {
      playing = true;
      switchClip(index);
    }
    function section(n, query = '') {
      mode = n;
      all('[data-section]').forEach(b => b.classList.toggle('on', Number(b.dataset.section) === n));
      if (n===5&&!room)room=makeStreamRoom(page,{asset});
      page.classList.toggle('watching-live',n===5);
      room?.visible(visible&&n===5,n===5);
      changeAddress(n===5?'live.douyin.com':'douyin.com/?recommend=1');
      library.hidden = n === 1 || n===5;
      $('.dy-stage').hidden = n !== 1;
      panel.hidden = popup.hidden = true;
      if(n===5)page.classList.remove('dy-wide');
      if (n !== 1 && n!==5) {
        page.classList.remove('dy-wide');
        $('.dy-library h2').textContent = query
          ? '搜索结果　' + query
          : ['全部', '', '关注', '我的喜欢与收藏', '我的收藏'][n];
        $('.dy-library div').innerHTML =
          clips
            .map((c, j) => {
              if (
                (n === 2 && !c.followed) ||
                (n === 3 && !c.liked && !c.saved) ||
                (n === 4 && !c.saved) ||
                ![c.user, c.caption, c.tags].join('').includes(query)
              )
                return '';
              return `<button data-index="${j}"><img alt="" src="${asset(c.id + '-cover.jpg')}"><strong>${c.caption}</strong><span>@${c.user}</span></button>`;
            })
            .join('') || '<p>暂无相关视频</p>';
      }
      playback();
    }
    const time = (x) =>
      String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(Math.floor(x % 60)).padStart(2, '0');
    function progress() {
      const len = video.duration || 0,
        t = video.currentTime || 0;
      $('time').textContent = time(t) + ' / ' + time(len);
      range.value = len ? (1000 * t) / len : 0;
      range.style.setProperty('--progress', range.value / 10 + '%');
    }
    video.ontimeupdate = video.onloadedmetadata = progress;
    video.onplay = video.onpause = markPlay;
    video.onended = () => {
      if (auto && visible && mode === 1) choose(i + 1);
    };
    range.oninput = () => {
      if (video.duration) video.currentTime = (video.duration * range.value) / 1000;
      progress();
    };
    function toggle() {
      playing = !playing;
      playback();
    }
    function advance(step) {
      if (mode !== 1 || !panel.hidden) return;
      choose(i + step);
    }
    function showOptions(items) {
      popup.replaceChildren();
      items.forEach(([label, fn]) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.onclick = () => {
          popup.hidden = true;
          fn();
        };
        popup.append(b);
      });
      popup.hidden = false;
    }
    page.onclick = (e) => {
      const button = e.target.closest('button');
      if (popup.contains(e.target)) return;
      popup.hidden = true;
      if (!button) return;
      const { dy, section: n, index } = button.dataset,
        clip = clips[i];
      if (n !== undefined) section(+n);
      if (index !== undefined) {
        section(1);
        choose(+index);
      }
      switch (dy) {
        case 'home':
          section(1);
          break;
        case 'saved':
          section(4);
          break;
        case 'next':
          advance(1);
          break;
        case 'prev':
          advance(-1);
          break;
        case 'toggle':
          if (!panel.hidden) panel.hidden = true;
          else toggle();
          break;
        case 'like':
          clip.liked = !clip.liked;
          update();
          break;
        case 'follow':
          clip.followed = !clip.followed;
          update();
          break;
        case 'save':
          clip.saved = !clip.saved;
          update();
          break;
        case 'comments':
          panel.hidden = !panel.hidden;
          break;
        case 'auto':
          auto = !auto;
          video.loop = !auto;
          button.setAttribute('aria-pressed', auto);
          break;
        case 'clear':
          button.setAttribute('aria-pressed', screen.classList.toggle('clear'));
          break;
        case 'speed':
          showOptions(
            [0.5, 1, 1.25, 1.5, 2].map((rate) => [
              rate + '×',
              () => {
                speed = video.playbackRate = rate;
                button.textContent = rate === 1 ? '倍速' : rate + '×';
              },
            ]),
          );
          break;
        case 'sound':
          video.muted = !video.muted;
          button.innerHTML = ico(video.muted ? 'mute' : 'sound');
          break;
        case 'cinema':
          page.classList.toggle('dy-wide');
          break;
        case 'full':
          toggleFull(screen);
          break;
        case 'more':
          showOptions([
            [
              '从头播放',
              () => {
                video.currentTime = 0;
                playing = true;
                playback();
              },
            ],
            ['下一条', () => advance(1)],
          ]);
          break;
        case 'share':
          showOptions([
            [
              '复制视频文案',
              async () => {
                try {
                  await navigator.clipboard.writeText(clip.caption + ' ' + clip.tags);
                  button.querySelector('span').textContent = '已复制';
                } catch {
                  popup.textContent = clip.caption + ' ' + clip.tags;
                  popup.hidden = false;
                }
              },
            ],
          ]);
          break;
      }
      if (!e.target.closest('form')) page.focus({ preventScroll: true });
    };
    $('.dy-header form').onsubmit = (e) => {
      e.preventDefault();
      section(0, $('.dy-header input').value.trim());
    };
    $('.dy-comments form').onsubmit = (e) => {
      e.preventDefault();
      const field = $('.dy-comments input');
      if (field.value.trim()) {
        clips[i].comments.push(field.value.trim());
        field.value = '';
        update();
        $('.dy-comments div').scrollTop = 1e6;
      }
    };
    screen.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaY) < 9 || performance.now() - lastScroll < 420 || !panel.hidden) return;
        lastScroll = performance.now();
        advance(Math.sign(e.deltaY));
      },
      { passive: true },
    );
    const surface = $('.dy-surface');
    let swiped = false;
    surface.onpointerdown = (e) => {
      swiped = false;
      if (e.pointerType !== 'mouse') touch = e.clientY;
    };
    surface.onclick = (e) => {
      if (swiped && e.detail) {
        e.stopPropagation();
        swiped = false;
      }
    };
    surface.onpointerup = (e) => {
      if (touch === null) return;
      const d = touch - e.clientY;
      touch = null;
      if (Math.abs(d) > 40) {
        swiped = true;
        advance(Math.sign(d));
      }
    };
    switchClip(0);
    section(location.hash==='#live'?5:1);
    return {
      playStory(id) {
        if(id!==theatre.clipId)return;
        let n=clips.findIndex(item=>item.id===id);
        if(n<0){
          n=clips.length;
          clips.push({id,user:'江畔第一排',caption:'灯灭的几秒，大家一起把手机举了起来。',tags:'#江畔剧场  #现场',likes:243,stars:25,avatar:4,comments:['第四声鼓点，灯回来了。']});
        }
        section(1);choose(n);
      },
      visible(on) {
        visible = on;
        room?.visible(on&&mode===5,mode===5);
        playback();
      },
      destroy() {
        room?.destroy();
        video.pause();
        video.removeAttribute('src');
        video.load();
      },
      key(e) {
        if(mode===5){
          if(e.key==='Escape')room.closeOverlays();
          if(e.code==='Space'){e.preventDefault();room.togglePlay()}
          return;
        }
        if (mode !== 1) return;
        if (e.key === 'Escape') {
          panel.hidden = popup.hidden = true;
          page.classList.remove('dy-wide');
        }
        if (e.code === 'Space') {
          e.preventDefault();
          toggle();
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          advance(e.key === 'ArrowUp' ? -1 : 1);
        }
      },
    };
  },
);
