import * as THREE from './vendor/three.module.js';

/** Standalone Classic Omnitrix. No portfolio data or page-specific markup. */
export class ClassicOmnitrix {
  constructor(canvas,{onState=()=>{}}={}) {
    this.canvas=canvas; this.onState=onState; this.state='standby'; this.selection=0; this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scene=new THREE.Scene();
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,2)); this.renderer.shadowMap.enabled=true; this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace=THREE.SRGBColorSpace; this.renderer.toneMapping=THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure=1.35;
    this.camera=new THREE.PerspectiveCamera(33,1,.1,50); this.target=new THREE.Vector3(0,-.05,0); this.azimuth=.67; this.polar=.96; this.distance=9.2; this.auto=false;
    this.watch=new THREE.Group(); this.scene.add(this.watch); this.watch.rotation.y=-.12;
    this.materials={black:new THREE.MeshStandardMaterial({color:0x141817,roughness:.62,metalness:.32}),rubber:new THREE.MeshStandardMaterial({color:0x101412,roughness:.88,metalness:.02}),inner:new THREE.MeshStandardMaterial({color:0x090c0a,roughness:.94}),gray:new THREE.MeshStandardMaterial({color:0x626b66,roughness:.43,metalness:.55}),edge:new THREE.MeshStandardMaterial({color:0x353d38,roughness:.52,metalness:.42}),silver:new THREE.MeshStandardMaterial({color:0xb5bdb1,roughness:.33,metalness:.67}),white:new THREE.MeshStandardMaterial({color:0xe4e9dc,roughness:.32,metalness:.13}),green:new THREE.MeshStandardMaterial({color:0x9aee16,emissive:0x5ca000,emissiveIntensity:.4,roughness:.25,metalness:.12})};
    this.build(); this.light(); this.bind(); this.resize(); this.resizeObserver=new ResizeObserver(()=>this.resize()); this.resizeObserver.observe(canvas.parentElement);
    this.clock=new THREE.Clock(); this.loop=this.loop.bind(this); this.frame=requestAnimationFrame(this.loop);
  }
  mesh(geometry,material,parent=this.watch){const m=new THREE.Mesh(geometry,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  cylinder(radius,height,y,material,parent=this.watch,segments=80){const m=this.mesh(new THREE.CylinderGeometry(radius,radius,height,segments),material,parent);m.position.y=y;return m;}
  ring(outer,inner,height,y,material,parent=this.watch){const s=new THREE.Shape();s.absarc(0,0,outer,0,Math.PI*2,false);const h=new THREE.Path();h.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(h);const g=new THREE.ExtrudeGeometry(s,{depth:height,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:3,steps:1,curveSegments:64});g.rotateX(-Math.PI/2);const m=this.mesh(g,material,parent);m.position.y=y;return m;}
  cuff(x0,x1,ry,rz,thickness,material,segments=48){const v=[],indices=[];for(let side=0;side<4;side++){for(let i=0;i<=segments;i++){let t=i/segments*Math.PI*2;let inside=side===1||side===2;v.push(side<2?x0:x1,-.67+(ry-(inside?thickness:0))*Math.cos(t),(rz-(inside?thickness:0))*Math.sin(t));}}for(let side=0;side<4;side++)for(let i=0;i<segments;i++){let a=side*(segments+1)+i,b=((side+1)%4)*(segments+1)+i;indices.push(a,b,a+1,b,b+1,a+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(indices);g.computeVertexNormals();return this.mesh(g,material);}
  build(){const m=this.materials;
    // A complete hollow wrist cuff, with a heavy faceted rim at either opening.
    this.cuff(-1.27,1.27,1.13,1.43,.22,m.rubber);this.cuff(-1.3,-1.12,1.155,1.455,.24,m.edge,24);this.cuff(1.12,1.3,1.155,1.455,.24,m.edge,24);
    this.cuff(-1.26,1.26,.925,1.225,.035,m.inner);
    // Recessed panel seams across the underside and upper side walls.
    for(const x of [-1.08,1.08])for(const side of [-1,1]){const p=[];for(let i=0;i<=32;i++){let t=side*(.5+i/32*2.1);p.push(new THREE.Vector3(x,-.67+1.17*Math.cos(t),1.47*Math.sin(t)));}this.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),48,.018,6,false),m.black);}
    // Two broad ivory rails wrap the front and back of the cuff.
    for(const x of [-.84,.84])for(const side of [-1,1]){const p=[];for(let i=0;i<=32;i++){let t=side*(.47+i/32*2.18);const spread=.06*Math.sin(i/32*Math.PI);p.push(new THREE.Vector3(x+Math.sign(x)*spread,-.67+1.19*Math.cos(t),1.49*Math.sin(t)));}this.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),64,.125,12,false),m.white);for(const t of [side*.47,side*2.65]){const cap=this.mesh(new THREE.SphereGeometry(.125,16,12),m.white);cap.position.set(x,-.67+1.19*Math.cos(t),1.49*Math.sin(t));}}
    // Layered charcoal housing, gray shoulder and deep mechanical well.
    this.cylinder(1.2,.22,.47,m.black);this.cylinder(1.16,.16,.63,m.edge);this.ring(1.14,.84,.14,.68,m.gray);this.cylinder(.91,.09,.77,m.black);
    const collar=this.cylinder(1.17,.07,.56,m.black,undefined,16);collar.rotation.y=Math.PI/16;
    // Subtle black armored shoulder pads join the case to the wristband.
    for(const x of [-1,1])for(const z of [-1,1]){const pad=this.mesh(new THREE.BoxGeometry(.36,.2,.43),m.black);pad.position.set(x*.94,.3,z*.77);pad.rotation.x=z*.38;pad.rotation.z=-x*.25;}
    this.dial=new THREE.Group();this.watch.add(this.dial);this.dial.position.y=.81;
    this.piston=this.cylinder(.72,.65,-.25,m.gray,this.dial);this.ring(.765,.69,.055,-.42,m.black,this.dial);this.ring(.765,.69,.045,-.23,m.black,this.dial);this.ring(.765,.69,.045,-.07,m.silver,this.dial);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const inset=this.mesh(new THREE.BoxGeometry(.055,.38,.025),m.black,this.dial);inset.position.set(Math.sin(a)*.727,-.24,Math.cos(a)*.727);inset.rotation.y=a;}
    this.top=new THREE.Group();this.dial.add(this.top);
    this.cylinder(1.045,.17,.04,m.gray,this.top);this.ring(1.09,.89,.15,.095,m.black,this.top);this.ring(.91,.84,.035,.192,m.gray,this.top);
    this.displayCanvas=document.createElement('canvas');this.displayCanvas.width=this.displayCanvas.height=1024;this.texture=new THREE.CanvasTexture(this.displayCanvas);this.texture.colorSpace=THREE.SRGBColorSpace;this.texture.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());
    this.face=this.mesh(new THREE.CircleGeometry(.842,96),new THREE.MeshStandardMaterial({map:this.texture,roughness:.42,metalness:.07,emissive:0x7ea823,emissiveMap:this.texture,emissiveIntensity:.2}),this.top);this.face.rotation.x=-Math.PI/2;this.face.position.y=.228;this.face.userData.action='face';
    // Four green indicator studs occupy the diagonal bezel positions.
    for(let i=0;i<4;i++){let a=Math.PI/4+i*Math.PI/2;const group=new THREE.Group();group.position.set(Math.sin(a)*.99,.2,Math.cos(a)*.99);group.rotation.x=Math.cos(a)*.18;group.rotation.z=-Math.sin(a)*.18;this.top.add(group);this.cylinder(.125,.055,0,m.gray,group,32);this.cylinder(.098,.03,.038,m.black,group,32);const light=this.mesh(new THREE.SphereGeometry(.083,24,16),m.green,group);light.scale.y=.48;light.position.y=.065;}
    // Large side activation button, angled toward the wearer.
    this.button=new THREE.Group();this.button.position.set(0,.02,1.43);this.button.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(0,.3,1).normalize());this.watch.add(this.button);
    this.cylinder(.32,.12,0,m.black,this.button,48);this.cylinder(.27,.09,.08,m.gray,this.button,48);this.ring(.235,.178,.035,.125,m.silver,this.button);this.buttonCap=this.mesh(new THREE.SphereGeometry(.177,40,24),m.green,this.button);this.buttonCap.scale.y=.38;this.buttonCap.position.y=.155;this.buttonCap.userData.action='raise';
    for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;const screw=this.cylinder(.029,.009,.745,m.black,undefined,12);screw.position.x=Math.sin(a)*1.075;screw.position.z=Math.cos(a)*1.075;}
    this.drawFace(false);
    this.loadSilhouettes();
    this.raycaster=new THREE.Raycaster();this.pointer=new THREE.Vector2();
    const floor=this.mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({color:0x000000,opacity:.35}),this.scene);floor.rotation.x=-Math.PI/2;floor.position.y=-1.89;floor.receiveShadow=true;floor.castShadow=false;
  }
  drawFace(open){const c=this.displayCanvas.getContext('2d'),s=1024;c.clearRect(0,0,s,s);c.fillStyle='#111710';c.beginPath();c.arc(512,512,512,0,Math.PI*2);c.fill();
    if(!open){c.fillStyle='#727777';c.beginPath();c.arc(512,512,480,0,Math.PI*2);c.fill();c.fillStyle='#111710';c.beginPath();c.moveTo(170,60);c.lineTo(854,60);c.lineTo(626,512);c.lineTo(854,964);c.lineTo(170,964);c.lineTo(398,512);c.closePath();c.fill();c.fillStyle='#9ded20';c.beginPath();c.moveTo(248,55);c.lineTo(776,55);c.lineTo(556,512);c.lineTo(776,969);c.lineTo(248,969);c.lineTo(468,512);c.closePath();c.fill();}
    else{c.fillStyle='#9ded20';c.beginPath();c.moveTo(512,45);c.lineTo(957,512);c.lineTo(512,979);c.lineTo(67,512);c.closePath();c.fill();this.drawAlien(c,this.selection);}
    this.texture.needsUpdate=true;
  }
  loadSilhouettes(){
    const image=new Image();image.onload=()=>{
      const crops=[[10,10,145,320],[4,350,195,290],[235,645,150,205],[173,179,68,153]];
      this.silhouettes=crops.map(([x,y,w,h])=>{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');ctx.drawImage(image,x,y,w,h,0,0,w,h);const data=ctx.getImageData(0,0,w,h);for(let i=0;i<data.data.length;i+=4){const shade=data.data[i];data.data[i]=16;data.data[i+1]=24;data.data[i+2]=11;data.data[i+3]=Math.max(0,255-shade);}ctx.putImageData(data,0,0);return canvas;});
      if(this.state==='selecting')this.drawFace(true);
    };image.src=new URL('../token-references/alien-silhouettes.png',import.meta.url).href;
  }
  drawAlien(c,index){const image=this.silhouettes?.[index];if(!image)return;const height=index===3?360:550,width=height*image.width/image.height;c.drawImage(image,512-width/2,512-height/2,width,height);}
  light(){this.scene.add(new THREE.HemisphereLight(0xe8ffe0,0x1a201a,2));const key=new THREE.DirectionalLight(0xfff9e9,4);key.position.set(-3,7,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.normalBias=.03;this.scene.add(key);const fill=new THREE.DirectionalLight(0xc4deed,1.6);fill.position.set(5,2,-4);this.scene.add(fill);const rim=new THREE.DirectionalLight(0xb8e396,2.3);rim.position.set(-5,2,-3);this.scene.add(rim);this.glow=new THREE.PointLight(0x8bff1b,0,6,2);this.glow.position.set(0,2,1);this.scene.add(this.glow);}
  resize(){const {width,height}=this.canvas.parentElement.getBoundingClientRect();this.renderer.setSize(width,height,false);this.camera.aspect=width/height;this.camera.updateProjectionMatrix();this.mobile=width<650;this.target.x=this.mobile?0:-.55;}
  notify(){this.onState({state:this.state,selection:this.selection,name:['Heatblast','Four Arms','XLR8','Grey Matter'][this.selection]});}
  raise(){if(this.state!=='standby')return;this.state='selecting';this.raiseTarget=.62;this.drawFace(true);this.buttonCap.position.y=.11;setTimeout(()=>{this.buttonCap.position.y=.155;},180);this.notify();}
  rotate(){if(this.state!=='selecting')return;this.selection=(this.selection+1)%4;this.turnTarget=(this.turnTarget||0)+Math.PI/2;this.drawFace(true);this.notify();}
  press(){if(this.state!=='selecting')return;this.state='activating';this.raiseTarget=0;this.activationAt=performance.now();this.notify();}
  resetView(){this.azimuth=.67;this.polar=.96;this.distance=9.2;this.auto=false;}
  bind(){this.pointers=new Map();let last,down,moved=false,pinch=0;this.canvas.addEventListener('pointerdown',e=>{this.canvas.setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});last={x:e.clientX,y:e.clientY};down=last;moved=false;if(this.pointers.size===2){const a=[...this.pointers.values()];pinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}});this.canvas.addEventListener('pointermove',e=>{if(!this.pointers.has(e.pointerId))return;this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(this.pointers.size===2){const a=[...this.pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);this.distance=THREE.MathUtils.clamp(this.distance+(pinch-d)*.015,5.7,13);pinch=d;moved=true;return;}if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)moved=true;this.azimuth-=(e.clientX-last.x)*.007;this.polar=THREE.MathUtils.clamp(this.polar+(e.clientY-last.y)*.006,.16,2.5);last={x:e.clientX,y:e.clientY};});const release=e=>{this.pointers.delete(e.pointerId);if(e.type==='pointercancel'||moved)return;const rect=this.canvas.getBoundingClientRect();this.pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);this.raycaster.setFromCamera(this.pointer,this.camera);const hit=this.raycaster.intersectObjects(this.watch.children,true)[0];if(hit?.object.userData.action==='raise')this.raise();if(hit?.object.userData.action==='face'){if(this.state==='selecting')this.press();else this.raise();}};this.canvas.addEventListener('pointerup',release);this.canvas.addEventListener('pointercancel',release);this.canvas.addEventListener('wheel',e=>{e.preventDefault();this.distance=THREE.MathUtils.clamp(this.distance+e.deltaY*.007,5.7,13);},{passive:false});this.canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))e.preventDefault();if(e.key==='ArrowLeft')this.azimuth-=.13;if(e.key==='ArrowRight')this.azimuth+=.13;if(e.key==='ArrowUp')this.polar=Math.max(.16,this.polar-.13);if(e.key==='ArrowDown')this.polar=Math.min(2.5,this.polar+.13);if(e.key==='Enter'||e.key===' '){if(this.state==='selecting')this.press();else this.raise();}});}
  loop(){const dt=Math.min(this.clock.getDelta(),.04),t=performance.now();if(this.auto&&!this.reduced&&!this.pointers.size)this.azimuth+=dt*.18;
    const raised=this.raiseTarget||0;this.dial.position.y=this.reduced?.81+raised:THREE.MathUtils.damp(this.dial.position.y,.81+raised,this.state==='activating'?20:9,dt);this.top.rotation.y=this.reduced?(this.turnTarget||0):THREE.MathUtils.damp(this.top.rotation.y,this.turnTarget||0,10,dt);this.face.rotation.z=-this.top.rotation.y;
    if(this.state==='activating'){const elapsed=t-this.activationAt;this.glow.intensity=this.reduced?2:Math.max(0,18*(1-Math.abs(elapsed-230)/500));if(elapsed>900){this.state='standby';this.drawFace(false);this.glow.intensity=0;this.notify();}}
    const d=this.distance*(this.mobile?1.18:1);this.camera.position.set(this.target.x+d*Math.sin(this.polar)*Math.sin(this.azimuth),this.target.y+d*Math.cos(this.polar),d*Math.sin(this.polar)*Math.cos(this.azimuth));this.camera.lookAt(this.target);this.renderer.render(this.scene,this.camera);this.frame=requestAnimationFrame(this.loop);
  }
  dispose(){cancelAnimationFrame(this.frame);this.resizeObserver.disconnect();this.scene.traverse(o=>{o.geometry?.dispose();if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});this.texture.dispose();this.renderer.dispose();}
}
