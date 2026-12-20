// Share the host canvas, clock and audio. The training room owns input only
// while it is on screen. Its camera and character cannot mutate the sandbox.
const lessonRun=(()=>{
 const lessonHost={
   active:false,
   finish(){
     if(!lessonHost.active)return;
     clearInput();
     lessonHost.active=false;
     canvas.style.cursor='';
     restoreHostCanvas();
     newsLevel.enter();
   }
 };
 function start(fromLink,quick=false){
   if(lessonHost.active||siteUI.active)return;
   releaseAll();
   newsLevel.hideSearch();
   lessonHost.active=true;canvas.style.cursor='';
   canvas.focus({preventScroll:true});
   carry=last=0;
   configure();reset();
   if(fromLink){
     audio=hostSound();
     if(rivals.preview[quick])rivals.spawn(rivals.preview[quick]);
     else if(quick==='waterfall')startFeed();
     else if(quick&&unlocked)startFeed(true);
     else confirmLink(true);
   }
   draw();
 }
 /* @lesson */
 window.addEventListener('hashchange',()=>{
   if(lessonHost.active){
     clearInput();lessonHost.active=false;restoreHostCanvas();
   }
   if(rivals.preview[location.hash])start(true,location.hash);
   if(location.hash==='#tutorial')start(false);
   if(location.hash==='#waterfall')start(true,'waterfall');
 });
 return {start,preview:rivals.preview,simulate,text:describe,get unlocked(){return unlocked},get active(){return lessonHost.active}};
})();
function restoreHostCanvas(){resize();draw()}
function hostSound(){enableAudio();return audio}
