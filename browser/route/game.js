'use strict';
const routePlay=(()=>{
  const media=routeMedia();
  const portraits=()=>W<H*.94 && W<840;
  const handheld=()=>navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches;
  const isTouch=()=>game?.number===4?handheld():navigator.maxTouchPoints>0||W<650;
  const names=routeNames;
  const descriptions=[
    '左右移动，站在青色裂口上按空格劈穿，按住可连劈。实心处按空格跳过障碍。躲开上方的吞噬者，进入新频道自动存档。到底后砍「展开全文」搭桥，击碎热榜核心，获得二段跳前往懂车帝。',
    '切换对比车型，利用伸缩参数条起跳。留意试驾预警，跳上车顶可借力。',
    '用输入框或快捷提问生成道路。击破回声的两条引用，再到输入框右下角打断深度思考。',
    '切换视频时，位置和物品都会保留。找电音现场的火花，利用街头音响台回到厨房融冰，近身击中评论。收藏星可以存档，左下角的暂停键能让弹幕定格成跳板。直播中避开红色礼物和火箭，定格后踩上冰蓝礼物。'
  ];
  let lastTabs='',restoreDesk=null;
  function tabs(g){
    const loading=g.phase==='transfer',won=g.phase==='rest'||loading;
    const reached=loading?5:g.number;
    const offline=loading&&g.transition>=3.1;
    const digging=g.number===1&&g.digging;
    const state=[reached,won,offline,digging].join('-');
    if(lastTabs===state)return;
    lastTabs=state;
    hud.classList.toggle('digging',digging);
    hud.querySelector('[data-move=jump]').textContent=digging?'下劈':'跳';
    hud.classList.toggle('unplugged',offline);
    $('nav').innerHTML=Array.from({length:reached},(_,i)=>{
      const icon=i===2||i===3?`<img width="16" height="16" src="${siteUI.asset(i===2?'work.png':'douyin.ico')}" alt="">`:
        `<b style="background:${['#ef3b42','#ffc929','','','#2679fa'][i]};color:${i===1?'black':'white'}">${['头','车','','','飞'][i]}</b>`;
      const clickable=i<4&&!loading;
      const tag=clickable?'button':'span';
      const attr=clickable?` type="button" data-run="station" data-station="${i+1}" title="切换到${names[i]}"`:'';
      return `<${tag} class="run-tab"${attr} ${i===reached-1?'aria-current="page"':''}>${icon}<span>${g.echo&&i===2?'豆包工作':names[i]||'飞书'}</span>${i<reached-1||(i===reached-1&&won)?'<em>✓</em>':''}${i===4?'<i></i>':''}</${tag}>`;
    }).join('');
    $('[aria-current=page]').scrollIntoView({block:'nearest',inline:'nearest'});
  }
  let game=null,hud,paused=false,help=false,carry=0,origin='',ended=false;
  const $=s=>hud.querySelector(s);
  const pointers=new Map();
  let orbit=null,stream=null,typing=false;
  function setBroadcastChrome(on){
    hud.classList.toggle('broadcasting',on);
    $('.broadcast-address').hidden=!on;
  }
  function ensureRoom(){
    if(game?.number!==4||game.phase!=='boss'){
      if(hud.classList.contains('broadcasting'))setBroadcastChrome(false);
      stream?.destroy();stream=null;typing=false;return;
    }
    if(!stream){
      setBroadcastChrome(true);
      stream=makeStreamRoom(hud,{battle:true,onGift:i=>!paused&&!typing&&game.sendGift(i),onLayout:()=>render(),onFocus:on=>{
        typing=on;stopInput();
      }});
      hud.insertBefore(stream.el,$('.run-modal'));
    }
    stream.sync(game);
  }
  function screen(){
    // A question submitted from a portrait workbench stays in portrait.
    if(game?.echo?.inline&&portraits()&&H>=525){
      const bottom=isTouch()?55:0,top=88,sx=W/1280;
      const sy=Math.min(sx*1.38,(H-top-bottom-143)/516);
      return {compactDesk:true,rot:false,w:W,h:H,top,bottom,sx,sy,x:0,y:H-bottom-143-516*sy};
    }
    const rot=portraits()&&(game?.number!==4||handheld()), w=rot?H:W,h=rot?W:H;
    const top=(game?.echo||game?.number===1)&&h>=525?88:h<525?34:44,bottom=isTouch()?h<480?44:55:0;
    if(stream&&game?.phase==='boss'){
      const f=stream.field;
      const sw=f.clientWidth,sh=f.clientHeight;
      const scale=Math.min(sw/1280,sh/660);
      const sx=Math.min(sw/1280,scale*1.16),sy=Math.min(sh/660,scale*1.15);
      return {rot,w,h,sx,sy,top,bottom,x:stream.el.offsetLeft+f.offsetLeft+(sw-1280*sx)/2,y:stream.el.offsetTop+f.offsetTop+(sh-660*sy)/2};
    }
    const scale=Math.min(w/1280,(h-top-bottom)/660);
    const sx=Math.min(scale*1.12,w/1280),sy=Math.min(scale*(game?.number===4?1:1.13),(h-top-bottom)/660);
    const stacked=game?.number===4&&!rot&&w<840&&h>w*.55+305&&['manual','climb'].includes(game.phase);
    return {rot,w,h,sx,sy,top,bottom,x:(w-1280*sx)/2,y:stacked?top:top+(h-top-bottom-660*sy)/2,stacked};
  }
  function local(x,y){
    const v=screen();
    return {x:((v.rot?y:x)-v.x)/v.sx,y:((v.rot?W-x:y)-v.y)/v.sy};
  }
  function resizeHud(){
    if(!game)return;
    const v=screen();
    hud.classList.toggle('echo-tabs',!!game.echo);
    hud.classList.toggle('live-stack',game.number===4&&!v.rot&&v.w<840&&v.h>v.w*.55+305);
    hud.style.cssText=`width:${v.w}px;height:${v.h}px;--bar:${v.top===88?41:v.top}px;--touch:${v.bottom}px;transform:${v.rot?'translateX('+W+'px) rotate(90deg)':'none'}`;
    hud.classList.toggle('news-tabs',game.number===1);
    $('.news-address').hidden=game.number!==1||v.top!==88;
    $('.run-touch').hidden=!isTouch();
    hud.classList.toggle('compact',v.w<900||v.h<525);
  }
  function createHud(){
    hud=document.createElement('section');hud.id='run-hud';
    const navigation=`<button class="history-arrow" data-run="home" aria-label="返回新标签页" title="返回">${siteUI.ico('back',21)}</button>
      <button class="history-arrow" disabled aria-label="前进">${siteUI.ico('forward',21)}</button>`;
    hud.innerHTML=`<header><button data-run="home" title="返回新标签页" aria-label="返回新标签页">‹</button>
      <button class="newtab-link" data-run="home"><i></i>新标签页</button>
      <nav aria-label="当前进度"></nav>
      <button data-run="restart" aria-label="重新开始" title="重新开始 R">↻</button>
      <button data-run="pause" aria-label="暂停" title="暂停 P">Ⅱ</button>
      <button data-run="help" aria-label="操作方式" title="操作方式">?</button>
      </header>
      <div class="broadcast-address" hidden>
        ${navigation}<button data-run="restart" title="刷新直播间">↻</button>
        <div><img src="${siteUI.asset('douyin.ico')}" width="17" alt="">live.douyin.com/200404</div>
        <button data-run="pause" aria-label="暂停直播">Ⅱ</button><button data-run="help" aria-label="直播互动说明">⋮</button>
      </div>
      <div class="news-address" hidden>
      ${navigation}
      <button data-run="restart" aria-label="刷新关卡">↻</button>
      <div><b>头</b>https://www.toutiao.com<span aria-hidden="true">☆</span></div>
      <button data-run="pause" aria-label="暂停或继续">Ⅱ</button><button data-run="help" aria-label="游戏菜单">⋮</button>
      </div>
      <div class="run-touch">${[['left','◀'],['right','▶'],['down','↓'],['dash','闪'],['jump','跳'],['blade','斩'],['wave','波']].map(([key,label])=>`<button data-move="${key}">${label}</button>`).join('')}</div>
      <div class="run-modal" hidden><section><small></small><h2></h2><div class="run-copy"></div>
        <div class="run-actions"><button data-run="home">返回</button><button data-run="continue"></button></div></section></div>`;
    document.body.append(hud);
    hud.addEventListener('click',ev=>{
      const button=ev.target.closest('button');if(!button||!game)return;
      button.blur();enableAudio();

      switch(button.dataset.run){
        case 'home':leave();break;
        case 'pause':if(!ended)pause(!paused);break;
        case 'help':if(!ended)pause(!paused||!help,true);break;
        case 'restart':start(game.number);break;
        case 'continue':advance();break;
        case 'station':{
          const target=Number(button.dataset.station);
          if(target>=1&&target<=4&&target!==game.number)start(target);
          break;
        }
      }
    });
    hud.addEventListener('pointerdown',ev=>{
      const target=ev.target.closest('[data-move]');if(!target||paused||!game||ended)return;
      ev.preventDefault();enableAudio();target.setPointerCapture(ev.pointerId);
      pointers.set(ev.pointerId,target.dataset.move);
      game.act(target.dataset.move);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(type,release);
  }
  // A real workbench question can start the encounter in one action.
  function askEcho(text,route){
    if(game||siteUI.active!=='doubao')return false;
    enableAudio();
    start(3);
    game.askEcho(text,route);
    render();
    return true;
  }
  function start(n,liveBoss=false){
    if(![1,2,3,4].includes(n))return;
    const routeKeys=['toutiao','dongchedi','doubao','douyin'];
    if(typeof openedLevels!=='undefined')openedLevels.unlock(routeKeys[n-1]);
    if(!game){
      if(typeof newsLevel!=='undefined')newsLevel.hideSearch();
      if(siteUI.active)restoreDesk=siteUI.suspend();
      if(valley.active)valley.leave();
      origin=document.title;
    }
    if(!hud)createHud();
    stream?.destroy();stream=null;typing=false;
    stopInput();releaseAll();game?.leave();media.sync(false);
    hud.hidden=false;$('.run-modal').hidden=true;
    paused=help=ended=false;carry=0;
    game=n===1?createToutiao(media.image):n===4?createLive(media.image,liveBoss?{phase:'boss'}:game?.number===4?game:null):createFight(n,media.image);
    game.bladeEffects=createRouteEffects(game);
    if(game.echo)game.echo.bind(pointer,action=>{
      if(action==='reload')start(3);
      if(action==='back')leave();
      if(action==='more')pause(true,true);
      if(action==='split'){
        const wasOpen=!!restoreDesk;
        leave();
        if(wasOpen)document.querySelector('#sites .desk-launch').click();
        else siteBridge.visit('doubao','stack');
      }
    });
    resizeHud();
    document.title=names[n-1]+' · 200 OK';
    lastTabs='';tabs(game);
    hud.querySelectorAll('[data-run=pause]').forEach(b=>b.textContent='Ⅱ');

    canvas.removeAttribute('title');canvas.style.cursor='';
    canvas.focus({preventScroll:true});
    render();
  }
  function leave(back=true){
    if(!game)return;
    stream?.destroy();stream=null;typing=false;
    game.leave();stopInput();game=null;hud.hidden=true;canvas.title='';canvas.style.cursor='';document.title=origin;media.sync(false);
    releaseAll();draw();
    if(back)restoreDesk?.();restoreDesk=null;
  }
  function stopInput(){orbit=null;pointers.clear();game?.release()}
  function pause(on,controls=false){
    stopInput();paused=on;help=on&&controls;
    hud.querySelectorAll('[data-run=pause]').forEach(b=>b.textContent=paused?'▶':'Ⅱ');
    if(paused)modal();else $('.run-modal').hidden=true;
    render();
  }
  function advance(){
    if(ended)start(game.phase==='won'?game.number+1:game.number);
    else if(paused)pause(false);
  }
  function modal(){
    const id=game.number,won=game.phase==='won';
    $('.run-modal').hidden=false;
    $('.run-modal small').textContent=String(id).padStart(2,'0')+'   ·     '+routeDomains[id-1];
    $('.run-modal h2').textContent=ended?(won?names[id-1]+' · 连接成功':'连接中断'):help?'操作方式':'已暂停';
    $('.run-copy').innerHTML=ended&&won?('下一站　'+names[id]):`<p>${descriptions[id-1]}</p>
      ${game.digging?'<dl><dt>← → 或 A D</dt><dd>左右移动</dd><dt>空格</dt><dd>青色位置下劈，其他位置跳跃</dd><dt>P</dt><dd>暂停</dd></dl>':`<dl><dt>A D · ← →</dt><dd>移动，连按同方向冲刺</dd><dt>Space · S</dt><dd>跳跃、二段跳 · 下劈穿台</dd>
      <dt>J · 左键</dt><dd>挥刀、拼刀、反弹，点控件可触发机关</dd>${id===4?'<dt>W + J</dt><dd>向上挑斩</dd>':''}
      <dt>Shift</dt><dd>闪避冲刺</dd><dt>K · 右键</dt><dd>发波 · 指向发波</dd>${id===3?'<dt>Q · E</dt><dd>换一种提问 · 输入问题、停止生成或打开视频</dd>':''}${id===1||id===4?'<dt>F5 · E</dt><dd>缓存回血 · 交互进入链接</dd>':''}${id===4?'<dt>Ctrl+V</dt><dd>通关后消耗 50 缓存释放穿透波</dd>':''}
      <dt>P · F</dt><dd>暂停 · 全屏</dd></dl>`}`;
    $('[data-run=continue]').textContent=ended?(won?'下一站':'重新挑战'):'继续';
  }
  function render(){
    const g=game;if(!g)return;
    ensureRoom();
    const v=screen();
    c.save();c.setTransform(pixel,0,0,pixel,0,0);
    if(v.rot){c.translate(W,0);c.rotate(Math.PI/2)}
    c.lineCap='round';c.lineJoin='round';
    if(g.echo){g.echo.place(v);c.clearRect(0,0,v.w,v.h)}
    else{c.fillStyle=g.dark?'#171922':'#f1f3f7';c.fillRect(0,0,v.w,v.h)}
    if(v.stacked)g.belowPlayer(v.w,v.y+660*v.sy);
    c.translate(v.x,v.y);c.scale(v.sx,v.sy);
    c.beginPath();c.rect(0,0,1280,660);c.clip();
    if(g.shake>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      c.translate(Math.sin(g.t*104)*g.shake*18,Math.sin(g.t*130)*g.shake*14);
    c.save();g.draw();c.restore();
    if(g.number===1||g.number===4||g.echo)tabs(g);
    if(g.number===2||(g.number===3&&(!g.echo||g.phase!=='won'&&!g.echo.home)))drawFighters(g);
    c.restore();
    media.sync(!paused&&!ended&&!typing&&!(stream&&g.frozen>0),g.speed);
    if(!ended&&g.resultTime>.58&&!(g.echo&&g.phase==='won')){ended=true;stopInput();modal()}
  }
  function update(seconds){
    if(!game)return;
    if(!paused&&!ended&&!typing&&!game.echo?.editing()){
      carry+=seconds;
      while(carry>=1/60-1e-10){
        if(game.impactPause>0){
          game.impactPause--;carry-=1/60;continue;
        }
        game.update(1/60);game.bladeEffects.tick();carry-=1/60;
        if(game.nextStation){start(game.nextStation);return}
        if(game.offline){leave(false);networkControls.enter();return}
      }
    }
    render();
  }
  function release(ev){
    const key=pointers.get(ev.pointerId);
    if(key){game?.act(key,false);pointers.delete(ev.pointerId)}
  }
  function pointer(ev){
    if(!game)return;
    ev.preventDefault();ev.stopImmediatePropagation();
    const point=game.echo?local(ev.clientX,ev.clientY):local(ev.offsetX,ev.offsetY);
    const onCar=game.orbit&&point.x>=332&&point.x<=936&&point.y>101&&point.y<294;
    if(orbit?.id===ev.pointerId){
      if(ev.type==='pointermove'){
        game.orbit(point.x-orbit.x);orbit.x=point.x;
      }else{
        orbit=null;
        browserPointer.set(canvas,onCar?'grab':'arrow');
      }
      return;
    }
    if(ev.type==='pointermove'&&onCar){canvas.style.cursor='grab';return}
    if(ev.type==='pointermove'){browserPointer.set(game.echo?.port||canvas,game.buttons.some(b=>point.x>=b.x&&point.x<b.x+b.w&&point.y>=b.y&&point.y<b.y+b.h)?'link':'arrow');return}
    if(ev.type!=='pointerdown'){release(ev);return}
    if(paused||ended)return;
    enableAudio();canvas.focus({preventScroll:true});
    if(stream&&(point.x<0||point.x>1280||point.y<0||point.y>660))return;
    if(onCar&&ev.button===0){
      canvas.setPointerCapture(ev.pointerId);
      orbit={id:ev.pointerId,x:point.x};canvas.style.cursor='grabbing';return;
    }
    if(ev.button===0&&game.point(point.x,point.y))return;
    const key=ev.button===2?'wave':'blade';
    (game.echo?.port||canvas).setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId,key);
    game.act(key,true,point);
  }
  for(const name of ['pointerdown','pointerup','pointercancel','pointermove','lostpointercapture','contextmenu'])
    canvas.addEventListener(name,pointer,true);
  const bindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyS:'down',ArrowDown:'down',KeyJ:'blade',KeyK:'wave',ShiftLeft:'dash',ShiftRight:'dash'};
  function keyboard(ev){
    if(!game)return;
    if(ev.target.closest?.('.stream-room')||game.echo?.editing())return;
    if(game.echo&&['KeyE','KeyQ','Enter'].includes(ev.code)&&!paused&&!ended&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey){
      if(ev.target.matches('button')&&ev.code==='Enter')return;
      ev.stopImmediatePropagation();ev.preventDefault();
      if(ev.type==='keydown'&&!ev.repeat){enableAudio();game.act(ev.code==='KeyQ'?'switch':'use')}
      return;
    }
    if(game.number===1&&(ev.code==='F5'||ev.code==='KeyE'||(ev.code==='KeyF'&&game.phase==='rest'))){
      ev.preventDefault();ev.stopImmediatePropagation();
      if(!paused&&ev.type==='keydown'&&!ev.repeat)game.act(ev.code==='F5'?'heal':'use');
      return;
    }
    if(game.number===1&&(ev.code==='KeyW'||ev.code==='ArrowUp')){
      ev.preventDefault();ev.stopImmediatePropagation();
      if(!paused)game.act('up',ev.type==='keydown');
      return;
    }
    // Keep W's jump shortcut in the later stations. Holding it during a
    // cut selects the rising strike. Space is the neutral jump everywhere.
    if(game.number===4&&ev.code==='KeyW'&&!ev.repeat&&!paused&&!ended&&
      !ev.altKey&&!ev.ctrlKey&&!ev.metaKey)game.act('up',ev.type==='keydown');
    if(game.number===4&&((ev.code==='KeyV'&&(ev.ctrlKey||ev.metaKey))||ev.code==='F5'||ev.code==='KeyE')){
      ev.preventDefault();ev.stopImmediatePropagation();
      if(!paused&&ev.type==='keydown'&&!ev.repeat)game.act(ev.code==='KeyV'?'ultimate':ev.code==='F5'?'heal':'use');
      return;
    }
    if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
    const action=bindings[ev.code];
    if(!action&&!/^(Enter|Escape|Key[FRPH])$/.test(ev.code))return;
    if(ev.code==='Enter'&&ev.target.matches('button'))return;
    ev.stopImmediatePropagation();ev.preventDefault();
    if(ev.type==='keyup'){if(action)game.act(action,false);return}
    if(ev.repeat)return;enableAudio();

    if(ev.code==='KeyF'){
      if(document.fullscreenElement)document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(()=>{});
    }else if(ev.code==='KeyR')start(game.number);
    else if(ev.code==='Enter'&&(paused||ended))advance();
    else if(ev.code==='Escape'&&ended)leave();
    else if(['Escape','KeyP','KeyH'].includes(ev.code)&&!ended)pause(!paused,ev.code==='KeyH');
    else if(!paused&&!ended&&action)game.act(action);
  }
  for(const event of ['keydown','keyup'])window.addEventListener(event,keyboard,true);
  window.addEventListener('blur',stopInput);
  document.addEventListener('visibilitychange',()=>{if(game&&document.hidden){stopInput();media.sync(false);if(!ended&&!['rest','transfer'].includes(game.phase))pause(true)}});
  function info(){
    const v=screen(),g=game;
    const actor=a=>({pose:a.attackPose||null,clip:arenaRig.frame(a),x:a.x,y:a.y,vx:a.vx,vy:a.vy,on:a.on,hp:a.hp,max:a.max,face:a.face,inv:a.inv,lock:a.lock,action:a.action,windup:a.windup,slash:a.slash,evade:a.evade,guard:a.guard,dive:a.dive,buffered:a===g.p&&!!g.buffered,hitstop:g.impactPause||0});
    if(g.number===4)return {mode:'story',effects:g.bladeEffects.state(),station:4,page:'抖音',phase:paused?'paused':g.phase,clock:g.time,video:g.video,theme:g.theme,drawer:g.drawer,cache:g.cache,grace:g.grace,freeze:g.frozen,cool:g.cool,heat:g.heat,next:g.next,checkpoint:g.checkpoint,spark:g.spark,key:g.key,combo:g.combo,ultimate:g.ultimate,transition:g.transition,viewport:v,coords:'1280x660 x right, y down. player at feet',player:actor(g.p),platforms:g.platforms,buttons:g.buttons,scene:g.status()};
    return {mode:'story',effects:g.bladeEffects.state(),station:g.number,page:names[g.number-1],phase:paused?'paused':g.phase,clock:g.t,
      coords:'1280x660. Origin top-left, feet anchors. x right, y down. Scale then translate. If rot, rotate clockwise.',viewport:v,
      player:actor(g.p),enemy:g.e?actor(g.e):null,speed:g.speed,gravity:g.gravity,ice:g.ice,wind:g.wind,move:g.move,bounds:[g.left,g.right],
      platforms:g.platforms,buttons:g.buttons,bullets:g.bullets,scene:g.status()};
  }
  function preview(){
    const key=location.hash.slice(1);
    if(key==='story')start(1);
    else if(key==='level2')start(2);
    else if(key==='level3')start(3);
    else if(key==='level4')start(4);
    else if(key==='liveboss')start(4,true);
    else if(!key&&document.body.dataset.story&&/^[1-4]$/.test(document.body.dataset.story))
      start(Number(document.body.dataset.story));
  }
  window.addEventListener('hashchange',()=>{if(game)leave(false);preview()});
  return {start,askEcho,leave,preview,update,render,resizeHud,info,get active(){return !!game}};
})();

