'use strict';
const echoPrompts=[
    {title:'搭一座桥',text:'把两次点击之间的路径搭成桥。',answer:'我把两次点击排成了时间线。沿着生成的记录就能找到回声。'},
    {title:'挡住弹幕',text:'帮我挡住回声的弹幕。',answer:'已分出三段缓存。站在绿色屏障后面，弹幕会被吸收。'},
    {title:'追踪原视频',text:'能找到第二次点击的原视频吗？',answer:'找到了移动的时间片。站上去，它会载你靠近原视频。'}
  ];

siteUI.register(
  'doubao',
  '豆姐工作',
  'doujie.example/work',
  `<img alt="" src="${siteUI.asset('moli.svg')}">`,
  (page, { asset, ico, btn }) => {
    const skills = [
      ['热点选题', '整理今日热点，给我 5 个适合做短视频的选题。'],
      ['自媒体口播', '为这段内容写一份一分钟口播稿。'],
      ['去 AI 味', '把下面这段话改得口语化一些，保留原来的意思。'],
      ['封面配图', '根据文章主题，设计一张横版封面。'],
      ['快速剪辑', '梳理素材，整理出 30 秒的剪辑方案。'],
      ['图文排版', '把这篇稿子排成图文并茂的长文。'],
      ['视频分镜', '把故事拆成分镜，标好每一镜的时长和景别。'],
    ];
    const examples = [
      [
        '第二次点击 · 视频分镜',
        '把《第二次点击》拆成 30 秒分镜，标好每一镜的时长和景别。',
        '30 秒分镜表\n\n01　00–05 秒　远景\nHUSH 踩上搜索栏。蓝色网址亮起，右下角浮出第二个光标。\n\n02　05–12 秒　中景\nHUSH 抬手发波，光标慢半拍跟上。同一声点击响了两次。\n\n03　12–20 秒　近景\n两行请求叠在一起。HUSH 勾回指针，第二行消失，第一行也跟着消失。\n\n04　20–27 秒　特写\n箭尖挑起手腕上的蓝线，向下一划。远处的光标又点了一次，这回没有声音。\n\n05　27–30 秒　全景\nHUSH 跃起，下劈落在网址上。画面切黑，只留一声清脆的“嗒”。',
      ],
      [
        '储能行业分析报告',
        '整理一份储能行业研究提纲。',
        '研究问题\n哪些场景更需要长时储能？\n\n比较维度\n• 储能时长、循环效率与使用寿命\n• 建设成本与全生命周期成本\n• 电源侧、电网侧和用户侧的需求差异\n\n下一步\n按统一年份整理装机规模和成本数据，逐项记录来源。',
      ],
      [
        '整理最近的创作',
        '把最近的创作按制作进度归档。',
        '已完成\n• 《风隙》动作演示\n• 光标动作特写\n\n剪辑中\n• 《第二次点击》序章片段\n\n待补素材\n• 击败小恐龙，浏览器恢复连接的最后一秒。',
      ],
      [
        '全案营销前期规划',
        '为独立游戏试玩安排一次小规模招募。',
        '体验目标\n观察第一次打开游戏的人能否自行发现互动入口。\n\n试玩流程\n先独立体验五分钟，再回放最困惑的片段。\n\n记录\n首次击落图标的时间、首次跳跃的位置、退出的原因。',
      ],
      [
        '机器人产业长期发展分析',
        '整理一份机器人产业研究问题清单。',
        '调研提纲\n\n1. 哪些重复劳动已经实现稳定替代？\n2. 场景变化时，部署与维护成本如何变化？\n3. 按单次作业核算成本，与现有方式相比如何？',
      ],
      [
        '伦勃朗风格油画赏析',
        '从光线入手，写一段油画赏析。',
        '光线与视线\n\n先看最亮的一小块脸颊，再沿着鼻梁的阴影看向衣领。暗部里的笔触逐渐隐入背景，人物的神态却越来越清楚。\n\n观察练习\n遮住画面最亮的部分，再看一次人物的目光。',
      ],
    ];
    const recent = examples.map(([title, text, body], sample) => ({
      title,
      notes: [text],
      body,
      sample,
      skill: sample === 0 ? '视频分镜' : null,
    }));
    const storageKey = '200ok.doubao.work.v1';
    const settings = {
      machine: '本地电脑',
      project: '项目',
      access: '始终询问',
      model: '豆姐 3.0 Turbo',
      connectors: '连接器',
    };
    let persisted = true;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved?.tasks)) {
        const valid = saved.tasks.filter(
          (task) =>
            typeof task?.title === 'string' && typeof task.body === 'string' && Array.isArray(task.notes),
        );
        for (const t of valid) {
          const i = recent.findIndex((sample) => sample.sample === t.sample);
          if (i >= 0) recent.splice(i, 1);
        }
        recent.unshift(...valid);
        for (const key of Object.keys(settings)) {
          if (typeof saved.settings?.[key] === 'string') settings[key] = saved.settings[key];
        }
      }
    } catch {
      persisted = false;
    }
    function save() {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ tasks: recent.filter((t) => t.local), settings }),
        );
        persisted = true;
      } catch {
        persisted = false;
      }
      $('.db-save-state').textContent = persisted ? '已保存到本机' : '当前窗口暂存，请导出副本';
    }
    const options = {
      machine: ['本地电脑', '云电脑'],
      project: ['我的工作', '创作素材'],
      access: ['始终询问', '仅查看'],
      skill: skills.map((s) => s[0]),
      model: ['豆姐 3.0 Turbo', '豆姐 3.0 Pro'],
      connectors: ['云盘', '日历', '文档'],
      all: ['新工作任务', '自动任务', '插件 · 技能 · 工作台', '云盘', '更多'],
      auto: ['每周一整理资讯', '每天生成工作简报'],
      drive: ['我的工作', '创作素材'],
      extra: ['最近任务', '技能库', '自动任务'],
    };
    const sideIcon = ['newtask', 'clock', 'stack', 'cloud', 'grid'],
      sideActions = ['new', 'auto', 'skill', 'drive', 'extra'];
    const chip = (id, label, icon) =>
      `<button data-tool="${id}">${icon ? ico(icon, 16) : ''}<span>${label}</span>${ico('right', 12)}</button>`;
    page.innerHTML = `<aside class="db-side">
      <h2>豆姐工作 ${ico('right', 16)} ${btn('find', '搜索任务', 'search')}</h2>
      <nav>${options.all.map((label, i) => `<button data-tool="${sideActions[i]}">${ico(sideIcon[i])}${label}${i === 4 ? ico('right', 16) : ''}</button>`).join('')}</nav>
      <h3>项目</h3>${chip('project', '我的工作', 'folder')}
      <h3>最近</h3>
      <input type="search" class="db-find" placeholder="搜索最近任务" aria-label="搜索最近任务" hidden>
      <div class="db-recent"></div>
    </aside>
    <button class="db-shade" data-action="sidebar" aria-label="收起侧栏"></button>
    <main class="db-work">
      <header>${btn('sidebar', '切换侧栏', 'sidebar', 19)}<strong></strong>
        ${btn('more', '更多操作', 'more')}${btn('config', '任务设置', 'settings', 19)}${btn('new', '新工作任务', 'newtask', 18)}
      </header>
      <div class="db-body">
        <div class="db-hero"><img src="${asset('moli.svg')}" alt="豆姐工作" width="92" height="92"><h1>豆姐工作，把想法写成稿</h1></div>
        <div class="db-messages" hidden></div>
      </div>
      <div class="db-bottom">
        <div class="db-skills">${skills.map(([label], i) => `<button data-prompt="${i}">${ico('stack', 16)}${label}</button>`).join('')}</div>
        <form class="db-compose">
          <div class="db-file" hidden><span></span><button type="button" aria-label="移除附件">${ico('x', 15)}</button></div>
          <textarea rows="2" maxlength="5000" placeholder="发消息或使用 / 选择技能" aria-label="工作任务"></textarea>
          <div class="db-tools">
            <input type="file" hidden>
            ${btn('attach', '添加附件', 'plus', 21)}
            ${chip('machine', '本地电脑', 'laptop')}
            ${chip('project', '项目', 'folder')}
            ${chip('access', '始终询问', 'settings')}
            ${chip('skill', '技能', 'stack')}
            ${chip('connectors', '连接器', 'grid')}
            ${chip('model', '豆姐 3.0 Turbo', '')}
            <button class="db-send" type="submit" aria-label="发送任务">${ico('voice', 20)}</button>
          </div>
        </form>
      </div>
    </main>
    <aside class="db-editor" aria-label="工作稿" hidden>
      <div class="db-editbar">
        <span class="db-save-state" role="status"></span>
        <button data-doc="copy">复制</button>
        <button data-doc="export">导出</button>
        <button data-doc="dismiss" aria-label="收起工作稿">${ico('x', 18)}</button>
      </div>
      <div class="db-paper">
        <input class="db-title" aria-label="工作稿标题" maxlength="80">
        <textarea class="db-content" aria-label="工作稿正文" spellcheck="false" placeholder="在这里继续写作…"></textarea>
        <small class="db-stats"></small>
      </div>
    </aside>
    <div class="db-menu" hidden></div>`;
    const $ = (s) => page.querySelector(s),
      input = $('textarea'),
      menu = $('.db-menu'),
      find = $('.db-find'),
      messages = $('.db-messages');
    page.querySelectorAll('.db-tools button:not(.db-send)').forEach((b) => (b.type = 'button'));
    const narrow = () => page.clientWidth <= 760;
    const editor = $('.db-editor'),
      titleInput = $('.db-title'),
      docInput = $('.db-content');
    let current = null,
      selectedSkill = null;
    const drafts = new Map();
    function applySettings() {
      for (const [key, label] of Object.entries(settings)) {
        if (!options[key]?.includes(label)) continue;
        page.querySelectorAll(`[data-tool="${key}"] span`).forEach((el) => (el.textContent = label));
        if (key === 'model') $('.db-tools [data-tool=model]').title = label + ' · 本地界面预览';
      }
    }
    applySettings();
    function showRecent() {
      $('.db-recent').replaceChildren();
      recent.forEach((item, i) => {
        if (
          ![item.title, ...item.notes, item.body]
            .join(' ')
            .toLowerCase()
            .includes(find.value.trim().toLowerCase())
        )
          return;
        const b = document.createElement('button');
        b.dataset.task = i;
        b.innerHTML = ico(item.local || i < 2 ? 'laptop' : 'chat', 20) + '<span></span>';
        b.querySelector('span').textContent = item.title;
        b.classList.toggle('current', item === current);
        $('.db-recent').append(b);
      });
      if (!$('.db-recent').children.length) $('.db-recent').textContent = '没有找到相关任务';
    }
    function clearFile() {
      $('[type=file]').value = '';
      $('.db-file').hidden = true;
      $('.db-file span').textContent = '';
    }
    function resizeInput() {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, Math.min(156, page.clientHeight * 0.26)) + 'px';
      const ready = !!input.value.trim();
      $('.db-send').classList.toggle('ready', ready);
      $('.db-send').innerHTML = ico(ready ? 'send' : 'voice', 20);
    }
    function setSkill(i) {
      selectedSkill = i;
      const chip = $('[data-tool=skill] span');
      chip.textContent = i === null ? '技能' : skills[i][0];
      chip.parentElement.classList.toggle('db-selected', i !== null);
    }
    function renderDoc() {
      const count = current.body.replace(/\s/g, '').length + ' 字';
      $('.db-stats').textContent = count;
      $('.db-work header strong').textContent = current.title;
      $('.db-result strong').textContent = current.title;
      $('.db-result small').textContent = [current.skill || '工作稿', count, '点击编辑'].join('  ·  ');
    }
    function toggleEditor(open) {
      editor.hidden = !open;
      page.classList.toggle('db-editing', open);
      if (open) {
        titleInput.value = current.title;
        docInput.value = current.body;
        $('.db-save-state').textContent = current.local
          ? persisted
            ? '已保存到本机'
            : '当前窗口暂存，请导出副本'
          : '示例工作稿';
        renderDoc();
      }
    }
    function editDoc() {
      if (!current || editor.hidden) return;
      current.local = true;
      current.title = titleInput.value.trim() || '未命名工作稿';
      current.body = docInput.value;
      renderDoc();
      showRecent();
      save();
    }
    titleInput.oninput = docInput.oninput = editDoc;
    titleInput.onblur = () => {
      if (current) titleInput.value = current.title;
    };
    function fullText() {
      return '# ' + current.title + '\n\n' + current.body + '\n';
    }
    function exportDoc() {
      const link = document.createElement('a');
      link.download = current.title.replace(/[\\/:*?"<>|]/g, '_') + '.md';
      link.href = URL.createObjectURL(new Blob([fullText()], { type: 'text/markdown;charset=utf-8' }));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1500);
    }
    async function copyDoc(button) {
      try {
        await navigator.clipboard.writeText(fullText());
        button.textContent = '已复制';
      } catch {
        docInput.select();
        button.textContent = '正文已选中';
      }
      setTimeout(() => (button.textContent = '复制'), 1600);
    }
    function selectTask(task, submitted = false) {
      if (!submitted) drafts.set(current, { text: input.value, skill: selectedSkill });
      current = task;
      toggleEditor(false);
      $('.db-hero').hidden = $('.db-skills').hidden = !!task;
      messages.hidden = !task;
      $('.db-work header strong').textContent = task?.title || '';
      messages.replaceChildren();
      if (task?.conversation) {
        messages.append(task.conversation);
      } else if (task && !task.clip) {
        for (const note of task.notes) {
          const bubble = document.createElement('p');
          bubble.textContent = note;
          messages.append(bubble);
        }
        const reply = document.createElement('div');
        reply.className = 'db-reply';
        reply.innerHTML = `<img src="${asset('moli.svg')}" width="32" alt=""><div><div class="db-result-label"></div>
          <button class="db-result" data-doc="edit">
            <i>${ico('newtask', 21)}</i><span><strong></strong><small></small></span>${ico('right', 16)}
          </button></div>`;
        reply.querySelector('.db-result-label').textContent = task.local
          ? task.skill
            ? '已按本地模板整理工作稿'
            : '已整理为本地工作稿'
          : '工作稿';
        messages.append(reply);
        renderDoc();
        if (page.clientWidth >= 1040) toggleEditor(true);
      }
      if (narrow()) page.classList.remove('db-toggle');
      input.value = drafts.get(task)?.text || '';
      setSkill(drafts.get(task)?.skill ?? null);
      clearFile();
      resizeInput();
      showRecent();
      newsChat?.render(task);
      messages.scrollTop = messages.scrollHeight;
    }
    function prompt(i) {
      if (narrow()) page.classList.remove('db-toggle');
      const replace =
        !input.value.trim() || input.value.trim() === '/' || input.value === skills[selectedSkill]?.[1];
      setSkill(Number(i));
      if (replace) input.value = skills[i][1];
      input.focus();
      resizeInput();
    }
    function popup(key, anchor) {
      menu.replaceChildren();
      for (const [i, label] of options[key].entries()) {
        const b = document.createElement('button');
        b.textContent = label;
        if (label === settings[key] || (key === 'skill' && selectedSkill === i))
          b.insertAdjacentHTML('beforeend', ico('check', 16));
        b.onclick = () => {
          if (key === 'skill') prompt(i);
          else if (key === 'auto') {
            if (narrow()) page.classList.remove('db-toggle');
            setSkill(null);
            input.value = label;
            resizeInput();
            input.focus();
          } else if (key === 'extra') {
            if (!i) search();
            else return popup(i === 1 ? 'skill' : 'auto', anchor);
          } else {
            const id = key === 'drive' ? 'project' : key;
            settings[id] = label;
            applySettings();
            save();
          }
          menu.hidden = true;
        };
        menu.append(b);
      }
      menu.hidden = false;
      const a = anchor.getBoundingClientRect(),
        p = page.getBoundingClientRect();
      menu.style.left = Math.max(8, Math.min(a.left - p.left, p.width - menu.offsetWidth - 8)) + 'px';
      const above = a.top - p.top - menu.offsetHeight - 7;
      menu.style.top =
        Math.max(
          6,
          above > 0 ? above : Math.min(a.bottom - p.top + 7, p.height - menu.offsetHeight - 8),
        ) + 'px';
    }
    function search() {
      page.classList.toggle('db-toggle', narrow());
      find.hidden = false;
      find.focus();
    }
    page.onclick = (e) => {
      if (menu.contains(e.target)) return;
      menu.hidden = true;
      const b = e.target.closest('button');
      if (!b) return;
      const { action, tool, task, prompt: i } = b.dataset;
      if (b.dataset.doc === 'edit') toggleEditor(true);
      if (b.dataset.doc === 'dismiss') toggleEditor(false);
      if (b.dataset.doc === 'copy') copyDoc(b);
      if (b.dataset.doc === 'export') exportDoc();
      if (action === 'sidebar') page.classList.toggle('db-toggle');
      if (action === 'find') search();
      if (action === 'new' || tool === 'new') selectTask(null);
      if (action === 'config') popup('access', b);
      if (action === 'more') popup('extra', b);
      if (action === 'attach') $('[type=file]').click();
      if (tool && options[tool]) popup(tool, b);
      if (task !== undefined) selectTask(recent[task]);
      if (i !== undefined) prompt(i);
    };
    find.oninput = showRecent;
    find.onblur = () => {
      if (!find.value) find.hidden = true;
    };
    $('.db-file button').onclick = clearFile;
    $('[type=file]').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      $('.db-file').hidden = false;
      $('.db-file span').textContent = file.name;
    };
    // Editable local outlines. The model picker is purely a UI selection.
    function outline(text, index) {
      if (index === null) return text;
      const topic = text.replace(skills[index][1], '').trim();
      const formats = [
        [
          '五个选题角度',
          '1. 最容易被误解的一点',
          '2. 一次失败和修正过程',
          '3. 从入门到完成的三个步骤',
          '4. 两种做法的现场对比',
          '5. 观众最想知道的一个问题',
        ],
        [
          '一分钟口播',
          '00–05 秒　用一个问题开场',
          '05–20 秒　交代场景和人物',
          '20–50 秒　讲一个具体例子',
          '50–60 秒　用一句话收尾',
        ],
        [
          '改写稿',
          '校对清单',
          '• 删掉重复的开场和空泛的形容词',
          '• 用具体的人和动作代替抽象表述',
          '• 核对原文的数字和条件',
        ],
        [
          '横版封面',
          '画幅　16∶9',
          '主体　放在画面右侧三分之一处',
          '标题　左侧留白，控制在两行内',
          '检查　缩小至手机宽度后确认文字可读',
        ],
        [
          '30 秒剪辑单',
          '00–03 秒　最有张力的动作',
          '03–09 秒　补充前因',
          '09–21 秒　展示过程和变化',
          '21–27 秒　结果特写',
          '27–30 秒　片尾',
        ],
        [
          '导语',
          '正文',
          '01　场景与问题',
          '02　关键过程与配图',
          '03　结果与细节',
          '尾注',
          '图片说明与来源',
        ],
        [
          '30 秒分镜表',
          '01　00–05 秒　远景\n交代地点，让主体进入画面。',
          '02　05–12 秒　中景\n跟随人物的第一步动作。',
          '03　12–20 秒　近景\n把镜头移向改变局势的细节。',
          '04　20–27 秒　特写\n停留在动作完成的一瞬间。',
          '05　27–30 秒　全景\n回到开场位置，展示变化。',
        ],
      ];
      if (topic) formats[index].splice(1, 0, topic);
      return formats[index].join('\n\n');
    }
    // Leave ordinary tasks, attachments, selected writing skills and quoted
    // conversations with the workbench. Only explicit game prompts opt in.
    const inGame=typeof routePlay!=='undefined'||!!document.getElementById('workbench-game');
    function askEcho(text,route){
      if(typeof bootWorkbenchGame==='function')bootWorkbenchGame();
      return routePlay.askEcho(text,route);
    }
    if(inGame){
      const row=document.createElement('div');
      row.className='db-followups';
      row.setAttribute('aria-label','追踪第二次点击');
      for(const [i,prompt] of echoPrompts.entries()){
        const b=document.createElement('button');
        b.type='button';b.dataset.followup=i;
        b.onpointerdown=e=>e.preventDefault();
        b.innerHTML=ico(['stack','sidebar','play'][i],16);
        b.append(prompt.title);
        b.onclick=e=>{
          e.stopPropagation();
          askEcho(prompt.text,i);
        };
        row.append(b);
      }
      $('.db-hero').append(row);
    }
    function gameQuestion(text){
      if(!inGame||current||selectedSkill!=null||!$('.db-file').hidden)return false;
      const q=text.replace(/[。？！?!，,\s]/g,'');
      return echoPrompts.some(p=>p.text.replace(/[。？！?!，,\s]/g,'')===q)||
        /^(?:请|麻烦)?(?:帮我|给我|能不能|可以)?(?:搭(?:一座|个)?桥|挡住(?:回声的)?弹幕|追踪(?:第二次点击|原视频)|找到第二次点击的原视频|我只点了一次怎么有两条请求)(?:吗|吧)?$/.test(q);
    }
    const newsChat = typeof bindNewsChat==='function'
      ? bindNewsChat({page,input,messages,selectTask,resizeInput,current:()=>current}) : null;
    $('form').onsubmit = (e) => {
      e.preventDefault();
      if(newsChat?.composing)return;
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      if(gameQuestion(text)&&siteUI.active==='doubao'){
        input.value='';resizeInput();
        if(askEcho(text))return;
        input.value=text;resizeInput();
      }
      if(current?.clip&&newsChat){
        const task=current;
        const i=recent.indexOf(task);
        if(i>=0)recent.splice(i,1);
        recent.unshift(task);
        newsChat.append(task,text);
        drafts.delete(task);
        selectTask(task,true);
        newsChat.afterSend(task);
        input.focus({preventScroll:true});
        return;
      }
      const note = ($('.db-file').hidden ? '' : $('.db-file span').textContent + '\n') + text;
      const skill = skills[selectedSkill];
      const title = (skill ? text.replace(skill[1], '').trim() || skill[0] : text)
        .split('\n')[0]
        .slice(0, 30);
      // Story conversations stay intact when the player starts a writing task.
      const task = current && !current.conversation ? current : { title, notes: [], body: '' };
      if (recent.includes(task)) recent.splice(recent.indexOf(task), 1);
      recent.unshift(task);
      task.notes.push(note);
      task.local = true;
      if (skill) task.skill = skill[0];
      task.body += (task.body ? '\n\n' : '') + outline(text, selectedSkill);
      drafts.delete(current);
      save();
      find.value = '';
      find.hidden = true;
      selectTask(task, true);
      input.focus();
    };
    input.oninput = () => {
      if (!input.value) setSkill(null);
      resizeInput();
      if (input.value === '/') popup('skill', input);
      else menu.hidden = true;
    };
    page.onkeydown = (e) => {
      if(newsChat?.key(e))return;
      if (e.key === 'Escape') {
        if (menu.hidden && !editor.hidden) toggleEditor(false);
        menu.hidden = true;
        if (narrow()) page.classList.remove('db-toggle');
      }
      if (e.target === input && e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        $('form').requestSubmit();
      }
    };
    showRecent();
    return {
      newsChat,
      openConversation(title, conversation) {
        const previous = current, query = find.value, wasHidden = find.hidden;
        const task = { title, conversation, notes: [], body: '' };
        recent.unshift(task);
        find.value = '';
        find.hidden = true;
        selectTask(task);
        return () => {
          const index = recent.indexOf(task);
          if (index >= 0) recent.splice(index, 1);
          find.value = query;
          find.hidden = wasHidden;
          selectTask(previous);
          drafts.delete(task);
        };
      },
      visible(on) {
        menu.hidden = true;
        if (on) resizeInput();
      },
    };
  },
);
