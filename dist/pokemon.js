(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const safeUrl = value => /^(https?:\/\/|\/[^/])/.test(String(value || '')) ? esc(value) : '#';
  const skills = [['Android',25,'Master'],['Java/Spring',150,'Elite'],['Kotlin',149,'Expert'],['React/Next',131,'Expert'],['TypeScript',65,'Master'],['Distributed',82,'Pro'],['Python',448,'Elite'],['Flutter',257,'Ace'],['C++',212,'Master'],['SQL/DB',248,'Solid'],['Supabase',382,'Elite'],['Firebase',609,'Master'],['AWS/Cloud',384,'Ace'],['Sys Design',376,'Elite'],['Monitoring',164,'Pro'],['Accessibility',468,'Ace'],['Docker',9,'Expert'],['Redis',59,'Master'],['Kafka',649,'Elite'],['CI/CD',137,'Pro']];
  const skillAliens = ['upgrade','fourarms','xlr8','shocksquatch','grey-matter','echo-echo','ghostfreak','stinkfly','heatblast','diamondhead','buzzshock','benwolf','jetray','alienx','wildmutt','big-chill','cannonbolt','wildvine','humungousaur','ripjaws'];
  const badges = [['LEETCODE GUARDIAN','electric','1800+ Solved','Global #376'],['CODECHEF 5-STAR','fire','400+ Solved','Global #3, #27'],['CODEFORCES EXPERT','water','500+ Solved','Expert Rank'],['GEEKSFORGEEKS PRO','grass','500+ Solved','Top Coder']];
  const tools = [['Docker','poke-ball'],['K8s','great-ball'],['Kafka','ultra-ball'],['AWS','master-ball'],['Datadog','rare-candy'],['MySQL','everstone'],['Firebase','sun-stone'],['Jenkins','thunder-stone']];
  const defaultProjects = [
    {id:'thrifteast',name:'Thrifteast',type:'Fairy',hp:100,image:'/assets/projects/thrifteast.png',description:'Founded and built a 0→1 social-commerce marketplace, scaling to 4,000+ downloads with social graph discovery, OAuth auth, and Razorpay payouts.',tech:['Flutter','Next.js','Supabase','Firebase','Razorpay'],link:'https://www.thrifteast.com/'},
    {id:'clinic-ai',name:'Clinic AI',type:'Psychic',hp:95,image:'/assets/projects/dentai-ai.png',description:'An AI receptionist that books appointments and answers clinic queries 24/7.',tech:['Next.js','AI','Voice + Text'],link:'https://dental-ai-assistant-ten.vercel.app/'},
    {id:'gemini-clone',name:'Gemini Clone',type:'Psychic',hp:90,image:'/assets/projects/geminiClone.png',description:'A mysterious AI clone that mimics human thought.',tech:['Next.js','Google AI','Tailwind']},
    {id:'find-it',name:'Find It',type:'Electric',hp:85,image:'/assets/projects/findit.png',description:'Locates targets lightning-fast using GPS currents.',tech:['Kotlin','Firebase','Google Maps']},
    {id:'fd-care',name:'FD_CARE',type:'Grass',hp:95,image:'/assets/projects/fdcare.png',description:'Nurtures users with smart care and IoT growth.',tech:['Flutter','Node.js','Arduino']}
  ];
  const defaultExperiences = [
    {company:'Visa',role:'Software Engineer',dates:'2025 – Present',summary:'Built a high-scale Auth & Settlement platform with Kafka + Spring Boot, matching and reconciling millions of transactions monthly.',bullets:['Architected event-driven processing with auth-settlement matching, cross-DC resilience, and deduplication guarantees for financial-grade consistency.','Reverse-engineered 15K+ lines of SQL and nested stored procedures, rebuilding them into a processor and cutting latency from 3 days to near real-time.','Engineered circuit-breaker-based fault tolerance with tiered retries, error classification, and a dead-letter queue.','Built a full-stack reconciliation platform validating data across 50+ tables.','Implemented WCAG 2.2 standards across critical flows.']},
    {company:'CRED',role:'Backend Intern',dates:'2025',summary:'Hardened core lending workflows with strong validations while accelerating backend developer productivity and compliance delivery.',bullets:['Built a centralized metric publishing library, reducing instrumentation effort from 8 hours to 1 hour.','Enforced runtime validations and database-level constraints on loan transitions.','Created automated Python pipelines for interest recalculation.','Partnered across Payments, Finance, and Legal to deliver compliant workflows.']}
  ];
  const data = () => window.PORTFOLIO || {};
  const projects = () => (data().projects?.length ? data().projects : defaultProjects).map((p,i) => ({...defaultProjects[i % defaultProjects.length],...p}));
  const tech = (items, prefix = '') => `<div class="pk-tech">${(items || []).map(item => `<span class="pk-pixel">${prefix}${esc(item)}</span>`).join('')}</div>`;
  const action = (label, className='') => `<button type="button" class="pk-pixel pk-button ${className}" data-personal="${esc(label)}">${esc(label)}</button>`;
  window.renderPokemon = () => {
    const d = data();
    const first = esc(d.firstName || 'Aryan');
    const experience = d.experiences?.length ? d.experiences : defaultExperiences;
    return `<div class="pokemon-theme">
      <a class="pk-skip" href="#main-content">Skip to content</a>
      <nav class="pk-nav" aria-label="Portfolio navigation">
        <a class="pk-logout pk-pixel" href="/">← LOGOUT</a>
        <div class="pk-journey pk-sketch">The Journey of ${first}</div>
        <div class="pk-nav-end"><a class="pk-minimal pk-pixel" href="/minimal">MINIMAL ↗</a><div class="pk-lights" aria-hidden="true"><i></i><i></i><i></i></div></div>
      </nav>
      <main id="main-content" class="pk-main">
        <section class="pk-hero" aria-labelledby="pk-challenger">
          <div class="pk-pokedex">
            <div class="pk-screen">
              <div class="pk-trainer"><img src="${safeUrl(d.photo || '/assets/avatar.svg')}" width="80" height="80" alt="${first}, portfolio trainer"><div><h2 class="pk-pixel">${esc(d.name || 'Aryan Kumar').toUpperCase()}</h2><p class="pk-pixel">BORN: NEW ADVENTURES</p><p class="pk-pixel">CLASS: CREATIVE DEVELOPER</p></div></div>
              <div class="pk-stats">${[['FOCUS',90,'#ff5959'],['CURIOSITY',95,'#f8d030'],['CREATIVITY',88,'#6890f0'],['DETERMINATION',100,'#78c850']].map(([label,value,color]) => `<div><div class="pk-stat-label pk-pixel"><span>${label}</span><span>${value}/100</span></div><div class="pk-stat-bar"><span style="width:${value}%;background:${color}"></span></div></div>`).join('')}</div>
              <p class="pk-expertise pk-pixel">“Expertise: Robust Backend Infrastructure,<br>Scalable Legendary Architecture,<br>High-Performance Mobile Movesets,<br>Distributed Stream Tactics,<br>and Multi-Region Deployment!”</p>
            </div>
          </div>
          <div class="pk-intro"><h1 id="pk-challenger" class="pk-sketch">A New<br>Challenger Appeared!</h1><p>From building thoughtful interfaces to exploring powerful systems, <strong>${first}</strong> is an Elite Trainer specializing in making complex ideas accessible.</p><div class="pk-hero-actions"><button type="button" class="pk-button pk-red pk-pixel" data-contact>BATTLE! (EMAIL)</button><button type="button" class="pk-button pk-pixel" data-resume>PK-RECON.PDX</button></div></div>
        </section>
        <section class="pk-section" aria-labelledby="pk-badges"><h2 id="pk-badges" class="pk-section-title pk-sketch">The Badge Case</h2><div class="pk-badges">${badges.map(([title,type,rank,subrank]) => `<button type="button" class="pk-badge" data-personal="${esc(title)} profile"><span class="pk-badge-icon"><img src="/assets/pokemon/badges/tm-${type}.png" width="80" height="80" alt=""></span><span class="pk-pixel pk-badge-title">${esc(title)}</span><span class="pk-sketch pk-badge-rank">${rank}</span><span class="pk-sketch pk-badge-subrank">${subrank}</span></button>`).join('')}</div></section>
        <section class="pk-section" aria-labelledby="pk-skills"><h2 id="pk-skills" class="pk-section-title pk-sketch">Skill Party</h2><div class="pk-skills">${skills.map(([name,id,level],index) => `<div class="pk-skill"><span class="pk-level pk-pixel">${level}</span><canvas class="pk-alien-sprite" data-alien="${skillAliens[index]}" width="256" height="256" role="img" aria-label="${esc(window.ALIEN_SPRITES?.[skillAliens[index]]?.name || 'Alien')} animated sprite"></canvas><h3 class="pk-sketch">${name}</h3></div>`).join('')}</div></section>
        <section class="pk-section" aria-labelledby="pk-experience"><h2 id="pk-experience" class="pk-section-title pk-sketch">The Region Map (Experience)</h2><div class="pk-timeline">${experience.map((ex,i) => `<div class="pk-timeline-stop"><span class="pk-map-dot" aria-hidden="true"></span><details class="pk-experience"><summary><div class="pk-experience-top"><div><h3 class="pk-sketch">${esc(ex.company)}</h3><span class="pk-role pk-pixel">${esc(ex.role)}</span></div><span class="pk-date pk-pixel">${esc(ex.dates || ex.duration)}</span></div><p>${esc(ex.summary || ex.task)}</p><span class="pk-expand pk-pixel">EXPLORE DETAILS +</span></summary><div class="pk-experience-details"><ul>${(ex.bullets || ex.details || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul>${tech(ex.tech)}</div></details></div>`).join('')}</div></section>
        <section class="pk-section pk-inventory"><div><h2 class="pk-sketch">Trainer's Backpack</h2><div class="pk-tools">${tools.map(([name,item]) => `<div><img src="/assets/pokemon/items/${item}.png" width="40" height="40" alt="" loading="lazy"><span class="pk-pixel">${name}</span></div>`).join('')}</div></div><div><h2 class="pk-sketch">Wild Encounters</h2><div class="pk-encounters">${[['OneBusAway-Android','escape-rope','https://github.com/OneBusAway/onebusaway-android'],['Anki-Android','exp-share','https://github.com/ankidroid/Anki-Android']].map(([name,item,url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer"><img src="/assets/pokemon/items/${item}.png" width="30" height="30" alt=""><span><strong class="pk-sketch">${name}</strong><span class="pk-pixel">Contributor <span class="pk-sr">(opens in a new tab)</span></span></span><span class="pk-encounter-arrow" aria-hidden="true">↗</span></a>`).join('')}</div></div></section>
        <section class="pk-project-section" aria-labelledby="pk-projects"><h2 id="pk-projects" class="pk-section-title pk-sketch">Captured Projects</h2><div class="pk-projects">${projects().map((p,i) => `<article class="pk-project"><div class="pk-project-meta pk-pixel"><span>${esc(p.type)} Type</span><span>HP ${esc(p.hp)}</span></div><div class="pk-project-image"><img src="${safeUrl(p.image)}" alt="${esc(p.name)} project preview" loading="lazy"></div><h3 class="pk-sketch"><button type="button" class="pk-project-trigger" data-project="${i}" aria-label="Explore ${esc(p.name)} project">${esc(p.name)}</button></h3><p>${esc(p.description)}</p>${tech(p.tech)}<span class="pk-project-hint pk-pixel" aria-hidden="true">VIEW POKÉDEX ENTRY ↗</span></article>`).join('')}</div></section>
      </main>
      <footer class="pk-footer"><h2 class="pk-sketch">Ready for a Battle?</h2><p class="pk-pixel">Currently browsing the global region looking for legendary opportunities in Backend Infrastructure and Distributed Systems. Trainer ${first} is ready for the next adventure.</p><div class="pk-footer-actions"><button type="button" data-contact class="pk-footer-contact pk-pixel">LET'S TALK</button>${action('LinkedIn')}${action('GitHub')}</div><small class="pk-pixel">© ${new Date().getFullYear()} ${first.toUpperCase()}. POWERED BY RARE CANDIES AND LATE NIGHT KAFKA STREAMS.</small></footer>
      <button type="button" class="pk-music pk-pixel" aria-pressed="false" data-music><span aria-hidden="true">♫</span> MUSIC: OFF</button>
      <span class="pk-sr" role="status" data-audio-status></span>
      <dialog class="pk-dialog" aria-labelledby="pk-dialog-title"><div class="pk-dialog-content"></div></dialog>
    </div>`;
  };
  window.initPokemon = () => {
    const root = document.querySelector('.pokemon-theme');
    if (!root) return () => {};
    const stopAlienSprites = window.startAlienSprites?.(root);
    const controller = new AbortController();
    const on = (node,event,fn) => node.addEventListener(event,fn,{signal:controller.signal});
    const dialog = root.querySelector('.pk-dialog');
    const music = new Audio('/assets/pokemon/pokemonlittleroottown.mp3');
    music.loop = true; music.volume = .3; music.preload = 'none';
    let lastFocus, oldOverflow, musicEnabled = false;
    const detail = label => window.openPersonalDetail ? window.openPersonalDetail(label) : window.alert(`${label} is not configured yet.`);
    const closeDialog = () => { if (dialog.open) dialog.close(); };
    const openProject = index => {
      const p = projects()[index];
      if (!p) return;
      lastFocus = document.activeElement;
      dialog.querySelector('.pk-dialog-content').innerHTML = `<button type="button" class="pk-modal-close pk-pixel" data-close>CLOSE<span class="pk-sr"> project details</span></button><div class="pk-dialog-grid"><div class="pk-dialog-image"><img src="${safeUrl(p.image)}" alt="${esc(p.name)} project preview"></div><div class="pk-dialog-copy"><h2 id="pk-dialog-title" class="pk-sketch">${esc(p.name)}</h2><p class="pk-entry pk-pixel">POKÉDEX ENTRY #${String(index+1).padStart(3,'0')}</p><p class="pk-dialog-description">${esc(p.description)} This legendary build used high-level programming attacks to overcome scalability hurdles in the ${esc(p.type)} Region.</p>${tech(p.tech,'#')}${p.link ? `<a class="pk-battle pk-pixel" href="${safeUrl(p.link)}" target="_blank" rel="noopener noreferrer">START BATTLE (VIEW PROJECT)<span class="pk-sr"> (opens in a new tab)</span></a>` : `<button type="button" class="pk-battle pk-pixel" data-personal="${esc(p.name)} project link">START BATTLE (VIEW PROJECT)</button>`}</div></div>`;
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
      else if (target.hasAttribute('data-music')) {
        if (musicEnabled) {music.pause(); musicEnabled = false;}
        else { try { await music.play(); musicEnabled = true; } catch {root.querySelector('[data-audio-status]').textContent = 'Music could not be played. Please try again.'; musicEnabled = false;} }
        target.setAttribute('aria-pressed',String(musicEnabled));
        target.innerHTML = `<span aria-hidden="true">♫</span> MUSIC: ${musicEnabled ? 'ON' : 'OFF'}`;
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
    return () => {stopAlienSprites?.();closeDialog(); controller.abort(); music.pause(); music.removeAttribute('src'); music.load();};
  };
})();
