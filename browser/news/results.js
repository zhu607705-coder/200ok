'use strict';
// In-game search, rendered locally. The source card itself is a landing surface.
const searchResults=(()=>{
 const query='被困在浏览器里怎么办';
 const addendum='如果你指的是人被困在浏览器内部，此前也有过类似的报道。';
 const steps=[
   ['按 F11','退出全屏模式。'],
   ['按 Alt + F4','关闭当前浏览器窗口。'],
   ['打开任务管理器','选中浏览器，点击「结束任务」。']
 ];
 const hits=[
   ['知','百度知道','zhidao.baidu.com › 电脑网络','浏览器卡死了关不掉怎么办？','可以先尝试关闭当前标签页。如果其他网页仍然能打开，问题可能只出在当前页面。'],
   ['','Microsoft 支持','support.microsoft.com › Windows','如何在 Windows 中关闭无响应的应用程序','按 Ctrl + Shift + Esc 打开任务管理器，在「进程」列表中找到没有响应的应用。'],
   ['知','知乎','www.zhihu.com › question','如果有一天你被困在互联网里，你会怎么办？','先别清浏览记录，万一那是你回去的路呢？']
 ];
 let typeAnswer,root,stage,pen,card,extra,tail,note,boxInfo,hero,t,landed,previous,backToSearch;
 const held=new Set();
 function open(){
   if(root)return;
   releaseAll();newsLevel.hideSearch();previous=document.title;
   document.title=query+' - Google 搜索';backToSearch=searchReached;
   document.body.classList.add('reading-results');
   root=document.createElement('section');root.id='search-page';
   root.innerHTML=`<button class="sr-back" aria-label="返回搜索框"></button>
    <div class="sr-scroll"><header><div class="sr-google" aria-label="Google"><i>G</i><i>o</i><i>o</i><i>g</i><i>l</i><i>e</i></div>
     <div class="sr-query">${query}<span>×</span><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="#4285f4" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></div>
     <div class="sr-apps"></div><div class="sr-account">我</div></header>
     <nav><b>全部</b><span>图片</span><span>视频</span><span>新闻</span><span>更多 ⌄</span><span>工具</span></nav>
     <main><article><div class="sr-brand"><i></i>豆包<span>AI 搜索</span><small>AI 生成，仅供参考</small></div>
     <div class="sr-summary"></div><div class="sr-extra"><span></span><sup hidden>1</sup></div>
     <div class="sr-stage"><button class="sr-cite" hidden><small><b>头条</b> 今日头条　·　参考资料 1 <em>↗</em></small>男子被困网页长达三天，最终通过一条消息成功脱身</button>
     <canvas aria-hidden="true"></canvas></div>
     <div class="sr-thought" hidden>……还有人跟我一样？</div></article>
     ${hits.map(([mark,site,url,title,desc])=>`<section><div class="sr-domain"><i>${mark}</i><div>${site}<small>${url}　 ⋮</small></div></div><h3>${title}</h3>${desc}</section>`).join('')}
     </main></div>`;
   document.body.append(root);
   const get=sel=>root.querySelector(sel);
   get('.sr-brand i').style.backgroundImage='url("'+siteUI.asset('doubao-loading.png')+'")';
   get('.sr-back').onclick=back;
   const summary=get('.sr-summary');
   const parts=['如果浏览器卡住或无法退出，可以尝试以下方法：',...steps.map(([a,b],i)=>(i+1)+'. '+a+'，'+b)];
   const rows=parts.map(()=>summary.appendChild(document.createElement('div')));
   extra=get('.sr-extra span');card=get('.sr-cite');stage=get('.sr-stage');
   pen=get('canvas').getContext('2d');note=get('.sr-thought');
   card.onclick=()=>jump(true);get('sup').onclick=()=>jump(true);
   t=0;landed=0;
   hero={x:32,y:0,vx:0,vy:0,face:1,on:'line'};
   resize();
   typeAnswer=()=>{
     let n=Math.max(0,Math.floor((t-.32)*46));
     parts.forEach((part,i)=>{
       const value=part.slice(0,n);
       if(rows[i].textContent!==value)rows[i].textContent=value;
       n=Math.max(0,n-part.length)
     });
     const dt=t-.32-parts.join('').length/46-2;
     const value=addendum.slice(0,Math.max(0,Math.floor(dt*21)));
     if(value!==extra.textContent)extra.textContent=value;
     if(card.hidden)summary.classList.toggle('sr-wait',dt<=0&&rows.at(-1).textContent===parts.at(-1));
     if(card.hidden&&value===addendum){
       card.hidden=false;extra.nextSibling.hidden=false;
       note.hidden=false;resize();tone(644,890,.11);
       const scroll=get('.sr-scroll'),r=stage.getBoundingClientRect();
       if(r.bottom>H-24&&scroll.scrollTop<24)scroll.scrollTop+=r.bottom-H+34
     }
     if(dt>4.6||!hero.on)note.hidden=true
   };
   update(0)
 }
 function measure(){
   const w=stage.clientWidth,h=stage.clientHeight;
   boxInfo={w,h,x:card.offsetLeft,y:card.offsetTop,right:card.offsetLeft+card.offsetWidth};
   if(hero.on==='line')hero.y=h-2;
   if(hero.on==='source')hero.y=boxInfo.y;
   hero.x=clamp(hero.x,12,w-12)
 }
 function resize(){
   if(!root)return;
   root.style.setProperty('--shell',layout.shell+'px');
   root.style.setProperty('--back',(layout.narrow?32:46)+'px');
   root.style.setProperty('--bar',(layout.short?28:layout.narrow?36:41)+'px');
   c.setTransform(pixel,0,0,pixel,0,0);c.fillStyle=WHITE;c.fillRect(0,0,W,H);
   drawChrome();
   for(const a of layout.anchors)if(a.id>=17&&a.id<=30)drawElement({...a,phase:'attached'});
   const a=layout.anchors.find(a=>a.id===26),tab=layout.anchors.find(a=>a.id===17);
   box(a.x-a.halfW+32,a.y-10,a.halfW*2-63,20,0,'#edf2fa');
   textLine('google.com/search?q='+query,a.x-a.halfW+36,a.y,a.halfW*2-72);
   box(tab.x-tab.halfW+31,tab.y-10,tab.halfW*2-59,20,0,WHITE);
   textLine(layout.narrow?'Google 搜索':query+' - Google 搜索',tab.x-tab.halfW+35,tab.y,tab.halfW*2-66);
   measure();tabCursor.init(hero);pen.canvas.width=boxInfo.w*pixel;pen.canvas.height=boxInfo.h*pixel;
   pen.setTransform(pixel,0,0,pixel,0,0)
 }
 function textLine(s,x,y,w){label(s,x,y,13,INK,'left',400,sans,w)}
 function jump(aim=false){
   if(hero.on!=='line'||card.hidden)return;
   // Clear the actual top edge, including when a narrow screen wraps the headline.
   const rise=hero.y-boxInfo.y;
   const speed=Math.sqrt(2*1450*(rise+22));
   const flight=(speed+Math.sqrt(2*1450*22))/1450;
   hero.vy=-speed;hero.on=null;
   hero.aim=aim?(boxInfo.x+34-hero.x)/flight:null;
   tone(355,640,.11)
 }
 function update(elapsed){
   t+=elapsed;typeAnswer();
   if(card.hidden)return;
   const p=hero,b=boxInfo;
   for(let left=elapsed;left>0;left-=1/60){
     const d=Math.min(left,1/60);
     if(p.on==='source'){
       landed+=d;
       if(landed>.42){close();lessonRun.start(true,'main');return}
     }else{
       const dir=Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft'));
       p.vx=p.aim??dir*265;if(p.vx)p.face=Math.sign(p.vx);
       p.x=clamp(p.x+p.vx*d,12,b.w-12);
       if(!p.on){
         const y=p.y;p.vy+=1450*d;p.y+=p.vy*d;
         if(p.vy>0&&y<=b.y&&p.y>=b.y&&p.x>=b.x-4&&p.x<=b.right+4){
           p.y=b.y;p.vy=p.vx=0;p.on='source';card.classList.add('sr-land');tone(550,980,.13)
         }else if(p.y>=b.h-2){p.on='line';p.y=b.h-2;p.vy=0;p.aim=null}
       }
     }
     tabCursor.step(p)
   }
   pen.clearRect(0,0,b.w,b.h);
   tabCursor.render(pen,.64)
 }
 function close(){
   held.clear();root.remove();root=null;typeAnswer=null;document.body.classList.remove('reading-results');
   document.title=previous;tabCursor.init();releaseAll();carry=0
 }
 function back(){
   close();if(location.hash==='#results')location.hash='google';
   draw();if(backToSearch)newsLevel.showSearch()
 }
 function key(e){
   if(!root||e.altKey||e.ctrlKey||e.metaKey)return;
   e.stopImmediatePropagation();
   if(e.type==='keyup'){held.delete(e.code);return}
   if(e.code==='Escape'){back();return}
   if(['ArrowRight','ArrowLeft','KeyA','KeyD'].includes(e.code)){held.add(e.code);e.preventDefault()}
   if(['Space','KeyW','ArrowUp','Enter','KeyE','KeyF'].includes(e.code)){
     e.preventDefault();if(!e.repeat)jump(['Enter','KeyE','KeyF'].includes(e.code))
   }
 }
 for(const name of ['keydown','keyup'])window.addEventListener(name,key,true);
 window.addEventListener('blur',()=>held.clear());
 window.addEventListener('hashchange',()=>{if(root)close();if(location.hash==='#results')open()},true);
 return {open,resize,update,get active(){return !!root},info:()=>({page:'search-results',query,time:t,extra:extra.textContent,source:!card.hidden,player:hero,platform:boxInfo})}
})();
