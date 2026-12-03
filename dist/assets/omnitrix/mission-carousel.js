(() => {
 'use strict';
 const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const aliens=[['Brainstorm','/assets/aliens/tokens/brainstorm.png'],['Chromastone','/assets/aliens/tokens/chromastone.png'],['Clockwork','/assets/mission-concepts/clockwork.webp'],['Upgrade','/assets/mission-concepts/upgrade.webp']];
 const url=v=> /^(https?:\/\/|\/[^/])/.test(v||'') ? esc(v) : '#';
 const navigation = (projects, active) => `<nav class="bt-mission-controls" aria-label="Choose project"><div class="bt-mission-dots">${projects.map((p,i)=>`<button type="button" data-mission-go="${i}" aria-label="Show ${esc(p.name)}" aria-pressed="${i===active}"></button>`).join('')}</div></nav>`;
 window.renderMissionCarousel = projects => `<section class="bt-missions" aria-labelledby="pk-projects"><h2 id="pk-projects">Mission Archives</h2>
 <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><filter id="mission-hologram" x="-15%" y="-10%" width="130%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".36 .46 .18 0 0 .36 .46 .18 0 0 .36 .46 .18 0 0 0 0 0 1 0"/><feComponentTransfer result="body"><feFuncR type="table" tableValues=".40 .46 .52 .58 .64 .70"/><feFuncG type="table" tableValues=".72 .80 .87 .93 .98 1"/><feFuncB type="table" tableValues=".015 .02 .025 .03 .04 .065"/></feComponentTransfer><feGaussianBlur in="body" stdDeviation="3.2" result="light"/><feMerge><feMergeNode in="light"/><feMergeNode in="body"/></feMerge></filter></defs></svg>
 <div class="bt-mission-stage" aria-roledescription="carousel" aria-label="Portfolio projects">${projects.map((p,i)=>`<article class="bt-mission-slide${i===0?' is-current':''}" data-mission="${i}" ${i?'inert aria-hidden="true"':''} aria-label="${esc(p.name)}">
 <div class="bt-mission-scene"><div class="bt-mission-projector" aria-hidden="true"></div><img class="bt-mission-alien alien-${i}" src="${aliens[i%4][1]}" alt="${aliens[i%4][0]} hologram"/>
 <div class="bt-mission-board"><div class="bt-mission-preview">${p.image?`<img src="${url(p.image)}" alt="${esc(p.imageAlt||p.name+' preview')}" loading="lazy">`:''}</div><div class="bt-mission-copy"><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><div class="bt-mission-tech">${(p.tech||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="bt-mission-actions"><button data-project="${i}" type="button">Project details</button><a href="${url(p.demo||p.source||p.link)}" target="_blank" rel="noopener noreferrer">${p.demo?'Live demo':'Source code'}</a></div></div>${navigation(projects,i)}</div></div></article>`).join('')}</div>
 </section>`;
 window.initMissionCarousel=root=>{
 const section=root.querySelector('.bt-missions');if(!section)return()=>{};
 const slides=[...section.querySelectorAll('.bt-mission-slide')],dots=[...section.querySelectorAll('[data-mission-go]')];
 const controller=new AbortController(), signal=controller.signal,motion=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,timer,visible=false,paused=false,hover=false,focused=false;
 function schedule(){clearInterval(timer);if(visible&&!document.hidden&&!motion.matches)timer=setInterval(()=>{if(!root.querySelector('dialog[open]'))show(index+1);},3750);}
 function show(next){next=(next+slides.length)%slides.length;if(next===index)return;const old=slides[index];old.classList.remove('is-current','is-entering');old.classList.add('is-leaving');old.inert=true;old.setAttribute('aria-hidden','true');index=next;const current=slides[index];current.classList.remove('is-leaving');current.classList.add('is-current','is-entering');current.inert=false;current.removeAttribute('aria-hidden');dots.forEach(d=>d.setAttribute('aria-pressed',String(Number(d.dataset.missionGo)===index)));schedule();}
 dots.forEach(d=>d.addEventListener('click',()=>show(Number(d.dataset.missionGo)),{signal}));
 section.addEventListener('pointerenter',()=>{hover=true;schedule();},{signal});section.addEventListener('pointerleave',()=>{hover=false;section.style.removeProperty('--mx');section.style.removeProperty('--my');schedule();},{signal});
 section.addEventListener('pointermove',e=>{if(motion.matches||e.pointerType==='touch')return;const r=section.getBoundingClientRect();section.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));section.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3));},{signal});
 section.addEventListener('focusin',()=>{focused=true;schedule();},{signal});section.addEventListener('focusout',e=>{if(!section.contains(e.relatedTarget)){focused=false;schedule();}},{signal});
 document.addEventListener('visibilitychange',schedule,{signal});motion.addEventListener('change',schedule,{signal});const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule();},{threshold:.2});observer.observe(section);
 return()=>{controller.abort();observer.disconnect();clearInterval(timer);};
 };
})();
