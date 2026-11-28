/* Render the approved game-frame animations at enlarged skill-card size. */
(() => {
 'use strict';
 const sheets = new Map();
 const prepare = spec => {
  const key=JSON.stringify([spec.src,spec.frames,spec.background,spec.backgroundTolerance,spec.backgroundMode,spec.armMotion]);
  if (sheets.has(key)) return sheets.get(key);
  const pending = new Promise((resolve,reject)=>{
   const image = new Image();
   image.onload=()=>{
    try {
     const sheet=document.createElement('canvas');sheet.width=image.naturalWidth;sheet.height=image.naturalHeight;
     const context=sheet.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0);
     if(spec.background&&spec.backgroundMode!=='edge'){const pixels=context.getImageData(0,0,sheet.width,sheet.height);const bg=spec.background;for(let i=0;i<pixels.data.length;i+=4){const tolerance=spec.backgroundTolerance||0;if(Math.abs(pixels.data[i]-bg[0])<=tolerance&&Math.abs(pixels.data[i+1]-bg[1])<=tolerance&&Math.abs(pixels.data[i+2]-bg[2])<=tolerance)pixels.data[i+3]=0;}context.putImageData(pixels,0,0);}
     const frames=spec.frames.map(([x,y,w,h])=>{
      const framePixels=context.getImageData(x,y,w,h);const pixels=framePixels.data;
      if(spec.backgroundMode==='edge'){
       // Clear only background reachable from the cell edge, preserving white costume details.
       const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;const bg=spec.background,tolerance=spec.backgroundTolerance||0;
       const add=(px,py)=>{const n=py*w+px;if(seen[n])return;seen[n]=1;const i=n*4;if(pixels[i+3]===0||(Math.abs(pixels[i]-bg[0])<=tolerance&&Math.abs(pixels[i+1]-bg[1])<=tolerance&&Math.abs(pixels[i+2]-bg[2])<=tolerance)){pixels[i+3]=0;queue[tail++]=n;}};
       for(let px=0;px<w;px++){add(px,0);add(px,h-1);}for(let py=0;py<h;py++){add(0,py);add(w-1,py);}
       while(head<tail){const n=queue[head++],px=n%w,py=Math.floor(n/w);if(px>0)add(px-1,py);if(px+1<w)add(px+1,py);if(py>0)add(px,py-1);if(py+1<h)add(px,py+1);}
       context.putImageData(framePixels,x,y);
      }
      let left=w,top=h,right=-1,bottom=-1;
      for(let py=0;py<h;py++)for(let px=0;px<w;px++)if(pixels[(py*w+px)*4+3]>0){left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);}
      return right>=0?[x+left,y+top,right-left+1,bottom-top+1]:[x,y,w,h];
     });
     let armRig;
     if(spec.armMotion){
      // Independent arm layers keep the approved classic drawing intact.
      const [sx,sy,sw,sh]=frames[0];
      const body=document.createElement('canvas');body.width=sw;body.height=sh;const bc=body.getContext('2d');bc.drawImage(sheet,sx,sy,sw,sh,0,0,sw,sh);
      const regions=[
       {pivot:[115,230],points:[[88,204],[157,234],[126,331],[105,387],[120,431],[120,466],[89,482],[50,465],[42,417],[31,315],[33,215]],direction:-1,amount:.13},
       {pivot:[393,230],points:[[377,208],[427,215],[474,280],[495,402],[492,474],[461,490],[428,472],[420,406],[395,330],[360,275]],direction:1,amount:.13},
       {pivot:[187,294],points:[[160,270],[208,284],[209,337],[190,410],[206,454],[197,505],[163,512],[139,488],[134,446],[145,375]],direction:-1,amount:.20},
       {pivot:[357,303],points:[[326,284],[371,278],[394,357],[382,408],[388,466],[365,511],[330,509],[313,481],[325,426],[321,361]],direction:1,amount:.20}
      ];
      const outline=(ctx,points)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x-sx,y-sy):ctx.moveTo(x-sx,y-sy));ctx.closePath();};
      const arms=regions.map(region=>{const layer=document.createElement('canvas');layer.width=sw;layer.height=sh;const lc=layer.getContext('2d');lc.save();outline(lc,region.points);lc.clip();lc.drawImage(sheet,sx,sy,sw,sh,0,0,sw,sh);lc.restore();bc.save();outline(bc,region.points);bc.clip();bc.clearRect(0,0,sw,sh);bc.restore();return {...region,layer,pivot:[region.pivot[0]-sx,region.pivot[1]-sy]};});
      armRig={body,arms,width:sw,height:sh};
     }
     resolve({sheet,frames,armRig,maxWidth:Math.max(...frames.map(f=>f[2])),maxHeight:Math.max(...frames.map(f=>f[3]))});
    }catch(error){reject(error);}
   };image.onerror=()=>reject(new Error('Unable to load alien sprite: '+spec.src));image.src=spec.src;
  });sheets.set(key,pending);return pending;
 };
 window.startAlienSprites = root => {
  const registry=window.ALIEN_SPRITES||{};const media=matchMedia('(prefers-reduced-motion: reduce)');const instances=[];let stopped=false,animation;
  const draw=(instance,frame,now=0)=>{
   const {canvas,prepared}=instance;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=!!instance.spec.smooth;ctx.clearRect(0,0,canvas.width,canvas.height);
   if(prepared.armRig){
    const rig=prepared.armRig;const fit=Math.min((canvas.width-30)/rig.width,(canvas.height-20)/rig.height);ctx.save();ctx.translate((canvas.width-rig.width*fit)/2,(canvas.height-rig.height*fit)/2);ctx.scale(fit,fit);ctx.drawImage(rig.body,0,0);
    const flex=media.matches?0:(1-Math.cos(now/390))/2;
    for(const arm of rig.arms){ctx.save();ctx.translate(...arm.pivot);ctx.rotate(flex*arm.amount*arm.direction);ctx.translate(-arm.pivot[0],-arm.pivot[1]);ctx.drawImage(arm.layer,0,0);ctx.restore();}ctx.restore();canvas.dataset.frame=String(Math.floor(flex*5));return;
   }
   const [x,y,w,h]=prepared.frames[frame];const scale=Math.min((canvas.width-20)/prepared.maxWidth,(canvas.height-20)/prepared.maxHeight)*(instance.spec.scale||1);
   const breath=instance.spec.idleMotion&&!media.matches?Math.sin(now/650):0;
   const dw=Math.round(w*scale*(1+breath*.008)),dh=Math.round(h*scale*(1+breath*.016));
   if(instance.spec.key==='way-big-uaf'&&!media.matches){
    // A planted whole-body power-up: slow anticipation, lift, then a weighted settle.
    const phase=(now%5200)/5200;
    const pulse=(start,end)=>{const t=(phase-start)/(end-start);return t>0&&t<1?Math.sin(Math.PI*t)**2:0;};
    const charge=pulse(.08,.66),settle=pulse(.67,.93);
    const bottom=canvas.height;
    const height=dh*(1+charge*.025-settle*.035),width=dw*(1+charge*.035+settle*.025);
    const left=(canvas.width-width)/2,top=bottom-height;
    ctx.drawImage(prepared.sheet,x,y,w,h,left,top,width,height);
    const cx=left+width*.625,cy=top+height*.295;
    const radius=width*(.12+charge*.1);
    const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);halo.addColorStop(0,'rgba(153,255,55,'+(.12+charge*.5)+')');halo.addColorStop(1,'rgba(153,255,55,0)');ctx.fillStyle=halo;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);

   }else ctx.drawImage(prepared.sheet,x,y,w,h,Math.round(instance.spec.alignX==='right'?canvas.width-dw-6:(canvas.width-dw)/2),Math.round((canvas.height-dh)/2),dw,dh);
   canvas.dataset.frame=String(frame);
  };
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries){const instance=instances.find(i=>i.canvas===entry.target);if(instance)instance.visible=entry.isIntersecting;}},{rootMargin:'100px'}):null;
  root.querySelectorAll('canvas[data-alien]').forEach(canvas=>{
   const spec=registry[canvas.dataset.alien];if(!spec)return;
   prepare(spec).then(prepared=>{if(stopped)return;const instance={canvas,spec,prepared,visible:true,last:-1,phase:0};
   const resize=()=>{const bounds=canvas.getBoundingClientRect();const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(bounds.width*ratio));canvas.height=Math.max(1,Math.round(bounds.height*ratio));draw(instance,Math.max(instance.last,0));};
   instances.push(instance);resize();if('ResizeObserver' in window){instance.resizeObserver=new ResizeObserver(resize);instance.resizeObserver.observe(canvas);}canvas.dataset.ready='true';observer?.observe(canvas);}).catch(error=>{canvas.dataset.error='true';console.error(error);});
  });
  const tick=now=>{if(stopped)return;if(!document.hidden)for(const instance of instances){if(!instance.visible)continue;const index=media.matches?0:Math.floor(now/instance.spec.ms)%instance.prepared.frames.length;if(index!==instance.last||instance.spec.idleMotion||instance.spec.armMotion){draw(instance,index,now);instance.last=index;}}animation=requestAnimationFrame(tick);};animation=requestAnimationFrame(tick);
  return ()=>{stopped=true;cancelAnimationFrame(animation);observer?.disconnect();instances.forEach(instance=>instance.resizeObserver?.disconnect());};
 };
})();
