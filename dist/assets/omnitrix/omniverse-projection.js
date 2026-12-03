window.createOmniverseProjection = function (watch) {
  'use strict';
  const duration = 660;
  function track(selector, frames) {
    const effect = new KeyframeEffect(watch.querySelector(selector), frames, {duration, fill: 'both'});
    const animation = new Animation(effect, document.timeline);
    animation.currentTime = 0;
    return animation;
  }

  // Sharing a timeline lets the light, beams and dial retrace their current pose on reversal.
  const dial = track('.projection', [
    {offset: 0, transform: 'scale(.055)', opacity: 0},
    {offset: .15, transform: 'scale(.055)', opacity: 0, easing: 'cubic-bezier(.2,.72,.25,1)'},
    {offset: .77, transform: 'scale(1.143)', opacity: 1, easing: 'ease-in-out'},
    {transform: 'scale(1.12)', opacity: 1}
  ]);
  const beams = track('.projection-rays', [
    {offset: 0, transform: 'scale(.08)', opacity: 0},
    {offset: .1, transform: 'scale(.08)', opacity: 0, easing: 'ease-out'},
    {offset: .73, transform: 'scale(1)', opacity: 1},
    {transform: 'scale(1)', opacity: 1}
  ]);
  const emitter = track('.emitter', [
    {offset: 0, transform: 'scale(.22)', opacity: 0, easing: 'ease-out'},
    {offset: .19, transform: 'scale(1.28)', opacity: 1, easing: 'ease-in-out'},
    {offset: .68, transform: 'scale(1)', opacity: .85},
    {transform: 'scale(1)', opacity: 1}
  ]);

  return {duration, tracks: [dial, beams, emitter], dial};
};
