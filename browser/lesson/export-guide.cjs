// Run after building 小怪图鉴.html. Use the same canvas and glyphs as the game.
const {chromium}=require('playwright');
const {writeFile}=require('node:fs/promises');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();
    const base=resolve(__dirname,'../../小怪图鉴');
    await page.goto(pathToFileURL(base+'.html').href);
    const data=await page.evaluate(async()=>{
      await document.fonts.ready;
      markSheet.draw(0,true);
      return canvas.toDataURL('image/png').split(',')[1];
    });
    await writeFile(process.argv[2]||base+'.png',Buffer.from(data,'base64'));
  }finally{await browser.close()}
})();
