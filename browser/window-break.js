'use strict';
// Window damage belongs to the simulated new tab. Snapshots copy the player,
// so each impact replaces the immutable fracture record rather than mutating it.
const tabFrame=(()=>{
  const height=()=>layout.short?28:layout.narrow?36:41;
  const off=()=>player?.frameDamage?.hits===3;
  const hidden=id=>id>=18&&id<=22&&off();
  const hitTop=(x,y)=>!off()&&x>=0&&x<=W&&y>=0&&y<=height();
  function strike(tile,contact){
    if(tile.phase!=='attached'||off())return;
    const count=(player.frameDamage?.hits||0)+1;
    const side=contact<W/2?-1:1;
    player.frameDamage={hits:count,at:gameTime,side,x:clamp(contact/W,0,1),
      first:player.frameDamage?.first??clamp(contact/W,0,1)};
    const y=height()*.58;
    burst(contact,y,'#1484c8');
    bladeFx.emit('hit',contact,y,side,-1.2);
    tone(880-count*120,120,.105);tone(1440,440,.12,.045);
    if(count<3)return;
    // The complete strip contracts into a single movable title tile.
    tile.x=W*.5;tile.y=height()*.5;
    tile.strip=true;
    detachTile(tile,-side*135,38);
    Body.setAngularVelocity(bodies.get(tile.id),-side*.012);
    tone(170,46,.25);tone(1140,236,.24,.07);
  }
  function begin(){
    c.save();
    const d=player.frameDamage;
    if(!d||combatMotion.matches)return;
    const t=gameTime-d.at;
    if(t<0||t>.62)return;
    const k=Math.exp(-6*t)*Math.sin(22*t)*d.hits;
    c.fillStyle='#172138';c.fillRect(0,0,W,H);
    c.translate(W*.5,H*.5+8*k);c.rotate(k*d.side*.023);c.scale(1-Math.abs(k)*.035,1-Math.abs(k)*.035);
    c.translate(-W*.5,-H*.5);
    c.fillStyle=WHITE;c.fillRect(0,0,W,H);
    c.beginPath();c.rect(0,0,W,H);c.clip();
  }
  function fracture(x,y,angle,len,level){
    const pts=[[0,0],[.18,.05],[.25,-.025],[.48,.04],[.53,-.015],[.74,.048],[1,.01]];
    at(x,y,1,()=>{
      c.rotate(angle);
      for(const [col,w] of [['#ffffffed',level?4:2.6],['#23344b',level?1.8:.9]]){
        c.beginPath();c.moveTo(0,0);
        for(const [u,v] of pts)c.lineTo(u*len,v*len);
        c.lineWidth=w;c.strokeStyle=col;c.stroke();
      }
      if(level){
        fracture(len*.48,len*.04,.67,len*.41,0);
        fracture(len*.74,len*.048,-.51,len*.25,0);
      }
    });
  }
  function edge(){
    const d=player.frameDamage;
    if(!d)return;
    const t=gameTime-d.at,x=d.x*W,h=height();
    c.save();
    if(off()){
      box(0,0,W,h,0,'#1b263c');
      for(let i=0;i<W;i+=16){
        const y=h-(i*7%13);
        path('M'+i+' '+(h+1)+'v-4l6 '+(y-h)+' 10 '+(h-y+4)+'Z','#e8eef6');
        if(i%80===0)label(i%160?'#':'/',i+8,h*.45,12,'#547297','center',700,mono);
      }
      label(navigator.maxTouchPoints?'双指轻点撤回':undoStack.at(-1)===17?'Z  撤回标题栏':'Z  撤回上一步',W/2,h*.47,13,'#d3eefc','center',650);
    }else{
      const amount=combatMotion.matches?1:clamp(t*13,.05,1);
      const reach=Math.min(W*.25,96*d.hits)*amount;
      for(let j=0;j<7;j++)fracture(x,h*.44,j*.55-.09,reach*(j%2?.38:.97),1);
      if(d.hits===2){
        if(Math.abs(d.x-d.first)*W>12){
          for(let j=0;j<6;j++)fracture(d.first*W,h*.44,j*.63,reach*.42,0);
        }
        for(const side of [-1,1])fracture(side<0?1:W-1,h,side<0?.62:2.52,reach*.68,1);
      }
      dot(x,h*.44,5,'#18293e');
      const px=clamp(x,54,W-54);
      box(px-46,h+9,92,23,5,'#18293e');
      label('裂痕  '+d.hits+' / 3',px,h+21,12,'#fff','center',700);
    }
    if(!combatMotion.matches&&t>=0&&t<.8){
      const n=off()?52:17;
      c.globalAlpha=clamp((.8-t)*2.5,0,1);
      for(let j=0;j<n;j++){
        const base=off()?W*(j+.5)/n:x;
        const px=base+Math.sin(j*42)*t*208;
        const py=h*.5+(j*59%270-72)*t+530*t*t;
        at(px,py,1,()=>{
          c.rotate(j+t*(j%2?-9:7));
          if(j%4===0)label('/×+_'[(j/4)%4],0,0,17,'#24508a','center',800,mono);
          else path('M-5 -4L8 -6L0 10Z',j%2?'#a0ccff':'#daeaff','#456894',1);
        });
      }
    }
    c.restore();
  }
  function strip(tile){
    const r=dropRadius(),hw=pieceHalf(tile,r),age=gameTime-(player.frameDamage?.at??gameTime);
    const u=combatMotion.matches?1:clamp((age-.12)/.6,0,1);
    const w=hw*2+(W-hw*2)*(1-u)**3,h=height()+(r*2-height())*u;
    at(tile.x,tile.y,1,()=>{
      c.rotate(tile.spin);
      shade(12,6,()=>box(-w/2,-h/2,w,h,7,'#dce8fa','#38567d',1.6),'#172c5966');
      const tw=Math.min(240,w*.65);
      box(-w/2+6,-h/2+4,tw-6,h-9,6,'white');
      pageMark(-w/2+20,0,14);
      label('新标签页',-w/2+33,0,13,INK,'left',600,sans,Math.max(15,tw-39));
      if(w>260)icon('plus',-w/2+tw+18,0,18,INK);
      if(w>188){line(w/2-79,0,w/2-68,0,INK,1.5);box(w/2-53,-5,10,10,0,null,INK,1.4)}
      icon('close',w/2-18,0,15,INK,2);
      line(-w/2+6,-h/2+1,w/2-6,-h/2+1,'#167cdf',2.5);
    });
  }
  return {off,hidden,hitTop,strike,begin,edge,strip,height};
})();
