'use strict';
// Both angles lead to the same in-game clip. None of the copy is live news.
const theatre=(()=>{
  const clipId='river-theatre-lights-0718';
  const reports=[
    {
      id:'opening',title:'演出刚开场，舞台灯突然灭了',author:'滨江晚报',time:'19:46',
      intro:'晚上七点半，江畔剧场的第一首歌刚唱到副歌，舞台上方的灯同时熄灭。乐队没有停，前排传来几声短促的口哨。',
      lead:'几秒后，观众席里陆续亮起手机灯。',
      clue:'前排观众拍下了灯光熄灭前后几秒，后来把视频发在了抖音。',
      tail:'画面中，第一束追光在第四声鼓点后重新亮起。',
      ending:'工作人员说，整场演出按原计划结束。散场时，不少观众还在哼那段没唱完的副歌。',
      caption:'江畔剧场，追光灯重新亮起的一刻。'
    },{
      id:'front-row',title:'停电那几秒，台下观众拍到了什么',author:'现场影像志',time:'20:12',
      intro:'一段从江畔剧场第一排拍摄的画面里，舞台突然暗了下来。镜头晃了一下，鼓点还在继续，左侧有人举起了手机。',
      lead:'拍摄者说，他本来只是想录下开场曲。',
      clue:'他把停电前后的原视频发在了抖音，画面里能看见观众接力点亮手机。',
      tail:'第四声鼓点落下时，追光灯重新照到了主唱。',
      ending:'有观众从不同位置拍下了那几秒。最早传开的这段录像里，能听到镜头旁边有人轻声说了一句“跟着唱”。',
      caption:'同一场演出，第一排观众的视角。'
    }
  ];
  // Original vector stills: the stage and its reverse angle in a spectator's phone.
  let serial=0;
  function cover(index=0) {
    const id='stage'+(++serial), alt=index===1;
    const color=alt?'#ff9c63':'#86d9ff';
    const lights=Array.from({length:7},(_,i)=>{
      const x=19+36*i,dx=(i-3)*-9;
      return '<path fill="url(#'+id+'beam)" d="M'+x+' 25l'+(dx-23)+' 87h46Z"/><ellipse cx="'+x+'" cy="25" rx="4" ry="2" fill="'+color+'"/>';
    }).join('');
    let audience='';
    for(let i=0;i<62;i++){
      const x=(i*71)%260-2,y=103+(i*31)%42;
      audience+='<circle cx="'+x+'" cy="'+y+'" r="'+(3+i%4)+'" fill="#0e101e"/><path d="M'+x+' '+y+'v32" stroke="#0e101e" stroke-width="14"/>';
      if(i%3===0)audience+='<path d="M'+x+' '+y+'l-7 -13" stroke="#101427" stroke-width="3"/><rect fill="#ffe4b0" x="'+(x-10)+'" y="'+(y-17)+'" width="6" height="4"/>';
    }
    return '<svg viewBox="0 0 256 144" width="256" height="144" role="img" aria-label="江畔剧场演出现场插图" xmlns="http://www.w3.org/2000/svg"><defs>'+
      '<linearGradient id="'+id+'bg" x2="0" y2="1"><stop stop-color="#090d20"/><stop offset=".47" stop-color="'+(alt?'#903f4c':'#44428c')+'"/><stop offset=".74" stop-color="'+(alt?'#ffb471':'#758dea')+'"/><stop offset="1" stop-color="#101122"/></linearGradient>'+
      '<linearGradient id="'+id+'beam" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".9"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs>'+
      '<rect width="256" height="144" fill="url(#'+id+'bg)"/><path stroke="#15182a" stroke-width="6" d="M0 20h256M8 0v125M248 0v125"/>'+
      '<g class="lights">'+lights+'</g><path fill="#11142a" d="M25 101h208v10H25zM66 77h27v3H66zM78 80h3v21h-3zm87 7h28v17h-28Z"/>'+
      '<g fill="#17162a"><circle cx="131" cy="65" r="5"/><path d="M126 70h10l1 16 5 15h-5l-6-12-4 12h-5l5-16zM128 73l-17-9 1-4 18 7z"/><circle cx="180" cy="76" r="5"/><path d="M175 82h10v10h-10z"/></g>'+
      audience+(alt?'<g transform="rotate(-6 123 93)"><path d="M74 145l6-47m89 47-7-50" stroke="#302133" stroke-width="19"/><rect x="66" y="62" rx="6" width="114" height="63" fill="#15111c" stroke="#df9b78"/><rect x="72" y="67" width="102" height="53" fill="url(#'+id+'bg)"/><path d="M98 72l-9 30h24zM149 72l-15 30h24z" fill="#ffd9a6" opacity=".6"/><circle cx="123" cy="87" r="3"/><path d="M123 90v15m-50 4h98" stroke="#191322" stroke-width="6"/><circle cx="165" cy="92" r="4" fill="#ef4444"/></g>':'')+'</svg>';
  }
  function still(i){
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(cover(i));
  }
  function card(ref){
    const node=document.createElement('blockquote');
    node.className='story-ref';
    node.innerHTML='<strong></strong><span></span>';
    node.firstChild.textContent=ref.title;
    node.lastChild.textContent=ref.text;
    return node;
  }
  return {reports,clipId,still,card};
})();
