import * as THREE from './vendor/three.module.js';

/**
 * Current approved Omnitrix: literal hero-watch.js front contours converted to
 * solid geometry. SVG X/Y -> model X/Y at 100 px per unit; depth is positive Z.
 * Standalone study. The portfolio and original prototype are not modified.
 */
const SCALE=.01, ORIGIN_X=370, ORIGIN_Y=387.5, TAU=Math.PI*2;
const FRONT_PATHS={
  shoulders:[
    'M96 130 51 142 22 241 108 301 148 256Z',
    'M644 130 689 142 718 241 632 301 592 256Z',
    'M100 436 29 480 22 521 51 619 139 626 163 530Z',
    'M640 436 711 480 718 521 689 619 601 626 577 530Z'
  ],
  facets:[
    'M22 241 30 273 100 322 108 282Z',
    'M718 241 710 273 640 322 632 282Z',
    'M100 436 29 480 22 521 112 470Z',
    'M640 436 711 480 718 521 628 470Z'
  ],
  case:'M119 129Q370 105 621 129L641 248 644 492 620 637Q370 664 120 637L96 492 99 248Z',
  face:'M129 130Q370 117 611 130L626 256 628 489 608 623Q370 646 132 623L112 489 114 256Z',
  corners:[
    'M129 133H267L232 186 165 213Z','M611 133H473L508 186 575 213Z',
    'M132 620H267L232 571 163 546Z','M608 620H473L508 571 577 546Z'
  ],
  trim:[
    'M202 130Q191 54 161 50 119 38 102 83 84 136 104 181L154 263Q164 278 177 267L217 226 173 153 173 134Z',
    'M538 130Q549 54 579 50 621 38 638 83 656 136 636 181L586 263Q576 278 563 267L523 226 567 153 567 134Z',
    'M154 512Q164 497 177 508L217 549 173 622 173 641 202 645Q191 721 161 725 119 737 102 692 84 639 104 594Z',
    'M586 512Q576 497 563 508L523 549 567 622 567 641 538 645Q549 721 579 725 621 737 638 692 656 639 636 594Z'
  ]
};

