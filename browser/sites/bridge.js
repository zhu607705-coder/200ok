'use strict';
// Only the victory event schedules entry. A new fight, reset or history restore
// invalidates the pending visit. Returning leaves the original tab playable.
const siteBridge = (() => {
  let encounter = null,
    at = 0;
  function visit(key, layout = 'single') {
    if(key==='toutiao'&&typeof routePlay!=='undefined'){routePlay.start(1);return}
    releaseAll();
    canvas.inert = true;
    siteUI.enter(
      key,
      () => {
        canvas.inert = false;
        releaseAll();
        canvas.focus({ preventScroll: true });
        draw();
      },
      layout,
    );
  }
  canvas.addEventListener('boss-defeated', () => {
    encounter = boss;
    at = gameTime + 1;
  });
  canvas.addEventListener('link-enter', () => {
    if (boss?.phase === 'won') {
      encounter = boss;
      at = gameTime + 0.35;
    }
  });
  return {
    visit,
    afterTick() {
      if (!encounter) return false;
      if (encounter !== boss || boss.phase !== 'won') {
        encounter = null;
        return false;
      }
      if (gameTime < at) return false;
      encounter = null;
      visit('toutiao');
      return true;
    },
    preview() {
      const key = location.hash.slice(1);
      if(key==='live')visit('douyin');
      if(key==='search')newsLevel.showSearch(true);
      if (key === 'windows' || key === 'split') visit('doubao', key === 'split' ? 'tile' : 'stack');
      if (['doubao', 'douyin'].includes(key)) visit(key);
    },
  };
})();
