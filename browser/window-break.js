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
      first:player.frameDamage?.first??clamp(contact/W,0,1),
      second:count===3?player.frameDamage.x:undefined};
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
    const k=Math.exp(-10*t)*Math.sin(32*t)*d.hits;
    c.fillStyle='#172138';c.fillRect(0,0,W,H);
    c.translate(W*.5,H*.5+4*k);c.rotate(k*d.side*.008);c.scale(1-Math.abs(k)*.012,1-Math.abs(k)*.012);
    c.translate(-W*.5,-H*.5);
    c.fillStyle=WHITE;c.fillRect(0,0,W,H);
    c.beginPath();c.rect(0,0,W,H);c.clip();
  }
  // Seeded geometry stays fixed between frames and across redraws of a saved tab.
  function noise(i){
    const n=Math.sin(i*127.1+311.7)*43758.5453;
    return n-Math.floor(n);
  }
  const ease=u=>1-(1-clamp(u,0,1))**3;
  function polygon(points,fill){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fillStyle=fill;c.fill();
  }
  function fracture(x,y,angle,len,seed,amount,branch=false){
    if(amount<=0)return;
    const n=branch?3:7;
    let ox=x,oy=y;
    for(let i=1;i<=n;i++){
      const u=i/n,step=clamp(amount*n-i+1,0,1);
      if(!step)break;
      const d=len*(u+(i===n?0:(noise(seed+i)-.5)*.55/n));
      const offset=(noise(seed-i)-.5)*Math.min(15,len*.18);
      const tx=x+Math.cos(angle)*d-Math.sin(angle)*offset;
      const ty=y+Math.sin(angle)*d+Math.cos(angle)*offset;
      const nx=ox+(tx-ox)*step,ny=oy+(ty-oy)*step;
      const w=(branch?.65:1.55)*(1-u*.62);
      line(ox,oy+1,nx,ny+1,'#ffffffee',w+1);
      line(ox,oy,nx,ny,branch?'#476487':'#193559',w);
      if(!branch&&(i===2||i===4||i===5)){
        const tilt=(i===4?-1:1)*(.28+noise(seed+i)*.63);
        fracture(tx,ty,angle+tilt,len*(.14+noise(seed+i*3)*.24),seed+i*7,clamp((amount-u)*4,0,1),true);
      }
      ox=tx;oy=ty;
    }
  }
  function cracks(x,h,stage,grow,seed){
    const y=h*.55;
    c.save();c.beginPath();c.rect(0,0,W,h+1);c.clip();
    for(let j=0;j<9;j++){
      const angle=(j/9-.02)*Math.PI*2+(noise(j+seed)-.5)*.28;
      const len=(.72+noise(j*13+seed)*.5)*(stage===1?104:218)/(1+Math.abs(Math.sin(angle))*2.5);
      fracture(x,y,angle,len,seed+j*31,grow);
    }
    polygon([[x-8,y+3],[x-3,y-5],[x+5,y-3],[x+8,y],[x+1,y+6]],'#23395c');
    polygon([[x-7,y+3],[x-3,y-5],[x+2,y-2]],'#8bcfff');
    polygon([[x-1,y+4],[x+7,y],[x+3,y+6]],'#f6fbff');
    c.restore();
  }

  // Cache only the current viewport's two irregular lips and their exposed facets.
  let rim;
  function buildRim(d,h){
    const base=new Path2D(),rimLight=new Path2D(),layers=new Map();
    function facet(color,x,y,u,v,a,b){
      if(!layers.has(color))layers.set(color,new Path2D());
      const poly=layers.get(color);
      poly.moveTo(x,y);poly.lineTo(u,v);poly.lineTo(a,b);poly.closePath();
    }
    const centers=[d.x,d.first,d.second??d.first];
    for(const top of [false,true]){
      const y=top?0:h,sign=top?1:-1;
      let x=0,py=y;
      base.moveTo(0,y);
      for(let j=0;x<W;j++){
        const seed=100*j+(top?43:1231)+Math.round(d.x*317);
        const distance=Math.min(...centers.map(u=>Math.abs(x-u*W)));
        const force=Math.max(0,1-distance/128);
        const split=noise(seed+6);
        const nx=Math.min(W,x+(8+noise(seed)**2*64)*(1-force*.62));
        const height=(.7+noise(seed+1)**4*7+force*(1+noise(seed+2)**2*13))*(top?.6:1);
        const ny=y+sign*height*h/41;
        base.lineTo(nx,ny);
        if(height>3||Math.abs(py-y)>4){
          const peak=x+(nx-x)*noise(seed+3);
          const tip=y+sign*(height*.55+noise(seed+4)*4)*h/41;
          facet(noise(seed+8)>.55?'#e6effa':'#b4cde7',x,py,nx,ny,peak,y);
          facet(noise(seed+7)>.6?'#5686af':'#dbeafb',x,py,peak,tip,nx,ny);
          rimLight.moveTo(x,py);rimLight.lineTo(nx,ny);
          if(force>.18&&split>.54){
            // Slivers still held by the torn frame point away from the strike.
            const q=x+Math.sign(x-d.x*W)*(12+split*19);
            const tipY=y+sign*h*(.13+force*split*.29);
            facet('#4c81a7',x,py,q,tipY,nx,ny);
            facet('#a1dbff',peak,tip,q,tipY,nx,ny);
            rimLight.moveTo(peak,tip);rimLight.lineTo(q,tipY);
          }
        }
        x=nx;py=ny;
      }
      base.lineTo(W,y);base.closePath();
    }
    const bg=c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#091425');bg.addColorStop(.62,'#162842');bg.addColorStop(1,'#274562');
    return {d,h,w:W,base,layers,rimLight,bg};
  }
  function gap(d,h,t,repair){
    if(!rim||rim.d!==d||rim.w!==W||rim.h!==h)rim=buildRim(d,h);
    const x=d.x*W;
    // Uncover the original controls behind the returning piece, from the ends inward.
    const seal=combatMotion.matches?0:ease((repair-.58)/.4);
    if(seal){
      for(const anchor of layout.anchors){
        if(anchor.id<17||anchor.id>22)continue;
        if(anchor.id===17||tiles.some(tile=>tile.id===anchor.id&&tile.phase==='attached'))
          at(anchor.x,anchor.y,1,()=>anchor.paint(false));
      }
    }
    const reveal=combatMotion.matches?1:ease(t/.32)*(1-seal);
    const left=x*(1-reveal),right=x+(W-x)*reveal;
    c.save();c.beginPath();c.rect(left,0,right-left,h);c.clip();
    c.fillStyle=rim.bg;c.fillRect(0,0,W,h);
    // A few severed traces recede into the dark space behind the title bar.
    for(const dir of [1,-1]){
      const reach=Math.min(W*.28,280);
      at(dir===1?0:W,0,1,()=>{
        c.scale(dir,1);
        for(let i=0;i<3;i++){
          const y=h*(.25+i*.18),end=reach*(.42+noise(i+dir*12)*.58);
          const k=end*.45,dy=(i===2?-1:1)*h*.13;
          line(0,y,k,y,'#315576',.85);line(k,y,k+8,y+dy,'#315576',.85);
          line(k+8,y+dy,end,y+dy,'#315576',.85);dot(end,y+dy,1.4,'#5b97be');
        }
      });
    }
    c.fillStyle='#91b3d3';c.fill(rim.base);
    for(const [color,layer] of rim.layers){c.fillStyle=color;c.fill(layer)}
    c.strokeStyle='#eafaff';c.lineWidth=.85;c.stroke(rim.rimLight);
    if(!combatMotion.matches&&(t<.33||seal)){
      for(const center of [left,right]){
        const light=c.createLinearGradient(center-48,0,center+48,0);
        light.addColorStop(0,'#5ce8ff00');light.addColorStop(.5,'#b5fcff');light.addColorStop(1,'#5ce8ff00');
        c.globalAlpha=seal?.7:clamp((.33-t)*5,0,1);c.fillStyle=light;c.fillRect(center-48,0,96,h);
      }
    }
    if(t>.4&&t<3.6&&!repair){
      c.globalAlpha=clamp(Math.min((t-.4)*6,(3.6-t)*2.5),0,1);
      const mask=c.createLinearGradient(W/2-86,0,W/2+86,0);
      mask.addColorStop(0,'#15253c00');mask.addColorStop(.22,'#15253c');mask.addColorStop(.78,'#15253c');mask.addColorStop(1,'#15253c00');
      box(W/2-86,h*.45-9,172,18,0,mask);
      label(navigator.maxTouchPoints?'双指轻点撤回':undoStack.at(-1)===17?'Z  撤回标题栏':'Z  撤回上一步',W/2,h*.45,12,'#d3eefc','center',550);
    }
    c.restore();
  }
  function debris(d,h,t,repair){
    if(combatMotion.matches||t<0||(!repair&&t>1.12))return;
    const x=d.x*W,broken=d.hits===3;
    const n=broken?Math.min(66,Math.ceil(W/21)+16):12*d.hits;
    for(let j=0;j<n;j++){
      const seed=j*23+d.hits*327;
      const local=j<16||!broken;
      const from=local?x+(noise(seed)-.5)*72:W*(j-16+noise(seed))/(n-16);
      const dist=Math.abs(from-x)/W;
      const age=repair?(1-repair)*.48:t-dist*.19;
      const life=.46+noise(seed+2)*.44;
      if(age<0||age>=life)continue;
      const side=from<x?-1:1;
      const dx=side*(34+noise(seed+4)*(local?240:92))*age;
      const dy=(noise(seed+3)*175-74)*age+690*age*age;
      const r=(2.5+noise(seed+5)**2*(broken?14:7))*(repair?.8:1);
      const fade=repair?clamp(Math.min(repair,1-repair)*5,0,1):clamp((life-age)*4,0,1);
      at(from+dx,h*.7+dy,1,()=>{
        c.globalAlpha=fade;
        c.rotate(seed+age*(noise(seed+7)-.5)*16);
        c.scale(1,Math.max(.1,Math.abs(Math.cos(age*9+seed))));
        if(j%6===1){
          label('/×+_'[j%4],0,0,12,'#2c78b1','center',800,mono);
          return;
        }
        const tip=[r*1.12,-r*.54],base=[-r*.69,r*.72],corner=[-r,-r*.34];
        polygon([corner,tip,base],j%3?'#bddaf5':'#507da9');
        polygon([tip,[r*.25,r*.38],base],j%3?'#6596bf':'#23496e');
        line(...corner,...tip,'#f4ffff',1.1);
        line(...base,r*.25,r*.38,'#28537c',.72);
      });
    }
  }
  function edge(){
    const d=player.frameDamage;
    if(!d)return;
    const t=gameTime-d.at,x=d.x*W,h=height();
    const tile=off()&&tiles.find(a=>a.id===17);
    const repair=tile?.phase==='returning'?clamp(tile.elapsed/.36,0,1):0;
    if(off()){
      gap(d,h,t,repair);
      if(!combatMotion.matches&&t<.18){
        c.save();c.globalAlpha=1-t/.18;cracks(x,h,2,1,47);c.restore();
      }
    }else{
      const grow=combatMotion.matches?1:ease(t/.23);
      if(d.hits===2)cracks(d.first*W,h,1,1,19);
      cracks(x,h,d.hits,grow,d.hits===1?19:47);
    }
    if(!off())debris(d,h,t,0);
  }
  function strip(tile){
    const r=dropRadius(),hw=pieceHalf(tile,r),age=gameTime-(player.frameDamage?.at??gameTime);
    const returning=tile.phase==='returning';
    const repair=returning?clamp(tile.elapsed/.36,0,1):0;
    const expand=combatMotion.matches?0:ease((repair-.73)/.27);
    const opacity=1-expand;
    const shrink=combatMotion.matches?1:ease((age-.035)/.5);
    const u=shrink*(1-expand);
    const w=hw*2+(W-hw*2)*(1-u),h=height()+(r*2-height())*u;
    const cx=tile.x+(W*.5-tile.x)*expand,cy=tile.y+(height()*.5-tile.y)*expand;
    at(cx,cy,1,()=>{
      c.globalAlpha=opacity;
      c.rotate(tile.spin*u);
      shade(7,4,()=>box(-w/2,-h/2,w,h,7,'#dce8fa','#38567d',1.4),'#172c5944');
      const tw=Math.min(240,w*.65,w>188?w-90:w);
      box(-w/2+6,-h/2+4,tw-6,h-9,6,'white');
      pageMark(-w/2+20,0,14);
      label('新标签页',-w/2+33,0,13,INK,'left',600,sans,Math.max(15,tw-39));
      if(w>362)icon('plus',-w/2+tw+18,0,18,INK);
      if(w>188){line(w/2-79,0,w/2-68,0,INK,1.5);box(w/2-53,-5,10,10,0,null,INK,1.4)}
      icon('close',w/2-18,0,15,INK,2);
      line(-w/2+6,-h/2+1,w/2-6,-h/2+1,'#167cdf',2);
      c.beginPath();c.roundRect(-w/2,-h/2,w,h,7);c.clip();
      c.globalAlpha=opacity*.8*(1-repair);
      fracture(w*.22,h*.5,-1.9,h*.44,82,1);
      fracture(-w*.5,h*.22,-.33,Math.min(28,w*.12),33,1);
      if(!combatMotion.matches&&(returning||age<.54)){
        c.globalAlpha=opacity;
        const x=w*((returning?repair:age/.54)-.5);
        polygon([[x-15,h/2],[x+5,-h/2],[x+27,-h/2],[x+7,h/2]],'#ffffff9e');
      }
    });
    if(player.frameDamage)debris(player.frameDamage,height(),age,repair);
  }
  return {off,hidden,hitTop,strike,begin,edge,strip,height};
})();
