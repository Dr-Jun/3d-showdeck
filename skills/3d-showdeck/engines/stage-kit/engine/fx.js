// 3D toolkit shared by the scenes: morphing GPU particles, procedural sky, studio environment,
// glow sprites, draw-on tubes, floors and point-cloud shape generators.
import * as THREE from 'three';
import { HASH, NOISE } from './glsl.js';
import { rng, lin, TAU, clamp, lerp } from './util.js';

// ---------------------------------------------------------------------------------------------
// Morphing particles. Register named shapes (positions + colours), then blend between two of them.
export class Particles {
  constructor(n, { size = 1, turb = 1.2, freq = .35, stagger = .6, jitter = .02, focus = 12, aperture = 0, gain = 1, blending = THREE.AdditiveBlending, depthTest = false } = {}) {
    this.n = n; this.shapes = {}; this.from = null; this.to = null;
    const r = rng(7), rnd = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) rnd[i] = r();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (const k of ['aA', 'aB', 'aCA', 'aCB']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    this.u = { uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: size }, uTurb: { value: turb }, uFreq: { value: freq }, uStagger: { value: stagger }, uJitter: { value: jitter }, uScale: { value: 1000 }, uFocus: { value: focus }, uAperture: { value: aperture }, uGain: { value: gain }, uAlpha: { value: 1 }, uTwinkle: { value: .35 }, uPush: { value: new THREE.Vector4(0, 0, 0, 0) } };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthTest, depthWrite: false, blending,
      vertexShader: `${HASH}${NOISE}
        attribute vec3 aA,aB,aCA,aCB; attribute vec4 aRnd;
        uniform float uMix,uTime,uSize,uTurb,uFreq,uStagger,uJitter,uScale,uFocus,uAperture,uTwinkle; uniform vec4 uPush;
        varying vec3 vC; varying float vA;
        void main(){
          float m=clamp(uMix*(1.+uStagger)-aRnd.x*uStagger,0.,1.); m=m*m*m*(m*(m*6.-15.)+10.);
          vec3 p=mix(aA,aB,m); float w=sin(m*3.14159);
          p+=flow(p*uFreq+aRnd.yzw*6.,uTime*.5)*(uTurb*w+uJitter);
          p+=normalize(p+1e-4)*uPush.w*(.4+aRnd.z)*w;
          vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
          float coc=abs(-mv.z-uFocus)*uAperture;
          float sz=uSize*(.45+aRnd.y*1.1)*uScale/max(-mv.z,.1);
          gl_PointSize=max(sz+coc,1.2);
          float tw=1.-uTwinkle+uTwinkle*(.5+.5*sin(uTime*(1.+aRnd.w*3.)+aRnd.z*40.));
          vA=tw*(sz*sz)/max((sz+coc)*(sz+coc),1e-3)*min(1.,sz/1.2+.35);
          vC=mix(aCA,aCB,m);
        }`,
      fragmentShader: `uniform float uGain,uAlpha; varying vec3 vC; varying float vA;
        void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,0.,d); a=a*a*(1.+2.*smoothstep(.35,0.,d)); gl_FragColor=vec4(vC*uGain*a*vA*uAlpha, a*vA*uAlpha); }`,
    });
    this.mesh = new THREE.Points(g, mat); this.mesh.frustumCulled = false; this.geo = g; this.mat = mat;
  }
  define(name, gen) { // gen: (i, n, out{p:[x,y,z], c:[r,g,b]}) or {pos, col}
    const n = this.n, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), o = { p: [0, 0, 0], c: [1, 1, 1] };
    if (typeof gen === 'function') for (let i = 0; i < n; i++) { o.c[0] = o.c[1] = o.c[2] = 1; gen(i, n, o); pos.set(o.p, i * 3); col.set(o.c, i * 3); }
    else { pos.set(gen.pos.subarray(0, n * 3)); col.set(gen.col.subarray(0, n * 3)); }
    this.shapes[name] = { pos, col }; return this;
  }
  morph(a, b, mix) {
    const g = this.geo;
    if (a !== this.from) { this.from = a; g.attributes.aA.array.set(this.shapes[a].pos); g.attributes.aCA.array.set(this.shapes[a].col); g.attributes.aA.needsUpdate = g.attributes.aCA.needsUpdate = true; }
    if (b !== this.to) { this.to = b; g.attributes.aB.array.set(this.shapes[b].pos); g.attributes.aCB.array.set(this.shapes[b].col); g.attributes.aB.needsUpdate = g.attributes.aCB.needsUpdate = true; }
    this.u.uMix.value = mix;
  }
  // chain: names[0] -> names[1] -> ... with weights w[i] in 0..1 for step i
  chain(names, w) { let k = 0; for (let i = 0; i < w.length; i++) if (w[i] > 0) k = i; this.morph(names[k], names[k + 1], w[k]); }
  tick(s, gfx, stage) { this.u.uTime.value = s.t; const cam = stage ? stage.camera : null; this.u.uScale.value = gfx.H / (2 * Math.tan((cam ? cam.fov : 32) * Math.PI / 360)); if (stage) this.u.uFocus.value = stage.eye.distanceTo(stage.look); }
}

