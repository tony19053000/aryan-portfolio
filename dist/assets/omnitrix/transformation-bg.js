/* Organic transformation field. Decorative, self-contained, and safe to remount. */
(function () {
  'use strict';

  var instances = new WeakMap();
  var TAU = Math.PI * 2;


  // A continuous signed-distance field lets membranes actually join and divide.
  function livingField(root) {
    var canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var vertex = 'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
    var fragment = `precision mediump float;
      uniform vec2 resolution;
      uniform float clock;
      uniform float scrollDepth;
      uniform vec3 pointer;
      float merge(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
      float cells(vec2 p,float t,float seed,float size){
        float d=10.;
        for(int i=0;i<18;i++){
          float n=float(i), h=n*2.39996+seed;
          vec2 center=vec2(sin(h*1.37),cos(h*.93))*vec2(1.65,1.24);
          center+=vec2(sin(t*.40+h),cos(t*.33+h*1.7))*.29;
          vec2 q=p-center;
          float angle=atan(q.y,q.x);
          float radius=size*(.75+.28*sin(h*2.7+t*.49));
          radius*=1.+.19*sin(angle*3.+h+t*.85)+.10*cos(angle*2.-t*1.15+h);
          q.x*=1.+.22*sin(t*.63+h);
          q.y*=1.+.19*cos(t*.71+h);
          d=merge(d,length(q)-radius,.13);
        }
        return d;
      }
      void main(){
        vec2 uv=gl_FragCoord.xy/resolution;
        vec2 p=(uv-.5)*vec2(resolution.x/resolution.y,1.)*2.;
        p*=mix(1.45,1.,smoothstep(.6,1.2,resolution.x/resolution.y));
        float t=clock;
        vec2 cursor=(pointer.xy-.5)*vec2(resolution.x/resolution.y,1.)*2.;
        cursor*=mix(1.45,1.,smoothstep(.6,1.2,resolution.x/resolution.y));
        vec2 delta=p-cursor;
        float reach=exp(-dot(delta,delta)*3.8)*pointer.z;
        // A soft local current pushes and curls the membranes around the cursor.
        p+=reach*(delta*.30+vec2(-delta.y,delta.x)*.22);
        p+=(pointer.xy-.5)*.055*pointer.z;
        // Liquid coordinate warp makes the whole medium stretch and circulate.
        p+=.09*vec2(sin(p.y*3.+t*.48),cos(p.x*2.7-t*.43));
        p.y+=scrollDepth*.00014;
        float zoom=1.04+.10*sin(t*.27);
        float nearCell=cells(p/zoom,t,1.8,.25);
        float farCell=cells(p*1.72+vec2(t*.028,-t*.021),t*.8,9.2,.20);
        float nearRim=exp(-abs(nearCell)*34.);
        float nearHaze=exp(-abs(nearCell)*8.);
        float farRim=exp(-abs(farCell)*24.);
        float inside=smoothstep(-.14,.035,nearCell);
        vec3 color=mix(vec3(.002,.028,.007),vec3(.018,.145,.012),inside);
        color+=vec3(.035,.27,.008)*nearHaze;
        color+=vec3(.15,.48,.015)*nearRim;
        color+=vec3(.028,.19,.006)*farRim*(.28+.72*inside);
        // Moving fine cellular haze fills the spaces between foreground membranes.
        float fog=sin(p.x*4.+t*.4)*cos(p.y*3.-t*.3)*.5+.5;
        color+=vec3(.005,.035,.002)*fog;
        float center=exp(-pow((uv.x-.52)*2.8,2.)-pow((uv.y-.49)*1.4,2.));
        color*=1.-center*.65;
        float vignette=1.-.28*length(uv-.5);
        gl_FragColor=vec4(color*vignette,1.);
      }`;
    function shader(type, source) {
      var value = gl.createShader(type);
      gl.shaderSource(value, source); gl.compileShader(value);
      if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) { gl.deleteShader(value); return null; }
      return value;
    }
    var vs=shader(gl.VERTEX_SHADER,vertex), fs=shader(gl.FRAGMENT_SHADER,fragment);
    if (!vs || !fs) { if(vs)gl.deleteShader(vs); if(fs)gl.deleteShader(fs); return null; }
    var program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return null;}
    gl.useProgram(program);
    var buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    var position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    var res=gl.getUniformLocation(program,'resolution'), timer=gl.getUniformLocation(program,'clock'), depth=gl.getUniformLocation(program,'scrollDepth'), pointerUniform=gl.getUniformLocation(program,'pointer');
    canvas.className='transformation-bg';canvas.setAttribute('aria-hidden','true');canvas.dataset.renderer='living-field';
    root.prepend(canvas);root.classList.add('has-transformation-bg');
    var cursor={x:.5,y:.5,strength:0}, aim={x:.5,y:.5,strength:0};
    var finePointer=matchMedia('(hover: hover) and (pointer: fine)');
    var reduced=matchMedia('(prefers-reduced-motion: reduce)'), raf=0,last=0,time=0,alive=true;
    function movePointer(event){if(event.pointerType==='touch'||!finePointer.matches||reduced.matches)return;aim.x=event.clientX/innerWidth;aim.y=1-event.clientY/innerHeight;aim.strength=1;}
    function leavePointer(){aim.strength=0;}
    function draw(){cursor.x+=(aim.x-cursor.x)*.09;cursor.y+=(aim.y-cursor.y)*.09;cursor.strength+=((reduced.matches?0:aim.strength)-cursor.strength)*.09;gl.uniform3f(pointerUniform,cursor.x,cursor.y,cursor.strength);gl.uniform2f(res,canvas.width,canvas.height);gl.uniform1f(timer,time);gl.uniform1f(depth,reduced.matches?0:window.scrollY);gl.drawArrays(gl.TRIANGLES,0,6);}
    function tick(now){raf=0;if(!alive||document.hidden||reduced.matches)return;if(!last||now-last>=1000/30){time+=last?Math.min((now-last)/1000,.1):0;last=now;draw();}raf=requestAnimationFrame(tick);}
    function start(){if(alive&&!raf&&!document.hidden&&!reduced.matches){last=0;raf=requestAnimationFrame(tick);}}
    function resize(){var scale=innerWidth<700?.7:.8;canvas.width=Math.round(innerWidth*scale);canvas.height=Math.round(innerHeight*scale);gl.viewport(0,0,canvas.width,canvas.height);draw();start();}
    function sync(){cancelAnimationFrame(raf);raf=0;draw();start();}
    function lost(event){event.preventDefault();cancelAnimationFrame(raf);raf=0;}
    function restored(){if(alive)window.initTransformationBackground(root);}
    canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
    window.addEventListener('pointermove',movePointer,{passive:true});document.documentElement.addEventListener('pointerleave',leavePointer);window.addEventListener('blur',leavePointer);
    window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);resize();
    return function(){alive=false;window.removeEventListener('pointermove',movePointer);document.documentElement.removeEventListener('pointerleave',leavePointer);window.removeEventListener('blur',leavePointer);canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);cancelAnimationFrame(raf);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);canvas.remove();root.classList.remove('has-transformation-bg');};
  }

  window.initTransformationBackground = function (root) {
    root = root || document.querySelector('.pokemon-theme');
    if (!root) return function () {};
    if (instances.has(root)) instances.get(root)();

    var accelerated = livingField(root);
    if (accelerated) {
      var stop = function () { var current=instances.get(root); if(current && current!==stop){current();return;} accelerated(); instances.delete(root); };
      instances.set(root, stop);
      return stop;
    }
    var canvas = document.createElement('canvas');
    canvas.className = 'transformation-bg';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('role', 'presentation');
    var ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return function () {};

    root.prepend(canvas);
    root.classList.add('has-transformation-bg');

    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var width = 0;
    var height = 0;
    var ratio = 1;
    var cells = [];
    var base;
    var veil;
    var vignette;
    var frame = 0;
    var lastFrame = 0;
    var time = 0;
    var scroll = window.scrollY || 0;
    var alive = true;

    function randomGenerator(seed) {
      return function () {
        seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
        return (seed >>> 0) / 4294967296;
      };
    }

    function createCells() {
      var random = randomGenerator(101028);
      var mobile = width < 700;
      var counts = mobile ? [11, 8, 5] : [21, 15, 9];
      cells = [];
      counts.forEach(function (count, layer) {
        for (var i = 0; i < count; i++) {
          // Most large cells sit beside the reading column; small cells fill the depth.
          var edge = i % 2;
          var x = layer === 0 ? random() : (edge ? 0.80 + random() * 0.24 : random() * 0.24 - 0.04);
          var size = (layer === 0 ? 21 : layer === 1 ? 56 : 100) + random() * (layer === 0 ? 35 : layer === 1 ? 59 : 78);
          cells.push({
            x: x,
            y: (i + random()) / count,
            size: size * (mobile ? 0.67 : Math.min(1.2, width / 1300)),
            layer: layer,
            phase: random() * TAU,
            rotation: random() * TAU,
            stretch: 0.76 + random() * 0.55,
            lobes: 2 + Math.floor(random() * 3),
            wobble: 0.16 + random() * 0.13,
            speed: 0.65 + random() * 0.45,
            alpha: layer === 0 ? 0.31 : layer === 1 ? 0.56 : 0.80,
            direction: random() > 0.5 ? 1 : -1
          });
        }
      });
    }

    // Closed Catmull-Rom spline gives soft, lobed membranes without polygon corners.
    function membrane(cell, phase) {
      var points = [];
      var count = 20;
      for (var i = 0; i < count; i++) {
        var a = i / count * TAU;
        var radius = 0.88 + cell.wobble * Math.sin(a * cell.lobes + cell.phase + phase * 0.42)
          + 0.085 * Math.sin(a * 3 - cell.phase + phase * 0.27)
          + 0.055 * Math.cos(a * 5 + cell.phase - phase * 0.17);
        points.push({ x: Math.cos(a) * radius, y: Math.sin(a) * radius });
      }
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (var j = 0; j < count; j++) {
        var p0 = points[(j + count - 1) % count];
        var p1 = points[j];
        var p2 = points[(j + 1) % count];
        var p3 = points[(j + 2) % count];
        ctx.bezierCurveTo(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6,
          p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6, p2.x, p2.y);
      }
      ctx.closePath();
    }

    function drawCell(cell) {
      var phase = time * cell.speed;
      var radius = cell.size * (1 + Math.sin(time * 0.7 + cell.phase) * (0.07 + cell.layer * 0.025));
      var margin = radius * 1.8;
      var span = height + margin * 2;
      var depth = (cell.layer + 1) * 0.027;
      var y = cell.y * span - margin + Math.cos(phase + cell.phase) * (35 + cell.layer * 28)
        - (motion.matches ? 0 : scroll * depth);
      y = ((y + margin) % span + span) % span - margin;
      var x = cell.x * width + Math.sin(phase * 0.73 + cell.phase) * (40 + cell.layer * 32);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(cell.rotation + Math.sin(phase * 0.32) * 0.16 * cell.direction);
      ctx.scale(radius * cell.stretch, radius);
      membrane(cell, phase);
      ctx.globalAlpha = cell.alpha;

      // A broad green halo surrounds an almost black cell interior.
      ctx.strokeStyle = 'rgba(40,210,16,0.045)';
      ctx.lineWidth = 0.44;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(60,238,21,0.085)';
      ctx.lineWidth = 0.27;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(74,240,22,0.17)';
      ctx.lineWidth = 0.15;
      ctx.stroke();

      var interior = ctx.createRadialGradient(-0.15, -0.18, 0.10, 0, 0, 1.18);
      interior.addColorStop(0, '#000b05');
      interior.addColorStop(0.52, '#011208');
      interior.addColorStop(0.76, '#063b0c');
      interior.addColorStop(1, '#187c13');
      ctx.fillStyle = interior;
      ctx.fill();

      var rim = ctx.createLinearGradient(-1, -1, 1, 1);
      rim.addColorStop(0, 'rgba(135,255,48,0.87)');
      rim.addColorStop(0.38, 'rgba(73,216,22,0.69)');
      rim.addColorStop(0.73, 'rgba(23,107,13,0.34)');
      rim.addColorStop(1, 'rgba(72,198,19,0.62)');
      ctx.strokeStyle = rim;
      ctx.lineWidth = cell.layer === 0 ? 0.055 : 0.037;
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, width, height);
      cells.forEach(drawCell);
      // An elliptical veil keeps the reading column calm without hiding the field.
      ctx.save();
      ctx.translate(width * 0.5, height * 0.47);
      ctx.scale(width * 0.60, height * 0.98);
      ctx.fillStyle = veil;
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    }

    function tick(now) {
      frame = 0;
      if (!alive || document.hidden || motion.matches) return;
      if (!lastFrame || now - lastFrame >= 1000 / 30) {
        time += lastFrame ? Math.min((now - lastFrame) / 1000, 0.08) : 0;
        lastFrame = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    function start() {
      if (alive && !frame && !motion.matches && !document.hidden) {
        lastFrame = 0;
        frame = requestAnimationFrame(tick);
      }
    }

    function resize() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      ratio = Math.min(window.devicePixelRatio || 1, width < 700 ? 1 : 1.35);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      base = ctx.createLinearGradient(0, 0, width, height);
      base.addColorStop(0, '#0b390e');
      base.addColorStop(0.48, '#042515');
      base.addColorStop(1, '#103e0b');
      // Created in the same transform as the eventual fill, so the gradient is elliptical.
      ctx.save();
      ctx.translate(width * 0.5, height * 0.47);
      ctx.scale(width * 0.60, height * 0.98);
      veil = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      veil.addColorStop(0, 'rgba(2,18,11,0.88)');
      veil.addColorStop(0.48, 'rgba(2,20,12,0.72)');
      veil.addColorStop(0.82, 'rgba(2,18,9,0.15)');
      veil.addColorStop(1, 'rgba(2,18,9,0)');
      ctx.restore();
      vignette = ctx.createRadialGradient(width * 0.5, height * 0.45, width * 0.15,
        width * 0.5, height * 0.45, Math.max(width, height) * 0.86);
      vignette.addColorStop(0, 'rgba(0,7,3,0)');
      vignette.addColorStop(1, 'rgba(0,7,3,0.50)');
      createCells();
      draw();
      start();
    }

    function onScroll() { scroll = window.scrollY || 0; }
    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else start();
    }
    function onMotion() {
      cancelAnimationFrame(frame);
      frame = 0;
      draw();
      start();
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    motion.addEventListener('change', onMotion);
    resize();

    function cleanup() {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      motion.removeEventListener('change', onMotion);
      canvas.remove();
      root.classList.remove('has-transformation-bg');
      instances.delete(root);
    }
    instances.set(root, cleanup);
    return cleanup;
  };
})();
