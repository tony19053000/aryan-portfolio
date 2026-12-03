(() => {
  'use strict';
  let instance = 0;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  window.renderAchievementDial = (data = window.PORTFOLIO || {}) => {
    const id = `achievement-dial-${++instance}`;
    const stats = data.competitiveProgramming || [];
    const lc = stats.find(item => item.platform === 'LeetCode') || {};
    const cc = stats.find(item => item.platform === 'CodeChef') || {};
    const cf = stats.find(item => item.platform === 'Codeforces') || {};
    const records = [
      {name:'Competitive programming', number:'800+', unit:'DSA problems solved', detail:'LeetCode · CodeChef · Codeforces', facts:[]},
      {name:'LeetCode', number:lc.solved || '300+', unit:'problems solved', detail:'', facts:[], url:lc.url},
      {name:'CodeChef', number:cc.rank || '3-Star', unit:`${cc.rating || '1780+'} rating`, detail:'Global rank 31 · Division 4, Round 187', facts:[`${cc.solved || '300+'} problems solved`], url:cc.url},
      {name:'Codeforces', number:cf.rank || 'Pupil', unit:`${cf.rating || '1340+'} rating`, detail:'Global rank 1,368 · Round 1028', facts:[`${cf.solved || '200+'} problems solved`], url:cf.url}
    ];
    return `<section id="pk-records" class="achievement-dial" data-achievement-dial aria-labelledby="${id}-heading">
      <div class="ad-sticky"><div class="ad-device" aria-hidden="true"><p class="ad-model-fallback">Achievement archive</p></div><div class="ad-flash" aria-hidden="true"></div><div class="ad-scene">
        <header class="ad-heading"><h2 id="${id}-heading">Achievement <span>archive.</span></h2></header>
        <div class="ad-composition">
          <div class="ad-readout">
            <div class="ad-records">${records.map((record,index) => `<article class="ad-record${index ? '' : ' is-active'}" data-ad-record="${index}" aria-label="${esc(record.name)}"><p class="ad-platform">${esc(record.name)}</p><h3 class="ad-number">${esc(record.number)}</h3><p class="ad-unit">${esc(record.unit)}</p>${record.detail ? `<p class="ad-detail">${esc(record.detail)}</p>` : ''}${record.facts.length ? `<ul class="ad-facts">${record.facts.map(fact=>`<li>${esc(fact)}</li>`).join('')}</ul>` : ''}${/^https?:\/\//.test(record.url || '') ? `<a class="ad-profile" href="${esc(record.url)}" target="_blank" rel="noopener noreferrer">View ${esc(record.name)} profile <span aria-hidden="true">↗</span><span class="ad-sr"> (opens in a new tab)</span></a>` : ''}</article>`).join('')}</div>
          </div>
        </div>
      </div></div>
    </section>`;
  };

  window.initAchievementDial = (root = document) => {
    const sections = [...(root.matches?.('[data-achievement-dial]') ? [root] : []), ...root.querySelectorAll('[data-achievement-dial]')];
    const cleanups = sections.map(section => {
      section._adCleanup?.();
      const controller = new AbortController();
      const media = matchMedia('(prefers-reduced-motion: reduce), (max-height: 520px)');
      const records = [...section.querySelectorAll('[data-ad-record]')];
      const markers = [...section.querySelectorAll('[data-ad-marker]')];
      const sticky = section.querySelector('.ad-sticky');
      const device=section.querySelector('.ad-device');
      const flashLayer=section.querySelector('.ad-flash');
      flashLayer.classList.add('ad-transition-flash');
      document.body.append(flashLayer);
      let lastScroll=window.scrollY,scrollDirection=0,previousProgress=0,activationArmed=true,activationPlayed=false,transitioning=false,activationFrame=0,activationFade,holdTimer,scrollLocked=false,lockedY=0;
      const skills=root.querySelector('#pk-skills')?.closest('section');
      const cancelActivation=()=>{
        cancelAnimationFrame(activationFrame);clearTimeout(holdTimer);activationFade?.cancel();activationFade=null;transitioning=false;
        scrollLocked=false;section.dataset.scrollLock='false';flashLayer.dataset.phase='idle';
      };
      const activateSkills=()=>{
        if(!skills||transitioning||activationPlayed)return;
        activationArmed=false;activationPlayed=true;transitioning=true;scrollLocked=true;lockedY=window.scrollY;
        section.dataset.scrollLock='true';flashLayer.dataset.phase='glow';
        flashLayer.style.opacity='1';flashLayer.dataset.active='true';
        // Paint an opaque frame before moving the document underneath it.
        activationFrame=requestAnimationFrame(()=>{
          activationFrame=requestAnimationFrame(()=>{
            if(destroyed||!transitioning)return;
            lockedY=skills.getBoundingClientRect().top+window.scrollY;
            window.scrollTo({top:lockedY,behavior:'instant'});
            activationFade=flashLayer.animate([{opacity:1,offset:0},{opacity:1,offset:.25},{opacity:0,offset:1}],{duration:650,fill:'forwards'});
            activationFade.onfinish=()=>{
              activationFade.cancel();activationFade=null;clearFlash();
              flashLayer.dataset.phase='hold';
              // Briefly hold the complete grid on the first transition only.
              holdTimer=setTimeout(()=>{cancelActivation();schedule();},750);
            };
          });
        });
      };
      const clearFlash=()=>{flashLayer.style.opacity='0';flashLayer.dataset.active='false';};
      clearFlash();
      const hero=root.querySelector('[data-hero-watch-3d]')?._heroWatch3D;
      let shared,viewer,destroyed=false,failed=false,frame=0,current=-1,progress=0;
      const select = index => {
        if(current===index)return;
        current=index;
        records.forEach((record,i)=>{record.classList.toggle('is-active',i===index);record.inert=!media.matches&&!failed&&i!==index;});
        markers.forEach((marker,i)=>marker.classList.toggle('is-active',i===index));
        section.dataset.record=String(index);
      };
      const update = () => {
        frame=0;if(destroyed||media.matches||failed)return;
        const rect=section.getBoundingClientRect();
        // Let the moving watch clear the title before revealing the archive.
        const headingReveal=ease((innerHeight*.20-rect.top)/(innerHeight*.20));
        section.style.setProperty('--ad-heading-reveal',String(headingReveal));
        const rawProgress=-rect.top/Math.max(1,rect.height-sticky.offsetHeight);
        const scrollDelta=window.scrollY-lastScroll;
        if(Math.abs(scrollDelta)>.5)scrollDirection=Math.sign(scrollDelta);
        lastScroll=window.scrollY;
        progress=clamp(rawProgress);
        const index=Math.min(3,Math.floor(clamp((progress-.10)/.76)*4));
        select(index);
        if(viewer&&!shared.destroyed){
          const scroll=window.scrollY,entryEnd=rect.top+scroll;
          if(scroll<=0){shared.restore();}
          else if(rect.top>0){
            // Both ends use document geometry: the source placeholder stays in
            // the hero while this exact canvas travels to the pinned stage.
            const source=shared.home.getBoundingClientRect(),target=device.getBoundingClientRect(),stage=sticky.getBoundingClientRect();
            const t=ease(scroll/Math.max(1,entryEnd)),mix=(a,b)=>a+(b-a)*t;
            shared.claim('transition');
            Object.assign(shared.surface.style,{
              left:`${mix(source.left,target.left)}px`,top:`${mix(source.top+scroll,target.top-stage.top)}px`,
              width:`${mix(source.width,target.width)}px`,height:`${mix(source.height,target.height)}px`,visibility:'visible'
            });
            viewer.yaw=mix(shared.heroPose.yaw,-.32);viewer.pitch=mix(shared.heroPose.pitch,-.22);viewer.zoom=mix(shared.heroPose.zoom,1.20);viewer.view='scroll';
            viewer.openTarget=1-ease((t-.55)/.45);viewer.raiseTarget=.10*(1-t);viewer.turnTarget=0;
            viewer.resize();viewer.setActive(!document.hidden);
          }else{
            shared.claim('achievement');
            const target=device.getBoundingClientRect();
            Object.assign(shared.surface.style,{left:`${target.left}px`,top:`${target.top}px`,width:`${target.width}px`,height:`${target.height}px`,visibility:rect.bottom>0?'visible':'hidden'});
            viewer.resize();viewer.setScrollProgress(progress);
            viewer.setActive(rect.bottom>0&&!document.hidden);
          }
        }
        if(rawProgress<.85&&!activationPlayed)activationArmed=true;
        if(!transitioning){
          const flash=activationArmed&&scrollDirection>0 ? ease((rawProgress-.89)/.10) : 0;
          flashLayer.style.opacity=flash.toFixed(3);
          flashLayer.dataset.active=String(flash>.001);
          if(activationArmed&&scrollDirection>0&&previousProgress<.99&&rawProgress>=.99)activateSkills();
        }
        previousProgress=rawProgress;
        section.style.setProperty('--ad-flash','0');
        section.style.setProperty('--ad-progress',progress.toFixed(4));
      };
      const schedule=()=>{if(!frame&&!media.matches&&!destroyed&&!failed)frame=requestAnimationFrame(update);};
      const reset=()=>{
        section.classList.toggle('ad-enhanced',!media.matches&&!failed);
        current=-1;records.forEach(record=>record.inert=false);
        if(media.matches||failed){cancelActivation();clearFlash();shared?.restore();section.style.setProperty('--ad-flash','0');section.style.setProperty('--ad-heading-reveal','1');select(0);}
        else schedule();
      };
      const on=(target,event,fn)=>target.addEventListener(event,fn,{passive:true,signal:controller.signal});
      on(window,'scroll',()=>{
        if(scrollLocked&&Math.abs(window.scrollY-lockedY)>.5){window.scrollTo({top:lockedY,behavior:'instant'});return;}
        if(!scrollLocked&&window.scrollY<lastScroll-.5){cancelActivation();clearFlash();}
        schedule();
      });
      const blockScroll=event=>{if(scrollLocked&&!event.ctrlKey&&!event.metaKey)event.preventDefault();};
      window.addEventListener('wheel',blockScroll,{passive:false,signal:controller.signal});
      window.addEventListener('touchmove',blockScroll,{passive:false,signal:controller.signal});
      window.addEventListener('keydown',event=>{
        if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)&&!event.target.closest?.('input,textarea,select,[contenteditable="true"]'))blockScroll(event);
      },{signal:controller.signal});
      on(window,'resize',()=>{if(scrollLocked&&skills){lockedY=skills.getBoundingClientRect().top+window.scrollY;window.scrollTo({top:lockedY,behavior:'instant'});}schedule();});on(media,'change',reset);on(document,'visibilitychange',schedule);
      const observer=new ResizeObserver(schedule);observer.observe(section);if(hero)observer.observe(hero.home);
      reset();
      // The hero is the sole renderer owner. No second WebGL context is created.
      Promise.resolve(hero?.ready).then(ready=>{
        if(destroyed)return;
        if(!ready||ready.destroyed){failed=true;section.classList.add('ad-model-unavailable');reset();return;}
        shared=ready;viewer=ready.viewer;section.classList.add('ad-model-ready');schedule();
      });
      const cleanup=()=>{if(destroyed)return;destroyed=true;controller.abort();observer.disconnect();cancelAnimationFrame(frame);cancelActivation();flashLayer.remove();shared?.restore();delete section._adCleanup;};
      section._adCleanup=cleanup;return cleanup;
    });
    return()=>cleanups.forEach(fn=>fn());
  };
})();