// Sample particle positions from text / drawings rasterised to a 2D canvas.
export function sampleCanvas(draw, { w = 1024, h = 512, count = 20000, scale = .01, depth = .15, seed = 3, threshold = 80 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.strokeStyle = '#fff';
  draw(x, w, h);
  const d = x.getImageData(0, 0, w, h).data, pts = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4] > threshold) pts.push(i, j);
  const r = rng(seed), pos = new Float32Array(count * 3), m = pts.length / 2;
  for (let k = 0; k < count; k++) {
    const q = Math.floor(r() * m) * 2;
    pos[k * 3] = (pts[q] + r() - w / 2) * scale; pos[k * 3 + 1] = -(pts[q + 1] + r() - h / 2) * scale; pos[k * 3 + 2] = (r() - .5) * depth;
  }
  return pos;
}

// ---------------------------------------------------------------------------------------------
// Procedural sky dome: 3-stop gradient, horizon glow, sun, stars, drifting nebula.
export class Sky {
  constructor(o = {}) {
    const q = { top: '#05060d', mid: '#0a1026', bot: '#020207', horizon: '#1b2a6b', horizonK: 6, horizonAmt: .0, sun: [0, .2, -1], sunColor: '#ffd9a8', sunAmt: 0, stars: .0, fog: 0, fogColor: '#2a3d9a', fogScale: 2.2, ...o };
    this.u = {
      uTop: { value: new THREE.Vector3(...lin(q.top)) }, uMid: { value: new THREE.Vector3(...lin(q.mid)) }, uBot: { value: new THREE.Vector3(...lin(q.bot)) },
      uHor: { value: new THREE.Vector3(...lin(q.horizon)) }, uHorK: { value: q.horizonK }, uHorA: { value: q.horizonAmt },
      uSunDir: { value: new THREE.Vector3(...q.sun).normalize() }, uSunCol: { value: new THREE.Vector3(...lin(q.sunColor)) }, uSun: { value: q.sunAmt },
      uStars: { value: q.stars }, uFog: { value: q.fog }, uFogCol: { value: new THREE.Vector3(...lin(q.fogColor)) }, uFogS: { value: q.fogScale }, uTime: { value: 0 }, uDim: { value: 1 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide, depthTest: false, depthWrite: false,
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
      fragmentShader: `${HASH}${NOISE}
        uniform vec3 uTop,uMid,uBot,uHor,uSunDir,uSunCol,uFogCol; uniform float uHorK,uHorA,uSun,uStars,uFog,uFogS,uTime,uDim; varying vec3 vD;
        void main(){ vec3 d=normalize(vD); float h=d.y;
          vec3 c=mix(uMid,uTop,smoothstep(0.,.75,h)); c=mix(c,uBot,smoothstep(0.,-.55,h));
          c+=uHor*uHorA*exp(-abs(h)*uHorK);
          float sd=max(dot(d,uSunDir),0.);
          c+=uSunCol*uSun*(pow(sd,900.)*30.+pow(sd,60.)*.9+pow(sd,8.)*.28+pow(sd,2.)*.06);
          if(uFog>0.){ float f=fbm(d*uFogS+vec3(0.,uTime*.012,uTime*.02)); f=smoothstep(.38,.85,f); float f2=fbm(d*uFogS*2.3-vec3(uTime*.015,0.,3.)); c+=uFogCol*uFog*f*(.4+f2); }
          if(uStars>0.){ vec3 q=d*170.; vec3 id=floor(q); vec3 r=hash33(id); vec3 f=fract(q)-.5; float s=step(.985,r.x)*smoothstep(.22,0.,length(f-(r-.5)*.5));
            s*=.5+.5*sin(uTime*(1.+r.y*3.)+r.z*40.); c+=vec3(.75+r.y*.4,.8+r.z*.25,1.)*s*uStars*3.*smoothstep(-.1,.25,h+.25); }
          gl_FragColor=vec4(c*uDim,1.); }`,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -100;
  }
  set(k, c) { this.u[k].value.set(...lin(c)); }
}

// ---------------------------------------------------------------------------------------------
// Studio environment for PBR reflections: emissive soft-boxes on a dark dome, prefiltered.
const envCache = {};
export function makeEnv(gfx, name = 'studio') {
  if (envCache[name]) return envCache[name];
  const P = {
    studio: { bg: '#05070c', boxes: [['#fff1dc', 9, [0, 9, 2], [9, .2, 6]], ['#9db8ff', 5, [-10, 2, 3], [.2, 7, 6]], ['#ffb27a', 6, [10, 3, -2], [.2, 5, 5]], ['#6f8cff', 2, [0, 1, -11], [14, 6, .2]], ['#ffffff', 3, [0, -6, 0], [12, .2, 12]]] },
    dawn: { bg: '#0a0608', boxes: [['#ffd9a0', 11, [0, 8, -4], [10, .2, 7]], ['#ff9a5c', 8, [11, 1, -3], [.2, 5, 8]], ['#7aa0ff', 4, [-11, 3, 2], [.2, 7, 7]], ['#ffe7c8', 3, [0, 1, 11], [12, 5, .2]], ['#ffb080', 2, [0, -6, 0], [12, .2, 12]]] },
    night: { bg: '#020308', boxes: [['#bcd0ff', 8, [0, 9, 0], [7, .2, 5]], ['#5a7dff', 6, [-10, 2, 2], [.2, 6, 6]], ['#ff7ad9', 3, [10, 2, -3], [.2, 4, 5]], ['#3bd6ff', 3, [0, 2, -11], [10, 4, .2]]] },
  }[name];
  const sc = new THREE.Scene();
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(40, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(...lin(P.bg)), side: THREE.BackSide })));
  for (const [c, k, pos, size] of P.boxes) {
    const l = lin(c), m = new THREE.Mesh(new THREE.BoxGeometry(...size.map(v => v * 2)), new THREE.MeshBasicMaterial({ color: new THREE.Color(l[0] * k, l[1] * k, l[2] * k) }));
    m.position.set(...pos); sc.add(m);
  }
  const pm = new THREE.PMREMGenerator(gfx.r);
  const tex = pm.fromScene(sc, .03).texture; pm.dispose();
  return (envCache[name] = tex);
}

