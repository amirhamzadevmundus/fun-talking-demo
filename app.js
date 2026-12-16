const app = document.querySelector('#app');
const sheet = document.querySelector('dialog');
const note = document.querySelector('#note');
const theme = document.body.className;
const classic = theme === 'classic', night = theme === 'moonlight';
const paths = {
 heart:'M20.6 5.6a5.5 5.5 0 0 0-7.8 0l-.8.9-.9-.9a5.5 5.5 0 0 0-7.8 7.8L12 22l8.6-8.6a5.5 5.5 0 0 0 0-7.8Z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9.1 9a3 3 0 1 1 4.9 2.3c-1.7 1.3-2 1.4-2 2.7M12 17h.01',
 next:'M4 12h16m-7-7 7 7-7 7', prev:'M20 12H4m7 7-7-7 7-7',
 close:'m6 6 12 12M18 6 6 18',
 shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-8q1-1 3-1h3m-3-3 3 3-3 3',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
 home:'m3 10 9-8 9 8v11h-6v-7H9v7H3z',
 star:'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z'
};
const icon = (name, solid=false) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const control = (action,label,content,cls='') => `<button type="button" data-do="${action}" aria-label="${label}" title="${label}" class="${cls}">${content}</button>`;
const art = `<img class="art" src="../art/${theme}.png" alt="" draggable="false">`;
const brand = 'Fun Talking With You<sup>™</sup>';
const storageKey='ftwy-sample-favorites-v1';
let favorites = new Set();
function loadFavorites(){
  try { favorites = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch {}
}
loadFavorites();
window.addEventListener('storage',event=>{
  if(event.key!==storageKey)return;
  loadFavorites();
  const button=app.querySelector('[data-do="save"]');
  if(button){
    const saved=favorites.has(deck[position]);
    button.setAttribute('aria-pressed',String(saved));
    button.innerHTML=icon('heart',saved);
  }
  if(sheet.open && sheet.querySelector('h2').textContent==='Favorites')list(true);
});
let full = night, cover = classic, position = 0, noteTimer;
function shuffle(cards) {
  for(let i=cards.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}
const all = questions.map((_,i)=>i);
let deck = shuffle(all.slice(0,full?50:5));
const preview = window.parent !== window && new URLSearchParams(location.search).has('preview');
if(preview) deck = full ? [4,...all.filter(i=>i!==4)] : all.slice(0,5);
function tell(message) {
  clearTimeout(noteTimer);
  note.textContent=message;
  noteTimer=setTimeout(()=>note.textContent='',1900);
}
function save() {
  const id=deck[position], saved=!favorites.has(id);
  saved ? favorites.add(id) : favorites.delete(id);
  let persisted=true;
  try { localStorage.setItem(storageKey,JSON.stringify([...favorites])); } catch { persisted=false; }
  const btn=app.querySelector('[data-do="save"]');
  btn.innerHTML=icon('heart',saved);
  btn.setAttribute('aria-pressed',String(saved));
  tell(saved ? (persisted?'Saved to favorites':'Saved for this visit') : 'Removed from favorites');
}
function render(direction=0){
  const id=deck[position], last=position===deck.length-1;
  const count=`${position+1} of ${deck.length}`;
  const help=control('help','How to play',icon('help'));
  const saved=control('favorites','Favorites',icon('heart'));
  const corner=`<span class="corner" aria-hidden="true">A${icon('heart',true)}</span>`;
  const saveBtn=`<button type="button" data-do="save" aria-label="Save question" title="Save question" aria-pressed="${favorites.has(id)}">${icon('heart',favorites.has(id))}</button>`;
  const heading=cover ?
    `${corner}${art}<h1>Fun Talking<br><em>With You</em><sup>™</sup></h1><div class="subtitle">50 questions for two</div>${corner}`:
    `<div class="cardhead"><span>${full?'Question':'Free question'} ${count}</span>${saveBtn}</div>
    ${art}<h1 class="prompt">${questions[id]}</h1>
    <div class="detail" aria-hidden="true">${night ? icon('star',true) : icon('heart',true)}</div>`;
  const nextLabel=last ? (full?'Finish deck':'See full deck') : 'Next question';
  app.className=cover?'cover':'playing';
  app.innerHTML=`<header>
    ${cover ? control('help','How to play',icon('help')+'How to play') :
      (classic?control('home','Deck cover',icon('home')):help)}
    ${cover?'':`<div class="brand">${brand}</div>`}
    ${cover?control('favorites','Favorites',icon('heart')+'Favorites'):saved}
    </header>
    <div class="stage">
    ${!cover && !night ? `<div class="progress" aria-hidden="true">${full?`<i style="width:${(position+1)*2}%"></i>`:deck.map((_,n)=>`<i class="${n<=position?'reached':''}"></i>`).join('')}</div>`:''}
    <div class="stack"><article aria-live="polite" aria-atomic="true">${heading}</article></div>
    </div>
    <footer>
    ${cover?`<button class="primary" data-do="start">${full?'Continue playing':'Play as Guest'}${icon('next')}</button>
    <span class="hint">${full?'Full demo unlocked':'Try 5 questions free'}</span>
    ${full?'':control('unlock','Preview full access','Unlock all 50 questions','textlink')}`:
    `<div class="controls">
      <button type="button" aria-label="Previous question" title="Previous question" data-do="prev" class="round" ${position===0?'disabled':''}>${icon('prev')}</button>
      <button class="primary" data-do="next">${nextLabel}${icon('next')}</button>
      ${control('shuffle','Shuffle deck',icon('shuffle'),'round')}
    </div>
    <div class="secondary">${full?control('browse','Browse all 50',icon('list')+'Browse all 50'):control('unlock','Unlock all 50 questions','Unlock all 50 questions','textlink')}
    ${classic?help:''}</div>`}
    <small>Interactive demo · Sample questions</small>
    </footer>`;
  if(direction && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    app.querySelector('article').animate([
      {transform:`translateX(${direction*55}px) rotate(${night?0:direction*5}deg)`,opacity:.55},
      {transform:'none',opacity:1}
    ],{duration:340,easing:'cubic-bezier(.15,1,.3,1)'});
  }
}
function show(title,body) {
  note.textContent='';
  sheet.innerHTML=`<div class="sheet-heading"><h2 id="sheet-title">${title}</h2>${control('close','Close',icon('close'))}</div>${body}`;
  sheet.showModal();
  sheet.scrollTop=0;
}
function list(savedOnly){
  const items=deck.map((id,i)=> (!savedOnly||favorites.has(id)) ?
    `<button class="entry" data-do="jump" data-index="${i}"><span>${i+1}</span>${questions[id]}${favorites.has(id)?icon('heart',true):''}</button>`:'').join('');
  show(savedOnly?'Favorites':'All 50 questions',items || '<p>Tap the heart on a question to save it here. Saved questions stay in this browser.</p>');
}
function act(action,btn){
  const keyboard=document.activeElement?.matches(':focus-visible');
  if(action==='close') return sheet.close();
  if(action==='save') return save();
  if(action==='help') return show('How to play',`<p>Read the question aloud. Take turns answering, then swipe left for the next card or right to go back. Skip any question you like.</p><p>Tap the heart on a card to save it. Use the top heart to revisit your favorites in this deck.</p><p>${full?'All 50 sample questions are open.':'Play five free cards, then preview all 50 without paying.'} Your answers stay between you.</p><button class="primary" data-do="close">Got it</button>`);
  if(action==='favorites'||action==='browse') return list(action==='favorites');
  if(action==='unlock'||(action==='next' && !full && position===4)){
    return show('Keep talking',`<p>Explore all 50 questions, shuffle the deck and revisit your favorites.</p><p><strong>$4.99 per month</strong> · Cancel anytime</p><p>This is a demo. No subscription starts and you won’t be charged.</p><button class="primary" data-do="open">Try all 50 for free</button><button class="textlink" data-do="close">Stay with the free cards</button>`);
  }
  if(action==='next' && position===deck.length-1){
    return show('That’s all 50!',`<p>You’ve reached the last card. Deal a fresh order or revisit the ones you loved.</p><button class="primary" data-do="shuffle">Shuffle and play again</button><button class="textlink" data-do="favorites">View favorites</button>`);
  }
  if(sheet.open) sheet.close();
  switch(action){
    case 'start': cover=false; break;
    case 'home': cover=true; break;
    case 'jump': position=Number(btn.dataset.index);cover=false;break;
    case 'open': {
      const seen=cover?[]:deck.slice(0,position+1);
      deck=[...seen,...shuffle(all.filter(id=>!seen.includes(id)))];
      position=seen.length;full=true;cover=false;tell('All 50 questions unlocked');break;
    }
    case 'shuffle':{
      const old=deck[position];
      shuffle(deck);
      if(deck[0]===old) [deck[0],deck[1]]=[deck[1],deck[0]];
      position=0;tell('Deck shuffled');break;
    }
    case 'next':position++;break;
    case 'prev':if(!position)return;position--;break;
    default:return;
  }
  render(action==='prev'?-1:1);
  if(keyboard) app.querySelector(cover?'[data-do="start"]':'[data-do="next"]').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]');
  if(btn) act(btn.dataset.do,btn);
  if(e.target===sheet){
    const r=sheet.getBoundingClientRect();
    if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)sheet.close();
  }
});
document.addEventListener('keydown',e=>{
  if(sheet.open||cover||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='ArrowRight')act('next');
  if(e.key==='ArrowLeft')act('prev');
});
let start;
app.addEventListener('pointerdown',e=>{
  if(!cover && e.target.closest('article')&&!e.target.closest('button')){
    start={x:e.clientX,y:e.clientY};
    app.setPointerCapture(e.pointerId);
  }
});
app.addEventListener('pointercancel',()=>start=null);
app.addEventListener('pointerup',e=>{
  if(!start)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  start=null;
  if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.4)act(dx<0?'next':'prev');
});
render();
