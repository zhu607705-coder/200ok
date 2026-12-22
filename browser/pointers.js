'use strict';

// Embedded players sometimes forward key or keyCode without a physical code.
// Normalize once, before any scene registers capture listeners.
(()=>{
  const aliases={' ':'Space',Spacebar:'Space',Up:'ArrowUp',Down:'ArrowDown',
    Left:'ArrowLeft',Right:'ArrowRight',Esc:'Escape',Shift:'ShiftLeft','-':'Minus','=':'Equal','+':'Equal'};
  const legacy={8:'Backspace',9:'Tab',13:'Enter',16:'ShiftLeft',27:'Escape',32:'Space',
    37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',116:'F5'};
  function normalize(e){
    if(e.isComposing||e.keyCode===229||e.code&&e.code!=='Unidentified')return;
    const key=e.key||'',n=e.keyCode||e.which;
    let code=Object.prototype.hasOwnProperty.call(aliases,key)?aliases[key]:null;
    if(!code&&/^[a-z]$/i.test(key))code='Key'+key.toUpperCase();
    if(!code&&/^(Arrow(Left|Right|Up|Down)|Space|Enter|Escape|Tab|Backspace|F5)$/.test(key))code=key;
    if(!code&&(!key||key==='Unidentified'))code=legacy[n]||(n>=65&&n<=90?'Key'+String.fromCharCode(n):null);
    if(code)Object.defineProperty(e,'code',{value:code,configurable:true});
  }
  for(const name of ['keydown','keyup'])window.addEventListener(name,normalize,true);
})();

// Draw cutscene pointers and live mouse cursors from the same two outlines.
// Coordinates are in a 28px square, including the white edge on dark pages.
const browserPointer=(()=>{
  const shapes={
    arrow:{tip:[3,3],path:'M3 3L4 22L9 17L13 25L17 23L13 15L20 15Z',accent:'M6 9L6.5 16L10 13'},
    link:{tip:[10,3],path:'M9 24L3 15Q2 11 5 12L8 15V5Q8 1 12 4V11Q14 8 16 11Q19 9 20 12Q24 11 23 16L21 24Z',accent:'M12 12V15M16 12V15M20 13V16'}
  };
  const style=document.createElement('style');
  const stroke='#192b40',accent='#008ca6';
  function cursor(type,fallback){
    const d=shapes[type];
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="white" stroke-linejoin="round" stroke-linecap="round"><path d="${d.path}" stroke="white" stroke-width="3.7"/><path d="${d.path}" stroke="${stroke}" stroke-width="1.8"/><path d="${d.accent}" fill="none" stroke="${accent}" stroke-width="1.6"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${d.tip.join(' ')}, ${fallback}`;
  }
  style.textContent=`
    :root{--ok-arrow:${cursor('arrow','default')};--ok-link:${cursor('link','pointer')}}
    @media(any-pointer:fine){
      body,body>canvas,#sites,#run-hud{cursor:var(--ok-arrow)}
      body :is(#sites,#run-hud,.story-search-menu) :is(button:enabled,a[href],[role="button"],.ref-ghost,.ec-stop-label),
      body .story-toolbar button:enabled,body .story-clue{cursor:var(--ok-link)}
      body :is(#sites,#run-hud,.story-search-menu) :is(button:disabled,[aria-disabled="true"],.too-far){cursor:not-allowed}
      body :is(textarea,input:not([type]),input[type=text],input[type=search],[contenteditable=true]){cursor:text}
      body>canvas.story-flight{cursor:none}
    }`;
  document.head.append(style);
  function set(el,mode){
    const value=mode==='link'?'var(--ok-link)':mode==='arrow'?'var(--ok-arrow)':mode;
    if(el.style.cursor!==value)el.style.cursor=value;
  }
  function draw(ctx,type,x,y,size,angle=0){
    const d=shapes[type],k=size/28;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);ctx.translate(-d.tip[0],-d.tip[1]);
    ctx.lineJoin=ctx.lineCap='round';
    const p=new Path2D(d.path);
    ctx.fillStyle='#fff';ctx.fill(p);ctx.lineWidth=3.7;ctx.strokeStyle='white';ctx.stroke(p);
    ctx.lineWidth=1.8;ctx.strokeStyle=stroke;ctx.stroke(p);
    ctx.lineWidth=1.6;ctx.strokeStyle=accent;ctx.stroke(new Path2D(d.accent));ctx.restore();
  }
  return {set,draw};
})();
