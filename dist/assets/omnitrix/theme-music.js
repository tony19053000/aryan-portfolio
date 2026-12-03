(() => {
  'use strict';
  const players = new WeakMap();
  window.revealBen10MusicControl = root => players.get(root)?.showControl();
  window.initBen10Music = (root, {loading = false} = {}) => {
    if (players.has(root)) return players.get(root);
    const events = new AbortController();
    // Use the browser's native media player for reliable desktop and embedded playback.
    const audio = document.createElement('audio');
    audio.src = '/assets/audio/ben10-guitar-intro-loop-loud.mp3';
    audio.preload = 'auto';audio.volume = 1;audio.muted = false;
    audio.hidden = true;audio.setAttribute('playsinline','');
    let enabled = true, disposed = false, blocked = false;
    const control = document.createElement('button');
    control.type = 'button';control.className = 'bt-theme-sound';
    control.hidden = loading;control.disabled = loading;
    control.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 17V6l11-2v11M9 9l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/><path class="sound-muted-slash" d="M4 3l17 18"/></svg><span></span>';
    document.body.append(audio,control);
    const update = () => {
      const playing = !audio.paused && !audio.muted;
      control.dataset.playing = String(playing);
      control.setAttribute('aria-label',playing ? 'Mute Ben 10 theme music' : 'Play Ben 10 theme music');
      control.setAttribute('aria-pressed',String(playing));
      control.title = playing ? 'Mute music' : 'Play music';
      control.querySelector('span').textContent = playing ? 'MUTE MUSIC' : blocked ? 'TAP TO PLAY MUSIC' : 'PLAY MUSIC';
    };
    const play = () => {
      if (!enabled || document.hidden || disposed) return;
      audio.volume = 1;audio.muted = false;
      audio.play().then(()=>{blocked=false;update()}).catch(()=>{if(!disposed){blocked=true;update()}});
    };
    const unlock = event => {if (!control.contains(event.target) && audio.paused) play()};
    document.addEventListener('pointerdown',unlock,{signal:events.signal});
    document.addEventListener('keydown',unlock,{signal:events.signal});
    control.addEventListener('click',()=>{
      if (control.hidden || control.disabled) return;
      enabled = audio.paused;
      if (enabled) play();else audio.pause();
      update();
    },{signal:events.signal});
    // Play the opening only once; subsequent passes repeat the prepared theme phrase.
    audio.addEventListener('ended',()=>{audio.currentTime=7.111;play()},{signal:events.signal});
    audio.addEventListener('playing',()=>{blocked=false;update()},{signal:events.signal});
    audio.addEventListener('pause',update,{signal:events.signal});
    audio.addEventListener('error',()=>{control.querySelector('span').textContent='RETRY MUSIC';blocked=true},{signal:events.signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();else play()},{signal:events.signal});
    const cleanup=()=>{disposed=true;events.abort();audio.pause();audio.removeAttribute('src');audio.load();audio.remove();control.remove();players.delete(root)};
    cleanup.showControl = () => {if (!disposed) {control.hidden=false;control.disabled=false}};
    players.set(root,cleanup);
    window.addEventListener('pagehide',cleanup,{once:true,signal:events.signal});
    update();play();
    return cleanup;
  };
})();
