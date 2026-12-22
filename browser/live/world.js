'use strict';
function createLive(image, prior = null) {
  const skin = makeLiveSkin();
  const keys = new Set();
  const buffer = attackBuffer();
  const p = {
    id: 1, x: 620, y: 64, px: 620, py: 64, vx: 0, vy: 0, on: 'search', face: -1,
    hp: 10, max: 10, scale: .42,
    guard: 0, inv: 0, dive: false, evade: 0, burst: 0,
    attackAge: 1, slash: 0, slashDur: .21, slashStyle: 'slash1', castPose: 0,
    hurt: 0, land: 0, brake: 0, stun: 0, lock: 0, recoil: 0,
  };
  const storage = '200ok.douyin.gifts.v1';
  let reward = false;
  try { reward = localStorage.getItem(storage) === 'ok'; } catch {}
  let scene = makeLiveClimb(), beat = 0, still = 0, grace = 0, jumps = 2, airRecoil = 1, dropId = '', releaseAfter = 0,
    jumpQueue = 0, comboTime = 0, count = 0, swingCount = 0, cooldown = 0, cure = 0, hitstop = 0,
    aim = null, prev = new Map(), respawn = 0, changeScene = false;

  const g = {
    number: 4, tower:true, time: 0, t: 0, video: 0, theme: 'food', phase: 'manual', subPage: 'feed', speed: 1, dark: true,
    camY: 0, get worldH() { return (g.phase === 'manual' && g.subPage === 'feed') ? 1440 : 660; },
    get floorY() { return g.worldH - 22; },
    cache: 35, heat: 999999, spark: false, key: false, mgUnlocked: false, cinUnlocked: false, checkpoint: false, resume: false,
    combo: reward, ultimate: reward,
    strength: 1, shake: 0, likes: 0, heartLit: false, frozen: 0, cool: 0, slide: 0,
    next: Infinity, drawer: 0, get edge() { return 1264 - 286 * g.drawer; },
    notice: '', noticeTime: 0, transition: 0, offline: false,
    p, e: null, particles: [], trails: [], impacts: [], rings: [], ghosts: [],
    bullets: [], buttons: [], platforms: [], image, play: true,
    win, hit, fx, bounce, spawnImpact, spawnGhost, act, point, update,
    leave() { g.release(); },
    get buffered(){return buffer.armed},
    release() { keys.clear(); jumpQueue = 0; aim = null; buffer.clear(); },
    get grace() { return grace; },
    status: () => scene.status(g),
    platform(id, x, y, w, h = 8, opts = {}) { if (w > 0) g.platforms.push({ id, x, y, w, h, ...opts }); },
    button(id, x, y, w, h, handler, opts = {}) { g.buttons.push({ id, x, y, w, h, handler, ...opts }); },
    boss() { changeScene = true; },
    belowPlayer() {},
    aimWave(point) { aim = point; },
    sound(f = 560) { tone(f, f * 1.18, .085); },
    tip(text, dur = 1.65) { g.notice = text; g.noticeTime = dur; },
    switchTo(theme) {
      g.theme = theme; g.video = 0; g.slide = 1; beat = 0;
      if (p.on !== null) grace = .25;
      // Safety push-out if switching video puts player inside a solid wall
      build();
      for (const b of g.platforms) {
        if (!b.solid && !b.wall) continue;
        const micro = g.phase !== 'boss' && g.subPage !== 'feed';
        const hw = g.phase === 'boss' ? 9 : micro ? 5 : 7, bh = g.phase === 'boss' ? 38 : micro ? 19 : 28;
        if (p.x + hw > b.x && p.x - hw < b.x + b.w && p.y > b.y + 2 && p.y - bh < b.y + b.h) {
          if (Math.abs(p.y - b.y) < 22) { p.y = b.y; p.vy = 0; }
          else p.x = p.x < b.x + b.w / 2 ? b.x - hw - 2 : b.x + b.w + hw + 2;
        }
      }
    },
    draw() {
      if (g.phase === 'rest' || g.phase === 'transfer') { drawLiveEnding(g); return; }
      const useShell = g.phase !== 'boss' && skin.drawShell;
      if (useShell) {
        // 1. Sticky top browser header + 17-tab category bar + Sticky Left Sidebar!
        skin.drawShell(g);
        // 2. Clipped scrollable main feed / built-in sub-page body (y=128..660, x=126..1268)
        c.save();
        c.beginPath(); c.rect(126, 128, 1142, 532); c.clip();
        c.translate(0, -g.camY);
        skin.drawWorld(g);
        scene.draw(g);
        if (p.y >= 124) drawFighters(g);
        c.restore();
        // 3. Minimal scrollbar, countdown, top browser bar & player above header
        if (!g.crossing) { skin.drawOverlay(g); drawLiveTop(g); }
        if (p.y < 128 && !g.crossing) drawFighters(g);
      } else {
        skin.draw(g);
        scene.draw(g);
        drawFighters(g);
        drawLiveTop(g);
      }
      if (g.noticeTime > 0) {
        const sy = p.y - (g.worldH > 660 && p.y >= 124 ? g.camY : 0);
        const x = clamp(p.x, 160, 1120), y = sy < 195 ? sy + 44 : sy - 74;
        c.save(); c.globalAlpha = clamp(g.noticeTime * 4, 0, 1);
        const w = Math.max(106, Math.min(g.notice.length * 14.5 + 32, 360));
        box(x - w / 2, y - 15, w, 30, 10, '#101625f0', '#ffffff2e');
        label(g.notice, x, y + .5, 13.5, 'white', 'center', 500, sans, w - 16);
        c.restore();
      }
      if (respawn > 0) {
        box(0, 0, 1280, 660, 0, '#0a0d1c88');
        label(g.phase === 'boss' ? '重新连接核心' : g.checkpoint ? '从收藏点继续' : '重新载入短片', 640, 335, 24, '#fff', 'center', 600);
      }
    }
  };

  function fx(x, y, ink, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, v = 64 + Math.random() * 195;
      g.particles.push({ x, y, life: .24 + Math.random() * .24, vx: v * Math.cos(a), vy: v * Math.sin(a) - 70, ink, mark: '*:·+/'[i % 5] });
    }
  }

  function spawnGhost(life = .15) {
    g.ghosts.push({
      life, maxLife: life,
      snap: {
        id: 1, x: p.x, y: p.y, px: p.x, py: p.y, vx: p.vx, vy: p.vy, face: p.face, scale: p.scale,
        on: p.on, ground: p.on === null ? -1 : 0, dash: p.burst * 60, land: 0, brake: 0,
        flash: 0, attackPose: p.attackPose, attackProgress: p.attackProgress,
      },
    });
  }

  function spawnImpact(x, y, ink, heavy = false) {
    const ang = p.slashStyle === 'slashDown' ? Math.PI / 2 : p.slashStyle === 'slashUp' ? -Math.PI / 2 : (p.slashStyle === 'slash2' ? -.42 : .42) * p.face;
    g.impacts.push({ x, y, ang, len: heavy ? 64 : 44, thick: heavy ? 7 : 4.5, life: heavy ? .16 : .11, maxLife: heavy ? .16 : .11, ink });
    g.rings.push({ x, y, r0: 6, r1: heavy ? 54 : 34, life: heavy ? .20 : .14, maxLife: heavy ? .20 : .14, ink });
  }

  function bounce(x, y, vy = -790, col = '#25f4ee', vxBoost = 0) {
    p.on = null;
    p.vy = vy;
    if (vxBoost) p.vx = vxBoost;
    p.dive = false;
    jumps = 2;
    airRecoil = 1;
    p.evade = 0;
    p.inv = Math.max(p.inv, .2);
    hitstop = .03;
    g.shake = .05;
    spawnGhost(.16);
    spawnImpact(x, y, col, false);
    fx(x, y, col, 14);
    tone(660, 990, .1);
  }

  function hit(damage = 1, kx = 0, ky = -200) {
    if (respawn > 0 || p.inv > 0 || p.guard > 0 || p.hp <= 0) return false;
    buffer.clear();p.slash=p.castPose=0;
    p.hp = Math.max(0, p.hp - damage); p.inv = 1.17; p.hurt = .14; p.stun = .09;
    p.on = null; p.vx = kx; p.vy = ky; p.dive = false; hitstop = .075; g.shake = .12;
    spawnImpact(p.x, p.y - 22, '#ff3f65', true);
    fx(p.x, p.y - 22, '#ff3f65', 16);
    tone(195, 68, .15);
    if (!p.hp) { respawn = .8; g.release(); }
    return true;
  }

  function reset(phase, progress = {}) {
    const boss = phase === 'boss', saved = !boss && !!progress.checkpoint;
    scene = boss ? makeLiveCore() : makeLiveClimb();
    Object.assign(g, {
      phase, subPage: 'feed', resume: saved, checkpoint: saved || boss,
      key: boss || !!progress.key, spark: !boss && !!progress.spark,
      mgUnlocked: boss || !!progress.mgUnlocked, cinUnlocked: boss || !!progress.cinUnlocked, drawer: 0,
      theme: boss ? 'beat' : 'food', video: 0, frozen: 0, cool: 0, slide: 0,
      next: boss ? 8 : Infinity, camY: saved ? 305 : 0,
      heat: 999999, likes: 0, heartLit: false,
      bullets: [], particles: [], trails: [], impacts: [], rings: [], ghosts: [],
      noticeTime: 0,
    });
    const [x, y, on] = boss ? [900, 344, 'core-tag-r'] : (g.checkpoint ? [554, 700, 'card-s8-thumb'] : [620, 64, 'search']);
    Object.assign(p, {
      x, y, px: x, py: y, on, hp: p.max, inv: .95, guard: 0, burst: 0, evade: 0,
      stun: 0, slash: 0, castPose: 0, vx: 0, vy: 0, dive: false,
      scale: boss ? .58 : .42,
    });
    jumps = 2; dropId = ''; swingCount=0;
    arenaRig.init(p); arenaRig.step(p, g.time);
    airRecoil = 1;
    beat = grace = still = cooldown = hitstop = respawn = jumpQueue = releaseAfter = count = 0;
    g.release(); prev.clear(); changeScene = false; build();
  }

  function win() {
    if (g.phase !== 'boss') return;
    g.phase = 'rest'; g.transition = 0; g.heat = 0; g.camY = 0;
    g.combo = g.ultimate = true; g.release(); g.bullets = []; g.frozen = 0;
    try { localStorage.setItem(storage, 'ok'); } catch {}
    tone(494, 659, .2, .05); tone(659, 988, .35, .22);
    canvas.dispatchEvent(new CustomEvent('level-complete', { detail: { level: 4, rewards: ['pierce', 'combo'] } }));
  }

  function go() {
    if (g.phase !== 'rest' || g.transition < .6) return;
    g.release(); g.phase = 'transfer'; g.transition = 0; g.buttons = [];
    Object.assign(p, { x: 452, y: 542, on: 'loader', vx: 0, vy: 0, dive: false, slash: 0, scale: .72 });
    arenaRig.init(p); arenaRig.step(p, g.time); g.sound(550);
  }

  function build() {
    g.platforms = []; g.buttons = [];
    if (g.phase === 'rest') {
      if (g.transition >= .6) g.button('feishu', 870, 68, 380, 98, go, { fixed: true });
      return;
    }
    if (g.phase === 'transfer') return;
    if (g.phase !== 'boss') {
      if (g.subPage === 'feed') {
        if (g.camY < 60 || p.on === 'search' || p.on === 'cat-seal') {
          g.platform('search', 396, 64, 448);
        }
        g.platform('cat-seal', 396, 128, 868, 12, { solid: true });
      } else {
        // Inside built-in sidebar sub-pages (小游戏 / 放映厅), seal the top neatly below category bar
        g.platform('sub-ceil', 126, 128, 1138, 8, { solid: true });
      }
      // Solid Left Sidebar divider wall (blocks left-sidebar climb cheesing everywhere!)
      g.platform('sidebar-wall', 124, 128, 10, g.worldH - 128, { wall: true });
      g.platform('video-right-wall', 1264, 128, 8, g.worldH - 128, { wall: true });
    }
    scene.build(g);
    g.platform('floor', 0, g.floorY, 1280, 36);
    g.button('restore', 148, 60, 172, 34, () => act('heal'), { fixed: true });
    if (g.ultimate) g.button('paste', 320, 60, 60, 34, () => act('ultimate'), { fixed: true });
  }

  function finishChanges() {
    if (changeScene) {
      const hp = p.hp;
      reset('boss'); p.hp = Math.max(7, hp); g.cache = Math.max(40, g.cache);
      tone(155, 451, .24);
    } else build();
  }

  const inside = (b, x, y, r = 0) => x >= b.x - r && x <= b.x + b.w + r && y >= b.y - r && y <= b.y + b.h + r;
  const distance = (b, x, y) => Math.hypot(clamp(x, b.x, b.x + b.w) - x, clamp(y, b.y, b.y + b.h) - y);

  function strike(b, source) {
    const old = g.heat;
    if (source === 'blade') {
      count = comboTime > 0 ? count + 1 : 1; comboTime = .88;
      g.strength = g.combo && count % 3 === 0 ? 1.5 : 1;
    } else g.strength = 1;
    if(source==='blade'&&iaido.bonus(p)===1)g.strength*=2;
    b.handler(g, source);
    if (g.heat < old || b.id.startsWith('patrol')) {
      g.cache = clamp(g.cache + 8 * g.strength, 0, 100);
      hitstop = .042;
      spawnImpact(b.x + b.w / 2, b.y + b.h / 2, '#fe2c55', false);
    }
  }

  function point(x, y) {
    if (respawn > 0) return true;
    // Only allow clicking screen-fixed scene/UI controls (never world mechanisms like ⏸ pause, ⟳ bounce, or mobs!)
    const fixedBtn = g.buttons.findLast(k => k.fixed && inside(k, x, y));
    if (fixedBtn) {
      fixedBtn.handler(g, 'click');
      finishChanges();
      return true;
    }
    return false;
  }

  function attack(wave, ultimate = false, target = aim, upHeld = keys.has('up'), downHeld = keys.has('down')) {
    if (cooldown > 0 || p.stun > 0) return;
    if (ultimate && (!g.ultimate || g.cache < 50)) {
      g.tip(!g.ultimate ? '插件未解锁' : '需要 50 点缓存'); return;
    }
    if (ultimate) g.cache -= 50;
    const wy = target ? target.y + (g.worldH > 660 ? g.camY : 0) : null;
    const goal = target ? { x: target.x, y: wy } : g.buttons.find(b => !b.fixed && (b.id.startsWith('patrol') || b.id === 'core')) || { x: p.x + p.face * 190, y: p.y - 22 };
    const tx = goal.x + (goal.w || 0) / 2, ty = goal.y + (goal.h || 0) / 2;
    const horizontal = Number(keys.has('right')) - Number(keys.has('left'));
    if (target && tx !== p.x) p.face = tx < p.x ? -1 : 1;
    else if (wave && horizontal) p.face = horizontal;
    cooldown = wave ? .35 : .255;
    spawnGhost(.14);
    if (wave) {
      p.castPose = .20;
      const vertical = Number(downHeld) - Number(upHeld);
      const shootDown = !target && p.on === null && vertical > 0 && !horizontal;
      let a;
      if (shootDown) {
        a = Math.PI / 2;
      } else if (target) {
        a = Math.atan2(ty - (p.y - 18), tx - p.x);
      } else {
        a = vertical ? Math.atan2(vertical,horizontal) : p.face < 0 ? Math.PI : 0;
      }
      p.waveAngle = a; p.ultimateWave = ultimate;
      // Midair Attack Recoil Boost! Scaled cleanly for micro sub-pages (0.28) vs main feed (0.42)!
      if (p.on === null && airRecoil > 0 && !ultimate) {
        airRecoil = 0;
        const micro = g.phase !== 'boss' && g.subPage !== 'feed';
        const rx = -Math.cos(a), ry = -Math.sin(a);
        if (shootDown || ry < -0.45) {
          p.vy = micro ? -540 : -785;
          p.vx += rx * (micro ? 220 : 320);
        } else {
          p.vx = clamp(p.vx * .3 + rx * (micro ? 380 : 560), micro ? -420 : -600, micro ? 420 : 600);
          p.vy = Math.min(p.vy, micro ? -390 : -550);
        }
        p.burst = 0;
        g.rings.push({ x: p.x, y: p.y - 12, r0: 3, r1: micro ? 28 : 42, life: .18, maxLife: .18, ink: '#25f4ee' });
        fx(p.x + Math.cos(a) * 12, p.y - 12 + Math.sin(a) * 12, '#25f4ee', 12);
        tone(250, 720, .12);
      } else {
        p.vx -= Math.cos(a) * 90;
        tone(369, 880, .11);
      }
      if (!ultimate && g.phase === 'boss' && (p.x < 128 || p.x > 1152)) {
        g.tip('回到视频区发波'); fx(p.x, p.y - 18, '#51dded', 5); return;
      }
      g.bullets.push({ x: p.x, y: p.y - 18, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, owner: 'p', ink: ultimate ? '#ffc934' : '#25f4ee', ultimate, hits: new Set() });
    } else {

      if (upHeld) {
        p.slashStyle = 'slashUp';
        p.slash = .21; p.slashDur = .21;
        tone(540, 860, .09);
      } else {
        if(g.time-(p.lastSlash??-1)>.6)swingCount=0;
        p.lastSlash=g.time; swingCount++;
        p.slashStyle = swingCount % 2 === 1 ? 'slash1' : 'slash2';
        p.slash = .21; p.slashDur = .21;
        p.vx += p.face * 115;
        tone(p.slashStyle === 'slash1' ? 700 : 810, 190, .095);
      }
      // Allow melee slash to cleave oncoming red comments in Boss phase!
      scene.slash?.(g);
      const micro = g.phase !== 'boss' && g.subPage !== 'feed';
      const reach = (micro ? 46 : 86)*(1+.48*iaido.bonus(p));
      const hitY = micro ? p.y - 12 : p.y - 22;
      const hitBtn = g.buttons.filter(b => !b.fixed && distance(b, p.x, hitY) < reach)
        .sort((a, b) => distance(a, p.x + (micro ? 16 : 28) * p.face, hitY) - distance(b, p.x + (micro ? 16 : 28) * p.face, hitY))[0];
      if (hitBtn) {
        p.face = hitBtn.x + hitBtn.w * .5 < p.x ? -1 : 1;
        strike(hitBtn, 'blade');
        finishChanges();
      }
    }
  }

  function act(key, down = true, pt) {
    if (!down) { keys.delete(key); if (key === 'blade' || key === 'wave') aim = null; return; }
    if (respawn > 0) return;
    if (g.phase === 'rest') { if (key === 'use' || key === 'jump') go(); return; }
    if (['left', 'right', 'up', 'down'].includes(key)) keys.add(key);
    if (g.phase === 'transfer') return;
    if (key === 'switch') { scene.cycle?.(g, 1); finishChanges(); return; }
    if (key === 'blade' || key === 'wave') {
      keys.add(key); aim=pt;
      const up=keys.has('up'),downward=keys.has('down');
      buffer.press(Math.max(cooldown,p.stun),()=>attack(key==='wave',false,pt,up,downward));
    }
    if (key === 'ultimate') attack(true, true);
    if (key === 'use') {
      if (scene.interact) { scene.interact(g); finishChanges(); }
      else attack(false);
    }
    if (key === 'heal') {
      if (p.hp >= p.max) g.tip('生命值已满');
      else if (cure > 0 || g.cache < 25) g.tip(cure > 0 ? '恢复冷却中' : '需要 25 点缓存');
      else { p.hp = Math.min(p.max, p.hp + 3); cure = 2; g.cache -= 25; fx(p.x, p.y - 22, '#56e998', 18); tone(420, 800, .17); }
    }
    if (key === 'jump') {
      if (keys.has('down') && p.on && p.on !== 'floor') {
        dropId = p.on; releaseAfter = .18; p.on = null; p.vy = 180;
      } else jumpQueue = .14;
    }
    if (key === 'dash' && p.evade <= 0) {
      const micro = g.phase !== 'boss' && g.subPage !== 'feed';
      const dir = +keys.has('right') - keys.has('left') || p.face;
      spawnGhost(.16);
      p.evade = .40; p.burst = micro ? .12 : .14; p.guard = .22; p.vx = dir * (micro ? 600 : 860); p.vy = 0; p.on = null; p.face = dir;
      tone(420, 170, .085);
    }
  }

  function move(dt) {
    const base = g.platforms.find(b => b.id === p.on);
    if (p.on && !base) { p.on = null; grace = Math.max(grace, .10); }
    if (base) {
      const old = prev.get(base.id);
      if (old && Math.abs(old.x - base.x) < 48) p.x += base.x - old.x;
      if (old && Math.abs(old.y - base.y) < 30) p.y = base.y;
      if (p.x < base.x - 7 || p.x > base.x + base.w + 7) { p.on = null; grace = .10; }
      else { p.y = base.y; grace = 0; jumps = 2; airRecoil = 1; }
    }
    const isBoss = g.phase === 'boss';
    const micro = !isBoss && g.subPage !== 'feed';
    p.scale = isBoss ? .58 : micro ? .28 : .42;
    if (jumpQueue > 0 && jumps > 0) {
      const isAirJump = p.on === null && grace <= 0;
      p.vy = isBoss ? (isAirJump ? -645 : -665) : micro ? (isAirJump ? -435 : -460) : (isAirJump ? -575 : -605);
      p.on = null; p.dive = false; grace = jumpQueue = 0; p.burst = 0; jumps--;
      if (isAirJump) {
        spawnGhost(.15);
        g.rings.push({ x: p.x, y: p.y - 3, r0: 3, r1: micro ? 18 : 26, life: .15, maxLife: .15, ink: '#25f4ee' });
      }
      fx(p.x, p.y, '#76fff3', 6); tone(isAirJump ? 470 : 372, isAirJump ? 760 : 612, .08);
    }
    const dx = +keys.has('right') - keys.has('left');
    if (!p.burst && !p.stun) {
      if (dx && !p.slash) p.face = dx;
      const runSpd = isBoss ? 345 : micro ? 188 : 235;
      p.vx += clamp(runSpd * dx - p.vx, -dt * 4200, dt * 4200);
      if (!dx) still += dt; else still = 0;
    }
    const x = p.x, y = p.y;
    const halfW = isBoss ? 9 : micro ? 5 : 7, bodyH = isBoss ? 38 : micro ? 19 : 28;
    p.x = clamp(x + p.vx * dt, 10, 1264);

    // Horizontal solid/wall collision (cannot walk through ice walls or dividers!)
    for (const b of g.platforms) {
      if (!b.wall && !b.solid) continue;
      if (p.y <= b.y + 2 || p.y - bodyH >= b.y + b.h - 2) continue;
      if (p.x + halfW > b.x && p.x - halfW < b.x + b.w) {
        p.x = x < b.x + b.w / 2 ? b.x - halfW - 1 : b.x + b.w + halfW + 1;
        p.vx = 0;
        if (b.onBump) b.onBump(g);
      }
    }

    const grav = micro ? 1850 : 2050;
    if (!p.burst && (!grace || p.dive)) p.vy = Math.min(1100, p.vy + grav * dt);
    if (!p.on && !grace) jumps = Math.min(1, jumps);
    if (p.y < 128 && p.x < 138) { p.x = 138; p.vx = Math.max(0, p.vx); }
    p.y = clamp(p.y + p.vy * dt, 34, g.floorY);
    if (p.y <= 34) p.vy = Math.max(0, p.vy);

    // Ceiling collision for solid blocks & ceilings (prevents jumping up from underneath!)
    if (p.vy < 0) {
      for (const b of g.platforms) {
        if (!b.solid && !b.ceil) continue;
        if (p.x + halfW <= b.x + 2 || p.x - halfW >= b.x + b.w - 2) continue;
        const ceilY = b.y + b.h;
        if (y - bodyH >= b.y && p.y - bodyH < ceilY) {
          p.y = ceilY + bodyH;
          p.vy = 20;
          if (b.onBump) b.onBump(g);
        }
      }
    }

    // Landing check (one-way & solid tops; noLand barriers can NEVER be stood on!)
    let landing = null;
    for (const b of g.platforms) {
      if (p.vy < 0 || b.wall || b.noLand || (b.id === dropId && releaseAfter > 0 && !b.solid)) continue;
      if (p.x < b.x - 8 || p.x > b.x + b.w + 8 || y > b.y + 1.5 || p.y < b.y) continue;
      if (!landing || b.y < landing.y) landing = b;
    }
    if (landing) {
      p.y = landing.y;
      if (landing.bouncePad) {
        bounce(p.x, p.y, landing.bounceVy || -720, '#25f4ee');
      } else {
        if (p.vy > 260) { p.land = 6; fx(p.x, p.y, '#62e7fb', 5); }
        p.on = landing.id; p.vy = 0; jumps = 2; airRecoil = 1; p.dive = false;
      }
    } else if (!base || p.x < base.x - 7 || p.x > base.x + base.w + 7) {
      p.on = null;
    }

    if (p.burst) g.trails.push({ x: p.x, y: p.y, dir: p.face, life: .13, ink: '#5fdbee' });
    prev = new Map(g.platforms.map(b => [b.id, b]));
  }

  function update(dt) {
    g.time += dt; g.t = g.time;
    if (g.phase === 'rest') { g.transition += dt; build(); return; }
    if (g.phase === 'transfer') {
      const old = g.transition;
      g.transition += dt; p.px = p.x; p.py = p.y;
      p.vx = (+keys.has('right') - keys.has('left')) * 300;
      p.x = clamp(p.x + p.vx * dt, 88, 1160); arenaRig.step(p, g.time);
      if (old < 2.8 && g.transition >= 2.8) { tone(1310, 92, .035); tone(187, 48, .08, .035); }
      if (g.transition >= 3.5) g.offline = true;
      return;
    }
    if (hitstop > 0) {
      hitstop = Math.max(0, hitstop - dt);
      for (const list of [g.impacts, g.rings, g.ghosts]) for (let i = list.length - 1; i >= 0; i--) if ((list[i].life -= dt) <= 0) list.splice(i, 1);
      for (const b of g.particles) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 520 * dt; b.life -= dt; }
      g.particles = g.particles.filter(b => b.life > 0);
      return;
    }
    if (respawn > 0) {
      respawn -= dt;
      if (respawn <= 0) {
        reset(g.phase === 'boss' ? 'boss' : 'manual', g);
        g.cache = Math.max(35, g.cache);
      }
      return;
    }
    for (const name of ['guard', 'inv', 'stun', 'hurt', 'burst', 'evade', 'slash', 'castPose']) p[name] = Math.max(0, p[name] - dt);
    p.land = Math.max(0, p.land - 60 * dt);
    p.recoil = Math.max(0, p.recoil - 50 * dt);
    for (const name of ['noticeTime', 'cool', 'frozen', 'shake']) g[name] = Math.max(0, g[name] - dt);
    const dec = x => Math.max(0, x - dt);
    comboTime = dec(comboTime); cooldown = dec(cooldown); cure = dec(cure);
    releaseAfter = dec(releaseAfter); grace = dec(grace); jumpQueue = dec(jumpQueue);
    p.px = p.x; p.py = p.y;
    if (!g.frozen) { g.video += dt; g.slide = Math.max(0, g.slide - dt / .36); }
    if (g.next > 1) beat = 0;
    else if (!g.frozen && g.next <= 1 - beat / 3 && beat < 3) { tone(520 + beat * 144, 840, .042); beat++; }

    build(); scene.tick(g, dt);
    if (!p.hp) return;
    finishChanges(); move(dt);

    // Smooth vertical camera follow centered on player
    if (g.worldH > 660) {
      const targetCam = p.y < 120 ? 0 : clamp(p.y - 395, 0, g.worldH - 660);
      g.camY += (targetCam - g.camY) * Math.min(1, dt * 9);
    } else {
      g.camY = 0;
    }

    if (!buffer.tick(dt,()=>cooldown<=0&&p.stun<=0)) {
      if (keys.has('blade')) attack(false);
      else if (keys.has('wave')) attack(true);
    }

    const blocks = g.phase === 'boss' && g.theme === 'chat' && !g.frozen ? scene.status(g).chat.filter(m => !m.safe && !m.warning) : [];
    for (const b of g.bullets.slice()) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (!b.ultimate && blocks.some(m => b.x >= m.x && b.x <= m.x + m.width && b.y >= m.y && b.y <= m.y + 32)) {
        b.used = true; fx(b.x, b.y, '#ff6283', 6); continue;
      }
      for (const button of g.buttons) {
        if (button.fixed || !/^(core$|patrol|core-fan-|drink-)/.test(button.id) || !inside(button, b.x, b.y, 6) || b.hits.has(button.id)) continue;
        b.hits.add(button.id); strike(button, b.ultimate ? 'ultimate' : 'wave');
        if (!b.ultimate) { b.used = true; break; }
      }
    }
    g.bullets = g.bullets.filter(b => !b.used && b.x >= 0 && b.x <= 1280 && b.y > 0 && b.y < g.worldH);
    for (const b of g.particles) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 550 * dt; }
    for (const list of [g.trails, g.particles, g.impacts, g.rings, g.ghosts]) {
      for (let i = list.length - 1; i >= 0; i--) if ((list[i].life -= dt) <= 0) list.splice(i, 1);
    }
    arenaRig.step(p, g.time);
  }

  if (prior?.phase === 'boss' || prior?.checkpoint) reset(prior.phase === 'boss' ? 'boss' : 'manual', prior);
  else { arenaRig.init(p); arenaRig.step(p, 0); build(); }
  return g;
}
