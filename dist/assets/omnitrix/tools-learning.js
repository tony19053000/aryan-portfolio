(() => {
  'use strict';
  window.renderArchiveWatch = () => `<svg class="bt-archive-watch" viewBox="-32 8 424 612" aria-hidden="true">
          <defs>
            <linearGradient id="bt-archive-plasma" x1="0" y1="1" x2=".85" y2="0" gradientUnits="objectBoundingBox">
              <stop stop-color="#80f523" stop-opacity=".67"/><stop offset=".46" stop-color="#a3ff24" stop-opacity=".83"/><stop offset="1" stop-color="#c1ff3b" stop-opacity=".93"/>
            </linearGradient>
            <radialGradient id="bt-archive-projection-light">
              <stop stop-color="#d9ffad" stop-opacity=".4"/>
              <stop offset=".25" stop-color="#a9ff5c" stop-opacity=".2"/>
              <stop offset="1" stop-color="#83ff35" stop-opacity="0"/>
            </radialGradient>
            <filter id="bt-archive-bloom" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
            <filter id="bt-archive-head-glow" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur in="SourceGraphic" stdDeviation="2.4"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <image href="/assets/omnitrix/omniverse-band-2d.svg?v=full-strap-4" x="12" y="8" width="336" height="612" transform="translate(21.6 36.72) scale(.88)"/>
          <g transform="translate(180 306)">
            <circle class="emitter" r="53" fill="url(#bt-archive-projection-light)" pointer-events="none"/>
            <g class="projection-rays" pointer-events="none">
              <g fill="#b6ff6b" filter="url(#bt-archive-bloom)">
                <path d="M-4 0 -109 -85 -85 -109 4 0Z"/>
                <path d="M-4 0 85 -109 109 -85 4 0Z"/>
                <path d="M-4 0 -109 85 -85 109 4 0Z"/>
                <path d="M-4 0 85 109 109 85 4 0Z"/>
              </g>
            </g>
            <g class="projection">
              <g>
                <g class="projection-depth" fill="none" pointer-events="none">
                  <circle r="192" stroke="#85ed32" stroke-width="4"/>
                  <circle r="124" stroke="#abff55" stroke-width="3"/>
                </g>
                <g fill="none" stroke="#c4ff48" filter="url(#bt-archive-bloom)" pointer-events="none">
                  <circle r="192" stroke-width="6"/><circle r="124" stroke-width="5"/>
                </g>
                <circle r="158" fill="none" stroke="url(#bt-archive-plasma)" stroke-width="68" pointer-events="none"/>
                <g class="bt-archive-rotor"></g>
                <g fill="none" stroke="#edffab" pointer-events="none">
                  <circle r="192" stroke-width="2.2"/><circle r="124" stroke-width="2"/>
                </g>
              </g>
            </g>
          </g>
        </svg>`;

  window.initToolsLearning = root => {
    const section = root.querySelector('.bt-tools-learning');
    const rotor = section.querySelector('.bt-archive-rotor');
    const sectors = window.OmniverseRing.mount(rotor);
    const files = [...section.querySelectorAll('.bt-archive-roll li')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    let step = 0;
    const watch = section.querySelector('.bt-archive-watch');
    const {duration, tracks, dial} = window.createOmniverseProjection(watch);
    let inView = false;
    let entranceTimer;
    let cycleTimer;
    let phase;
    let entranceStarted = false;
    let firstRotation = true;
    section.querySelectorAll('.bt-kit-item').forEach((item, index) => {
      item.style.setProperty('--entry-delay', `${index * 34}ms`);
    });

    function render() {
      const selected = (sectors.length - step % sectors.length) % sectors.length;
      rotor.style.transform = `rotate(${step * window.OmniverseRing.pitch}deg)`;
      sectors.forEach((sector, index) => sector.classList.toggle('selected', index === selected));
      files.forEach((file, index) => {
        const offset = (index - step % files.length + files.length) % files.length;
        if (offset === 0) file.dataset.slot = 'current';
        else if (offset === 1) file.dataset.slot = 'above';
        else if (offset === files.length - 1) file.dataset.slot = 'below';
        else file.dataset.slot = 'hidden';
      });
    }

    function scheduleCycle() {
      clearTimeout(cycleTimer);
      if (phase !== 'open' || !inView || document.hidden || motion.matches || files.length < 2) return;
      cycleTimer = setTimeout(() => {
        firstRotation = false;
        step++;
        render();
        scheduleCycle();
      }, firstRotation ? 350 : 2000);
    }

    function synchronize() {
      if (motion.matches) {
        clearTimeout(entranceTimer);
        clearTimeout(cycleTimer);
        entranceStarted = true;
        phase = section.dataset.entrance = 'static';
        section.classList.remove('bt-archive-cycling');
        tracks.forEach(track => { track.pause(); track.currentTime = duration; });
        render();
        return;
      }
      section.classList.toggle('bt-archive-cycling', files.length > 1);
      if (entranceStarted) {
        if (phase === 'static') phase = section.dataset.entrance = 'open';
        scheduleCycle();
        return;
      }
      if (!inView || document.hidden) {
        phase = section.dataset.entrance = 'dormant';
        return;
      }
      entranceStarted = true;
      phase = section.dataset.entrance = 'entering';
      entranceTimer = setTimeout(() => {
        if (phase !== 'entering') return;
        if (dial.currentTime >= duration) return reveal();
        tracks.forEach(track => { track.updatePlaybackRate(1); track.play(); });
      }, 60);
    }

    function reveal() {
      if (phase !== 'entering' || dial.currentTime < duration) return;
      phase = section.dataset.entrance = 'open';
      scheduleCycle();
    }

    dial.onfinish = reveal;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      if (entry.intersectionRatio >= .12) inView = true;
      else if (entry.intersectionRatio <= .05) inView = false;
      synchronize();
    }, {threshold: [0, .05, .12]});
    observer.observe(section);
    document.addEventListener('visibilitychange', synchronize, {signal: controller.signal});
    motion.addEventListener('change', synchronize, {signal: controller.signal});
    render();
    synchronize();
    return () => {
      observer.disconnect();
      controller.abort();
      clearTimeout(entranceTimer);
      clearTimeout(cycleTimer);
      dial.onfinish = null;
      tracks.forEach(track => track.cancel());
      delete section.dataset.entrance;
      section.classList.remove('bt-archive-cycling');
      rotor.replaceChildren();
    };
  };
})();
