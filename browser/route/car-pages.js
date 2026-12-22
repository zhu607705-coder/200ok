'use strict';

// The showroom, ad platforms, owner feed and rating cursor share the normal
// fighter. Only the test track takes control of the camera and vehicle input.
function createCarPages(g,{change,switchCar,beginFight}){
  const p=g.p,s=g.escort;
  const pages=['browse','ads','drive','comments','rate'];
  const links=[],scraps=[];
  const van=createShowroomVan(g,place);
  const ads=[{id:'offer',closeX:796,closeY:van.gate.y+28,closed:false}];
  const ad=ads[0];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const impactTime=reduced?.12:.62,launchTime=reduced?.16:.67,tiltTime=reduced?.19:.68;
  let incoming=null,departed=null,turnIn=0;
  function closing(){return entry>0||turnIn>0}
  function parkedView(){return s.phase==='comments'&&!feed.likes}
  function sideView(){return s.phase==='ads'||parkedView()}
  const stepHeight=350,liftHeight=220,firstY=313;
  const comments=[
    {id:'like',x:716,title:'云轩车友',text:'车机老弹广告，关都关不掉'},
    {id:'review2',x:417,title:'路人甲',text:'油门慢半拍，入弯还刹不住'},
    {id:'lift',x:119,title:'车主认证',text:'自动泊车直接停进绿化带了',pinned:true},
    {id:'like2',x:427,title:'杭州车友',text:'开着智驾自己往锥桶上撞'}
  ].map((b,i)=>({...b,w:344,y:firstY-i*stepHeight,thumbX:b.x+288,rise:0,age:0,count:0}));
  const maxScroll=comments.length*stepHeight;
  const feed={scroll:0,likes:0,falls:0,open:0,maxScroll,comments,atTop:false,
    get shelf(){return firstY+this.scroll-this.maxScroll}};
  const stars=Array.from({length:5},(_,i)=>({x:408+i*116,y:314,index:i+1}));
  const pen={stars,selected:5,ready:false,pressed:false,pressTime:0};
  const cursor={x:1004,y:205,tx:872,ty:301,fromX:1004,fromY:205,hp:3,mode:'watch',age:0,duration:0,hit:0,clicks:0};
  let drag=null,trial=null,result=null,cut=0,entry=0,jumpFrom=null,tapCooldown=0;
  const active=()=>pages.includes(s.phase);
  let field=null;
  const reviewText=()=>pen.text?.trim()||'';
  const link=(id,x,y,w,h,click)=>links.push({id,x,y,w,h,click});
  const inside=(q,b,r=0)=>q.x>=b.x-r&&q.x<=b.x+b.w+r&&q.y>=b.y-r&&q.y<=b.y+b.h+r;
  const closeTo=(x,y,dx,dy)=>Math.abs(x-p.x)<dx&&Math.abs(y-p.y)<dy;
  function place(x,y,on=null){
    g.release();g.bladeEffects?.clear();g.bullets=[];g.particles.length=0;g.trails.length=0;
    Object.assign(p,{x,y,px:x,py:y,vx:0,vy:0,on,face:1,drop:0,jumps:2,dive:false,burst:0,
      guard:0,slash:0,castPose:0,cooldown:0,stun:0,evade:0,land:0});
  }
  function next(phase){
    change(phase);links.length=0;drag=null;canvas.style.cursor='';
    s.mode=phase;tapCooldown=.17;
  }
  function enter(){
    if(s.phase!=='browse'||!s.model)return;
    s.angle=0;s.paint=0;s.spin=false;
    next('ads');van.start();tone(481,682,.11);
  }
  function cutPrice(){
    if(cut>.1)return;
    cut=1;g.fx(697,294,'#d43025',16);tone(653,320,.09);
  }
  function spin(){s.spin=!s.spin;if(s.model)s.paint=0;g.sound(535)}
  function galleryLinks(){
    if(s.model)link('test-drive',905,354,155,43,enter);
    link('compare',1070,354,156,43,()=>switchCar(1-s.model,false));
    if(s.model)link('test-tab',535,106,117,42,enter);
    link('photos',147,106,91,42,spin);
    link('orbit',56,360,146,38,spin);
    link('quote',594,271,332,50,cutPrice);
    for(const [i,t] of s.tabs.entries())link(t.id,t.x-t.w/2,t.y,t.w,43,()=>switchCar(i,false));
    for(let i=0;i<(s.model?6:3);i++){
      const x=s.model?335+i*42:427+i*47;
      link('color-'+i,x-18,358,36,42,()=>{s.paint=i;s.angle=0;s.spin=false;g.sound(610)});
    }
    for(let i=0;i<3;i++){
      link('trim-'+i,48,444+i*34,362,34,()=>{s.trim=i;s.paint=s.model?[2,1,0][i]:i;s.angle=0;s.spin=false;g.sound(458)});
      link('quote-'+i,1098,445+i*34,121,32,()=>{s.trim=i;cutPrice()});
    }
  }
  function closeAd(){
    if(ad.closed||!van.v.climbed||!closeTo(ad.closeX,ad.closeY+16,98,81))return;
    ad.closed=true;
    g.fx(ad.closeX,ad.closeY,'#e65231',22);
    g.impactPause=3;g.shake=reduced?0:.09;tone(746,136,.1);
    for(let i=0;i<12;i++)scraps.push({x:ad.closeX,y:ad.closeY,vx:Math.cos(i*2.4)*167,vy:-110-i*22,age:0,i});
    entry=impactTime+launchTime;jumpFrom={x:p.x,y:p.y};
    incoming=createYunxuanCourse(finishDrive);
    g.release();p.on=null;p.stun=entry+.07;p.slash=p.castPose=p.burst=0;
    drag=null;van.v.drag=null;van.v.vx=0;g.move=1;links.length=0;
  }
  function quickDrive(){
    if(s.phase!=='browse')return;
    van.start();
    incoming=createYunxuanCourse(finishDrive);
    startDrive();
  }
  function startDrive(){
    next('drive');g.release();g.bladeEffects?.clear();
    trial=incoming;incoming=null;
  }
  function finishDrive(log){
    departed=trial;trial.leave();trial=null;result=log;
    next('comments');van.start();
    turnIn=tiltTime;
    p.stun=turnIn;
  }
  function approach(dt){
    if(turnIn>0){
      turnIn=Math.max(0,turnIn-dt);
      if(!turnIn){departed=null;van.start();g.fx(p.x,p.y,'#308c96',10)}
      return;
    }
    if(entry>0){
      const before=entry;
      entry=Math.max(0,entry-dt);
      if(!entry){startDrive();return}
      if(before>launchTime&&entry<=launchTime){
        const b=van.geometry();
        g.fx(b.x-b.w*.22,b.top+16,'#f3ae05',28);
        g.shake=reduced?0:.14;g.impactPause=reduced?0:4;
        tone(192,43,.22);tone(85,537,.39,.09);
      }
      const k=clamp((impactTime+launchTime-entry)/(impactTime*.87),0,1),b=van.geometry();
      p.x=jumpFrom.x+(b.x+b.w*.119-jumpFrom.x)*k;
      p.y=jumpFrom.y+(b.base-b.w*.309+26-jumpFrom.y)*k-4*k*(1-k)*96;
      p.vx=p.vy=0;p.drop=.08;p.on=null;p.face=1;
      return;
    }
    if(sideView())van.tick(dt);
    if(s.phase==='ads'&&p.slash>0&&p.attackAge<.17)closeAd();
  }
  function like(){
    const b=comments[feed.likes];
    if(!b||p.on!==b.id||Math.abs(p.x-b.thumbX)>108)return;
    b.count=1;feed.likes++;
    g.move=1;van.v.vx=0;van.v.drag=null;drag=null;
    g.impactPause=3;
    g.fx(b.thumbX,b.top-21,'#e64d37',13);
    tone(420+feed.likes*51,980+feed.likes*61,.14);
  }
  function enterEditor(){
    if(s.phase!=='comments'||!feed.atTop)return;
    next('rate');g.move=1;g.platforms.length=0;build();place(254,523,'compose');
    tone(574,801,.09);
  }
  function showComments(){
    if(s.phase!=='rate'||pen.pressed)return;
    next('comments');g.platforms.length=0;build();
    place(621,feed.shelf,'club-summary');g.sound(526);
  }
  function commentTick(dt){
    const pressed=van.v.pressed;
    feed.open=clamp(feed.open+(pressed?1:-1)*dt*2.6,0,1);
    if(!pressed||feed.open<1||!feed.likes)return;
    const b=comments[feed.likes-1];
    b.age+=dt;
    // A sword hit lifts the card first. The page catches up just behind it.
    const k=clamp(b.age/.56,0,1);
    b.rise=liftHeight*(1-(1-k)**3);
    // Keep the lifted post visibly higher while the player stands on it.
    // The next jump, not an idle timer, advances the rest of the page.
    if(p.on!==b.id&&p.vy<0)b.departed=true;
    const target=stepHeight*feed.likes-(b.departed?0:167);
    const left=target-feed.scroll;
    const shift=left<1?left:Math.min(left*8,465)*dt;
    if(shift){
      feed.scroll+=shift;
      for(const a of [p,...g.bullets,...g.particles,...g.trails])a.y+=shift;
      p.py+=shift;
      for(const q of g.platforms)if(q.id!=='floor')q.y+=shift;
      for(const q of comments)q.top+=shift;
    }
    if(!feed.atTop&&p.on==='club-summary'&&feed.scroll===maxScroll){
      feed.atTop=true;tone(590,852,.12);
    }
    if(p.y>=608&&p.vy>=0){
      feed.falls++;
      place(b.x+b.w/2,b.top,b.id);
      g.fx(p.x,p.y,'#4b9aa3',8);
    }
  }
  function cursorMove(mode,x,y,duration){
    Object.assign(cursor,{mode,age:0,tx:x,ty:y,fromX:cursor.x,fromY:cursor.y,duration});
  }
  function select(i){
    if(pen.pressed||tapCooldown>0)return;
    pen.selected=i;g.sound(392+63*i);
    if(cursor.hp>0&&i<5&&cursor.mode==='watch')cursorMove('pounce',864,300,.34);
  }
  function hitCursor(){
    if(cursor.hit>0||!cursor.hp||cursor.mode==='watch')return;
    cursor.hp--;cursor.hit=.67;g.impactPause=4;g.shake=.08;
    g.fx(cursor.x,cursor.y,'#ea4834',19);tone(869,152,.12);
    if(!cursor.hp){pen.selected=5;cursorMove('flee',1350,51,.49)}
    else cursorMove('dodge',cursor.hp===2?445:1075,cursor.hp===2?251:435,.57);
  }
  function cursorTick(dt){
    const m=cursor;
    m.age+=dt;m.hit=Math.max(0,m.hit-dt);
    if(m.mode==='watch'&&m.age>.35)cursorMove('pounce',864,300,.34);
    const t=clamp(m.age/(m.duration||1),0,1),u=t*t*(3-2*t);
    if(m.mode!=='watch'){
      m.x=m.fromX+(m.tx-m.fromX)*u;
      m.y=m.fromY+(m.ty-m.fromY)*u-Math.sin(t*Math.PI)*(m.mode==='dodge'?92:40);
      if(t>=1){
        if(m.mode==='dodge')cursorMove('pounce',864,300,.85);
        else if(m.mode==='pounce'){
          pen.selected=5;m.clicks++;g.fx(872,starY,'#fbbd09',9);
          tone(612,371,.045);tone(622,355,.05,5/60);
          cursorMove('spam',864,300,1.45);
        }else if(m.mode==='spam'){
          cursorMove('dodge',m.clicks%2?490:1065,m.clicks%2?330:461,.39);
        }else if(m.mode==='flee')m.mode='gone';
      }
      if(m.mode==='spam'){
        m.y+=7*Math.sin(m.age*23);
        if(pen.selected<5&&m.age>.08)pen.selected=5;
      }
    }
    if(m.hp&&m.mode!=='watch'){
      if(p.slash>0&&p.attackAge<.18&&closeTo(m.x+22,m.y+27,119,93))hitCursor();
      for(const b of g.bullets)if(b.owner==='p'&&b.life>0&&Math.hypot(b.x-m.x-22,b.y-m.y-29)<40){
        hitCursor();b.life=0;
      }
    }
    if(!m.hp&&m.mode==='gone')pen.ready=true;
    if(pen.pressed&&(pen.pressTime+=dt)>.34){
      links.length=0;beginFight();
    }
  }
  const starY=314;
  function publish(){
    if(!pen.ready||pen.selected!==1||pen.pressed)return;
    pen.pressed=true;g.release();tone(530,856,.09);
  }
  function build(){
    links.length=0;
    if(s.phase==='browse')galleryLinks();
    if(closing())return;
    if(sideView()){
      van.build();
      if(s.phase==='ads'&&!van.v.latched)link('zoom',859,13,160,60,van.zoom);
      link('mount',1032,13,165,60,van.use);
    }
    if(s.phase==='comments'){
      for(const b of comments)b.top=b.y+feed.scroll-b.rise;
      if(!van.v.pressed||feed.open<1)return;
      for(const b of comments){
        if(b.top>84&&b.top<=610)g.platform(b.id,b.x,b.top,b.w);
      }
      const shelf=feed.shelf;
      if(feed.likes===comments.length&&shelf>95)g.platform('club-summary',57,shelf,1158);
      if(feed.atTop)link('compose',490,7,128,68,enterEditor);
    }
    if(s.phase==='rate'){
      if(!pen.pressed)link('club',392,7,98,68,showComments);
      g.platform('compose',193,523,894);
      g.platform('rating',328,373,619);
      for(const item of stars)link('star-'+item.index,item.x-51,item.y-50,102,100,()=>select(item.index));
      link('publish',869,426,165,65,publish);
    }
  }
  function melee(){
    if(s.phase==='browse'){
      if(p.on==='quote'||p.on?.startsWith('car-'))enter();
      else if(p.on==='listing'&&p.x<395){
        s.trim=(s.trim+1)%3;s.paint=s.model?[2,1,0][s.trim]:s.trim;s.angle=0;s.spin=false;cutPrice();
      }else if(p.on==='gallery'){
        if(p.x<212)spin();
        else{
          const i=Math.round((p.x-(s.model?335:427))/(s.model?42:47));
          if(i>=0&&i<(s.model?6:3)){s.paint=i;s.spin=false;s.angle=0;g.sound(610)}
        }
      }else if(closeTo(729,291,183,110))cutPrice();
      else for(const [i,t] of s.tabs.entries())if(closeTo(t.x,t.y,110,82))switchCar(i,false);
    }else if(s.phase==='ads'){
      closeAd();
    }else if(s.phase==='comments'){
      like();
    }else if(s.phase==='rate'){
      if(cursor.hp&&cursor.mode!=='watch'&&closeTo(cursor.x+20,cursor.y+23,128,95)){hitCursor();return}
      if(pen.ready&&closeTo(952,497,124,60)){publish();return}
      const st=stars.find(o=>closeTo(o.x,o.y+42,63,87));
      if(st)select(st.index);
    }
  }
  function tick(dt){
    cut=Math.max(0,cut-dt);tapCooldown=Math.max(0,tapCooldown-dt);
    if(closing()||s.phase==='ads'||s.phase==='comments'){
      approach(dt);
      for(const q of scraps){q.age+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=876*dt}
      while(scraps.length&&scraps[0].age>.7)scraps.shift();
      if(!closing()&&s.phase==='comments')commentTick(dt);
    }else if(s.phase==='rate')cursorTick(dt);
  }
  function command(key){
    if(closing())return true;
    if(sideView()&&van.command(key))return true;
    if(s.phase==='rate'&&pen.pressed)return true;
    return false;
  }
  function pointer(ev,q){
    if(trial){trial.pointer(ev,q);return true}
    if(!active())return false;
    if(closing())return true;
    if(drag?.car&&drag.id===ev.pointerId){
      if(ev.type==='pointermove'){
        if(Math.abs(q.x-drag.x)>9)drag.moved=true;
        if(drag.moved)van.v.drag=q.x;
      }else if(ev.type!=='contextmenu'){
        const zoom=!drag.moved&&drag.startedOnRoof&&ev.type==='pointerup';
        drag=null;van.v.drag=null;canvas.style.cursor='';
        if(zoom)van.zoom();
      }
      return true;
    }
    if(sideView()&&van.contains(q)){
      if(ev.type==='pointerdown'&&ev.button===0){
        enableAudio();canvas.focus({preventScroll:true});canvas.setPointerCapture(ev.pointerId);
        drag={id:ev.pointerId,x:q.x,car:true,moved:false,startedOnRoof:van.onRoof()};
        if(!van.onRoof())van.mount();
        canvas.style.cursor='grabbing';return true;
      }
      if(ev.type==='pointermove'&&!ev.buttons){canvas.style.cursor='grab';return true}
    }
    // Let the normal sword input hit the intruder even when it covers a star.
    if(s.phase==='rate'&&cursor.hp>0&&cursor.mode!=='watch'&&
       Math.hypot(q.x-cursor.x-21,q.y-cursor.y-30)<42)return false;
    if(drag&&drag.id===ev.pointerId){
      if(ev.type==='pointermove'){
        s.angle+=(q.x-drag.x)*.012;drag.x=q.x;
      }else if(ev.type!=='contextmenu'){drag=null;canvas.style.cursor=''}
      return true;
    }
    if(s.phase==='browse'&&!s.model&&inside(q,{x:905,y:354,w:155,h:43})&&ev.button!==2){
      if(ev.type==='pointermove'&&!ev.buttons)canvas.style.cursor='not-allowed';
      if(ev.type==='pointermove'||ev.type==='pointerdown')return true;
    }
    const target=links.find(b=>inside(q,b));
    if(target&&ev.type==='pointerdown'&&ev.button===0){
      enableAudio();canvas.focus({preventScroll:true});
      target.click();
      return true;
    }
    if(target&&ev.type==='pointermove'&&!ev.buttons){
      browserPointer.set(canvas,'link');return true;
    }
    if(s.phase!=='browse'||q.x<48||q.x>572||q.y<158||q.y>346)return false;
    if(ev.type==='pointermove'&&!ev.buttons){canvas.style.cursor='grab';return true}
    if(ev.type!=='pointerdown'||ev.button!==0)return false;
    canvas.setPointerCapture(ev.pointerId);drag={id:ev.pointerId,x:q.x};
    s.spin=false;if(s.model)s.paint=0;canvas.style.cursor='grabbing';return true;
  }
  const keys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',
    KeyW:'gas',ArrowUp:'gas',KeyS:'brake',ArrowDown:'brake',Space:'hand',KeyQ:'assist',KeyE:'park',KeyR:'reset'};
  function key(ev){
    const down=ev.type==='keydown',code=ev.code;
    if(trial){
      const k=keys[code];
      if(k&&!ev.repeat){if(down)enableAudio();trial.act(k,down)}
      return !!k||['KeyJ','KeyK','KeyE','ShiftLeft','ShiftRight'].includes(code);
    }
    if(closing())return ['KeyE','KeyQ','Enter'].includes(code);
    if(sideView()&&(code==='KeyQ'&&s.phase==='ads'||code==='KeyE')){
      if(down&&!ev.repeat){enableAudio();if(code==='KeyQ')van.zoom();else van.use()}
      return true;
    }
    if(code==='KeyQ'&&s.phase==='browse'){
      if(down&&!ev.repeat){enableAudio();switchCar(1-s.model,false)}
      return true;
    }
    if(!active()||!['KeyE','Enter'].includes(code))return false;
    if(!down||ev.repeat)return true;
    enableAudio();
    if(s.phase==='browse')enter();
    else if(s.phase==='rate')publish();
    return true;
  }
  function controls(hud,paused,view){
    if(s.phase==='rate'&&pen.ready&&!pen.pressed){
      if(!field){
        field=document.createElement('input');
        field.className='car-comment';field.type='text';field.maxLength=48;
        field.setAttribute('aria-label','评论');field.placeholder='评论（选填）';field.autocomplete='off';
        field.value=pen.text||'';
        field.addEventListener('input',()=>{pen.text=field.value});
        field.addEventListener('focus',()=>g.release());
        field.addEventListener('keydown',ev=>{
          if(!ev.isComposing&&['Escape','Enter'].includes(ev.key)){
            ev.preventDefault();field.blur();canvas.focus({preventScroll:true});
          }
        });
        hud.append(field);
      }
      const {x,y,sx,sy}=view;
      field.hidden=paused;
      const layout=[x,y,sx,sy].join('/');
      if(field.dataset.view!==layout){
        field.dataset.view=layout;
        field.style.cssText='left:'+(x+203*sx)+'px;top:'+(y+404*sy)+'px;width:'+638*sx+
          'px;height:'+91*sy+'px;font-size:'+Math.max(13,19*sy)+'px';
      }
    }else if(field){field.remove();field=null}

    trial?.controls(hud,g.touch&&!paused);
  }
  function release(){drag=null;van.v.drag=null;trial?.release()}
  function leave(){release();trial?.leave();incoming?.leave();field?.remove();field=null}
  function checkpoint(){
    if(active())return null;
    return {phase:s.phase==='final'?'final':['run','stopped'].includes(s.phase)?'run':'duel',result,paint:s.sportPaint,text:reviewText()};
  }
  function restore(saved){
    result=saved.result;s.sportPaint=saved.paint;pen.text=saved.text;beginFight(saved.phase);
  }
  function help(){
    if(trial)return g.touch?'左右转向，按住油门起步。点智驾自动过弯，刹车接管。':
      'W 油门，S 刹车，停稳后按住 S 倒车。A / D 转向，空格手刹。鼠标按住左键驾驶，右键刹车。Q 智驾，R 复位。';
    if(s.phase==='browse')return s.model?'点「立即试驾」或按 E。':'按 Q 切换车型。';
    if(s.phase==='ads')return g.touch?'点缩略图穿过广告，再点原图。跳上价签，挥剑砍掉 ×。':'A / D 开车，Q 切换缩略图和原图。空格跳上价签，J 砍掉 ×。';
    if(s.phase==='comments')return '用车压住「展开全部评论」。靠近砍赞，跳上下一条，点顶栏「发表评论」。';
    if(s.phase==='rate')return '点星星评分。挥剑赶走鼠标，选一星后点「发表」。';
    if(s.phase==='final')return '到自己的一星评论旁挥剑砍「取消」。已经删了就砍「撤销」。';
    return g.touch?'迎面挥剑弹反，下砸油门。':'迎面挥剑弹反。按 S 下砸油门。';
  }
  const art=makeCarPageArt(g,van,ad,scraps,feed,pen,cursor,()=>result);
  return {get active(){return active()},get driving(){return !!trial},get cut(){return cut},
    get boarded(){return turnIn>0||entry>0&&entry<=launchTime+impactTime*.13},
    get reviewText(){return reviewText()},enter,quickDrive,command,build,melee,tick,key,pointer,controls,
    release,leave,checkpoint,restore,help,retry(){trial?.reset()},driveStep(dt){trial.tick(dt)},
    draw(){
      if(trial)trial.draw();
      else if(s.phase==='ads'){
        const t=entry>0?clamp(1-entry/launchTime,0,1):0;
        art.ads(entry?1-Math.max(0,entry-launchTime)/impactTime:0,t);
        if(t>0)incoming.launch(t);
      }else if(s.phase==='comments'){
        art.comments();
        if(turnIn>0)departed.turn(turnIn/tiltTime,van.geometry());
      }
      else if(s.phase==='rate')art.rate();
      else return false;
      return true;
    },
    status(){
      const page=active()?s.phase:'boss';
      const base={page,links,result};
      if(trial)return {...base,trial:trial.status()};
      if(page==='ads')return {...base,ads,van:van.status(),entry,launch:entry>0&&entry<=launchTime};
      if(page==='comments')return {...base,feed,van:van.status(),turnIn};
      if(page==='rate')return {...base,pen,cursor};
      return base;
    }};
}