function svgShape(path){
  const tokens=path.match(/[MLQHVZ]|-?\d*\.?\d+/gi),shape=new THREE.Shape();
  let i=0,command='',x=0,y=0,startX=0,startY=0;
  const point=(a,b)=>[(a-ORIGIN_X)*SCALE,(ORIGIN_Y-b)*SCALE];
  const number=()=>Number(tokens[i++]);
  while(i<tokens.length){
    if(/^[A-Za-z]$/.test(tokens[i]))command=tokens[i++].toUpperCase();
    if(command==='Z'){shape.closePath();x=startX;y=startY;command='';continue;}
    if(command==='M'||command==='L'){
      x=number();y=number();const p=point(x,y);
      if(command==='M'){shape.moveTo(...p);startX=x;startY=y;command='L';}else shape.lineTo(...p);
    }else if(command==='Q'){
      const cx=number(),cy=number();x=number();y=number();shape.quadraticCurveTo(...point(cx,cy),...point(x,y));
    }else if(command==='H'){x=number();shape.lineTo(...point(x,y));}
    else if(command==='V'){y=number();shape.lineTo(...point(x,y));}
    else throw new Error(`Unsupported SVG path command: ${command}`);
  }
  return shape;
}
const color=value=>new THREE.Color(value);
function gradientGeometry(geometry,stops,axis='diagonal'){
  geometry.computeBoundingBox();const b=geometry.boundingBox,p=geometry.attributes.position,values=[];
  for(let i=0;i<p.count;i++){
    const x=(p.getX(i)-b.min.x)/(b.max.x-b.min.x||1),y=(b.max.y-p.getY(i))/(b.max.y-b.min.y||1);
    const t=THREE.MathUtils.clamp(axis==='trim'?x*.84+y*.16:x*.30+y*.70,0,1);
    let j=0;while(j<stops.length-2&&t>stops[j+1][0])j++;
    const [a,ca]=stops[j],[z,cz]=stops[j+1],c=color(ca).lerp(color(cz),THREE.MathUtils.clamp((t-a)/(z-a),0,1));values.push(c.r,c.g,c.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(values,3));return geometry;
}
function polygonShape(points){const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
function clipToCircle(poly,radius=1.7775,segments=128){
  let result=poly;
  for(let i=0;i<segments;i++){
    const a=[radius*Math.cos(i/segments*TAU),radius*Math.sin(i/segments*TAU)],b=[radius*Math.cos((i+1)/segments*TAU),radius*Math.sin((i+1)/segments*TAU)],input=result;result=[];
    if(!input.length)break;
    const side=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
    for(let j=0;j<input.length;j++){
      const p=input[j],q=input[(j+1)%input.length],sp=side(p),sq=side(q);
      if(sp>=-1e-8)result.push(p);
      if((sp>=0)!==(sq>=0)){const t=sp/(sp-sq);result.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}
    }
  }
  return result;
}

export class CurrentOmnitrix3D {
  constructor(canvas,{onState=()=>{}}={}){
    this.canvas=canvas;this.onState=onState;this.state='standby';this.selection=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scene=new THREE.Scene();this.model=new THREE.Group();this.model.name='Current approved Omnitrix';this.scene.add(this.model);
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.NoToneMapping;
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.camera=new THREE.OrthographicCamera(-5,5,5,-5,.1,60);this.target=new THREE.Vector3(0,0,-.65);this.yaw=0;this.pitch=0;this.zoom=1;this.view='front';
    this.materials={
      black:new THREE.MeshStandardMaterial({color:0x111713,roughness:.78,metalness:.07}),
      rubber:new THREE.MeshStandardMaterial({color:0x181e19,roughness:.92,metalness:0}),
      inner:new THREE.MeshStandardMaterial({color:0x0c100d,roughness:.95,metalness:0,side:THREE.DoubleSide}),
      gray:new THREE.MeshStandardMaterial({color:0x616b62,roughness:.66,metalness:.10}),
      darkGray:new THREE.MeshStandardMaterial({color:0x37433c,roughness:.72,metalness:.08}),
      silver:new THREE.MeshStandardMaterial({color:0x9aa49a,roughness:.57,metalness:.12}),
      ivory:new THREE.MeshStandardMaterial({color:0xe1e7d8,roughness:.67,metalness:.025}),
      blade:new THREE.MeshStandardMaterial({color:0x647067,roughness:.65,metalness:.09}),
      stroke:new THREE.MeshStandardMaterial({color:0x080e0a,roughness:.85,metalness:0}),
      gradient:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.72,metalness:.06}),
      green:new THREE.MeshStandardMaterial({color:0xa5eb39,emissive:0x7bc516,emissiveIntensity:.24,roughness:.40,metalness:.015})
    };
    this.build();this.light();this.bind();this.resize();this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas.parentElement);
    this.lastTime=performance.now();this.frame=requestAnimationFrame(t=>this.tick(t));this.notify();
  }
  mesh(geometry,material,name,parent=this.model){const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
  cylinder(radius,depth,z,material,name,parent=this.model,segments=96){const geometry=new THREE.CylinderGeometry(radius,radius,depth,segments);geometry.rotateX(Math.PI/2);const m=this.mesh(geometry,material,name,parent);m.position.z=z+depth/2;return m;}
  ring(outer,inner,depth,z,material,name,parent=this.model,bevel=.012){
    const shape=new THREE.Shape();shape.absarc(0,0,outer,0,TAU,false);const hole=new THREE.Path();hole.absarc(0,0,inner,0,TAU,true);shape.holes.push(hole);
    const mesh=this.mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:96,steps:1}),material,name,parent);mesh.position.z=z;return mesh;
  }
  outline(shape,z,width=.035,parent=this.model,name='Contour'){
    const points=shape.getPoints(28).map(p=>new THREE.Vector3(p.x,p.y,z));if(!points[0].equals(points.at(-1)))points.push(points[0].clone());
    const curve=new THREE.CurvePath();for(let i=0;i<points.length-1;i++)curve.add(new THREE.LineCurve3(points[i],points[i+1]));
    return this.mesh(new THREE.TubeGeometry(curve,Math.max(64,points.length*2),width,6,false),this.materials.stroke,name,parent);
  }
  slab(path,z,depth,material,name,{bevel=.025,outline=.028,gradient,axis}={}){
    const shape=svgShape(path),geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,steps:1,curveSegments:30});
    if(gradient)gradientGeometry(geometry,gradient,axis);
    const m=this.mesh(geometry,material,name);m.position.z=z;if(outline)this.outline(shape,z+depth+bevel*.55,outline,this.model,`${name} dark edge`);return m;
  }
  cuff(y0,y1,rx,rz,thickness,name,material,segments=96){
    const positions=[],indices=[],centerZ=-1.55;
    // Four closed surfaces: outer, inner, and the two end annuli. Hollow along Y.
    for(let side=0;side<4;side++)for(let i=0;i<=segments;i++){
      const t=i/segments*TAU,inside=side===1||side===2;
      positions.push((rx-(inside?thickness:0))*Math.cos(t),side<2?y0:y1,centerZ+(rz-(inside?thickness:0))*Math.sin(t));
    }
    for(let side=0;side<4;side++)for(let i=0;i<segments;i++){
      const a=side*(segments+1)+i,b=((side+1)%4)*(segments+1)+i;indices.push(a,a+1,b,b,a+1,b+1);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return this.mesh(g,material,name);
  }
  build(){
    const m=this.materials;
    this.cuff(-2.35,2.4,2.49,1.60,.29,'Hollow charcoal wrist cuff',m.rubber);
    this.cuff(-2.41,-2.25,2.52,1.63,.32,'Lower cuff rolled edge',m.darkGray);
    this.cuff(2.30,2.46,2.52,1.63,.32,'Upper cuff rolled edge',m.darkGray);
    this.cuff(-2.32,2.37,2.205,1.315,.035,'Soft inner wrist lining',m.inner);
    // Cuff seams continue around the back; their front projection stays inside the case.
    for(const y of [-1.95,1.95]){
      const points=[];for(let i=0;i<=80;i++){const a=Math.PI+i/80*Math.PI;points.push(new THREE.Vector3(2.505*Math.cos(a),y,-1.55+1.615*Math.sin(a)));}
      this.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),96,.026,6,false),m.black,'Rear cuff seam');
    }
    // A recessed rear spine gives the underside a designed, closed construction.
    const rear=this.mesh(new THREE.BoxGeometry(1.22,3.8,.10),m.darkGray,'Rear clasp spine');rear.position.set(0,.025,-3.14);
    const rearInset=this.mesh(new THREE.BoxGeometry(.95,3.46,.035),m.black,'Rear clasp inset');rearInset.position.set(0,.025,-3.205);
    for(const y of [-1.51,1.56]){const p=this.mesh(new THREE.BoxGeometry(.75,.07,.055),m.gray,'Rear clasp seam');p.position.set(0,y,-3.23);}
    const facetGradient=[[0,'#8a928a'],[.34,'#5b665d'],[1,'#2c3730']];
    FRONT_PATHS.shoulders.forEach((path,i)=>this.slab(path,-.16,.50,m.gradient,`Faceted shoulder ${i+1}`,{bevel:.035,outline:.033,gradient:facetGradient}));
    FRONT_PATHS.facets.forEach((path,i)=>this.slab(path,.34,.07,m.darkGray,`Shoulder bevel panel ${i+1}`,{bevel:.008,outline:.027}));
    this.slab(FRONT_PATHS.case,-.10,.60,m.black,'Squared outer case',{bevel:.035,outline:.043});
    this.slab(FRONT_PATHS.face,.51,.038,m.gradient,'Charcoal case face',{bevel:.012,outline:.014,gradient:[[0,'#69716b'],[.12,'#3b433d'],[.48,'#262f28'],[1,'#101810']]});
    FRONT_PATHS.corners.forEach((path,i)=>this.slab(path,.55,.048,m.gradient,`Angled case corner ${i+1}`,{bevel:.008,outline:.023,gradient:facetGradient}));
    FRONT_PATHS.trim.forEach((path,i)=>{
      const name=`Ivory curved lobe ${i+1}`;
      const lobe=this.slab(path,.46,.25,m.gradient,name,{bevel:.035,outline:.032,gradient:[[0,'#6b7770'],[.15,'#bac5b9'],[.32,'#f2f5e9'],[.49,'#e4e9df'],[.76,'#a8b5a8'],[1,'#5e6e61']],axis:'trim'});
      // Curl the distal tips back around the wrist while retaining every front X/Y coordinate.
      for(const part of [lobe,this.model.getObjectByName(`${name} dark edge`)]){
        const position=part.geometry.attributes.position;
        for(let j=0;j<position.count;j++){
          const amount=THREE.MathUtils.smoothstep(Math.abs(position.getY(j)),2.65,3.43);
          position.setZ(j,position.getZ(j)-amount*.68);
        }
        position.needsUpdate=true;part.geometry.computeVertexNormals();
      }
    });
    const mount=this.cylinder(2.47,.11,.55,m.black,'Broad circular dial seat');mount.position.y=.035;
    const mountRim=this.ring(2.43,2.32,.09,.66,m.stroke,'Stationary dial gasket');mountRim.position.y=.0625;
    this.dial=new THREE.Group();this.dial.name='Raising dial assembly';this.model.add(this.dial);this.dial.position.set(0,.175,.75);this.raiseAmount=0;this.openAmount=0;this.turn=0;this.turnTarget=0;
    this.cylinder(1.52,.70,-.68,m.darkGray,'Working telescopic piston',this.dial);
    for(const z of [-.61,-.39,-.18])this.ring(1.535,1.46,.045,z,z===-.18?m.silver:m.black,'Piston compression ring',this.dial,.008);
    for(let i=0;i<16;i++){const a=i/16*TAU,p=this.mesh(new THREE.BoxGeometry(.036,.036,.42),m.black,`Piston channel ${i+1}`,this.dial);p.position.set(1.525*Math.cos(a),1.525*Math.sin(a),-.39);}
    this.rotor=new THREE.Group();this.rotor.name='Rotating bezel';this.dial.add(this.rotor);
    this.cylinder(2.394,.14,-.015,m.stroke,'Lower dial body',this.rotor);
    this.cylinder(2.385,.15,.10,m.black,'Main dial body',this.rotor);
    this.ring(2.42325,2.25675,.065,.245,m.gray,'Outer metallic bezel',this.rotor,.015);
    this.ring(2.44,2.415,.045,.247,m.stroke,'Outer bezel black border',this.rotor,.006);
    // The four alternating dark arcs follow the segmented ring in the approved SVG.
    for(let i=0;i<4;i++){
      const start=(22.5+i*90)*Math.PI/180,s=new THREE.Shape();s.absarc(0,0,2.422,start,start+Math.PI/4,false);s.lineTo(2.257*Math.cos(start+Math.PI/4),2.257*Math.sin(start+Math.PI/4));s.absarc(0,0,2.257,start+Math.PI/4,start,true);s.closePath();
      const arc=this.mesh(new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:false,curveSegments:24}),m.darkGray,`Outer ring segment ${i+1}`,this.rotor);arc.position.z=.313;
    }
    this.ring(2.16,1.97,.075,.29,m.stroke,'Deep inner black bezel',this.rotor,.014);
    this.ring(2.037,1.88,.055,.365,m.gray,'Inner metallic bezel',this.rotor,.011);
    this.ring(2.048,2.012,.026,.411,m.stroke,'Inner bezel outline',this.rotor,.005);
    this.ring(1.908,1.855,.04,.412,m.silver,'Fine lens rim',this.rotor,.006);
    this.ring(1.855,1.77,.035,.438,m.black,'Lens seal',this.rotor,.006);
    for(const [i,x,y] of [[1,0,2.34],[2,2.34,0],[3,0,-2.34],[4,-2.34,0]]){
      const group=new THREE.Group();group.name=`Cardinal green indicator ${i}`;group.position.set(x,y,.325);this.rotor.add(group);
      this.cylinder(.34875,.095,0,m.stroke,`Indicator ${i} dark collar`,group,48);
      this.cylinder(.315,.085,.035,m.gray,`Indicator ${i} gray socket`,group,48);
      this.cylinder(.24525,.045,.12,m.darkGray,`Indicator ${i} lens seal`,group,48);
      const dome=this.mesh(new THREE.SphereGeometry(.2205,40,24),m.green,`Indicator ${i} green dome`,group);dome.scale.z=.48;dome.position.z=.16;dome.userData.action='raise';
    }
    this.display=new THREE.Group();this.display.name='Stationary lens and split hourglass';this.dial.add(this.display);
    this.faceTexture=this.makeFaceTexture();
    this.faceMaterial=new THREE.MeshStandardMaterial({color:0xffffff,map:this.faceTexture,emissive:0xffffff,emissiveMap:this.faceTexture,emissiveIntensity:.27,roughness:.7,metalness:0});
    this.face=this.cylinder(1.7775,.036,.44,this.faceMaterial,'Luminous green glass face',this.display);this.face.userData.action='face';
    this.blades=[];
    const definitions=[
      {name:'Left outer split blade',closed:[[14,17],[31,17],[54,60],[31,103],[14,103]],open:[[14,17],[48,17],[14,60],[48,103],[14,103]],material:m.darkGray,z:.482,outline:true},
      {name:'Left blade inset',closed:[[14,22],[27,22],[48,60],[27,98],[14,98]],open:[[14,22],[40,22],[9,60],[40,98],[14,98]],material:m.gradient,z:.513},
      {name:'Right outer split blade',closed:[[106,17],[89,17],[66,60],[89,103],[106,103]],open:[[106,17],[72,17],[106,60],[72,103],[106,103]],material:m.darkGray,z:.482,outline:true},
      {name:'Right blade inset',closed:[[106,22],[93,22],[72,60],[93,98],[106,98]],open:[[106,22],[80,22],[111,60],[80,98],[106,98]],material:m.gradient,z:.513}
    ];
    definitions.forEach(def=>{const mesh=this.mesh(new THREE.BufferGeometry(),def.material,def.name,this.display);mesh.position.z=def.z;this.blades.push({...def,mesh});});this.updateBlades(0);
    this.alienCanvas=document.createElement('canvas');this.alienCanvas.width=this.alienCanvas.height=512;this.alienTexture=new THREE.CanvasTexture(this.alienCanvas);this.alienTexture.colorSpace=THREE.SRGBColorSpace;
    this.alienMaterial=new THREE.MeshBasicMaterial({map:this.alienTexture,transparent:true,depthWrite:false,opacity:0});
    this.alien=this.mesh(new THREE.PlaneGeometry(2.08,2.60),this.alienMaterial,'Selected alien silhouette',this.display);this.alien.position.z=.558;this.alien.castShadow=false;
    this.loadAliens();
    this.raycaster=new THREE.Raycaster();this.pointer=new THREE.Vector2();
  }
  makeFaceTexture(){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d'),g=c.createRadialGradient(215,164,0,256,256,330);
    g.addColorStop(0,'#d4ff62');g.addColorStop(.55,'#abef23');g.addColorStop(.86,'#86bd13');g.addColorStop(1,'#436c0c');c.fillStyle=g;c.fillRect(0,0,512,512);
    c.globalAlpha=.12;c.fillStyle='#f3ff91';for(const [x,w] of [[80,24],[240,64],[460,16]]){c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w-350,512);c.lineTo(x-350,512);c.closePath();c.fill();}c.globalAlpha=1;
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }
  updateBlades(t){
    this.blades.forEach(blade=>{
      const points=blade.closed.map(([x,y],i)=>{const [a,b]=blade.open[i];return[((x+(a-x)*t)-60)*.045,(60-(y+(b-y)*t))*.045];});
      const clipped=clipToCircle(points),shape=polygonShape(clipped);blade.mesh.geometry.dispose();blade.mesh.geometry=new THREE.ExtrudeGeometry(shape,{depth:.022,bevelEnabled:false,curveSegments:16});if(!blade.outline)gradientGeometry(blade.mesh.geometry,[[0,'#7b8580'],[.25,'#59645e'],[.65,'#353f39'],[1,'#202b24']]);
      if(blade.edge){this.display.remove(blade.edge);blade.edge.geometry.dispose();}
      if(blade.outline)blade.edge=this.outline(shape,blade.z+.027,.026,this.display,`${blade.name} outline`);
    });
  }
  loadAliens(){
    this.aliens=[{name:'Swampfire',file:'swampfire'},{name:'Chromastone',file:'chromastone'},{name:'Water Hazard',file:'waterhazard'},{name:'Brainstorm',file:'brainstorm'}];
    this.aliens.forEach((alien,i)=>{const image=new Image();image.onload=()=>{alien.image=image;if(this.selection===i)this.drawAlien();};image.src=new URL(`../aliens/tokens/${alien.file}.png`,import.meta.url).href;});
  }
  drawAlien(){
    const c=this.alienCanvas.getContext('2d'),image=this.aliens[this.selection].image;c.clearRect(0,0,512,512);if(!image)return;
    const ratio=Math.min(420/image.width,470/image.height),w=image.width*ratio,h=image.height*ratio;
    c.drawImage(image,(512-w)/2,(512-h)/2,w,h);c.globalCompositeOperation='source-in';c.fillStyle='#17270d';c.fillRect(0,0,512,512);c.globalCompositeOperation='source-over';this.alienTexture.needsUpdate=true;
  }
  light(){
    this.scene.add(new THREE.HemisphereLight(0xf1f8e8,0x424b3c,1.65));
    const key=new THREE.DirectionalLight(0xfff9eb,2.10);key.position.set(-5,8,10);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=6;key.shadow.camera.bottom=-6;key.shadow.normalBias=.015;key.shadow.bias=-.00012;this.scene.add(key);
    const fill=new THREE.DirectionalLight(0xe0e9dc,.65);fill.position.set(6,-2,6);this.scene.add(fill);
    const rim=new THREE.DirectionalLight(0xc8dbbd,1.4);rim.position.set(-4,4,-6);this.scene.add(rim);
    this.glow=new THREE.PointLight(0xb9ff3a,0,9,2);this.glow.position.set(0,.175,2.4);this.scene.add(this.glow);
  }
  resize(){
    const r=this.canvas.parentElement.getBoundingClientRect();this.width=r.width;this.height=r.height;this.renderer.setSize(r.width,r.height,false);this.updateCamera();
  }
  updateCamera(){
    const aspect=this.width/this.height;const extent=Math.max(5.55,4.25/aspect)/this.zoom;
    // Reserve space above and below for the page caption and camera controls.
    this.camera.left=-extent*aspect;this.camera.right=extent*aspect;this.camera.top=extent+.17;this.camera.bottom=-extent+.17;
    const cp=Math.cos(this.pitch),distance=20;this.camera.position.set(distance*cp*Math.sin(this.yaw),distance*Math.sin(this.pitch),this.target.z+distance*cp*Math.cos(this.yaw));this.camera.lookAt(this.target);this.camera.updateProjectionMatrix();
  }
  viewTo(view){
    const views={front:[0,0],quarter:[.68,.39],side:[Math.PI/2,.06],back:[Math.PI,.12]};if(!views[view])return;
    [this.yaw,this.pitch]=views[view];this.view=view;this.notify();
  }
  notify(){this.onState({state:this.state,selection:this.selection,name:this.aliens?.[this.selection]?.name||'Swampfire',view:this.view});}
  raise(){if(this.state!=='standby')return;this.state='selecting';this.raiseTarget=.72;this.openTarget=1;this.drawAlien();this.notify();}
  rotate(){if(this.state!=='selecting')return;this.selection=(this.selection+1)%this.aliens.length;this.turnTarget+=Math.PI/2;this.drawAlien();this.notify();}
  press(){if(this.state!=='selecting')return;this.state='activating';this.raiseTarget=0;this.openTarget=0;this.activationTime=performance.now();this.notify();}
  bind(){
    this.pointers=new Map();let last,down,moved=false,pinch=0;
    this.canvas.addEventListener('pointerdown',e=>{this.canvas.focus({preventScroll:true});this.canvas.setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});last={x:e.clientX,y:e.clientY};down=last;moved=false;if(this.pointers.size===2){const [a,b]=[...this.pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}});
    this.canvas.addEventListener('pointermove',e=>{
      if(!this.pointers.has(e.pointerId))return;this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(this.pointers.size===2){const [a,b]=[...this.pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0)this.zoom=THREE.MathUtils.clamp(this.zoom*d/pinch,.60,1.80);pinch=d;moved=true;return;}
      if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)moved=true;
      this.yaw-=(e.clientX-last.x)*.007;this.pitch=THREE.MathUtils.clamp(this.pitch+(e.clientY-last.y)*.006,-1.35,1.35);this.view='custom';last={x:e.clientX,y:e.clientY};
    });
    const release=e=>{
      this.pointers.delete(e.pointerId);if(this.pointers.size){last=[...this.pointers.values()][0];down=last;moved=true;return;}
      this.notify();if(e.type==='pointercancel'||moved)return;
      const r=this.canvas.getBoundingClientRect();this.pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);this.raycaster.setFromCamera(this.pointer,this.camera);
      const hit=this.raycaster.intersectObject(this.model,true).find(h=>h.object.visible);if(!hit)return;
      if(hit.object.userData.action==='raise'){if(this.state==='standby')this.raise();else this.rotate();}
      else if(hit.object.userData.action==='face'||hit.object.parent===this.display){if(this.state==='standby')this.raise();else this.press();}
    };
    this.canvas.addEventListener('pointerup',release);this.canvas.addEventListener('pointercancel',release);
    this.canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoom=THREE.MathUtils.clamp(this.zoom*Math.exp(-e.deltaY*.001),.60,1.80);},{passive:false});
    this.canvas.addEventListener('keydown',e=>{
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','r','R','f','F','+','-'].includes(e.key))e.preventDefault();
      if(e.key==='ArrowLeft')this.yaw-=.13;if(e.key==='ArrowRight')this.yaw+=.13;if(e.key==='ArrowUp')this.pitch=Math.min(1.35,this.pitch+.13);if(e.key==='ArrowDown')this.pitch=Math.max(-1.35,this.pitch-.13);
      if(e.key.startsWith('Arrow')){this.view='custom';this.notify();}if(e.key==='Enter'||e.key===' '){if(this.state==='standby')this.raise();else this.press();}if(e.key.toLowerCase()==='r')this.rotate();if(e.key.toLowerCase()==='f')this.viewTo('front');if(e.key==='+')this.zoom=Math.min(1.8,this.zoom+.1);if(e.key==='-')this.zoom=Math.max(.6,this.zoom-.1);
    });
  }
  tick(time){
    const dt=Math.min((time-this.lastTime)/1000,.05);this.lastTime=time;
    this.raiseAmount=this.reduced?(this.raiseTarget||0):THREE.MathUtils.damp(this.raiseAmount,this.raiseTarget||0,this.state==='activating'?14:7,dt);
    const oldOpen=this.openAmount;this.openAmount=this.reduced?(this.openTarget||0):THREE.MathUtils.damp(this.openAmount,this.openTarget||0,9,dt);
    if(Math.abs(this.openAmount-(this.openTarget||0))<.001)this.openAmount=this.openTarget||0;
    if(Math.abs(oldOpen-this.openAmount)>.00005)this.updateBlades(this.openAmount);
    this.dial.position.z=.75+this.raiseAmount;this.turn=this.reduced?this.turnTarget:THREE.MathUtils.damp(this.turn,this.turnTarget,9,dt);this.rotor.rotation.z=-this.turn;
    this.alienMaterial.opacity=THREE.MathUtils.clamp((this.openAmount-.55)/.45,0,1);this.alien.visible=this.alienMaterial.opacity>.001;
    if(this.state==='activating'){
      const elapsed=time-this.activationTime;this.glow.intensity=this.reduced?0:Math.max(0,6*(1-Math.abs(elapsed-180)/350));this.faceMaterial.emissiveIntensity=.27+this.glow.intensity*.04;
      if(elapsed>650){this.state='standby';this.glow.intensity=0;this.faceMaterial.emissiveIntensity=.27;this.notify();}
    }
    this.updateCamera();this.renderer.render(this.scene,this.camera);this.frame=requestAnimationFrame(t=>this.tick(t));
  }
  exportData(){
    this.model.updateMatrixWorld(true);const meshes=[],point=new THREE.Vector3();
    this.model.traverse(mesh=>{
      if(!mesh.isMesh||!mesh.visible)return;let ancestor=mesh.parent;while(ancestor){if(!ancestor.visible)return;ancestor=ancestor.parent;}
      const geometry=mesh.geometry,position=geometry.attributes.position;if(!position?.count)return;
      const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material],groups=Array.isArray(mesh.material)&&geometry.groups.length?geometry.groups:[{start:0,count:geometry.index?.count||position.count,materialIndex:0}];
      groups.forEach((group,groupIndex)=>{
        const material=materials[group.materialIndex||0];if(!material||material.opacity===0)return;
        const positions=[],indices=[],uvs=[],colors=[],uv=geometry.attributes.uv,vertexColor=geometry.attributes.color;
        for(let i=0;i<position.count;i++){point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);positions.push(point.x,point.y,point.z);if(uv)uvs.push(uv.getX(i),uv.getY(i));if(vertexColor)colors.push(vertexColor.getX(i),vertexColor.getY(i),vertexColor.getZ(i));}
        for(let i=group.start;i<group.start+group.count;i++)indices.push(geometry.index?geometry.index.getX(i):i);
        const mat={color:material.color?.toArray()||[1,1,1],roughness:material.roughness??.7,metalness:material.metalness??0,opacity:material.opacity??1,emissive:material.emissive?.clone().multiplyScalar(material.emissiveIntensity||0).toArray()||[0,0,0]};
        const image=material.map?.image;if(image?.toDataURL)mat.map=image.toDataURL('image/png');
        meshes.push({name:mesh.name+(groups.length>1?` ${groupIndex+1}`:''),positions,indices,...(uv?{uvs}:{}),...(vertexColor?{colors}:{}),material:mat});
      });
    });
    return{format:'omnitrix-mesh-data-v1',name:'Current approved Omnitrix',units:'100 SVG pixels per unit',up:'Y',front:'+Z',state:this.state,selection:this.aliens[this.selection].name,meshes};
  }
  download(){const data=this.exportData(),blob=new Blob([JSON.stringify(data)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='current-omnitrix-3d-meshes.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  dispose(){cancelAnimationFrame(this.frame);this.observer.disconnect();this.scene.traverse(object=>object.geometry?.dispose());Object.values(this.materials).forEach(m=>m.dispose());this.faceTexture.dispose();this.alienTexture.dispose();this.renderer.dispose();}
}

const reference=document.querySelector('#reference-art');
if(reference&&window.renderHeroWatch){const holder=document.createElement('div');holder.innerHTML=window.renderHeroWatch({name:'Aryan Kumar'});const svg=holder.querySelector('.hw-art');if(svg){svg.setAttribute('role','img');svg.setAttribute('aria-label','Approved two dimensional Omnitrix front design');svg.removeAttribute('aria-hidden');reference.append(svg);}}
const canvas=document.querySelector('#watch-canvas');
if(canvas){
  try{
    const viewer=new CurrentOmnitrix3D(canvas,{onState:({state,name,view})=>{
      document.body.classList.toggle('activating',state==='activating');document.querySelector('#state-label').textContent=state==='standby'?'Standby':state==='selecting'?'DNA selection':'Activating';
      document.querySelector('#state-detail').textContent=state==='standby'?'Raise the dial to select an alien.':state==='selecting'?'Rotate to browse. Press the dial to activate.':'Dial closing. Transformation pulse.';
      document.querySelector('#alien-label').textContent=state==='standby'?'—':name;
      document.querySelector('#raise-dial').disabled=state!=='standby';document.querySelector('#rotate-dial').disabled=state!=='selecting';document.querySelector('#press-dial').disabled=state!=='selecting';
      document.querySelectorAll('[data-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.view===view)));
    }});
    window.currentOmnitrix=viewer;
    document.querySelector('#raise-dial').addEventListener('click',()=>viewer.raise());document.querySelector('#rotate-dial').addEventListener('click',()=>viewer.rotate());document.querySelector('#press-dial').addEventListener('click',()=>viewer.press());
    document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>viewer.viewTo(button.dataset.view)));
    document.querySelector('#reset-zoom').addEventListener('click',()=>{viewer.zoom=1;});document.querySelector('#download-model').addEventListener('click',()=>viewer.download());
    let meshes=0,triangles=0;viewer.model.traverse(object=>{if(object.isMesh){meshes++;triangles+=(object.geometry.index?.count||object.geometry.attributes.position?.count||0)/3;}});
    document.querySelector('#mesh-stats').textContent=`${meshes} solid parts · ${Math.round(triangles).toLocaleString()} triangles · 4 green indicators`;
    canvas.dataset.meshCount=String(meshes);canvas.dataset.indicatorCount='4';canvas.dataset.ready='true';
    window.addEventListener('pagehide',()=>viewer.dispose(),{once:true});
  }catch(error){console.error('Current Omnitrix 3D could not initialize:',error);document.querySelector('#fallback').hidden=false;canvas.hidden=true;}
}
