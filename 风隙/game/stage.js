'use strict';
const paper='#effaff',blue='#87ebff',ember='#ff9565',gold='#ffdc9f';
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
let seed=38;
function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
function font(g,n=12,heavy=true){g.font=(heavy?'bold ':'')+n+'px Menlo,Consolas,monospace';g.textAlign='center';g.textBaseline='middle'}
function label(g,txt,x,y,color){g.fillStyle=color;g.fillText(txt,x,y)}
// Every scenic layer is a cached page of type. No contour, solid platform or
// painted disk lies underneath the marks.
function landscape(){
 const sky=surface(W,H),far=surface(1440,H),near=surface(1440,H),rock=surface(W,120);
 const g=sky.getContext('2d'),f=far.getContext('2d'),n=near.getContext('2d'),r=rock.getContext('2d');
 font(g,11);
 for(let i=0;i<226;i++){
  const x=rand()*W,y=78+rand()*290;
  g.globalAlpha=.15+rand()*.6;label(g,rand()>.96?'+':'.',x,y,'#b4c7d7');
 }
 // A broken disk caught in horizontal cloud
 font(g,10);
 const set=[' .',".:'",':~;', 'i;:-','+=/j','+xot','nhXs','mkq#'];
 for(let j=-11;j<=11;j++){
  const y=201+j*10;
  for(let i=-20;i<=20;i++){
   const x=435+i*6;
   const d=Math.hypot(i/17,j/10.5);
   const density=Math.min(1.1,(1.09-d)*5)*(.8-j*.034);
   const cloud=j===-3&&i<-1||j===3&&i>-6||j===7&&i<5;
   const v=density*(cloud?.08:.93)+rand()*.29-.10;
   if(v<.08||d>1.09)continue;
   let s=set[clamp(Math.floor(v*7.2),0,7)];
   g.globalAlpha=clamp(.28+v*.63,0,1);
   label(g,s[Math.floor(rand()*s.length)],x,y,'#e5c6a0')
  }
 }
 for(let i=0;i<38;i++){
  const x=rand()*W,y=126+Math.floor(rand()*17)*10;
  const len=6+rand()*33;
  for(let j=0;j<len;j++){
   g.globalAlpha=rand()*.46*Math.sin(Math.PI*j/len);
   label(g,rand()>.5?'-':'_',x+j*6,y,'#899caf')
  }
 }
 const range=(c,keys,size,tone,phase,amp)=>{
  font(c,size);
  for(let x=0;x<1440;x+=size*.61){
   const i=keys.findIndex(k=>k[0]>x),[l,a]=keys[i-1],[r,b]=keys[i];
   const base=mix(a,b,(x-l)/(r-l))+Math.sin(x*.027+phase)*13+Math.sin(x*.077)*4+rand()*6;
   const face=Math.sin(x*.029+phase)+Math.sin(x*.064)*.4;
   for(let j=0;j<14;j++){
    const y=(Math.round(base/size)+j)*size;
    if(y>561||x>=985&&x<=1150&&y<=282)continue;
    const d=Math.max(0,1-j/12)*Math.min(1,(563-y)/56);
    let q=rand();
    if(q>.45+.54*d)continue;
    const palette=j<2?(face>0?'x+/:~.':"^*.l\\:"):(face>0?"..' /;:-- ":'.: +|..:  ');
    c.globalAlpha=amp*(.36+rand()*.64)*d*(face>0?1:.78);
    label(c,palette[Math.floor(rand()*palette.length)],x,y,tone);
   }
  }
 };
 range(f,[[0,259],[172,164],[276,236],[420,301],[520,363],[690,247],[750,276],[890,185],[1024,284],[1260,151],[1440,290]],10,'#778ca0',0,.69);
 range(f,[[0,340],[245,268],[382,389],[565,440],[704,424],[877,304],[946,337],[1064,284],[1277,260],[1440,184]],11,'#577692',3,.49);
 const temple=[
 "            |            ",
 "            +            ",
 "          _/|\\_          ",
 "      __/xII|IIx\\__      ",
 "    ~^^^|:o:o:o:|^^^~    ",
 "        /=======\\        ",
 "   '---/xXII|IIXx\\---'   ",
 "    ^^ |:o::o::o:| ^^    ",
 "     _/===========\\_     ",
 " '=-/xXxxXI|||IXxxXx\\-=' ",
 "   ^^ ||o||]+[||o|| ^^   ",
 "     _||/|| | ||\\||_     "
 ];
 font(n,12);
 for(const [j,row] of temple.entries())for(const [i,ch] of [...row].entries()){
  if(ch!==' ')label(n,ch,985+i*7,163+j*12,ch==='o'?'#dfa67e':'#687e90')
 }
 range(n,[[0,288],[250,355],[390,428],[601,529],[747,521],[953,349],[1070,313],[1140,327],[1320,236],[1440,332]],11,'#526e85',1,.7);
 for(let i=0;i<24;i++){
  const x=i<12?rand()*305:1160+rand()*270,top=226+rand()*174;
  const s=rand()>.7?13:9;
  font(n,s);
  for(let y=top;y<518;y+=s){
   const w=(y-top)*.12*(.7+rand()*.45);
   for(let j=-w;j<=w;j+=s*.65){
    n.globalAlpha=(.11+.37*rand())*Math.min(1,(515-y)/100);
    label(n,Math.abs(j)<3?'|':(j<0?'/.-+':'~.\\+')[Math.floor(rand()*4)],x+j,y,'#4a657c')
   }
  }
 }
 font(r,12);
 for(let i=0;i<183;i++)for(let j=0;j<6;j++){
  r.globalAlpha=(1-j/6)*(j===0?.85:.24+rand()*.76);
  const row=j?'.:~+;i/..:;':'===+===';
  label(r,row[Math.floor(rand()*row.length)],i*7,j*11+4,j?'#50677b':'#91abb8')
 }
 return {sky,far,near,rock}
}
const scene=landscape();
function background(g,pan){
 if(closeUp){
  g.save();g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  g.globalAlpha=.54;
  g.drawImage(scene.sky,0,0);
  g.drawImage(scene.far,-80-pan*.28,0);
  g.drawImage(scene.near,-80-pan*1.7,0);
  g.restore()
 }else g.drawImage(scene.sky,0,0);
 if(!closeUp)g.drawImage(scene.far,-80-pan*.26,0);
 font(g,11);
 for(let i=0;i<82;i++){
  const x=(i*127.134+clock*.16)%1370-55,y=180+(i*91.9)%265+8*Math.sin(clock/95+i);
  g.globalAlpha=.44;label(g,i%5?'.':'-',x,y,'#a2b6cc')
 }
 g.globalAlpha=1;if(!closeUp)g.drawImage(scene.near,-80-pan,0);
 for(let i=0;i<75;i++){
  const x=(i*147.3+clock*.44)%1400-70,y=320+((i*21.41)%275)+Math.sin(clock/60+i)*18;
  g.globalAlpha=.5+.28*Math.sin(i*7+clock*.03);
  label(g,i%9===0?'+':'.',x,y,i%4===0?'#ffbe8d':'#c2dcec')
 }
 g.globalAlpha=1;
 if(closeUp){
  font(g,5);
  for(let i=-50;i<=50;i++){
   const x=(Math.round(players[0].x/4)+i)*4;
   label(g,'=',x,floor+2,'#7899a8');
   label(g,'.+:-'[i&3],x,floor+7,'#3c5867');
  }
 }else g.drawImage(scene.rock,0,floor);
 for(const p of platforms.slice(1)){
  font(g,13);
  for(let x=p.l+8;x<p.r-3;x+=8){
   const end=x<=p.l+8||x>p.r-12;
   label(g,end?'+':'=',x,p.y+3,end?'#ffdb97':'#9bb8c7');
   label(g,'~-x^./'[(x+1)%6],x,p.y+12,'#455a69')
  }
 }
 for(const s of spikes){
  font(g,16);
  for(let x=s.l+9;x<s.r;x+=19)label(g,'/\\',x,s.y+9,'#f18d6c')
 }
}
