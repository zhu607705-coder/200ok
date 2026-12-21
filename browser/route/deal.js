'use strict';
// Offline game interlude. No accounts, transactions or redeemable codes.
function mountDeals(host,{model,asset,interval=83,close,onView}){
 const root=host.attachShadow({mode:'open'});
 const items=[
   [model+' · 试驾到店体验券','滨江试驾中心','钱江体验店',0,89,'试驾专享','460m','汽车服务','car'],
   ['焦糖冰拿铁（大杯）','朝七咖啡','江南大道店',7.8,18,'平台补贴','320m','甜点饮品','latte'],
   ['草莓鲜乳珍珠奶茶','果屿茶社','星光店',6.9,16,'平台补贴','510m','甜点饮品','berry'],
   ['香辣鸡腿堡薯条套餐','堡堡食堂','滨江店',9.9,26,'平台补贴','870m','快餐小吃','burger'],
   ['意式香肠蘑菇披萨 9 英寸','木火窑炉','江畔店',29.9,59,'平台补贴','1.2km','正餐美食','pizza']
 ];
 const icons={
   home:'M3 10L12 3L21 10V20H15V14H9V20H3Z',order:'M5 3H19V21L15 19L12 21L9 19L5 21ZM9 8H15M9 13H15',
   search:'M16 16L21 21M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5',
   scan:'M9 4H5V8M15 4H19V8M5 16V20H9M19 16V20H15M3 12H21',
   back:'M15 4L7 12L15 20',close:'M5 5L19 19M19 5L5 19',ticket:'M3 5H21V10A2 2 0 0 0 21 14V19H3V14A2 2 0 0 0 3 10ZM9 8V10M9 14V16',
   star:'M12 3L15 9L22 10L17 15L18 21L12 18L6 21L7 15L2 10L9 9Z',
   bell:'M5 10A7 7 0 0 1 19 10V15L21 18H3L5 15ZM10 21H14',
   more:'M12 2V22M3 7L21 17M3 17L21 7',check:'M4 12L10 18L20 6'
 };
 const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>';
 const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
 const button=(action,body,cls='',attrs='')=>'<button type="button" data-do="'+action+'" class="'+cls+'" '+attrs+'>'+body+'</button>';
 const photo=id=>'<span class="photo '+items[id][8]+'"></span>';
 const cash=n=>'<strong><small>¥</small>'+n+'</strong>';
 const diff=i=>+(items[i][4]-items[i][3]).toFixed(2);
 const dishes=asset('deal-menu.webp');
 const car=asset(model.includes('M86')?'fleet-van.webp':model.includes('L86')?'fleet-saloon.webp':'fleet-fastback.webp');
 const orders=new Map(),favorites=new Set();
 let page='home',selected=0,category='推荐',query='',filter='全部',returnPage='home',timer=null,noticeTimer,scan=false;
 const categories=['推荐','甜点饮品','快餐小吃','正餐美食','汽车服务'];
 root.innerHTML='<style>'+dealStyle+'</style><main><header></header><section></section><footer></footer><div role="status" hidden></div></main>';
 const $=q=>root.querySelector(q),section=$('section');
 $('main').style.setProperty('--menu','url("'+dishes+'")');
 $('main').style.setProperty('--fleet','url("'+car+'")');
 function notice(msg){
   const n=$('[role=status]');n.hidden=false;n.textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,2000);
 }
 function list(){
   const ids=items.map((_,i)=>i).filter(i=>(category==='推荐'||items[i][7]===category)&&items[i].slice(0,3).join(' ').toLowerCase().includes(query.trim().toLowerCase()));
   return ids.map(i=>{
     const [name,shop,branch,price,full,discount,dist]=items[i],o=orders.get(i);
     return button('buy-'+i,photo(i)+'<span class="content"><span class="name"><em>'+shop+'</em> '+esc(name)+'</span><span class="meta">'+dist+' '+branch+'</span><span class="bottom"><span>'+cash(price)+' <del>¥'+full+'</del><span class="cut">'+discount+'减'+diff(i)+'元</span></span><i class="grab '+(o?'long':'')+'">'+(o?(o.done?'已用':'去用'):'抢')+'</i></span></span>','product');
   }).join('')||'<div class="empty">附近没有匹配的团购<br>'+button('clear','查看全部','link')+'</div>';
 }
 function home(){
   const mini=id=>button('buy-'+id,photo(id)+'<span><b>'+items[id][1]+'</b><span>'+(id===1?'冰拿铁':'鸡腿堡套餐')+'</span>'+cash(items[id][3])+' <del>¥'+items[id][4]+'</del></span>','mini');
   return '<div class="search"><b>杭州</b><form>'+icon('search')+'<input placeholder="搜索吃喝玩乐" aria-label="搜索吃喝玩乐" value="'+esc(query)+'">'+button('find','搜低价')+'</form></div>'+
    '<div class="promo"><div class="headline">大牌天天省 <i>HOT</i></div><div class="deals">'+mini(3)+mini(1)+'</div></div>'+
    button('buy-0',icon('ticket')+'<span><b>试驾专享</b> '+esc(model)+' 到店体验</span><strong>'+(orders.has(0)?'看订单':'去抢')+' ›</strong>','benefit')+
    '<div class="chips">'+categories.map((v,i)=>button('cat-'+i,v,category===v?'chosen':'')).join('')+'</div><div class="list">'+list()+'</div>';
 }
 function card(o){
   const i=o.id,[name,shop,branch,price,,,dist]=items[i];
   return '<article><div class="line"><b>'+shop+'（'+branch+'） ›</b><span class="pink">'+(o.done?'已使用':'待使用')+'</span></div><div class="meta">最近距你'+dist+'</div><div class="summary">'+photo(i)+'<div><b>'+esc(name)+'</b><div class="meta">有效期至本局结束<br>免预约　周末节假日通用</div></div><div class="amount">'+cash(price)+'<span class="meta">共1件</span></div></div><div class="actions">'+button('view-'+i,'订单详情','pill')+button('view-'+i,o.done?'查看回执':'去使用','pill pink')+'</div></article>';
 }
 function orderPage(){
   const pending=[...orders.values()].filter(o=>!o.done).length;
   const tabs=['全部','待支付','待使用','待收货','已使用'];
   const rows=[...orders.values()].reverse().filter(o=>filter==='全部'||filter===(o.done?'已使用':'待使用'));
   return '<div class="user"><div class="avatar">/&gt;</div><b>字符剑士</b><span class="meta">本局订单</span></div>'+
     '<div class="tools">'+[['ticket','优惠券'],['star','收藏'],['bell','通知'],['more','小游戏']].map(([n,t])=>button(n,icon(n)+t)).join('')+'</div>'+
     '<div class="chips orders">'+tabs.map((v,i)=>button('filter-'+i,v+(i===2&&pending?'<sup>'+pending+'</sup>':''),v===filter?'chosen':'')).join('')+'</div>'+
     (rows.map(card).join('')||'<div class="empty">暂无'+(filter==='全部'?'':filter)+'订单<br>'+button('home','去首页逛逛','link')+'</div>');
 }
 function details(i){
   const [name,shop,branch,price,full,discount,dist]=items[i];
   return '<article><div class="line"><b>'+shop+'（'+branch+'）</b><span class="meta">'+dist+'</span></div><div class="summary">'+photo(i)+'<div><b>'+esc(name)+'</b><div class="meta">到店使用 · 本局有效 · 仅限 1 份</div></div></div></article>'+
    '<article><b>团购明细</b><div class="line">商品总额<span>¥'+full+'</span></div><div class="line">'+discount+'<b class="pink">− ¥'+diff(i)+'</b></div><div class="line total">模拟实付'+cash(price)+'</div></article>'+
    '<article><b>使用说明</b><p>下单后到「订单」找到待使用团购券。到店出示券码，由门店验券。每单仅可使用一次。</p><p>游戏内虚构门店与价格，不会产生实际支付。</p></article>';
 }
 function ticket(i){
   const o=orders.get(i),[name,shop,branch]=items[i];
   return '<article class="ticket"><span class="state">'+(o.done?icon('check')+' 已使用':'待使用')+'</span><h2>'+esc(name)+'</h2><div class="meta">'+shop+' · '+branch+'</div><div class="tear"></div>'+
    (o.done?'<div class="stamp">已核销</div><b>门店已完成核销</b><div class="meta">核销记录 1 条 · '+o.ref+'</div><div class="trace"><b>发现第二次点击</b><br>同一张券在 '+interval+' 毫秒后再次被请求。<br>门店已拦截重复请求。</div>':
    '<div class="code '+(scan?'scanning':'')+'"><div class="bars"></div><span>'+o.ref+'</span></div><b>'+(scan?'门店正在验券…':'请向店员出示团购券')+'</b><div class="meta">仅供游戏演示 · 图案无法扫码</div>')+'</article>'+
    '<article class="line"><b>订单信息</b><span class="meta">本局有效　共 1 件</span></article>';
 }
 function view(to){
   page=to;section.scrollTop=0;
   const landing=page==='home'||page==='orders',done=orders.get(selected)?.done;
   const title={home:'抖省省',orders:'订单',details:'确认订单',ticket:'团购券'}[page];
   $('header').innerHTML=(landing?'<span class="logo">省</span>':button('back',icon('back'),'bare','aria-label="返回"'))+'<b>'+title+'</b><span class="tag">游戏模拟</span>'+button('close',icon('close'),'bare','aria-label="退出团购"');
   section.innerHTML=page==='home'?home():page==='orders'?orderPage():page==='details'?details(selected):ticket(selected);
   $('footer').className=landing?'nav':'pay';
   $('footer').innerHTML=landing?button('home',icon('home')+'首页',page==='home'?'active':'')+button('orders',icon('order')+'订单',page==='orders'?'active':''):
      page==='details'?button('save',icon('star')+(favorites.has(selected)?'已收藏':'收藏'),'favorite')+button('submit','模拟下单　¥'+items[selected][3],'primary'):
      done?button('orders','查看订单','pill')+button('close','返回豆姐','primary'):
      button('scan',scan?'门店验券中…':'出示券码','primary',scan?'disabled':'');
   onView?.();
 }
 function redeem(){
   const o=orders.get(selected);
   if(page!=='ticket'||!o||o.done||scan)return;
   scan=true;view('ticket');
   timer=setTimeout(()=>{
     o.done=true;scan=false;filter='已使用';view('ticket');
   },850);
 }
 function openItem(id){
   selected=id;returnPage=page;
   view(orders.has(id)?'ticket':'details');
 }
 function back(){
   if(scan)return;
   if(page==='ticket'||page==='details')view(returnPage);else close();
 }
 function find(){
   query=$('input').value;category='推荐';view('home');section.scrollTop=$('.chips').offsetTop-55;
 }
 root.addEventListener('submit',e=>{e.preventDefault();find()});
 root.addEventListener('click',e=>{
   const item=e.target.closest('button');if(!item||scan)return;
   const [action,key]=item.dataset.do.split('-'),id=Number(key);
   switch(action){
    case 'home':query='';category='推荐';view('home');break;
    case 'clear':query='';category='推荐';view('home');break;
    case 'orders':filter='全部';view('orders');break;
    case 'buy':case 'view':openItem(id);break;
    case 'cat':category=categories[id];root.querySelectorAll('.chips button').forEach((el,j)=>el.classList.toggle('chosen',id===j));$('.list').innerHTML=list();break;
    case 'filter':filter=['全部','待支付','待使用','待收货','已使用'][id];view('orders');break;
    case 'find':find();break;
    case 'submit':
     if(!orders.has(selected))orders.set(selected,{id:selected,done:false,ref:'DEMO · '+(selected+1)+'0'+interval});
     filter='待使用';view('orders');break;
    case 'scan':redeem();break;
    case 'ticket':filter='待使用';view('orders');break;
    case 'save':if(favorites.has(selected))favorites.delete(selected);else favorites.add(selected);view('details');break;
    case 'star':if(!favorites.size)notice('还没有收藏的团购');else section.innerHTML='<article><b>我的收藏</b></article>'+[...favorites].map(i=>button('buy-'+i,photo(i)+esc(items[i][0]),'saved')).join('');break;
    case 'bell':notice(orders.size?'订单状态已更新，点订单查看':'暂无订单通知');break;
    case 'more':notice('先去试驾中心看看吧');break;
    case 'back':back();break;
    case 'close':close();break;
   }
 });
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();back()}e.stopPropagation()});
 view('home');
 return {dispose(){clearTimeout(timer);clearTimeout(noticeTimer)},back,
   get checking(){return scan&&selected===0},
   get bars(){return selected===0&&page==='ticket'&&!scan?$('.bars'):null},
   get ticket(){
     const o=orders.get(0);
     if(!o?.done)return null;
     return {model,interval,ref:o.ref,completed:!!o.completed,complete(){o.completed=true}};
   },
   redeem,
   status(){return {page,used:[...orders.values()].filter(o=>o.done).length,orders:orders.size}}};
}
const dealStyle=`
:host{--pink:#fd2b57;--ink:#171821;--muted:#7c7e85;font:14px/1.42 "PingFang SC","Microsoft Yahei",sans-serif;color:var(--ink);text-align:left;letter-spacing:normal;user-select:none}
*{box-sizing:border-box}main{height:100%;background:#f6f6f7;position:relative;overflow:hidden;display:flex;flex-direction:column}
button,input{border:0;margin:0;outline-offset:2px;color:inherit;background:none;font:inherit;padding:0;cursor:pointer;touch-action:manipulation}button:active{opacity:.8}input{cursor:text;min-width:0;flex:1;outline:none}
svg{width:21px;height:21px;display:inline;vertical-align:middle;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
header,.search,form,.deals,.mini,.benefit,.chips,.product,.bottom,footer,footer button,.user,.tools,.line,.summary,.actions,.saved{display:flex;align-items:center}
header{background:#fff;padding:6px 12px;gap:8px;font-size:17px;flex:none}
.bare{width:32px;height:32px;display:grid;place-items:center}header .bare:last-child{margin-left:auto}
.logo{background:linear-gradient(135deg,#ff4a8a,#ff0039);border-radius:8px;width:28px;height:28px;display:grid;place-items:center;color:#fff;font-weight:950;font-style:italic}
.tag{font-size:11px;color:#76787e;background:#f4f4f5;padding:2px 7px;border-radius:6px}
section{position:relative;overflow:auto;overscroll-behavior:contain;flex:1;scrollbar-width:none;padding-bottom:86px;background:linear-gradient(#fff2f4,transparent 218px)}
section::-webkit-scrollbar{display:none}
.search{background:#fff;position:sticky;top:0;z-index:3;gap:14px;padding:5px 13px 11px;font-size:16px}
form{border:1.5px solid #212125;border-radius:32px;padding:2px 2px 2px 11px;gap:8px;font-size:14px;flex:1;min-width:0}
form svg{width:18px}form button,.primary{background:linear-gradient(100deg,#ff4868,#fa1948);color:white;border-radius:30px;font-weight:650;padding:7px 16px;white-space:nowrap}
.promo{margin:6px 12px 10px;background:linear-gradient(160deg,#ffe3e5,#fff 48%);border:1px solid #ffdee4;border-radius:15px;padding:8px 10px 11px}
.headline{font-weight:950;font-size:17px;font-style:italic;letter-spacing:-.4px;margin-bottom:5px}
.headline i{font-size:10px;color:white;background:var(--pink);padding:1px 5px;border-radius:5px;vertical-align:middle}
.deals{gap:8px}.mini{width:50%;text-align:left;gap:6px;font-size:12px;line-height:1.6}.mini b{display:block;color:#906449}.mini span span{display:block}
.photo{display:block;width:clamp(90px,26vw,110px);aspect-ratio:1;flex:none;background-image:var(--menu);background-size:202% 202%;border-radius:12px;background-color:#f6f1ed}
.mini .photo{width:39%;border-radius:9px}.latte{background-position:left top}.pizza{background-position:right top}.burger{background-position:left bottom}.berry{background-position:right bottom}
.car{background:radial-gradient(ellipse at 50% 37%,#f7fcff,#d5e7f1 90%);position:relative;overflow:hidden}
.car:after{content:"";position:absolute;inset:11% 0 42%;background:var(--fleet) no-repeat center top/112% auto}
.car:before{content:"试驾专享";position:absolute;left:0;bottom:0;text-align:center;width:100%;padding:4px 0;background:#1f3047;color:white;font-size:12px;font-style:italic;font-weight:800}
strong{font:bold 21px/1.2 Arial,sans-serif}strong small{font-size:.67em}del{color:#96969b;font-size:12px}
.mini strong{font-size:16px}.mini del{font-size:11px}
.benefit{width:calc(100% - 24px);margin:7px 12px;border-radius:10px;padding:10px;color:#353139;background:#ffecef;gap:7px;font-size:13px;white-space:nowrap}
.benefit svg{color:var(--pink);flex:none}.benefit span{overflow:hidden;text-overflow:ellipsis}.benefit b,.benefit strong,.pink,.cut,.link{color:var(--pink)}.benefit strong{font-size:14px;margin-left:auto}
.chips{background:#fff;gap:18px;white-space:nowrap;overflow-x:auto;padding:0 14px;scrollbar-width:none;min-height:47px}.chips button{position:relative;line-height:45px;font-size:15px}
.chosen{font-weight:750}.chosen:after{content:"";height:3px;position:absolute;bottom:4px;width:20px;border-radius:2px;background:var(--pink);left:50%;transform:translateX(-50%)}
.list{background:white;min-height:265px}.product{width:100%;padding:10px 13px;gap:12px;text-align:left;align-items:stretch}
.content{display:flex;flex-direction:column;flex:1;min-width:0}.name{font-size:16px;font-weight:660;line-height:1.32}.name em{font-style:normal;color:#90654d}
.meta{display:block;color:var(--muted);font-size:12px;margin:4px 0}.bottom,.line{justify-content:space-between;gap:6px}.bottom{margin-top:auto}.cut{font-size:12px;display:block}
.grab{color:#fff;font-style:italic;background:linear-gradient(130deg,#ff7393,#ff194b 73%);text-align:center;border-radius:11px;font-weight:950;font-size:27px;line-height:35px;padding:0 12px;transform:skew(-8deg)}.grab.long{font-size:16px}
footer{position:absolute;z-index:4;bottom:0;width:100%;justify-content:center;gap:12px;background:white;padding:10px 14px max(10px,env(safe-area-inset-bottom));box-shadow:0 -1px 8px #1f16300b}
footer.nav{background:#f2eeeeed;width:76%;left:12%;bottom:max(15px,env(safe-area-inset-bottom));border-radius:40px;padding:5px;gap:0;box-shadow:0 3px 20px #36192322;border:1px solid #fff;backdrop-filter:blur(15px)}
footer button{gap:6px;justify-content:center;min-height:43px;font-weight:650;font-size:16px}
.nav button{flex:1;border-radius:28px;color:#77777d}.nav .active{background:white;color:#111}.active svg{stroke-width:2.4}
.primary{flex:1;font-size:16px}.favorite{font-size:13px}
.user{background:white;padding:16px;gap:10px;font-size:18px}.user .meta{margin-left:auto}.avatar{width:42px;height:42px;border-radius:100%;background:#20334b;color:#7ef8d5;display:grid;place-items:center;font:900 18px monospace}
.tools{background:#fff;padding:6px 0 17px;margin-bottom:10px;justify-content:space-around}.tools button{font-size:13px;min-width:20%}.tools svg{display:block;margin:0 auto 6px}
.orders{gap:20px}sup{color:white;background:var(--pink);border-radius:12px;position:absolute;top:1px;line-height:14px;min-width:14px;font-size:10px}
article{border-radius:14px;margin:10px;padding:14px;background:white}
.line{min-height:30px}.summary{align-items:flex-start;gap:10px;margin:12px 0 6px}.summary b{font-size:15px}.summary .photo{width:75px;border-radius:9px}.amount{margin-left:auto;text-align:right}.amount strong{font-size:16px}
.actions{justify-content:flex-end;gap:10px;margin-top:14px}.pill{border:1px solid #dfdfe1;border-radius:25px;padding:6px 16px}.pill.pink{border-color:#ff7292;font-weight:650}
.total{border-top:1px solid #eee;padding-top:11px;margin-top:6px}.total strong{color:var(--pink)}article p{color:#686970}.empty{padding:70px 0;color:#78797d;text-align:center}.empty button{margin-top:12px}.saved{margin:10px;gap:14px;background:white;border-radius:12px;padding:8px;text-align:left}
.ticket{text-align:center;padding:22px 16px;overflow:hidden}.ticket h2{font-size:20px;margin:12px 0 0}.state{color:var(--pink);font-weight:700;font-size:16px}
.tear{border-top:2px dashed #ebe6e6;position:relative;margin:24px -16px}.tear:before,.tear:after{position:absolute;content:"";background:#f6f6f7;width:22px;height:22px;top:-12px;border-radius:50%}.tear:before{left:-11px}.tear:after{right:-11px}
.code{margin:32px auto 22px;position:relative;letter-spacing:4px;font:700 16px monospace}.bars{height:88px;width:86%;margin:0 auto 12px;background:repeating-linear-gradient(90deg,#212633 0 4px,white 4px 7px,#212633 7px 9px,white 9px 13px,#212633 13px 14px,white 14px 16px,#212633 16px 22px,white 22px 25px)}
.scanning:after{content:"";position:absolute;top:0;left:3%;width:94%;height:3px;background:var(--pink);box-shadow:0 0 10px var(--pink);animation:sweep .85s forwards}
@keyframes sweep{to{transform:translateY(92px)}}
.stamp{width:133px;margin:25px auto;border:4px double #db284e;color:#db284e;letter-spacing:4px;font-size:25px;font-weight:800;border-radius:5px;padding:6px;transform:rotate(-10deg);animation:press .27s ease-out}
@keyframes press{from{transform:rotate(-17deg) scale(1.9);opacity:.15}}
.trace{background:#fff1f4;border-radius:12px;padding:14px;color:#a12446;margin-top:18px}
[role=status]{position:absolute;bottom:100px;left:50%;transform:translateX(-50%);padding:10px 16px;border-radius:10px;color:white;background:#1b1b20ec;width:max-content;max-width:90%;text-align:center}
@media(max-width:360px){.name{font-size:14px}.mini del{display:none}.product{padding:9px;gap:9px}.chips{gap:14px}.benefit{font-size:12px}}
@media(prefers-reduced-motion:reduce){.stamp,.scanning:after{animation:none}}
`;
