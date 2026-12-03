(() => {
  'use strict';
  window.renderHeroWatch3D=()=>`<section class="hero-watch hw-3d" data-hero-watch-3d aria-label="Omnitrix profile"><div class="hw-device"><div class="hw-3d-surface"><canvas class="hw-3d-canvas" aria-hidden="true"></canvas></div><button class="hw-dial-next" type="button" aria-label="Show next profile on the Omnitrix dial" title="Next profile"></button><p class="hw-3d-status" role="status">Aryan Kumar · Python Developer</p></div><span class="hw-sr" data-profile-description>Aryan Kumar · Python Developer</span></section>`;
  window.initHeroWatch3D=(root=document)=>{
    const cleanups=[...root.querySelectorAll('[data-hero-watch-3d]')].map(watch=>{
      watch._hw3dCleanup?.();
      const controller=new AbortController(),media=matchMedia('(prefers-reduced-motion: reduce)');
      const home=watch.querySelector('.hw-device'),surface=watch.querySelector('.hw-3d-surface'),canvas=surface.querySelector('canvas');
      const heroSection=watch.closest('.bt-watch-hero');heroSection?.classList.add('hw-shared-hero');surface.dataset.owner='hero';canvas.dataset.owner='hero';canvas.dataset.watchOwner='hero';
      let viewer,destroyed=false,visible=true,index=0,interval,changing=false,drawVersion=0,resolveReady;
      const slideDuration=2000;
      const slides=[
        {label:'Aryan Kumar',portrait:true},
        {label:'Origin · Agartala, Tripura, India',eyebrow:'ORIGIN',title:'Agartala',lines:['Tripura, India']},
        {label:'Education · NIT Agartala · B.Tech in Mechanical Engineering · August 2023–present',eyebrow:'EDUCATION',title:'NIT Agartala',lines:['B.Tech in Mechanical','Engineering','August 2023–present']},
        {label:'Mission focus · APIs, Retrieval, Data analysis',eyebrow:'MISSION FOCUS',title:'APIs · Retrieval',lines:['Data analysis']}
      ];
      const portrait=new Image();
      const draw=()=>{
        if(!viewer||destroyed||shared.owner==='achievement')return;
        const version=++drawVersion,slide=slides[index],c=viewer.alienCanvas.getContext('2d');viewer.profileMode=true;
        c.clearRect(0,0,512,512);c.fillStyle='#10200d';c.textAlign='center';c.textBaseline='middle';
        if(slide.portrait){
          const paint=()=>{if(destroyed||version!==drawVersion||!viewer.profileMode)return;c.save();c.beginPath();const side=Math.min(portrait.naturalWidth,portrait.naturalHeight);c.arc(256,256,200,0,Math.PI*2);c.clip();const w=488*portrait.naturalWidth/side,h=488*portrait.naturalHeight/side;c.drawImage(portrait,256-w/2,256-h/2,w,h);c.restore();viewer.alienTexture.needsUpdate=true;};
          if(portrait.complete&&portrait.naturalWidth)paint();else portrait.onload=paint;
        }else{
          c.font='700 25px Arial';c.fillText(slide.eyebrow,256,slide.lines.length>1?139:171);
          c.font='700 49px Arial';c.fillText(slide.title,256,slide.lines.length>1?207:248,452);
          c.font='500 31px Arial';slide.lines.forEach((line,i)=>c.fillText(line,256,(slide.lines.length>1?268:315)+i*47,425));
        }
        viewer.alienTexture.needsUpdate=true;watch.querySelector('[data-profile-description]').textContent=slide.label;
        watch.dataset.profile=String(index);canvas.dataset.profile=String(index);
      };
      const shared={
        watch,home,surface,canvas,owner:'hero',heroPose:{yaw:0,pitch:0,zoom:1.70},
        ready:new Promise(resolve=>resolveReady=resolve),
        get viewer(){return viewer;},get destroyed(){return destroyed;},
        drawProfile:draw,
        claim(owner){
          if(destroyed||shared.owner===owner)return;
          changing=false;drawVersion++;shared.owner=owner;watch.dataset.watchOwner=owner;surface.dataset.owner=owner;canvas.dataset.owner=owner;canvas.dataset.watchOwner=owner;
          if(viewer){
            // Four identical bezel quadrants: retain the visible angle while
            // discarding accumulated revolutions before changing owners.
            viewer.shutterMotion=null;
            const quadrant=Math.PI/2;
            viewer.turn=((viewer.turn+quadrant/2)%quadrant+quadrant)%quadrant-quadrant/2;
            viewer.turnTarget=0;
          }
          if(viewer&&owner!=='achievement'){viewer.profileMode=true;viewer.alien.scale.set(2.60/3.46,2.60/3.46,1);viewer.alien.position.z=.558;draw();}
          if(viewer&&owner==='achievement'){viewer.profileMode=false;viewer.alien.scale.setScalar(1);viewer.alien.position.z=.479;viewer.drawAlien();}
        },
        restore(){
          if(destroyed)return;
          const returning=shared.owner!=='hero';shared.claim('hero');shared.placeHero();
          if(viewer){Object.assign(viewer,shared.heroPose);viewer.view='hero';viewer.state='selecting';if(returning){viewer.openTarget=1;viewer.turnTarget=0;schedule();}viewer.raiseTarget=.10;viewer.resize();viewer.setActive(visible&&!document.hidden);}
        },
        placeHero(){
          const r=home.getBoundingClientRect();
          Object.assign(surface.style,{left:`${r.left}px`,top:`${r.top}px`,width:`${r.width}px`,height:`${r.height}px`,visibility:'visible'});
        }
      };
      watch._heroWatch3D=shared;window.heroWatch3D=shared;
      portrait.src=window.PORTFOLIO?.photo||'/assets/avatar.svg';
      const schedule=()=>{clearTimeout(interval);if(!destroyed)interval=setTimeout(()=>advance(false),slideDuration);};
      const advance=(manual=false)=>{
        if(!viewer||shared.owner!=='hero'||!visible||document.hidden||changing){schedule();return;}
        if(media.matches&&!manual){schedule();return;}
        clearTimeout(interval);changing=true;
        const finish=()=>{changing=false;schedule();};
        const reveal=()=>{
          if(destroyed||shared.owner!=='hero')return;
          index=(index+1)%slides.length;draw();
          if(media.matches){viewer.scrubOpening(1);finish();}
          else viewer.animateOpening(1,finish);
        };
        if(media.matches){reveal();return;}
        viewer.turnTarget+=Math.PI/2;
        viewer.animateOpening(0,reveal);
      };
      const on=(target,event,fn)=>target.addEventListener(event,fn,{signal:controller.signal});
      on(watch.querySelector('.hw-dial-next'),'click',()=>advance(true));
      const resetCursor=()=>{if(viewer){viewer.cursorYawTarget=0;viewer.cursorPitchTarget=0;}};
      on(heroSection||watch,'pointermove',event=>{
        if(!viewer||shared.owner!=='hero'||media.matches||event.pointerType==='touch')return;
        const rect=home.getBoundingClientRect(),clamp=value=>Math.max(-1,Math.min(1,value));
        viewer.cursorYawTarget=clamp((event.clientX-rect.left-rect.width/2)/(rect.width*.75))*.12;
        viewer.cursorPitchTarget=-clamp((event.clientY-rect.top-rect.height/2)/(rect.height*.75))*.09;
      });
      on(heroSection||watch,'pointerleave',resetCursor);
      on(window,'blur',resetCursor);
      on(media,'change',resetCursor);

      const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(shared.owner==='hero')viewer?.setActive(visible&&!document.hidden);},{threshold:.05});observer.observe(watch);
      on(document,'visibilitychange',()=>{if(shared.owner==='hero')viewer?.setActive(visible&&!document.hidden);});
      on(window,'scroll',()=>{if(shared.owner==='hero'&&(media.matches||innerHeight<=520))shared.placeHero();});
      on(window,'resize',()=>{if(shared.owner==='hero')shared.placeHero();});
      import('/assets/omnitrix/current-watch-3d.js?v=archive-clean-v28').then(({CurrentOmnitrix3D})=>{
        if(destroyed){resolveReady(null);return;}
        // Keep the same composited layer and backing buffer for its entire life.
        // Reparenting or reallocating a WebGL canvas mid-scroll can expose blank frames.
        document.body.append(surface);surface.classList.add('hw-3d-transit');shared.placeHero();
        viewer=new CurrentOmnitrix3D(canvas,{scrollDriven:true});
        const bufferWidth=Math.round(Math.max(home.clientWidth,innerWidth*.82)),bufferHeight=Math.round(Math.max(home.clientHeight,innerHeight));
        viewer.renderer.setSize(bufferWidth,bufferHeight,false);viewer.bufferWidth=bufferWidth;viewer.bufferHeight=bufferHeight;viewer.resizeLocked=true;viewer.resize();
        viewer.profileMode=true;viewer.state='selecting';viewer.scrubOpening(1);viewer.raiseTarget=.10;
        Object.assign(viewer,shared.heroPose);viewer.view='hero';
        viewer.alien.scale.set(2.60/3.46,2.60/3.46,1);viewer.alien.position.z=.558;draw();viewer.setActive(visible&&!document.hidden);
        watch.classList.add('hw-3d-ready');surface.classList.add('is-ready');schedule();resolveReady(shared);
      }).catch(error=>{viewer?.dispose();viewer=null;watch.classList.add('hw-3d-failed');resolveReady(null);console.warn('Hero watch unavailable',error);});
      const cleanup=()=>{if(destroyed)return;destroyed=true;drawVersion++;controller.abort();observer.disconnect();clearTimeout(interval);viewer?.dispose();surface.remove();heroSection?.classList.remove('hw-shared-hero');resolveReady(null);if(window.heroWatch3D===shared)delete window.heroWatch3D;delete watch._heroWatch3D;delete watch._hw3dCleanup;};
      watch._hw3dCleanup=cleanup;return cleanup;
    });
    return()=>cleanups.forEach(fn=>fn());
  };
})();
