// Run with Playwright and Chrome after python3 browser/pack.py.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = (name) => pathToFileURL(path.resolve(__dirname, '../..', name)).href;

async function check(browser, file, width, height) {
  const touch = width < 700;
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    locale: 'zh-CN',
    offline: true,
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  p.setDefaultTimeout(5000);
  // The return flow only shows pages that the player has already visited.
  await p.addInitScript(()=>localStorage.setItem('200ok.opened-levels.v1',
    JSON.stringify(['toutiao','doubao','douyin'])));
  const tab = (name) => p.locator(`.tabs [data-action="open"][data-key="${name}"]`).click();
  const state = () => p.evaluate(() => JSON.parse(render_game_to_text()));
  const step = (ms) => p.evaluate((t) => advanceTime(t), ms);
  async function healthy(name) {
    const view = p.locator('.site-page.' + name);
    await view.waitFor();
    assert.equal((await state()).page, name);
    assert.doesNotMatch(await view.innerText(), /登录|扫码|下载|客户端|Get APP|二维码/i);
    assert(
      await view.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth + 1,
      ),
    );
    await p.waitForFunction(() =>
      [...document.querySelectorAll('#sites img')].every((el) => el.complete && el.naturalWidth > 0),
    );
    if (name !== 'doubao')
      await p.waitForFunction(
        () => document.querySelector('.site-page:not([hidden]) video')?.readyState >= 2,
      );
  }
  await p.goto(url(file)+'#boss');
  await step(0);
  const point = await p.evaluate(() => [sleepingX(), arenaGround(sleepingX()).y - 37 * arenaScale()]);
  await p.mouse.click(...point);
  assert.equal((await state()).boss.hp, 48);
  // Fight via the canvas controls, including jumps when a charge or leap is imminent.
  for (let k = 0; k < 30; k++) {
    await step(685);
    const { phase } = (await state()).boss;
    if (['won', 'lost'].includes(phase)) break;
    const aim = await p.evaluate(() => [boss.x,boss.y-40*arenaScale()]);
    await p.mouse.click(...aim, { button: 'right' });
    if (['dashTell', 'jumpTell', 'leap', 'cage'].includes(phase)) await p.keyboard.press('Space');
  }
  assert.equal((await state()).boss.phase, 'won');
  assert.equal((await state()).mode, 'boss');
  await step(1100);
  await healthy('toutiao');
  assert.equal((await state()).remote, false);
  const pos = (await state()).player;
  await p.locator('.tt-top button').first().click();
  assert(await p.locator('dialog').isVisible());
  await p.locator('dialog button').click();
  const initial = await p.locator('.tt-rank div button').first().textContent();
  await p.locator('.tt-swap').click();
  assert.notEqual(await p.locator('.tt-rank div button').first().textContent(), initial);
  await p.fill('.tt-brand input', '大熊猫');
  await p.press('.tt-brand input', 'Enter');
  assert.equal(await p.locator('.tt-card').count(), 1);
  await tab('doubao');
  await healthy('doubao');
  await p.locator('.db-skills button').first().click();
  assert((await p.inputValue('.db-compose textarea')).length > 4);
  await p.fill('.db-compose textarea', '');
  await p.keyboard.type('a d s');
  assert.equal(await p.inputValue('.db-compose textarea'), 'a d s');
  await p.keyboard.press('Enter');
  assert.equal(await p.locator('.db-messages p').innerText(), 'a d s');
  await step(1500);
  assert.deepEqual((await state()).player, pos);
  await tab('douyin');
  await healthy('douyin');
  await p.waitForFunction(() => !document.querySelector('.dy-screen video').paused);
  await p.keyboard.press('Space');
  assert(await p.locator('.dy-screen video').evaluate((v) => v.paused));
  await p.click('[data-dy=like]');
  assert.equal(await p.getAttribute('[data-dy=like]', 'aria-pressed'), 'true');
  if (touch) {
    const client = await p.context().newCDPSession(p);
    const drag = (type, y) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 100, y }] : [] });
    await drag('touchStart', height * 0.7);
    await drag('touchMove', height * 0.47);
    await drag('touchEnd');
  } else await p.keyboard.press('ArrowDown');
  await p.waitForFunction(() => document.querySelector('.dy-copy h2').textContent.includes('风隙'));
  await p.waitForFunction(() => document.querySelector('.dy-screen video').currentTime > 0);
  await p.click('[data-dy=comments]');
  await p.fill('.dy-comments input', '好看');
  await p.press('.dy-comments input', 'Enter');
  assert.match(await p.locator('.dy-comments div').innerText(), /好看/);
  await p.click('.dy-comments button[data-dy=comments]');
  await p.click('.dy-nav button[data-section="0"]');
  assert.equal(await p.locator('.dy-library button').count(), 3);
  await p.click('.dy-library [data-index="2"]');
  await p.waitForFunction(() => document.querySelector('.dy-screen video').currentTime > 0);
  await tab('doubao');
  assert(await p.locator('.dy-screen video').evaluate((v) => v.paused));
  assert.equal(await p.locator('.db-messages p').innerText(), 'a d s');
  await tab('toutiao');
  assert.equal(await p.locator('.tt-card').count(), 1);
  await p.click('.toolbar [data-action=back]');
  assert.equal((await state()).page, 'doubao');
  await p.click('.toolbar [data-action=next]');
  assert.equal((await state()).page, 'toutiao');
  await p.click('.toolbar [data-action=reload]');
  assert.equal(await p.locator('.tt-card').count(), 9);
  await p.click('.tabbar > button:first-child');
  await p.click('.switcher [data-action=exit]');
  await step(1600);
  assert.equal((await state()).mode, 'boss');
  assert.equal((await state()).boss.phase, 'won');
  assert.deepEqual(errors, []);
  await p.close();
  console.log(file, width, height, 'OK');
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await check(browser, 'index.html', 1440, 900);
    await check(browser, 'prologue.html', 1280, 720);
    await check(browser, 'prologue.html', 390, 844);
    for (const [file, key] of [
      ['今日头条', 'level1'],
      ['豆包工作', 'doubao'],
      ['抖音', 'douyin'],
    ]) {
      const p = await browser.newPage({ offline: true });
      await p.goto(url(file + '.html'));
      if(key==='level1'){
        await p.waitForURL('**/prologue.html#level1');
        await p.waitForFunction(()=>JSON.parse(render_game_to_text()).stage==='feed');
        assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).feed.cleared),0);
      }else{
        await p.locator('.site-page.' + key).waitFor({ timeout: 5000 });
        assert.equal(await p.evaluate(() => siteUI.active), key);
      }
      await p.close();
    }
    console.log('Direct entries OK');
  } finally {
    await browser.close();
  }
})();