// Soft additive glow billboard (lights, suns, node halos).
let glowTex = null;
export function glow(color = '#ffffff', size = 1, gain = 1) {
  if (!glowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); glowTex = new THREE.CanvasTexture(c);
  }
  const l = lin(color), m = new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(l[0] * gain, l[1] * gain, l[2] * gain), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); s.renderOrder = 3;
  s.setGain = k => m.color.setRGB(l[0] * k, l[1] * k, l[2] * k);
  return s;
}

// Tube that draws itself on (uProg) and carries travelling pulses of light.
export function tube(points, { radius = .02, color = '#ffffff', gain = 2, segments = 160, closed = false, pulses = 2, pulseSpeed = .25, additive = true, dash = 0 } = {}) {
  const curve = typeof points.getPoint === 'function' ? points : new THREE.CatmullRomCurve3(points.map(p => (p.isVector3 ? p : new THREE.Vector3(...p))), closed, 'catmullrom', .5);
  const g = new THREE.TubeGeometry(curve, segments, radius, 8, closed);
  const u = { uProg: { value: 1 }, uStart: { value: 0 }, uTime: { value: 0 }, uCol: { value: new THREE.Vector3(...lin(color)) }, uGain: { value: gain }, uPulses: { value: pulses }, uSpeed: { value: pulseSpeed }, uAlpha: { value: 1 }, uDash: { value: dash } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `varying vec2 vUv; varying vec3 vN,vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uProg,uStart,uTime,uGain,uPulses,uSpeed,uAlpha,uDash; uniform vec3 uCol; varying vec2 vUv; varying vec3 vN,vV;
      void main(){ if(vUv.x>uProg||vUv.x<uStart) discard; float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.5);
        float head=smoothstep(.06,0.,uProg-vUv.x)*step(uProg,.999);
        float pu=0.; if(uPulses>0.){ float q=fract(vUv.x*uPulses-uTime*uSpeed); pu=smoothstep(.12,0.,q)+smoothstep(.985,1.,q); }
        float da=uDash>0.? step(.5,fract(vUv.x*uDash-uTime*.2)) : 1.;
        vec3 c=uCol*uGain*(.55+.45*f+head*3.+pu*2.2); gl_FragColor=vec4(c*uAlpha*da,uAlpha*da); }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.u = u; mesh.curve = curve; mesh.frustumCulled = false;
  return mesh;
}

// Infinite-feeling floor: soft radial falloff, optional grid, fake glossy sheen.
export function floor({ size = 80, color = '#0b0f1c', grid = '#3d5cff', gridAmt = .5, gridScale = 1, fade = 22, y = 0, sheen = .25 } = {}) {
  const u = { uCol: { value: new THREE.Vector3(...lin(color)) }, uGrid: { value: new THREE.Vector3(...lin(grid)) }, uGridAmt: { value: gridAmt }, uScale: { value: gridScale }, uFade: { value: fade }, uSheen: { value: sheen }, uTime: { value: 0 }, uAlpha: { value: 1 }, uPulse: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uCol,uGrid; uniform float uGridAmt,uScale,uFade,uSheen,uTime,uAlpha,uPulse; varying vec3 vW;
      float gl(vec2 p,float w){ vec2 g=abs(fract(p-.5)-.5)/fwidth(p); return 1.-min(min(g.x,g.y)/w,1.); }
      void main(){ float r=length(vW.xz); float f=exp(-r*r/(uFade*uFade));
        float g=gl(vW.xz*uScale,1.2)*.6+gl(vW.xz*uScale*.2,1.6);
        vec3 v=normalize(cameraPosition-vW); float fr=pow(1.-max(v.y,0.),4.);
        float ring=uPulse>0.? smoothstep(.6,0.,abs(r-uPulse*uFade*1.6))*(1.-uPulse) : 0.;
        vec3 c=uCol*(1.+fr*uSheen*6.)+uGrid*(g*uGridAmt+ring*2.);
        gl_FragColor=vec4(c*f*uAlpha,f*uAlpha); }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); mesh.rotation.x = -Math.PI / 2; mesh.position.y = y; mesh.u = u; mesh.renderOrder = -5;
  return mesh;
}

// Ambient dust motes that make the air visible.
export function dust(n = 1500, { box = [30, 16, 30], color = '#9fb4ff', size = .05, gain = .6, seed = 11 } = {}) {
  const r = rng(seed), pos = new Float32Array(n * 3), rnd = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { pos[i * 3] = (r() - .5) * box[0]; pos[i * 3 + 1] = (r() - .5) * box[1]; pos[i * 3 + 2] = (r() - .5) * box[2]; rnd[i * 2] = r(); rnd[i * 2 + 1] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aR', new THREE.BufferAttribute(rnd, 2));
  const u = { uTime: { value: 0 }, uCol: { value: new THREE.Vector3(...lin(color)) }, uSize: { value: size }, uGain: { value: gain }, uScale: { value: 500 }, uBox: { value: new THREE.Vector3(...box) }, uDrift: { value: new THREE.Vector3(.12, .05, .08) }, uAlpha: { value: 1 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 aR; uniform float uTime,uSize,uScale; uniform vec3 uBox,uDrift; varying float vA;
      void main(){ vec3 p=position+uDrift*uTime*(.4+aR.x); p+=vec3(sin(uTime*.3+aR.y*40.),cos(uTime*.23+aR.x*30.),sin(uTime*.19+aR.y*17.))*.3;
        p=(fract(p/uBox+.5)-.5)*uBox; vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        float s=uSize*(.4+aR.y*1.4)*uScale/max(-mv.z,.1); gl_PointSize=max(s,1.); vA=(.4+.6*sin(uTime*(.5+aR.x*2.)+aR.y*50.))*min(1.,s)*smoothstep(.2,2.5,-mv.z); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uGain,uAlpha; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,0.,d); gl_FragColor=vec4(uCol*uGain*a*a*vA*uAlpha,0.); }`,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.u = u;
  p.onBeforeRender = (r, sc, cam) => { u.uScale.value = r.getRenderTarget() ? r.getRenderTarget().height / (2 * Math.tan(cam.fov * Math.PI / 360)) : 800; };
  return p;
}

// ---------------------------------------------------------------------------------------------
// Point-cloud shape generators (return fn(i,n,o) for Particles.define)
export const gen = {
  sphere: (R = 3, colA = '#7aa2ff', colB = '#b28cff', seed = 1) => { const r = rng(seed), a = lin(colA), b = lin(colB); return (i, n, o) => { const p = r.sphere(R * (.96 + r() * .08)); o.p = p; const t = r(); o.c = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }; },
  cloud: (R = 8, col = '#5a78ff', seed = 2, flat = 1) => { const r = rng(seed), c = lin(col); return (i, n, o) => { const p = r.ball(R); o.p = [p[0], p[1] * flat, p[2]]; const k = .3 + r() * .9; o.c = [c[0] * k, c[1] * k, c[2] * k]; }; },
  // double helix along Y with rungs
  helix: ({ R = 1.1, H = 8, turns = 3.2, colA = '#5ad1ff', colB = '#ff7ab8', rung = '#ffe9b0', seed = 3, thick = .09 } = {}) => {
    const r = rng(seed), a = lin(colA), b = lin(colB), g = lin(rung);
    return (i, n, o) => {
      const k = r(); const t = r(), y = (t - .5) * H, th = t * turns * TAU;
      if (k < .36) { o.p = [Math.cos(th) * R + r.gauss() * thick, y + r.gauss() * thick, Math.sin(th) * R + r.gauss() * thick]; o.c = a; }
      else if (k < .72) { o.p = [Math.cos(th + Math.PI) * R + r.gauss() * thick, y + r.gauss() * thick, Math.sin(th + Math.PI) * R + r.gauss() * thick]; o.c = b; }
      else { const steps = Math.round(turns * 10), q = Math.round(t * steps) / steps, yy = (q - .5) * H, tt = q * turns * TAU, s = (r() * 2 - 1) * R * .92; o.p = [Math.cos(tt) * s + r.gauss() * .03, yy + r.gauss() * .03, Math.sin(tt) * s + r.gauss() * .03]; const m = s > 0 ? a : b; o.c = [lerp(g[0], m[0], Math.abs(s / R) ** 2), lerp(g[1], m[1], Math.abs(s / R) ** 2), lerp(g[2], m[2], Math.abs(s / R) ** 2)]; }
    };
  },
  // layered neural network: nodes as dense blobs + sampled edges
  network: ({ layers = [5, 8, 8, 6, 3], W = 9, H = 5.5, node = '#9fd0ff', edge = '#4a63ff', hot = '#ffd27a', seed = 5, nodeR = .16 } = {}) => {
    const r = rng(seed), a = lin(node), e = lin(edge), h = lin(hot), nodes = [];
    layers.forEach((cnt, li) => { for (let k = 0; k < cnt; k++) nodes.push({ x: (li / (layers.length - 1) - .5) * W, y: (cnt > 1 ? (k / (cnt - 1) - .5) : 0) * H * (cnt / Math.max(...layers)) ** .5 * 1.05, z: (r() - .5) * .8, li }); });
    const edges = []; nodes.forEach(p => nodes.forEach(q => { if (q.li === p.li + 1) edges.push([p, q]); }));
    const f = (i, n, o) => {
      if (r() < .3) { const p = r.pick(nodes), d = r.sphere(nodeR * (.75 + r() * .25)); o.p = [p.x + d[0], p.y + d[1], p.z + d[2]]; const hotN = p.li === layers.length - 1; const c = hotN ? h : a; o.c = [c[0] * .7, c[1] * .7, c[2] * .7]; }
      else { const [p, q] = r.pick(edges), t = r(); o.p = [lerp(p.x, q.x, t), lerp(p.y, q.y, t), lerp(p.z, q.z, t)]; const k = .35 + .4 * Math.sin(t * Math.PI); o.c = [e[0] * k, e[1] * k, e[2] * k]; }
    };
    f.nodes = nodes; f.edges = edges; return f;
  },
  // 3D heart: the classic implicit surface, found by bisection along random directions
  heart: ({ S = 1, colA = '#ff5f8f', colB = '#ffc2a8', seed = 9, fill = .25 } = {}) => {
    const r = rng(seed), a = lin(colA), b = lin(colB);
    const F = (x, y, z) => { const q = x * x + 2.25 * z * z + y * y - 1; return q * q * q - x * x * y * y * y - .1125 * z * z * y * y * y; };
    return (i, n, o) => {
      const d = r.sphere(1); let lo = 0, hi = 2;
      for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (F(d[0] * m, d[1] * m, d[2] * m) < 0) lo = m; else hi = m; }
      const k = lo * (r() < fill ? Math.cbrt(r()) : 1) * S, q = r() * .6 + (d[1] * .5 + .5) * .4;
      o.p = [d[0] * k, d[1] * k + .12 * S, d[2] * k]; o.c = [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)];
    };
  },
  ring: ({ R = 3, tube: tb = .04, col = '#ffd27a', tilt = [0, 0, 0], seed = 4, y = 0 } = {}) => {
    const r = rng(seed), c = lin(col), e = new THREE.Euler(...tilt), v = new THREE.Vector3();
    return (i, n, o) => { const t = r() * TAU; v.set(Math.cos(t) * R + r.gauss() * tb, r.gauss() * tb + y, Math.sin(t) * R + r.gauss() * tb).applyEuler(e); o.p = [v.x, v.y, v.z]; const k = .6 + r() * .8; o.c = [c[0] * k, c[1] * k, c[2] * k]; };
  },
  galaxy: ({ R = 9, arms = 3, col = '#7aa2ff', core = '#ffe2b0', seed = 6, thick = .3 } = {}) => {
    const r = rng(seed), c = lin(col), k0 = lin(core);
    return (i, n, o) => { const d = Math.pow(r(), 1.6) * R, arm = Math.floor(r() * arms), th = arm / arms * TAU + d * .55 + r.gauss() * .22; const cb = r.ball(R * .06 * (1 - Math.min(1, d / (R * .25)))); o.p = [Math.cos(th) * d + cb[0], r.gauss() * thick * (.35 + .65 * (1 - d / R)) * .6 + cb[1], Math.sin(th) * d + cb[2]]; const t = clamp(d / R * 1.4); o.c = [lerp(k0[0], c[0], t), lerp(k0[1], c[1], t), lerp(k0[2], c[2], t)]; };
  },
  fromArray: (pos, colFn) => (i, n, o) => { const m = pos.length / 3, k = i % m; o.p = [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]]; if (colFn) o.c = colFn(i, o.p); },
};

// handy material factories ---------------------------------------------------------------------
export const pbr = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...lin(color)), roughness: .35, metalness: 0, envMapIntensity: 1, ...o });
export const emissive = (color, gain = 2, o = {}) => { const l = lin(color); return new THREE.MeshBasicMaterial({ color: new THREE.Color(l[0] * gain, l[1] * gain, l[2] * gain), ...o }); };
export function lights(scene, { key = '#fff2df', keyAmt = 2.4, keyPos = [5, 8, 6], fill = '#6f8cff', fillAmt = .8, fillPos = [-7, 2, 4], rim = '#ffb27a', rimAmt = 1.6, rimPos = [-2, 5, -8], amb = '#1a2240', ambAmt = .5 } = {}) {
  const mk = (c, a, p) => { const l = new THREE.DirectionalLight(new THREE.Color(...lin(c)), a); l.position.set(...p); scene.add(l); return l; };
  const L = { key: mk(key, keyAmt, keyPos), fill: mk(fill, fillAmt, fillPos), rim: mk(rim, rimAmt, rimPos), amb: new THREE.AmbientLight(new THREE.Color(...lin(amb)), ambAmt) };
  scene.add(L.amb); return L;
}
