'use strict';
// Only the opening desktop owns this launcher. The ordinary route still
// handles opening and leaving each level, including browser Back.
function createLevelPicker(choose){
  const levels=[
    ['level1','新闻阶梯','跳上十二条新闻','#d6384b','M4 4h13v16H5a2 2 0 0 1-2-2V4z M17 9h4v9a2 2 0 0 1-2 2h-2 M7 8h6M7 12h6M7 16h3'],
    ['drive','场地试驾','绕桩、过桥、掉头','#087e78','M3 16v-5l3-6h12l3 6v5H3ZM3 11h18M6 14h1m10 0h1M5 16v3m14-3v3'],
    ['qr-maze','二维码迷宫','蹬墙跳到出口','#3f65c8','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4m-7 4h3m4 0v-.1'],
    ['sunset','落日解谜','拼合画面，倒放视频','#c05a21','M2 16h20M5 20h14M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2 2m16-2-2 2'],
    ['level4','短视频塔','寻找火花和密钥','#794abb','M4 20v-5h5v-5h5V5h6v15zM4 4l4 2.5L4 9z'],
    ['offline-boss','恐龙决战','迎战断网小恐龙','#354455','M3 8v6l5 4v3h3v-4h3v4h2v-7h2v-3h-3V9h6V4h-9v7H9v2H6V8zM15 6h.2']
  ];
  const css=document.createElement('style');
  css.textContent=`
  #level-launch,#level-picker{font:600 15px system-ui,sans-serif;color:#162944}
  #level-launch{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:40;
    padding:0 17px;height:38px;border-radius:24px;background:#16375ebd;border:1px solid #ffffff52;color:white;cursor:pointer;touch-action:manipulation}
  #level-launch:hover{background:#143861}
  #level-launch svg{vertical-align:-3px;width:17px;height:17px;margin-right:7px}
  #level-picker{box-sizing:border-box;width:min(590px,94vw);max-height:92vh;max-height:92dvh;padding:22px;border-radius:22px;
    border:1px solid #fff;background:#f2f7fff5;box-shadow:0 18px 80px #0d203c50;user-select:none}
  #level-picker::backdrop{background:#0b203c70;backdrop-filter:blur(8px)}
  #level-picker header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;font-size:21px}
  #level-picker button{font:inherit;color:inherit;cursor:pointer;border:1px solid #dae3ef;background:white;touch-action:manipulation}
  #level-picker header button{height:36px;width:36px;border-radius:50%;font-size:22px;font-weight:400}
  #level-picker section{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  #level-picker section button{border-radius:14px;position:relative;padding:17px 12px;text-align:left}
  #level-picker svg{display:block;width:28px;height:28px;color:var(--ink);margin-bottom:14px}
  #level-picker small{font:600 13px monospace;color:var(--ink);position:absolute;top:16px;right:13px}
  #level-picker span{display:block;margin-top:5px;font-size:12px;font-weight:450;color:#50637c}
  #level-picker button:is(:hover,:focus-visible){border-color:var(--ink,#2564bb);box-shadow:0 3px 12px #25457218}
  @media(max-width:510px){#level-picker{padding:14px}#level-picker section{grid-template-columns:repeat(2,1fr);gap:7px}}
  @media(max-height:470px){#level-picker{padding:12px}#level-picker header{margin-bottom:8px}#level-picker section button{padding:10px}#level-picker svg{margin-bottom:5px;width:21px;height:21px}#level-picker small{top:10px}}
  `;
  const launch=document.createElement('button'),menu=document.createElement('dialog');
  launch.id='level-launch';launch.hidden=true;launch.type='button';
  launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 2h5v5H2zM11 2h5v5h-5zM2 11h5v5H2zM11 11h5v5h-5z"/></svg>选关';
  menu.id='level-picker';menu.setAttribute('aria-labelledby','level-heading');
  menu.innerHTML='<header><strong id="level-heading">选择关卡</strong><button aria-label="关闭选关">×</button></header><section></section>';
  const grid=menu.querySelector('section');
  for(const [i,[route,name,tip,color,icon]] of levels.entries()){
    const item=document.createElement('button');
    item.style.setProperty('--ink',color);item.dataset.level=route;
    item.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${icon}"/></svg><small>0${i+1}</small>${name}<span>${tip}</span>`;
    item.onclick=()=>{menu.close();choose(route)};
    grid.append(item);
  }
  launch.onclick=()=>menu.showModal();
  menu.querySelector('header button').onclick=()=>menu.close();
  menu.onclick=e=>{if(e.target===menu)menu.close()};
  menu.onkeydown=e=>{
    if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-6]$/.test(e.key))grid.children[Number(e.key)-1].click();
  };
  document.head.append(css);document.body.append(launch,menu);
  return {show(on){launch.hidden=!on;if(!on&&menu.open)menu.close()},contains:t=>t===launch||menu.contains(t)};
}
