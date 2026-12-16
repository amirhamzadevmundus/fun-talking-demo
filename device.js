// Keep each deck in its own mobile viewport, including menus and dialogs.
const shell = document.createElement('template');
shell.innerHTML = `
  <div class="phone">
    <div class="display">
      <div class="status" aria-hidden="true">
        <span>9:41</span><i></i>
        <svg viewBox="0 0 76 16" fill="currentColor">
          <rect x="0" y="9" width="3.5" height="5" rx="1"/>
          <rect x="5" y="7" width="3.5" height="7" rx="1"/>
          <rect x="10" y="4" width="3.5" height="10" rx="1"/>
          <rect x="15" y="1.5" width="3.5" height="12.5" rx="1"/>
          <path d="M25 5Q34-3 43 5l-2 2Q34 1 27 7zm3.5 3.5q5.5-5 11 0l-2 2q-3.5-3-7 0zm3.3 3.3q2.2-2 4.4 0L34 14.5Z"/>
          <rect x="49" y="1.7" width="24" height="12.6" rx="3.7" fill="none" stroke="currentColor" opacity=".6"/>
          <rect x="51" y="3.7" width="20" height="8.6" rx="2"/>
          <path d="M74.5 5.6q3 2.4 0 4.8Z"/>
        </svg>
      </div>
      <div class="viewport"></div>
      <div class="gesture" aria-hidden="true"></div>
    </div>
  </div>`;

const fit = new ResizeObserver(entries => {
  for(const {target,contentRect} of entries){
    const {width,height} = contentRect;
    if(!width || !height) continue;
    const frame = target.firstElementChild;
    const scale = Math.min(1,width/320,height/585);
    frame.style.width = Math.ceil(width/scale)+'px';
    frame.style.height = Math.ceil(height/scale)+'px';
    frame.style.transform = 'scale('+scale+')';
  }
});
const gallery = document.body.classList.contains('gallery');
const devices = [...document.querySelectorAll('[data-mode]')];
function mount(device){
  if(device.querySelector('iframe'))return;
  const mode = device.dataset.mode;
  const fragment = shell.content.cloneNode(true);
  const view = fragment.querySelector('.viewport');
  const frame = document.createElement('iframe');
  frame.title = mode[0].toUpperCase()+mode.slice(1)+' interactive mobile demo';
  frame.src = (gallery ? mode+'/' : '')+'play.html'+(gallery?'?preview':'');
  view.append(frame);
  device.prepend(fragment);
  fit.observe(view);
}
if(gallery){
  const tabs = document.querySelectorAll('[data-show]');
  const single = matchMedia('(max-width: 840px)');
  function choose(mode){
    tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.show===mode)));
    devices.forEach(device=>{
      device.hidden=single.matches && device.dataset.mode!==mode;
      if(!device.hidden)mount(device);
    });
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>choose(tab.dataset.show)));
  single.addEventListener('change',()=>choose(document.querySelector('[aria-pressed=true]').dataset.show));
  choose('classic');
}else mount(devices[0]);
