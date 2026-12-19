'use strict';
// Combat owns the projectile. This file owns the air displaced along its path.
// A trace survives contact, has no hitbox, and follows changes in direction.
const frost={mid:'#528aa7',edge:'#72d7ee',hot:'#c6eef5',white:'#fffefa',glint:'#ffe6ab'};
const fire={mid:'#e5412b',edge:'#ff9e38',hot:'#ffeeb2',white:'#fffefa',glint:'#7ad5ff'};
let traces=[];
const sat=x=>clamp(x,0,1);
const ease=x=>sat(x)**2*(3-2*sat(x));
const decay=(v,hold,end)=>1-ease((v-hold)/(end-hold));
function beginTrace(w,parry=false){
 const s={id:w.id,skin:w.owner===1?frost:fire,born:clock,ended:null,parry,
   dir:Math.sign(w.vx)||1,x:w.x,y:w.y,angle:Math.atan2(w.vy,Math.abs(w.vx)),track:[{x:w.x,y:w.y}],splinters:[]};
 traces.push(s);
}
function traceFor(w){return traces.find(s=>s.id===w.id&&s.ended===null)}
function trail(w){
 const s=traceFor(w);
 if(!s)return;
 s.track.unshift({x:w.x,y:w.y});
 if(s.track.length>23)s.track.pop();
 s.angle=Math.atan2(w.vy,Math.abs(w.vx))
}
function stopTrace(w,kind){
 const s=traceFor(w);if(!s)return;
 s.ended=clock;s.kind=kind;
 const solid=kind==='hit'||kind==='wall';
 if(solid){whoosh('crack');shakes=Math.max(shakes,kind==='hit'?5:3)}
 for(let i=0;i<(solid?47:24);i++){
  const a=(i%4===0?Math.PI:0)+(rand()-.62)*2.4;
  const v=25+rand()**1.4*(solid?144:94);
  s.splinters.push({dx:Math.cos(a)*v,dy:Math.sin(a)*v*.8,
   length:(4+rand()**2*32),width:rand()*3+.7,
   life:13+rand()*25,offset:rand()*6,glow:rand(),mark:'+/;.:*~'[i%7]});
 }
}
// The crest has no base shape. Whitespace holds the notches between the strokes.
// Origin at the frontmost glyph. Rows shear as the wave travels.
const crest = [
 " .' _",
 "     '==-._",
 "           `*xo.  .",
 "    .         '*Wb.  ,",
 "      `-._       Y8b.  :",
 "          '+x.    'K@p  .",
 "    .       'Xk.    0@L  .",
 "       -~-   >0M>   8@K   >",
 "    .    _.xWP'    j@P  '",
 "      ..^'       .dBP'  '",
 "              _+gBY'  '",
 "         _.-<xP^'  '",
 "     .-~^'     .",
 "  '"
];
const mirror={'/':'\\','\\':'/','(' : ')',')':'(','<':'>','>':'<','[':']',']':'['};
const int=n=>Math.floor(n);
const hash=n=>{const z=Math.sin(n*125.71+17)*43758.5453;return z-int(z)};
function glyph(g,char,x,y,alpha,color){
 if(alpha<.024)return;
 g.globalAlpha=sat(alpha);label(g,char,x,y,color)
}
function dissolve(c,f,id){
 const p=f*1.6-hash(id)*.55;
 return p>.96?' ':p>.66?'.':p>.39?':':p>.21?'+':c;
}
function drawWake(g,s,age,end){
 const track=s.track,k=s.skin;
 if(track.length<2)return;
 const alpha=decay(end,2,24);
 if(alpha<.01)return;
 font(g,10);
 // Ink breaks into offset strands, sampled from the real path including bends.
 const tracks=[' .  _ , .   -   .   .','    . --~:~ ...   .  ',' +==-. . =-   ~.   . ','-=#+ :.  - --  .    .',' +s- :_-  ~ .   .   .',' - :=. ~  .  .      .','   .  -+_   .  .    '];
 for(let strand=-3;strand<=3;strand++){
  const row=tracks[strand+3];
  const j=17+strand*3;
  const max=Math.min(track.length-1,15+Math.sin(j)*5);
  for(let i=1;i<max*2;i++){
   const u=i*.5,b=int(u),v=u/max,q=i+j*29;
   const z=track[b],n=track[b+1];
   const ch=row[(i+int(age*.43)+j)%row.length];
   if(ch===' ')continue;
   const off=strand*(4+2*Math.sin(age*.25+v*5))*(1+v)+Math.sin(5*v-age*.16+j)*v*19;
   const py=mix(z.y,n.y,u-b)+off*Math.cos(s.angle);
   const px=mix(z.x,n.x,u-b)-s.dir*off*Math.sin(s.angle);
   const f=1-(1-v*.64)*alpha;
   if(i<13 && Math.abs(strand)<3)continue;
   glyph(g,dissolve(ch,f,q),px,py-end*hash(q)*.8,(1-f)*.9,(q%5)?k.edge:k.hot)
  }
 }
}
function drawCrest(g,s,age,end,x,y){
 const k=s.skin;
 const done=s.ended!==null;
 const life=decay(end,4,21);
 if(!life)return;
 const width=(.63+.37*ease(age/6))*(1+.025*Math.sin(age*.45));
 const height=.66+.34*ease(age/5);
 const scatter=ease((end-1)/21);
 g.save();g.translate(x,y);g.rotate(s.angle*s.dir);
 font(g,Math.round(11*height));
 for(let i=0;i<crest.length;i++){
  const row=crest[i],r=i-7;
  for(let j=0;j<row.length;j++){
   let c=row[j];if(c===' ')continue;
   const id=i*61+j,h=hash(id);
   const d=22-j;
   const delay=done?1:sat((age-.23*d)*.82);
   const tx=-d*6.84*width+Math.sin(i*.62+age*.26)*d*.11;
   const ty=r*(r>0?10-2*ease((y-515)/50):10)*height+Math.sin(j*.64-age*.44)*d*.09;
   const bright='@WQ8BM'.includes(c);
   const f=done?sat((end-3+h*4)/20):0;
   const color=bright?k.hot:'0DgK%xoq'.includes(c)?k.white:h>.25?k.edge:k.mid;
   c=dissolve(c,f,id);
   if(s.dir<0)c=mirror[c]||c;
   const intensity=bright?1:.65+.32*h+.12*Math.sin(age*.57+i);
   glyph(g,c,s.dir*(tx+scatter*(h*77-32)),ty+scatter*(r*8-16+21*Math.sin(id)),intensity*delay*life,color);
  }
 }
 g.restore()
}
function launchDust(g,s,age){
 if(age>22||s.parry)return;
 const k=s.skin,fade=decay(age,2,22);
 font(g,11);
 for(let i=0;i<65;i++){
  const a=hash(i)*2-1,turn=i%3?1:-1;
  const t=sat((age-hash(i+7)*3)/21);
  const u=1-(1-t)**3;
  const x=s.dir*(u*(turn===1?86:32)*hash(i*9)+20*Math.abs(a)*u);
  const y=a*(11+62*u)*(.35+hash(i+12));
  if(turn<0&&Math.abs(y)<27)continue;
  const c=dissolve('/-:+~=>%'.charAt(i%8),t,i);
  glyph(g,c,s.x+x*Math.cos(s.angle)-s.dir*y*Math.sin(s.angle),s.y+y*Math.cos(s.angle)+s.dir*x*Math.sin(s.angle),fade*ease(t*7)*(.45+hash(i)),i%3?k.edge:k.hot);
 }
}
function breakDust(g,s,end){
 const tip=s.track[0],k=s.skin;
 if(end<10){
  font(g,12);
  for(let i=-9;i<=9;i++){
   const rise=1-Math.abs(i)*.088;
   const t=sat(end/9);
   const c=dissolve(i%3?'/':'#',t,i);
   glyph(g,s.dir===1?c:mirror[c]||c,tip.x+i*6*s.dir,tip.y-i*8,decay(end,2,10)*rise,k.white)
  }
 }
 for(const p of s.splinters){
  const f=(end-p.offset*.55)/p.life;
  if(f<0||f>=1)continue;
  const reach=1-(1-f)**3,dx=p.dx*reach,dy=p.dy*reach+f*f*26;
  const col=p.glow>.85?k.glint:p.glow>.53?k.white:k.edge;
  font(g,p.width>2.5?12:10);
  const c=f<.31?(Math.abs(p.dy)>Math.abs(p.dx)?0:1):2;
  const mark=c===0?(p.dx*p.dy*s.dir<0?'/':'\\'):c===1?'-':p.mark;
  glyph(g,dissolve(mark,f,p.length),tip.x+s.dir*dx,tip.y+dy,decay(f,.08,1),col);
 }
}
function drawTraces(g,sub){
 g.save();
 for(const s of traces){
  const age=clock-s.born+sub,end=s.ended===null?0:clock-s.ended+sub;
  const tip=s.track[0],prev=s.track[1]||tip;
  const x=s.ended===null?mix(prev.x,tip.x,sub):tip.x;
  const y=s.ended===null?mix(prev.y,tip.y,sub):tip.y;
  launchDust(g,s,age);
  drawWake(g,s,age,end);
  // Wisps peel away from the two tips, preserving the hollow gap.
  font(g,10);
  for(let j=0;j<29;j++){
   const f=(age*.04+j*.618)%1;
   const sign=j%2===0?1:-1;
   const t=f*1.8+j;
   const offset=sign*(21+15*f+Math.sin(t)*8);
   const off=offset*(sign>0?.82:1.24),back=27+f*147;
   const px=x-s.dir*(Math.cos(s.angle)*back+Math.sin(s.angle)*off);
   const py=y-Math.sin(s.angle)*back+Math.cos(s.angle)*off-f*end*.65;
   const ch=dissolve('=>:.~+-'[j%7],f,j);
   glyph(g,s.dir<0?mirror[ch]||ch:ch,px,py,ease((age-f*7)/4)*decay(f,0,1)*decay(end,0,15),j%3?s.skin.edge:s.skin.hot);
  }
  drawCrest(g,s,age,end,x,y);
  if(s.ended!==null)breakDust(g,s,end);
 }
 g.restore();
}
