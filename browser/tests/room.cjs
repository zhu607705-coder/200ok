// Chrome + Playwright. Verifies game-local interactions without account access.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
async function test(browser, width, height, server) {
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 950,
    hasTouch: width < 950,
    offline: !server,
  });
  const failures = [];
  p.on('pageerror', (e) => failures.push(e.message));
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith('http://127.0.0.1:8174/'))
      failures.push(r.url().slice(0, 80));
  });
  p.setDefaultTimeout(5000);
  await p.goto(
    server
      ? 'http://127.0.0.1:8174/#live'
      : pathToFileURL(path.resolve(__dirname, '../../抖音直播间.html')).href,
  );
  const room = p.locator('.stream-room'),
    control = (id) => room.locator('[data-room="' + id + '"]');
  await room.waitFor();
  await p.waitForFunction(() => document.querySelector('.stream-room video')?.currentTime > 0.15);
  assert.equal(await p.locator('.dy-nav button.on').innerText(), '直播');
  assert.equal(await room.locator('.sr-host strong').innerText(), '看见星球');
  assert(
    await room
      .locator('video')
      .evaluate((el) => el.src.startsWith('data:video/') || el.src.endsWith('earth.mp4')),
  );
  assert.doesNotMatch(await room.innerText(), /登录|下载|二维码|充值/);
  assert(await room.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  if (process.env.SHOTS)
    await p.screenshot({ path: path.join(process.env.SHOTS, 'room-' + width + '.png') });
  await control('follow').click();
  assert.equal(await control('follow').innerText(), '已关注');
  await control('play').click();
  assert(await room.locator('video').evaluate((v) => v.paused));
  await control('play').click();
  await room.locator('[data-gift="1"]').click();
  assert.match(await room.locator('.sr-toast').innerText(), /小心心/);
  if (!(await room.locator('.sr-panel').isVisible())) await control('chat').click();
  assert(await room.locator('.sr-panel').isVisible());
  await control('rank').click();
  assert.equal(await room.locator('li').count(), 9);
  await control('rank').click();
  await room.locator('input').fill('地球好美 <em>1</em>');
  await p.keyboard.press('Enter');
  assert.equal(await room.locator('.sr-danmu').innerText(), '地球好美 <em>1</em>');
  await control('hide').click();
  assert(!(await room.locator('.sr-panel').isVisible()));
  const variants = ['江畔第一排', '山野的风', '风隙', '看见星球'];
  for (const name of variants) {
    await control('switch').click();
    assert.equal(await room.locator('.sr-host strong').innerText(), name);
    await p.waitForFunction(() => document.querySelector('.stream-room video')?.readyState >= 2);
  }
  assert.equal(await control('follow').innerText(), '已关注');
  await p.click('.dy-nav [data-section="1"]');
  assert(await room.isHidden());
  assert(await room.locator('video').evaluate((v) => v.paused));
  await p.click('.dy-nav [data-section="5"]');
  assert(await room.isVisible());
  assert.deepEqual(failures, []);
  await p.close();
  console.log('OK', width, height, server ? 'localhost' : 'offline');
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const args of [
      [1440, 900, false],
      [1280, 720, !!process.env.LOCAL],
      [390, 844, false],
      [844, 390, false],
      [320, 568, false],
    ])
      await test(browser, ...args);
  } finally {
    await browser.close();
  }
})();
