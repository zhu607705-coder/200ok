'use strict';
siteUI.register(
  'toutiao',
  '今日头疼',
  'touteng.example',
  '<i class="tt-favicon">疼</i>',
  (page, { asset, ico, btn }) => {
    // Local editorial samples. No live news, account or recommendation requests.
    const stories = [
      [
        '四川雪后，两只大熊猫爬上同一棵树，谁也不肯让路',
        '山野影像',
        '自然 视频 热点',
        0,
        '树干被雪分成深浅两半，一边探出一张圆脸，另一边又冒出一双黑耳朵。平时难得遇上的两位邻居，今天选中了同一个看雪的位置。',
      ],
      [
        '坐上开往冬天的列车，穿过只见川的第一场雪',
        '沿途纪事',
        '旅行 国际',
        2,
        '只见川在山谷间拐了个弯，铁轨从雾中穿出来。雪把树梢压低，车窗外只剩一道绿色的桥。等列车开过，对岸的人才放下相机。',
      ],
      [
        '把一场对决写进几千个字符里，十秒看完《风隙》的动作设计',
        '像素研究所',
        '视频 科技 游戏 关注',
        null,
        '箭尖沿角色的视线转动，披风比身体慢半步停下。发波时，散开的字符在前方重新拼成一道弧线。最难调的一帧，是急停之后脚边那一小团风。',
      ],
      [
        '冰岛马如何度过北大西洋漫长的冬天',
        '山野影像',
        '自然 国际 关注',
        6,
        '风沿着雪原吹来，马群背对着风站在一起。长长的鬃毛遮住眼睛，厚实的冬毛在落日里镶上了一圈暖边。',
      ],
      [
        '一座桥下的冬日市集，点亮黑森林的夜晚',
        '城市画报',
        '国际 旅行 财经',
        4,
        '暮色落下，桥下的木屋次第点灯。山谷里有热饮和烤面包的香气，列车驶过拱桥时，摊主和游客一起抬起头来。',
      ],
      [
        '在北京，冬天也能拍出好看的晨光',
        '光影笔记',
        '北京 生活 科技',
        null,
        '日出前先找一处开阔的地方，等第一束光落到屋顶。试着留住背阴面的蓝色，再把对焦点挪到最亮的一片树梢。',
      ],
      [
        '鸟儿停在风雪里，镜头记录下难得的安静时刻',
        '自然手记',
        '自然 热点',
        5,
        '树枝在风里一直摇晃，一只小鸟选择了分叉处落脚。照片里的雪花有的清晰，有的拖出细长的白线。',
      ],
      [
        '港口的蓝调时刻，意大利海边小镇亮起万家灯火',
        '沿途纪事',
        '旅行 国际 视频',
        1,
        '日落后的十几分钟，天空还留着最后一点蓝，岸边餐馆已经开灯。走到防波堤尽头，回头就能看见整个港口。',
      ],
      [
        '山脊线上，第一缕阳光给积雪染上了颜色',
        '远山来信',
        '自然 旅行',
        3,
        '远处群峰已经变红，脚下的云杉林还停在清晨的阴影里。再过几分钟，两种颜色就在山坡中间相遇。',
      ],
    ];
    const tops = [
      '山野镜头里的冬天，藏着多少意想不到的相遇',
      '冰雪列车穿行山谷，窗外景色美如画',
      '用键盘上的字符，画出一场酣畅淋漓的对决',
      '冬季旅行，在北大西洋遇见冰岛马',
      '欧洲小镇的冬日市集迎来最热闹的时刻',
    ];
    const ranks = [
      '大熊猫雪地爬树太可爱了',
      '坐着火车看雪是什么体验',
      '用字符做游戏能有多酷',
      '冰岛马在夕阳下奔跑',
      '藏在百年铁路桥下的市集',
      '北京冬日限定的第一缕晨光',
      '风雪里的一只白腰朱顶雀',
      '海边小镇入夜有多美',
      '群山被朝阳染成粉色',
    ];
    const channels = ['关注', '推荐', '北京', '视频', '财经', '科技', '热点', '国际', '更多'];
    const date = new Date(),
      pad = (n) => String(n).padStart(2, '0');
    const stamp = `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} 星期${'日一二三四五六'[date.getDay()]}`;
    page.innerHTML = `<header class="tt-hero">
      <video playsinline loop muted preload="none" poster="${asset('earth.jpg')}" src="${asset('earth.mp4')}"></video>
      <div class="tt-weather">北京<img src="${asset('weather.png')}" alt="">晴&nbsp; 1℃ <span>优</span></div>
      <div class="tt-brand"><img src="${asset('xuan.svg')}" width="164" height="55" alt="今日头疼">
      <form role="search"><input type="search" aria-label="搜索头疼" maxlength="70" autocomplete="off">
        <button aria-label="搜索"><img src="${asset('find.svg')}" width="32" alt=""></button></form></div>
    </header>
    <main class="tt-wrap">
      <div class="tt-col">
        <nav>${channels.map((name) => `<button data-cat="${name}">${name}${['北京', '更多'].includes(name) ? ico('down', 14) : ''}</button>`).join('')}</nav>
        <div class="tt-more" hidden>${['自然', '旅行', '生活', '游戏'].map((n) => `<button data-cat="${n}">${n}</button>`).join('')}</div>
        <section class="tt-top">
          <h2><img src="${asset('today.svg')}" alt="今日">要闻<time>${stamp}</time></h2>
          ${tops.map((t, i) => `<button data-story="${i}">${t}</button>`).join('')}
        </section>
        <div class="tt-results" hidden><span></span><button data-cat="推荐">返回推荐</button></div>
        <div class="tt-feed"></div>
      </div>
      <aside class="tt-rank"><h2>${ico('flame', 19, true)}头疼热榜<button class="tt-swap">${ico('reload', 15)}换一换</button></h2><div></div></aside>
    </main>
    <div class="tt-float"><button class="tt-refresh">${ico('reload')}刷新</button><button class="tt-up" hidden>${ico('up')}顶部</button></div>
    <dialog class="tt-reader">${btn('dismiss', '关闭文章', 'x')}<article></article></dialog>`;
    const $ = (s) => page.querySelector(s),
      more = $('.tt-more'),
      field = $('input'),
      reader = $('dialog');
    let category = '推荐',
      query = '',
      order = stories.map((_, i) => i),
      offset = 0;
    const photo = (i) =>
      stories[i][3] === null ? '' : `<img alt="" src="${asset('pic' + stories[i][3] + '.jpg')}">`;
    function render() {
      $('.tt-top').hidden = category !== '推荐' || !!query;
      $('.tt-results').hidden = !query;
      $('.tt-results span').textContent = '搜索结果　' + query;
      page
        .querySelectorAll('[data-cat]')
        .forEach((b) => b.classList.toggle('chosen', !query && b.dataset.cat === category));
      $('nav [data-cat="更多"]').classList.toggle('chosen', !query && !channels.includes(category));
      const ids = order.filter((i) =>
        query
          ? [...stories[i], tops[i], ranks[i]].join(' ').toLowerCase().includes(query.toLowerCase())
          : category === '推荐' || stories[i][2].includes(category),
      );
      $('.tt-feed').innerHTML =
        ids
          .map(
            (i) => `<article class="tt-card">
      <button class="tt-headline" data-story="${i}">${stories[i][0]}</button>
      <div class="tt-meta">${stories[i][1]}<span>${[630, 50, 128, 71, 35, 92, 26, 72, 104][i]}评论</span>${i + 1}小时前<button aria-label="减少此类内容" data-remove="${i}">${ico('x', 15)}</button></div>
      ${photo(i) ? `<button class="tt-thumb" aria-label="阅读${stories[i][0]}" data-story="${i}">${photo(i)}</button>` : ''}
    </article>`,
          )
          .join('') || '<div class="tt-empty">没有更多相关内容</div>';
    }
    function rank() {
      $('.tt-rank div').innerHTML = ranks
        .map((_, n) => {
          const i = (n + offset) % ranks.length;
          return `<button data-story="${i}"><strong>${n + 1}</strong>${ranks[i]}${n === 0 || n === 3 ? '<small>热</small>' : ''}</button>`;
        })
        .join('');
    }
    function showResults() {
      render();
      more.hidden = true;
      page.scrollTop = $('header').offsetHeight;
    }
    $('form').onsubmit = (e) => {
      e.preventDefault();
      query = field.value.trim();
      category = '推荐';
      showResults();
    };
    field.oninput = () => {
      if (!field.value && query) {
        query = '';
        render();
      }
    };
    $('.tt-swap').onclick = () => {
      offset = (offset + 3) % ranks.length;
      rank();
    };
    $('.tt-refresh').onclick = () => {
      order.push(order.shift());
      render();
      $('.tt-swap').click();
    };
    $('.tt-up').onclick = () => page.scrollTo({ top: 0, behavior: 'smooth' });
    page.onscroll = () => {
      $('.tt-up').hidden = page.scrollTop < 120;
    };
    page.onclick = (e) => {
      const button = e.target.closest('button');
      if (button?.dataset.cat !== '更多') more.hidden = true;
      if (!button) return;
      const { story, cat, remove } = button.dataset;
      if (cat === '更多') more.hidden = !more.hidden;
      else if (cat) {
        category = cat;
        query = field.value = '';
        render();
      }
      if (remove !== undefined) {
        order = order.filter((i) => i !== +remove);
        render();
      }
      if (story !== undefined) {
        const [title, author, , , body] = stories[story];
        $('dialog article').innerHTML =
          `<h1>${title}</h1><p>${author}　${stamp}</p>${photo(story)}<p>${body}</p>`;
        if (page.closest('#sites').dataset.layout === 'single') reader.showModal();
        else reader.show();
      }
      if (button.dataset.action === 'dismiss') reader.close();
    };
    reader.onclick = (e) => {
      if (e.target === reader) reader.close();
    };
    render();
    rank();
    return {
      key(e) {
        if(e.key==='Escape'&&reader.open)reader.close();
      },
      visible(on) {
        if (!on && reader.open) reader.close();
        if (on && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          $('video')
            .play()
            .catch(() => {});
        else $('video').pause();
      },
    };
  },
);
