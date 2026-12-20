const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
const url = (name) => pathToFileURL(path.resolve(__dirname, '../..', name)).href;
async function test(browser, width, height, choice, entry) {
  const p = await browser.newPage({
    viewport: { width, height },
    locale: 'zh-CN',
    offline: true,
    hasTouch: width < 950,
    isMobile: width < 950,
  });
  p.setDefaultTimeout(3500);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  const shot = async (name) => {
    if (process.env.SHOTS)
      await p.screenshot({ path: path.join(process.env.SHOTS, `win-${width}-${name}.png`) });
  };
  await p.addInitScript((value) => {
    Math.random = () => value;
  }, choice);
  await p.goto(url(entry) + (entry === '重叠视窗.html' ? '' : '#doubao'));
  if (entry !== '重叠视窗.html') {
    await p.fill('.db-compose textarea', '保留这份草稿');
    await p.click('[data-action=split]');
  }
  await p.waitForSelector('.desk-gate');
  assert(await p.locator('.desk-modes').isHidden());
  assert.doesNotMatch(await p.innerText('.toolbar'), /寻找|断网|叠放|平铺|单页/);
  const gate = p.locator('.desk-gate');
  const hits = () =>
    gate.evaluate((b) => {
      const r = b.getBoundingClientRect(),
        hit = (x, y) => document.elementFromPoint(r.x + x * r.width, r.y + y * r.height);
      return [0.1, 0.5, 0.9].flatMap((x) =>
        [0.1, 0.5, 0.9].map((y) => hit(x, y)?.closest('.site-window')?.dataset.window),
      );
    });
  const key = await gate.evaluate((b) => b.closest('[data-window]').dataset.window);
  const layout = async () =>
    p.evaluate(() =>
      [...document.querySelectorAll('.site-window:not([hidden])')].map((el) => {
        const v = el.querySelector('.site-page'),
          r = el.getBoundingClientRect();
        return [
          el.dataset.window,
          ...[r.x, r.y, r.width, r.height].map(Math.round),
          v.scrollWidth - v.clientWidth,
          v.scrollHeight - v.clientHeight,
        ];
      }),
    );
  await p.waitForFunction(() => document.querySelector('.douyin video')?.readyState >= 2);
  await p.evaluate(() =>
    Promise.all(
      document
        .querySelector('.webviews')
        .getAnimations()
        .map((a) => a.finished),
    ),
  );
  for (const rect of await layout()) assert(rect[5] <= 1, 'horizontal overflow in ' + rect[0]);
  const checkDesktop=async()=>{
    assert.equal(await p.locator('.tabbar:visible,.toolbar:visible').count(),0);
    assert.equal((await p.locator('.webviews').boundingBox()).height,height);
  };
  await checkDesktop();await shot('stack');
  assert.deepEqual(await hits(), Array(9).fill('doubao'));
  assert.equal(await p.locator('.site-window:visible').count(), 3);
  const g = await gate.boundingBox();
  await p.mouse.click(g.x + g.width / 2, g.y + g.height / 2);
  assert(await p.locator('#sites').isVisible());
  assert.equal(await p.locator('.site-window.is-front').getAttribute('data-window'), 'doubao');
  const grip = p.locator('[data-window=doubao] .window-drag');
  const start = await grip.boundingBox();
  const x = start.x + 40,
    y = start.y + 15;
  if (width < 950) {
    const c = await p.context().newCDPSession(p);
    const touch = (type, y) =>
      c.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x, y }] : [] });
    await touch('touchStart', y);
    await touch('touchMove', y - 19);
    await touch('touchMove', y - 42);
    await touch('touchEnd');
  } else {
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + 75, y - 60, { steps: 8 });
    await p.mouse.up();
  }
  const moved = await grip.boundingBox();
  assert(moved.y < start.y - 15);
  const frame = p.locator('[data-window=doubao]');
  const corner = await frame.locator('.window-size').boundingBox();
  const before = await frame.boundingBox();
  await p.mouse.move(corner.x + 13, corner.y + 13);
  await p.mouse.down();
  await p.mouse.move(corner.x - 24, corner.y - 19, { steps: 4 });
  await p.mouse.up();
  const after = await frame.boundingBox();
  assert(after.width < before.width - 10 || after.height < before.height - 10);
  await grip.dblclick();
  assert(await p.locator('.tabbar').isVisible());
  assert.equal(await p.locator('#sites').getAttribute('data-layout'), 'single');
  assert.equal(await p.locator('.site-window:visible').count(), 1);
  await p.click('[data-action=split]');
  await frame.locator('[data-frame=min]').click();
  assert(await frame.isHidden());
  await p.click('.is-front .window-layout');
  await p.click('.desk-modes [data-key=doubao]');
  assert(await frame.isVisible());
  await p.click('.is-front .window-layout');
  assert(await p.locator('.desk-modes').isVisible());
  await p.keyboard.press('Escape');
  assert(await p.locator('.desk-modes').isHidden());
  await p.click('.is-front .window-layout');
  await p.click('[data-layout-btn=tile]');
  assert.equal(await p.locator('#sites').getAttribute('data-layout'), 'tile');
  const tiled = await layout();
  for (const [i, [, x, y, w, h]] of tiled.entries())
    for (const [, x2, y2, w2, h2] of tiled.slice(i + 1)) {
      assert(x + w <= x2 || x2 + w2 <= x || y + h <= y2 || y2 + h2 <= y, 'overlapping tiles');
    }
  await checkDesktop();await shot('tile');
  if (entry !== '重叠视窗.html') assert.equal(await p.inputValue('.db-compose textarea'), '保留这份草稿');
  await p.click('.is-front .window-layout');
  await p.click('[data-layout-btn=stack]');
  assert.deepEqual(await hits(), Array(9).fill('doubao'));
  if (width === 1280) {
    const handle = await grip.boundingBox();
    await p.mouse.move(handle.x + 60, handle.y + 14);
    await p.mouse.down();
    await p.mouse.move(12, handle.y + 14, { steps: 10 });
    await p.mouse.up();
  } else {
    await p.click('.is-front .window-layout');
    await p.click(`.desk-modes [data-key=${key}]`);
  }
  assert.deepEqual(await hits(), Array(9).fill(key));
  await shot('reveal');
  await gate.click();
  assert(await p.locator('#sites').isHidden());
  assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).station),1);
  await p.locator('#run-hud [data-run=home]:visible').first().click();
  assert(await p.locator('#sites').isVisible());await checkDesktop();
  assert.deepEqual(errors, []);
  await p.close();
  console.log('ok', width);
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const size of [
      [1440, 900, 0.1, 'index.html'],
      [1280, 720, 0.9, '重叠视窗.html'],
      [390, 844, 0.1, 'prologue.html'],
      [844, 390, 0.9, 'prologue.html'],
      [320, 568, 0.9, 'index.html'],
    ])
      await test(browser, ...size);
  } finally {
    await browser.close();
  }
})();
