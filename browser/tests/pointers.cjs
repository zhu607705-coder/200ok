// Browser cursor hit targets, distinct from the keyboard-controlled character.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const file=n=>pathToFileURL(path.resolve(__dirname,'../..',n+'.html')).href;
const root=process.env.GAME_URL||file('prologue');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:720}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(3000);
    const cursor=sel=>p.locator(sel).first().evaluate(n=>getComputedStyle(n).cursor);
    const move=async(x,y)=>{
      await p.mouse.move(x,y);
      return cursor('body > canvas');
    };
    async function open(url){
      await p.goto(url);
      await p.reload();
      await p.evaluate(()=>window.advanceTime?.(800));
    }
    await open(root+'#google');
    const arrow=await move(320,570),link=await move(96,65);
    assert.match(arrow,/3 3, default$/);
    assert.match(link,/10 3, pointer$/);
    assert.equal(await move(472,422),link);
    assert.equal(await move(20,65),arrow);
    for(const url of [root+'#tutorial',file('序章·输入框劫持'),root+'#offline']){
      await open(url);
      assert.equal(await move(320,570),arrow,url);
      assert.equal(await move(96,65),link,url);
    }
    await open(root+'#level2');
    assert.equal(await move(555,255),'grab');
    await p.mouse.down();assert.equal(await cursor('body > canvas'),'grabbing');
    await p.mouse.up();
    await open(root+'#marshal');
    assert.equal(await move(555,255),'grab');
    await p.mouse.down();assert.equal(await cursor('body > canvas'),'grabbing');
    await p.mouse.up();
    assert.equal(await cursor('body > canvas'),'grab');
    await open(root+'#level3');
    assert.equal(await cursor('[data-ask]'),link);
    assert.equal(await cursor('[data-echo]'),link);
    assert.equal(await cursor('.echo-port textarea'),'text');
    await open(root+'#windows');
    assert.equal(await cursor('.window-drag'),'grab');
    assert.equal(await cursor('.window-size'),'nwse-resize');
    assert.equal(await cursor('.is-front .window-layout'),link);
    assert.equal(await cursor('.db-compose textarea'),'text');
    await open(file('豆姐工作'));
    assert.equal(await cursor('.db-send'),link);
    assert.equal(await cursor('textarea'),'text');
    await open(file('小怪图鉴'));
    assert.equal(await move(100,100),arrow); // Outside the hot rank grid.
    assert.equal(await move(288,220),link);
    await p.mouse.click(851,49);
    await p.waitForURL(file('小怪图鉴')+'#tutorial');
    assert.equal(await move(100,100),link);
    assert.deepEqual(errors,[]);
    console.log('Cursors OK: arrow, link, disabled navigation, text, drag and resize, tutorial, offline, workbench and gallery');
  }finally{await browser.close()}
})();
