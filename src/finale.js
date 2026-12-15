import styles from './finale.css?inline';
import { getLang, setLang, tr } from './i18n.js';
import { ART } from './art.js';
import { CARD_IMGS, CARD_STR, CARDS } from './cards.js';
import { grade, newRound, questions } from './questions.js';
import { sfx, bgm } from './sfx.js';
import { certificate } from './certificate.js';

const ink=`<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <defs>
  <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
   <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="3" seed="5" result="grain"/>
   <feDisplacementMap in="SourceGraphic" in2="grain" scale="4" xChannelSelector="R" yChannelSelector="G" result="rough"/>
   <feTurbulence type="fractalNoise" baseFrequency=".39" numOctaves="3" seed="7"/>
   <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 6 0 0 0 -1.8" />
   <feComposite in="rough" operator="in"/>
  </filter>
 </defs>
</svg>`;
const t = (zh,en,yue) => ({zh,en,yue})[getLang()];
const medals = CARDS.map((c,i)=>`<div style="--i:${i}">${ART[c.id]}</div>`).join('');
const button = (action,label,primary=false)=>`<button data-do="${action}" class="btn ${primary?'primary':''}">${label}</button>`;
const close = () => button('close',t('返回老街','Back to town','返老街'));
const retry = () => button('again',t('再试一次','Try again','再试一次'),true);
const langs = () => '<div class="lang">'+['zh','en','yue'].map((l,i)=>
  `<button data-do="lang" data-value="${l}" aria-pressed="${l===getLang()}">${['中文','English','粵語'][i]}</button>`).join('')+'</div>';
const back = () => `<button class="close" data-do="close" aria-label="${tr(CARD_STR.close)}"></button>`;
const dateString = ms => new Date(ms).toLocaleDateString('sv-SE').replaceAll('-','.');
const dust = Array.from({length:85},()=>`<i style="top:${Math.random()*100}%;left:${Math.random()*100}%;width:${2+Math.random()*4}px;animation-delay:-${Math.random()*5}s"></i>`).join('');

