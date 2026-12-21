// The active toolbar can live in the game HUD or the workbench DOM.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(path.resolve(__dirname,'../../prologue.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height,touch] of [[1280,720,false],[941,716,false],[844,390,true],[390,844,true],[1440,900,false]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:base.startsWith('file:')});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   let reference;
   for(const key of ['hotrank','level2','level3','level4']){
    await p.goto(base+'?view='+key+'#'+key);
    const {rot,arrows,overflow,feed,compact}=await p.evaluate(()=>{
      advanceTime(880);
      const state=JSON.parse(render_game_to_text());
      const compact=document.documentElement.classList.contains('phone-glass');
      const icons=document.querySelectorAll(compact?'#sf-compact [data-sf=back] svg,#sf-compact [data-sf=more] svg':'#run-hud .history-arrow svg,.ec-chrome [data-nav="back"] svg,.ec-chrome [data-nav="next"] svg');
      const arrows=Array.from(icons,icon=>{
        const r=icon.getBoundingClientRect();
        return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]
      }).filter(r=>r[2]>0);
      return {rot:state.viewport?.rot,feed:state.feed?.main,compact,arrows,overflow:document.documentElement.scrollWidth-innerWidth}
    });
    assert(overflow<=1,key);
    if(key==='hotrank'){
      assert.equal(feed,true);
      assert.equal(await p.locator('#run-hud .run-tab[aria-current]').getAttribute('data-station'),'1');
      // The card reader draws desktop navigation on the canvas and uses Safari on touch.
      assert.equal(arrows.length,compact?2:0,key);
      if(!compact)assert(await p.locator('#run-hud .run-tab[aria-current]').isVisible());
    }else{
      assert.equal(arrows.length,2,key);
      const axis=rot?0:1;
      assert.equal(arrows[0][axis],arrows[1][axis],key);
      reference??=arrows;
      assert.deepEqual(arrows,reference,key);
    }
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'chrome-'+key+width+'.png')});
   }
   assert.deepEqual(errors,[]);
   console.log(width,height,'aligned',reference);
   await p.close();
  }
 }finally{await browser.close()}
})();
