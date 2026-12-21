'use strict';

// Single-Path 3-Channel Interlocking Douyin Selected Tower
// + Hard Side-Branch Permission Unlocks (🔒 小游戏 / 🔒 放映厅)
// + Micro-Hero (scale = 0.28) 3-Chamber Walled-Off Sub-Page Gauntlets!
//   - Sub-Page 1 ('minigame'): 《咩了个咩》尖刺叠牌 -> 《果冻大合成》弹力果冻 -> 《节奏电音》激光+一击小怪 -> 🔥 热门火花
//   - Sub-Page 2 ('cinema'):   《零度尽头》冰刺+一击怪 -> 《星际穿梭》重力弹射+双激光 -> 《冰封片库》⏸定格过红线+融冰 -> 🔑 推流密钥
function makeLiveClimb() {
  const pink = '#fe2c55', cyan = '#25f4ee', blue = '#3b82f6', amber = '#ffcf54', mint = '#53f49e', purple = '#a78bfa', white = '#fff';
  const themes = ['food', 'beat', 'chat'];
  const channelMeta = {
    food: { name: '美食', col: cyan },
    beat: { name: '音乐', col: pink },
    chat: { name: '生活vlog', col: purple },
  };

  // Full-width 4-column 16:9 Douyin grid (rowH = 248px -> 2-row skip dy = 344px > max reach 319px -> ZERO vertical skip!)
  // Plain Double Jump horizontal reach = 270px < 1-card chasm 304px -> MUST use Dash / Air Recoil / ⟳ Bounce!
  const COLS = [138, 422, 706, 990];
  const CW = 264, TH = 136;
  const ROWS = [204, 452, 700, 948, 1196];

  // Patrols: 4 on main tower (2 HP) + 7 crisp ONE-HIT micro-mobs (1 HP!) inside the two sub-pages!
  const patrols = [
    { id: 'patrol-0', page: 'feed', theme: 'beat', baseX: 1122, span: 82, y: ROWS[4], hp: 2, maxHp: 2, stun: 0, p: 0 },
    { id: 'patrol-1', page: 'feed', theme: 'chat', baseX: 838,  span: 82, y: ROWS[3], hp: 2, maxHp: 2, stun: 0, p: 1.2 },
    { id: 'patrol-2', page: 'feed', theme: 'beat', baseX: 790,  span: 60, y: ROWS[1], hp: 2, maxHp: 2, stun: 0, p: 0.4 },
    { id: 'patrol-3', page: 'feed', theme: 'beat', baseX: 885,  span: 60, y: ROWS[1], hp: 2, maxHp: 2, stun: 0, p: 2.6 },
    // Sub-Page 1 (minigame) 1-HP one-hit micro mobs!
    { id: 'patrol-mg1', page: 'minigame', theme: 'any', baseX: 274, span: 28, y: 444, hp: 1, maxHp: 1, stun: 0, p: 0.5, micro: true, col: '#4ade80' },
    { id: 'patrol-mg2', page: 'minigame', theme: 'any', baseX: 988, span: 30, y: 396, hp: 1, maxHp: 1, stun: 0, p: 1.2, micro: true, col: pink },
    { id: 'patrol-mg3', page: 'minigame', theme: 'any', baseX: 1192, span: 28, y: 488, hp: 1, maxHp: 1, stun: 0, p: 2.1, micro: true, col: pink },
    { id: 'patrol-mg4', page: 'minigame', theme: 'any', baseX: 1192, span: 28, y: 322, hp: 1, maxHp: 1, stun: 0, p: 0.9, micro: true, col: cyan },
    // Sub-Page 2 (cinema) 1-HP one-hit micro mobs!
    { id: 'patrol-cn1', page: 'cinema', theme: 'any', baseX: 290, span: 28, y: 514, hp: 1, maxHp: 1, stun: 0, p: 0.3, micro: true, col: '#7dd3fc' },
    { id: 'patrol-cn2', page: 'cinema', theme: 'any', baseX: 288, span: 32, y: 398, hp: 1, maxHp: 1, stun: 0, p: 1.8, micro: true, col: '#7dd3fc' },
    { id: 'patrol-cn3', page: 'cinema', theme: 'any', baseX: 1030, span: 30, y: 522, hp: 1, maxHp: 1, stun: 0, p: 2.4, micro: true, col: '#f472b6' },
  ];

  // Mathematically unskippable 3-channel tower matrix + 2 hard side-branch unlock cards ((0,3) in chat & (0,1) in beat)!
  const channelMaps = {
    food: {
      '0,4': { id: 's1', type: 'normal', img: 'pic0.jpg', tag: '热油拌面天花板', sub: '起点 · 切「音乐」出发 →', t1: '【深夜食堂一口气看完】凌晨两点一碗热油拌面', t2: '#深夜食堂 #热油拌面 #美食探店', au: '@小栗的深夜厨房 · 10月5日', lk: '3.5万', du: '47:53', badge: '#facc15', handoff: 'beat' },
      '1,4': { type: 'hollow', cue: 'beat' },
      '1,2': { id: 's8', type: 'checkpoint', img: 'pic2.jpg', tag: '手擀拉面绝技', sub: '⭐ 中段收藏存档点', t1: '老师傅三十年手工拉面教学：和面醒面秘诀', t2: '#厨房干货 #面点教学 #存档点', au: '@面点老张 · 9月25日', lk: '78.1万', du: '07:24', badge: '#fde047' },
      '2,2': { type: 'hollow', reload: true },
      '3,2': { id: 's10', type: 'normal', img: 'pic3.jpg', tag: '还原动漫黄金炒饭', sub: '向上攀爬 ↑', t1: '真实还原中华小当家黄金炒饭！粒粒分明', t2: '#次元料理 #家常菜 #厨艺挑战', au: '@次元食客 · 12月7日', lk: '12.3万', du: '06:39', badge: '#facc15' },
      '3,1': { id: 's11', type: 'normal', img: 'pic6.jpg', tag: '老店辣椒油秘方', sub: '← 切「音乐」推进', t1: '为什么老店的辣椒油这么香？香料配比全揭晓', t2: '#川味实验室 #秘制油泼辣子', au: '@川味实验室 · 昨天', lk: '31.8万', du: '05:14', badge: '#f87171', handoff: 'beat' },
      '2,1': { type: 'hollow', cue: 'beat' },
    },
    beat: {
      '0,4': { id: 's1', type: 'normal', img: 'pic2.jpg', tag: '200BPM极限手速', sub: '连弹双 ⟳ 跨越深渊 →', t1: '电子鼓手挑战200BPM极限双踩！手速快到残影', t2: '#架子鼓 #高能现场 #音乐', au: '@鼓点实验室 · 10月12日', lk: '14.2万', du: '03:45', badge: '#fb923c' },
      '1,4': { type: 'hollow', reload: true },
      '2,4': { type: 'hollow', reload: true },
      '3,4': { id: 's4', type: 'normal', img: 'wind-cover.jpg', tag: '3D环绕低音炮', sub: '向上跃起 ↑', t1: '耳机警告！3D环绕重低音沉浸式声场测试曲', t2: '#无损音质 #重低音 #电音', au: '@声场玩家 · 昨天', lk: '21.5万', du: '04:14', badge: '#25f4ee' },
      '3,3': { id: 's5', type: 'normal', img: 'pic5.jpg', tag: '灯光舞美全纪实', sub: '← 切「生活vlog」', t1: '灯光舞美全纪实：万人电音节激光阵列揭秘', t2: '#音乐节 #舞台视觉 #幕后', au: '@舞台视觉 · 11月2日', lk: '5.3万', du: '12:18', badge: '#fde047', handoff: 'chat' },
      '2,3': { type: 'hollow', cue: 'chat' },
      // Hard Side-Branch 2: (0,1) unlocks 🎬 放映厅! Sealed on top so impossible to drop onto from Spawn!
      '0,1': { type: 'unlock-branch', which: 'cinema' },
      '3,1': { id: 's11', type: 'normal', img: 'river-theatre-lights-0718-cover.jpg', tag: '合成器即兴现场', sub: '← 向左推进', t1: '模拟合成器即兴演奏：把夜空变成电子舞池', t2: '#合成器 #电子音乐 #现场', au: '@霓虹音轨 · 2天前', lk: '16.4万', du: '04:29', badge: '#f472b6' },
      '2,1': { id: 's12', type: 'normal', img: 'wind-cover.jpg', tag: '《poker face》', sub: '升调换唱超燃版', t1: '应广大粉丝网友建议：升调换唱超燃踩点混剪', t2: '#踩点 #节奏控 #翻唱', au: '@拉小提琴的王主任 · 10月17日', lk: '326.3万', du: '01:08', badge: '#fde047' },
      '1,1': { id: 's13', type: 'normal', img: 'earth-cover.jpg', tag: '80年代复古黑胶', sub: '← 支路解锁「放映厅」', t1: '黑胶唱片里藏着的80年代城市夜景与旋律', t2: '#CityPop #复古黑胶 #音乐', au: '@午夜唱片行 · 4天前', lk: '9.8万', du: '06:12', badge: '#38bdf8' },
      '1,0': { id: 's14', type: 'normal', img: 'pic1.jpg', tag: '代码写赛博舞曲', sub: '切「生活vlog」冲顶 →', t1: '用浏览器原生音效写一首赛博朋克舞曲！', t2: '#代码音乐人 #创意编曲', au: '@代码音乐人 · 3天前', lk: '38.4万', du: '05:50', badge: '#fde047', handoff: 'chat' },
      '2,0': { type: 'hollow', cue: 'chat' },
    },
    chat: {
      // Hard Side-Branch 1: (0,3) unlocks 🎮 小游戏! Sealed on top so impossible to drop onto from Spawn!
      '0,3': { type: 'unlock-branch', which: 'minigame' },
      '3,3': { id: 's5', type: 'normal', img: 'pic3.jpg', tag: '一口气爬观景台', sub: '← 向左推进', t1: '极限挑战：不坐电梯一口气爬上城市观景台', t2: '#高空挑战 #第一视角 #vlog', au: '@极速光标 · 昨天', lk: '28.4万', du: '05:33', badge: '#fb923c' },
      '2,3': { id: 's6', type: 'normal', img: 'flower-cover.jpg', tag: '楼顶秘密霓虹花园', sub: '城市探险指南', t1: '城市探索指南：藏在写字楼顶的秘密空中花园', t2: '#城市探险 #秘密基地 #vlog', au: '@城市漫游 · 12月1日', lk: '15.6万', du: '06:48', badge: '#4ade80' },
      '1,3': { id: 's7', type: 'normal', img: 'pic1.jpg', tag: '凌晨地铁与天桥', sub: '← 支路解锁「小游戏」', t1: '城市夜行指南：凌晨一点空无一人的地铁天桥', t2: '#生活vlog #夜游 #治愈系', au: '@晚风记录者 · 3天前', lk: '8.6万', du: '03:25', badge: '#fde047' },
      '1,2': { id: 's8', type: 'normal', img: 'pic6.jpg', tag: '街头滑板丝滑连招', sub: '切「美食」向右 →', t1: '街头滑板少女：雨后广场的丝滑连招教学', t2: '#滑板女孩 #街头文化 #vlog', au: '@滑板日记 · 5天前', lk: '45.2万', du: '02:56', badge: '#f472b6', handoff: 'food' },
      '2,2': { type: 'hollow', cue: 'food' },
      '1,0': { id: 's14', type: 'normal', img: 'wind-cover.jpg', tag: '第一视角越过天台', sub: '终极深渊 → 推流核心', t1: '第一视角越过天台：翻过这道墙直达直播核心', t2: '#街头跑酷 #极限视角 #冲顶', au: '@越过天台 · 3小时前', lk: '12.8万', du: '04:18', badge: '#38bdf8' },
      '2,0': { type: 'hollow', reload: true },
      '3,0': { id: 's16', type: 'summit' },
    },
  };

  let melt = 0, sparkle = 0, saved = 0, hintUntil = 0, done = false, towerEntered = false;
  let feedSave = null;
  let chamberRespawn = { x: 184, y: 560 };
  const reloadCool = new Map();

  const dec = (n, dt) => Math.max(0, n - dt);
  const dist = (g, x, y) => Math.hypot(g.p.x - x, g.p.y - (g.subPage === 'feed' ? 16 : 10) - y);
  const close = (g, s) => s === 'blade';
  const patrolActive = (g, m) => m.hp > 0 && m.page === (g.subPage || 'feed') && (m.theme === 'any' || m.theme === g.theme);
  const patrolX = (g, m) => m.baseX + m.span * Math.sin(g.video * (m.micro ? 1.8 : 1.45) + m.p);

  function tip(g, s, dur = 2.0) {
    if (g.time >= hintUntil) { g.tip(s, dur); hintUntil = g.time + .85; }
  }
  function feedback(g, s, x, y, color, freq) {
    g.fx(x, y, color, 20); g.sound(freq); g.tip(s, 2.2); hintUntil = g.time + .7;
  }

  function switchSubPage(g, target) {
    if (done) return;
    const cur = g.subPage || 'feed';
    if (cur === target) return;
    // Strict Unlock Check: Must first conquer the tower's hard side-branch to unlock each sub-page!
    if (target === 'minigame' && !g.mgUnlocked) {
      tip(g, '🔒「小游戏」未开放！爬到第 4 行「生活vlog」向左挑战高难支路解锁！', 2.4);
      return;
    }
    if (target === 'cinema' && !g.cinUnlocked) {
      tip(g, '🔒「放映厅」未开放！爬到第 2 行「音乐」向左挑战高难支路解锁！', 2.4);
      return;
    }
    if (cur === 'feed' && target !== 'feed' && g.p.x > 540) {
      tip(g, '先回到左侧边栏附近，再按 E 进入「' + (target === 'minigame' ? '小游戏' : '放映厅') + '」！', 1.8);
      return;
    }
    if (cur === 'feed') {
      feedSave = { x: g.p.x, y: g.p.y, on: g.p.on, theme: g.theme, camY: g.camY };
    }
    g.subPage = target;
    g.frozen = 0; g.cool = 0;
    if (target === 'feed') {
      if (feedSave) {
        g.theme = feedSave.theme;
        g.p.x = feedSave.x; g.p.y = feedSave.y; g.p.on = null; g.p.vx = 0; g.p.vy = 0;
        g.camY = feedSave.camY;
      } else {
        g.p.x = 270; g.p.y = ROWS[4]; g.p.on = null; g.p.vx = 0; g.p.vy = 0;
      }
      g.sound(540);
    } else if (target === 'minigame') {
      g.camY = 0;
      chamberRespawn = { x: 184, y: 560 };
      g.p.x = 184; g.p.y = 560; g.p.on = 'mg1-start'; g.p.vx = 0; g.p.vy = 0;
      g.sound(680);
      if (!g.spark && !g.key) tip(g, '微缩潜入《抖音小游戏》：穿越三座主题密室夺取 🔥 热门火花！', 2.2);
    } else if (target === 'cinema') {
      g.camY = 0;
      chamberRespawn = { x: 184, y: 560 };
      g.p.x = 184; g.p.y = 560; g.p.on = 'cin1-start'; g.p.vx = 0; g.p.vy = 0;
      g.sound(620);
      if (!g.key) tip(g, '微缩潜入《抖音放映厅》：穿越三部影片场景，定格红线融冰拿 🔑！', 2.3);
    }
  }

  function switchToTheme(g, dest) {
    if (done || (g.subPage || 'feed') !== 'feed' || g.theme === dest) return;
    if (!towerEntered && !g.checkpoint && g.p.y < 1100) {
      tip(g, '先从左侧落到首条视频开始爬塔，再切换频道！', 1.6);
      return;
    }
    g.switchTo(dest);
    g.sound(dest === 'food' ? 520 : dest === 'beat' ? 620 : 720);
  }

  function switchManual(g, n) {
    if (done) return;
    if ((g.subPage || 'feed') !== 'feed') { switchSubPage(g, 'feed'); return; }
    const i = themes.indexOf(g.theme);
    switchToTheme(g, themes[(i + n + 3) % 3]);
  }

  function interact(g) {
    if (done) return;
    const sub = g.subPage || 'feed';
    if (sub !== 'feed') { switchSubPage(g, 'feed'); return; }
    if (!g.mgUnlocked && !g.cinUnlocked) {
      tip(g, '🔒 先爬塔走左侧高难支路解锁「小游戏 / 放映厅」权限！', 2.0);
      return;
    }
    if (g.p.x > 540) {
      tip(g, '回到左侧边栏附近，按 E 进入已解锁的密室！', 1.8);
      return;
    }
    if (g.cinUnlocked && !g.key && (g.spark || g.p.y < 760)) switchSubPage(g, 'cinema');
    else if (g.mgUnlocked && !g.spark && !g.key) switchSubPage(g, 'minigame');
    else if (g.cinUnlocked) switchSubPage(g, 'cinema');
    else switchSubPage(g, 'minigame');
  }

  function fightPatrol(g, source, m) {
    if (m.stun > 0 || !patrolActive(g, m)) return;
    const x = patrolX(g, m);
    const hitY = m.micro ? m.y - 10 : m.y - 18;
    if (!close(g, source, x, hitY) && source !== 'wave' && source !== 'ultimate') return;
    m.hp = Math.max(0, m.hp - (source === 'ultimate' ? 2 : 1));
    m.stun = .15; g.shake = .06; g.fx(x, hitY, m.col || pink, 12); g.sound(m.hp ? 260 : 720);
    if (m.hp <= 0) {
      g.cache = Math.min(100, g.cache + 12);
      g.fx(x, hitY, cyan, 16);
    }
  }

  function hitReload(g, id, cx, cy, src) {
    if (src !== 'blade' || (reloadCool.get(id) || 0) > 0) return;
    reloadCool.set(id, .32);
    g.bounce(cx, cy, g.subPage === 'feed' ? -790 : -560, cyan);
  }

  function pauseCinema(g, s) {
    if (g.subPage !== 'cinema' || g.cool > 0 || g.frozen > 0 || done) return;
    if (!close(g, s)) { tip(g, '靠近「⏸ 暂停放映」按 J 挥刀定格（不可鼠标点击）', 1.6); return; }
    g.frozen = 5.0; g.cool = 6.0;
    g.spawnImpact?.(924, 488, cyan, true);
    feedback(g, '放映定格 5 秒！红线已关闭，速沿右侧字幕跃入冰封片库！', 924, 488, cyan, 640);
  }

  function unlockIceVault(g, s) {
    if (g.subPage !== 'cinema' || g.key || done) return;
    if (g.p.y > 416 && g.frozen <= 0) { tip(g, '先按 J 砍 ⏸ 暂停键关闭水平红线，再跃入上方冰封片库！', 1.8); return; }
    if (!close(g, s)) return;
    if (!g.spark) {
      tip(g, '冰层太厚！需先在「小游戏」三密室夺取「🔥 热门火花」再来融冰！', 2.4);
      return;
    }
    g.key = true; g.spark = false; melt = 1.0;
    g.spawnImpact?.(1164, 310, cyan, true);
    feedback(g, '🔥 融化冰封片库！拿到「🔑 推流密钥」· 按 E / Q 返回精选冲顶！', 1164, 310, cyan, 980);
    g.fx(1164, 310, amber, 28);
  }

  function enterBoss(g, s) {
    if (done) return;
    const cx = COLS[3] + CW / 2, cy = ROWS[0] + TH / 2;
    if (!close(g, s, cx, cy)) return;
    if (!g.key) {
      tip(g, '推流核心已锁定！需先走左侧支路解锁「小游戏(🔥)」与「放映厅(🔑)」！', 2.4);
      return;
    }
    done = true;
    g.fx(cx, cy, amber, 36);
    g.sound(1020);
    g.boss();
  }

  // ---------- Micro-Gauntlet Hazard Definitions (Spikes, Lasers, Subtitles) ----------
  const mgSpikes = [
    { x: 228, y: 612, w: 270, h: 14, dir: 'up' },     // Chamber 1 floor spikes
    { x: 344, y: 332, w: 76,  h: 12, dir: 'down' },   // Chamber 1 overhead spike ceiling (54px headroom over mg1-4!)
    { x: 512, y: 612, w: 352, h: 14, dir: 'up' },     // Chamber 2 full spike pit (must use Jelly Bounce Pads!)
    { x: 878, y: 612, w: 146, h: 14, dir: 'up' },     // Chamber 3 left floor spikes
    { x: 1132, y: 612, w: 114, h: 14, dir: 'up' },    // Chamber 3 right floor spikes
  ];
  const cinSpikes = [
    { x: 228, y: 612, w: 270, h: 14, dir: 'up' },     // Movie 1 floor icicles
    { x: 152, y: 186, w: 342, h: 12, dir: 'down' },   // Movie 1 ceiling icicles
    { x: 512, y: 612, w: 352, h: 14, dir: 'up' },     // Movie 2 full spike pit
    { x: 878, y: 612, w: 366, h: 14, dir: 'up' },     // Movie 3 abyss floor spikes
  ];

  function subPageLasers(g, put) {
    const t = g.video;
    if (g.subPage === 'minigame') {
      // Chamber 2 rhythmic beat laser at y=300
      const a1 = (t % 2.2);
      if (a1 < 1.15) put(508, 300, 862, 300, a1, .62);
      // Chamber 3 alternating DJ beat lasers
      const k = Math.floor(t / 1.8), a2 = t - k * 1.8;
      if (a2 < 1.0) {
        const y = k % 2 ? 364 : 522;
        put(876, y, 1242, y, a2, .58);
      }
    } else if (g.subPage === 'cinema' && g.frozen <= 0) {
      // Movie 2: two alternating vertical sci-fi lasers centered cleanly in the gaps!
      const k = Math.floor(t / 1.75), a = t - k * 1.75;
      if (a < 1.15) {
        const lx = k % 2 === 0 ? 640 : 753;
        put(lx, 184, lx, 610, a, .55);
      }
    }

    // Draw subtle one-way upward-blocking forcefield lines (NON-STANDABLE from above! No bars under side-branch entrances!)
    c.save();
    c.setLineDash([7, 7]);
    for (const sl of feedSeals) {
      line(sl.x + 8, sl.y + sl.h / 2, sl.x + sl.w - 8, sl.y + sl.h / 2, '#fe2c5566', 2);
    }
    c.restore();

    // Draw Bottom Abyss Hazard Strip under Row 4 Chasm (x=408..1264)
    box(408, 1396, 856, 26, 4, '#2a0c18e8', pink, 1.5);
    drawSpikes([{ x: 412, y: 1396, w: 848, h: 14, dir: 'up' }], '#ef4444', '#fecaca');
    label('⚡ 底部加载断层 · 切「音乐」连弹双 ⟳ 跨越深渊（不可走底）', 836, 1413, 10.5, '#fda4af', 'center', 700);
  }

  function cinemaSubtitles(g, put) {
    if (g.subPage !== 'cinema') return;
    const t = g.video;
    const x1 = 1132 + Math.sin(t * 1.7) * 24;
    const x2 = 1110 + Math.sin(t * 1.7 + 2.2) * 26;
    put('cin3-sub1', x1, 456, 86, '定格可踩');
    put('cin3-sub2', x2, 396, 92, '冲入片库');
  }

  function feedLasers(g, put) {
    if (g.subPage !== 'feed') return;
    const t = g.video - .5;
    if (t < 0) return;
    const k = Math.floor(t / 2.0), age = t - k * 2.0;
    if (age > .85) return;
    if (g.theme === 'beat') {
      const y = [ROWS[1] - 26, ROWS[4] - 26, ROWS[1] + 24][k % 3];
      put(142, y, 1254, y, age);
    } else if (g.theme === 'chat' && !g.mgUnlocked) {
      // Timing guard laser protecting the (0,3) side-branch unlock!
      put(142, ROWS[3] - 58, 396, ROWS[3] - 58, age);
    }
  }

  function spikeHurt(g) {
    g.hit(1, 0, -140);
    g.p.x = chamberRespawn.x;
    g.p.y = chamberRespawn.y;
    g.p.vx = 0; g.p.vy = 0; g.p.on = null;
  }

  // Airtight horizontal Tier Seal Dividers on main tower (prevent ALL cross-channel vertical skips!)
  // Only ONE open climb shaft per tier: Col 3 (Row 4->3), Col 1 (Row 3->2), Col 3 (Row 2->1), Col 1 (Row 1->0)!
  const feedSeals = [
    { id: 'seal-0', x: 410, y: 1076, w: 568, h: 10 }, // Seals Row 4->3 in Cols 1-2 (open: Col 3)
    { id: 'seal-1', x: 700, y: 838,  w: 564, h: 10 }, // Seals Row 3->2 in Cols 2-3 (open: Col 1)
    { id: 'seal-2', x: 410, y: 590,  w: 568, h: 10 }, // Seals Row 2->1 in Cols 1-2 (open: Col 3)
    { id: 'seal-3', x: 700, y: 342,  w: 564, h: 10 }, // Seals Row 1->0 in Cols 2-3 (open: Col 1)
  ];
  const climbStepIds = new Set(['s1', 's5', 's8', 's11', 's14']);

  // ---------- Build Colliders & Interactive Buttons ----------
  function build(g) {
    if (done) return;
    const sub = g.subPage || 'feed';

    // 1. Sticky Left Sidebar Sub-Page Buttons
    g.button('nav-feed', 10, 134, 106, 29, (w) => switchSubPage(w, 'feed'), { fixed: true });
    g.button('nav-cinema', 10, 378, 106, 29, (w) => switchSubPage(w, 'cinema'), { fixed: true });
    g.button('nav-minigame', 10, 442, 106, 29, (w) => switchSubPage(w, 'minigame'), { fixed: true });

    // 2. Built-In Sub-Page 1: 🎮 抖音小游戏 (3 Walled-Off Micro-Chambers!)
    if (sub === 'minigame') {
      g.button('mg-back', 1110, 144, 126, 28, (w) => switchSubPage(w, 'feed'), { fixed: true });
      // Outer ceiling & Chamber Solid Dividers with narrow Doorways!
      g.platform('mg-ceil', 148, 178, 1100, 10, { solid: true });
      g.platform('mg-d1-t', 498, 178, 12, 122, { solid: true }); // Doorway 1: y=300..386
      g.platform('mg-d1-b', 498, 386, 12, 248, { solid: true });
      g.platform('mg-d2-t', 866, 178, 12, 70, { solid: true });  // Doorway 2: y=248..336
      g.platform('mg-d2-b', 866, 336, 12, 298, { solid: true });
      // Chamber 1: 《咩了个咩 · 尖刺叠牌》
      g.platform('mg1-start', 152, 560, 74, 10);
      g.platform('mg1-1', 248, 528, 68, 8);
      g.platform('mg1-2', 338, 494, 72, 8);
      g.platform('mg1-ceilblk', 344, 186, 76, 146, { solid: true }); // Hanging stalactite ceiling pillar (impossible to jump over!)
      g.platform('mg1-3', 234, 444, 78, 8);
      g.platform('mg1-4', 344, 398, 76, 8);
      g.platform('mg1-exit', 440, 376, 64, 8);
      // Chamber 2: 《果冻大合成 · 弹力果冻室》
      g.platform('mg2-in', 510, 376, 58, 8);
      g.platform('mg2-b1', 584, 514, 58, 10, { bouncePad: true, bounceVy: -610 });
      g.platform('mg2-b2', 676, 444, 58, 10, { bouncePad: true, bounceVy: -610 });
      g.platform('mg2-b3', 766, 376, 58, 10, { bouncePad: true, bounceVy: -610 });
      g.platform('mg2-exit', 814, 326, 56, 8);
      // Chamber 3: 《节奏电音大师 · 激光与一击小怪》
      g.platform('mg3-in', 878, 326, 66, 8);
      g.platform('mg3-pillar', 1044, 178, 14, 312, { solid: true }); // Extends to y=490 -> forces full under-route via mg3-3 & mg3-4!
      g.platform('mg3-1', 948, 396, 82, 8);
      g.platform('mg3-2', 908, 488, 96, 8);
      g.platform('mg3-3', 1024, 554, 108, 8);
      g.platform('mg3-4', 1150, 488, 88, 8);
      g.platform('mg3-b', 1076, 412, 64, 10, { bouncePad: true, bounceVy: -590 });
      g.platform('mg3-5', 1150, 322, 88, 8);
      g.platform('mg3-goal', 1078, 250, 128, 10);
      // 1-HP Micro Mobs
      for (const m of patrols) {
        if (patrolActive(g, m)) g.button(m.id, patrolX(g, m) - 16, m.y - 28, 32, 28, (w, s) => fightPatrol(w, s, m));
      }
      return;
    }

    // 3. Built-In Sub-Page 2: 🎬 抖音放映厅 (3 Walled-Off Movie Poster Chambers!)
    if (sub === 'cinema') {
      g.button('cin-back', 1110, 144, 126, 28, (w) => switchSubPage(w, 'feed'), { fixed: true });
      g.platform('cin-ceil', 148, 178, 1100, 10, { solid: true });
      g.platform('cin-d1-t', 498, 178, 12, 66, { solid: true });  // Doorway 1: y=244..330
      g.platform('cin-d1-b', 498, 330, 12, 304, { solid: true });
      g.platform('cin-d2-t', 866, 178, 12, 266, { solid: true }); // Doorway 2: y=444..530
      g.platform('cin-d2-b', 866, 530, 12, 104, { solid: true });
      // Movie Room 1: 《零度尽头 · 冰刺峡谷》
      g.platform('cin1-start', 152, 560, 74, 10);
      g.platform('cin1-1', 250, 514, 80, 8);
      g.platform('cin1-2', 374, 460, 82, 8);
      g.platform('cin1-3', 244, 398, 88, 8);
      g.platform('cin1-4', 356, 344, 74, 8);
      g.platform('cin1-exit', 436, 322, 66, 8);
      // Movie Room 2: 《星际穿梭 · 重力反弹与双激光》
      g.platform('cin2-in', 510, 322, 62, 8);
      g.platform('cin2-b1', 574, 448, 54, 10, { bouncePad: true, bounceVy: -595 });
      g.platform('cin2-mid', 652, 382, 82, 8);
      g.platform('cin2-b2', 770, 492, 52, 10, { bouncePad: true, bounceVy: -560 });
      g.platform('cin2-exit', 814, 522, 56, 8);
      // Movie Room 3: 《冰封片库 · 暂停定格终极廊》
      g.platform('cin3-in', 878, 522, 98, 8);
      g.platform('cin3-mid', 986, 522, 92, 8);
      g.platform('cin3-step', 1140, 522, 96, 8);
      g.platform('cin3-div', 878, 420, 192, 12, { solid: true }); // Left half solid ceiling
      if (g.frozen <= 0) g.platform('cin3-laser', 1070, 420, 178, 12, { solid: true }); // Right half horizontal red laser barrier (100% seals Room 3 until ⏸!)
      g.button('cin-pause', 896, 462, 56, 56, pauseCinema);
      cinemaSubtitles(g, (id, x, y, w) => g.platform(id, x, y, w, 14));
      g.platform('cin3-vault-deck', 1086, 366, 152, 10);
      if (!g.key) g.button('cin-vault-btn', 1094, 224, 138, 142, unlockIceVault);
      for (const m of patrols) {
        if (patrolActive(g, m)) g.button(m.id, patrolX(g, m) - 16, m.y - 28, 32, 28, (w, s) => fightPatrol(w, s, m));
      }
      return;
    }

    // 4. Main 'feed': Sticky Top Category Tabs + Single-Path 3-Channel Interlocking Tower!
    for (const {theme, x, width} of towerTabs) {
      if (theme) g.button('tab-' + theme, x - 5, 98, width + 10, 30, w => switchToTheme(w, theme), { fixed: true });
    }

    // One-way upward-only Tier Seals (ceil + noLand: blocks jumping UP through, IMPOSSIBLE to stand/walk on from above!)
    for (const sl of feedSeals) g.platform(sl.id, sl.x, sl.y, sl.w, sl.h, { ceil: true, noLand: true });
    // Invisible one-way upward-only ceiling over Col 0 after landing on Row 4 (blocks jumping (0,4)->(0,3), NEVER standable!)
    if (towerEntered || g.checkpoint) g.platform('seal-spawn', 134, 1076, 276, 10, { ceil: true, noLand: true });

    const activeMap = channelMaps[g.theme] || channelMaps.food;
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 4; col++) {
        const key = col + ',' + r;
        const card = activeMap[key];
        if (!card) continue;
        const x = COLS[col], y = ROWS[r];
        if (card.type === 'normal' || card.type === 'checkpoint') {
          const cid = 'card-' + (card.id || key);
          g.platform(cid + '-thumb', x, y, CW, 10);
          if (climbStepIds.has(card.id)) g.platform(cid + '-t1', x + 2, y + TH + 16, CW - 14, 6);
        } else if (card.type === 'hollow' && card.reload) {
          const cx = x + CW / 2, cy = y + TH / 2;
          g.button('reload-' + key, cx - 32, cy - 32, 64, 64, (w, s) => hitReload(w, 'reload-' + key, cx, cy, s));
        } else if (card.type === 'unlock-branch') {
          // Hard elevated micro-ledge requiring ⟳ bounce + laser timing (no standable roof or lower bar!)
          g.platform('ub-ledge-' + key, x + 6, y - 42, 72, 8);
          g.button('reload-ub-' + key, x + 152, y, 56, 56, (w, s) => hitReload(w, 'reload-ub-' + key, x + 180, y + 28, s));
        } else if (card.type === 'summit') {
          g.platform('summit-top', x, y, CW, 10);
          g.button('summit-boss', x + 12, y - 48, CW - 24, TH + 60, enterBoss);
        }
      }
    }

    for (const m of patrols) {
      if (patrolActive(g, m)) {
        g.button(m.id, patrolX(g, m) - 20, m.y - 40, 40, 40, (w, s) => fightPatrol(w, s, m));
      }
    }

    // Draw subtle one-way upward-blocking forcefield lines (NON-STANDABLE from above! No bars under side-branch entrances!)
    c.save();
    c.setLineDash([7, 7]);
    for (const sl of feedSeals) {
      line(sl.x + 8, sl.y + sl.h / 2, sl.x + sl.w - 8, sl.y + sl.h / 2, '#fe2c5566', 2);
    }
    c.restore();

    // Draw Bottom Abyss Hazard Strip under Row 4 Chasm (x=408..1264)
    box(408, 1396, 856, 26, 4, '#2a0c18e8', pink, 1.5);
    drawSpikes([{ x: 412, y: 1396, w: 848, h: 14, dir: 'up' }], '#ef4444', '#fecaca');
    label('⚡ 底部加载断层 · 切「音乐」连弹双 ⟳ 跨越深渊（不可走底）', 836, 1413, 10.5, '#fda4af', 'center', 700);
  }

  function tick(g, dt) {
    if (done) return;
    g.next = Infinity;
    saved = dec(saved, dt); melt = dec(melt, dt); sparkle = dec(sparkle, dt);
    for (const m of patrols) m.stun = dec(m.stun, dt);
    for (const [k, v] of reloadCool) {
      if (v <= dt) reloadCool.delete(k); else reloadCool.set(k, v - dt);
    }

    const sub = g.subPage || 'feed';

    // Update Chamber Checkpoint cleanly as micro-hero passes each doorway!
    if (sub === 'minigame') {
      if (g.p.x > 876) chamberRespawn = { x: 906, y: 326 };
      else if (g.p.x > 508) chamberRespawn = { x: 536, y: 376 };
      else chamberRespawn = { x: 184, y: 560 };
      // Pick up 🔥 热门火花 on Chamber 3 Goal Pedestal!
      if (!g.spark && !g.key && dist(g, 1142, 224) < 36) {
        g.spark = true; sparkle = 1;
        feedback(g, '夺得「🔥 热门火花」！按 E / Q 返回精选继续攀塔解锁「放映厅」！', 1142, 224, amber, 880);
      }
      // Spike & laser hazard checks!
      for (const s of mgSpikes) {
        if (g.p.x + 4 > s.x && g.p.x - 4 < s.x + s.w && g.p.y > s.y && g.p.y - 18 < s.y + s.h) {
          spikeHurt(g); return;
        }
      }
    } else if (sub === 'cinema') {
      if (g.p.x > 876) chamberRespawn = { x: 912, y: 522 };
      else if (g.p.x > 508) chamberRespawn = { x: 536, y: 322 };
      else chamberRespawn = { x: 184, y: 560 };
      for (const s of cinSpikes) {
        if (g.p.x + 4 > s.x && g.p.x - 4 < s.x + s.w && g.p.y > s.y && g.p.y - 18 < s.y + s.h) {
          spikeHurt(g); return;
        }
      }
      // Room 3 horizontal red laser barrier check if live!
      if (g.frozen <= 0 && !g.key && g.p.x >= 1068 && g.p.y > 416 && g.p.y - 18 < 436) {
        spikeHurt(g); return;
      }
    } else {
      if (!towerEntered && (g.p.y >= 1140 || g.checkpoint)) towerEntered = true;
      // Bottom Abyss Hazard under Row 4 Chasm (x=408..1264, y>=1396): prevents walking under (1,4)/(2,4) to cheese (3,4)!
      if (g.p.x > 408 && g.p.y >= 1396) {
        g.hit(1, 0, -140);
        if (g.checkpoint) { g.theme = 'food'; g.p.x = 554; g.p.y = ROWS[2]; }
        else { g.p.x = 270; g.p.y = ROWS[4]; }
        g.p.vx = 0; g.p.vy = 0; g.p.on = null;
        tip(g, g.checkpoint ? '⚡ 跌落断层，已返回 ⭐ 收藏存档点！' : '⚡ 底部加载断层！切「音乐」连弹双 ⟳ 跨越深渊！', 1.8);
        return;
      }
      // Main 'feed': Hard Side-Branch Permission Token Pickups!
      if (g.theme === 'chat' && !g.mgUnlocked && dist(g, COLS[0] + 42, ROWS[3] - 68) < 34) {
        g.mgUnlocked = true;
        feedback(g, '🔓「🎮 小游戏」已开放！在左侧按 E 直接潜入微缩三密室！', COLS[0] + 42, ROWS[3] - 68, amber, 900);
      }
      if (g.theme === 'beat' && !g.cinUnlocked && dist(g, COLS[0] + 42, ROWS[1] - 68) < 34) {
        g.cinUnlocked = true;
        feedback(g, '🔓「🎬 放映厅」已开放！在左侧按 E 直接潜入冰封三片库！', COLS[0] + 42, ROWS[1] - 68, cyan, 940);
      }
      // Mid-tower ⭐ Checkpoint
      if (g.theme === 'food' && g.p.on === 'card-s8-thumb' && !g.checkpoint) {
        g.checkpoint = true; saved = 1;
        g.fx(COLS[1] + CW / 2, ROWS[2] - 12, amber, 24);
        g.sound(880);
        tip(g, '⭐ 已收藏中段存档点！', 1.6);
      }
    }

    // Sub-page lasers
    subPageLasers(g, (x1, y1, x2, y2, age, fireAt) => {
      if (age < fireAt) return;
      if (x1 === x2) {
        if (Math.abs(g.p.x - x1) < 10 && g.p.y > y1 && g.p.y - 18 < y2) spikeHurt(g);
      } else {
        if (g.p.x > x1 && g.p.x < x2 && Math.abs(g.p.y - 10 - y1) < 10) spikeHurt(g);
      }
    });

    // Patrol contact damage
    for (const m of patrols) {
      if (!patrolActive(g, m) || m.stun > 0) continue;
      const x = patrolX(g, m);
      const rx = m.micro ? 12 : 18, ry = m.micro ? 18 : 26;
      if (Math.abs(g.p.x - x) < rx && Math.abs(g.p.y - m.y) < ry) {
        if (m.micro) spikeHurt(g);
        else g.hit(1, Math.sign(g.p.x - x || 1) * 155, -195);
      }
    }

    feedLasers(g, (x, y, r, z, age) => {
      if (age < .68 || g.p.x < x || g.p.x > r) return;
      if (Math.abs(g.p.y - 16 - y) < 16) g.hit(1, 140, -205);
    });
  }

  // ---------- Rendering ----------
  const heartPath = 'M12 21C9 18 1 13 1 7.9C1 1.2 8.1 .3 12 5C15.9 .3 23 1.2 23 7.9C23 13 15 18 12 21Z';
  const starPath = 'M0-15L4.5-5.5L15-4.5L7 3.5L9.5 14L0 8.5L-9.5 14L-7 3.5L-15-4.5L-4.5-5.5Z';
  const notePath = 'M10 1H15Q15 6 21 7V12Q17 12 15 10V16A7 7 0 1 1 8 9V14A2.5 2.5 0 1 0 10 16Z';
  const glyph = (d, x, y, sz, col, fill = false, lw = 1.6) =>
    at(x - sz / 2, y - sz / 2, sz / 24, () => path(d, fill ? col : null, fill ? null : col, lw));
  function linear(x, y, X, Y, ...colors) {
    const gr = c.createLinearGradient(x, y, X, Y);
    colors.forEach((col, i) => gr.addColorStop(i / (colors.length - 1), col));
    return gr;
  }
  function bloom(x, y, r, color, opacity = .38) {
    c.save(); c.globalAlpha *= opacity;
    const fill = c.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, color); fill.addColorStop(1, color + '00');
    dot(x, y, r, fill); c.restore();
  }
  function ring(x, y, r, color, w = 1.4) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.strokeStyle = color; c.lineWidth = w; c.stroke();
  }
  function fire(x, y, s, t) {
    at(x, y, s, () => {
      bloom(0, 0, 26, '#ff9730', .75);
      c.scale(1, 1 + .06 * Math.sin(t * 11));
      path('M-6 14Q-20 7-11-9L-7-4Q-4-14-8-22Q4-17 5-5L10-12Q21 6 7 14Q0 17-6 14Z',
        linear(0, -21, 0, 16, '#fff79b', '#ff7d27', '#ff2e41'), '#ffe496', 1.2);
      path('M-4 11Q-10 6-1-6L2 2L5-1Q11 8 4 12Q0 15-4 11Z', '#fff499');
    });
  }
  function keyIcon(x, y, s, t) {
    bloom(x, y, s * 30, amber, .58 + .12 * Math.sin(t * 4));
    at(x, y, s, () => {
      c.rotate(-.61);
      line(-2, 1, 16, 1, '#9a681e', 7); line(-2, 0, 17, 0, amber, 5);
      line(14, 0, 14, 8, amber, 4); line(7, 0, 7, 6, amber, 3.5);
      dot(-10, 1, 11, '#9a681e'); dot(-10, 0, 10, amber);
      dot(-10, 0, 4, '#593c27');
    });
  }

  function drawSpikes(list, col, outline) {
    const step = 12;
    for (const s of list) {
      c.fillStyle = col; c.strokeStyle = outline; c.lineWidth = 1.2;
      c.beginPath();
      for (let x = s.x; x + step <= s.x + s.w + 1; x += step) {
        if (s.dir === 'up') {
          c.moveTo(x, s.y + s.h); c.lineTo(x + step / 2, s.y); c.lineTo(x + step, s.y + s.h);
        } else {
          c.moveTo(x, s.y); c.lineTo(x + step / 2, s.y + s.h); c.lineTo(x + step, s.y);
        }
      }
      c.closePath(); c.fill(); c.stroke();
    }
  }

  function drawCoverImage(g, x, y, w, h, imgName, tag, sub, badgeCol) {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 10); c.clip();
    box(x, y, w, h, 0, '#222534');
    if (imgName) g.image(imgName, x, y, w, h, 0);
    box(x, y, w, h, 0, linear(x, y, x, y + h, '#080a1430', '#080a1414', '#080a14d4'));
    if (tag) {
      c.save();
      c.font = '900 19px "PingFang SC","Microsoft YaHei",sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = '#090b14e0';
      c.strokeText(tag, x + w / 2, y + h * .44, w - 24);
      c.fillStyle = badgeCol || '#fde047';
      c.fillText(tag, x + w / 2, y + h * .44, w - 24);
      if (sub) {
        c.font = '800 12.5px "PingFang SC","Microsoft YaHei",sans-serif';
        c.lineWidth = 3.2; c.strokeText(sub, x + w / 2, y + h * .65, w - 28);
        c.fillStyle = white; c.fillText(sub, x + w / 2, y + h * .65, w - 28);
      }
      c.restore();
    }
    c.restore();
  }

  function drawReloadSpinner(g, cx, cy, id) {
    const cd = reloadCool.get(id) || 0;
    bloom(cx, cy, 26, cyan, cd > 0 ? .16 : .48);
    dot(cx, cy, 18, cd > 0 ? '#1b2638' : '#112a3beb');
    ring(cx, cy, 18, cd > 0 ? '#4b5563' : cyan, 2);
    at(cx, cy, 1, () => {
      c.rotate(g.time * 2.4);
      c.beginPath(); c.arc(0, 0, 8.5, 0, Math.PI * 1.45); c.strokeStyle = cd > 0 ? '#64748b' : cyan; c.lineWidth = 2.2; c.stroke();
    });
    label('砍 J 高弹', cx, cy + 28, 10, '#8ceeff', 'center', 700);
  }

  function drawSubLasers(g) {
    subPageLasers(g, (x1, y1, x2, y2, age, fireAt) => {
      c.save();
      if (age >= fireAt) {
        c.shadowBlur = 12; c.shadowColor = pink;
        line(x1, y1, x2, y2, pink, 5); line(x1, y1, x2, y2, white, 1.8);
      } else {
        c.setLineDash([8, 8]); c.lineDashOffset = -age * 36;
        line(x1, y1, x2, y2, '#ff4d6d', 2);
      }
      c.restore();
    });
  }

  function drawMiniGamePage(g) {
    const t = g.video;
    // Top bar
    box(148, 138, 1100, 34, 8, '#1b1e2e', '#2d3147', 1);
    label('🎮 抖音小游戏  ·  三密室微缩试炼（穿越全部三张游戏卡拿 🔥）', 164, 155, 13, white, 'left', 750);
    box(1110, 141, 126, 28, 7, '#292d42', '#64748b', 1);
    label('← 返回精选 E/Q', 1173, 155, 11, '#e2e8f0', 'center', 700);

    // 3 Real Game Card Chamber Backdrops (with dim scrim for crisp micro-platform visibility)
    drawCoverImage(g, 148, 178, 350, 456, 'pic4.jpg', null, null, null);
    box(148, 178, 350, 456, 8, '#0c1f16c8', '#4ade8066', 1.4);
    label('① 咩了个咩 · 尖刺叠牌', 323, 200, 13, '#86efac', 'center', 750);

    drawCoverImage(g, 510, 178, 356, 456, 'pic3.jpg', null, null, null);
    box(510, 178, 356, 456, 8, '#29150ec8', '#fb923c66', 1.4);
    label('② 果冻大合成 · 弹力果冻', 688, 200, 13, '#fdba74', 'center', 750);

    drawCoverImage(g, 878, 178, 370, 456, 'river-theatre-lights-0718-cover.jpg', null, null, null);
    box(878, 178, 370, 456, 8, '#1b0d26cc', '#fe2c5577', 1.4);
    label('③ 节奏电音 · 激光与一击怪', 1063, 200, 13, '#fda4af', 'center', 750);

    // Solid Chamber Dividers & DJ Pillar
    box(148, 178, 1100, 8, 2, '#1f2336', '#475569', 1);
    box(498, 178, 12, 122, 2, '#1e2233', '#64748b', 1);
    box(498, 386, 12, 248, 2, '#1e2233', '#64748b', 1);
    box(866, 178, 12, 70, 2, '#1e2233', '#64748b', 1);
    box(866, 336, 12, 298, 2, '#1e2233', '#64748b', 1);
    box(1044, 178, 14, 312, 2, '#2a1638', pink + '88', 1.2);

    // Chamber 1 Grass Tile Cards
    for (const [x, y, w] of [[152, 560, 74], [248, 528, 68], [338, 494, 72], [234, 444, 78], [344, 398, 76], [440, 376, 64]]) {
      box(x, y, w, 11, 4, '#f0fdf4', '#4ade80', 1.5);
      box(x, y, w, 3.5, 2, '#22c55e');
    }
    box(344, 186, 76, 146, 3, '#1a2335', '#f87171', 1.2);

    // Chamber 2 Watermelon / Orange / Grape Jelly Bounce Pads
    box(510, 376, 58, 9, 3, '#1e293b', '#fdba74', 1.2);
    box(814, 326, 56, 9, 3, '#1e293b', '#fdba74', 1.2);
    for (const [x, y, w, emoji, col] of [[584, 514, 58, '🍉', '#4ade80'], [676, 444, 58, '🍊', '#fb923c'], [766, 376, 58, '🍇', '#c084fc']]) {
      bloom(x + w / 2, y + 6, 22, col, .35);
      box(x, y, w, 12, 6, col, white, 1.4);
      label(emoji + ' 弹', x + w / 2, y + 20, 10, col, 'center', 700);
    }

    // Chamber 3 Neon Beat Bars
    for (const [x, y, w] of [[878, 326, 66], [948, 396, 82], [908, 488, 96], [1024, 554, 108], [1150, 488, 88], [1150, 322, 88], [1078, 250, 128]]) {
      box(x, y, w, 9, 3, '#18102b', pink, 1.3);
      box(x, y, w, 3, 2, '#fda4af');
    }
    box(1076, 412, 64, 11, 5, cyan, white, 1.4);
    label('🎵 弹', 1108, 431, 10, cyan, 'center', 700);

    // Spikes & Lasers
    drawSpikes(mgSpikes, '#ef4444', '#fecaca');
    drawSubLasers(g);

    // 🔥 Hot Spark Pedestal in Chamber 3 Top-Right!
    if (!g.spark && !g.key) {
      fire(1142, 226 + 2.5 * Math.sin(t * 5), .85, t);
      label('🔥 热门火花', 1142, 200, 11, amber, 'center', 750);
    } else {
      label('✓ 已夺得火花！按 E / Q 返回精选', 1142, 228, 10.5, mint, 'center', 700);
    }
  }

  function drawCinemaPage(g) {
    const t = g.video;
    box(148, 138, 1100, 34, 8, '#171c2d', '#2d3550', 1);
    label('🎬 抖音放映厅  ·  三连片库微缩穿越（定格红线 + 🔥 融冰拿 🔑）', 164, 155, 13, white, 'left', 750);
    box(1110, 141, 126, 28, 7, '#292d42', '#64748b', 1);
    label('← 返回精选 E/Q', 1173, 155, 11, '#e2e8f0', 'center', 700);

    // 3 Movie Poster Chamber Backdrops
    drawCoverImage(g, 148, 178, 350, 456, 'earth-cover.jpg', null, null, null);
    box(148, 178, 350, 456, 8, '#0b1e30cc', '#38bdf866', 1.4);
    label('① 零度尽头 · 冰刺峡谷', 323, 212, 13, '#7dd3fc', 'center', 750);

    drawCoverImage(g, 510, 178, 356, 456, 'wind-cover.jpg', null, null, null);
    box(510, 178, 356, 456, 8, '#13122ecc', '#a78bfa66', 1.4);
    label('② 星际穿梭 · 重力激光网', 688, 200, 13, '#c4b5fd', 'center', 750);

    drawCoverImage(g, 878, 178, 370, 456, 'flower-cover.jpg', null, null, null);
    box(878, 178, 370, 456, 8, '#111d2ecc', '#25f4ee77', 1.4);
    label('③ 冰封片库 · 暂停定格终极廊', 1063, 200, 13, '#a5f3fc', 'center', 750);

    // Solid Cinema Dividers & Room 3 Mid Shelf
    box(148, 178, 1100, 8, 2, '#1f2336', '#475569', 1);
    box(498, 178, 12, 66, 2, '#1e2233', '#64748b', 1);
    box(498, 330, 12, 304, 2, '#1e2233', '#64748b', 1);
    box(866, 178, 12, 266, 2, '#1e2233', '#64748b', 1);
    box(866, 530, 12, 104, 2, '#1e2233', '#64748b', 1);
    box(878, 420, 192, 12, 2, '#1c2438', '#60a5fa88', 1.2);

    // Movie 1 Ice Ledges
    for (const [x, y, w] of [[152, 560, 74], [250, 514, 80], [374, 460, 82], [244, 398, 88], [356, 344, 74], [436, 322, 66]]) {
      box(x, y, w, 9, 3, '#102d42', '#7dd3fc', 1.3);
      box(x, y, w, 3, 2, '#bae6fd');
    }

    // Movie 2 Gravity Bounce Rings + Center Island
    for (const [x, y, w] of [[510, 322, 62], [652, 382, 82], [814, 522, 56]]) {
      box(x, y, w, 9, 3, '#1e1b4b', '#a78bfa', 1.3);
    }
    for (const [x, y, w] of [[574, 448, 54], [770, 492, 52]]) {
      bloom(x + w / 2, y + 6, 22, cyan, .38);
      box(x, y, w, 11, 5, cyan, white, 1.4);
      label('◎ 弹', x + w / 2, y + 20, 10, cyan, 'center', 700);
    }

    // Movie 3 Pause Console, Subtitles, Red Laser Gate & Ice Vault
    for (const [x, y, w] of [[878, 522, 98], [986, 522, 92], [1140, 522, 96], [1086, 366, 152]]) {
      box(x, y, w, 9, 3, '#17253d', '#60a5fa', 1.3);
    }
    const paused = g.frozen > 0, ready = g.cool <= 0;
    bloom(924, 488, 30, paused ? cyan : blue, ready || paused ? .55 : .2);
    dot(924, 488, 19, paused ? '#0ea5e9' : ready ? blue : '#25283a');
    ring(924, 488, 19, paused ? cyan : '#93c5fd', 1.8);
    label(paused ? g.frozen.toFixed(1) : ready ? '⏸' : Math.ceil(g.cool) + 's', 924, 489, 13, white, 'center', 700);
    label('按 J 砍定格', 924, 460, 10, '#8ceeff', 'center', 650);

    cinemaSubtitles(g, (id, x, y, w, txt) => {
      box(x, y, w, 18, 5, paused ? '#133b4fe8' : '#161a2ce0', paused ? cyan : '#ffffff88', 1.4);
      label(txt, x + w / 2, y + 9.5, 10, paused ? '#e0f2fe' : white, 'center', 650);
    });

    if (!paused) {
      box(1070, 417, 178, 18, 0, linear(0, 417, 0, 435, '#fe2c5500', '#fe2c55b0', '#fe2c5500'));
      line(1070, 426, 1246, 426, pink, 5); line(1070, 426, 1246, 426, '#fff4f8', 1.6);
      label('⚡ 红线封锁 · 先砍 ⏸', 1158, 411, 9.5, '#fda4af', 'center', 700);
    } else {
      c.save(); c.setLineDash([5, 10]); line(1070, 426, 1246, 426, '#99faff88', 1.8); c.restore();
      label('✓ 红线已定格关闭', 1158, 411, 9.5, cyan, 'center', 700);
    }

    if (!g.key) {
      box(1092, 234, 142, 130, 10, '#143c54c8', '#8eeeff', 2);
      keyIcon(1163, 294 + 2.5 * Math.sin(3 * t), .85, t);
      label(g.spark ? '挥刀 J 融冰!' : '缺 🔥 火花', 1163, 344, 10.5, g.spark ? '#fde047' : '#cffafe', 'center', 700);
    } else {
      box(1092, 234, 142, 130, 10, '#13243677', '#38bdf855', 1.2);
      label('🔓 密钥已拿!', 1163, 296, 12, mint, 'center', 750);
      label('按 E / Q 返回', 1163, 322, 10.5, '#bae6fd', 'center', 600);
    }
    if (g.key && melt > 0) {
      c.save(); c.globalAlpha *= Math.min(1, melt * 2);
      keyIcon(1163, 294 - 46 * (1 - melt), 1.0, g.time); c.restore();
    }

    drawSpikes(cinSpikes, '#38bdf8', '#e0f2fe');
    drawSubLasers(g);
  }

  function drawHollow(g, x, y, key, reload, cue) {
    const meta = cue ? channelMeta[cue] : null;
    box(x, y, CW, TH, 10, '#1e202c', meta ? meta.col + '55' : '#2a2d3d', meta ? 1.5 : 1);
    if (meta) {
      box(x + 9, y + 9, meta.name.length * 11 + 22, 20, 5, '#131522', meta.col + 'aa', 1);
      label('切 ' + meta.name, x + 15, y + 19, 10.5, meta.col, 'left', 700);
    } else {
      box(x + 9, y + 9, 44, 18, 4, '#161823b8');
      label('∞共创', x + 13, y + 18, 9.5, '#7e8398', 'left', 500);
    }
    glyph(notePath, x + CW / 2, y + TH / 2, 48, '#2b2e3f', true);
    box(x + 2, y + TH + 14, CW * .68, 8, 4, '#1f222f');
    box(x + 2, y + TH + 30, CW * .42, 7, 3, '#1a1d28');
    if (reload) drawReloadSpinner(g, x + CW / 2, y + TH / 2, 'reload-' + key);
  }

  function drawFeedCards(g) {
    const activeMap = channelMaps[g.theme] || channelMaps.food;
    const chCol = channelMeta[g.theme].col;

    if (!g.crossing && g.p.y < 210 && g.p.x > 360) {
      const ay = 166 + Math.sin(g.time * 4) * 4;
      at(270, ay, 1, () => path('M-10 -6L0 5L10 -6', null, '#ffffff66', 2.6));
    }

    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 4; col++) {
        const key = col + ',' + r;
        const x = COLS[col], y = ROWS[r];
        const card = activeMap[key];

        if (!card || card.type === 'hollow') {
          drawHollow(g, x, y, key, card?.reload, card?.cue);
          continue;
        }

        if (card.type === 'unlock-branch') {
          const isMg = card.which === 'minigame';
          const got = isMg ? g.mgUnlocked : g.cinUnlocked;
          const bcol = isMg ? amber : cyan;
          // High narrow micro target ledge + mid-gap ⟳ bounce bridge (no roof, no red bar below!)
          box(x + 6, y - 42, 72, 9, 4, '#171d30', bcol, 1.6);
          drawReloadSpinner(g, x + 180, y + 28, 'reload-ub-' + key);
          if (!got) {
            const by = y - 68 + Math.sin(g.time * 4) * 3;
            bloom(x + 42, by, 28, bcol, .55);
            box(x + 2, by - 13, 82, 26, 7, '#12182b', bcol, 1.8);
            label(isMg ? '🔓 小游戏' : '🔓 放映厅', x + 43, by + .5, 10.5, bcol, 'center', 750);
          } else {
            label('✓ 已解锁', x + 42, y - 60, 10.5, mint, 'center', 700);
          }
          continue;
        }

        if (card.type === 'summit') {
          const unlocked = g.key;
          bloom(x + CW / 2, y + TH / 2, 62, unlocked ? pink : '#38bdf8', unlocked ? .48 : .28);
          drawCoverImage(g, x, y, CW, TH, 'river-theatre-lights-0718-cover.jpg',
            unlocked ? '🔴 直播推流核心' : '🔒 推流核心已锁定',
            unlocked ? '挥刀 J 击碎进入 Boss 战!' : '需走支路解锁小游戏🔥+放映厅🔑',
            unlocked ? '#fff' : '#bae6fd');
          box(x, y, CW, TH, 10, null, unlocked ? pink : '#38bdf8', 2.2);
          box(x + 10, y + 10, 66, 20, 5, unlocked ? pink : '#1e3a5f');
          label(unlocked ? '● 塔顶终点' : '🔒 缺密钥', x + 43, y + 20, 10, white, 'center', 750);
          label(unlocked ? '【已解锁】挥刀 J 击碎推流核心进 Boss！' : '【锁定】先走左侧支路开放并通关两间密室', x + 2, y + TH + 16, 12, unlocked ? '#fda4af' : '#93c5fd', 'left', 700);
          continue;
        }

        drawCoverImage(g, x, y, CW, TH, card.img, card.tag, card.sub, card.badge);
        box(x, y, CW, TH, 10, null, chCol + 'aa', 1.6);
        line(x + 10, y + 1, x + CW - 10, y + 1, white + '99', 1.5);

        if (card.handoff) {
          const hm = channelMeta[card.handoff];
          box(x + CW - 84, y + 8, 76, 20, 5, '#0f1220e0', hm.col, 1.2);
          label('Q→' + hm.name, x + CW - 46, y + 18, 10, hm.col, 'center', 750);
        }

        if (card.type === 'checkpoint') {
          at(x + 24, y + 22, .72, () => {
            bloom(0, 0, 24, amber, g.checkpoint ? .6 : .35);
            path(starPath, g.checkpoint ? amber : '#3a3022', amber, 2);
            if (saved > 0) ring(0, 0, 14 + (1 - saved) * 32, amber, 2);
          });
        }

        glyph(heartPath, x + 15, y + TH - 13, 11, '#e8eaf2', false, 1.6);
        label(card.lk, x + 26, y + TH - 12.5, 11, '#f1f3f9', 'left', 500);
        label(card.du, x + CW - 10, y + TH - 12.5, 11, '#f1f3f9', 'right', 500, mono);
        label(card.t1, x + 2, y + TH + 15, 12.5, '#f1f2f7', 'left', 550, sans, CW - 4);
        label(card.t2, x + 2, y + TH + 34, 12, '#d1d4e0', 'left', 450, sans, CW - 6);
        label(card.au, x + 2, y + TH + 53, 10.5, '#7f8399', 'left', 400, sans, CW - 6);
      }
    }

    // Draw subtle one-way upward-blocking forcefield lines (NON-STANDABLE from above! No bars under side-branch entrances!)
    c.save();
    c.setLineDash([7, 7]);
    for (const sl of feedSeals) {
      line(sl.x + 8, sl.y + sl.h / 2, sl.x + sl.w - 8, sl.y + sl.h / 2, '#fe2c5566', 2);
    }
    c.restore();

    // Draw Bottom Abyss Hazard Strip under Row 4 Chasm (x=408..1264)
    box(408, 1396, 856, 26, 4, '#2a0c18e8', pink, 1.5);
    drawSpikes([{ x: 412, y: 1396, w: 848, h: 14, dir: 'up' }], '#ef4444', '#fecaca');
    label('⚡ 底部加载断层 · 切「音乐」连弹双 ⟳ 跨越深渊（不可走底）', 836, 1413, 10.5, '#fda4af', 'center', 700);
  }

  function drawPatrols(g) {
    const t = g.video;
    for (const m of patrols) {
      if (!patrolActive(g, m)) continue;
      const x = patrolX(g, m), dx = Math.cos(t * (m.micro ? 1.8 : 1.45) + m.p);
      const accent = m.col || (m.theme === 'beat' ? pink : purple);
      const sc = m.micro ? .50 : .74;
      at(x, m.y - (m.micro ? 10 : 16), sc, () => {
        const hurt = m.stun > 0;
        c.save();
        c.rotate(hurt ? -.35 : dx * .11);
        c.scale(hurt ? 1.24 : 1, hurt ? .67 : 1);
        const paw = Math.sin(t*15+m.p) * 3;
        label(hurt ? '>xx<' : m.micro ? '/##\\' : 'M#404#M', dx*2, 0, 12, hurt?'#ffeac5':accent, 'center', 900, mono);
        label(hurt ? '*!?' : '/^  ^'+String.fromCharCode(92), dx*3,-10,10,white,'center',800,mono);
        for(const sign of [-1,1])label('V:',sign*10,11+sign*paw,9,accent,'center',700,mono);
        c.restore();
        for (let i = 0; i < m.maxHp; i++) box(m.maxHp === 1 ? -6 : -12 + 14 * i, -23, 12, 3.5, 1.5, m.hp > i ? accent : '#2a2438');
      });
    }
  }

  function drawFeedLasers(g) {
    feedLasers(g, (x, y, r, z, age) => {
      c.save();
      if (age >= .68) {
        c.shadowBlur = 12; c.shadowColor = pink;
        line(x, y, r, z, pink, 5); line(x, y, r, z, white, 1.6);
      } else {
        c.setLineDash([10, 9]); c.lineDashOffset = -age * 34;
        line(x, y, r, z, '#ff365e', 2.2);
      }
      c.restore();
    });
  }

  function draw(g) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const sub = g.subPage || 'feed';
    if (sub === 'minigame') drawMiniGamePage(g);
    else if (sub === 'cinema') drawCinemaPage(g);
    else {
      drawFeedCards(g);
      drawFeedLasers(g);
    }
    drawPatrols(g);
    // Carried items orbit player across ALL pages & channels!
    const orbScale = sub === 'feed' ? .40 : .28;
    const orbR = sub === 'feed' ? 20 : 13;
    if (g.spark) {
      const a = g.time * 3.2;
      fire(g.p.x + orbR * Math.cos(a), g.p.y - (sub === 'feed' ? 16 : 11) + (orbR * .5) * Math.sin(a), orbScale + sparkle * .1, g.time);
    } else if (g.key) {
      keyIcon(g.p.x - orbR * g.p.face, g.p.y - (sub === 'feed' ? 22 : 14) + 2 * Math.sin(g.time * 3), orbScale, g.time);
    }
    c.restore();
  }

  function status(g) {
    return {
      subPage: g.subPage || 'feed',
      theme: g.theme,
      mgUnlocked: g.mgUnlocked,
      cinUnlocked: g.cinUnlocked,
      carrying: g.spark ? 'spark' : g.key ? 'key' : null,
      patrols: patrols.filter(m => patrolActive(g, m)).map(m => ({ id: m.id, hp: m.hp, x: Math.round(patrolX(g, m)), y: m.y })),
      checkpoint: g.checkpoint,
      camY: Math.round(g.camY),
      worldH: g.worldH,
    };
  }

  return { build, tick, draw, status, cycle: switchManual, interact };
}