export function createFinale(state, save) {
  const host=document.createElement('div');
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>${styles}</style>${ink}<dialog aria-label="岭南街坊 · Lingnan Neighbours"><section></section></dialog>`;
  document.body.append(host);
  const dialog=root.querySelector('dialog'), scene=root.querySelector('section');
  const find=sel=>scene.querySelector(sel);
  let screen, timers=[], renderId=0;
  function size(){
    const fit=Math.min(innerWidth/1600,innerHeight/900);
    dialog.style.setProperty('--scale',fit);
  }
  addEventListener('resize',size);
  function stop(){
    timers.forEach(clearTimeout);
    timers=[];
    bgm.duck(false);
    scene.classList.remove('playing');
    find('.actions')?.removeAttribute('inert');
    find('.skip')?.remove();
  }
  function play(win){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const later=(delay,fn)=>timers.push(setTimeout(fn,delay));
    scene.classList.add('playing');
    find('.actions')?.setAttribute('inert','');
    later(win?4400:3550,()=>find('.actions')?.removeAttribute('inert'));
    scene.insertAdjacentHTML('beforeend',`<button class="skip" data-do="skip">${t('跳过','Skip','跳过')} »</button>`);
    bgm.duck(true);
    if(bgm.enabled){
      later(100,()=>sfx.flip());
      for(let i=0;i<9;i++)later((win?950:120)+i*245,()=>sfx.note(i));
      later(win?3770:3020,()=>sfx.drum());
      later(win?4300:3500,()=>win?sfx.win():sfx.ding());
    }
    later(win?6100:4400,stop);
  }
  function exit(){
    stop(); renderId++; dialog.close(); save();
  }
  dialog.oncancel=e=>{e.preventDefault();exit()};
  const label=()=>state.date?t('通关文书','My certificate','通关文书'):state.round?.wrong?
    t('回顾错题','Review','睇错题'):state.round?t('继续小测','Resume','继续小测'):t('文化小测','Take quiz','文化小测');
  function album(){
    const ending=tr(CARD_STR.ending).replaceAll(',', '，').replaceAll('!', '！');
    return `<div class="dust">${dust}</div><div class="book paper">
      <div class="spine"></div>
      <div class="leaf"><div class="eyebrow">${tr(CARD_STR.albumTitle)}</div><div id="cards">
      ${CARDS.map((c,i)=>`<div class="card" style="--i:${i}"><div><img src="${CARD_IMGS[c.id]}" alt=""></div><span>${tr(c.name)}</span></div>`).join('')}
      </div></div>
      <div class="leaf story">
        <div class="eyebrow">${t('七十二家大院','The Courtyard','七十二家大院')}</div>
        <h1>${t('九卡集齐','All nine cards!','九卡集齐')}</h1>
        <div class="ornament"></div>
        <div class="prose">${getLang()==='en'?tr(CARD_STR.ending):ending.replace('。','。<br>').replace('，艇仔粥','，<br>艇仔粥').replace('——','<br>——')}</div>
        <div class="stamp old">老街</div>
        <div class="invite">${t('街坊，来做个岭南文化小测吧！','Ready for the Lingnan Culture Challenge?','街坊，嚟试下岭南文化小测啦！')}</div>
        <div class="actions">${button('close',t('再逛一逛','Explore','再行下'))}${button('begin',t('接受挑战','Start quiz','接受挑战'),true)}</div>
      </div></div>`;
  }
  function quiz(){
    const {orders,answers,selected}=state.round;
    const i=answers.length;
    const q=questions[i], word=q[getLang()];
    const cell=i>2?i-1:i;
    const illustration=i===2?'':`<div class="topic" style="background-position:${cell%4*100/3}% ${cell<4?0:100}%"></div>`;
    return `<div class="paper exam">${back()}
      <h2>${t('岭南文化通关挑战','Lingnan Culture Challenge','岭南文化通关挑战')}</h2>
      <div id="progress" aria-label="${i+1} / 9">${Array.from(getLang()==='en'?'123456789':'壹贰叁肆伍陆柒捌玖',(n,j)=>
        `<span class="${j<i?'done':j===i?'active':''}">${n}</span>`).join('')}</div>
      <div class="quiz-body">
        <div class="illustration">${illustration}<div class="caption">${tr(CARDS[i].name).split(' (')[0]}</div></div>
        <div class="questions"><h3>${word[0]}</h3><div class="answers">
        ${orders[i].map((id,j)=>`<button data-do="pick" data-value="${id}" aria-pressed="${selected===id}" class="${selected===id?'chosen':''}"><b>${'ABCD'[j]}</b>${word[id+1]}<i></i></button>`).join('')}
        </div></div>
      </div><div class="foot">${langs()}${button('confirm',i===8?t('交卷','Submit','交卷'):t('确认作答','Confirm','确认答案'),true)}</div>
    </div>`;
  }
  function review(){
    const {wrong,answers}=state.round;
    return `<div class="paper review">
      <h2>${t('街坊，再试一次？','Try again, neighbour?','街坊，再试下？')}</h2>
      <p>${t('本次答对','Correct answers','今次答啱')} ${9-wrong.length} / 9　·　${t('点开卡片回顾错题','Open each card to review','打开卡片睇错题')}</p>
      <div class="scroll">${wrong.map(i=>{
        const card=CARDS[i], q=questions[i], word=q[getLang()];
        return `<details><summary>${i+1}. ${tr(card.name)}</summary><div class="explain">
        <img src="${CARD_IMGS[card.id]}" alt=""><div><b>${word[0]}</b>
        <p>${t('你的选择','Your answer','你拣咗')} · ${word[answers[i]+1]}</p>
        <strong>${t('正确答案','Answer','啱嘅答案')} · ${word[q.correct+1]}</strong>
        <p>${tr(card.body)}</p></div></div></details>`;
      }).join('')}</div>
      <div class="actions">${langs()}${close()}${retry()}</div></div>`;
  }
  function win(){
    return `<div class="dust">${dust}</div>
      <div class="heading"><h1>${t('恭喜通关','Congratulations!','恭喜通关')}</h1>
        <div class="eyebrow">${t('九卡集齐 · 九题全对','9 cards collected · 9 correct answers','九卡集齐 · 九题答啱晒')}</div></div>
      <div class="letter paper"><div class="rod"></div><div class="rod right"></div>
        <h2>岭南文化探索者</h2><div class="translation">Lingnan Culture Explorer</div>
        <div class="medals">${medals}</div>
        <p>${t('从初来乍到的新街坊，到熟悉岭南文化的老街坊，<br>你已经完成了属于自己的岭南文化之旅。','From a newcomer to a true neighbour, you have completed<br>your own journey through Lingnan culture.','由初嚟报到嘅新街坊，到熟悉岭南文化嘅老街坊，<br>你已经完成咗属于自己嘅岭南文化之旅。')}</p>
        <div class="farewell">${t('得闲饮茶，下次再见！','Let’s have tea again sometime!','得闲饮茶，下次再见！')}</div>
        <div class="stamp final-stamp">通关</div>
      </div>
      <div class="actions">${close()}${button('cert',t('查看纪念证书','View certificate','睇纪念证书'),true)}</div>`;
  }
  function cert(){
    return `<div class="print"><img alt="岭南文化探索者 · Lingnan Culture Explorer">
    <div class="paper tools"><h2>${t('纪念证书','Certificate','纪念证书')}</h2>
      <label>${t('证书昵称','Nickname','昵称')}<input maxlength="12"></label>
      <p role="status">${t('生成中…','Preparing…','整紧…')}</p>
      <a class="btn primary" download="岭南文化探索者.png" hidden>${t('保存图片','Save PNG','保存图片')}</a>
      ${button('win',t('返回文书','Back','返去文书'))}
    </div></div>`;
  }
  let version=0;
  async function updateImage(){
    const v=++version, id=renderId;
    const a=find('a'), msg=find('p');
    a.hidden=true;
    try{
      const data=await certificate(state.nick||t('老街坊','Neighbour','老街坊'),state.date);
      if(v!==version||id!==renderId)return;
      find('img').src=a.href=data; a.hidden=false;
      msg.textContent=t('长按图片可保存。领奖时请向工作人员出示这张证书。','Press and hold to save. Show this certificate to staff to claim a gift.','长按张图就可以保存。领奖时请畀工作人员睇呢张证书。');
    }catch{msg.textContent=t('图片加载失败，请重新打开证书。','Reopen the certificate to try again.','请重新打开证书。')}
  }
  function draw(next,animate=false){
    stop(); screen=next; renderId++;
    scene.className='scene '+(next==='win'?'finale':next);
    scene.lang=getLang();
    scene.innerHTML=({album,quiz,review,win,cert})[next]();
    dialog.scrollTop=0;
    if (next==='quiz'&&find('.answers')) find('[data-do=confirm]').disabled=state.round.selected===null;
    if (next==='cert'){
      const input=find('input');
      if(input){
        input.value=state.nick||'';
        let timer;
        input.oninput=()=>{
          state.nick=input.value.trim().slice(0,12);
          version++; find('a').hidden=true; clearTimeout(timer);
          const id=renderId;
          timer=setTimeout(()=>{if(id===renderId)updateImage()},240);
        };
        input.onchange=save;
      }
      updateImage();
    }
    if (animate) play(next==='win');
    dialog.focus({preventScroll:true});
  }
  function submit(){
    const wrong=grade(state.round.answers);
    if(wrong.length){
      state.round.wrong=wrong;
      draw('review');
    }else{
      state.date=dateString(Date.now());
      delete state.round;
      draw('win',true);
    }
  }
  scene.onclick=e=>{
    const btn=e.target.closest('[data-do]');
    if(!btn)return;
    const {do:action,value}=btn.dataset;
    switch(action){
      case 'close':exit();break;
      case 'skip':stop();break;
      case 'begin':case 'again':
        state.round=newRound();save();draw('quiz');break;
      case 'pick':
        state.round.selected=Number(value);
        scene.querySelectorAll('[data-do=pick]').forEach(b=>{
          b.classList.toggle('chosen',b===btn);
          b.setAttribute('aria-pressed',b===btn);
        });
        find('[data-do=confirm]').disabled=false;
        save();break;
      case 'confirm':{
        const r=state.round;
        if(r.selected===null||r.answers.length>=questions.length)return;
        r.answers.push(r.selected);r.selected=null;
        if(bgm.enabled){sfx.drum();sfx.flip()}
        if(r.answers.length===questions.length)submit();else draw('quiz');
        save();
        break;
      }
      case 'lang':setLang(value);draw(screen);break;
      case 'win':case 'cert':draw(action);break;
    }
  };
  dialog.onkeydown=e=>{
    if(e.repeat||screen!=='quiz'||!find('.answers'))return;
    const i='1234'.indexOf(e.key);
    if(i>=0)scene.querySelectorAll('[data-do=pick]')[i].click();
    if(e.key==='Enter'&&root.activeElement===dialog)find('[data-do=confirm]').click();
  };
  return {
    get open(){return dialog.open},
    label,
    show(first=false){
      size(); dialog.showModal();
      const next=state.date?'win':state.round?.wrong?'review':state.round?'quiz':'album';
      draw(next,first||next==='win');
    },
  };
}
