(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const safeUrl = value => /^(https?:\/\/|\/[^/])/.test(String(value || '')) ? esc(value) : '#';
  const skillAliens = ["alienx-black", "fourarms", "xlr8", "heatblast", "humungousaur", "echo-echo", "ghostfreak", "stinkfly", "upgrade", "diamondhead", "buzzshock", "benwolf", "grey-matter", "jetray", "wildmutt", "big-chill", "cannonbolt", "wildvine", "shocksquatch", "ripjaws"];
  const emblem = (kind='omnitrix') => {
    const shapes={capsule:'<path d="M21 8h22l7 10v28l-7 10H21l-7-10V18Z"/><path d="M14 23h36M14 41h36M24 8v9h16V8M24 56v-9h16v9"/><path d="m32 26 7 6-7 6-7-6Z" fill="currentColor"/>',communicator:'<path d="m21 12 22-4 5 44-22 4Z"/><path d="m25 20 13-2 2 14-13 2Z"/><circle cx="35" cy="43" r="4"/><path d="m14 19-5 5 5 5m38-10 5 5-5 5"/>',terminal:'<path d="M9 12h46v33H9Zm-3 39h52l-4 5H10Z"/><path d="m17 22 6 5-6 5m13 0h13"/><path d="M16 17h32"/>',core:'<path d="m32 7 21 12v26L32 57 11 45V19Z"/><path d="m11 19 21 13 21-13M32 32v25m-12-32 12-7 12 7-12 8Z"/><circle cx="32" cy="18" r="3" fill="currentColor"/>',omnitrix:'<circle cx="32" cy="32" r="27"/><path d="M19 14h26L36 32l9 18H19l9-18Z" fill="currentColor"/>',electric:'<path d="M36 7 15 36h16l-4 21 22-30H33Z"/>',fire:'<path d="M34 7c4 15 16 18 16 31a18 18 0 1 1-36 0c0-10 7-16 11-21 0 8 4 10 6 10 4-7 4-13 3-20Z"/>',water:'<path d="m32 7 17 25a20 20 0 1 1-34 0Z"/>',grass:'<path d="M13 49C6 23 31 10 53 11c1 26-12 46-36 40m2-3 24-25"/>',container:'<path d="M10 19h44v31H10Zm0 11h44M21 19v31m11-31v31m11-31v31"/>',nodes:'<circle cx="32" cy="12" r="6"/><circle cx="13" cy="47" r="6"/><circle cx="51" cy="47" r="6"/><path d="m29 18-13 23m19-23 13 23M19 47h26"/>',relay:'<path d="M11 17h42M11 32h42M11 47h42"/><circle cx="23" cy="17" r="5"/><circle cx="42" cy="32" r="5"/><circle cx="28" cy="47" r="5"/>',cloud:'<path d="M17 47a12 12 0 0 1-2-24 18 18 0 0 1 34-1 13 13 0 0 1-1 25Z"/>',scanner:'<circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="12"/><path d="M32 32 49 15M32 5v8M5 32h8m38 0h8M32 51v8"/>',database:'<ellipse cx="32" cy="13" rx="21" ry="8"/><path d="M11 13v36c0 11 42 11 42 0V13M11 31c0 11 42 11 42 0"/>',power:'<path d="M27 7h10v7h12v42H15V14h12Z"/><path d="m35 23-12 15h10l-4 12 13-17H32Z"/>',automation:'<path d="m32 7 6 8 10-1 2 10 7 8-7 8-2 10-10-1-6 8-6-8-10 1-2-10-7-8 7-8 2-10 10 1Z"/><circle cx="32" cy="32" r="10"/>'};
    return `<svg class="bt-device-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[kind]||shapes.omnitrix}</svg>`;
  };
  // Reference timing: charge, quarter-turn the bezel, pinch, then open the diamond.
  // Each tool cycles three specimens; the closing phase adapts the clip into a loop.
  const omnitrixToken = (alien, index) => {
    const id = `bt-token-${index}`;
    const specimens = {
      'Way Big': '/assets/aliens/classic/way-big-uaf.png',
      'Swampfire': '/assets/aliens/tokens/swampfire.png',
      'Brainstorm': '/assets/aliens/tokens/brainstorm.png',
      'Chromastone': '/assets/aliens/tokens/chromastone.png',
      'Waterhazard': '/assets/aliens/tokens/waterhazard.png'
    };
    const roster = Object.keys(specimens);
    const start = roster.indexOf(alien);
    const selection = [0,1,2].map(offset => roster[(start + offset) % roster.length]);
    return `<svg class="bt-omnitrix-token" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="${id}-glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#aeff00"/><stop offset=".45" stop-color="#ddff48"/><stop offset="1" stop-color="#9cff00"/></linearGradient>
        <filter id="${id}-silhouette" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.035 0 0 0 0 0.1 0 0 0 0 0.005 0 0 0 1 0"/></filter>
        <clipPath id="${id}-aperture"><circle cx="60" cy="60" r="39.5"/></clipPath>
      </defs>
      <g class="bt-token-ring">
        <circle cx="60" cy="60" r="53" fill="#151718" stroke="#070909" stroke-width="2"/>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#686b69" stroke-width="3.7"/>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#414543" stroke-width="3.7" stroke-dasharray="40.84 40.84" transform="rotate(-67.5 60 60)"/>
        <circle cx="60" cy="60" r="47" fill="#303336" stroke="#080a0a" stroke-width="2"/>
        <circle cx="60" cy="60" r="44.5" fill="#565957" stroke="#101313" stroke-width="1.6"/>
        <circle cx="60" cy="60" r="41.8" fill="#161a18" stroke="#858a81" stroke-width="1.2"/>
        ${[[60,8],[112,60],[60,112],[8,60]].map(([x,y]) => `<g><ellipse cx="${x}" cy="${y+1}" rx="7" ry="7.7" fill="#636760" stroke="#090d0a" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="4.9" fill="#a8ff00" stroke="#264012" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="3.4" fill="#d7ff62"/><circle cx="${x-1}" cy="${y-1}" r="2" fill="#e7ff97" opacity=".55"/></g>`).join('')}
      </g>
      <g clip-path="url(#${id}-aperture)">
        <circle cx="60" cy="60" r="40" fill="url(#${id}-glass)"/>
        <g class="bt-token-glass-streaks" fill="#f3ff91"><path d="M38 14H48L-15 108H-25Z" opacity=".65"/><path d="M69 14H92L29 108H6Z" opacity=".55"/><path d="M111 14H118L55 108H48Z" opacity=".7"/><path d="M132 14H135L72 108H69Z" opacity=".65"/></g>
        <g class="bt-token-silhouette">${selection.map((name,choice) => `<image class="bt-token-choice bt-token-choice-${choice}" data-specimen="${esc(name)}" href="${specimens[name]}" x="34" y="31" width="52" height="62" preserveAspectRatio="xMidYMid meet" filter="url(#${id}-silhouette)"/>`).join('')}</g>
        <path class="bt-token-blade bt-token-blade-left" d="M14 17H31L54 60 31 103H14Z" fill="#303a38" stroke="#101713" stroke-width="1.7" stroke-linejoin="round"/>
        <path class="bt-token-blade bt-token-blade-left-inset" d="M14 22H27L48 60 27 98H14Z" fill="#4b4d4d" stroke="#17201a" stroke-width=".8" stroke-linejoin="round"/>
        <path class="bt-token-blade bt-token-blade-right" d="M106 17H89L66 60 89 103H106Z" fill="#303a38" stroke="#101713" stroke-width="1.7" stroke-linejoin="round"/>
        <path class="bt-token-blade bt-token-blade-right-inset" d="M106 22H93L72 60 93 98H106Z" fill="#4b4d4d" stroke="#17201a" stroke-width=".8" stroke-linejoin="round"/>
      </g>
      <circle class="bt-token-charge-tint" cx="60" cy="60" r="54" fill="#aaff2a"/>
      <circle cx="60" cy="60" r="40" fill="none" stroke="#0c170d" stroke-width="1.5"/>
    </svg>`;
  };
  const data = () => window.PORTFOLIO || {};
  const projects = () => (data().projects || []).filter(project => !project.hidden);
  const tech = (items, prefix = '') => `<div class="pk-tech">${(items || []).map(item => `<span class="pk-pixel">${prefix}${esc(item)}</span>`).join('')}</div>`;
  const action = (label, className='') => `<button type="button" class="pk-pixel pk-button ${className}" data-personal="${esc(label)}">${esc(label)}</button>`;
  window.renderPokemon = () => {
    const d = data();
    const skills = (d.skillCards || []).map(name => [name,0,'SKILL']);
    const tools = [['Docker','Way Big'],['Git / GitHub','Swampfire'],['Postman','Brainstorm'],['Jupyter','Chromastone'],['Prisma','Waterhazard'],['Groq','Way Big']];
    const first = esc(d.firstName || 'Aryan');
    const experience = d.experiences || [];
    return `<div class="pokemon-theme">
      <a class="pk-skip" href="#main-content">Skip to content</a>
      <nav class="pk-nav" aria-label="Portfolio navigation">
        <a class="pk-logout pk-pixel" href="/">HOME</a>
        <div class="pk-journey bt-series-logo" aria-label="Omnitrix — System Online"><span class="bt-logo-name">OMNITRIX</span><span class="bt-logo-subtitle">SYSTEM ONLINE</span></div>
        <div class="pk-nav-end"><a class="pk-minimal pk-pixel" href="/minimal">MINIMAL</a></div>
      </nav>
      <main id="main-content" class="pk-main">
        <section class="pk-hero bt-watch-hero" aria-labelledby="pk-challenger">
          <div class="bt-hero-watch-slot">${window.renderHeroWatch ? window.renderHeroWatch(d) : ''}</div>
          <div class="pk-intro">
            <p class="bt-hero-identity">IT’S HERO TIME.</p>
            <h1 id="pk-challenger">${esc(d.name || 'Aryan Kumar')}</h1>
            <p class="bt-hero-statement">Built to evolve.</p>
            <p class="bt-hero-description">Python developer building backend systems, <span class="bt-no-break">full-stack</span> applications and applied AI tools.</p>
            <div class="pk-hero-actions"><button type="button" class="pk-button pk-red pk-pixel" data-contact>LET’S TALK</button><a class="bt-hero-resume" href="${safeUrl(d.resume)}" target="_blank" rel="noopener noreferrer">VIEW RÉSUMÉ</a></div>
          </div>
        </section>
        ${window.renderAchievementDial ? window.renderAchievementDial(d) : ''}
        <section class="pk-section" aria-labelledby="pk-skills"><h2 id="pk-skills" class="pk-section-title pk-sketch">Omnitrix Arsenal</h2><div class="pk-skills">${skills.map(([name,id,level],index) => `<div class="pk-skill"><span class="pk-level pk-pixel">${level}</span><canvas class="pk-alien-sprite" data-alien="${skillAliens[index]}" width="512" height="768" role="img" aria-label="${esc(window.ALIEN_SPRITES?.[skillAliens[index]]?.name || 'Alien')} animated sprite"></canvas><h3 class="pk-sketch${name.length > 20 ? ' pk-skill-long-label' : ''}">${name}</h3></div>`).join('')}</div></section>
        <section class="pk-section" aria-labelledby="pk-experience"><h2 id="pk-experience" class="pk-section-title pk-sketch">Mission Log (Experience)</h2><div class="pk-timeline">${experience.map((ex,i) => `<div class="pk-timeline-stop"><span class="pk-map-dot" aria-hidden="true"></span><details class="pk-experience" open><summary><div class="pk-experience-top"><div><h3 class="pk-sketch">${esc(ex.company)}</h3><span class="pk-role pk-pixel">${esc(ex.role)}</span></div><span class="pk-date pk-pixel">${esc(ex.dates || ex.duration)}</span></div><p>${esc(ex.summary || ex.task)}</p><span class="pk-expand pk-pixel">MISSION DETAILS ↕</span></summary><div class="pk-experience-details"><ul>${(ex.bullets || ex.details || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul>${tech(ex.tech)}</div></details></div>`).join('')}</div></section>
        <section class="pk-section pk-inventory"><div><h2 id="pk-tech-kit" class="pk-sketch">Omnitrix Tool Index</h2><div class="pk-tools bt-tech-kit" role="list" aria-labelledby="pk-tech-kit">${tools.map(([name,alien],index) => `<div class="bt-kit-item" role="listitem"><button type="button" class="bt-token-control" style="--token-delay:-${index * 1.13}s" aria-label="Hold alien selection for ${name}" aria-pressed="false" data-token-reveal>${omnitrixToken(alien,index)}</button><span class="pk-pixel">${name}</span></div>`).join('')}</div></div><div><h2 id="pk-achievements" class="pk-sketch">Leadership</h2><div class="pk-encounters" role="list" aria-labelledby="pk-achievements">${(d.achievements||[]).slice(3).map((item,index) => `<div class="pk-achievement" role="listitem"><span class="pk-achievement-icon" aria-hidden="true">${emblem('nodes')}</span><span class="pk-achievement-copy">${String(item).split(/(\d[\d,]*\+?)/).map((part,partIndex) => partIndex === 1 ? `<strong>${esc(part)}</strong>` : esc(part)).join('')}</span></div>`).join('')}</div></div></section>
        <section class="pk-project-section" aria-labelledby="pk-projects"><h2 id="pk-projects" class="pk-section-title pk-sketch">Mission Archives</h2><div class="pk-projects">${projects().map((p,i) => `<article class="pk-project"><div class="pk-project-meta pk-pixel"><span>MISSION ${String(i+1).padStart(2,'0')}</span><span>ARCHIVED</span></div><div class="pk-project-image">${p.image ? `<img src="${safeUrl(p.image)}" alt="${esc(p.imageAlt || p.name)}" loading="lazy">` : `<p style="color:white">${esc(p.previewNote)}</p>`}</div><h3 class="pk-sketch"><button type="button" class="pk-project-trigger" data-project="${i}" aria-label="Explore ${esc(p.name)} project">${esc(p.name)}</button></h3><p>${esc(p.description)}</p>${tech(p.tech)}<p>${esc(p.previewNote)}</p><div class="bt-project-actions"><button type="button" data-project="${i}" class="pk-pixel">MISSION BRIEF ↗</button>${p.demo ? `<a href="${safeUrl(p.demo)}" target="_blank" rel="noopener noreferrer">Live demo ↗</a>` : `<a href="${safeUrl(p.source || p.link)}" target="_blank" rel="noopener noreferrer">Source ↗</a>`}</div></article>`).join('')}</div></section>
        <section class="pk-section bt-certifications" aria-labelledby="pk-certifications"><h2 id="pk-certifications" class="pk-section-title pk-sketch">Learning Archives</h2><div class="bt-cert-grid">${(d.certifications||[]).map((item,i)=>`<div class="bt-certificate"><span class="pk-pixel">FILE 0${i+1} / CERTIFICATION</span><h3>${esc(item)}</h3></div>`).join('')}</div></section>
      </main>
      <footer class="pk-footer"><h2 class="pk-sketch">Ready for the next mission?</h2><p class="pk-pixel">Open comms for Python backend development, full-stack applications, applied AI, and data analytics.</p><div class="pk-footer-actions"><button type="button" data-contact class="pk-footer-contact pk-pixel">LET'S TALK</button>${d.socials?.linkedin ? action('LinkedIn') : '<span class="pk-pixel">LinkedIn — coming soon</span>'}${action('GitHub')}</div><small class="pk-pixel">© ${new Date().getFullYear()} ${first.toUpperCase()}. OMNITRIX ONLINE. ENGINEERED ON EARTH.</small></footer>
      <dialog class="pk-dialog" aria-labelledby="pk-dialog-title"><div class="pk-dialog-content"></div></dialog>
    </div>`;
  };
  window.initPokemon = () => {
    const root = document.querySelector('.pokemon-theme');
    if (!root) return () => {};
    const stopAlienSprites = window.startAlienSprites?.(root);
    const stopHeroWatch = window.initHeroWatch?.(root);
    const stopHeroMotion = window.initHeroMotion?.(root);
    const stopAchievementDial = window.initAchievementDial?.(root);
    const stopTransformationBackground = window.initTransformationBackground?.(root);
    const controller = new AbortController();
    const on = (node,event,fn) => node.addEventListener(event,fn,{signal:controller.signal});
    root.querySelectorAll('[data-token-reveal]').forEach(button => on(button, 'click', () => {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    }));
    const dialog = root.querySelector('.pk-dialog');
    let lastFocus, oldOverflow;
    const detail = label => window.openPersonalDetail ? window.openPersonalDetail(label) : window.alert(`${label} is not configured yet.`);
    const closeDialog = () => { if (dialog.open) dialog.close(); };
    const openProject = index => {
      const p = projects()[index];
      if (!p) return;
      lastFocus = document.activeElement;
      dialog.querySelector('.pk-dialog-content').innerHTML = `<button type="button" class="pk-modal-close pk-pixel" data-close>CLOSE<span class="pk-sr"> project details</span></button><div class="pk-dialog-grid"><div class="pk-dialog-image">${p.image ? `<img src="${safeUrl(p.image)}" alt="${esc(p.imageAlt || p.name)}">` : `<p>${esc(p.previewNote)}</p>`}</div><div class="pk-dialog-copy"><h2 id="pk-dialog-title" class="pk-sketch">${esc(p.name)}</h2><p class="pk-entry pk-pixel">PLUMBER ARCHIVE #${String(index+1).padStart(3,'0')}</p><p class="pk-dialog-description">${esc(p.description)}</p>${tech(p.tech,'#')}<p>${esc(p.previewNote)}</p>${p.demo ? `<a class="pk-battle pk-pixel" href="${safeUrl(p.demo)}" target="_blank" rel="noopener noreferrer">LIVE DEMO</a>` : ''}${p.link ? `<a class="pk-battle pk-pixel" href="${safeUrl(p.link)}" target="_blank" rel="noopener noreferrer">VIEW SOURCE<span class="pk-sr"> (opens in a new tab)</span></a>` : `<button type="button" class="pk-battle pk-pixel" data-personal="${esc(p.name)} project link">VIEW PROJECT</button>`}</div></div>`;
      oldOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      dialog.showModal();
      dialog.querySelector('[data-close]').focus();
    };
    on(root,'click',async event => {
      const target = event.target.closest('button,a');
      if (!target) return;
      if (target.hasAttribute('data-project')) openProject(Number(target.dataset.project));
      else if (target.hasAttribute('data-close')) closeDialog();
      else if (target.hasAttribute('data-contact')) window.openContact ? window.openContact() : detail('Contact');
      else if (target.hasAttribute('data-resume')) {
        const url = data().resume;
        if (url && /^(https?:\/\/|\/[^/])/.test(url)) window.open(url,'_blank','noopener,noreferrer'); else detail('Résumé');
      }
      else if (target.dataset.personal) {
        const social = target.dataset.personal.toLowerCase();
        const url = data().socials?.[social];
        if (url && /^(https?:\/\/|\/[^/])/.test(url)) window.open(url,'_blank','noopener,noreferrer'); else detail(target.dataset.personal);
      }

    });
    on(dialog,'click',event => { if (event.target === dialog) {const r=dialog.getBoundingClientRect(); if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) closeDialog();} });
    on(dialog,'close',() => {document.body.style.overflow = oldOverflow || ''; lastFocus?.focus();});
    on(dialog,'keydown',event => {
      if (event.key === 'Escape') {event.preventDefault();closeDialog();}
      if (event.key !== 'Tab') return;
      const elements = [...dialog.querySelectorAll('button,a[href],[tabindex="0"]')].filter(el => !el.disabled);
      const first = elements[0], last = elements[elements.length-1];
      if(event.shiftKey && document.activeElement === first){event.preventDefault();last.focus();}
      else if(!event.shiftKey && document.activeElement === last){event.preventDefault();first.focus();}
    });
    return () => {stopAchievementDial?.();stopTransformationBackground?.();stopHeroMotion?.();stopHeroWatch?.();stopAlienSprites?.();closeDialog(); controller.abort();};
  };
})();
