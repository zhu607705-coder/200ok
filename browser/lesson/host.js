// Share the host canvas, clock and audio. The training room owns input only
// while it is on screen. Its camera and character cannot mutate the sandbox.
const lessonRun=(()=>{
 const homeTitle=document.title;
 const lessonHost={
   active:false,toRank:false,main:false,
   finish(rank=false){
     if(!lessonHost.active)return;
     if(rank&&lessonHost.main&&routePlay.station===1){routePlay.start(2);return}
     clearInput();
     lessonHost.active=false;
     document.title=homeTitle;canvas.style.cursor='';
     restoreHostCanvas();
     if(rank)routePlay.start(2);
     else newsLevel.enter();
   }
 };
 function start(fromLink,quick=false){
   if(lessonHost.active||siteUI.active)return;
   releaseAll();
   newsLevel.hideSearch();
   lessonHost.toRank=quick==='main'||quick==='#finalhit'||!fromLink;
   lessonHost.main=quick==='main'||(!fromLink&&location.hash!=='#tutorial');
   lessonHost.active=true;canvas.style.cursor='';
   canvas.focus({preventScroll:true});
   carry=last=0;
   configure();reset();
   if(fromLink){
     if(quick==='main'){
       document.title='今日头疼 · 200 OK';
       openedLevels.unlock('toutiao');
     }
     audio=hostSound();
     if(rivals.preview[quick])rivals.spawn(rivals.preview[quick]);
     else if(quick==='main'){
       const checkpoint=loadMainCheckpoint();
       startFeed(checkpoint>0,checkpoint,true);
     }
     else if(quick==='waterfall')startFeed();
     else if(quick&&unlocked)startFeed(true);
     else confirmLink(true);
   }
   draw();
 }
 /* @lesson */
 function preview(){
   const hash=location.hash;
   if(['#level1','#story','#hotrank','#toutiao'].includes(hash))routePlay.start(1);
   else if(rivals.preview[hash])start(true,hash);
   else if(hash==='#tutorial')start(false);
   else if(hash==='#waterfall')start(true,'waterfall');
 }
 window.addEventListener('hashchange',()=>{
   if(lessonHost.active){
     clearInput();lessonHost.active=false;
     if(!routePlay.active)document.title=homeTitle;
     restoreHostCanvas();
   }
   preview();
 });
 function sharedStory(){
   const story=mainFeedStories[0];
   return {title:story.title,source:story.source,cover:embeddedReports[story.photo]||story.photo};
 }
 function suspend(){
   if(!lessonHost.active)return;
   clearInput();lessonHost.active=false;restoreHostCanvas();
 }
 function resume(){
   lessonHost.active=true;carry=last=0;
   if(W!==canvas.clientWidth||H!==canvas.clientHeight)resizeGame();
   else {canvas.width=W*pixel;canvas.height=H*pixel}
   draw()
 }
 function lockView(){
   const f=level.feed;
   if(!f?.main||level.finished||level.stage!=='feed')return;
   return {p:player,f,scroll:f.scroll,top:feedHead(),bottom:layout.floor,time:gameTime,layout,pixel,w:W,h:H};
 }
 function mobileBack(){if(level.feed)reset();else lessonHost.finish(false)}
 function mobileReload(){if(level.feed)startFeed(true,level.feed.main?level.feed.checkpoint:0);else reset()}
 return {suspend,resume,mobileBack,mobileReload,get showingFeed(){return !!level?.feed},start,sharedStory,preview,pests,simulate,lockView,text:describe,get unlocked(){return unlocked},get active(){return lessonHost.active}};
})();
function restoreHostCanvas(){resize();draw()}
function hostSound(){enableAudio();return audio}
