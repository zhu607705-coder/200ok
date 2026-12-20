'use strict';
let sound=true,audio=null;
function unlock(){
 if(!sound)return;
 if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(Audio)audio=new Audio()}
 if(audio?.state==='suspended')audio.resume().catch(()=>{});
}
function whoosh(kind){
 if(!sound||!audio||audio.state==='closed')return;
 const cfg={wave:[.72,3800,210,.31],crack:[.41,6500,145,.35],slash:[.21,3800,640,.18],hit:[.19,740,93,.44],dash:[.29,1100,130,.22],clash:[.38,5200,510,.23],jump:[.17,260,910,.09],jump2:[.22,330,1570,.11],land:[.16,360,84,.22],bounce:[.24,2500,240,.15],brake:[.14,1700,430,.09]}[kind];
 if(!cfg)return;
 const [dur,a,b,vol]=cfg,t=audio.currentTime;
 // Noise is immutable. Generate it once, not during every frame of a combo.
 if(!whoosh.noise||whoosh.noise.sampleRate!==audio.sampleRate){
  const buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  whoosh.noise=buffer;
 }
 const d=whoosh.noise,offset=Math.random()*(1-dur);
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=audio.createGain();
 src.buffer=d;filter.type='bandpass';filter.Q.value=.72;filter.frequency.setValueAtTime(a,t);filter.frequency.exponentialRampToValueAtTime(b,t+dur*.87);
 const attack=kind==='hit'||kind==='clash'||kind==='crack'?.003:.014;
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(vol,t+attack);env.gain.exponentialRampToValueAtTime(.0001,t+dur);
 src.connect(filter).connect(env).connect(audio.destination);src.start(t,offset,dur);
 if(kind==='wave'||kind==='crack'){
  const w=kind==='wave';
  const wash=audio.createBufferSource(),band=audio.createBiquadFilter(),amp=audio.createGain();
  wash.buffer=d;band.type='lowpass';band.Q.value=1.8;
  band.frequency.setValueAtTime(w?300:1500,t);
  band.frequency.exponentialRampToValueAtTime(w?1700:470,t+.085);
  band.frequency.exponentialRampToValueAtTime(120,t+dur);
  amp.gain.setValueAtTime(.001,t);amp.gain.exponentialRampToValueAtTime(w?.25:.32,t+(w?.06:.009));amp.gain.exponentialRampToValueAtTime(.001,t+dur);
  wash.connect(band).connect(amp).connect(audio.destination);wash.start(t,offset,dur);
 }
 if(['wave','hit','bounce','jump2','crack'].includes(kind)){
  const tone=audio.createOscillator(),gain=audio.createGain();
  tone.frequency.setValueAtTime(kind==='wave'?180:kind==='jump2'?650:125,t);
  tone.frequency.exponentialRampToValueAtTime(kind==='jump2'?1000:48,t+dur*.6);
  gain.gain.setValueAtTime(.06,t);gain.gain.exponentialRampToValueAtTime(.0001,t+dur*.8);
  tone.connect(gain).connect(audio.destination);tone.start(t);tone.stop(t+dur)
 }
}

