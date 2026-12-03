(() => {
const data=window.PORTFOLIO;
const app=document.getElementById('app');
const path=location.pathname.replace(/\/+$/,'');
function home(){return `<main class="home-container" id="main-content"><div class="mesh-gradient" aria-hidden="true"><div class="mesh-item mesh-red"></div><div class="mesh-item mesh-purple"></div><div class="mesh-item mesh-blue"></div></div><div class="noise-overlay" aria-hidden="true"></div><div class="realm-identity">Aryan Kumar</div><div class="options-wrapper"><h1 class="selection-subtitle">Select your realm</h1><div class="options-grid"><a href="/minimal" class="option-btn" data-theme="minimal"><div class="option-content"><h2 class="option-title">minimalist</h2><span class="enter-label">Enter portfolio</span></div></a><a href="/pokemon" class="option-btn omnitrix-option" data-theme="ben10" aria-label="Ben 10 — Activate Omnitrix"><div class="option-content"><div class="omnitrix-brand"><svg class="omnitrix-emblem home-tool-dial" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="home-tool-dial-glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#aeff00"/><stop offset=".45" stop-color="#ddff48"/><stop offset="1" stop-color="#9cff00"/></linearGradient>
        <filter id="home-tool-dial-silhouette" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.035 0 0 0 0 0.1 0 0 0 0 0.005 0 0 0 1 0"/></filter>
        <clipPath id="home-tool-dial-aperture"><circle cx="60" cy="60" r="39.5"/></clipPath>
      </defs>
      <g class="bt-token-ring">
        <circle cx="60" cy="60" r="53" fill="#151718" stroke="#070909" stroke-width="2"/>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#686b69" stroke-width="3.7"/>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#414543" stroke-width="3.7" stroke-dasharray="40.84 40.84" transform="rotate(-67.5 60 60)"/>
        <circle cx="60" cy="60" r="47" fill="#303336" stroke="#080a0a" stroke-width="2"/>
        <circle cx="60" cy="60" r="44.5" fill="#565957" stroke="#101313" stroke-width="1.6"/>
        <circle cx="60" cy="60" r="41.8" fill="#161a18" stroke="#858a81" stroke-width="1.2"/>
        <g><ellipse cx="60" cy="9" rx="7" ry="7.7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="60" cy="8" r="4.9" fill="#a8ff00" stroke="#264012" stroke-width="1.1"/><circle cx="60" cy="8" r="3.4" fill="#d7ff62"/></g><g><ellipse cx="112" cy="61" rx="7" ry="7.7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="112" cy="60" r="4.9" fill="#a8ff00" stroke="#264012" stroke-width="1.1"/><circle cx="112" cy="60" r="3.4" fill="#d7ff62"/></g><g><ellipse cx="60" cy="113" rx="7" ry="7.7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="60" cy="112" r="4.9" fill="#a8ff00" stroke="#264012" stroke-width="1.1"/><circle cx="60" cy="112" r="3.4" fill="#d7ff62"/></g><g><ellipse cx="8" cy="61" rx="7" ry="7.7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="8" cy="60" r="4.9" fill="#a8ff00" stroke="#264012" stroke-width="1.1"/><circle cx="8" cy="60" r="3.4" fill="#d7ff62"/></g>
      </g>
      <g clip-path="url(#home-tool-dial-aperture)">
        <circle cx="60" cy="60" r="40" fill="url(#home-tool-dial-glass)"/>
        <g class="bt-token-glass-streaks" fill="#f3ff91"><path d="M38 14H48L-15 108H-25Z" opacity=".65"/><path d="M69 14H92L29 108H6Z" opacity=".55"/><path d="M111 14H118L55 108H48Z" opacity=".7"/><path d="M132 14H135L72 108H69Z" opacity=".65"/></g>
        <image class="home-entry-alien" href="/assets/aliens/tokens/swampfire.png" x="34" y="31" width="52" height="62" preserveAspectRatio="xMidYMid meet" filter="url(#home-tool-dial-silhouette)"/>
        <path class="bt-token-blade bt-token-blade-left" d="M14 17H31L54 60 31 103H14Z" fill="#303a38" stroke="#101713" stroke-width="1.7" stroke-linejoin="round"/>
        <path class="bt-token-blade bt-token-blade-left-inset" d="M14 22H27L48 60 27 98H14Z" fill="#4b4d4d" stroke="#17201a" stroke-width=".8" stroke-linejoin="round"/>
        <path class="bt-token-blade bt-token-blade-right" d="M106 17H89L66 60 89 103H106Z" fill="#303a38" stroke="#101713" stroke-width="1.7" stroke-linejoin="round"/>
        <path class="bt-token-blade bt-token-blade-right-inset" d="M106 22H93L72 60 93 98H106Z" fill="#4b4d4d" stroke="#17201a" stroke-width=".8" stroke-linejoin="round"/>
      </g>

      <circle cx="60" cy="60" r="40" fill="none" stroke="#0c170d" stroke-width="1.5"/>
    </svg><h2 class="option-title ben10-title">Ben <span>10</span></h2></div><span class="enter-label">Activate Omnitrix</span></div></a></div></div><div class="home-note">TWO WORLDS. ONE PORTFOLIO.</div></main>`}
function enterBen10(){document.body.dataset.theme='pokemon';app.innerHTML=window.renderPokemon();showOmnitrixLoading(()=>window.initPokemon?.())}
function showOmnitrixLoading(onReady){
  const source=document.createElement('template');source.innerHTML=home();
  const dial=source.content.querySelector('.home-tool-dial');
  dial.classList.remove('home-tool-dial','omnitrix-emblem');dial.classList.add('entry-loader-dial');
  dial.querySelector('.home-entry-alien')?.remove();
  const screen=document.createElement('div');screen.className='entry-loading-screen';
  screen.setAttribute('role','status');screen.setAttribute('aria-live','polite');
  const center=document.createElement('div');center.className='entry-loading-center';
  center.append(dial);const label=document.createElement('p');label.setAttribute('aria-label',"It’s hero time. Loading.");label.innerHTML='IT’S HERO TIME<span class="entry-loading-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>';center.append(label);screen.append(center);
  const progress=document.createElement('div');progress.className='entry-loading-bar';progress.setAttribute('aria-hidden','true');center.append(progress);
  const musicRoot=document.querySelector('.pokemon-theme');
  window.initBen10Music?.(musicRoot,{loading:true});
  const oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';app.inert=true;document.body.append(screen);
  setTimeout(()=>{app.inert=false;document.body.style.overflow=oldOverflow;onReady();screen.classList.add('is-ready');setTimeout(()=>{screen.remove();window.revealBen10MusicControl?.(musicRoot)},200)},2000);
}
function showPersonal(label){const old=document.getElementById('personal-dialog');if(old)old.remove();const d=document.createElement('dialog');d.id='personal-dialog';d.className='personal-dialog';d.setAttribute('aria-labelledby','personal-title');let body='';if(label==='Contact'&&data.email){body=`<p>Let’s build something together.</p><a class="detail-email" href="mailto:${data.email}">${data.email}</a><br><button data-copy-email>Copy email</button>`}else{body=`<p>${label==='Contact'?'Aryan’s email address':label==='Résumé'?'Aryan’s résumé':`Aryan’s ${label} profile`} hasn’t been added yet.</p><p>This is a recreation preview. Personal links can be added in <code>data.js</code>.</p>`}d.innerHTML=`<button class="close-detail" aria-label="Close dialog">×</button><h2 id="personal-title">${label==='Contact'?'Let’s connect.':label}</h2>${body}<div><button class="done-detail">Got it</button></div>`;document.body.append(d);const previous=document.activeElement;d.querySelectorAll('.close-detail,.done-detail').forEach(b=>b.onclick=()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>{d.remove();previous?.focus()});d.querySelector('[data-copy-email]')?.addEventListener('click',async e=>{try{await navigator.clipboard.writeText(data.email);e.target.textContent='Copied'}catch{e.target.textContent=data.email}});d.showModal()}
window.openContact=()=>showPersonal('Contact');window.openPersonalDetail=showPersonal;
if(path==='/minimal'){document.body.dataset.theme='minimal';app.innerHTML=window.renderMinimal();window.initMinimal?.()}else if(path==='/pokemon'){document.body.dataset.theme='pokemon';enterBen10()}else{document.body.dataset.theme='home';app.innerHTML=home();const entry=document.querySelector('.omnitrix-option');entry.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(entry.classList.contains('is-activating'))return;entry.classList.add('is-activating');history.pushState(null,'',entry.href);window.addEventListener('popstate',()=>location.reload(),{once:true});enterBen10()});if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.querySelector('.home-container').addEventListener('pointermove',e=>{const x=(e.clientX/innerWidth-.5)*25,y=(e.clientY/innerHeight-.5)*25;document.querySelector('.mesh-red').style.transform=`translate(${x*2}px,${y*2}px)`;document.querySelector('.mesh-purple').style.transform=`translate(${-x*1.5}px,${-y*1.5}px)`})}}
document.addEventListener('click',e=>{const contact=e.target.closest('[data-action="contact"]');if(contact){e.preventDefault();window.openContact()}});
if(path&&data.sampleContent){const note=document.createElement('aside');note.className='reference-note';note.textContent='Recreation preview · Reference projects and experience are sample content · Personal details pending';app.append(note)}
})();
