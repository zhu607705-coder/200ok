'use strict';
// The three browser buttons operate on local play history only.
// Record whole actions, not frames. Moving alone does not pollute the history.
const past=[], future=[];
function snapshot(){
  return {
    width:W,height:H,layout,player:{...player},tiles:tiles.map(t=>({...t})),
    waves:waves.map(w=>({...w})),undo:[...undoStack],gameTime,
    searchReached,entered,entryTime,cutTime,boss:boss?structuredClone(boss):null
  };
}
function checkpoint(saved=snapshot()){
  past.push(saved);
  if(past.length>64)past.shift();
  future.length=0;
}
function restore(state){
  releaseAll();
  player={...state.player,vx:0,cast:0,jumpBuffer:0,pushing:null};
  tiles=state.tiles.map(t=>({...t}));
  waves=state.waves.map(w=>({...w}));
  undoStack=state.undo.slice();
  ({gameTime,searchReached,entered,entryTime,cutTime,boss}=state);
  pointer=null;sparks=[];
  if(W!==state.width||H!==state.height){
    W=state.width;H=state.height;layout=state.layout;
    resize();
  }else buildWorld();
  tabCursor.init();bladeFx.clear();
}
function navAt(x,y){
  if(phoneGlass.active())return -1;
  const spacing=layout.narrow?29:38;
  const center=(layout.shell+(layout.short?28:layout.narrow?36:41))/2;
  if(Math.abs(y-center)>Math.min(19,(layout.shell-center)))return -1;
  const i=Math.round((x-layout.refreshX)/spacing)+2;
  return i>=0&&i<=2&&Math.abs(x-layout.refreshX-(i-2)*spacing)<=spacing/2?i:-1;
}
function navigate(i){
  if(i===2){
    releaseAll();

    past.length=future.length=0;
    boss=null;
    reset();

  }else{
    const [from,to]=i===0?[past,future]:[future,past];
    if(!from.length)return;
    to.push(snapshot());
    restore(from.pop());
  }
  tone(460,780,.065);
  draw();
}
function drawNav(){
  const spacing=layout.narrow?29:38;
  const y=(layout.shell+(layout.short?28:layout.narrow?36:41))/2;
  for(const [i,name] of ['back','forward','reload'].entries()){
    const x=layout.refreshX+(i-2)*spacing;
    const enabled=i===2||(i===0?past:future).length>0;
    if(hover===i&&enabled)dot(x,y,spacing*.42,'#e7edf6');
    icon(name,x,y,layout.short?16:19,enabled?INK:'#a0a4aa',2.1);
  }
}
