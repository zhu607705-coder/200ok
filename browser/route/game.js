'use strict';
const routePlay=(()=>{
  const media=routeMedia();
  const portraits=()=>W<H*.94 && W<840;
  const isTouch=()=>navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches;
  const names=routeNames;
  const descriptions=[
    '点击「展开全文」搭桥。点两次红框上的 × 减少推荐，或用剑破墙。按住右键可连续发波，移动鼠标瞄准。红虚线预告横幅，跳过或迎面挥刀击碎。击破榜首后用二段跳抵达置顶汽车链接。',
    '试车官有两阶段。黄光出现时按 L 反击，按住可格挡，红色重击用跳跃或冲刺躲开。架势清空后靠近按 E 或再按一次 J 处决。击破第一阶段后可从埃努斯 君冕 继续。',
    '用输入框或快捷提问生成道路。击破回声的两条引用，再到输入框右下角打断深度思考。',
    '向左离开搜索栏，落到第一条视频。按 Q 切换频道，挥刀击中 ⟳ 弹起，空中发波借后坐力越过缺口。在左侧支路解锁小游戏和放映厅，靠近后按 E 进入。带上火花和密钥，回到塔顶挑战推流核心。'
  ];
  let lastTabs='',restoreDesk=null,pad,initialLabel='',lastStation=0;
  let visits=[],visit=-1;
  const closed=new Set();
  function tabs(g){
    const loading=g.phase==='transfer',won=g.phase==='rest'||loading;
    const reached=loading?5:lastStation,active=loading?5:g.number;
    const offline=loading&&g.transition>=3.1;
    const state=[reached,active,won,offline,g.phase==='boss'].join('-');
    if(lastTabs===state)return;
    lastTabs=state;
    const title=loading?'飞输':names[g.number-1];
    canvas.setAttribute('aria-label',title+(g.phase==='boss'?'直播间':'')+' · 游戏区域');
    hud.querySelectorAll('[data-run=forward]').forEach(btn=>btn.disabled=visit>=visits.length-1);
    const address=$('.news-address .site-url');
    address.textContent=loading?(offline?'ERR_INTERNET_DISCONNECTED':'https://www.feishu.example'):
      g.echo||g.number===3&&g.coupon?'doujie.example/work':(hud.clientWidth<525?'':'https://www.')+routeDomains[g.number-1];
    hud.classList.toggle('unplugged',offline);
    $('nav').innerHTML=Array.from({length:reached},(_,i)=>{
      if(closed.has(i+1))return '';
      const icon=i===2||i===3?`<img width="16" height="16" src="${siteUI.asset(i===2?'moli.svg':'douyin.ico')}" alt="">`:
        `<b style="background:${['#ef3b42','#ffc929','','','#2679fa'][i]};color:${i===1?'black':'white'}">${['疼','王','','','输'][i]}</b>`;
      const clickable=i<4&&!loading;
      const tag=clickable?'button':'span';
      const attr=clickable?` type="button" data-run="station" data-station="${i+1}" title="切换到${names[i]}"`:'';
      return `<${tag} class="run-tab"${attr} ${i===active-1?'aria-current="page"':''}>${icon}<span>${g.echo&&i===2?'豆姐工作':names[i]||'飞输'}</span>${i<active-1||(i===active-1&&won)?'<em>✓</em>':''}${i===4?'<i></i>':''}</${tag}>${clickable&&i===active-1?'<button class="close-current" data-run="close" aria-label="关闭当前标签页">×</button>':''}`;
    }).join('');
    $('[aria-current=page]').scrollIntoView({block:'nearest',inline:'nearest'});
  }
  let game=null,hud,paused=false,help=false,carry=0,origin='',ended=false;
  const $=s=>hud.querySelector(s);
  const pointers=new Map();
  let orbit=null,stream=null,typing=false;
  function setBroadcastChrome(on){
    hud.classList.toggle('broadcasting',on);
    const addressVisible=game.domChrome;
    $('.broadcast-address').hidden=!on||!addressVisible;
    $('.news-address').hidden=on||!addressVisible||!!game.echo&&!hud.classList.contains('short-bar');
  }
  function ensureRoom(){
    if(game?.number!==4||game.phase!=='boss'||!game.sendGift){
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
      const bottom=isTouch()?122:0,top=game.echo.standalone?0:88,sx=W/1280;
      const sy=Math.min(sx*1.38,(H-top-bottom-143)/516);
      return {compactDesk:true,rot:false,w:W,h:H,top,bottom,sx,sy,x:0,y:H-bottom-143-516*sy};
    }
    const rot=portraits()&&isTouch()&&!game?.coupon, w=rot?H:W,h=rot?W:H;
    const top=game?.echo?.standalone?0:h>=525?88:60;
    const bottom=isTouch()?(game?.echo?64:20):0;
    if(stream&&game?.phase==='boss'){
      const f=stream.field;
      const sw=f.clientWidth,sh=f.clientHeight;
      const scale=Math.min(sw/1280,sh/660);
      const sx=Math.min(sw/1280,scale*1.16),sy=Math.min(sh/660,scale*1.15);
      return {rot,w,h,sx,sy,top,bottom,x:stream.el.offsetLeft+f.offsetLeft+(sw-1280*sx)/2,y:stream.el.offsetTop+f.offsetTop+(sh-660*sy)/2};
    }
    const scale=Math.min(w/1280,(h-top-bottom)/660);
    const aspect=game?.number===4?1:game?.echo?1.13:1.25;
    const gutter=isTouch()&&!game?.echo?Math.min(90,w*.13):0;
    const sx=Math.min(scale*1.12,(w-2*gutter)/1280),sy=Math.min(scale*aspect,(h-top-bottom)/660);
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
    pad?.reset();lastTabs='';
    hud.classList.toggle('echo-tabs',!!game.echo);
    hud.classList.toggle('turned',v.rot);
    hud.classList.toggle('short-bar',v.top===60);
    hud.classList.toggle('standalone',v.top===0);
    hud.classList.toggle('touch-mode',isTouch());
    hud.classList.toggle('live-stack',game.number===4&&!v.rot&&v.w<840&&v.h>v.w*.55+305);
    hud.style.cssText=`width:${v.w}px;height:${v.h}px;--chrome:${v.top}px;--bar:${v.top===88?41:v.top===60?28:0}px;--touch:${v.bottom}px;transform:${v.rot?'translateX('+W+'px) rotate(90deg)':'none'}`;
    hud.classList.toggle('with-address',v.top>0);
    game.domChrome=v.top>0;
    iaido.mount(game.domChrome?$('header'):null,!game.domChrome);
    game.touch=isTouch();pad.sync(game);
    const broadcast=game.number===4&&game.phase==='boss'&&!!game.sendGift;
    $('.news-address').hidden=(!!game.echo&&v.top===88)||broadcast||!game.domChrome;
    $('.broadcast-address').hidden=!broadcast||!game.domChrome;
    $('.run-touch').hidden=!isTouch();
    hud.classList.toggle('compact',v.w<900||v.h<525);
  }
  function toggleFullScreen(){
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(()=>{});
  }
  function createHud(){
    hud=document.createElement('section');hud.id='run-hud';
    const navigation=`<button class="history-arrow" data-run="back" aria-label="后退" title="后退">${siteUI.ico('back',19)}</button>
      <button class="history-arrow" data-run="forward" disabled aria-label="前进">${siteUI.ico('forward',19)}</button>`;
    hud.innerHTML=`<header><button data-run="home" title="返回新标签页" aria-label="返回新标签页">‹</button>
      <button class="newtab-link" data-run="home"><i></i>新标签页</button>
      <nav aria-label="已打开的标签页"></nav>
      <button class="add-tab" data-run="home" title="打开新标签页" aria-label="打开新标签页">+</button>
      <button data-run="restart" aria-label="重新开始" title="重新开始 R">↻</button>
      <button data-run="pause" aria-label="暂停" title="暂停 P">Ⅱ</button>
      <button data-run="help" aria-label="操作方式" title="操作方式">?</button>
      <div class="window-keys">
        <button data-run="minimize" title="暂停游戏" aria-label="暂停游戏">─</button>
        <button data-run="fullscreen" title="切换全屏" aria-label="切换全屏">□</button>
        <button data-run="home" title="退出关卡" aria-label="退出关卡">×</button>
      </div>
      </header>
      <div class="broadcast-address" hidden>
        ${navigation}<button data-run="restart" title="刷新直播间">${siteUI.ico("reload",19)}</button>
        <div><img src="${siteUI.asset('douyin.ico')}" width="17" alt="">live.douyin.com/200404</div>
        <button data-run="pause" aria-label="暂停直播">Ⅱ</button><button data-run="help" aria-label="直播互动说明">⋮</button>
      </div>
      <div class="news-address" hidden>
      ${navigation}
      <button data-run="restart" aria-label="刷新关卡">${siteUI.ico("reload",19)}</button>
      <div>${siteUI.ico('settings',16)}<span class="site-url"></span>${siteUI.ico('star',17)}</div>
      <button data-run="pause" aria-label="暂停或继续">Ⅱ</button><button data-run="help" aria-label="游戏菜单">⋮</button>
      </div>
      <div class="run-touch" role="group" aria-label="触屏战斗"></div>
      <div class="run-modal" hidden><section><small></small><h2></h2><div class="run-copy"></div>
        <div class="run-actions"><button data-run="home">返回</button><button data-run="continue"></button></div></section></div>`;
    document.body.append(hud);
    hud.addEventListener('click',ev=>{
      const button=ev.target.closest('button');if(!button||!game)return;
      button.blur();enableAudio();

      switch(button.dataset.run){
        case 'home':leave();break;
        case 'minimize':if(!ended)pause(!paused);break;
        case 'fullscreen':toggleFullScreen();break;
        case 'close':{
          closed.add(game.number);
          const next=[...visits].reverse().find(n=>!closed.has(n))||
            Array.from({length:lastStation},(_,i)=>i+1).find(n=>!closed.has(n));
          if(next)start(next);else leave();
          break;
        }
        case 'back':if(visit>0)start(visits[--visit],false,true);else leave();break;
        case 'forward':if(visit+1<visits.length)start(visits[++visit],false,true);break;
        case 'pause':if(!ended)pause(!paused);break;
        case 'help':if(!ended)pause(!paused||!help,true);break;
        case 'restart':
          if(game.garage?.driving){game.garage.retry();break}
          start(game.number,false,false,game.number===3&&game.coupon?{coupon:game.coupon.model,practice:game.coupon.practice}:false);
          break;
        case 'continue':advance();break;
        case 'station':{
          const target=Number(button.dataset.station);
          if(target>=1&&target<=4&&target!==game.number)start(target);
          break;
        }
      }
    });
    pad=makeRoutePad($('.run-touch'),()=>game,()=>paused||ended||typing);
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
  function start(n,liveBoss=false,traversing=false,drivePreview=false,course=''){
    if(![1,2,3,4].includes(n))return;
    const couponModel=n===3&&drivePreview?.coupon;
    const checkpoint=n===2&&game?.phase==='lost'?game.garage?.checkpoint():null;
    const routeKeys=['toutiao','dongchedi','doubao','douyin'];
    const ride=n===3?(game?.drive||game?.couponRide):null;
    if(!drivePreview&&!ride?.preview&&typeof openedLevels!=='undefined')openedLevels.unlock(routeKeys[n-1]);
    if(!game){
      if(typeof newsLevel!=='undefined')newsLevel.hideSearch();
      if(siteUI.active)restoreDesk=siteUI.suspend();
      if(valley.active)valley.leave();
      origin=document.title;
      initialLabel=canvas.getAttribute('aria-label');
      lastStation=0;visits=[];visit=-1;closed.clear();
    }
    lastStation=Math.max(lastStation,n);closed.delete(n);
    if(!traversing&&visits[visit]!==n){
      visits.splice(visit+1,Infinity,n);visit++;
    }
    if(!hud)createHud();
    stream?.destroy();stream=null;typing=false;
    stopInput();releaseAll();game?.drive?.destroy();game?.coupon?.destroy();game?.leave();media.sync(false);
    hud.hidden=false;$('.run-modal').hidden=true;
    paused=help=ended=false;carry=0;
    const retry=game?.number===2&&game.trial?.checkpoint===2&&!game.drive;
    // Only explicit trial entries opt into the two-stage marshal. Keep
    // the selected encounter when restarting or navigating back to this tab.
    const marshal=n===2&&(!!drivePreview||!!course||['#marshal','#track','#saloon','#s800'].includes(location.hash));
    const road={marshal,preview:!!drivePreview&&drivePreview!=='saloon',
      checkpoint:course==='saloon'||drivePreview==='saloon'||retry?2:1,track:course==='track'};
    const liveFactory=['#classiclive','#liveboss'].includes(location.hash)?createClassicLive:createLive;
    if(couponModel){
      const coupon=createCouponDesk(hud,couponModel,()=>start(3),ride?.record?.interval,drivePreview?.practice);
      game={number:3,phase:'ready',coupon,couponRide:ride,release:coupon.release,act:coupon.act,leave(){}};
    }else{
      game=n===1?createToutiao(media.image):n===4?liveFactory(media.image,liveBoss?{phase:'boss'}:game?.number===4?game:null):createFight(n,media.image,road);
      iaido.bind(game);
      game.bladeEffects=createRouteEffects(game);
      if(checkpoint)game.garage?.restore(checkpoint);
    }
    if(ride&&!couponModel){
      game.takeLog?.(ride.record);
      if(!ride.coupon&&ride.ready&&!ride.finished)game.arrival=ride;
    }
    if(n===2&&drivePreview)beginDrive(true,drivePreview==='short',drivePreview==='saloon',drivePreview==='coupon');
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
    iaido.mount();
    stream?.destroy();stream=null;typing=false;
    if(initialLabel)canvas.setAttribute('aria-label',initialLabel);
    else canvas.removeAttribute('aria-label');
    game.drive?.destroy();game.coupon?.destroy();game.leave();stopInput();game=null;hud.hidden=true;canvas.title='';canvas.style.cursor='';document.title=origin;media.sync(false);
    releaseAll();draw();
    if(back)restoreDesk?.();restoreDesk=null;
  }
  function stopInput(){game?.release();game?.garage?.release();pad?.reset();orbit=null;pointers.clear()}
  function beginCouponSelection(){
    stopInput();
    const ride=game.drive;
    ride.cruise();
    game.coupon=showCouponSelection(hud,{model:ride.record.car},model=>start(3,false,false,{coupon:model}));
    resizeHud();render();
  }
  function beginDrive(preview=false,short=false,luxury=false,coupon=!!game.escort){
    stopInput();canvas.style.cursor='';
    game.drive=createDriveOutro(game,hud,{next:coupon?beginCouponSelection:()=>start(3),short,luxury,coupon},preview);
  }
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
    const guide=game.sendGift?'切换短视频收集火花和密钥。收藏星可以存档，暂停键让弹幕定格成跳板。进入直播间后，用点赞和礼物击破核心。':descriptions[id-1];
    $('.run-copy').innerHTML=ended&&won?('下一站　'+names[id]):`<p>${game.escort?game.garage.help():guide}</p>
      <dl><dt>A D · ← →</dt><dd>移动，连按同方向冲刺</dd><dt>Space · S</dt><dd>跳跃、二段跳 · 下劈穿台</dd>
      <dt>J · 左键</dt><dd>双刀点按连斩，单刀按住蓄力、松开居合</dd>
      <dt>W + J</dt><dd>向上挑斩</dd>
      ${game.trial?'<dt>L · E</dt><dd>格挡或精准反击 · 贴身处决</dd>':''}
      <dt>Shift</dt><dd>闪避冲刺</dd><dt>K · 右键</dt><dd>发波 · 指向发波</dd>${id===3?'<dt>Q · E</dt><dd>换一种提问 · 输入问题、停止生成或打开视频</dd>':''}${id===1?'<dt>F5 · E</dt><dd>缓存回血 · 交互进入链接</dd>':id===4?'<dt>Q · E · F5</dt><dd>切换频道 · 进出已解锁密室 · 缓存回血</dd>':''}${id===4?'<dt>Ctrl+V</dt><dd>通关后消耗 50 缓存释放穿透波</dd>':''}
      <dt>P · F</dt><dd>暂停 · 全屏</dd></dl>`;
    if(isTouch()&&!ended){
      if(id===1)$('.run-copy p').textContent=descriptions[0].replace('按住右键可连续发波，移动鼠标瞄准','长按弧光键连续发波，拖动瞄准');
      $('.run-copy dl').innerHTML='<dt>左侧摇杆</dt><dd>左右移动，向上推配合挥剑上挑</dd><dt>右侧大剑</dt><dd>双刀连斩，单刀按住蓄力</dd><dt>上箭头 / 倒剑</dt><dd>跳跃 / 下劈</dd><dt>双箭头 / 弧光</dt><dd>冲刺 / 发射剑波</dd>'+([1,4].includes(id)?'<dt>十字</dt><dd>消耗缓存回血</dd>':'');
    }
    if(game.garage?.driving){$('.run-copy').textContent=game.garage.help()}
    else if(game.coupon){
      $('.run-copy').textContent=id===2?'划选试驾车型，选择「问问豆姐」。':'左右移动，空格跳跃。空中再跳一次，或贴墙蹬跳。S 下穿平台。左键或 J 出刀，V 切换双刀和居合。';
    }else if(game.trial&&isTouch()){
      $('.run-copy p').textContent=descriptions[1].replace('按 L','点盾牌').replace('按 E 或再按一次 J','点大剑或「处决」');
    }
    $('[data-run=continue]').textContent=ended?(won?'下一站':game.trial?.checkpoint===2?'从埃努斯继续':'重新挑战'):'继续';
  }
  function render(){
    const g=game;if(!g)return;
    ensureRoom();
    const v=screen();
    if(g.coupon&&!g.drive){
      c.clearRect(0,0,canvas.width,canvas.height);
      $('.run-touch').hidden=true;
      g.coupon.layout(v.top);g.coupon.render?.(clamp(carry*60,0,1));tabs(g);
      return;
    }
    if(g.arrival&&(g.phase!=='ready'||g.echo.editing()))g.arrival=null;
    const hidePad=game.garage?.driving||!game.touch||paused||ended||typing||!!g.drive||!!g.arrival||!!g.trial?.cinematic||!!game.echo?.editing()||g.phase==='transfer';
    if($('.run-touch').hidden!==hidePad)$('.run-touch').hidden=hidePad;
    if(g.trial&&g.touch){
      $('.run-touch').classList.toggle('night-pad',!!g.dark);
      $('.run-touch').classList.toggle('can-finish',g.trial.confirmed);
    }
    if(g.trial)g.trial.viewport(Math.min(v.sx,v.sy));
    c.save();c.setTransform(pixel,0,0,pixel,0,0);
    if(v.rot){c.translate(W,0);c.rotate(Math.PI/2)}
    c.lineCap='round';c.lineJoin='round';
    if(g.echo){g.echo.place(v);c.clearRect(0,0,v.w,v.h)}
    else{c.fillStyle=g.drive?'#081227':g.dark?'#171922':g.number===2?'#fff':'#f6f7f9';c.fillRect(0,0,v.w,v.h)}
    if(v.stacked)g.belowPlayer(v.w,v.y+660*v.sy);
    c.translate(v.x,v.y);c.scale(v.sx,v.sy);
    c.beginPath();c.rect(0,0,1280,660);c.clip();
    if(g.drive){
      g.drive.layout(v,paused);g.drive.draw();c.restore();
      if(g.coupon)g.coupon.layout(v,g.drive.status(),paused);
      return;
    }
    if(g.shake>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      c.translate(Math.sin(g.t*104)*g.shake*18,Math.sin(g.t*130)*g.shake*14);
    c.save();g.draw();c.restore();
    if(g.arrival)g.arrival.reveal();
    tabs(g);
    if(g.escort){g.garage.controls(hud,paused,v);drawCarFighters(g)}
    else if(g.number===2||(g.number===3&&(!g.echo||g.phase!=='won'&&!g.echo.home))){
      c.save();g.trial?.focus();drawFighters(g);c.restore();
    }
    g.trial?.hud();
    c.restore();
    media.sync(!paused&&!ended&&!typing&&!(stream&&g.frozen>0),g.speed);
    if(!ended&&g.resultTime>.58&&!(g.echo&&g.phase==='won')){ended=true;stopInput();modal()}
  }
  function update(seconds){
    if(!game)return;
    if(game.coupon){
      if(!paused){
        carry+=seconds;
        while(carry>=1/60-1e-10){
          if(game.drive)game.drive.tick();
          else game.coupon.tick(1/60);
          carry-=1/60;
        }
      }
      render();return;
    }
    if(!paused&&!ended)game.echo?.advanceDraft(seconds);
    if(!paused&&!ended&&!typing&&!game.echo?.editing()){
      carry+=seconds;
      while(carry>=1/60-1e-10){
        if(game.garage?.driving){game.garage.driveStep(1/60);carry-=1/60;continue}
        if(game.impactPause>0){
          game.trial?.pausedFrame();game.impactPause--;carry-=1/60;continue;
        }
        if(game.drive){
          game.drive.tick();carry-=1/60;
          if(game.drive.ready){
            const remaining=carry;
            const coupon=game.drive.coupon;
            game.drive.next();
            if(coupon)return;
            carry=remaining;
          }
          continue;
        }
        if(game.arrival){
          game.arrival.tick();
          if(game.arrival.finished)game.arrival=null;
        }
        game.stepIaido();game.update(1/60);game.bladeEffects.tick();carry-=1/60;
        if(game.number===2&&game.phase==='won')beginDrive();
        if(game.nextStation){start(game.nextStation);return}
        if(game.offline){leave(false);networkControls.enter();return}
      }
    }
    render();
  }
  function release(ev){
    const key=pointers.get(ev.pointerId);
    if(key){
      if(ev.type!=='pointerup'&&game?.p)iaido.cancel(game.p);
      game?.act(key,false);

      pointers.delete(ev.pointerId)
    }
  }
  function pointer(ev,combatOnly=false){
    if(!game)return;
    ev.preventDefault();ev.stopImmediatePropagation();
    if(game.drive||game.coupon)return;
    const point=game.echo?local(ev.clientX,ev.clientY):local(ev.offsetX,ev.offsetY);
    if(game.garage&&!paused&&!ended&&game.garage.pointer(ev,point))return;
    const onCar=game.orbit&&(!game.trial||game.trial.canOrbit)&&point.x>=332&&point.x<=936&&point.y>101&&point.y<294;
    if(orbit?.id===ev.pointerId){
      if(ev.type==='pointermove'){
        game.orbit(point.x-orbit.x);orbit.x=point.x;
      }else{
        orbit=null;
        browserPointer.set(canvas,onCar?'grab':'arrow');
      }
      return;
    }
    if(game.aimWave){
      // A contextmenu event may arrive while the right button is still held.
      if(ev.type==='contextmenu')return;
      if(ev.type==='pointermove'&&pointers.get(ev.pointerId)==='wave')game.aimWave(point);
    }
    if(ev.type==='pointermove'&&onCar){canvas.style.cursor='grab';return}
    if(ev.type==='pointermove'){browserPointer.set(game.echo?.port||canvas,game.buttons.some(b=>(!game.tower||b.fixed)&&point.x>=b.x&&point.x<b.x+b.w&&point.y>=b.y&&point.y<b.y+b.h)?'link':'arrow');return}
    if(ev.type!=='pointerdown'){release(ev);return}
    if(paused||ended)return;
    enableAudio();canvas.focus({preventScroll:true});
    if(stream&&(point.x<0||point.x>1280||point.y<0||point.y>660))return;
    if(onCar&&ev.button===0){
      canvas.setPointerCapture(ev.pointerId);
      orbit={id:ev.pointerId,x:point.x};canvas.style.cursor='grabbing';return;
    }
    if(!combatOnly&&ev.button===0&&game.point(point.x,point.y))return;
    const key=ev.button===2?'wave':'blade';
    (game.echo?.port||canvas).setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId,key);
    game.act(key,true,point);
  }
  for(const name of ['pointerdown','pointerup','pointercancel','pointermove','lostpointercapture','contextmenu'])
    canvas.addEventListener(name,pointer,true);
  const bindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyS:'down',ArrowDown:'down',KeyJ:'blade',KeyK:'wave',ShiftLeft:'dash',ShiftRight:'dash'};
  function keyboard(ev){
    if(game?.coupon?.dealsOpen)return;
    if(!game||phoneBrowser.contains(ev.target))return;
    if(ev.target.closest?.('.stream-room,.car-comment')||game.echo?.editing())return;
    if(game.coupon){
      if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
      if(!paused&&game.coupon.phase==='maze'&&(ev.code==='KeyM'||ev.code==='KeyG'||(game.coupon.mapOpen&&ev.code==='Escape'))){
        ev.preventDefault();ev.stopImmediatePropagation();
        if(ev.type==='keydown'&&!ev.repeat)game.coupon.act(ev.code==='KeyG'?'guide':'map');
        return;
      }
      if(ev.code==='Escape'&&ev.type==='keydown'&&!ev.repeat){
        pause(!paused);ev.preventDefault();ev.stopImmediatePropagation();return;
      }
      if(game.coupon.phase!=='maze')return;
      if(ev.target.matches('button')&&['Space','Enter'].includes(ev.code))return;
      const key=bindings[ev.code];
      if(!['left','right','jump','down','blade'].includes(key))return;
      ev.preventDefault();ev.stopImmediatePropagation();
      if(!paused&&!ev.repeat)game.coupon.act(key,ev.type==='keydown');
      return;
    }
    if(game.drive&&!paused&&!ev.altKey&&!ev.ctrlKey&&!ev.metaKey){
      if(ev.target.closest?.('button')&&['Enter','Space'].includes(ev.code))return;
      if(!['KeyP','KeyH','KeyF','KeyR'].includes(ev.code)){
        if(ev.code==='Tab')return;
        ev.preventDefault();ev.stopImmediatePropagation();
        if(ev.type!=='keydown'||ev.repeat)return;
        if(ev.code==='Enter'||ev.code==='Space'){enableAudio();game.drive.next()}
        if(ev.code==='Escape')leave();
        return;
      }
    }
    if(game.echo&&['KeyE','KeyQ','Enter'].includes(ev.code)&&!paused&&!ended&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey){
      if(ev.target.matches('button')&&ev.code==='Enter')return;
      ev.stopImmediatePropagation();ev.preventDefault();
      if(ev.type==='keydown'&&!ev.repeat){enableAudio();game.act(ev.code==='KeyQ'?'switch':'use')}
      return;
    }
    if(game.garage&&!game.drive&&!paused&&!ended&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&game.garage.key(ev)){
      ev.stopImmediatePropagation();ev.preventDefault();return;
    }
    if(game.trial&&!game.drive&&['KeyL','KeyE'].includes(ev.code)&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey){
      ev.stopImmediatePropagation();ev.preventDefault();
      if(!ev.repeat&&!paused&&!ended){
        if(ev.type==='keydown')enableAudio();
        game.act(ev.code==='KeyL'?'guard':'use',ev.type==='keydown');
      }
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
    if(game.number!==1&&ev.code==='KeyW'&&!ev.repeat&&!paused&&!ended&&
      !ev.altKey&&!ev.ctrlKey&&!ev.metaKey)game.act('up',ev.type==='keydown');
    if(game.number===4&&((ev.code==='KeyV'&&(ev.ctrlKey||ev.metaKey))||ev.code==='F5'||ev.code==='KeyE'||ev.code==='KeyQ')){
      ev.preventDefault();ev.stopImmediatePropagation();
      if(!paused&&ev.type==='keydown'&&!ev.repeat)game.act(ev.code==='KeyV'?'ultimate':ev.code==='F5'?'heal':ev.code==='KeyQ'?'switch':'use');
      return;
    }
    if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
    const action=bindings[ev.code];
    if(!action&&!/^(Enter|Escape|Key[FRPH])$/.test(ev.code))return;
    if(ev.code==='Enter'&&ev.target.matches('button'))return;
    ev.stopImmediatePropagation();ev.preventDefault();
    if(ev.type==='keyup'){if(action)game.act(action,false);return}
    if(ev.repeat)return;enableAudio();

    if(ev.code==='KeyF')toggleFullScreen();
    else if(ev.code==='KeyR')start(game.number);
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
    if(g.coupon)return {mode:'story',station:g.number,page:names[g.number-1],phase:paused?'paused':g.coupon.phase,viewport:v,coupon:g.coupon.status(),outro:g.drive?.status()};
    const actor=a=>({weapon:a===g.p?iaido.weapon:undefined,iai:a.iai,pose:a.attackPose||null,clip:arenaRig.frame(a),x:a.x,y:a.y,vx:a.vx,vy:a.vy,on:a.on,hp:a.hp,max:a.max,face:a.face,inv:a.inv,lock:a.lock,action:a.action,windup:a.windup,slash:a.slash,evade:a.evade,guard:a.guard,dive:a.dive,buffered:a===g.p&&!!g.buffered,hitstop:g.impactPause||0});
    if(g.number===4)return {tower:!!g.tower,mode:'story',effects:g.bladeEffects.state(),station:4,page:'抖音',phase:paused?'paused':g.phase,clock:g.time,video:g.video,theme:g.theme,drawer:g.drawer,cache:g.cache,grace:g.grace,freeze:g.frozen,cool:g.cool,heat:g.heat,next:g.next,checkpoint:g.checkpoint,spark:g.spark,key:g.key,combo:g.combo,ultimate:g.ultimate,transition:g.transition,viewport:v,coords:'1280x660 x right, y down. player at feet',player:actor(g.p),platforms:g.platforms,buttons:g.buttons,scene:g.status()};
    return {mode:'story',effects:g.bladeEffects.state(),station:g.number,page:names[g.number-1],phase:paused?'paused':g.phase,clock:g.t,
      coords:'1280x660. Origin top-left, feet anchors. x right, y down. Scale then translate. If rot, rotate clockwise.',viewport:v,
      player:actor(g.p),enemy:g.e?actor(g.e):null,speed:g.speed,gravity:g.gravity,ice:g.ice,wind:g.wind,move:g.move,bounds:[g.left,g.right],
      platforms:g.platforms,buttons:g.buttons,bullets:g.bullets,scene:g.status(),outro:(g.drive||g.arrival)?.status()};
  }
  function preview(){
    const hash=location.hash.slice(1);
    const key=hash==='s800'?'saloon':hash==='s800drive'?'saloondrive':hash;
    if(key==='hotrank')start(1);
    else if(key==='coupon')start(2,false,false,'coupon');
    else if(key==='maze'||(!key&&document.body.dataset.story==='maze'))start(3,false,false,{coupon:carFleet.sport.model,practice:true});
    else if(key==='driveout')start(2,false,false,true);
    else if(key==='saloondrive')start(2,false,false,'saloon');
    else if(key==='todoubao')start(2,false,false,'short');
    else if(key==='level2')start(2);
    else if(key==='testdrive'){start(2);game.garage.enter();render()}
    else if(key==='marshal'||key==='saloon'||key==='track')start(2,false,false,false,key);
    else if(key==='level3')start(3);
    else if(key==='level4'||key==='classiclive')start(4);
    else if(key==='liveboss'||key==='towerboss')start(4,true);
    else if(!key&&document.body.dataset.story&&/^[1-4]$/.test(document.body.dataset.story))
      start(Number(document.body.dataset.story));
  }
  window.addEventListener('hashchange',()=>{if(game)leave(false);preview()});
  return {start,askEcho,leave,preview,update,render,resizeHud,info,get active(){return !!game}};
})();

