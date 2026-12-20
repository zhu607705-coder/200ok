// Run stations.cjs first to capture the six on-device scenes.
const {chromium}=require('playwright');
const {readFile,writeFile}=require('node:fs/promises');
const {resolve}=require('node:path');
const capture=require('./capture.cjs');
const dest=resolve(__dirname,'../../output/海报/点击之外/跨站篇');
// Source rectangles use native pixels. Leave address bars and app marks outside the frame.
const views=[
 ['hotrank','热榜攀登',[327,652,1140]],
 ['car-su25','极速试驾',[10,266,1180]],
 ['level3','回声对决',[1450,503,820]],
 ['liveboss','夜航电台',[1189,622,746]],
 ['feishu','离线来信',[667,267,986]],
 ['dino']
];
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const actor=await capture(browser,false,true);
  const page=await browser.newPage();
  await page.setContent('<!doctype html><html lang="zh-CN"><body><canvas></canvas></body></html>');
  const files=['../art.js','../route/marks.js','lettering.js','layout.js','station-art.js'];
  const code=await Promise.all(files.map(n=>readFile(resolve(__dirname,n),'utf8')));
  await page.evaluate(s=>{(0,eval)(s)},code.join('\n'));
  const shots=await Promise.all(views.map(async ([key,tab,view])=>({
   tab,view,data:await readFile(key==='car-su25'?resolve(__dirname,'../sites/assets/car-su25.webp'):
     resolve(dest,'实机画面',key+'.png'),'base64'),format:key==='car-su25'?'webp':'png'
  })));
  const result=await page.evaluate(async ({shots,actor})=>{
    for(const item of shots){
      item.shot=new Image();item.shot.src='data:image/'+item.format+';base64,'+item.data;await item.shot.decode();
    }
    return renderPoster(2,actor,'pixel',shots);
  },{shots,actor});
  await writeFile(resolve(dest,'点击之外 · 跨站篇.png'),Buffer.from(result,'base64'));
 }finally{await browser.close()}
})();
