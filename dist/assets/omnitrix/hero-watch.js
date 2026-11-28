(() => {
  'use strict';
  let instance = 0;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const safeUrl = value => /^(https?:\/\/|\/[^/])/.test(String(value || '')) ? esc(value) : '';
  const art = `<svg class="hw-art" viewBox="0 35 740 705" aria-hidden="true"><defs><linearGradient id="__HW_ID__-case-metal" x1=".12" y1="0" x2=".85" y2="1"><stop stop-color="#66706d"/><stop offset=".12" stop-color="#333b38"/><stop offset=".48" stop-color="#202624"/><stop offset=".8" stop-color="#141a18"/><stop offset="1" stop-color="#080c0b"/></linearGradient>
<linearGradient id="__HW_ID__-facet-metal" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#7e8581"/><stop offset=".38" stop-color="#535c57"/><stop offset="1" stop-color="#242d29"/></linearGradient>
<linearGradient id="__HW_ID__-bezel-metal" x1=".1" y1="0" x2=".8" y2="1"><stop stop-color="#c1c9c3"/><stop offset=".17" stop-color="#6e7773"/><stop offset=".4" stop-color="#333c38"/><stop offset=".72" stop-color="#151d19"/><stop offset="1" stop-color="#59625d"/></linearGradient>
<linearGradient id="__HW_ID__-bezel-black" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#414a46"/><stop offset=".2" stop-color="#1c2420"/><stop offset=".52" stop-color="#080e0b"/><stop offset=".88" stop-color="#131b17"/><stop offset="1" stop-color="#354039"/></linearGradient>
<linearGradient id="__HW_ID__-blade-metal" x1=".2" y1="0" x2=".7" y2="1"><stop stop-color="#7b8580"/><stop offset=".25" stop-color="#59645e"/><stop offset=".65" stop-color="#353f39"/><stop offset="1" stop-color="#202b24"/></linearGradient>
<radialGradient id="__HW_ID__-button-lens" cx=".34" cy=".24" r=".8"><stop stop-color="#eaffb2"/><stop offset=".25" stop-color="#c0ff4e"/><stop offset=".65" stop-color="#86d516"/><stop offset="1" stop-color="#3e780e"/></radialGradient>
<radialGradient id="__HW_ID__-glass-depth" cx=".42" cy=".32" r=".75"><stop stop-color="#d4ff62"/><stop offset=".55" stop-color="#abef23"/><stop offset=".86" stop-color="#86bd13"/><stop offset="1" stop-color="#436c0c"/></radialGradient>
<linearGradient id="__HW_ID__-glass-sheen" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#fff" stop-opacity=".22"/><stop offset=".42" stop-color="#fff" stop-opacity=".025"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="__HW_ID__-trim-shadow" x="-40%" y="-30%" width="180%" height="180%"><feDropShadow dx="5" dy="9" stdDeviation="5" flood-color="#000" flood-opacity=".65"/></filter>
<filter id="__HW_ID__-dial-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="1.7" flood-color="#000" flood-opacity=".75"/></filter>
<filter id="__HW_ID__-ground-shadow" x="-30%" y="-70%" width="160%" height="240%"><feGaussianBlur stdDeviation="15"/></filter><linearGradient id="__HW_ID__-cuff" x1="0" x2="1"><stop stop-color="#111615"/><stop offset=".3" stop-color="#343a37"/><stop offset=".55" stop-color="#1e2421"/><stop offset="1" stop-color="#0e1411"/></linearGradient><linearGradient id="__HW_ID__-glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#aeff00"/><stop offset=".45" stop-color="#ddff48"/><stop offset="1" stop-color="#9cff00"/></linearGradient><linearGradient id="__HW_ID__-trim" x1="0" y1=".1" x2="1" y2=".6"><stop stop-color="#6b7770"/><stop offset=".12" stop-color="#b3beb5"/><stop offset=".32" stop-color="#f2f5e9"/><stop offset=".48" stop-color="#dfe5da"/><stop offset=".72" stop-color="#a2afa5"/><stop offset="1" stop-color="#56665b"/></linearGradient><clipPath id="__HW_ID__-face-clip"><circle cx="60" cy="60" r="39.5"/></clipPath></defs>
<!-- Faceted side sections of the broad original cuff. -->
<path d="M96 130 51 142 22 241 108 301 148 256Z" fill="url(#__HW_ID__-facet-metal)" stroke="#101510" stroke-width="7" stroke-linejoin="round"/><path d="M22 241 30 273 100 322 108 282Z" fill="#3c4840" stroke="#101510" stroke-width="6"/><path d="M644 130 689 142 718 241 632 301 592 256Z" fill="url(#__HW_ID__-facet-metal)" stroke="#101510" stroke-width="7" stroke-linejoin="round"/><path d="M718 241 710 273 640 322 632 282Z" fill="#3c4840" stroke="#101510" stroke-width="6"/>
<path d="M100 436 29 480 22 521 51 619 139 626 163 530Z" fill="url(#__HW_ID__-facet-metal)" stroke="#101510" stroke-width="7" stroke-linejoin="round"/><path d="M100 436 29 480 22 521 112 470Z" fill="#3c4840" stroke="#101510" stroke-width="6"/><path d="M640 436 711 480 718 521 689 619 601 626 577 530Z" fill="url(#__HW_ID__-facet-metal)" stroke="#101510" stroke-width="7" stroke-linejoin="round"/><path d="M640 436 711 480 718 521 628 470Z" fill="#3c4840" stroke="#101510" stroke-width="6"/>
<!-- A squared charcoal body, rounded slightly across the wrist. -->
<path d="M119 129Q370 105 621 129L641 248 644 492 620 637Q370 664 120 637L96 492 99 248Z" fill="#0e1410" stroke="#070c08" stroke-width="9"/><path d="M129 130Q370 117 611 130L626 256 628 489 608 623Q370 646 132 623L112 489 114 256Z" fill="url(#__HW_ID__-case-metal)" stroke="#3d433e" stroke-width="3"/>
<path d="M129 133H267L232 186 165 213ZM611 133H473L508 186 575 213ZM132 620H267L232 571 163 546ZM608 620H473L508 571 577 546Z" fill="url(#__HW_ID__-facet-metal)" stroke="#111712" stroke-width="5"/>
<!-- Four separate white lobes, with the outward bend of the supplied front view. -->
<path d="M202 130Q191 54 161 50 119 38 102 83 84 136 104 181L154 263Q164 278 177 267L217 226 173 153 173 134Z" fill="url(#__HW_ID__-trim)" stroke="#090e0c" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill"/>
<path d="M538 130Q549 54 579 50 621 38 638 83 656 136 636 181L586 263Q576 278 563 267L523 226 567 153 567 134Z" fill="url(#__HW_ID__-trim)" stroke="#090e0c" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill"/>
<path d="M154 512Q164 497 177 508L217 549 173 622 173 641 202 645Q191 721 161 725 119 737 102 692 84 639 104 594Z" fill="url(#__HW_ID__-trim)" stroke="#090e0c" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill"/>
<path d="M586 512Q576 497 563 508L523 549 567 622 567 641 538 645Q549 721 579 725 621 737 638 692 656 639 636 594Z" fill="url(#__HW_ID__-trim)" stroke="#090e0c" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill"/>
<ellipse cx="370" cy="384" rx="247" ry="245" fill="#080e09" opacity=".7"/>
<g transform="translate(100 100) scale(4.5)"><circle cx="60" cy="62.5" r="53.2" fill="#030705" stroke="#101813" stroke-width="2"/><g class="hw-bezel"><circle cx="60" cy="60" r="53" fill="url(#__HW_ID__-bezel-black)" stroke="#070909" stroke-width="2"/><circle cx="60" cy="60" r="52" fill="none" stroke="url(#__HW_ID__-bezel-metal)" stroke-width="3.7"/><circle cx="60" cy="60" r="52" fill="none" stroke="#414543" stroke-width="3.7" stroke-dasharray="40.84 40.84" transform="rotate(-67.5 60 60)"/><circle cx="60" cy="60" r="47" fill="url(#__HW_ID__-bezel-black)" stroke="#080a0a" stroke-width="2"/><circle cx="60" cy="60" r="44.5" fill="url(#__HW_ID__-bezel-metal)" stroke="#101313" stroke-width="1.6"/><circle cx="60" cy="60" r="41.8" fill="#161a18" stroke="#858a81" stroke-width="1.2"/><g><circle cx="60" cy="8" r="7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="60" cy="8" r="4.9" fill="url(#__HW_ID__-button-lens)" stroke="#264012" stroke-width="1.1"/><circle cx="60" cy="8" r="3.4" fill="#c4ff56" opacity=".3"/><circle cx="59" cy="7" r="2" fill="#e7ff97" opacity=".55"/></g><g><circle cx="112" cy="60" r="7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="112" cy="60" r="4.9" fill="url(#__HW_ID__-button-lens)" stroke="#264012" stroke-width="1.1"/><circle cx="112" cy="60" r="3.4" fill="#c4ff56" opacity=".3"/><circle cx="111" cy="59" r="2" fill="#e7ff97" opacity=".55"/></g><g><circle cx="60" cy="112" r="7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="60" cy="112" r="4.9" fill="url(#__HW_ID__-button-lens)" stroke="#264012" stroke-width="1.1"/><circle cx="60" cy="112" r="3.4" fill="#c4ff56" opacity=".3"/><circle cx="59" cy="111" r="2" fill="#e7ff97" opacity=".55"/></g><g><circle cx="8" cy="60" r="7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="8" cy="60" r="4.9" fill="url(#__HW_ID__-button-lens)" stroke="#264012" stroke-width="1.1"/><circle cx="8" cy="60" r="3.4" fill="#c4ff56" opacity=".3"/><circle cx="7" cy="59" r="2" fill="#e7ff97" opacity=".55"/></g></g><g clip-path="url(#__HW_ID__-face-clip)"><circle cx="60" cy="60" r="40" fill="url(#__HW_ID__-glass-depth)"/><g fill="#f3ff91" opacity=".22"><path d="M38 14H48L-15 108H-25Z"/><path d="M69 14H92L29 108H6Z"/><path d="M111 14H118L55 108H48Z"/></g><g class="hw-blade-layer"><path class="hw-blade hw-left" d="M14 17H31L54 60 31 103H14Z" fill="#303a38" stroke="#101713" stroke-width="1.7" stroke-linejoin="round"/><path class="hw-blade hw-left-inset" d="M14 22H27L48 60 27 98H14Z" fill="url(#__HW_ID__-blade-metal)" stroke="#17201a" stroke-width=".8" stroke-linejoin="round"/><path class="hw-blade hw-right" d="M106 17H89L66 60 89 103H106Z" fill="#303a38" stroke="#101713" stroke-width="1.7" stroke-linejoin="round"/><path class="hw-blade hw-right-inset" d="M106 22H93L72 60 93 98H106Z" fill="url(#__HW_ID__-blade-metal)" stroke="#17201a" stroke-width=".8" stroke-linejoin="round"/></g><circle cx="60" cy="60" r="39.4" fill="url(#__HW_ID__-glass-sheen)" pointer-events="none"/><circle cx="60" cy="60" r="39.3" fill="none" stroke="#090f0a" stroke-opacity=".65" stroke-width=".9"/></g></g>
</svg>`;
  const lightArt = `<svg class="hw-light-rays" viewBox="0 35 740 705" aria-hidden="true"><defs><linearGradient id="__HW_ID__-ray" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#78ff00" stop-opacity="0"/><stop offset=".32" stop-color="#6aff00" stop-opacity=".12"/><stop offset=".73" stop-color="#9cff00" stop-opacity=".62"/><stop offset="1" stop-color="#dbff73" stop-opacity="0"/></linearGradient><radialGradient id="__HW_ID__-rimlight"><stop offset=".62" stop-color="#aaff00" stop-opacity="0"/><stop offset=".87" stop-color="#aaff00" stop-opacity=".03"/><stop offset=".96" stop-color="#d5ff79" stop-opacity=".6"/><stop offset="1" stop-color="#85ff00" stop-opacity="0"/></radialGradient></defs><g class="hw-beams">${[0,42,87,135,180,224,271,318].map((angle,i)=>`<path d="M${370-(i%2?78:115)} -150H${370+(i%2?78:115)}L388 190H352Z" fill="url(#__HW_ID__-ray)" transform="rotate(${angle} 370 370)"/>`).join('')}</g><circle class="hw-light-rim" cx="370" cy="370" r="247" fill="url(#__HW_ID__-rimlight)"/><circle class="hw-rim-tint" cx="370" cy="370" r="237" fill="#aaff00" opacity=".1"/><g fill="#e2ff9a" class="hw-light-points">${[[370,136],[604,370],[370,604],[136,370]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g></svg>`;
  const externalLink = (label, url) => safeUrl(url) ? `<a href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${label}<span aria-hidden="true"> ↗</span><span class="hw-sr"> (opens in a new tab)</span></a>` : `<span class="hw-unavailable">${label}<small>coming soon</small></span>`;

  window.renderHeroWatch = (data = window.PORTFOLIO || {}) => {
    let id = `hw-${++instance}`;
    while (typeof document !== 'undefined' && document.getElementById?.(`${id}-face`)) id = `hw-${++instance}`;
    const education = data.education || {};
    const institution = 'NIT Agartala';
    const pages = [
      ['Portrait', `<img class="hw-portrait" src="${safeUrl(data.photo || '/assets/avatar.svg')}" alt="${esc(data.name || 'Aryan Kumar')}" width="160" height="160">`],
      ['Origin', `<p class="hw-eyebrow">ORIGIN</p><h2 class="hw-title">Agartala</h2><p class="hw-copy">Tripura, India</p>`],
      ['Education', `<p class="hw-eyebrow">EDUCATION</p><h2 class="hw-title hw-title-small">${institution}</h2><p class="hw-copy">${esc(education.degree || 'B.Tech in Mechanical Engineering')}</p><p class="hw-meta">${esc(education.dates || 'August 2023–present')}</p>`],
      ['Mission focus', `<p class="hw-eyebrow">MISSION FOCUS</p><h2 class="hw-title hw-title-small">APIs · Retrieval</h2><p class="hw-copy">Data analysis</p>`]
    ];
    return `<section class="hero-watch hw-is-open" data-hero-watch aria-label="Interactive Omnitrix profile">
      <div class="hw-device">${art.replaceAll('__HW_ID__', id)}${lightArt.replaceAll('__HW_ID__', id)}
        <div class="hw-face" id="${id}-face"><div class="hw-screen">${pages.map(([name, content], index) => `<article class="hw-page" data-hw-panel="${index}" aria-label="${name}"${index ? ' hidden' : ''}>${content}</article>`).join('')}</div></div>
      </div>
    </section>`;
  };

  window.initHeroWatch = (root = document) => {
    const watches = [...root.querySelectorAll('[data-hero-watch]')];
    const cleanups = watches.map(watch => {
      watch._hwCleanup?.();
      const controller = new AbortController();
      const on = (node,event,callback) => node.addEventListener(event,callback,{signal:controller.signal});
      const panels = [...watch.querySelectorAll('[data-hw-panel]')];
      const face = watch.querySelector('.hw-face');
      const bezel = watch.querySelector('.hw-bezel');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      let current=0, turn=0, timer, interval, paused=reduced.matches, visible=true, hovered=false;
      const sync = () => {
        watch.classList.toggle('hw-paused',paused || hovered || !visible);
      };
      const advance = () => {
        if(paused || hovered || !visible || document.hidden || watch.classList.contains('ad-source-hidden') || watch.contains(document.activeElement)) return;
        watch.classList.remove('hw-is-open');
        watch.classList.add('hw-changing');
        turn+=90; bezel.style.transform=`rotate(${turn}deg)`;
        timer=setTimeout(()=>{
          current=(current+1)%panels.length;
          panels.forEach((panel,index)=>panel.hidden=index!==current);
          watch.classList.add('hw-is-open');
          timer=setTimeout(()=>watch.classList.remove('hw-changing'),420);
        },reduced.matches ? 0 : 480);
      };
      interval=setInterval(advance,5500);
      on(watch,'pointerenter',()=>{hovered=true;sync();});
      on(watch,'pointerleave',()=>{hovered=false;sync();});
      on(reduced,'change',()=>{paused=reduced.matches;sync();});
      const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.15});
      observer.observe(watch);
      sync();
      const cleanup=()=>{controller.abort();clearTimeout(timer);clearInterval(interval);observer.disconnect();delete watch._hwCleanup;};
      watch._hwCleanup=cleanup;
      return cleanup;
    });
    return ()=>cleanups.forEach(cleanup=>cleanup());
  };
})();
