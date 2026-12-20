'use strict';
// Installed only in the game. The standalone workbench still owns its normal tasks.
function bindNewsChat({page,input,messages,selectTask,resizeInput,current}){
  const form=input.form;
  const normalLabel=input.placeholder;
  const normalAria=input.getAttribute('aria-label');
  const cardBox=document.createElement('div');
  cardBox.className='ref-slot';
  form.before(cardBox);
  const ghost=document.createElement('div');
  ghost.className='ref-ghost';ghost.hidden=true;ghost.ariaHidden='true';
  form.append(ghost);
  const helper=document.createElement('div');helper.className='ref-key';
  form.after(helper);
  let composing=false,candidate='';
  const suggest='想看这篇报道里的原视频';
  const pending=()=>current()?.clip&&!current().notes.length;
  const escape=()=>{input.blur();page.focus({preventScroll:true});};
  function update(){
    const value=input.value.trim();
    const usable=!composing&&pending()&&document.activeElement===input&&
      (value==='原'||value==='原视'||value==='想看'||suggest.startsWith(value)&&value.length>1&&value!==suggest);
    candidate=usable?suggest:'';
    ghost.replaceChildren();ghost.hidden=!usable;
    helper.hidden=!pending()||!!candidate;
    if(!usable)return;
    const prefix=document.createElement('span');
    prefix.textContent=input.value;
    const tab=document.createElement('kbd');tab.textContent='Tab';
    const rest=value.startsWith('原')?suggest:suggest.slice(value.length);
    ghost.append(prefix,document.createTextNode(value.startsWith('原')?'  →  '+rest:rest),tab);
    ghost.style.top=input.offsetTop+'px';ghost.style.left=input.offsetLeft+'px';
    ghost.style.width=input.offsetWidth+'px';
  }
  function accept(){
    if(!candidate||composing)return;
    input.value=candidate;resizeInput();update();input.focus();
    input.setSelectionRange(input.value.length,input.value.length);
    tone(570,810,.08);
  }
  function render(task){
    const clip=task?.clip;
    page.classList.toggle('db-quoted',!!clip);
    cardBox.replaceChildren();helper.hidden=true;
    input.placeholder=clip?'给豆姐发消息':normalLabel;
    input.setAttribute('aria-label',clip?'给豆姐发消息':normalAria);
    const send=page.querySelector('.db-send');
    send.setAttribute('aria-label',clip?'发送':'发送任务');
    if(!clip){update();return;}
    const title=page.querySelector('.db-work header strong');
    title.textContent='豆姐';
    messages.hidden=false;
    messages.replaceChildren();
    if(!task.notes.length){
      cardBox.append(theatre.card(clip));
      helper.textContent='走近输入框按 E，或直接点按输入';
      messages.innerHTML='<div class="ref-greeting"><img alt="" width="56" height="56"><h2>有什么想问的？</h2></div>';
      messages.querySelector('img').src=siteUI.asset('moli.svg');
    }else{
      task.notes.forEach((text,index)=>{
        const msg=document.createElement('section');msg.className='ref-user';
        if(!index)msg.append(theatre.card(clip));
        const line=document.createElement('div');line.textContent=text;msg.append(line);messages.append(msg);
        const reply=document.createElement('div');reply.className='ref-reply';
        const photo=document.createElement('img');photo.alt='豆姐';photo.src=siteUI.asset('moli.svg');
        const answer=document.createElement('div');
        answer.textContent=task.responses[index];
        if(index===0){
          const watch=document.createElement('button');
          watch.className='ref-watch';watch.type='button';
          watch.innerHTML='<img alt=""><span>查看现场视频　›</span>';
          watch.firstChild.src=siteUI.asset(clip.clipId+'-cover.jpg');
          watch.onclick=()=>{
            siteUI.select('douyin');
            siteUI.prepare('douyin').view.playStory(clip.clipId);
          };
          answer.append(watch);
        }
        reply.append(photo,answer);
        messages.append(reply);
      });
    }
    update();
  }
  function receive(clip,message){
    const task={title:clip.title,notes:[],body:'',responses:[],clip:{...clip}};
    if(message)append(task,message);
    selectTask(task);
    page.classList.remove('db-toggle');
    input.blur();
    newsLevel.chatReady(page,task);
  }
  function append(task,text){
    const reply=/视频|原片|录像|抖音|现场|链接|片段|出处/.test(text)
      ?'这段录像来自江畔剧场第一排。灯光恢复前能听到四声鼓点，可以用这几秒在抖音里核对原视频。'
      :'我读到了你引用的这段话。报道里提到的线索是江畔剧场前排观众发布的那段抖音录像。';
    task.responses.push(reply);
    task.notes.push(text);
    task.body=task.clip.title+'\n'+task.clip.text+'\n\n'+reply;
    return reply;
  }
  function afterSend(task){
    tone(660,980,.09);
    messages.scrollTop=messages.scrollHeight;
    newsLevel.sent(task.clip,task.notes.at(-1));
  }
  function edit(){
    if(!pending())return false;
    page.classList.remove('db-toggle');
    input.focus({preventScroll:true});update();return true;
  }
  function key(e){
    if(!current()?.clip||e.target!==input)return false;
    if(composing||e.isComposing||e.keyCode===229)return true;
    if(e.key==='Escape'){e.preventDefault();escape();return true;}
    if(e.key==='Tab'&&candidate&&!e.shiftKey){e.preventDefault();accept();return true;}
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();return true;}
    return false;
  }
  input.addEventListener('compositionstart',()=>{composing=true;update();});
  input.addEventListener('compositionend',()=>{composing=false;update();});
  input.addEventListener('input',update);
  input.addEventListener('focus',()=>{
    helper.textContent='可以问「想看原视频」';update();
    if(pending())newsLevel.editing();
  });
  input.addEventListener('blur',()=>{helper.textContent='走近输入框按 E，或直接点按输入';update();});
  helper.addEventListener('click',edit);
  ghost.addEventListener('pointerdown',e=>{e.preventDefault();accept();});
  return {receive,render,key,append,afterSend,edit,update,get composing(){return composing;}};
}
