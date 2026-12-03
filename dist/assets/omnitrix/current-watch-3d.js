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
// ExtrudeGeometry triangulates SVG caps with long diagonal edges. Subdivide in
// the flat domain before bending: otherwise those edges cut across the hollow
// wrist opening even when every original vertex is outside the cuff.
function subdivideForBend(geometry,maxEdge=.10){
  const source=geometry.index?geometry.toNonIndexed():geometry;
  const attributes=Object.entries(source.attributes).filter(([name])=>name!=='normal');
  const output=Object.fromEntries(attributes.map(([name])=>[name,[]]));
  const read=i=>Object.fromEntries(attributes.map(([name,attribute])=>[name,Array.from({length:attribute.itemSize},(_,j)=>attribute.array[i*attribute.itemSize+j])]));
  const midpoint=(a,b)=>Object.fromEntries(attributes.map(([name])=>[name,a[name].map((value,i)=>(value+b[name][i])*.5)]));
  const distance=(a,b)=>a.position.reduce((sum,value,i)=>sum+(value-b.position[i])**2,0);
  const emit=(a,b,c)=>{
    const lengths=[distance(a,b),distance(b,c),distance(c,a)],longest=Math.max(...lengths);
    if(longest>maxEdge*maxEdge){
      const edge=lengths.indexOf(longest);
      if(edge===0){const mid=midpoint(a,b);emit(a,mid,c);emit(mid,b,c);}
      else if(edge===1){const mid=midpoint(b,c);emit(a,b,mid);emit(a,mid,c);}
      else{const mid=midpoint(c,a);emit(a,b,mid);emit(mid,b,c);}
    }else for(const vertex of [a,b,c])for(const [name] of attributes)output[name].push(...vertex[name]);
  };
  const result=new THREE.BufferGeometry();
  for(const group of source.groups.length?source.groups:[{start:0,count:source.attributes.position.count,materialIndex:0}]){
    const start=output.position.length/3;
    for(let i=group.start;i<group.start+group.count;i+=3)emit(read(i),read(i+1),read(i+2));
    result.addGroup(start,output.position.length/3-start,group.materialIndex);
  }
  for(const [name,attribute] of attributes)result.setAttribute(name,new THREE.Float32BufferAttribute(output[name],attribute.itemSize));
  if(source!==geometry)source.dispose();
  geometry.dispose();return result;
}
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
  constructor(canvas,{onState=()=>{},scrollDriven=false}={}){
    this.scrollDriven=scrollDriven;this.active=true;
    this.canvas=canvas;this.onState=onState;this.state='standby';this.selection=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scene=new THREE.Scene();this.model=new THREE.Group();this.model.name='Classic Omnitrix curved cuff reconstruction';this.scene.add(this.model);
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:scrollDriven,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.NoToneMapping;
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.camera=new THREE.OrthographicCamera(-5,5,5,-5,.1,60);this.target=new THREE.Vector3(0,0,-.9);this.yaw=-.65;this.pitch=-.9;this.zoom=1;this.view='quarter';
    this.materials={
      black:new THREE.MeshStandardMaterial({color:0x242827,roughness:.78,metalness:.07}),
      rubber:new THREE.MeshStandardMaterial({color:0x181e19,roughness:.92,metalness:0}),
      inner:new THREE.MeshStandardMaterial({color:0x0c100d,roughness:.95,metalness:0,side:THREE.DoubleSide}),
      gray:new THREE.MeshStandardMaterial({color:0x616b62,roughness:.66,metalness:.10}),
      darkGray:new THREE.MeshStandardMaterial({color:0x414744,roughness:.72,metalness:.08}),
      silver:new THREE.MeshStandardMaterial({color:0x9aa49a,roughness:.57,metalness:.12}),
      ivory:new THREE.MeshStandardMaterial({color:0xe1e7d8,roughness:.67,metalness:.025}),
      blade:new THREE.MeshStandardMaterial({color:0x647067,roughness:.65,metalness:.09}),
      stroke:new THREE.MeshStandardMaterial({color:0x080e0a,roughness:.85,metalness:0}),
      gradient:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.72,metalness:.06}),
      green:new THREE.MeshStandardMaterial({color:0xa5eb39,emissive:0x7bc516,emissiveIntensity:.24,roughness:.40,metalness:.015})
    };
    this.build();this.light();if(!scrollDriven)this.bind();this.resize();this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas.parentElement);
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
    // Sculpted continuous cuff: a low crown, wider armored shoulders and hollow
    // wrist opening. Its broad planar facets echo the approved 2D case shading.
    const bodyMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.91,metalness:0,flatShading:true});
    const trimMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.83,metalness:0});
    this.materials.cuffBody=bodyMat;this.materials.cuffTrim=trimMat;
    const cuffPoint=(x,t,lift=0)=>{
      const flare=.13*Math.pow(Math.min(1,Math.abs(x)/2.6),3);
      return new THREE.Vector3(x,(2.42+flare+lift)*Math.sin(t),-1.75+(2.04+flare+lift)*Math.cos(t));
    };
    const makeSurface=(positions,indices,name,material,colors)=>{
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);
      if(colors)geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geometry.computeVertexNormals();return this.mesh(geometry,material,name);
    };
    // The SVG's shoulder tips and side recesses define both open cuff ends.
    // Repeat the outline at the back of the hollow band so its underside does
    // not fill the recess when viewed along the dial axis.
    const endContour=[[0,2.70],[.65,2.70],[1.145,3.40],[1.465,3.48],[2.455,3.19],[2.55,2.74]];
    const cuffEndX=t=>{
      const y=2.55*Math.abs(Math.sin(t));
      let j=0;while(j<endContour.length-2&&y>endContour[j+1][0])j++;
      const [a,xa]=endContour[j],[b,xb]=endContour[j+1];
      return .84*(xa+(xb-xa)*THREE.MathUtils.clamp((y-a)/(b-a),0,1));
    };
    const shellPoint=(x,t,lift=0)=>cuffPoint(x/3.30*cuffEndX(t),t,lift);
    const angles=new Set(Array.from({length:25},(_,i)=>i/24*TAU));
    for(const [y] of endContour){
      const a=Math.asin(y/2.55);
      for(const t of [a,Math.PI-a,Math.PI+a,TAU-a])angles.add(t);
    }
    const shellAngles=[...angles].sort((a,b)=>a-b).filter((t,i,all)=>i===0||t-all[i-1]>1e-7);
    // Separate vertices per quad keep the charcoal shell's facets intentional.
    const shellVertices=[],shellIndices=[],shellColors=[],segments=shellAngles.length-1;
    const addShellQuad=(points,shade)=>{
      const offset=shellVertices.length/3,c=color(shade);
      points.forEach(p=>{shellVertices.push(...p.toArray());shellColors.push(c.r,c.g,c.b);});
      shellIndices.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
    };
    const profile=[-3.30,-3.08,-2.62,-2.42,-1.78,0,1.78,2.42,2.62,3.08,3.30];
    for(let j=0;j<profile.length-1;j++)for(let i=0;i<segments;i++){
      const a=shellAngles[i],b=shellAngles[i+1],x0=profile[j],x1=profile[j+1];
      const shoulder=j===0||j===profile.length-2;
      const shade=shoulder?'#535c57':(Math.cos((a+b)/2)>.25?'#414a46':'#333b38');
      addShellQuad([shellPoint(x0,a),shellPoint(x0,b),shellPoint(x1,b),shellPoint(x1,a)].reverse(),shade);
      addShellQuad([shellPoint(x1,a,-.31),shellPoint(x1,b,-.31),shellPoint(x0,b,-.31),shellPoint(x0,a,-.31)].reverse(),'#0e1411');
    }
    for(const x of [-3.30,3.30])for(let i=0;i<segments;i++){
      const a=shellAngles[i],b=shellAngles[i+1],quad=[shellPoint(x,a),shellPoint(x,a,-.31),shellPoint(x,b,-.31),shellPoint(x,b)];
      addShellQuad(x>0?quad:quad.reverse(),'#535c57');
    }
    makeSurface(shellVertices,shellIndices,'Sculpted faceted hollow cuff',bodyMat,shellColors);
    // Thick faceted end bevels define the actual opening, with a dark inner lip.
    const rim=(x,offset,thickness,name,material)=>{
      const positions=[],indices=[];
      for(let j=0;j<4;j++)for(let i=0;i<=segments;i++){
        const t=shellAngles[i],xx=Math.sign(x)*(cuffEndX(t)+Math.abs(x)-3.30)+(j<2?-thickness:thickness),radial=j===1||j===2?offset-.08:offset;
        positions.push(...cuffPoint(xx,t,radial).toArray());
      }
      for(let j=0;j<4;j++)for(let i=0;i<segments;i++){
        const a=j*(segments+1)+i,b=((j+1)%4)*(segments+1)+i;indices.push(a,a+1,b,b,a+1,b+1);
      }
      return makeSurface(positions,indices,name,material);
    };
    for(const sign of [-1,1]){
      rim(sign*3.28,.035,.055,'Outer cuff charcoal rim',m.stroke);
      rim(sign*3.305,-.27,.035,'Recessed black wrist lip',m.stroke);
    }
    // Four broad, angular shoulder panels sit beneath the ivory shells. Their
    // boundaries bend with the cuff instead of making a flat plate above it.
    const armor=(sign,side)=>{
      const stations=[[.20,1.65,2.54],[.58,1.55,2.64],[1.03,1.69,2.68],[1.46,1.97,2.61],[1.85,2.22,2.45]];
      const positions=[],indices=[],colors=[];
      for(let j=0;j<stations.length-1;j++){
        const [t0,a0,b0]=stations[j],[t1,a1,b1]=stations[j+1],offset=positions.length/3;
        const points=[[a0,t0],[b0,t0],[b1,t1],[a1,t1]];
        const c=color((side>0?['#66706d','#535c57','#333b38','#242d29']:['#535c57','#333b38','#242d29','#202624'])[j]);
        points.forEach(([x,t])=>{positions.push(...cuffPoint(sign*x,side*t,.075).toArray());colors.push(c.r,c.g,c.b);});
        if(sign*side<0)indices.push(offset,offset+2,offset+1,offset,offset+3,offset+2);
        else indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
      }
      makeSurface(positions,indices,'Angular charcoal shoulder panel',bodyMat,colors);
      const border=stations.map(([t,a])=>cuffPoint(sign*a,side*t,.08)).concat(stations.slice().reverse().map(([t,,b])=>cuffPoint(sign*b,side*t,.08)));
      border.push(border[0].clone());const path=new THREE.CurvePath();
      for(let i=0;i<border.length-1;i++)path.add(new THREE.LineCurve3(border[i],border[i+1]));
      this.mesh(new THREE.TubeGeometry(path,64,.018,5,false),m.stroke,'Shoulder panel dark seam');
    };
    for(const sign of [-1,1])for(const side of [-1,1])armor(sign,side);
    // Distinct square crown between the circular dial and extending wristband.
    // Both crown surfaces and their contour edges bend into the cuff at the ends.
    const squareCrown=(path,z,depth,material,name,options={})=>{
      const part=this.slab(path,z,depth,material,name,options);
      const border=this.model.getObjectByName(`${name} dark edge`);
      for(const item of [part,border].filter(Boolean)){
        item.geometry=subdivideForBend(item.geometry);
        const vertices=item.geometry.attributes.position;
        for(let i=0;i<vertices.count;i++){
          const x=vertices.getX(i)*.84,y=vertices.getY(i)*.84-.147;
          const bend=.92*Math.pow(Math.abs(y)/2.30,4)+.075*Math.pow(Math.abs(x)/2.60,4);
          const roof=-1.75+2.17*Math.sqrt(Math.max(0,1-Math.pow(y/2.55,2)));
          vertices.setXYZ(i,x,y,Math.max(vertices.getZ(i)-bend,roof+.015-item.position.z));
        }
        vertices.needsUpdate=true;item.geometry.computeVertexNormals();
      }
      return part;
    };
    // Separate the crown's matte front, gray bevel and dark side wall. The cuff
    // keeps its existing finish; these subtle tonal steps define the square layer.
    m.crownEdge=new THREE.MeshStandardMaterial({color:0x1b2420,roughness:.86,metalness:.025});
    m.crownFinish=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.80,metalness:.035,transparent:false,opacity:1});
    squareCrown(FRONT_PATHS.case,.10,.48,[m.crownFinish,m.crownEdge],'Squared armored crown',{bevel:.045,outline:.035,gradient:[[0,'#6e7771'],[.24,'#48534b'],[.65,'#303c34'],[1,'#202c24']]});
    squareCrown(FRONT_PATHS.face,.587,.035,[m.crownFinish,m.crownEdge],'Square crown charcoal face',{bevel:.017,outline:.012,gradient:[[0,'#69736c'],[.25,'#505d53'],[.68,'#3b4a3f'],[1,'#303e34']]});
    FRONT_PATHS.corners.forEach((path,i)=>squareCrown(path,.633,.035,[m.crownFinish,m.crownEdge],`Crown bevel shoulder ${i+1}`,{bevel:.014,outline:.018,gradient:[[0,'#879088'],[.38,'#657166'],[.74,'#48574a'],[1,'#344437']]}));
    // Each ivory lobe is a closed, rounded solid with a broad gently domed top.
    // Its S-shaped centerline and tapered ends follow the outward bend in 2D.
    const ivoryLobe=(sign,side,outline=false)=>{
      const positions=[],indices=[],colors=[],rows=48,columns=24;
      const trimStops=[[0,'#6b7770'],[.12,'#b3beb5'],[.32,'#f2f5e9'],[.48,'#dfe5da'],[.72,'#a2afa5'],[1,'#56665b']];
      for(let i=0;i<=rows;i++){
        const u=i/rows,t=side*(.38+u*1.37),end=Math.pow(Math.max(.0001,Math.sin(u*Math.PI)),.39);
        const centerX=sign*(1.90+.49*Math.sin(u*Math.PI*.88)-.13*u);
        const width=(.38+.10*Math.sin(u*Math.PI))*(outline?1.13:1)*end;
        for(let j=0;j<=columns;j++){
          const a=j/columns*TAU,c=Math.cos(a),sn=Math.sin(a);
          const across=Math.sign(c)*Math.pow(Math.abs(c),.66);
          const top=Math.sign(sn)*Math.pow(Math.abs(sn),.58);
          const depth=(outline?.218:.245)*end;
          const lift=(outline?.205:.275)+depth*top;
          positions.push(...cuffPoint(centerX+width*across,t,lift).toArray());
          // The SVG shades each ivory contour left to right. Carry that exact
          // palette around the solid shell, keeping the broad top from clipping.
          const localX=(across+1)*.5,localY=side>0?1-u:u;
          const gradientT=THREE.MathUtils.clamp((localX+.5*localY-.05)/1.25,0,1);
          let stop=0;while(stop<trimStops.length-2&&gradientT>trimStops[stop+1][0])stop++;
          const [a0,c0]=trimStops[stop],[a1,c1]=trimStops[stop+1];
          const shade=color(c0).lerp(color(c1),(gradientT-a0)/(a1-a0));
          shade.lerp(color('#56665b'),THREE.MathUtils.clamp((.15-top)*.66,0,.72));
          colors.push(shade.r,shade.g,shade.b);
        }
      }
      for(let i=0;i<rows;i++)for(let j=0;j<columns;j++){
        const a=i*(columns+1)+j,b=a+columns+1;
        if(side>0)indices.push(a,b,a+1,b,b+1,a+1);else indices.push(a,a+1,b,b,a+1,b+1);
      }
      // End caps close the very small tip cross sections for mesh export.
      for(let j=1;j<columns-1;j++){
        indices.push(0,j+1,j);const last=rows*(columns+1);indices.push(last,last+j,last+j+1);
      }
      const result=makeSurface(positions,indices,outline?'Ivory lobe dark molded surround':'Rounded ivory cuff lobe',outline?m.stroke:trimMat,outline?null:colors);
      // Match the approved SVG's projected position without flattening the lobe.
      const vertices=result.geometry.attributes.position;
      for(let i=0;i<vertices.count;i++){
        const y=vertices.getY(i)*.9628-.147;
        const crownClearance=.44*Math.max(0,1-Math.pow(Math.abs(y)/3.1,4));
        vertices.setXYZ(i,vertices.getX(i)-sign*.475,y,vertices.getZ(i)+crownClearance);
      }
      vertices.needsUpdate=true;result.geometry.computeVertexNormals();
      return result;
    };
    for(const sign of [-1,1])for(const side of [-1,1]){ivoryLobe(sign,side,true);ivoryLobe(sign,side);}
    // Rounded saddle and low mechanical well are seated into the cuff crown.
    this.cylinder(2.18,.23,.18,m.stroke,'Integrated circular saddle');
    this.cylinder(2.10,.18,.39,m.darkGray,'Low armored dial housing',this.model,24);
    this.ring(2.12,1.98,.13,.54,m.gray,'Housing gray chamfer');
    this.ring(2.02,1.83,.10,.64,m.stroke,'Recessed dial gasket');
    // The distinct activation button belongs to the near cuff wall in the reference.
    const activation=new THREE.Group();activation.name='Cuff activation button';
    const angle=.91;activation.position.set(.15,-2.59*Math.sin(angle),-1.75+2.19*Math.cos(angle));
    activation.rotation.x=angle;this.model.add(activation);
    this.cylinder(.47,.12,0,m.stroke,'Activation black socket',activation,64);
    this.cylinder(.395,.10,.10,m.gray,'Activation gray bezel',activation,64);
    this.ring(.32,.245,.055,.20,m.ivory,'Activation pale inner rim',activation);
    const cap=this.mesh(new THREE.SphereGeometry(.245,40,24),m.green,'Activation green button',activation);
    cap.scale.z=.45;cap.position.z=.25;cap.userData.action='raise';
    this.dial=new THREE.Group();this.dial.name='Raising dial assembly';this.model.add(this.dial);this.dial.position.set(0,0,.75);this.dial.scale.setScalar(.84);this.raiseAmount=0;this.openAmount=0;this.turn=0;this.turnTarget=0;
    this.piston=this.cylinder(1.52,1,0,m.darkGray,'Working telescopic piston',this.dial);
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
    // Fixed, symmetric strips cover the whole lens without polygon clipping
    // remnants at the top and bottom of the opening.
    for(const direction of [-1,1]){
      for(const inset of [false,true]){
        const geometry=new THREE.BufferGeometry(),rows=96,vertices=[],indices=[];
        for(let row=0;row<=rows;row++)vertices.push(0,0,0,0,0,0);
        for(let row=0;row<rows;row++){const i=row*2;indices.push(i,i+1,i+2,i+1,i+3,i+2);}
        geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);
        const material=(inset?m.gradient:m.black).clone();material.side=THREE.DoubleSide;
        const mesh=this.mesh(geometry,material,(direction<0?'Left':'Right')+' aperture '+(inset?'inset':'border'),this.display);
        mesh.position.z=inset?.516:.483;
        this.blades.push({mesh,direction,inset,rows});
      }
    }
    this.updateBlades(0);
    this.alienCanvas=document.createElement('canvas');this.alienCanvas.width=this.alienCanvas.height=512;this.alienTexture=new THREE.CanvasTexture(this.alienCanvas);this.alienTexture.colorSpace=THREE.SRGBColorSpace;
    this.alienMaterial=new THREE.MeshBasicMaterial({map:this.alienTexture,transparent:true,depthWrite:false,opacity:0});
    this.alien=this.mesh(new THREE.PlaneGeometry(3.46,3.46),this.alienMaterial,'Selected alien silhouette',this.display);this.alien.position.z=.479;this.alien.castShadow=false;
    this.loadAliens();
    this.raycaster=new THREE.Raycaster();this.pointer=new THREE.Vector2();
  }
  makeFaceTexture(){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d'),g=c.createRadialGradient(215,164,0,256,256,330);
    g.addColorStop(0,'#d4ff62');g.addColorStop(.55,'#abef23');g.addColorStop(.86,'#86bd13');g.addColorStop(1,'#436c0c');c.fillStyle=g;c.fillRect(0,0,512,512);
    c.globalAlpha=.12;c.fillStyle='#f3ff91';for(const [x,w] of [[80,24],[240,64],[460,16]]){c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w-350,512);c.lineTo(x-350,512);c.closePath();c.fill();}c.globalAlpha=1;
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }
  updateBlades(amount){
    const radius=1.7775;
    for(const {mesh,direction,inset,rows} of this.blades){
      mesh.visible=true;
      const positions=mesh.geometry.attributes.position;
      for(let row=0;row<=rows;row++){
        const y=(-radius+2*radius*row/rows)*(inset?.986:1);
        const boundary=Math.sqrt(Math.max(0,radius*radius-y*y));
        const closed=Math.min(boundary,.27+(23/43)*Math.abs(y));
        const diamond=1.12*Math.max(0,1-Math.abs(y)/radius);
        // Broad, gently rounded diamond in the hero; sharp diamond for aliens.
        const opened=this.profileMode ? Math.min(boundary,1.95-.68*Math.abs(y)):diamond;
        const inner=closed+(opened-closed)*amount;
        const outer=Math.max(0,boundary-(inset?.045:0));
        const edge=Math.min(outer,inner+(inset?.075:0));
        positions.setXYZ(row*2,direction*outer,y,0);
        positions.setXYZ(row*2+1,direction*edge,y,0);
      }
      positions.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();
      if(inset)gradientGeometry(mesh.geometry,[[0,'#7b8580'],[.25,'#59645e'],[.65,'#353f39'],[1,'#202b24']]);
    }
  }
  setOpening(amount){
    if(this.openAmount===amount&&this.bladeProfileMode===!!this.profileMode)return;
    this.bladeProfileMode=!!this.profileMode;
    this.openAmount=amount;
    this.updateBlades(amount);
  }
  animateOpening(target,onComplete){
    this.openTarget=target;
    this.shutterMotion={from:this.openAmount,target,elapsed:0,onComplete};
  }
  scrubOpening(amount){
    this.shutterMotion=null;
    this.openTarget=amount;
    this.setOpening(amount);
  }
  loadAliens(){
    this.aliens=[{name:'Swampfire',file:'swampfire'},{name:'Chromastone',file:'chromastone'},{name:'Water Hazard',file:'waterhazard'},{name:'Brainstorm',file:'brainstorm'}];
    this.aliens.forEach((alien,i)=>{const image=new Image();image.onload=()=>{alien.image=image;if(this.selection===i&&!this.profileMode)this.drawAlien();};image.src=new URL(`../aliens/tokens/${alien.file}.png`,import.meta.url).href;});
  }
  drawAlien(){
    const c=this.alienCanvas.getContext('2d'),image=this.aliens[this.selection].image;c.clearRect(0,0,512,512);if(!image)return;
    const ratio=Math.min(290/image.width,390/image.height),w=image.width*ratio,h=image.height*ratio;
    c.drawImage(image,(512-w)/2,(512-h)/2,w,h);c.globalCompositeOperation='source-in';c.fillStyle='#030503';c.fillRect(0,0,512,512);c.globalCompositeOperation='source-over';this.alienTexture.needsUpdate=true;
  }
  light(){
    this.scene.add(new THREE.HemisphereLight(0xf4f5f3,0x343936,1.15));
    const key=new THREE.DirectionalLight(0xffffff,1.55);key.position.set(-5,8,10);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=6;key.shadow.camera.bottom=-6;key.shadow.normalBias=.015;key.shadow.bias=-.00012;this.scene.add(key);
    const fill=new THREE.DirectionalLight(0xf0f3f1,.45);fill.position.set(6,-2,6);this.scene.add(fill);
    const rim=new THREE.DirectionalLight(0xe2e7e4,.70);rim.position.set(-4,4,-6);this.scene.add(rim);
    this.glow=new THREE.PointLight(0xb9ff3a,0,9,2);this.glow.position.set(0,.175,2.4);this.scene.add(this.glow);
  }
  resize(){
    const r=this.canvas.parentElement.getBoundingClientRect();this.width=r.width;this.height=r.height;
    const w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));
    if(!this.resizeLocked&&(this.bufferWidth!==w||this.bufferHeight!==h)){
      this.renderer.setSize(w,h,false);this.bufferWidth=w;this.bufferHeight=h;
    }
    this.updateCamera();
  }
  updateCamera(){
    const aspect=this.width/this.height;
    const horizontalFrame=matchMedia('(max-width: 740px)').matches&&this.width<600?3.95:4.55;
    const extent=Math.max(5.25,horizontalFrame/aspect)/this.zoom;
    // Reserve space above and below for the page caption and camera controls.
    this.camera.left=-extent*aspect;this.camera.right=extent*aspect;this.camera.top=extent+.17;this.camera.bottom=-extent+.17;
    const cursorEnabled=this.view==='hero'&&!this.reduced;
    const yaw=this.yaw+(cursorEnabled?(this.cursorYaw||0):0),pitch=this.pitch+(cursorEnabled?(this.cursorPitch||0):0);
    const cp=Math.cos(pitch),distance=20;this.camera.position.set(distance*cp*Math.sin(yaw),distance*Math.sin(pitch),this.target.z+distance*cp*Math.cos(yaw));this.camera.lookAt(this.target);if(this.view==='quarter'||this.view==='custom')this.camera.rotateZ(-.4);this.camera.updateProjectionMatrix();
  }
  viewTo(view){
    const views={front:[0,0],quarter:[-.65,-.9],side:[Math.PI/2,.06],back:[Math.PI,.12]};if(!views[view])return;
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
  setActive(active){
    if(this.active===active)return;
    this.active=active;cancelAnimationFrame(this.frame);
    if(active){this.lastTime=performance.now();this.frame=requestAnimationFrame(t=>this.tick(t));}
  }
  setScrollProgress(progress){
    const clamp=t=>THREE.MathUtils.clamp(t,0,1),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
    const selection=Math.min(3,Math.floor(clamp((progress-.10)/.76)*4));
    if(this.selection!==selection){this.selection=selection;this.drawAlien();}
    this.state='selecting';
    const press=ease((progress-.86)/.07);
    this.raiseTarget=.72*ease(progress/.10)*(1-press);
    this.scrubOpening(ease(progress/.08)*(1-press));
    this.canvas.dataset.aperture='diamond';
    this.turnTarget=selection*Math.PI/2;
    this.yaw=-.32+Math.sin(progress*Math.PI)*.16;
    this.pitch=-.22-.11*Math.sin(progress*Math.PI);
    this.view='scroll';this.zoom=1.20+ease(progress/.12)*.12;
    this.canvas.dataset.selection=String(selection);
  }
  tick(time){
    if(!this.active)return;
    const dt=THREE.MathUtils.clamp((time-this.lastTime)/1000,0,.05);this.lastTime=time;
    this.raiseAmount=this.reduced?(this.raiseTarget||0):THREE.MathUtils.damp(this.raiseAmount,this.raiseTarget||0,this.state==='activating'?14:7,dt);
    const motion=this.shutterMotion;
    if(motion){
      motion.elapsed+=dt;
      const t=Math.min(1,motion.elapsed/.30);
      this.setOpening(t===1?motion.target:motion.from+(motion.target-motion.from)*t*t*(3-2*t));
      if(t===1){this.shutterMotion=null;motion.onComplete?.();}
    }else if(this.openAmount!==(this.openTarget||0)){
      const target=this.openTarget||0,next=THREE.MathUtils.damp(this.openAmount,target,9,dt);
      this.setOpening(this.reduced||Math.abs(next-target)<.001?target:next);
    }
    this.dial.position.z=.75+this.raiseAmount;
    // Telescope above the wrist cavity, rather than pushing a long cylinder
    // through it when the dial is closed. The lower end stays in its socket.
    const pistonBottom=(.18-this.dial.position.z)/.84;
    const pistonLength=.02-pistonBottom;
    this.piston.scale.z=pistonLength;this.piston.position.z=pistonBottom+pistonLength*.5;
    this.turn=this.reduced?this.turnTarget:THREE.MathUtils.damp(this.turn,this.turnTarget,9,dt);if(Math.abs(this.turnTarget-this.turn)<.001)this.turn=this.turnTarget;this.rotor.rotation.z=-this.turn;
    this.alienMaterial.opacity=THREE.MathUtils.clamp((this.openAmount-.55)/.45,0,1);this.alien.visible=this.alienMaterial.opacity>.001;
    if(this.state==='activating'){
      const elapsed=time-this.activationTime;this.glow.intensity=this.reduced?0:Math.max(0,6*(1-Math.abs(elapsed-180)/350));this.faceMaterial.emissiveIntensity=.27+this.glow.intensity*.04;
      if(elapsed>650){this.state='standby';this.glow.intensity=0;this.faceMaterial.emissiveIntensity=.27;this.notify();}
    }
    const cursorEnabled=this.view==='hero'&&!this.reduced;
    this.cursorYaw=THREE.MathUtils.damp(this.cursorYaw||0,cursorEnabled?(this.cursorYawTarget||0):0,8,dt);
    this.cursorPitch=THREE.MathUtils.damp(this.cursorPitch||0,cursorEnabled?(this.cursorPitchTarget||0):0,8,dt);
    if(!cursorEnabled){this.cursorYawTarget=0;this.cursorPitchTarget=0;}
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
        const mat={color:material.color?.toArray()||[1,1,1],roughness:material.roughness??.7,flatShading:!!material.flatShading,metalness:material.metalness??0,opacity:material.opacity??1,emissive:material.emissive?.clone().multiplyScalar(material.emissiveIntensity||0).toArray()||[0,0,0]};
        const image=material.map?.image;if(image?.toDataURL)mat.map=image.toDataURL('image/png');
        meshes.push({name:mesh.name+(groups.length>1?` ${groupIndex+1}`:''),positions,indices,...(uv?{uvs}:{}),...(vertexColor?{colors}:{}),material:mat});
      });
    });
    return{format:'omnitrix-mesh-data-v1',name:'Current approved Omnitrix',units:'100 SVG pixels per unit',up:'Y',front:'+Z',state:this.state,selection:this.aliens[this.selection].name,meshes};
  }
  download(){const data=this.exportData(),blob=new Blob([JSON.stringify(data)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='classic-curved-cuff-meshes.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  dispose(){cancelAnimationFrame(this.frame);this.observer.disconnect();this.scene.traverse(object=>object.geometry?.dispose());Object.values(this.materials).forEach(m=>m.dispose());this.faceTexture.dispose();this.alienTexture.dispose();this.renderer.dispose();}
}

const reference=document.querySelector('#reference-art');
if(reference){const image=document.createElement('img');image.src='/assets/omnitrix/classic-cuff-reference.png';image.alt='Classic Omnitrix curved cuff reference';image.style.cssText='display:block;width:100%;height:auto';reference.append(image);}
const approved=document.querySelector('#approved-art');
if(approved&&window.renderHeroWatch){const holder=document.createElement('div');holder.innerHTML=window.renderHeroWatch();const art=holder.querySelector('.hw-art');if(art){art.setAttribute('aria-label','Approved two dimensional hero watch');art.removeAttribute('aria-hidden');approved.append(art);}}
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
    document.querySelector('#mesh-stats').textContent=`${meshes} solid parts · ${Math.round(triangles).toLocaleString()} triangles · 4 dial lights + cuff activation button`;
    canvas.dataset.meshCount=String(meshes);canvas.dataset.indicatorCount='4';canvas.dataset.activationButtonCount='1';canvas.dataset.ready='true';
    window.addEventListener('pagehide',()=>viewer.dispose(),{once:true});
  }catch(error){console.error('Current Omnitrix 3D could not initialize:',error);document.querySelector('#fallback').hidden=false;canvas.hidden=true;}
}
