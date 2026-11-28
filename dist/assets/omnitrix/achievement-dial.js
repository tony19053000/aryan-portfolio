(() => {
  'use strict';
  let instance = 0;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const roster = ['brainstorm', 'chromastone', 'swampfire', 'waterhazard'];
  const art = data => typeof window.renderHeroWatch === 'function'
    ? window.renderHeroWatch(data).replace('data-hero-watch', 'data-ad-watch-clone').replace('class="hero-watch', 'class="hero-watch ad-watch-clone')
    : '';

  window.renderAchievementDial = (data = window.PORTFOLIO || {}) => {
    const id = `achievement-dial-${++instance}`;
    const stats = data.competitiveProgramming || [];
    const lc = stats.find(item => item.platform === 'LeetCode') || {};
    const cc = stats.find(item => item.platform === 'CodeChef') || {};
    const cf = stats.find(item => item.platform === 'Codeforces') || {};
    const records = [
      {name:'Across the platforms', number:'800+', unit:'DSA problems solved', detail:'Algorithms, data structures, and a habit of showing up.', facts:['3 coding platforms', 'One problem at a time']},
      {name:'LeetCode', number:lc.solved || '300+', unit:'problems solved', detail:'Building fluency in algorithms and data structures.', facts:['Practice', 'Problem solving'], url:lc.url},
      {name:'CodeChef', number:cc.rank || '3-Star', unit:`${cc.rating || '1780+'} rating`, detail:'Global rank 31 · Division 4, Round 187', facts:[`${cc.solved || '300+'} solved`, 'Competitive programming'], url:cc.url},
      {name:'Codeforces', number:cf.rank || 'Pupil', unit:`${cf.rating || '1340+'} rating`, detail:'Global rank 1,368 · Round 1028', facts:[`${cf.solved || '200+'} solved`, 'Competitive programming'], url:cf.url}
    ];
    return `<section id="pk-records" class="achievement-dial" data-achievement-dial aria-labelledby="${id}-heading">
      <div class="ad-device" aria-hidden="true">${art(data)}<div class="ad-alien-screen">${roster.map((alien,i) => `<img class="ad-specimen${i ? '' : ' is-active'}" data-ad-specimen="${i}" src="/assets/aliens/tokens/${alien}.png" alt="" width="178" height="206">`).join('')}</div></div><div class="ad-flash" aria-hidden="true"></div>
      <div class="ad-sticky"><div class="ad-scene">
        <header class="ad-heading"><p class="ad-eyebrow">THE COMPETITIVE RECORD</p><h2 id="${id}-heading">Practice. <span>Under pressure.</span></h2></header>
        <div class="ad-composition">
          <div class="ad-readout"><div class="ad-track" aria-hidden="true">${records.map((_,i) => `<span class="${i ? '' : 'is-active'}" data-ad-marker="${i}"><i></i>0${i+1}</span>`).join('')}</div>
            <div class="ad-records">${records.map((record,index) => `<article class="ad-record${index ? '' : ' is-active'}" data-ad-record="${index}" aria-label="${esc(record.name)}"><p class="ad-platform">${esc(record.name)}</p><h3 class="ad-number">${esc(record.number)}</h3><p class="ad-unit">${esc(record.unit)}</p><p class="ad-detail">${esc(record.detail)}</p><ul class="ad-facts">${record.facts.map(fact=>`<li>${esc(fact)}</li>`).join('')}</ul>${/^https?:\/\//.test(record.url || '') ? `<a class="ad-profile" href="${esc(record.url)}" target="_blank" rel="noopener noreferrer">View ${esc(record.name)} profile <span aria-hidden="true">↗</span><span class="ad-sr"> (opens in a new tab)</span></a>` : '<p class="ad-overview-note">Scroll to explore the record <span aria-hidden="true">↓</span></p>'}</article>`).join('')}</div>
          </div>
        </div>
        <footer class="ad-footer"><p>${esc(data.historicalStatsNote || 'Ratings, ranks, and solved counts are historical resume figures.')}</p><span class="ad-scroll-note" aria-hidden="true">SCROLL TO SELECT <span>↓</span></span></footer>
      </div></div>
    </section>`;
  };

  window.initAchievementDial = (root = document) => {
    const sections = [...(root.matches?.('[data-achievement-dial]') ? [root] : []), ...root.querySelectorAll('[data-achievement-dial]')];
    const cleanups = sections.map(section => {
      section._adCleanup?.();
      const controller = new AbortController();
      const media = matchMedia('(prefers-reduced-motion: reduce), (max-height: 520px)');
      const source = document.querySelector('[data-hero-watch]');
      const device = section.querySelector('.ad-device');
      const clone = section.querySelector('[data-ad-watch-clone]');
      const records = [...section.querySelectorAll('[data-ad-record]')];
      const specimens = [...section.querySelectorAll('[data-ad-specimen]')];
      const markers = [...section.querySelectorAll('[data-ad-marker]')];
      const sticky = section.querySelector('.ad-sticky');
      const bezel = clone?.querySelector('.hw-bezel');
      const face = clone?.querySelector('.hw-face');
      const dial = bezel?.parentElement;
      // A wrapper preserves every path and original SVG transform exactly.
      if (dial && !dial.parentElement.classList.contains('ad-pop-layer')) {
        const wrapper = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        wrapper.setAttribute('class', 'ad-pop-layer');
        dial.parentElement.insertBefore(wrapper, dial); wrapper.append(dial);
      }
      let frame = 0, visible = true, current = -1, destroyed = false, taken = false;
      let baseTurn = 0, wasOpen = true, startGeometry = null;
      const props = ['--ad-lift','--ad-alien-opacity','--ad-face-opacity','--ad-flash','--ad-progress'];
      const select = index => {
        if (current === index) return;
        current = index;
        [records, specimens, markers].forEach(items => items.forEach((item,i) => item.classList.toggle('is-active', i === index)));
      };
      const release = () => {
        source?.classList.remove('ad-source-hidden');
        section.classList.remove('ad-visible'); taken = false; startGeometry = null;
      };
      const take = (sectionRect, vh) => {
        if (!source || !clone) return;
        const sourceDevice = source.querySelector('.hw-device') || source;
        const rect = sourceDevice.getBoundingClientRect();
        const elapsed = .9 * vh - sectionRect.top;
        startGeometry = {left:rect.left, top:rect.top + elapsed, width:rect.width};
        wasOpen = source.classList.contains('hw-is-open');
        clone.classList.toggle('hw-is-open', wasOpen);
        const sourceBezel = source.querySelector('.hw-bezel');
        const match = (sourceBezel?.style.transform || '').match(/rotate\(([-\d.]+)deg\)/);
        baseTurn = match ? Number(match[1]) : 0;
        const sourcePanels = [...source.querySelectorAll('[data-hw-panel]')];
        clone.querySelectorAll('[data-hw-panel]').forEach((panel,i) => {panel.hidden = sourcePanels[i]?.hidden ?? i !== 0;});
        source.classList.add('ad-source-hidden');
        taken = true;
      };
      const update = () => {
        frame = 0;
        if (destroyed || media.matches) return;
        const rect = section.getBoundingClientRect();
        const vh = window.innerHeight;
        const active = rect.top < .9 * vh && rect.bottom > 0;
        if (!active) { release(); return; }
        if (!taken) take(rect, vh);
        section.classList.add('ad-visible');
        const entry = ease((.9 * vh - rect.top) / (.9 * vh));
        const narrow = window.innerWidth <= 700;
        const width = narrow ? Math.min(vh * 1.03, window.innerWidth * 1.9) : vh * 1.55;
        const target = {width, left: -width * (narrow ? .32 : .24), top: (narrow ? vh * .34 : vh * .5) - width * (705 / 740) / 2};
        const start = startGeometry || target;
        const mix = (a,b) => a + (b-a)*entry;
        const exitOffset = Math.min(0, rect.bottom - vh);
        device.style.width = `${mix(start.width,target.width)}px`;
        device.style.left = `${mix(start.left,target.left)}px`;
        device.style.top = `${mix(start.top,target.top) + exitOffset}px`;
        const progress = clamp(-rect.top / Math.max(1, rect.height - sticky.offsetHeight));
        const turns = [.24,.45,.66].reduce((sum,point) => sum + ease((progress-point)/.075),0);
        select(Math.min(3, Math.floor(turns+.5)));
        const reveal = ease((entry-.38)/.46);
        const lift = ease((entry-.65)/.35) * (1-ease((progress-.875)/.06));
        const flash = ease((progress-.925)/.025) * (1-ease((progress-.96)/.04));
        clone?.classList.toggle('hw-is-open', entry > .45 || wasOpen);
        if (bezel) bezel.style.transform = `rotate(${baseTurn-turns*90}deg)`;
        section.style.setProperty('--ad-lift', `${-lift*22}px`);
        section.style.setProperty('--ad-alien-opacity', reveal.toFixed(4));
        section.style.setProperty('--ad-face-opacity', (1-reveal).toFixed(4));
        section.style.setProperty('--ad-flash', flash.toFixed(4));
        section.style.setProperty('--ad-progress', `${progress}`);
      };
      const schedule = () => { if (!frame && visible && !media.matches && !destroyed) frame = requestAnimationFrame(update); };
      const reset = () => {
        cancelAnimationFrame(frame); frame = 0; release();
        section.classList.toggle('ad-enhanced', !media.matches);
        props.forEach(prop => section.style.removeProperty(prop));
        device.removeAttribute('style'); select(0); schedule();
      };
      const on = (target,event,callback,options={}) => target.addEventListener(event,callback,{...options,signal:controller.signal});
      on(window,'scroll',schedule,{passive:true});
      on(window,'resize',() => {startGeometry=null; taken=false; schedule();},{passive:true});
      on(media,'change',reset);
      on(section,'focusin',event => {
        if (media.matches) return;
        const record = event.target.closest('[data-ad-record]');
        if (!record) return;
        const index = Number(record.dataset.adRecord);
        if (index===current) return;
        const top = scrollY + section.getBoundingClientRect().top;
        const travel = Math.max(1,section.offsetHeight-sticky.offsetHeight);
        select(index); window.scrollTo({top:top+travel*[.12,.36,.57,.79][index],behavior:'instant'}); schedule();
      });
      const observer = new IntersectionObserver(entries => {visible=entries[0].isIntersecting;if(visible)schedule();else release();},{rootMargin:'100% 0px'});
      observer.observe(section);
      const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
      resize?.observe(section); reset();
      const cleanup = () => {
        destroyed=true; controller.abort(); observer.disconnect(); resize?.disconnect(); cancelAnimationFrame(frame); release();
        section.classList.remove('ad-enhanced'); props.forEach(prop=>section.style.removeProperty(prop));
        device.removeAttribute('style'); if(bezel)bezel.style.removeProperty('transform'); select(0); delete section._adCleanup;
      };
      section._adCleanup=cleanup;
      return cleanup;
    });
    return ()=>cleanups.forEach(cleanup=>cleanup());
  };
})();
