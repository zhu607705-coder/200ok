'use strict';
// Level 1: 今日头疼 (touteng.example)
// The 24th headline reveals a short arena on the same site.
// Zero unlocked skills at start (single jump + 4-way slash + Pogo + F5 cache heal).
// Defeating Top 1 "[爆]" core unlocks Double Jump, letting the player leap to the pinned car link -> 懂车王.
function createToutiao(image) {
  const WHITE = '#ffffff', INK = '#222222', GREY = '#868b94', RED = '#f04142', BLUE = '#1a73e8', DANGER = '#ff1e56';
  const STORAGE_DJ = '200ok.plugin.double-jump.v1';
  const keys = new Set();
  const buffer = attackBuffer();

  // The arena entrance also serves as the respawn point.
  const p = {
    id: 1, x: 86, y: 560, px: 86, py: 560, on: 'left-step', vx: 0, vy: 0, face: 1,
    hp: 6, max: 6, guard: 0, inv: 0, dive: false, evade: 0, burst: 0,
    attackAge: 1, slash: 0, slashDur: .22, slashStyle: 'slash1', castPose: 0,
    hurt: 0, land: 0, brake: 0, stun: 0, lock: 0, recoil: 0,
    jumps: 1, maxJumps: 1, coyote: 0, drop: 0,
  };

  let hitstop = 0, jumpQueue = 0, cooldown = 0, waveCD = 0, swingCount = 0, comboHits = 0, comboTimer = 0;
  const wavePeriod=.36, healCost=33;
  let waveAim=null,waveQueue=0,casts=0;
  let slashDir = { x: 1, y: 0 }, hitThisSwing = new Set(), respawn = 0;

  // A single layout drives the feed, landing edges, patrol limits and click targets.
  const entry={id:'left-step',x:26,y:560,w:120,h:38};
  const exitCard={id:'pinned-exit',x:174,y:132,w:520,h:54};
  const bridgeCard={id:'bridge-1',x:174,y:504,baseW:252,fullW:390,h:88,open:0,expanded:false,
    title:'冬日熊猫爬树引热议',meta:'山野影像 · 630评论',pic:'pic0.jpg'};
  const bridge2Card={id:'bridge-2',x:446,y:380,baseW:278,fullW:444,h:68,open:0,expanded:false,
    title:'百年铁路桥下的冬日市集',meta:'城市画报 · 35评论',pic:'pic4.jpg'};
  const coast={id:'mid-left',x:174,y:380,w:256,h:68,title:'海边小镇亮起万家灯火',meta:'光影笔记 · 92评论',pic:'pic1.jpg'};
  const summit={id:'upper-mid',x:174,y:256,w:550,h:72,title:'冬日清晨，第一缕阳光染粉整条雪山山脊',meta:'远山来信 · 104评论',pic:'pic3.jpg'};
  const trend={id:'pre-rank',x:580,y:504,w:144,h:88,title:'冰原上的马群',meta:'自然观察 · 188评论'};
  const stories=[summit,coast,bridge2Card,bridgeCard,trend];
  const rumorWall={id:'rumor-top',x:740,y:256,w:150,h:368,hp:2,maxHp:2,alive:true,flash:0,shotCD:2.2};
  const rankRows=[
    ['全网崩溃的源头竟在这里','爆',DANGER],
    ['两只大熊猫爬树谁也不让路','热',RED],
    ['开往冬天的雪国列车','新','#ff9030'],
    ['雪山日出，整条山脊染成粉色'],
    ['冰岛马如何度过漫长冬季'],
  ].map(([title,tag,tagColor],i)=>({title,tag,tagColor,id:'rank-'+(i+1),rank:i+1,x:926,y:200+70*i,w:310,h:35}));

  const mobs=[];
  const cardWidth=card=>card.w??(card.baseW+(card.fullW-card.baseW)*card.open);
  const patrols=[
    ['shout',bridgeCard,76],['echo',bridge2Card,76],['beetle',coast,70],['spin',summit,97],
    ['pop',trend,62],['slash',rankRows[3],104],['army',rankRows[1],92],['ad',rankRows[4],57]
  ];
  const firePatterns={
    shout:['!',[0],3.6],echo:['"',[0,.18],4.2],
    army:['@',[-.25,0,.25],4.7],pop:['x',[-.16,.16],4.1],
  };
  let nextMob=0;
  function spawnMob(slot,delay=0){
    const [mark,card,speed]=patrols[slot],{x,y}=card;
    const hp=['shout','echo','beetle'].includes(mark)?3:2;
    const maxX=x+cardWidth(card)-24;
    const start=slot<2?maxX-14:x+(maxX-x)*(.35+slot%3*.25);
    mobs.push({id:++nextMob,slot,mark,x:start,y,baseY:y,speed,card,
      minX:x+24,maxX,hp,maxHp:hp,vx:-speed,face:-1,flash:0,hurt:0,
      enter:delay,fire:1.15+slot*.39,aim:null});
  }
  function reinforce(){
    const vacant=patrols.map((_,i)=>i).filter(i=>!mobs.some(m=>m.slot===i));
    for(const [j,slot] of vacant.slice(0,2).entries())spawnMob(slot,.66+j*.24);
  }
  function updateMob(m,dt){
    m.maxX=m.card.x+cardWidth(m.card)-24;
    if(m.enter>0){
      m.enter=Math.max(0,m.enter-dt);
      if(!m.enter)fx(m.x,m.y-16,DANGER,8);
      return;
    }
    m.flash=Math.max(0,m.flash-dt);
    m.hurt=Math.max(0,m.hurt-dt);
    if(m.hurt>0)m.vx*=.86;
    else{
      if(m.x<=m.minX)m.face=1;
      else if(m.x>=m.maxX)m.face=-1;
      m.vx=m.face*m.speed;
      if(m.mark==='spin'&&(g.t%2.65)>1.1&&(g.t%2.65)<1.58)m.vx=0;
      if(m.mark==='slash'&&(g.t%2.65)> .98&&(g.t%2.65)<1.33)m.vx*=2.25;
    }
    m.x=clamp(m.x+m.vx*dt,m.minX,m.maxX);
    if(m.mark==='pop'||m.mark==='ad')m.y=m.baseY-6-6*Math.sin(3*g.t+m.slot);
    if(Math.abs(p.x-m.x)<22&&Math.abs(p.y-m.y-6)<26){
      hit(1,(Math.sign(p.x-m.x)||1)*260,-240);
    }
    const pattern=firePatterns[m.mark];
    if(!pattern||core.stagger>0||(!core.engaged&&p.x<150))return;
    const distance=Math.hypot(p.x-m.x,p.y-m.y-8);
    if(!m.aim&&(distance>610||distance<92))return;
    const [glyph,spread,period]=pattern;
    m.fire-=dt;
    if(m.fire<=.50&&!m.aim)m.aim={x:p.x,y:p.y-30};
    if(m.hurt>0&&m.aim){m.aim=null;m.fire=1.25;return}
    if(m.fire>0)return;
    const angle=Math.atan2(m.aim.y-m.y+22,m.aim.x-m.x);
    if(g.bullets.filter(b=>b.owner==='e').length<14){
      for(const offset of spread){
        const a=angle+offset,speed=core.hp>7?226:277;
        g.bullets.push({owner:'e',glyph,x:m.x,y:m.y-22,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
          r:7,life:3.2,damage:1,ink:'#cb263b'});
      }
      tone(460,285,.06);
    }
    m.aim=null;m.fire=period;
  }

  // Top 1 Core state machine: idle -> warn -> banner -> (summon every 2 cycles) -> stagger
  const core = {
    x: 1086, y: 162, w: 238, h: 46, hp: 15, maxHp: 15, alive: true,
    flash: 0, stagger: 0, staggeredOnce: false, state: 'idle', timer: .74, cycles: 0, lanes: [],
    engaged: false,
  };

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
    leave() { g.release(); },
    aimWave(point){waveAim=point;},
    get buffered(){return buffer.armed},
    release() { keys.clear(); waveAim=null;waveQueue=0; jumpQueue = 0; lastTap = null; buffer.clear(); },
    status() {
      return {
        phase: g.phase, bridge1: bridgeCard.expanded, bridge2: bridge2Card.expanded,
        rumorAlive: rumorWall.alive, coreHp: core.hp, doubleJump: g.doubleJump,
        mobs: mobs.length, cache: Math.round(g.cache),
        wave:{casts,cooldown:waveCD,held:keys.has('wave')},
        enemies:mobs.map(({id,mark,x,y,hp,enter})=>({id,mark,x,y,hp,enter})),
        barrage:{cycle:core.cycles,warnings:core.lanes,banners:g.banners,phase:core.state},
      };
    },
    act, point, update, draw,
  };

  let lastTap = null;
  function initLevel() {
    mobs.length = 0;
    for(let slot=0;slot<patrols.length;slot++)spawnMob(slot,slot<2?0:.1*slot);
    g.tip(navigator.maxTouchPoints?'展开全文搭桥，点两次 × 清障。按住弧光拖动瞄准':'展开全文搭桥，点两次 × 清障。按住右键瞄准连发', 3.4);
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
    p.slash=p.castPose=0;buffer.clear();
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
    // Safe floor
    g.platform('floor', 0, 624, 1280, 36);

    for(const card of [entry,exitCard,...stories,...rankRows]){
      g.platform(card.id,card.x,card.y,cardWidth(card),8);
    }
    for(const [index,card] of [bridgeCard,bridge2Card].entries()){
      if(!card.expanded)g.button('expand-'+(index+1),card.x+card.baseW-94,card.y+card.h-32,88,28,()=>expandCard(card));
    }

    // Rumor wall blocks right passage until its red "×" is broken
    if (rumorWall.alive) {
      g.platform('rumor-top', rumorWall.x, rumorWall.y, rumorWall.w, rumorWall.h, { wall: true });
      g.button('reduce',rumorWall.x+12,rumorWall.y+265,rumorWall.w-24,34,()=>damageRumor(1));
      g.button('popup-mark', rumorWall.x + 37, rumorWall.y + 34, 76, 70, () => damageRumor(1));
      g.button('rumor-x', rumorWall.x + rumorWall.w - 38, rumorWall.y + 4, 34, 34, () => damageRumor(1));
    }

    // Clickable pinned exit link once unlocked
    if (g.phase === 'rest') {
      g.button('exit-link', exitCard.x, exitCard.y, exitCard.w, exitCard.h, () => tryExitLink());
    }
  }

  function expandCard(card) {
    if (card.expanded) return;
    card.expanded = true;card.expandedAt=g.t;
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
    rumorWall.lastHit=g.t;
    rumorWall.flash = .16;
    const broken = rumorWall.hp <= 0;
    hitstop = broken ? .105 : .058;
    g.shake = broken ? .16 : .09;
    hitCrunch(broken);
    applyHitRecoil(rumorWall.x + rumorWall.w / 2, broken);
    spawnImpact(rumorWall.x + rumorWall.w - 20, rumorWall.y + 24, DANGER, broken);
    fx(rumorWall.x + rumorWall.w - 20, rumorWall.y + 20, DANGER, broken ? 30 : 16, p.face, -.25);
    gainCache(14);
    if (!broken) g.tip('推荐仍在刷新，再点一次 ×', 1.4);
    if (broken) {
      rumorWall.alive = false;
      scatterMark('pop',rumorWall.x+rumorWall.w/2,rumorWall.y+78);
      tone(640, 1080, .16, .03);
      g.tip('已减少此类推荐。沿右侧热榜向上，击破榜首。', 2.4);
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
      core.stagger = 1.25;
      core.state = 'stagger';
      hitstop = .11; g.shake = .17;
      spawnImpact(core.x, core.y, '#ff9030', true);
      clearBarrage();
      g.tip('热榜核心过热瘫痪！快趁机输出或按 F5 回血！', 2.2);
      tone(320, 110, .22);
    }

    if (dead) {
      core.alive = false;
      g.phase = 'rest';
      core.state='cleared';rumorWall.alive=false;
      clearBarrage();
      g.bullets = [];
      mobs.length = 0;
      // Unlock Double Jump immediately!
      g.doubleJump = true;
      p.maxJumps = 2;
      p.jumps = 2;
      try { localStorage.setItem(STORAGE_DJ, '1'); } catch {}
      if (typeof openedLevels !== 'undefined') openedLevels.unlock('toutiao');
      tone(587, 880, .18, .05); tone(880, 1174, .25, .18);
      g.tip('已解锁移动插件「二段跳」！用二段跳飞上顶部置顶汽车卡跳转懂车王！', 5.0);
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

  function doSlash(aim,up,down,face) {
    if (cooldown > 1e-6 || p.stun > 1e-6 || respawn > 0) return;
    p.castPose=0;
    p.face=face;
    spawnGhost(.15);
    if (down && p.on === null) {
      // Commit to the dive. Overlap alone must never launch us upwards.
      p.dive = true;
      p.burst=0;p.vy=Math.max(p.vy,720);
      cooldown = .28;
      p.slash = .22; p.slashDur = .22; p.slashStyle = 'slashDown';
      p.attackAge = 0;
      slashDir = { x: 0, y: 1 };
      hitThisSwing.clear();
      tone(580, 180, .09);
      return;
    }
    p.dive=false;
    if (aim) {
      const dx = aim.x - p.x;
      if (Math.abs(dx) > 6) p.face = Math.sign(dx);
    }
    if (up) {
      slashDir = { x: 0, y: -1 };
      p.slashStyle = 'slashUp';
      tone(520, 860, .085);
    } else {
      slashDir = { x: p.face, y: 0 };
      if(g.t-(p.lastSlash??-1)>.6)swingCount=0;
      swingCount++;p.lastSlash=g.t;
      p.slashStyle = swingCount % 2 === 1 ? 'slash1' : 'slash2';
      // Crisp forward combat lunge
      if (p.on !== null && !jumpQueue) p.vx = p.face * Math.max(144,p.vx*p.face);
      tone(p.slashStyle === 'slash1' ? 680 : 790, 175, .085);
    }
    cooldown = .29;
    p.slash = .22; p.slashDur = .22;
    p.attackAge = 0;
    hitThisSwing.clear();
  }

  function requestCut(aim){
    const up=keys.has('up'),down=keys.has('down');
    const face=+keys.has('right')-keys.has('left')||p.face;
    buffer.press(Math.max(cooldown,p.stun,p.burst),()=>doSlash(aim,up,down,face));
  }

  function doWave(aim) {
    if (waveCD > 1e-6 || p.stun > 0 || respawn > 0 || p.dive) return;
    // Ordinary waves use time only. Cache is preserved for healing.
    waveCD=wavePeriod;waveQueue=0;casts++;
    p.castPose = .22;
    spawnGhost(.14);
    const tx = aim ? aim.x : p.x + p.face * 360;
    const ty = aim ? aim.y : p.y - 30 + (keys.has('up') ? -240 : keys.has('down') ? 180 : 0);
    const ang = Math.atan2(ty - (p.y - 30), tx - p.x);
    p.face = Math.cos(ang) >= 0 ? 1 : -1;
    p.vx -= p.face * 110; p.recoil = 6;
    const bullet={
      owner:'p', x:p.x+Math.cos(ang)*16, y:p.y-30+Math.sin(ang)*16,
      vx:Math.cos(ang)*780,vy:Math.sin(ang)*780,
      damage:1,r:9,life:1.8,ink:'#007e96',
    };
    g.bullets.push(bullet);
    // Keep a trace even when the projectile hits at point-blank range.
    g.bladeEffects?.begin(bullet);
    fx(p.x + p.face * 16, p.y - 30, '#00b8d4', 10, Math.cos(ang), Math.sin(ang));
    tone(360, 920, .1);
  }

  function doHeal() {
    if (p.hp >= p.max || g.cache < healCost || p.on === null || respawn > 0) {
      if (g.cache < healCost) g.tip('缓存不足，攒满一格可恢复一颗心', 1.4);
      return;
    }
    g.cache -= healCost;
    p.hp = Math.min(p.max, p.hp + 1);
    fx(p.x, p.y - 28, '#22c55e', 18);
    tone(520, 960, .16);
    g.tip('消耗 '+healCost+' 缓存，生命 +1', 1.3);
  }

  function act(key, on = true, aim) {
    if (!on) { keys.delete(key); return; }
    if(key==='plunge'){
      if(!p.on)buffer.press(Math.max(cooldown,p.stun,p.burst),()=>{if(!p.on)doSlash(null,false,true,p.face)});
      else if(p.on!=='floor'){p.on=null;p.drop=.18;p.vy=180}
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
    if (horizontal || key === 'up' || key === 'down' || key==='blade') keys.add(key);
    if (key === 'jump') {
      if (keys.has('down') && p.on && p.on !== 'floor') {
        p.on = null; p.drop = .18; p.vy = 180;
      } else {
        jumpQueue = .12;
      }
    }
    if (key === 'down' && p.on === null) {
      // Allow S + blade or direct air down-slash
      if (keys.has('blade')) requestCut(aim);
    }
    if (key === 'blade') requestCut(aim);
    if (key==='wave' && !respawn) {
      keys.add(key);waveAim=aim;waveQueue=.14;doWave(waveAim);
    }
    if (key === 'heal') doHeal();
    if (key === 'use') tryExitLink();
  }

  function point(x, y) {
    const button = g.buttons.find(b=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h);
    if (!button) return false;
    if (!respawn) button.handler();
    return true;
  }

  function resolveSlash() {
    if (!p.dive && (p.slash <= 0 || p.attackAge < .025 || p.attackAge > .12)) return;
    const extra=iaido.bonus(p)*24;
    const hx = p.x + slashDir.x * (46+extra);
    const hy = p.y - 30 + slashDir.y * 42;
    const rx = p.dive?24:slashDir.y !== 0 ? 44 : 54+extra;
    const ry = p.dive?17:slashDir.y !== 0 ? 52 : 38;

    const overlaps = (bx, by, bw, bh) =>
      hx + rx >= bx && hx - rx <= bx + bw && hy + ry >= by && hy - ry <= by + bh;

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
      if (m.enter>0 || hitThisSwing.has(m.id)) continue;
      if (overlaps(m.x - 24, m.y - 44, 48, 46)) {
        hitThisSwing.add(m.id);
        m.hp -= iaido.bonus(p)===1?2:1;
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
        if (killed) removeMob(i);
      }
    }

    // 4. Shocking-title Banners (can be down-slashed to Pogo bounce high!)
    for (const b of g.banners) {
      if (b.delay>0 || b.broken || hitThisSwing.has(b.id)) continue;
      if(!slashDir.y && overlaps(b.x,b.y,b.w,b.h)){
        b.broken=true;
        hitThisSwing.add(b.id);
        scatterMark('slash',hx,b.y+12);
        gainCache(6);hitCrunch();hitstop=.035;
        continue;
      }
      if (slashDir.y > 0 && overlaps(b.x - 6, b.y - 10, b.w + 12, b.h + 16)) {
        hitThisSwing.add(b.id);
        pogoBounce();
        hitstop = .045;
        g.shake = .07;
        hitCrunch(false);
        spawnImpact(p.x, b.y, '#ff9030', false);
        gainCache(8);
        scatterMark('slash',p.x,b.y);
      }
    }

    // 5. Rumor bubbles (slash to destroy for cache!)
    for (let i = g.bullets.length - 1; i >= 0; i--) {
      const b = g.bullets[i];
      if (b.owner !== 'e') continue;
      if (overlaps(b.x - b.r - 6, b.y - b.r - 6, (b.r + 6) * 2, (b.r + 6) * 2)) {
        g.bullets.splice(i, 1);
        gainCache(8);
        scatterMark(b.glyph?'shout':'spin',b.x,b.y);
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
    if(!p.dive)return;
    p.impactPose='slashDown';
    spawnGhost(.16);
    p.vy = -700;
    p.on = null;
    p.dive = false;
    p.slash = 0;
    cooldown=Math.min(cooldown,.10);
    p.jumps = Math.max(p.jumps, p.maxJumps - 1);
    p.inv = Math.max(p.inv, .14); // Same-frame contact immunity on successful Pogo!
  }

  const headlines=['爆料正在刷屏','限时热搜插播','评论区已失控','谁又点了转发','刚刚又上榜了'];
  const lanes=[...rankRows.map(r=>r.y-30),594];
  function warnBarrage(){
    // Freeze the target row on the tell. Leave the neighbouring row free.
    const target=lanes.reduce((best,y,i)=>Math.abs(y+30-p.y)<Math.abs(lanes[best]+30-p.y)?i:best,0);
    const fast=core.hp<=7,side=core.cycles%2?1:-1;
    const rows=[target,(target+2)%6];
    if(fast)rows.push((target+4)%6);
    core.lanes=rows.map((row,i)=>({
      y:lanes[row],dir:i===1?-side:side,delay:i*.21,
      speed:(fast?415:333)+(i%2?-28:28),text:headlines[(core.cycles+i)%headlines.length],
    }));
    core.state='warn';core.timer=fast ? .52 : .7;
    tone(440,620,.12);
  }
  function clearBarrage(){
    core.lanes=[];g.banners=[];
    g.bullets=g.bullets.filter(b=>b.owner==='p');
    for(const m of mobs){m.aim=null;m.fire=Math.max(.8,m.fire)}
  }
  function updateCore(dt) {
    if(!core.alive)return;
    core.flash=Math.max(0,core.flash-dt);
    if(!core.engaged&&(p.x>740||!rumorWall.alive))core.engaged=true;
    if(!core.engaged)return;
    if(core.stagger>0){
      core.stagger=Math.max(0,core.stagger-dt);
      if(!core.stagger){core.state='idle';core.timer=.22}
      return;
    }
    core.timer-=dt;
    if(core.timer>0)return;
    if(core.state==='idle'){warnBarrage();return}
    const w=147;
    for(const lane of core.lanes){
      g.banners.push({...lane,id:Math.random(),x:lane.dir<0?1280:-w,w,h:25,vx:lane.dir*lane.speed});
    }
    tone(330,155,.12);
    core.cycles++;
    if(core.cycles%2===0)reinforce();
    core.state='idle';core.lanes=[];
    core.timer=core.hp<=7?1.05:1.55;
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
        p.x = entry.x+entry.w/2; p.y = entry.y; p.on = entry.id;
        clearBarrage();g.bullets=[];
        core.timer=1.3;core.state='idle';core.stagger=0;
        g.tip('已恢复连接！回到左侧起点继续挑战', 1.8);
      }
      return;
    }

    // Smooth card expansions
    if (bridgeCard.expanded) bridgeCard.open = Math.min(1, bridgeCard.open + dt * 4.4);
    if (bridge2Card.expanded) bridge2Card.open = Math.min(1, bridge2Card.open + dt * 4.4);
    rumorWall.flash = Math.max(0, rumorWall.flash - dt);

    // Rumor wall spits slow rumor bubbles
    if (rumorWall.alive && core.alive) {
      rumorWall.shotCD -= dt;
      if (rumorWall.shotCD <= 0) {
        rumorWall.shotCD = 2.45;
        g.bullets.push({
          owner: 'e', x: rumorWall.x - 10, y: rumorWall.y + 84,
          vx: -145, vy: 0, damage: 1, r: 12, life: 4.5, ink: '#7d8594', mark: 'spin',
        });
      }
    }

    // Timers
    cooldown = Math.max(0, cooldown - dt);
    waveCD = Math.max(0, waveCD - dt);
    comboTimer = Math.max(0, comboTimer - dt);
    for (const k of ['inv', 'hurt', 'stun', 'burst', 'evade', 'slash', 'castPose', 'drop', 'coyote']) p[k] = Math.max(0, p[k] - dt);
    p.recoil = Math.max(0, p.recoil - dt * 50);
    p.attackAge += dt;
    p.brake = Math.max(0, p.brake - dt * 60);
    p.land = Math.max(0, p.land - dt * 60);
    p.px = p.x; p.py = p.y;

    build();
    if(keys.has('wave')||waveQueue>0)doWave(waveAim);
    waveQueue=Math.max(0,waveQueue-dt);
    buffer.tick(dt,()=>Math.max(cooldown,p.stun,p.burst)<=1e-6);

    // Player movement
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
          p.vy = -745; p.on = null; p.coyote = 0; p.jumps = p.maxJumps - 1; p.dive = false; jumpQueue = 0;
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
    p.x = clamp(p.x + p.vx * dt, 24, 1256);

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
      if(p.dive)p.slash=0;
      if (p.on === null && p.vy > 220) { p.land = 7; fx(p.x, landed.y, '#007e96', 5); }
      p.on = landed.id; p.y = landed.y; p.vy = 0; p.dive = false; p.jumps = p.maxJumps; p.coyote = 0;
    } else {
      if (p.on !== null) { p.coyote = .09; p.jumps = p.maxJumps - 1; }
      p.on = null;
    }

    // Slash hit detection
    resolveSlash();

    for(const m of mobs)updateMob(m,dt);

    // Update Top 1 Core & Banners
    updateCore(dt);
    g.banners = g.banners.filter(b => {
      if(b.broken)return false;
      if(b.delay>0){b.delay-=dt;return true}
      b.x += b.vx * dt;
      if (b.x + b.w < 0 || b.x > 1280) return false;
      if (p.x + 12 > b.x && p.x - 12 < b.x + b.w && p.y - 8 > b.y && p.y - 44 < b.y + b.h) {
        hit(1, b.dir*215, -230);
      }
      return true;
    });

    for(let i=0;i<g.banners.length;i++){
      const a=g.banners[i];
      if(a.broken||a.delay>0)continue;
      for(const b of g.banners.slice(i+1)){
        if(b.broken||b.delay>0||a.y!==b.y||a.dir===b.dir)continue;
        if(a.x+a.w>=b.x&&b.x+b.w>=a.x){
          a.broken=b.broken=true;
          fx(Math.max(a.x,b.x),a.y+12,'#c6293c',10);
          break;
        }
      }
    }

    // Update projectiles
    // Core hits may clear the field during iteration. Filter the survivors
    // after collision resolution so discarded enemy shots cannot reappear.
    const wasAlive=core.alive;
    const survivors = g.bullets.filter(b => {
      if((wasAlive&&!core.alive)||(b.owner==='e'&&core.stagger>0))return false;
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.x < 0 || b.x > 1280 || b.y < 0 || b.y > 650 || b.life <= 0) return false;
      if (b.owner === 'p') {
        const banner=g.banners.find(a=>!a.broken&&a.delay<=0&&b.x>a.x-b.r&&b.x<a.x+a.w+b.r&&b.y>a.y-b.r&&b.y<a.y+a.h+b.r);
        if(banner){
          banner.broken=true;scatterMark('slash',b.x,b.y);
          return false;
        }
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
          if (!m.enter && Math.abs(b.x - m.x) < 26 && Math.abs(b.y - (m.y - 22)) < 26) {
            m.hp -= b.damage; m.flash = .12; m.hurt = .12;
            fx(m.x, m.y - 22, DANGER, 10); tone(540, 340, .06);
            if (m.hp <= 0) { fx(m.x, m.y - 22, RED, 18); removeMob(i); }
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

    g.bullets=wasAlive&&!core.alive?[]:
      core.stagger>0?survivors.filter(b=>b.owner==='p'):survivors;
    g.banners=g.banners.filter(b=>!b.broken);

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

  function removeMob(index) {
    const m=mobs[index];
    scatterMark(m.mark,m.x,m.y-24);
    mobs.splice(index,1);
  }

  function scatterMark(id,x,y) {
    const marks=headlineMarks.symbols[id]||(id==='ad'?'x!^v':'#@%+');
    for(let i=0;i<16;i++){
      const angle=i*2.4;
      g.particles.push({
        x:x+Math.cos(angle)*8,y:y+Math.sin(angle)*12,
        vx:Math.cos(angle)*(52+(i%4)*29),vy:Math.sin(angle)*92-92,
        life:.23+(i%5)*.05,mark:marks[i%marks.length],ink:['#cb263b','#232934','#64717b'][i%3]
      });
    }
  }

  function edge(card,color='#94a1b4'){
    const underfoot=p.on===card.id;
    line(card.x+5,card.y,card.x+cardWidth(card)-5,card.y,underfoot?'#007e96':color,underfoot?3:2);
  }
 function bridgeEffect(card,w){
   if(!card.baseW)return;
   const {x,y,fullW,h,open}=card,t=combatMotion.matches?0:g.t;
   const edge=x+w,end=x+fullW;
   c.save();
   if(!card.expanded){
     const bx=edge-94,by=y+h-30;
     box(bx,by,84,24,5,'#1266db');label('展开全文 ›',bx+42,by+12,13,'#fff','center',700);
     c.setLineDash([4,5]);line(edge-2,y,end-5,y,'#3888e0',1.6);c.setLineDash([]);
     for(let i=0;i<3;i++){
       const d=edge+17+i*16;
       c.globalAlpha=.5+.5*Math.sin(t*5-i*.9)**2;
       path('M'+d+' '+(y+13)+'l6 5 -6 5',null,BLUE,2.6);
     }
     c.globalAlpha=1;
     line(end-3,y-4,end-3,y+5,BLUE,2);
   }else{
     const age=g.t-card.expandedAt;
     if(age<1.15){
       if(open<1&&!combatMotion.matches){
         c.save();c.beginPath();c.rect(x+card.baseW,y,w-card.baseW,h);c.clip();
         for(let i=0;i<5;i++){
           const dx=edge-i*15;
           path('M'+dx+' '+y+'l-8 '+(h/2)+' 8 '+(h/2)+'h-15l-8 '+(-h/2)+' 8 '+(-h/2)+'Z',i%2?'#1b6cf146':'#b3e8ff57');
         }
         c.restore();
       }
       c.globalAlpha=clamp((1.15-age)*2.4,0,1);
       const g0=c.createLinearGradient(x,y,edge,y);
       g0.addColorStop(0,'#9addff00');g0.addColorStop(1,'#70d5ff93');
       box(x,y,w,9,4,g0);
       line(x+4,y,edge-4,y,'#007b84',4);
       if(open<1){
         box(edge-6,y-4,6,h+5,3,BLUE);
         for(let i=0;i<Math.floor(h/12);i++)label('›',edge+9+i%2*8,y+10+i*12,15,BLUE,'center',800);
       }else{
         const k=clamp((age-.24)/.40,0,1);
         box(edge-29,y+8,22,22,11,'#007b84');
         label('✓',edge-18,y+19,15,'white','center',800);
         if(!combatMotion.matches)for(let i=0;i<12;i++){
           const a=i*.83,r=12+35*k;c.globalAlpha=(1-k)*.9;
           label('+·='[i%3],edge-6+Math.cos(a)*r,y+Math.sin(a)*r,13,'#007b84','center',700,mono);
         }
       }
     }
   }
   c.restore();
 }
  function drawArticle(card){
    const {x,y,h,pic,title,meta,expanded}=card,w=cardWidth(card);
    const extend=card.baseW&&!expanded;
    const showPic=pic&&!extend&&w>=240;
    const room=w-(showPic?108:25);
    box(x,y,w,h,8,WHITE,'#e0e4ea');
    edge(card,expanded?'#1a73e8':undefined);
    label(title,x+12,y+21,16,INK,'left',700,sans,room);
    label(meta,x+12,y+h-18,12,GREY,'left',450,sans,extend?w-115:room);
    if(showPic)image(pic,x+w-88,y+8,80,h-16,5);
    bridgeEffect(card,w);
  }

  // Each cache segment pays for one heal. Draw the meter below the number
  // so a partially filled segment never cuts through a glyph.
  function drawAbilityHud(x){
    c.save();
    c.translate(x,0);
    const teal='#007783';
    for(let i=0;i<p.max;i++){
      label('♥',10+i*21,43,19,i<p.hp?RED:'#d6dae0','center',700);
    }

    box(138,23,144,40,12,'#edf8f7','#bfdedb');
    at(160,43,1,()=>{
      path('M-3-9V-11H3V-9',null,teal,2);
      box(-9,-8,18,18,4,teal);
      path('M-4 1H4 M0-3V5',null,WHITE,2.6);
    });
    label('缓存 '+Math.round(g.cache),179,38.5,14,'#005c67','left',700);
    if(g.touch){
      label('回血',260,38.5,11,teal,'center',650);
    }else{
      box(248,30,24,16,4,WHITE,'#b2d6d4');
      label('F5',260,38.5,11,teal,'center',750,mono);
    }
    for(let i=0;i<3;i++){
      const x=180+32*i, fill=clamp(g.cache/healCost-i,0,1);
      box(x,51,28,4,2,'#cddfe0');
      if(fill>0)box(x,51,28*fill,4,2,fill===1?teal:'#6ababa');
    }

    const jumping=g.doubleJump;
    const left=p.on!==null?p.maxJumps:p.jumps;
    const empty=jumping?'#b4cae7':'#cddfe0';
    box(292,23,114,40,12,jumping?'#eef5ff':'#edf8f7',jumping?'#bcd5fc':'#bfdedb');
    at(313,43,1,()=>{
      if(jumping){
        // The upper chevron represents the second, airborne jump.
        path('M-7-3L0-10 7-3',null,left>0?BLUE:empty,3);
        path('M-7 5L0-2 7 5',null,left>1?BLUE:empty,3);
        line(-8,10,8,10,BLUE,2);
      }else{
        path('M-8-10Q10 0-8 10Q1 0-8-10Z',teal);
        path('M1-9Q14 0 1 9',null,teal,2.3);
      }
    });
    label(jumping?'二段跳':waveCD<=1e-6?'剑波就绪':'剑波冷却',363,38.5,14,jumping?'#1559b7':'#005c67','center',700);
    if(jumping){
      for(let i=0;i<2;i++)box(334+31*i,51,27,4,2,i<left?BLUE:empty);
    }else{
      box(334,51,58,4,2,empty);
      box(334,51,58*clamp(1-waveCD/wavePeriod,0,1),4,2,teal);
    }
    c.restore();
  }

  function draw() {
    // Clean white webpage backdrop
    box(0, 0, 1280, 660, 0, '#f8f9fa');

    // 1. Toutiao Brand Header (top 86px)
    box(0, 0, 1280, 86, 0, WHITE);
    line(0, 86, 1280, 86, '#e8eaed', 1.5);
    box(24, 21, 136, 44, 8, RED);
    label('今日头疼', 92, 43.5, 22, WHITE, 'center', 800);
    // Keep the live health readout outside of the jumping and banner lanes.
    const heat=core.stagger>0?'#d95a10':DANGER;
    if(core.alive){
      label(core.stagger?'核心过热':'热榜核心',192,34,14,heat,'left',750);
      label(core.hp+' / '+core.maxHp,390,34,13,heat,'right',750,mono);
      for(let j=0;j<core.maxHp;j++)box(192+j*13.35,51,11,5,1.5,j<core.hp?heat:'#e5e9ef');
    }
    // On victory the jump starts above rank 1. Give the cleared core's space
    // to the player HUD once, keeping it steady for the entire jump.
    drawAbilityHud(g.doubleJump?178:850);
    const searchX=g.doubleJump?886:455;
    box(searchX,22,370,42,21,'#f4f5f7','#e0e3e8',1.2);
    icon('search',searchX+23,43,18,GREY);
    label('搜索你感兴趣的内容...',searchX+43,43.5,13.5,GREY,'left');
    box(searchX+300,26,66,34,17,RED);
    label('搜索',searchX+333,43.5,13,WHITE,'center',700);

    // Channels, article tops and ranking entries are the traversal route.
    box(16,102,140,506,10,WHITE,'#e3e6eb');
    ['推荐','热点','财经','科技','汽车','娱乐','体育','国际'].forEach((name,i)=>{
      const y=140+44*i;
      if(!i)box(26,y-18,120,36,7,'#fff1f0');
      label(name,86,y,16,i?INK:RED,'center',i?500:750);
    });
    box(entry.x,entry.y,entry.w,entry.h,6,'#f3f6fa');
    edge(entry);
    label('我的关注',86,579,14,'#536078','center',650);

    const unlocked=g.phase!=='live';
    const nearExit=isNearExitLink();
    box(exitCard.x,exitCard.y,exitCard.w,exitCard.h,8,unlocked?'#eaf3ff':WHITE,'#dbe0e7');
    edge(exitCard,unlocked?BLUE:'#8c9aad');
    box(186,148,42,23,5,RED);
    label('置顶',207,160,12,WHITE,'center',700);
    label('新能源实车 360° 深度评测',241,159,16,unlocked?BLUE:INK,'left',700);
    label(nearExit?'点击前往懂车王 ↗':unlocked?'二段跳上车 ↗':'击败榜首解锁',678,159,13,unlocked?BLUE:GREY,'right',600);
    for(const card of stories)drawArticle(card);

    // A promoted recommendation occupies the end of the second article.
    if(rumorWall.alive){
      const {x,y,w,h,hp,flash}=rumorWall;
      box(x,y,w,h,9,flash>0?'#ffe3e8':'#fff7f8','#f1b6bc');
      edge(rumorWall,DANGER);
      if(hp===1){
        path('M815 256l-8 21 10 9-20 25 5 9-23 16M817 286l19 6 9 15',null,'#e63855',2);
      }
      label('推广',x+13,y+22,13,'#ae535d','left',650);
      box(x+w-34,y+8,26,26,13,DANGER);
      label('×',x+w-21,y+21,18,WHITE,'center',800);
      headlineMarks.draw('pop',x+w/2,y+104,g.t,1,1.18,flash*5);
      label('这条消息又来了',x+w/2,y+126,15,INK,'center',700);
      label('已重复推送 99+ 次',x+w/2,y+151,12,GREY);
      line(x+13,y+175,x+w-13,y+175,'#f2d9db',1);
      label('剩余 '+hp+' / 2',x+w/2,y+213,14,DANGER,'center',700);
      for(let i=0;i<2;i++)box(x+24+53*i,y+232,48,5,2,i<hp?DANGER:'#ebd7da');
      box(x+12,y+265,w-24,34,6,WHITE,'#ea9fa8');
      label('减少此类推荐',x+w/2,y+282,13,'#bd173c','center',700);
      label('或挥刀击碎',x+w/2,y+325,12,GREY);
    }else{
      const elapsed=g.t-rumorWall.lastHit;
      if(elapsed<.49&&!combatMotion.matches){
        const u=elapsed/.49;
        c.save();c.globalAlpha=1-u;
        for(let i=0;i<8;i++)at(815+(i%2?1:-1)*(36+88*u),300+Math.floor(i/2)*85+u*u*72,1-u*.7,()=>{
          c.rotate((i%2?1:-1)*u*(1+i*.3));
          box(-34,-38,68,76,4,'#ffe9ec','#f14960');
          label(i%3?'×':'[ ]',0,0,25,'#bb193b','center',800,mono);
        });
        c.restore();
      }
      label('✓ 已减少此类推荐',815,286,13,'#087c75','center',600);
    }
    // 6. Right-Side Hot Rank Tower (TOP 5 -> TOP 1)
    box(914, 102, 344, 506, 10, WHITE, '#e6e8ec', 1.2);
    label('🔥 头疼热榜', 934, 128, 17, INK, 'left', 800);
    label(core.alive?'实时更新':'恢复正常', 1240, 128, 12, GREY, 'right', 500);
    line(926, 148, 1244, 148, '#eceef2', 1);

    for (const row of rankRows) {
      const isTop1 = row.rank === 1;
      const bg = isTop1 && core.alive ? (core.flash > 0 ? '#fff' : core.stagger > 0 ? '#fff7ed' : '#fff0f3') : '#f8f9fb';
      const bd = isTop1 && core.alive ? DANGER : '#dde2ea';
      box(row.x, row.y, row.w, row.h, 7, bg, bd, isTop1 && core.alive ? 2 : 1);
      edge(row, isTop1 && core.alive ? DANGER : undefined);
      const rColor = [RED, '#ff6b00', '#faa90e'][row.rank - 1] || GREY;
      label(String(row.rank), 944, row.y + row.h/2, 16, rColor, 'center', 800);
      label(isTop1 && !core.alive ? '热榜已净化 · 200 OK ✓' : row.title, 962, row.y + row.h/2, 13.5, isTop1 && !core.alive ? '#16a34a' : INK, 'left', isTop1 ? 700 : 500, sans, 232);
      if (row.tag && (!isTop1 || core.alive)) {
        box(1204, row.y + 8, 22, 20, 4, row.tagColor);
        label(row.tag, 1215, row.y + row.h/2, 11.5, WHITE, 'center', 700);
      }
    }

    const caption=core.alive?'热榜动态':'推荐已恢复';
    line(930,545,1242,545,'#e3e7ed',1);
    label(caption,934,572,14,INK,'left',700);
    label(core.alive?'活跃 '+mobs.length+'　·　推送 '+core.cycles+' 轮':'暂无异常',1236,572,13,GREY,'right',550);
    // Top 1 Core HP bar & telegraph
    if (core.alive) {
      const shake=core.state==='warn'?Math.sin(g.t*60)*2:0;
      const zone=core.x-core.w/2;
      line(zone,core.y+8,zone+core.w,core.y+8,'#f6c5ce',3);
      line(zone,core.y+8,zone+core.w*core.hp/core.maxHp,core.y+8,heat,3);
      label(core.stagger?'过热':core.state==='warn'?'!  即将推送  !':'爆款谣言',core.x+shake,core.y-7,14,heat,'center',800);
      for(const lane of core.lanes){
        const x=lane.dir>0?28:1252;
        c.save();c.setLineDash([9,8]);
        line(12,lane.y+12,1268,lane.y+12,'#d31e4080',1.8);
        c.restore();
        box(x-23,lane.y,46,25,5,'#b91b3e');
        label(lane.dir>0?'! >>':'<< !',x,lane.y+13,14,WHITE,'center',800,mono);
      }
    }

    // 7. A target line locks in before a shot, leaving time to move or interrupt.
    for (const m of mobs) {
      if(m.enter>0){
        c.save();c.globalAlpha=.55+.3*Math.cos(g.t*22);
        label('[ + ]',m.x,m.y-17,16,DANGER,'center',800,mono);
        c.restore();continue;
      }
      if(m.aim){
        c.save();c.setLineDash([3,6]);
        line(m.x,m.y-22,m.aim.x,m.aim.y,'#e32f527a',1.3);
        c.restore();
        label('+',m.aim.x,m.aim.y,17,DANGER,'center',850,mono);
      }
      const hurt=clamp(m.hurt*7,0,1);
      if(m.mark==='beetle')lessonRun.pests.bug(m.x,m.y,1.55,m.hp,g.t,m.face,m.flash>.08,hurt);
      else if(m.mark==='ad')lessonRun.pests.ad(m.x,m.y-25,1.1,g.t,m.flash>.08);
      else headlineMarks.draw(m.mark,m.x,m.y,g.t+(m.mark==='echo'?1.21:0),m.face,m.card.rank ? .76 : 1,hurt,m.flash>.08);
      if (m.hp===m.maxHp) continue;
      for (let i = 0; i < m.maxHp; i++) {
        dot(m.x - (m.maxHp - 1) * 5 + i * 10, m.y - (m.card.rank?36:m.mark==='shout'?58:49), 2.6, i < m.hp ? DANGER : '#d5dae0');
      }
    }

    // 8. Shocking-title Banners (can be jumped over OR Pogo'd!)
    for (const b of g.banners) {
      if(b.delay>0)continue;
      box(b.x, b.y, b.w, b.h, 6, '#fff1f4', DANGER, 2);
      headlineMarks.draw('slash',b.x+(b.dir<0?18:b.w-18),b.y+b.h-1,g.t,b.dir,.55);
      label(b.text, b.x + b.w / 2 - b.dir*15, b.y + b.h / 2 + .5, 12.5, DANGER, 'center', 700, sans, b.w - 45);
    }

    // 9. Safe page footer floor
    box(0, 624, 1280, 36, 0, '#eef1f5');
    line(0, 624, 1280, 624, '#cfd6e0', 2);
    label(g.touch?'摇杆移动 · 上箭头跳跃 · 空中点倒剑下劈 · 长按弧光拖动瞄准':'今日头疼 · A/D 移动 · Space 跳跃 · J/左键 挥砍（空中 S+J 下劈）· 按住右键 瞄准连发 · F5 消耗一格缓存回复一颗心', 24, 642, 12, '#5a6372', 'left', 500);

    // 10. Player character (shared v13 cloth cursor rig + upgraded crescent slash + impact crosses/rings/ghosts)
    drawFighters(g);

    // 11. Floating Guide / Feedback Banner
    if (g.noticeTime > 0 && g.notice) {
      const nw = Math.min(820, g.notice.length * 14 + 34);
      c.save(); c.globalAlpha = clamp(g.noticeTime * 3, 0, 1);
      box(540 - nw / 2, 192, nw, 28, 14, '#1b2434e8');
      label(g.notice, 540, 206.5, 12.5, WHITE, 'center', 600, sans, nw - 18);
      c.restore();
    }
  }

  initLevel();
  build();
  arenaRig.init(p);
  arenaRig.step(p, 0);
  return g;
}
