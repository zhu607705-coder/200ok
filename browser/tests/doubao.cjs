// Verify the standalone copy without any project assets, network or user profile.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
async function check(browser, url, width, height) {
  const p = await browser.newPage({
    offline: true,
    viewport: { width, height },
    locale: 'zh-CN',
    hasTouch: width < 800,
    isMobile: width < 800,
  });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (r) => {
    if (r.url() !== url && !r.url().startsWith('data:') && !r.url().startsWith('blob:'))
      errors.push(r.url().slice(0, 100));
  });
  const snap = async (name) => {
    if (process.env.SHOTS)
      await p.screenshot({ path: path.join(process.env.SHOTS, `db-${width}-${name}.png`) });
    assert(
      await p.evaluate(() =>
        [...document.querySelectorAll('.db-work,.db-tools,.db-editor,.db-editbar')].every(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth + 1,
        ),
      ),
    );
  };
  await p.goto(url);
  assert.equal(p.url(), url);
  assert.equal(await p.locator('.tabbar,canvas').count(), 0);
  assert.equal(await p.locator('.db-skills button').count(), 7);
  assert(await p.locator('.db-hero img').evaluate((img) => img.complete && img.naturalWidth > 0));
  assert.doesNotMatch(await p.innerText('body'), /下载|登录|扫码|推广/);
  await snap('home');
  for (const [key,choice] of [['machine','云电脑'],['skill','图文排版'],['model','豆姐 3.0 Turbo']]) {
    const chip=p.locator('.db-tools [data-tool="'+key+'"]');
    if(!await chip.isVisible())continue;
    await chip.click();
    const menu=p.locator('.db-menu');
    await menu.getByRole('button',{name:choice,exact:true}).click();
    await chip.click();
    assert.doesNotMatch(await menu.innerText(), /<svg|<path|viewBox|stroke=|�/);
    assert.equal(await menu.locator('button:has(svg)').innerText(),choice);
    await p.keyboard.press('Escape');
  }
  await p.fill('.db-compose textarea','');
  if (width >= 1040) {
    await p.click('.db-recent button:first-child');
    assert.match(await p.inputValue('.db-content'), /箭尖挑起/);
    await snap('example');
    await p.click('[data-action=new]');
  }
  const sidebar = async () => {
    if (await p.locator('.db-shade').isVisible()) await p.mouse.click(width - 8, 120);
    else await p.click('header [data-action=sidebar]');
  };
  await sidebar();
  assert.equal(await p.locator('.db-side').isVisible(), width <= 760);
  await sidebar();
  await p.click('.db-tools [data-tool=model]');
  await p.click('.db-menu button:nth-child(2)');
  await p.click('.db-skills [data-prompt="6"]');
  await p.keyboard.insertText('《第二次点击》');
  await snap('skill');
  await p.press('.db-compose textarea', 'Enter');
  if (width < 1040) await p.click('.db-result');
  const doc = p.locator('.db-content');
  assert.match(await doc.inputValue(), /远景/);
  await p.fill('.db-title', '第二次点击 · 视频分镜');
  await doc.fill(
    (await doc.inputValue()).replace(
      '交代地点，让主体进入画面。',
      'HUSH 站在搜索框边缘，第二个光标从右侧出现。',
    ),
  );
  await p.locator('.db-title').focus();
  await snap('edit');
  const result = await doc.inputValue();
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('[data-doc=export]')]);
  assert.equal(download.suggestedFilename(), '第二次点击 · 视频分镜.md');
  assert.equal(
    fs.readFileSync(await download.path(), 'utf8'),
    '# 第二次点击 · 视频分镜\n\n' + result + '\n',
  );
  await p.reload();
  assert.equal(await p.textContent('[data-tool=model] span'), '豆姐 3.0 Pro');
  if (width <= 760) await sidebar();
  await p.click('[data-action=find]');
  await p.fill('.db-find', '第二个光标从右侧出现');
  assert.equal(await p.locator('.db-recent button').count(), 1);
  await p.click('.db-recent button');
  await p.click('.db-result');
  assert.equal(await doc.inputValue(), result);
  await p.click('[data-doc=dismiss]');
  await p.click('[data-action=new]');
  assert(await p.locator('.db-hero').isVisible());
  if (width === 1440) {
    for (const i of [0, 1, 2, 3, 4, 5]) {
      await p.click(`.db-skills [data-prompt="${i}"]`);
      await p.click('.db-send');
      assert((await doc.inputValue()).length > 20);
      await p.click('[data-action=new]');
    }
  }
  assert.deepEqual(errors, []);
  await p.close();
  console.log('workbench OK', width, height);
}
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'doubao-local-'));
  const target = path.join(dir, '豆姐工作.html');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    fs.copyFileSync(path.resolve(__dirname, '../../豆姐工作.html'), target);
    for (const [width, height] of [
      [1440, 900],
      [1080, 720],
      [390, 844],
      [320, 568],
      [844, 390],
    ]) {
      await check(browser, pathToFileURL(target).href, width, height);
    }
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();
