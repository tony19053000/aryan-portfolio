(() => {
  'use strict';
  const {mount, pitch, names} = window.OmniverseRing;
  const rotor = document.querySelector('#rotor');
  const watch = document.querySelector('.watch');
  const toggle = document.querySelector('#toggle');
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const selection = document.querySelector('#selection');
  let position = 0;
  let open = false;

  const {duration, tracks, dial} = window.createOmniverseProjection(watch);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setProjection(value) {
    open = value;
    for (const animation of tracks) {
      if (reducedMotion.matches) {
        animation.pause();
        animation.currentTime = open ? duration : 0;
      } else {
        animation.updatePlaybackRate(open ? 1 : -1.45);
        animation.play();
      }
    }
    watch.toggleAttribute('data-projected', open && (reducedMotion.matches || dial.currentTime >= duration));
    render();
  }

  dial.onfinish = () => watch.toggleAttribute('data-projected', open && dial.currentTime >= duration);
  reducedMotion.addEventListener('change', () => setProjection(open));

  const sectors = mount(rotor);
  sectors.forEach((sector, index) => {
    sector.addEventListener('click', () => {
      if (!open) return;
      const forward = (index - selectedIndex() + names.length) % names.length;
      rotate(forward === 0 ? 1 : forward > names.length / 2 ? forward - names.length : forward);
    });
  });

  function selectedIndex() {
    return ((position % names.length) + names.length) % names.length;
  }

  function render() {
    const index = selectedIndex();
    rotor.style.transform = 'rotate(' + (-position * pitch) + 'deg)';
    sectors.forEach((sector, i) => sector.classList.toggle('selected', i === index));
    toggle.textContent = open ? 'Retract selector' : 'Open selector';
    toggle.setAttribute('aria-expanded', String(open));
    previous.disabled = next.disabled = !open;
    selection.textContent = open ? names[index] : '';
  }

  function rotate(steps) {
    if (!open) return;
    position += steps;
    render();
  }

  function toggleProjection() {
    setProjection(!open);
  }

  document.querySelector('#face-hit').addEventListener('click', toggleProjection);
  toggle.addEventListener('click', toggleProjection);
  previous.addEventListener('click', () => rotate(-1));
  next.addEventListener('click', () => rotate(1));
  document.addEventListener('keydown', event => {
    if (!open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      rotate(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'Escape') {
      toggleProjection();
      toggle.focus();
    }
  });

  setProjection(true);
})();
