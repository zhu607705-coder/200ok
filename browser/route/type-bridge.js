'use strict';
// The input clock runs while combat is paused. Use whole graphemes for IME and emoji.
function createTypeBridge(g,state){
  const segments=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
  const start=619,step=39,limit=14,blue='#146bdb';
  let cells=[],pieces=[],time=0,previous="";
  const row=()=>state.route===-1?386:state.route===1?246:292;
  function shatter(char,i){
    if(combatMotion.matches)return;
    for(let j=0;j<8;j++){
      const dx=((i*13+j*17)%29-14)*8;
      pieces.push({x:start+step*(i+.5),y:row()+16,vx:dx,vy:-105-((j*13+i*5)%7)*27,
        life:0,spin:dx/28,char:j===0?char:'+#/=·:;'[j-1],big:j===0});
    }
    if(pieces.length>160)pieces.splice(0,pieces.length-160);
  }
  function set(value){
    const chars=value.replace(/\s/gu,' ');
    const seq=(segments?Array.from(segments.segment(chars),v=>v.segment):Array.from(chars)).slice(-limit);
    // Slide the visible row when the editor is longer than a screenful.
    // Keep unchanged cells intact instead of bursting the entire row.
    if(cells.length===limit&&seq.length===limit&&chars!==previous){
      if(chars.startsWith(previous)&&cells.slice(1).every((v,i)=>v.char===seq[i]))cells.shift();
      else if(previous.startsWith(chars)&&cells.slice(0,-1).every((v,i)=>v.char===seq[i+1])){
        shatter(cells.pop().char,limit-1);
        cells.unshift({char:seq[0],born:time-1});
      }
    }
    previous=chars;
    let n=0;
    while(n<seq.length&&seq[n]===cells[n]?.char)n++;
    if(n===seq.length&&n===cells.length)return;
    let same=0;
    while(same<Math.min(seq.length,cells.length)-n&&cells.at(-1-same).char===seq.at(-1-same))same++;
    for(let i=cells.length-same-1;i>=n;i--)shatter(cells[i].char,i);
    const add=seq.length-same-n;
    cells.splice(n,cells.length-n-same,...seq.slice(n,n+add).map((char,i)=>({char,born:time+Math.min(i*.032,.27)})));
    if(!combatMotion.matches)tone(add?495+cells.length*21:335,add?830:124,.046);
  }
  function advance(dt){
    time+=dt;
    for(const p of pieces){p.life+=dt;p.x+=p.vx*dt;p.vy+=dt*820;p.y+=p.vy*dt}
    pieces=pieces.filter(p=>p.life<.56);
  }
  function build(){
    if(!cells.length||state.won||state.route===-1)return;
    const n=cells.filter(v=>v.born<=time||combatMotion.matches).length;
    if(n)g.platform('typed',start,row(),step*n,32);
  }
  function draw(){
    if(state.won)return;
    const y=row(),on=g.p.on==='typed';
    c.save();
    for(let i=0;i<cells.length;i++){
      const {char,born}=cells[i],age=time-born;
      if(age<0&&!combatMotion.matches)continue;
      const u=combatMotion.matches?1:clamp(age/.26,0,1),x=start+step*i;
      if(u<1){
        const q=(1-u)**3,from=360+Math.min(615,i*18);
        const dx=x+18+(from-x-18)*q,dy=y+16+(542-y)*q-42*Math.sin(u*Math.PI);
        c.save();c.globalAlpha=.75*(1-u);
        line(dx,dy,dx+(from-x)*.16,dy+(540-y)*.16,'#348cfa',2);
        label(char,dx,dy,21,blue,'center',850);c.restore();
      }
      const scale=1+Math.sin(u*Math.PI*2)*.13*(1-u);
      at(x+step/2,y,1,()=>{
        c.scale(1,scale);
        box(-18,4,36,30,5,on?'#036357':'#16498d');
        box(-18,0,36,30,5,u<.5?'#d4f6ff':on?'#d1fff1':'#e4f1ff',on?'#00a887':blue,1.5);
        label(char===' '?'␣':char,0,16,19,'#14345d','center',750,sans,30);
        line(-15,1,15,1,on?'#16d6b6':'#56c1ff',2.4);
      });
    }
    if(cells.length && g.echo.editing()){
      const end=start+cells.length*step+2;
      if(combatMotion.matches||time%1<.68)box(end,y,3,33,1,blue);
      if(state.route===-1)label('回车铺路  ·  退格拆字',start-15,y+16,15,'#37639c','right',600);
    }
    for(const p of pieces){
      c.globalAlpha=clamp(1-p.life/.56,0,1);
      at(p.x,p.y,1,()=>{c.rotate(p.life*p.spin);label(p.char,0,0,p.big?21:14,p.big?'#d33152':blue,'center',800,mono,36)});
    }
    c.restore();
  }
  function trimLast(){
    const text=cells.slice(0,-1).map(v=>v.char).join('');
    set(text);return text;
  }
  return {set,advance,build,draw,trimLast,has:()=>cells.length>0};
}
