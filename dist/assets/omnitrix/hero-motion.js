/* Decorative motion only: independent of the Omnitrix dial and alien players. */
(() => {
  'use strict';
  const instances = new WeakMap();

  window.initHeroMotion = function initHeroMotion(root) {
    if (!root || !root.querySelector) return () => {};
    if (instances.has(root)) instances.get(root)();
    const hero = root.querySelector('.bt-watch-hero');
    if (!hero) return () => {};
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const disposers = [];
    let frame = 0;
    let destroyed = false;
    const listen = (target, type, fn) => {
      target.addEventListener(type, fn, { passive: true });
      disposers.push(() => target.removeEventListener(type, fn));
    };
    const art = document.createElement('div');
    art.className = 'hm-decoration';
    art.setAttribute('aria-hidden', 'true');
    art.setAttribute('inert', '');
    // Quiet circuit paths frame the composition; no beams or illuminated halo.
    art.innerHTML = `<svg class="hm-circuit" viewBox="0 0 1200 700" preserveAspectRatio="none" focusable="false" aria-hidden="true">
      <g class="hm-rails" fill="none">
        <path d="M14 138V72L44 42H214M330 42H420L452 74H606M786 42H1158L1186 70V138"/>
        <path d="M14 563V622L44 652H231M358 652H566L598 620H748M876 652H1158L1186 624V563"/>
        <path class="hm-faint" d="M14 231V296M14 400V465M1186 231V296M1186 400V465"/>
      </g>
      <g class="hm-signal" fill="none">
        <path class="hm-flow hm-flow-top" pathLength="100" d="M14 138V72L44 42H214M330 42H420L452 74H606"/>
        <path class="hm-flow hm-flow-bottom" pathLength="100" d="M1186 563V624L1158 652H876M748 620H598L566 652H358"/>
      </g>
      <g class="hm-index" fill="none">
        <path d="M244 38V46M251 38V46M258 38V46M265 38V46M272 38V46M279 38V46"/>
        <path d="M798 648V656M805 648V656M812 648V656M819 648V656M826 648V656M833 648V656"/>
        <path d="M1178 180H1194M1186 172V188M6 520H22M14 512V528"/>
        <rect x="620" y="70" width="7" height="7" transform="rotate(45 623.5 73.5)"/>
      </g>
    </svg>`;
    hero.classList.add('hm-host');
    hero.prepend(art);

    // Progress is tied to viewport position, so reversing the scroll reverses the motion.
    const sections = [...root.querySelectorAll('.pk-main > section:not(.bt-watch-hero), .pk-footer')];
    const targets = [...root.querySelectorAll('.pk-section-title, .pk-inventory h2, .pk-footer h2, .pk-badge, .pk-skill, .pk-timeline-stop, .bt-kit-item, .pk-achievement, .pk-project, .bt-certificate')];
    const active = new Set(targets);
    targets.forEach(el => el.classList.add('hm-scroll-item'));
    sections.forEach(el => el.classList.add('hm-scroll-section'));
    const clamp = n => Math.max(0, Math.min(1, n));
    function measureOpening() {
      const top = hero.getBoundingClientRect().top + window.scrollY;
      root.style.setProperty('--bt-hero-offset', `${Math.max(0, top)}px`);
    }
    measureOpening();
    const openingObserver = 'ResizeObserver' in window ? new ResizeObserver(() => {
      measureOpening();
      schedule();
    }) : null;
    const nav = root.querySelector('.pk-nav');
    if (nav) openingObserver?.observe(nav);
    function render() {
      frame = 0;
      if (destroyed || document.hidden) return;
      const height = window.innerHeight;
      const disabled = reduced.matches;
      const bounds = hero.getBoundingClientRect();
      const exit = disabled ? 0 : clamp(-bounds.top / Math.max(bounds.height, 1));
      hero.style.setProperty('--hm-exit', exit.toFixed(4));
      art.style.setProperty('--hm-scroll-y', `${(exit * 80).toFixed(2)}px`);
      art.style.setProperty('--hm-trace', (5 - exit * 105).toFixed(2));
      active.forEach(el => {
        const box = el.getBoundingClientRect();
        const previous = Number(el.style.getPropertyValue('--hm-reveal') || 1);
        const naturalTop = box.top - (1 - previous) * (window.innerWidth <= 800 ? 32 : 52);
        // Horizontal staggering preserves the existing grid and works at every breakpoint.
        const stagger = Math.min(.12, Math.max(0, box.left / window.innerWidth) * .14);
        const progress = disabled || el.contains(document.activeElement) ? 1 : clamp((height * (.97 - stagger) - naturalTop) / Math.min(260, height * .32));
        const eased = 1 - Math.pow(1 - progress, 3);
        el.style.setProperty('--hm-reveal', eased.toFixed(4));
      });
    }
    function schedule() {
      if (!frame && !destroyed) frame = requestAnimationFrame(render);
    }
    let observer;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) active.add(entry.target);
          else active.delete(entry.target);
        });
        schedule();
      }, { rootMargin: '120px 0px', threshold: 0 });
      targets.forEach(el => observer.observe(el));
    }
    listen(window, 'scroll', schedule);
    listen(window, 'resize', () => { measureOpening(); schedule(); });
    listen(document, 'visibilitychange', schedule);
    listen(root, 'focusin', schedule);
    listen(reduced, 'change', () => {
      targets.forEach(el => active.add(el));
      schedule();
    });
    render();

    function cleanup() {
      destroyed = true;
      disposers.forEach(dispose => dispose());
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      openingObserver?.disconnect();
      root.style.removeProperty('--bt-hero-offset');
      targets.forEach(el => {
        el.classList.remove('hm-scroll-item');
        el.style.removeProperty('--hm-reveal');
      });
      sections.forEach(el => el.classList.remove('hm-scroll-section'));
      hero.style.removeProperty('--hm-exit');
      art.remove();
      hero.classList.remove('hm-host');
      instances.delete(root);
    }
    instances.set(root, cleanup);
    return cleanup;
  };
})();
