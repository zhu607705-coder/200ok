'use strict';
// Level 1: 今日头条 (toutiao.com)
// Descend through the feed, then break into the Hot Rank arena at its bottom.
// Zero unlocked skills at start (single jump + 4-way slash + Pogo + F5 cache heal).
// Defeating Top 1 "[爆]" core unlocks Double Jump, letting the player leap to the pinned car link -> 懂车帝.
function createToutiao(image, directRank=false) {
  const WHITE = '#ffffff', INK = '#222222', GREY = '#868b94', RED = '#f04142', BLUE = '#1a73e8', DANGER = '#ff1e56';
  const STORAGE_DJ = '200ok.plugin.double-jump.v1';
  const keys = new Set();
  let waveAim=null;

  // The feed sets the initial spawn and owns each ten-floor checkpoint.
  const p = {
    id: 1, vx: 0, vy: 0, face: 1,
    hp: 6, max: 6, guard: 0, inv: 0, dive: false, evade: 0, burst: 0,
    attackAge: 1, slash: 0, slashDur: .22, slashStyle: 'slash1', castPose: 0,
    hurt: 0, land: 0, brake: 0, stun: 0, lock: 0, recoil: 0,
    jumps: 1, maxJumps: 1, coyote: 0, drop: 0,
  };

  let hitstop = 0, jumpQueue = 0, cooldown = 0, waveCD = 0, swingCount = 0, comboHits = 0, comboTimer = 0;
  let slashDir = { x: 1, y: 0 }, hitThisSwing = new Set(), respawn = 0;

  // News cards: static, expandable bridge, and rumor obstacle
  const bridgeCard = { x: 174, y: 500, baseW: 204, fullW: 416, h: 80, open: 0, expanded: false };
  const bridge2Card = { x: 432, y: 392, baseW: 196, fullW: 368, h: 74, open: 0, expanded: false };
  const rumorWall = { x: 778, y: 360, w: 118, h: 264, hp: 2, maxHp: 2, alive: true, flash: 0, shotCD: 2.2 };

  // Enemies: 2 simple archetypes (clickbait patroller + water-army bug)
  const mobs = [];
  function spawnMob(kind, x, y, minX, maxX) {
    mobs.push({
      id: Math.random(), kind, x, y, vx: kind === 'bug' ? -72 : -84, vy: 0,
      minX, maxX, hp: kind === 'bug' ? 2 : 3, maxHp: kind === 'bug' ? 2 : 3,
      flash: 0, hurt: 0, face: -1,
    });
  }

  // Right-side Hot Rank TOP 5 -> TOP 1 staircase + Top 1 "[爆]" Core
  const rankRows = [
    { rank: 1, y: 196, title: '震惊！全网崩溃源头竟在这里', tag: '爆', tagColor: DANGER },
    { rank: 2, y: 280, title: '两只大熊猫爬树谁也不让路', tag: '热', tagColor: RED },
    { rank: 3, y: 364, title: '开往冬天的只见川雪国列车', tag: '新', tagColor: '#ff9030' },
    { rank: 4, y: 448, title: '雪山日出整条山脊染成粉色', tag: '', tagColor: '' },
    { rank: 5, y: 532, title: '冰岛马如何度过漫长冬季', tag: '', tagColor: '' },
  ];

  // Top 1 Core state machine: idle -> warn -> banner -> (summon every 2 cycles) -> stagger
  const core = {
    x: 1086, y: 162, w: 238, h: 46, hp: 15, maxHp: 15, alive: true,
    flash: 0, stagger: 0, staggeredOnce: false, state: 'idle', timer: 1.8, cycles: 0,
    engaged: false,
  };

  // Pinned top exit card (requires newly unlocked Double Jump to reach effortlessly)
  const exitCard = { x: 256, y: 150, w: 466, h: 42 };

  const g = {
    number: 1, t: 0, dashCD: .68, phase: 'live', speed: 1, dark: false, resultTime: 0,
    cache: 22, doubleJump: false, shake: 0, nextStation: 0,
    p, e: null, platforms: [], buttons: [], bullets: [], banners: [], particles: [], trails: [],
    impacts: [], rings: [], ghosts: [],
    image, notice: '', noticeTime: 0,
    fx, hit, sound(f = 560) { tone(f, f * 1.24, .08); },
    tip(text, dur = 2.0) { g.notice = text; g.noticeTime = dur; },
    platform(id, x, y, w, h = 8, opts = {}) { if (w > 0) g.platforms.push({ id, x, y, w, h, ...opts }); },
    button(id, x, y, w, h, handler) { g.buttons.push({ id, x, y, w, h, handler }); },
    leave() { keys.clear(); },
    aimWave(point){waveAim=point},
    release() { waveAim=null;keys.clear(); jumpQueue = 0; lastTap = null; },
    status() {
      return {
        phase: g.phase, descent: descent.status(), bridge1: bridgeCard.expanded, bridge2: bridge2Card.expanded,
        rumorAlive: rumorWall.alive, coreHp: core.hp, doubleJump: g.doubleJump,
        mobs: mobs.length, cache: Math.round(g.cache),
      };
    },
    get digging(){return descent.active},
    act, point, update, draw,
  };

  let lastTap = null;
  const descent = createHeadlineDescent(g, {
    reset() {
      g.bullets = []; g.ghosts = []; g.impacts = []; g.rings = []; g.particles = [];
      g.bladeEffects?.clear();
      cooldown = waveCD = hitstop = jumpQueue = 0;
    },
    bounce: pogoBounce,
    strike(x, y) {
      hitCrunch(); spawnImpact(x, y, BLUE); fx(x, y, '#007e96', 18);
      gainCache(12); hitstop = .045; g.shake = .07;
    },
    finish() {
      g.release();
      Object.assign(p, { x: 86, y: 560, px: 86, py: 560, on: 'left-step', face: 1,
        vx: 0, vy: 0, jumps: 1, slash: 0, castPose: 0, burst: 0, evade: 0, dive: false });
      arenaRig.init(p); arenaRig.step(p, g.t);
      initLevel(); build();
    },
  });

  function initLevel() {
    mobs.length = 0;
    spawnMob('clickbait', 460, 500, 340, 575);
    spawnMob('clickbait', 625, 392, 470, 725);
    g.tip('砍蓝色「展开全文」搭桥，砍红框「×」清谣言墙，爬上右侧热榜塔顶！', 3.4);
  }

  function fx(x, y, ink, n = 12, dirX = 0, dirY = 0) {
    for (let i = 0; i < n; i++) {
      const spread = (Math.random() - .5) * (dirX || dirY ? 1.45 : Math.PI * 2);
      const baseA = dirX || dirY ? Math.atan2(dirY, dirX) : (Math.PI * 2 * i) / n;
      const a = baseA + spread;
      const v = 90 + Math.random() * 240;
      g.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, life: .22 + Math.random() * .26, ink, mark: '+:*x/='[i % 6] });
    }
  }

  function spawnGhost(life = .16) {
    g.ghosts.push({
      life, maxLife: life,
      snap: {
        id: 1, x: p.x, y: p.y, px: p.x, py: p.y, vx: p.vx, vy: p.vy, face: p.face,
        on: p.on, ground: p.on === null ? -1 : 0, dash: p.burst * 60, land: 0, brake: 0,
        flash: 0, attackPose: p.attackPose, attackProgress: p.attackProgress,
      },
    });
  }

  function spawnImpact(x, y, ink, heavy = false) {
    const ang = slashDir.y !== 0 ? (slashDir.y > 0 ? Math.PI / 2 : -Math.PI / 2) : (p.slashStyle === 'slash2' ? -.42 : .42) * p.face;
    g.impacts.push({ x, y, ang, len: heavy ? 78 : 54, thick: heavy ? 8.5 : 5.5, life: heavy ? .17 : .12, maxLife: heavy ? .17 : .12, ink });
    g.rings.push({ x, y, r0: 8, r1: heavy ? 66 : 40, life: heavy ? .22 : .15, maxLife: heavy ? .22 : .15, ink });
  }

  function hitCrunch(heavy = false) {
    comboHits = comboTimer > 0 ? Math.min(comboHits + 1, 6) : 1;
    comboTimer = 1.6;
    const pitch = 1 + (comboHits - 1) * .065;
    // Layered low-end thump + crisp metallic cut
    tone((heavy ? 145 : 175) * pitch, 42, heavy ? .16 : .10);
    tone((heavy ? 1180 : 960) * pitch, (heavy ? 320 : 410) * pitch, heavy ? .13 : .08, .006);
  }

  function applyHitRecoil(targetX, heavy = false) {
    const pushDir = -(Math.sign(targetX - p.x) || p.face);
    p.vx = pushDir * (heavy ? 190 : 125);
    p.recoil = heavy ? 11 : 7;
  }

  function gainCache(amount) {
    g.cache = Math.min(100, g.cache + amount);
  }

  function hit(damage = 1, kx = 0, ky = -210) {
    if (respawn > 0 || p.inv > 0 || p.hp <= 0 || g.phase !== 'live') return false;
    p.hp = Math.max(0, p.hp - damage);
    p.inv = 1.2; p.hurt = .14; p.stun = .18;
    p.on = null; p.vx = kx; p.vy = ky; p.dive = false;
    hitstop = .10; g.shake = .15;
    spawnImpact(p.x, p.y - 28, DANGER, true);
    fx(p.x, p.y - 28, DANGER, 18);
    tone(205, 78, .15);
    if (p.hp <= 0) {
      respawn = .85;
      g.release();
    }
    return true;
  }

  function build() {
    g.platforms = [];
    g.buttons = [];
    if (descent.active) return descent.build();
    // Safe floor
    g.platform('floor', 0, 624, 1280, 36);

    // Pinned exit card (high up; single jump from mid-tier can't easily reach, Double Jump reaches cleanly!)
    g.platform('pinned-exit', exitCard.x, exitCard.y, exitCard.w, 8);

    // Area A: Left safe step + Expandable bridge 1
    g.platform('left-step', 26, 560, 122, 8);
    const bw1 = bridgeCard.baseW + (bridgeCard.fullW - bridgeCard.baseW) * bridgeCard.open;
    g.platform('bridge-1', bridgeCard.x, bridgeCard.y, bw1, 8);
    if (!bridgeCard.expanded) {
      g.button('expand-1', bridgeCard.x + bridgeCard.baseW - 94, bridgeCard.y + 44, 88, 30, () => expandCard(bridgeCard));
    }

    // Area B: Mid-tier news cards + Expandable bridge 2 + Rumor wall
    g.platform('mid-left', 184, 392, 206, 8);
    const bw2 = bridge2Card.baseW + (bridge2Card.fullW - bridge2Card.baseW) * bridge2Card.open;
    g.platform('bridge-2', bridge2Card.x, bridge2Card.y, bw2, 8);
    if (!bridge2Card.expanded) {
      g.button('expand-2', bridge2Card.x + bridge2Card.baseW - 94, bridge2Card.y + 40, 88, 30, () => expandCard(bridge2Card));
    }
    g.platform('upper-mid', 260, 294, 240, 8);
    g.platform('pre-rank', 610, 532, 166, 8);

    // Rumor wall blocks right passage until its red "×" is broken
    if (rumorWall.alive) {
      g.platform('rumor-top', rumorWall.x, rumorWall.y, rumorWall.w, rumorWall.h, { wall: true });
      g.button('rumor-x', rumorWall.x + rumorWall.w - 38, rumorWall.y + 4, 34, 34, () => damageRumor(1));
    }

    // Area C: Right Hot Rank TOP 5 -> TOP 1 staircase (one-way platforms, 84px step spacing)
    for (const row of rankRows) {
      g.platform('rank-' + row.rank, 926, row.y, 310, 8);
    }

    // Clickable pinned exit link once unlocked
    if (g.phase === 'rest') {
      g.button('exit-link', exitCard.x, exitCard.y - 44, exitCard.w, 54, () => tryExitLink());
    }
  }

  function expandCard(card) {
    if (card.expanded) return;
    card.expanded = true;
    hitstop = .048;
    g.shake = .07;
    hitCrunch(false);
    spawnImpact(card.x + card.baseW - 24, card.y + 42, BLUE, false);
    fx(card.x + card.baseW, card.y + 38, BLUE, 18, 1, -.2);
    gainCache(10);
    g.tip('「展开全文」成功！卡片已延伸成宽桥', 1.7);
  }

  function damageRumor(dmg) {
    if (!rumorWall.alive) return;
    rumorWall.hp -= dmg;
    rumorWall.flash = .16;
    const broken = rumorWall.hp <= 0;
    hitstop = broken ? .105 : .058;
    g.shake = broken ? .16 : .09;
    hitCrunch(broken);
    applyHitRecoil(rumorWall.x + rumorWall.w / 2, broken);
    spawnImpact(rumorWall.x + rumorWall.w - 20, rumorWall.y + 24, DANGER, broken);
    fx(rumorWall.x + rumorWall.w - 20, rumorWall.y + 20, DANGER, broken ? 30 : 16, p.face, -.25);
    gainCache(14);
    if (broken) {
      rumorWall.alive = false;
      tone(640, 1080, .16, .03);
      g.tip('「已为您减少此类推荐」谣言路障已清除！登上右侧热榜！', 2.4);
    }
  }

  function damageCore(dmg) {
    if (!core.alive) return;
    core.engaged = true;
    const prev = core.hp;
    core.hp = Math.max(0, core.hp - dmg);
    core.flash = .15;
    const dead = core.hp <= 0;
    hitstop = dead ? .14 : .055;
    g.shake = dead ? .22 : .095;
    hitCrunch(dead);
    applyHitRecoil(core.x, dead);
    spawnImpact(core.x - 18, core.y, DANGER, dead);
    gainCache(12);
    fx(core.x, core.y, DANGER, dead ? 42 : 16, p.face, -.3);

    // Mid-fight stagger at 8 hits (hp <= 7) gives a clean heal/burst window
    if (!core.staggeredOnce && prev > 7 && core.hp <= 7 && core.hp > 0) {
      core.staggeredOnce = true;
      core.stagger = 2.2;
      core.state = 'stagger';
      hitstop = .11; g.shake = .17;
      spawnImpact(core.x, core.y, '#ff9030', true);
      g.banners = [];
      g.tip('热榜核心过热瘫痪！快趁机输出或按 F5 回血！', 2.2);
      tone(320, 110, .22);
    }

    if (dead) {
      core.alive = false;
      g.phase = 'rest';
      g.banners = [];
      g.bullets = [];
      mobs.length = 0;
      // Unlock Double Jump immediately!
      g.doubleJump = true;
      p.maxJumps = 2;
      p.jumps = 2;
      try { localStorage.setItem(STORAGE_DJ, '1'); } catch {}
      if (typeof openedLevels !== 'undefined') openedLevels.unlock('toutiao');
      tone(587, 880, .18, .05); tone(880, 1174, .25, .18);
      g.tip('已解锁移动插件「二段跳」！用二段跳飞上顶部置顶汽车卡跳转懂车帝！', 5.0);
    }
  }

  function isNearExitLink() {
    if (g.phase !== 'rest') return false;
    return p.x >= exitCard.x - 42 && p.x <= exitCard.x + exitCard.w + 42 &&
      p.y >= exitCard.y - 90 && p.y <= exitCard.y + 68;
  }

  function tryExitLink() {
    if (g.phase !== 'rest') return;
    if (!isNearExitLink()) {
      g.tip('距离太远！用刚解锁的「二段跳」跳上顶部置顶汽车卡，再按 E / F 或点击跳转', 2.5);
      tone(220, 150, .09);
      return;
    }
    if (typeof openedLevels !== 'undefined') openedLevels.unlock('dongchedi');
    g.phase = 'won';
    g.nextStation = 2;
    tone(660, 1180, .2);
    fx(p.x, p.y - 24, BLUE, 22);
  }

  function doSlash(aim,plunge=false) {
    if (cooldown > 0 || p.stun > 0 || respawn > 0) return;
    const up = keys.has('up'), down = keys.has('down');
    spawnGhost(.15);
    if ((plunge||down) && p.on === null) {
      // Down-slash Pogo!
      p.dive = true;
      cooldown = .28;
      p.slash = .22; p.slashDur = .22; p.slashStyle = 'slashDown';
      p.attackAge = 0;
      slashDir = { x: 0, y: 1 };
      hitThisSwing.clear();
      tone(580, 180, .09);
      return;
    }
    if (aim) {
      const dx = aim.x - p.x;
      if (Math.abs(dx) > 6) p.face = Math.sign(dx);
    }
    if (up) {
      slashDir = { x: 0, y: -1 };
      p.slashStyle = 'slashUp';
      if (p.on === null) p.vy = Math.min(p.vy, -90);
      tone(520, 860, .085);
    } else {
      slashDir = { x: p.face, y: 0 };
      swingCount++;
      p.slashStyle = swingCount % 2 === 1 ? 'slash1' : 'slash2';
      // Crisp forward combat lunge
      p.vx = p.face * (p.on !== null ? 210 : 140);
      tone(p.slashStyle === 'slash1' ? 680 : 790, 175, .085);
    }
    cooldown = .29;
    p.slash = .22; p.slashDur = .22;
    p.attackAge = 0;
    hitThisSwing.clear();
  }

  function doWave(aim) {
    if (waveCD > 0 || p.stun > 0 || respawn > 0) return;
    if (g.cache < 18) {
      g.tip('缓存不足！近战挥砍敌人或机关可回复缓存', 1.4);
      return;
    }
    g.cache -= 18;
    waveCD = .46;
    p.castPose = .22;
    spawnGhost(.14);
    const tx = aim ? aim.x : p.x + p.face * 360;
    const ty = aim ? aim.y + g.cameraY : p.y - 30 + (keys.has('up') ? -240 : keys.has('down') ? 180 : 0);
    const ang = Math.atan2(ty - (p.y - 30), tx - p.x);
    p.face = Math.cos(ang) >= 0 ? 1 : -1;
    p.vx -= p.face * 110; p.recoil = 6;
    g.bullets.push({
      owner: 'p', x: p.x + p.face * 18, y: p.y - 30,
      vx: Math.cos(ang) * 780, vy: Math.sin(ang) * 780,
      damage: 1, r: 9, life: 1.8, ink: '#007e96',
    });
    fx(p.x + p.face * 16, p.y - 30, '#00b8d4', 10, Math.cos(ang), Math.sin(ang));
    tone(360, 920, .1);
  }

  function doHeal() {
    if (p.hp >= p.max || g.cache < 33 || p.on === null || respawn > 0) {
      if (g.cache < 33) g.tip('缓存不足 33，砍怪攒满一格即可按 F5 回血', 1.4);
      return;
    }
    g.cache -= 33;
    p.hp = Math.min(p.max, p.hp + 1);
    fx(p.x, p.y - 28, '#22c55e', 18);
    tone(520, 960, .16);
    g.tip('F5 局部刷新成功！生命 +1', 1.3);
  }

  function act(key, on = true, aim) {
    if (!on) { keys.delete(key); return; }
    if (descent.frozen && descent.active) return;
    if(key==='plunge'){
      if(!p.on)doSlash(null,true);
      else if(p.on!=='floor'&&!descent.active){p.on=null;p.drop=.18;p.vy=180}
      return;
    }
    if(key==='dash'&&!p.evade&&!p.stun){
      p.face=+keys.has('right')-keys.has('left')||p.face;
      p.burst=.12;p.evade=g.dashCD;lastTap=null;
      spawnGhost();tone(540,200,.08);return;
    }
    const horizontal = key === 'left' || key === 'right';
    if (horizontal && !keys.has(key)) {
      if (lastTap?.key === key && g.t - lastTap.at < .24) {
        if (!p.evade && !p.stun) {
          p.face = key === 'left' ? -1 : 1;
          p.burst = .12; p.evade = g.dashCD;
          spawnGhost(); tone(540, 200, .08);
        }
        lastTap = null;
      } else lastTap = { key, at: g.t };
    }
    if (horizontal || key === 'up' || key === 'down') keys.add(key);
    if (key === 'jump' && descent.active) {
      keys.add('jump');descent.press();return;
    }
    if (key === 'jump') {
      if (!descent.active && keys.has('down') && p.on && p.on !== 'floor') {
        p.on = null; p.drop = .18; p.vy = 180;
      } else {
        jumpQueue = .12;
      }
    }
    if (key === 'down' && p.on === null) {
      // Allow S + blade or direct air down-slash
      if (keys.has('blade')) doSlash(aim);
    }
    if (key === 'blade') doSlash(aim);
    if (key === 'wave'){keys.add(key);waveAim=aim;doWave(aim)}
    if (key === 'heal') doHeal();
    if (key === 'use') tryExitLink();
  }

  function point(x, y) {
    // Only allow clicking the exit link when near it, or clicking nearby interactive controls via slash/wave
    if (g.phase === 'rest' && x >= exitCard.x && x <= exitCard.x + exitCard.w && y >= exitCard.y - 44 && y <= exitCard.y + 12) {
      tryExitLink();
      return true;
    }
    return false;
  }

  function resolveSlash() {
    if (p.slash <= 0 || p.attackAge > .12) return;
    const hx = p.x + slashDir.x * 46;
    const hy = p.y - 30 + slashDir.y * 42;
    const rx = slashDir.y !== 0 ? 48 : 54;
    const ry = slashDir.y !== 0 ? 52 : 38;

    const overlaps = (bx, by, bw, bh) =>
      hx + rx >= bx && hx - rx <= bx + bw && hy + ry >= by && hy - ry <= by + bh;

    if (descent.active) {
      descent.attack(overlaps, slashDir.y > 0);
      return;
    }

    // 1. Expandable buttons
    if (!bridgeCard.expanded && !hitThisSwing.has('b1') &&
      overlaps(bridgeCard.x + bridgeCard.baseW - 102, bridgeCard.y, 110, bridgeCard.h)) {
      hitThisSwing.add('b1');
      expandCard(bridgeCard);
    }
    if (!bridge2Card.expanded && !hitThisSwing.has('b2') &&
      overlaps(bridge2Card.x + bridge2Card.baseW - 102, bridge2Card.y, 110, bridge2Card.h)) {
      hitThisSwing.add('b2');
      expandCard(bridge2Card);
    }

    // 2. Rumor wall ("×" weakpoint or wall body)
    if (rumorWall.alive && !hitThisSwing.has('rumor') &&
      overlaps(rumorWall.x - 6, rumorWall.y - 6, rumorWall.w + 12, rumorWall.h + 12)) {
      hitThisSwing.add('rumor');
      damageRumor(1);
      if (slashDir.y > 0) pogoBounce();
    }

    // 3. Mobs
    for (let i = mobs.length - 1; i >= 0; i--) {
      const m = mobs[i];
      if (hitThisSwing.has(m.id)) continue;
      if (overlaps(m.x - 24, m.y - 44, 48, 46)) {
        hitThisSwing.add(m.id);
        m.hp -= 1;
        m.flash = .15;
        m.hurt = .22;
        const knockDir = Math.sign(m.x - p.x) || p.face;
        m.vx = knockDir * 310;
        const killed = m.hp <= 0;
        hitstop = killed ? .085 : .052;
        g.shake = killed ? .12 : .075;
        hitCrunch(killed);
        applyHitRecoil(m.x, killed);
        spawnImpact(m.x, m.y - 22, DANGER, killed);
        gainCache(12);
        fx(m.x, m.y - 22, killed ? RED : DANGER, killed ? 26 : 14, knockDir, -.3);
        if (slashDir.y > 0) pogoBounce();
        if (killed) mobs.splice(i, 1);
      }
    }

    // 4. Shocking-title Banners (can be down-slashed to Pogo bounce high!)
    for (const b of g.banners) {
      if (hitThisSwing.has(b.id)) continue;
      if (slashDir.y > 0 && overlaps(b.x - 6, b.y - 10, b.w + 12, b.h + 16)) {
        hitThisSwing.add(b.id);
        pogoBounce();
        hitstop = .045;
        g.shake = .07;
        hitCrunch(false);
        spawnImpact(p.x, b.y, '#ff9030', false);
        gainCache(8);
        fx(p.x, b.y, '#ff9030', 14, 0, -1);
      }
    }

    // 5. Rumor bubbles (slash to destroy for cache!)
    for (let i = g.bullets.length - 1; i >= 0; i--) {
      const b = g.bullets[i];
      if (b.owner !== 'e') continue;
      if (overlaps(b.x - b.r - 6, b.y - b.r - 6, (b.r + 6) * 2, (b.r + 6) * 2)) {
        g.bullets.splice(i, 1);
        gainCache(8);
        fx(b.x, b.y, '#9aa4b2', 8);
        tone(680, 960, .06);
        if (slashDir.y > 0) pogoBounce();
      }
    }

    // 6. Top 1 "[爆]" Core
    if (core.alive && !hitThisSwing.has('core') &&
      overlaps(core.x - core.w / 2 - 8, core.y - core.h / 2 - 8, core.w + 16, core.h + 16)) {
      hitThisSwing.add('core');
      damageCore(1);
      if (slashDir.y > 0) pogoBounce();
    }
  }

  function pogoBounce() {
    spawnGhost(.16);
    p.vy = descent.active ? -530 : -700;
    p.on = null;
    p.dive = false;
    p.jumps = Math.max(p.jumps, p.maxJumps - 1);
    p.inv = Math.max(p.inv, .14); // Same-frame contact immunity on successful Pogo!
  }

  function updateCore(dt) {
    if (!core.alive) return;
    core.flash = Math.max(0, core.flash - dt);
    // Engage once player passes rumor wall or gets into right half
    if (!core.engaged && (p.x > 740 || !rumorWall.alive)) core.engaged = true;
    if (!core.engaged) return;

    if (core.stagger > 0) {
      core.stagger = Math.max(0, core.stagger - dt);
      if (core.stagger <= 0) { core.state = 'idle'; core.timer = 1.2; }
      return;
    }

    core.timer -= dt;
    if (core.state === 'idle' && core.timer <= 0) {
      core.state = 'warn';
      core.timer = .55;
      tone(440, 620, .12);
    } else if (core.state === 'warn' && core.timer <= 0) {
      // Launch horizontal shocking-title banner at player's rough rank height
      const laneY = p.y < 245 ? 168 : p.y < 330 ? 252 : p.y < 415 ? 336 : 420;
      const texts = ['【爆】震惊！全网崩溃真相竟是...', '【爆】紧急通知！快停下你手里的鼠标', '【爆】99% 的人都不知道的 404 秘密'];
      g.banners.push({
        id: Math.random(), x: core.x - 90, y: laneY, w: 236, h: 30,
        vx: -255, text: texts[core.cycles % texts.length],
      });
      tone(300, 190, .13);
      core.cycles++;
      // Every 2 cycles, summon 1-2 water-army bugs as cache batteries
      if (core.cycles % 2 === 0 && mobs.length < 2) {
        spawnMob('bug', 1020, 364, 938, 1218);
        if (core.hp <= 8) spawnMob('bug', 1060, 448, 938, 1218);
      }
      core.state = 'idle';
      core.timer = core.hp <= 7 ? 2.1 : 2.6;
    }
  }

  function update(seconds) {
    if (g.phase === 'won') { g.resultTime += seconds; return; }
    const dt = Math.min(seconds, 1 / 30);
    g.t += dt;
    g.shake = Math.max(0, g.shake - dt);
    if (g.noticeTime > 0) g.noticeTime = Math.max(0, g.noticeTime - dt);

    if (hitstop > 0) {
      hitstop = Math.max(0, hitstop - dt);
      // Keep particles, impacts & shockwave rings ticking during hitstop for punchy impact feel
      for (const b of g.particles) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 480 * dt; b.life -= dt; }
      for (const im of g.impacts) im.life -= dt;
      for (const rg of g.rings) rg.life -= dt;
      for (const gh of g.ghosts) gh.life -= dt;
      g.particles = g.particles.filter(b => b.life > 0);
      g.impacts = g.impacts.filter(im => im.life > 0);
      g.rings = g.rings.filter(rg => rg.life > 0);
      g.ghosts = g.ghosts.filter(gh => gh.life > 0);
      return;
    }

    if (respawn > 0) {
      respawn = Math.max(0, respawn - dt);
      if (respawn <= 0) {
        p.hp = p.max; p.inv = 1.1; p.vx = 0; p.vy = 0;
        p.x = 86; p.y = 560; p.on = 'left-step';
        g.banners = []; g.bullets = [];
        g.tip('已恢复连接！回到左侧起点继续挑战', 1.8);
      }
      return;
    }

    if (descent.active && !descent.before(dt)) {
      for (const b of g.particles) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 490 * dt; b.life -= dt; }
      return;
    }
    // Smooth card expansions
    if (bridgeCard.expanded) bridgeCard.open = Math.min(1, bridgeCard.open + dt * 4.4);
    if (bridge2Card.expanded) bridge2Card.open = Math.min(1, bridge2Card.open + dt * 4.4);
    rumorWall.flash = Math.max(0, rumorWall.flash - dt);

    // Rumor wall spits slow rumor bubbles
    if (!descent.active && rumorWall.alive) {
      rumorWall.shotCD -= dt;
      if (rumorWall.shotCD <= 0) {
        rumorWall.shotCD = 3.5;
        g.bullets.push({
          owner: 'e', x: rumorWall.x - 10, y: rumorWall.y + 84,
          vx: -145, vy: 0, damage: 1, r: 12, life: 4.5, ink: '#7d8594', label: '谣',
        });
      }
    }

    // Timers
    cooldown = Math.max(0, cooldown - dt);
    waveCD = Math.max(0, waveCD - dt);
    if(keys.has('wave')&&g.cache>=18&&!descent.frozen)doWave(waveAim);
    comboTimer = Math.max(0, comboTimer - dt);
    for (const k of ['inv', 'hurt', 'stun', 'burst', 'evade', 'slash', 'castPose', 'drop', 'coyote']) p[k] = Math.max(0, p[k] - dt);
    p.recoil = Math.max(0, p.recoil - dt * 50);
    p.attackAge += dt;
    p.brake = Math.max(0, p.brake - dt * 60);
    p.land = Math.max(0, p.land - dt * 60);
    p.px = p.x; p.py = p.y;

    if(descent.active)descent.drive(keys.has('jump'));
    build();

    // Player movement (crisp zero-inertia Hollow Knight feel)
    if (p.stun <= 0) {
      const dir = +keys.has('right') - keys.has('left');
      const targetVx = dir * 340;
      const accel = (p.on ? 3800 : 2500) * dt;
      if (p.burst > 0) {
        p.vx = p.face * 680;
        if (Math.floor(g.t * 60) % 2 === 0) spawnGhost(.1);
      } else p.vx += clamp(targetVx - p.vx, -accel, accel);
      if (dir && p.slash <= 0 && !p.burst) p.face = dir;

      if (jumpQueue > 0) {
        if (p.on !== null || p.coyote > 0) {
          p.vy = descent.active ? -536 : -745; p.on = null; p.coyote = 0; p.jumps = p.maxJumps - 1; p.dive = false; jumpQueue = 0;
          fx(p.x, p.y, '#007e96', 6); tone(370, 620, .08);
        } else if (p.jumps > 0) {
          // Double Jump (only unlocked after defeating Top 1 core!)
          spawnGhost(.18);
          p.vy = -720; p.jumps--; p.dive = false; jumpQueue = 0;
          g.rings.push({ x: p.x, y: p.y - 6, r0: 6, r1: 38, life: .16, maxLife: .16, ink: BLUE });
          fx(p.x, p.y, BLUE, 14, 0, .5); tone(520, 920, .095);
        }
      }
      jumpQueue = Math.max(0, jumpQueue - dt);
    }

    // Integrate player + collisions
    const x0 = p.x, y0 = p.y;
    p.vy = Math.min(1150, p.vy + 1980 * dt);
    p.x = clamp(p.x + p.vx * dt, descent.active ? descent.L + 10 : 24, descent.active ? descent.R - 10 : 1256);

    // Solid rumor wall horizontal block (no contact damage!)
    for (const b of g.platforms) {
      if (!b.wall || y0 <= b.y + 2 || y0 - 52 >= b.y + b.h) continue;
      if (p.x + 14 <= b.x || p.x - 14 >= b.x + b.w) continue;
      p.x = x0 < b.x + b.w / 2 ? b.x - 14 : b.x + b.w + 14;
      p.vx = 0;
    }

    p.y += p.vy * dt;
    if (p.y < 58) { p.y = 58; p.vy = Math.max(0, p.vy); }

    // One-way platform landing
    let landed = null;
    if (p.vy >= 0) {
      for (const b of g.platforms) {
        if (p.drop > 0 && b.id !== 'floor') continue;
        if (p.x < b.x - 10 || p.x > b.x + b.w + 10) continue;
        if ((y0 > b.y + 1 && b.id !== 'floor') || p.y < b.y) continue;
        if (!landed || b.y < landed.y) landed = b;
      }
    }
    if (landed) {
      if (p.on === null && p.vy > 220) { p.land = 7; fx(p.x, landed.y, '#007e96', 5); }
      p.on = landed.id; p.y = landed.y; p.vy = 0; p.dive = false; p.jumps = p.maxJumps; p.coyote = 0;
    } else {
      if (p.on !== null) { p.coyote = .09; p.jumps = p.maxJumps - 1; }
      p.on = null;
    }

    // Slash hit detection
    if(descent.active&&p.slashStyle==='slashDown'&&p.slash>0&&p.vy>0){
      descent.attack((x,y,w,h)=>p.x>=x-26&&p.x<=x+w+26&&p.y>=y-35&&p.y<=y+h);
    }else resolveSlash();

    // Update mobs
    for (const m of mobs) {
      m.flash = Math.max(0, m.flash - dt);
      m.hurt = Math.max(0, m.hurt - dt);
      if (m.hurt > 0) {
        m.vx *= .86;
      } else {
        const speed = m.kind === 'bug' ? 92 : 76;
        if (m.x <= m.minX) m.face = 1;
        else if (m.x >= m.maxX) m.face = -1;
        m.vx = m.face * speed;
      }
      m.x = clamp(m.x + m.vx * dt, m.minX - 18, m.maxX + 18);
      // Contact hurtbox (forgiving smaller player hurtbox!)
      if (Math.abs(p.x - m.x) < 22 && Math.abs((p.y - 26) - (m.y - 20)) < 26) {
        hit(1, (Math.sign(p.x - m.x) || 1) * 260, -240);
      }
    }

    // Update Top 1 Core & Banners
    if (!descent.active) updateCore(dt);
    g.banners = g.banners.filter(b => {
      b.x += b.vx * dt;
      if (b.x + b.w < 130) return false;
      if (p.x + 12 > b.x && p.x - 12 < b.x + b.w && p.y - 8 > b.y && p.y - 44 < b.y + b.h) {
        hit(1, -240, -230);
      }
      return true;
    });

    // Update projectiles
    g.bullets = g.bullets.filter(b => {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.x < 0 || b.x > 1280 || b.y < g.cameraY || b.y > g.cameraY + 650 || b.life <= 0) return false;
      if (descent.active) {
        if (b.x < descent.L || b.x > descent.R || b.y < g.cameraY + 86) return false;
        return !descent.attack((x,y,w,h) => b.x >= x-b.r && b.x <= x+w+b.r && b.y >= y-b.r && b.y <= y+h+b.r);
      }
      if (b.owner === 'p') {
        if (!bridgeCard.expanded && b.x >= bridgeCard.x + bridgeCard.baseW - 102 && b.x <= bridgeCard.x + bridgeCard.baseW + 8 && b.y >= bridgeCard.y && b.y <= bridgeCard.y + bridgeCard.h) {
          expandCard(bridgeCard); return false;
        }
        if (!bridge2Card.expanded && b.x >= bridge2Card.x + bridge2Card.baseW - 102 && b.x <= bridge2Card.x + bridge2Card.baseW + 8 && b.y >= bridge2Card.y && b.y <= bridge2Card.y + bridge2Card.h) {
          expandCard(bridge2Card); return false;
        }
        if (rumorWall.alive && b.x >= rumorWall.x && b.x <= rumorWall.x + rumorWall.w && b.y >= rumorWall.y && b.y <= rumorWall.y + rumorWall.h) {
          damageRumor(1); return false;
        }
        for (let i = mobs.length - 1; i >= 0; i--) {
          const m = mobs[i];
          if (Math.abs(b.x - m.x) < 26 && Math.abs(b.y - (m.y - 22)) < 26) {
            m.hp -= b.damage; m.flash = .12; m.hurt = .12;
            fx(m.x, m.y - 22, DANGER, 10); tone(540, 340, .06);
            if (m.hp <= 0) { fx(m.x, m.y - 22, RED, 18); mobs.splice(i, 1); }
            return false;
          }
        }
        if (core.alive && Math.abs(b.x - core.x) < core.w / 2 && Math.abs(b.y - core.y) < core.h / 2) {
          damageCore(1); return false;
        }
      } else {
        if (Math.abs(b.x - p.x) < 16 + b.r && Math.abs(b.y - (p.y - 26)) < 22 + b.r) {
          hit(1, Math.sign(b.vx) * 200, -180);
          return false;
        }
      }
      return true;
    });

    if (descent.active) descent.after(dt, landed);

    // Particles & Impact Juice
    for (const b of g.particles) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 490 * dt; b.life -= dt; }
    for (const im of g.impacts) im.life -= dt;
    for (const rg of g.rings) rg.life -= dt;
    for (const gh of g.ghosts) gh.life -= dt;
    g.particles = g.particles.filter(b => b.life > 0);
    g.impacts = g.impacts.filter(im => im.life > 0);
    g.rings = g.rings.filter(rg => rg.life > 0);
    g.ghosts = g.ghosts.filter(gh => gh.life > 0);
    arenaRig.step(p, g.t);
  }

  function drawCard(x, y, w, h, title, meta, pic, expandable, expanded) {
    box(x, y, w, h, 7, WHITE, '#d9dde2', 1.2);
    line(x + 4, y + 1, x + w - 4, y + 1, '#9aa4b2', 2.4); // Clear walkable top edge
    const hasPic = w >= 260 && pic;
    const textW = hasPic ? w - 116 : w - 24;
    label(title, x + 12, y + 24, 15, INK, 'left', 600, sans, textW);
    label(meta, x + 12, y + h - 17, 11.5, GREY, 'left', 400, sans, textW);
    if (hasPic) {
      box(x + w - 98, y + 10, 86, h - 20, 5, '#e6ebf0');
      image(pic, x + w - 98, y + 10, 86, h - 20, 5);
    }
    if (expandable && !expanded) {
      const pulse = .85 + .15 * Math.sin(g.t * 6);
      c.save(); c.globalAlpha = pulse;
      box(x + w - 94, y + h - 30, 84, 24, 5, BLUE);
      label('展开全文 ▼', x + w - 52, y + h - 18, 11.5, WHITE, 'center', 700);
      c.restore();
    }
  }

  function draw() {
    // Clean white webpage backdrop
    box(0, 0, 1280, 660, 0, '#f8f9fa');

    // 1. Toutiao Brand Header (top 86px)
    box(0, 0, 1280, 86, 0, WHITE);
    line(0, 86, 1280, 86, '#e8eaed', 1.5);
    box(24, 21, 136, 44, 8, RED);
    label('今日头条', 92, 43.5, 22, WHITE, 'center', 800);
    // Search stays fixed as the feed scrolls.
    box(455, 22, 370, 42, 21, '#f4f5f7', '#e0e3e8', 1.2);
    icon('search', 478, 43, 18, GREY);
    label('搜索你感兴趣的内容...', 498, 43.5, 13.5, GREY, 'left');
    box(755, 26, 66, 34, 17, RED);
    label('搜索', 788, 43.5, 13, WHITE, 'center', 700);
    // While descending, a hit restarts the section. Hearts only apply in the arena.
    if (descent.active) {
      label('冲刺',924,43,14,INK,'left',650);
      box(966,39,82,8,4,'#e1e6ef');
      box(966,39,82*(1-p.evade/g.dashCD),8,4,'#007e96');
      label('缓存 '+Math.round(g.cache),1080,43,14,INK,'left',650);
      for(let i=0;i<5;i++)box(1150+i*20,37,16,12,3,g.cache>=18*(i+1)?'#007e96':'#e1e6ef');
      descent.draw();
      return;
    }
    // Right top-bar HUD: HP hearts + Cache + Double Jump badge
    for (let i = 0; i < p.max; i++) {
      label('♥', 918 + i * 22, 43, 18, i < p.hp ? RED : '#d6dae0', 'center', 700);
    }
    box(1062, 31, 92, 24, 12, '#eef2f7', '#d2dae6', 1);
    box(1064, 33, 88 * (g.cache / 100), 20, 10, '#007e96');
    label('缓存 ' + Math.round(g.cache), 1108, 43.5, 11, g.cache > 45 ? WHITE : INK, 'center', 700);
    if (g.doubleJump) {
      box(1166, 29, 92, 28, 14, '#e6f0ff', BLUE, 1.4);
      label('🔵 二段跳', 1212, 43.5, 12, BLUE, 'center', 700);
    } else {
      box(1166, 29, 92, 28, 14, '#f1f3f5', '#d5dae0', 1);
      label('移动槽: 空', 1212, 43.5, 11, GREY, 'center', 500);
    }

    // 2. Left channel sidebar (visual fidelity + left safe anchor)
    box(16, 102, 116, 506, 8, WHITE, '#eceef2', 1);
    ['推荐', '热点', '财经', '科技', '汽车', '娱乐', '体育', '国际'].forEach((ch, i) => {
      const cy = 128 + i * 44;
      if (i === 0) box(28, cy - 16, 92, 32, 6, '#fff1f0');
      label(ch, 74, cy, 15, i === 0 ? RED : '#444', 'center', i === 0 ? 700 : 500);
    });
    // Left safe step
    box(26, 560, 122, 36, 6, WHITE, '#c5ccd6', 1.2);
    line(30, 561, 144, 561, '#9aa4b2', 2.4);
    label('今日推荐入口', 87, 579, 11.5, GREY, 'center', 500);

    // 3. Pinned Top Exit Card (unlocks when Top 1 core falls!)
    const unlocked = g.phase === 'rest' || g.phase === 'won';
    const nearExit = isNearExitLink();
    box(exitCard.x, exitCard.y - 36, exitCard.w, exitCard.h, 8,
      unlocked ? (nearExit ? '#e6f0ff' : '#f1f6ff') : '#f4f5f7',
      unlocked ? BLUE : '#dcdfe4', unlocked ? 1.8 : 1);
    line(exitCard.x + 4, exitCard.y, exitCard.x + exitCard.w - 4, exitCard.y, unlocked ? BLUE : '#b5bcc7', 2.4);
    box(exitCard.x + 10, exitCard.y - 26, 40, 20, 4, unlocked ? RED : '#b5bcc7');
    label('置顶', exitCard.x + 30, exitCard.y - 15.5, 11, WHITE, 'center', 700);
    label(
      unlocked ? '🔗 新能源实车 360° 深度评测 · 前往懂车帝 ↗' : '🔒 新能源实车 360° 深度评测（击败热榜 Top1 解锁）',
      exitCard.x + 60, exitCard.y - 15.5, 13.5, unlocked ? BLUE : GREY, 'left', unlocked ? 700 : 500, sans, exitCard.w - 72
    );
    if (nearExit) {
      box(exitCard.x + exitCard.w / 2 - 92, exitCard.y - 68, 184, 24, 12, BLUE);
      label('按 E / F 或点击前往懂车帝', exitCard.x + exitCard.w / 2, exitCard.y - 55.5, 11.5, WHITE, 'center', 700);
    }

    // 4. Main Feed News Cards (Walkable one-way platforms)
    const bw1 = bridgeCard.baseW + (bridgeCard.fullW - bridgeCard.baseW) * bridgeCard.open;
    drawCard(bridgeCard.x, bridgeCard.y, bw1, bridgeCard.h,
      bridgeCard.expanded ? '冬日熊猫爬树引热议 · 正文已展开成桥' : '某地惊现奇观引发热议...',
      '山野影像 · 630评论', 'pic0.jpg', true, bridgeCard.expanded);

    drawCard(184, 392, 206, 70, '海边小镇亮起万家灯火', '光影笔记 · 92评论', null, false, false);

    const bw2 = bridge2Card.baseW + (bridge2Card.fullW - bridge2Card.baseW) * bridge2Card.open;
    drawCard(bridge2Card.x, bridge2Card.y, bw2, bridge2Card.h,
      bridge2Card.expanded ? '百年铁路桥冬日市集 · 展开直通右侧' : '隐藏在山谷里的市集...',
      '城市画报 · 35评论', 'pic4.jpg', true, bridge2Card.expanded);

    drawCard(260, 294, 240, 62, '晨光染粉整条雪山山脊', '远山来信 · 104评论', null, false, false);
    drawCard(610, 532, 166, 56, '热榜通道入口卡片', '头条热推 · 188评论', null, false, false);

    // 5. Rumor Obstacle Wall (pulsing neon danger border + glowing red "×")
    if (rumorWall.alive) {
      const rw = rumorWall;
      const pulse = 1.6 + .9 * Math.sin(g.t * 8);
      box(rw.x, rw.y, rw.w, rw.h, 8, rw.flash > 0 ? '#ffffff' : '#fff5f7', DANGER, pulse);
      label('⚠ 震惊!', rw.x + 12, rw.y + 26, 14, DANGER, 'left', 800);
      label('不转不是', rw.x + 12, rw.y + 58, 13, INK, 'left', 600);
      label('谣言路障', rw.x + 12, rw.y + 82, 13, INK, 'left', 600);
      label('砍右上 ×', rw.x + 12, rw.y + 128, 12.5, DANGER, 'left', 700);
      label('或砍墙体', rw.x + 12, rw.y + 150, 11.5, GREY, 'left', 500);
      label('剩余 ' + rw.hp + ' 刀', rw.x + 12, rw.y + 186, 12, DANGER, 'left', 700);
      // Glowing red × button
      box(rw.x + rw.w - 34, rw.y + 8, 26, 26, 13, DANGER);
      label('×', rw.x + rw.w - 21, rw.y + 21, 18, WHITE, 'center', 800);
    }

    // 6. Right-Side Hot Rank Tower (TOP 5 -> TOP 1)
    box(914, 102, 344, 506, 10, WHITE, '#e6e8ec', 1.2);
    label('🔥 头条热榜', 934, 128, 17, INK, 'left', 800);
    label('↻ 换一换', 1240, 128, 12, GREY, 'right', 500);
    line(926, 148, 1244, 148, '#eceef2', 1);

    for (const row of rankRows) {
      const isTop1 = row.rank === 1;
      const bg = isTop1 && core.alive ? (core.flash > 0 ? '#fff' : core.stagger > 0 ? '#fff7ed' : '#fff0f3') : '#f8f9fb';
      const bd = isTop1 && core.alive ? DANGER : '#dde2ea';
      box(926, row.y, 310, 44, 7, bg, bd, isTop1 && core.alive ? 2 : 1);
      line(930, row.y + 1, 1232, row.y + 1, isTop1 && core.alive ? DANGER : '#9aa4b2', 2.4);
      const rColor = [RED, '#ff6b00', '#faa90e'][row.rank - 1] || GREY;
      label(String(row.rank), 944, row.y + 22, 16, rColor, 'center', 800);
      label(isTop1 && !core.alive ? '热榜已净化 · 200 OK ✓' : row.title, 962, row.y + 22, 13.5, isTop1 && !core.alive ? '#16a34a' : INK, 'left', isTop1 ? 700 : 500, sans, 232);
      if (row.tag && (!isTop1 || core.alive)) {
        box(1204, row.y + 12, 22, 20, 4, row.tagColor);
        label(row.tag, 1215, row.y + 22, 11.5, WHITE, 'center', 700);
      }
    }

    // Top 1 Core HP bar & telegraph
    if (core.alive) {
      const cx = core.x, cy = core.y;
      const shakeX = core.state === 'warn' ? Math.sin(g.t * 60) * 4 : 0;
      box(cx - 108 + shakeX, cy - 22, 216, 26, 13, core.stagger > 0 ? '#f97316' : DANGER);
      label(core.stagger > 0 ? '⚡ 瘫痪冒烟 · 快输出!' : '🔥 爆款谣言核心 [' + core.hp + '/' + core.maxHp + ']', cx + shakeX, cy - 9, 12, WHITE, 'center', 700);
      box(cx - 98, cy + 8, 196, 7, 3.5, '#f1d4dc');
      box(cx - 98, cy + 8, 196 * (core.hp / core.maxHp), 7, 3.5, DANGER);
      if (core.state === 'warn') {
        c.save(); c.setLineDash([7, 5]);
        line(cx - 120, cy + 28, 360, cy + 28, DANGER, 2);
        c.restore();
      }
    }

    // 7. Mobs (Clickbait Patroller & Water-Army Bug with squash/stretch hit feedback)
    for (const m of mobs) {
      const col = m.flash > 0 ? WHITE : m.kind === 'bug' ? '#ff6b00' : DANGER;
      const sx = m.hurt > 0 ? 1.22 : 1;
      const sy = m.hurt > 0 ? .80 : 1;
      c.save();
      c.translate(m.x, m.y);
      c.scale(sx, sy);
      box(-20, -38, 40, 36, 7, col, m.flash > 0 ? DANGER : '#ffffff', m.flash > 0 ? 2.5 : 1.5);
      label(m.kind === 'bug' ? '水军' : '震惊', 0, -20, 11, m.flash > 0 ? DANGER : WHITE, 'center', 800);
      c.restore();
      // Small HP dots
      for (let i = 0; i < m.maxHp; i++) {
        dot(m.x - (m.maxHp - 1) * 5 + i * 10, m.y - 46, 3, i < m.hp ? DANGER : '#d5dae0');
      }
    }

    // 8. Shocking-title Banners (can be jumped over OR Pogo'd!)
    for (const b of g.banners) {
      box(b.x, b.y, b.w, b.h, 6, '#fff1f4', DANGER, 2);
      label(b.text, b.x + b.w / 2, b.y + b.h / 2 + .5, 12.5, DANGER, 'center', 700, sans, b.w - 14);
    }

    // 9. Safe page footer floor
    box(0, 624, 1280, 36, 0, '#eef1f5');
    line(0, 624, 1280, 624, '#cfd6e0', 2);
    label(g.touch?'摇杆移动 · 上箭头跳跃 · 空中点倒剑下劈 · 长按弧光拖动瞄准':'今日头条 · A/D 移动 · Space 跳跃 · J/左键 挥砍（空中 S+J 下劈）· K/右键 发波 · F5 缓存回血', 24, 642, 12, '#5a6372', 'left', 500);

    // 10. Player character (shared v13 cloth cursor rig + upgraded crescent slash + impact crosses/rings/ghosts)
    drawFighters(g);

    // 11. Floating Guide / Feedback Banner
    if (g.noticeTime > 0 && g.notice) {
      const nw = Math.min(820, g.notice.length * 14 + 34);
      c.save(); c.globalAlpha = clamp(g.noticeTime * 3, 0, 1);
      box(640 - nw / 2, 96, nw, 28, 14, '#1b2434e8');
      label(g.notice, 640, 110.5, 12.5, WHITE, 'center', 600, sans, nw - 18);
      c.restore();
    }
  }

  if(directRank)descent.enterRank();
  build();
  arenaRig.init(p);
  arenaRig.step(p, 0);
  return g;
}
