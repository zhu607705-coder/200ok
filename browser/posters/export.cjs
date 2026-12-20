// Run with Playwright and Chrome installed: node browser/posters/export.cjs [all|pixel|solid|ascii]
const {chromium}=require('playwright');
const {readFile,writeFile,mkdir}=require('node:fs/promises');
const {resolve}=require('node:path');
const capture=require('./capture.cjs');
const style=process.argv[2]||'all';
const labels={pixel:'像素字',solid:'黑体',ascii:'字符拼字'};
if(style!=='all'&&!Object.hasOwn(labels,style))throw Error('Choose pixel, solid or ascii');
const dest=resolve(__dirname,'../../output/海报/点击之外/实机角色版');
const sources=['../pointers.js','../art.js','../route/marks.js','lettering.js','layout.js'];
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage();
  const src=await Promise.all(sources.map(name=>readFile(resolve(__dirname,name),'utf8')));
  await page.setContent('<!doctype html><html lang="zh-CN"><body><canvas></canvas></body></html>');
  await page.evaluate(code=>{ (0,eval)(code) },src.join('\n'));
  await mkdir(dest,{recursive:true});
  const save=(name,data)=>writeFile(resolve(dest,name+'.png'),Buffer.from(data,'base64'));
  await save('标题字体对比',await page.evaluate(()=>compareTitles()));
  for(const [i,name] of ['第二次点击','热榜'].entries()){
    const actor=await capture(browser,!!i);
    for(const key of style==='all'?Object.keys(labels):[style]){
      const png=await page.evaluate(args=>renderPoster(...args),[i,actor,key]);
      await save('点击之外 · '+name+' · '+labels[key],png);
    }
  }
 }finally{await browser.close()}
})();
