// Drive the visible tab strip or the compact Safari-style tab sheet.
module.exports = function tabControls(page){
  const mobile=()=>page.locator('#sf-compact').isVisible();
  const button=key=>page.locator('#sf-compact [data-sf="'+key+'"]');
  const choose=text=>page.locator('.sf-sheet button').filter({hasText:text}).first().tap();
  async function tabs(){await button('more').tap();await choose('所有标签页')}
  return {
    async add(){
      if(await mobile()){await tabs();await choose('新建标签页')}
      else await page.locator('.add-tab').click();
    },
    async select(id){
      if(await mobile()){await tabs();await page.locator('.sf-sheet [data-preview="'+id+'"]').tap()}
      else await page.locator('#run-hud button[data-station="'+id+'"]').click();
    },
    async close(){
      if(await mobile()){await tabs();await choose('关闭当前标签页')}
      else await page.locator('.close-current').click();
    }
  };
};