const cool=['#fff','#bcfaff','#78dbff','#64b9fa'],warm=['#fffade','#ffba7b','#ff7649','#e16850'],mist=['#e3f1fc','#90b7cf','#779cb9','#a8d4db'];
function spray(x,y,vx,vy,life,colors,gravity=0,chars='.:+;*=~',size=11){
 particles.push({x,y,vx,vy,gravity,age:0,life,chars:chars[Math.floor(rand()*chars.length)],color:colors[Math.floor(rand()*colors.length)],size:size*(.55+rand()*.74)});
}
function effect(kind,x,y,dir=1,d=0,id=0){
 whoosh(kind);
 const ring=(radius,span,palette)=>arcs.push({kind,x,y,dir,d,id,radius,span,palette,age:0});
 if(kind==='slash'){
  ring(76,13,cool);
  for(let i=0;i<17;i++){
   const a=rand()*Math.PI-1.57;
   spray(x+dir*44*Math.cos(a),y+44*Math.sin(a),d?rand()*8-4:dir*rand()*6,d?d*rand()*7:rand()*6-3,9+rand()*10,cool)
  }
 }else if(kind==='hit'||kind==='clash'||kind==='bounce'){
  shakes=Math.max(shakes,kind==='bounce'?2:5);ring(57,12,warm);
  for(let i=0;i<48;i++){
   const a=rand()*TAU,v=rand()*9+1;
   spray(x,y,Math.cos(a)*v,Math.sin(a)*v,12+rand()*17,i%4?warm:cool,.12,'x/\\!+<>=#',13);
  }
 }else if(kind==='dash'||kind==='trail'){
  if(kind==='dash')ring(61,12,cool);
  for(let i=0;i<(kind==='dash'?42:8);i++){
    spray(x+rand()*18,y+rand()*58-29,-dir*(2+rand()*8),rand()*3-1.5,7+rand()*17,cool,0,'-~:+<>');
  }
 }else{
  const n={foot:3,brake:34,jump:30,jump2:42,land:Math.round(16+40*d)}[kind];
  if(kind==='jump'||kind==='jump2'||kind==='land')ring(kind==='jump2'?55:45,14,kind==='jump2'?cool:mist);
  for(let i=0;i<n;i++){
   const v=(kind==='brake'?dir:kind==='foot'?-dir:2*rand()-1)*(1+rand()*5);
   spray(x+rand()*26-13,y-4,v,kind==='jump2'?rand()*5:-(kind==='foot'?1.25:3.6)*rand(),9+rand()*(kind==='foot'?9:19),kind==='brake'?warm:kind==='jump2'?cool:mist,.14,'.x^~;:+',kind==='foot'?9:13)
  }
 }
}
function updateEffects(){
 for(const p of particles){
  p.age++;p.x+=p.vx;p.y+=p.vy;p.vx*=.945;p.vy=p.vy*.96+p.gravity;
  if(p.y>floor){p.y=floor;p.vy*=-.33}
 }
 particles=particles.filter(p=>p.age<p.life).slice(-850);
 arcs=arcs.filter(a=>++a.age<a.span);shadows=shadows.filter(a=>++a.age<12);
 shakes*=.78;
}
// Pose data and foot anchor are supplied by Cursor v13.
function actor(g,p,fraction,ghost=false){
 const x=mix(p.px,p.x,fraction),y=mix(p.py,p.y,fraction);
 cursorV13.render(g,p,fraction,ghost);
 if(ghost)return;
 if(iaido.shown(p.iai)){iaido.draw(g,p,1,clock/60,true);return}
 const sl=p.slash;
 if(iaido.single&&p.kind==='human')iaido.sheath(g,p,1,p.face,true);
 g.save();g.translate(x,y);g.scale(p.face,1);
 const cut=sl&&clamp((sl.age+1)/5,0,1);
 const angle=sl?sl.d*Math.PI/2+(p.backhand?mix(.87,-1.18,cut):mix(-1.18,.87,cut)):
    p.recoil?p.angle+Math.pow(p.recoil/14,4)*.42:-.42;
 const blade=(hand,rot,len,back)=>{
  g.save();g.translate(9*hand,-39);g.scale(hand,1);g.rotate(rot);
  cursorV13.sword(len,clock/60,{ctx:g,night:true,back,cast:!!p.recoil&&hand===1,attack:!!sl});g.restore()
 };
 if(!iaido.single||p.kind!=='human')blade(-1,.47,33,!p.backhand);
 blade(1,angle,sl?60:44,p.backhand);
 if(p.stun){font(g,15);label(g,'!',0,-110,ember)}
 g.restore();
}
function drawFx(g){
 g.save();
 for(const a of arcs){
  const t=a.age/a.span,r=a.radius*(1-(1-t)**3);
  g.save();g.translate(a.x,a.y);
  const slash=a.kind==='slash',dash=a.kind==='dash',hit=['hit','clash','bounce'].includes(a.kind);
  font(g,slash?12:10);
  const amount=slash?55:dash||hit?28:21;
  for(let i=0;i<amount;i++){
   const u=i/(amount-1);
   const th=slash?(u-.5)*2.8+a.d*Math.PI/2:u*TAU;
   const distance=slash?64+25*t:r;
   const noise=hash(11*i+a.x);
   const dx=Math.cos(th),dy=Math.sin(th);
   const x=(distance+(noise-.5)*10*t)*dx*(dash?.35:1);
   const y=distance*dy*(hit||dash?1:slash?.92:.17);
   let mark=slash?(Math.abs(dx)>.85?'|':Math.abs(dy)>.88?'-':dx*dy<0?'/':'\\'):hit?'+':dash?':':'-';
   if(a.dir<0)mark=mirror[mark]||mark;
   const tail=(slash&&i>0&&i<amount-1);
   if(tail&&i%2===0)glyph(g,dissolve('x%K#@B'[i%6],t,i),a.dir*x*.905,y*.905,(1-t)*Math.sin(u*Math.PI),a.palette[1]);
   glyph(g,dissolve(mark,t,noise),a.dir*x,y,(1-t)*(slash?1.38:.83),a.palette[i%3]);
  }
  g.restore()
 }
 if(particles.length){
  const buckets=drawFx.b||(drawFx.b=Array.from({length:33},()=>[]));
  let minS=32,maxS=0;
  for(let i=0;i<particles.length;i++){
   const p=particles[i];
   const sz=Math.min(32,Math.max(7,Math.round(p.size)));
   if(sz<minS)minS=sz;
   if(sz>maxS)maxS=sz;
   buckets[sz].push(p);
  }
  for(let sz=minS;sz<=maxS;sz++){
   const list=buckets[sz];
   if(!list.length)continue;
   font(g,sz);
   for(let i=0;i<list.length;i++){
    const p=list[i],fade=p.age/p.life;
    glyph(g,dissolve(p.chars,fade,p.size),p.x,p.y,decay(fade,.10,1),p.color);
   }
   list.length=0;
  }
 }
 g.restore()
}
function hud(g,p){
 g.save();const x=p.id===1?34:W-34,dir=p.id===1?1:-1;
 const c=p.id===1?blue:ember;
 font(g,14);g.textAlign=dir===1?'left':'right';
 label(g,p.id===1?'01  CURSOR':p.kind==='target'?'靶偶  02':p.kind==='bot'?'对手  02':'CURSOR  02',x,28,c);
 for(let i=0;i<5;i++){
  font(g,13);label(g,i<p.hp?'[##]':'[  ]',x+dir*(15+i*34),47,i<p.hp?c:'#455761');
 }
 for(let i=0;i<3;i++){
  font(g,13);label(g,i<p.energy?'+++':'...',x+dir*(12+i*29),61,i<p.energy?gold:'#475360');
 }
 font(g,12);
 const full=Math.min(12,Math.floor(p.stamina*4+.0001));
 const slots='|'.repeat(full)+'.'.repeat(12-full);
 label(g,'体力',x+dir*13,81,p.stamina<1?ember:'#aec8ce');
 for(let i=0;i<3;i++)label(g,'['+slots.slice(i*4,i*4+4)+']',x+dir*(55+i*45),81,p.stamina<1?ember:c);
 label(g,dir===1?'>>':'<<',x+dir*110,61,p.delay?'#4b5b6a':c);
 label(g,'^',x+dir*134,63,p.jumps?'#d1e6f4':'#40505c');
 label(g,'<>',x+dir*156,61,p.charge?'#394b5b':paper);
 g.restore()
}
function draw(fraction=1){
 const g=ctx;
 g.save();g.scale(canvas.width/W,canvas.height/H);g.fillStyle='#090d13';g.fillRect(0,0,W,H);
 g.save();
 const focus=players[0];
 camera.zoom=closeUp?3.5:1;
 camera.x=closeUp?clamp(mix(focus.px,focus.x,fraction)-W/(2*camera.zoom),0,W-W/camera.zoom):0;
 camera.y=closeUp?clamp(mix(focus.py,focus.y,fraction)-61-H/(2*camera.zoom),0,H-H/camera.zoom):0;
 g.translate(Math.sin(clock*7)*shakes,Math.cos(clock*4)*shakes*.6);
 g.scale(camera.zoom,camera.zoom);g.translate(-camera.x,-camera.y);
 background(g,(players[0].x-640)*.055);
 if(ball){
  font(g,19);label(g,'(O)',ball.x,ball.y,gold);
  font(g,11);for(let i=0;i<9;i++){const a=i*TAU/9+clock*.035;label(g,'+',ball.x+Math.cos(a)*20,ball.y+Math.sin(a)*20,'#ffd685')}
 }
 for(const f of forks){font(g,20);label(g,f.live?'<*>':'<.>',f.x,f.y,f.live?blue:'#90b6c9')}
 for(const s of shadows){
  g.globalAlpha=.26*(1-s.age/12);actor(g,{...players[s.id-1],px:s.x,x:s.x,py:s.y,y:s.y,face:s.face,dash:2},1,true);
 }
 g.globalAlpha=1;
 for(const p of players)actor(g,p,freeze||paused||winner?1:fraction);
 drawAim(g);
 drawTraces(g,freeze||winner||paused?1:fraction);
 drawFx(g);
 if(debug){
  for(const p of players){
   for(const b of active(p)?[area(p),slashBox(p)]:[area(p)]){
    g.strokeStyle='#fff';g.strokeRect(b.x-b.w,b.y-b.h,b.w*2,b.h*2)
   }
  }
  for(const a of platforms){g.strokeStyle=blue;g.strokeRect(a.l,a.y,a.r-a.l,12)}
  font(g,13);label(g,[...keys].join(' + '),640,125,blue)
  font(g,15);label(g,'F'+frame+'   '+players.map(p=>p.last+' · '+(p.slash?13-p.slash.age:0)+'f').join('    '),640,105,paper)
 }
 g.restore();
 if(closeUp){
  g.fillStyle='#090d13dd';g.fillRect(0,0,W,97);g.fillRect(0,638,W,82)
 }
 for(const p of players)hud(g,p);
 if(demo){
  const cues=[[0,'移动与刹车','D'],[47,'急停','松开 D'],[66,'水平发波','鼠标右键'],[95,'转身','A'],[120,'跳向弹球','D + 空格'],[161,'下劈高弹','S + 左键 · 按住空格'],[182,'空中冲刺','双击 D'],[217,'落地',''],[234,'接近目标','D'],[251,'命中接波','左击 → 右击'],[278,'上挑接跳','W + 左键 → 空格'],[336,'下穿','S + 空格'],[350,'空冲下劈 · 低弹','双击 A → 向下左击'],[392,'放置音叉','点击音叉'],[410,'跃起','A + 空格'],[453,'借力高弹','S + 左键 · 按住空格'],[471,'二段跳','空格'],[506,'冲刺接刀','双击 A → 左击'],[550,'斜向发波','瞄准天空 · 右击']];
  const [,action,hotkey]=cues.filter(t=>t[0]<=clock).at(-1);
  font(g,17);label(g,action,640,663,paper);font(g,14);label(g,hotkey,640,689,gold);
  font(g,10);label(g,'-'.repeat(Math.floor(clock*64/616)),640,709,'#496376')
 }
 if(winner||paused){
  g.fillStyle='#040d18ad';g.fillRect(0,0,W,H);
  font(g,32);label(g,winner?(winner==='draw'?'平局':mode==='ai'&&winner===2?'对手胜出':winner+'P 胜出'):'已暂停',640,333,paper);
  font(g,16);label(g,winner?'点击重置再来一局':'点击继续',640,382,blue)
 }
 g.restore()
}
