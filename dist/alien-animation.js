/* Render the approved game-frame animations at enlarged skill-card size. */
(() => {
 'use strict';
 const sheets = new Map();
 const prepare = spec => {
  const key=JSON.stringify([spec.src,spec.frames,spec.background]);
  if (sheets.has(key)) return sheets.get(key);
  const pending = new Promise((resolve,reject)=>{
   const image = new Image();
   image.onload=()=>{
    try {
     const sheet=document.createElement('canvas');sheet.width=image.naturalWidth;sheet.height=image.naturalHeight;
     const context=sheet.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0);
     if(spec.background){const pixels=context.getImageData(0,0,sheet.width,sheet.height);const bg=spec.background;for(let i=0;i<pixels.data.length;i+=4){if(pixels.data[i]===bg[0]&&pixels.data[i+1]===bg[1]&&pixels.data[i+2]===bg[2])pixels.data[i+3]=0;}context.putImageData(pixels,0,0);}
     const frames=spec.frames.map(([x,y,w,h])=>{
      const pixels=context.getImageData(x,y,w,h).data;let left=w,top=h,right=-1,bottom=-1;
      for(let py=0;py<h;py++)for(let px=0;px<w;px++)if(pixels[(py*w+px)*4+3]>0){left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);}
      return right>=0?[x+left,y+top,right-left+1,bottom-top+1]:[x,y,w,h];
     });resolve({sheet,frames,maxWidth:Math.max(...frames.map(f=>f[2])),maxHeight:Math.max(...frames.map(f=>f[3]))});
    }catch(error){reject(error);}
   };image.onerror=()=>reject(new Error('Unable to load alien sprite: '+spec.src));image.src=spec.src;
  });sheets.set(key,pending);return pending;
 };
 window.startAlienSprites = root => {
  const registry=window.ALIEN_SPRITES||{};const media=matchMedia('(prefers-reduced-motion: reduce)');const instances=[];let stopped=false,animation;
  const draw=(instance,frame)=>{
   const {canvas,prepared}=instance;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,canvas.width,canvas.height);
   const [x,y,w,h]=prepared.frames[frame];const scale=Math.min((canvas.width-20)/prepared.maxWidth,(canvas.height-20)/prepared.maxHeight)*(instance.spec.scale||1);
   const dw=Math.round(w*scale),dh=Math.round(h*scale);ctx.drawImage(prepared.sheet,x,y,w,h,Math.round((canvas.width-dw)/2),Math.round((canvas.height-dh)/2),dw,dh);canvas.dataset.frame=String(frame);
  };
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries){const instance=instances.find(i=>i.canvas===entry.target);if(instance)instance.visible=entry.isIntersecting;}},{rootMargin:'100px'}):null;
  root.querySelectorAll('canvas[data-alien]').forEach(canvas=>{
   const spec=registry[canvas.dataset.alien];if(!spec)return;
   prepare(spec).then(prepared=>{if(stopped)return;const instance={canvas,spec,prepared,visible:true,last:-1,phase:0};instances.push(instance);draw(instance,0);canvas.dataset.ready='true';observer?.observe(canvas);}).catch(error=>{canvas.dataset.error='true';console.error(error);});
  });
  const tick=now=>{if(stopped)return;if(!document.hidden)for(const instance of instances){if(!instance.visible)continue;const index=media.matches?0:Math.floor(now/instance.spec.ms)%instance.prepared.frames.length;if(index!==instance.last){draw(instance,index);instance.last=index;}}animation=requestAnimationFrame(tick);};animation=requestAnimationFrame(tick);
  return ()=>{stopped=true;cancelAnimationFrame(animation);observer?.disconnect();};
 };
})();
