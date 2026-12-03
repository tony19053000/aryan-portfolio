(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const safeUrl = value => /^(https?:\/\/|\/[^/])/.test(String(value || '')) ? esc(value) : '#';
  const skillAliens = ["alienx-black", "fourarms", "xlr8", "heatblast", "humungousaur", "echo-echo", "ghostfreak", "stinkfly", "upgrade", "diamondhead", "buzzshock", "benwolf", "grey-matter", "jetray", "wildmutt", "big-chill", "cannonbolt", "wildvine", "shocksquatch", "ripjaws", "goop"];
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
  const ongcNotes = [
    { title: 'Budget analysis', scene: 'site', detail: 'Analyzed budgets, expenditure, and project costs using SQL.' },
    { title: 'Project dashboards', scene: 'dashboard', detail: 'Built dashboards to track spending, utilization, and project performance.' },
    { title: 'Cost reporting', scene: 'report', detail: 'Reported cost overruns, spending trends, and budget allocation to support budgeting decisions.' }
  ];
  const experienceReel = (job, index) => {
    const id = `field-reel-${index}`;
    const entries = job.bullets || job.details || [];
    const [company, asset] = job.company === 'ONGC Tripura Asset' ? ['ONGC', 'Tripura Asset'] : [job.company];
    return `<article class="bt-reel" aria-labelledby="${id}-company">
      <header class="bt-reel-mast">
        <h3 id="${id}-company">${esc(company)}${asset ? ` <span>${esc(asset)}</span>` : ''}</h3>
        <p class="bt-reel-role">${esc(job.role)}</p>
        <p class="bt-reel-date">${esc(job.dates || job.duration)}</p>
        ${job.tech?.length ? `<div class="bt-reel-methods"><h4>Tools &amp; methods</h4><ul>${job.tech.map(item => `<li>${esc(item)}</li>`).join('')}</ul></div>` : ''}
      </header>
      ${entries.length ? `<div class="bt-reel-notes">${entries.map((detail, frame) => {
          const note = job.id === 'ongc' && ongcNotes[frame];
          return `<div class="bt-reel-note">
            ${note ? `<svg class="bt-reel-note-art" viewBox="0 0 580 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="/assets/omnitrix/field-reel.svg#${note.scene}"/></svg><h4>${esc(note.title)}</h4>` : ''}
            <p>${esc(note?.detail || detail)}</p>
          </div>`;
        }).join('')}</div>` : ''}
    </article>`;
  };
  window.renderPokemon = () => {
    const d = data();
    const skillNames=[...(d.skillCards || [])];
    if(!skillNames.includes('Docker'))skillNames.push('Docker');
    const skills = skillNames.map(name => [name,0,'SKILL']);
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
          <div class="bt-hero-watch-slot">${window.renderHeroWatch3D ? window.renderHeroWatch3D(d) : ''}</div>
          <div class="pk-intro">
            <p class="bt-hero-identity">IT’S HERO TIME.</p>
            <h1 id="pk-challenger">${esc(d.name || 'Aryan Kumar')}</h1>
            <p class="bt-hero-statement">Built to evolve.</p>
            <p class="bt-hero-description">Python developer building backend systems, <span class="bt-no-break">full-stack</span> applications and applied AI tools.</p>
            <div class="pk-hero-actions"><button type="button" class="pk-button pk-red pk-pixel" data-contact>LET’S TALK</button><a class="bt-hero-resume" href="${safeUrl(d.resume)}" target="_blank" rel="noopener noreferrer">VIEW RÉSUMÉ</a></div>
          </div>
        </section>
        ${window.renderAchievementDial ? window.renderAchievementDial(d) : ''}
        <section class="pk-section bt-skills-section" aria-labelledby="pk-skills"><h2 id="pk-skills" class="pk-section-title pk-sketch">Omnitrix Arsenal</h2><div class="pk-skills">${skills.map(([name,id,level],index) => `<div class="pk-skill"><span class="pk-level pk-pixel">${level}</span><canvas class="pk-alien-sprite" data-alien="${skillAliens[index]}" width="512" height="768" role="img" aria-label="${esc(window.ALIEN_SPRITES?.[skillAliens[index]]?.name || 'Alien')} animated sprite"></canvas><h3 class="pk-sketch${name.length > 20 ? ' pk-skill-long-label' : ''}">${name}</h3></div>`).join('')}</div></section>
        <section id="pk-experience" class="pk-section bt-field-log" aria-labelledby="pk-experience-heading">
          <div class="bt-experience-casing">
            <div class="bt-casing-rail"><h2 id="pk-experience-heading" class="bt-reel-heading">Field experience</h2><i aria-hidden="true"></i></div>
            <div class="bt-casing-interior">${experience.map(experienceReel).join('')}</div>
            <div class="bt-casing-shutters" aria-hidden="true"><div class="bt-casing-shutter"><span></span></div><div class="bt-casing-shutter"><span></span></div><div class="bt-casing-shutter"><span></span></div></div>
          </div>
        </section>
        <section class="pk-section pk-inventory bt-tools-learning" aria-labelledby="bt-tools-learning-title">
          <header class="bt-tools-learning-heading"><h2 id="bt-tools-learning-title">Tools &amp; Certifications</h2></header>
          <div class="bt-tool-bank"><h3 id="pk-tech-kit" class="bt-bank-heading">Tool Index</h3><div class="pk-tools bt-tech-kit" role="list" aria-label="Tools">${tools.map(([name,alien],index) => `<div class="bt-kit-item" role="listitem"><button type="button" class="bt-token-control" style="--token-delay:-${index * 1.13}s" aria-label="Hold alien selection for ${name}" aria-pressed="false" data-token-reveal>${omnitrixToken(alien,index)}</button><span class="pk-pixel">${name}</span></div>`).join('')}</div></div>
          <div id="pk-achievements" class="bt-learning">
            <div class="bt-archive-display">
              ${window.renderArchiveWatch()}
              <div class="bt-archive-files">
                <h3 id="pk-certifications" class="bt-bank-heading">Certifications</h3>
                <ol class="bt-archive-roll" aria-labelledby="pk-certifications">${(d.certifications || []).map(item => `<li>${esc(item)}</li>`).join('')}</ol>
              </div>
            </div>
          </div>
        </section>
        ${window.renderMissionCarousel(projects())}
      </main>
      <footer class="pk-footer"><h2 class="pk-sketch">Ready for the next mission?</h2><p class="pk-pixel">Open comms for Python backend development, full-stack applications, applied AI, and data analytics.</p><div class="pk-footer-actions"><button type="button" data-contact class="pk-footer-contact pk-pixel">LET'S TALK</button>${d.socials?.linkedin ? action('LinkedIn') : '<span class="pk-pixel">LinkedIn — coming soon</span>'}${action('GitHub')}</div><small class="pk-pixel">© ${new Date().getFullYear()} ${first.toUpperCase()}. OMNITRIX ONLINE. ENGINEERED ON EARTH.</small></footer>
      <dialog class="pk-dialog" aria-labelledby="pk-dialog-title"><div class="pk-dialog-content"></div></dialog>
    </div>`;
  };
  let stopFieldNotes = () => {};
  const initFieldNotes = root => {
    stopFieldNotes();
    const casings = [...root.querySelectorAll('.bt-experience-casing')];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !Element.prototype.animate) return () => {};
    const controller=new AbortController();
    let frame=0;
    const tracks=casings.map(casing=>{
      casing.classList.add('is-armed');
      const create=(node,keyframes,options)=>{
        const animation=node.animate(keyframes,{...options,fill:'both'});
        animation.pause();animation.currentTime=0;return animation;
      };
      const animations=[create(casing,[{transform:'translateX(-100vw)'},{transform:'translateX(0)'}],{duration:720,easing:'cubic-bezier(.18,.8,.25,1)'})];
      casing.querySelectorAll('.bt-casing-shutter').forEach((shutter,index)=>{
        animations.push(create(shutter,[{transform:'translateX(0)'},{transform:'translateX(-103%)'}],{duration:1050+index*110,delay:1020,easing:'cubic-bezier(.65,0,.25,1)'}));
      });
      return {casing,section:casing.closest('.bt-field-log'),animations,progress:0};
    });
    const render=()=>{
      frame=0;
      tracks.forEach(track=>{
        const {casing,section,animations}=track;
        const entry=innerHeight*.85;
        const progress=track.progress=Math.max(track.progress,Math.max(0,Math.min(1,(entry-section.getBoundingClientRect().top)/Math.max(1,entry))));
        animations.forEach(animation=>animation.currentTime=progress*2300);
        casing.dataset.openProgress=progress.toFixed(3);
      });
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(render);};
    window.addEventListener('scroll',schedule,{passive:true,signal:controller.signal});
    window.addEventListener('resize',schedule,{passive:true,signal:controller.signal});
    const observer=new ResizeObserver(schedule);tracks.forEach(({section})=>observer.observe(section));
    const settle=()=>{
      controller.abort();observer.disconnect();cancelAnimationFrame(frame);
      tracks.forEach(({casing,animations})=>{
        animations.forEach(animation=>animation.cancel());casing.classList.remove('is-armed');delete casing.dataset.openProgress;
      });
    };
    const onMotionChange=()=>{if(motion.matches)stopFieldNotes();};
    motion.addEventListener('change',onMotionChange);
    render();
    stopFieldNotes=()=>{settle();motion.removeEventListener('change',onMotionChange);};
    return stopFieldNotes;
  };
  window.initPokemon = () => {
    const root = document.querySelector('.pokemon-theme');
    if (!root) return () => {};
    const stopMusic = window.initBen10Music?.(root);
    const stopLearning = window.initToolsLearning(root);
    const stopMissions = window.initMissionCarousel(root);
    const stopExperience = initFieldNotes(root);
    const stopAlienSprites = window.startAlienSprites?.(root);
    const stopHeroWatch = window.initHeroWatch3D?.(root);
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
    return () => {stopMusic?.();stopMissions();stopLearning();stopExperience();stopAchievementDial?.();stopTransformationBackground?.();stopHeroMotion?.();stopHeroWatch?.();stopAlienSprites?.();closeDialog(); controller.abort();};
  };
})();
