// Renderer core: HDR targets, fullscreen passes, bloom, film post, present.
import * as THREE from 'three';
import { HASH, COLOR } from './glsl.js';

const VS = `precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const FS_HEAD = `precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform vec2 uRes; uniform float uTime;\n`;

export function createGfx(canvas, { headless = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: headless });
  r.autoClear = false;
  r.toneMapping = THREE.NoToneMapping;
  r.outputColorSpace = THREE.LinearSRGBColorSpace;
  r.debug.checkShaderErrors = true;
  const gl = r.getContext();
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');

  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const cam = new THREE.Camera();
  const targets = new Set();

  const g = {
    THREE, r, gl, W: 2, H: 2, aspect: 1, q: 1,
    target({ scale = 1, w = 0, h = 0, samples = 0, depth = false, type = THREE.HalfFloatType, filter = THREE.LinearFilter, wrap = THREE.ClampToEdgeWrapping } = {}) {
      const t = new THREE.WebGLRenderTarget(w || Math.max(2, Math.round(g.W * scale)), h || Math.max(2, Math.round(g.H * scale)), {
        samples, depthBuffer: depth, type, minFilter: filter, magFilter: filter, wrapS: wrap, wrapT: wrap, generateMipmaps: false,
      });
      t._scale = scale; t._fixed = !!w;
      targets.add(t);
      return t;
    },
    resize(W, H) {
      g.W = W; g.H = H; g.aspect = W / H;
      r.setSize(W, H, false);
      for (const t of targets) if (!t._fixed) t.setSize(Math.max(2, Math.round(W * t._scale)), Math.max(2, Math.round(H * t._scale)));
    },
    pass(frag, uniforms = {}, { blending = THREE.NoBlending, transparent = false } = {}) {
      const u = { uRes: { value: new THREE.Vector2() }, uTime: { value: 0 } };
      for (const k in uniforms) u[k] = uniforms[k] && typeof uniforms[k] === 'object' && 'value' in uniforms[k] ? uniforms[k] : { value: uniforms[k] };
      const material = new THREE.RawShaderMaterial({ vertexShader: VS, fragmentShader: FS_HEAD + frag, uniforms: u, glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending, transparent });
      const mesh = new THREE.Mesh(tri, material);
      mesh.frustumCulled = false;
      return {
        u, material,
        render(target, clear = false) {
          u.uRes.value.set(target ? target.width : g.W, target ? target.height : g.H);
          r.setRenderTarget(target || null);
          if (clear) r.clear();
          r.render(mesh, cam);
        },
      };
    },
    // Render a three scene into a target. clear: hex color or null to keep contents.
    draw(scene, camera, target, { clear = 0x000000, depthOnly = false } = {}) {
      r.setRenderTarget(target);
      if (depthOnly) r.clear(false, true, false);
      else if (clear !== null) { r.setClearColor(clear, 1); r.clear(true, true, false); }
      r.render(scene, camera);
    },
  };

  const copy = g.pass('uniform sampler2D tA; void main(){ o=texture(tA,vUv); }', { tA: null });
  g.copy = (src, dst) => { copy.u.tA.value = src.texture || src; copy.render(dst); };

  // Shared scene buffer (multisampled HDR). Scenes draw one after another so one is enough.
  g.hdr = g.target({ samples: 4, depth: true });

  // --- bloom chain ---------------------------------------------------------
  const N = 6, down = [], up = [];
  for (let i = 0; i < N; i++) { const s = 1 / (2 << i); down.push(g.target({ scale: s })); up.push(g.target({ scale: s })); }
  const pDown = g.pass(`uniform sampler2D tA; uniform vec2 uPx; uniform float uThr,uFirst;
    vec3 s(vec2 d){ vec3 c=texture(tA,vUv+d*uPx).rgb; c=min(max(c,0.),vec3(300.)); if(uFirst>.5){ float l=max(c.r,max(c.g,c.b)); float k=max(0.,l-uThr)/max(l,1e-4); c*=k; c/=1.+dot(c,vec3(.2126,.7152,.0722))*.1; } return c; }
    void main(){ vec3 c=s(vec2(0))*.125; c+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125; c+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625; c+=(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125; o=vec4(c,1.); }`,
    { tA: null, uPx: new THREE.Vector2(), uThr: 1, uFirst: 0 });
  const pUp = g.pass(`uniform sampler2D tA,tB; uniform vec2 uPx; uniform float uR;
    void main(){ vec3 c=vec3(0); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); c+=w*texture(tA,vUv+vec2(x,y)*uPx).rgb; } o=vec4(texture(tB,vUv).rgb+c/16.*uR,1.); }`,
    { tA: null, tB: null, uPx: new THREE.Vector2(), uR: 1 });
  const pPost = g.pass(COLOR + HASH + `
    uniform sampler2D tA,tB; uniform float uExp,uBloom,uTone,uCon,uSat,uVig,uGrain,uCA,uHal,uFade,uRays,uStreak; uniform vec3 uLift,uGain,uFadeC,uRayC; uniform vec2 uRayPos;
    vec3 agx(vec3 v){ const mat3 M=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
      v=M*v; v=clamp(log2(max(v,1e-10)),-12.47393,4.026069); v=(v+12.47393)/(4.026069+12.47393);
      vec3 x2=v*v,x4=x2*x2; v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
      const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
      return pow(max(I*v,0.),vec3(2.2)); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 d=vUv-.5; vec3 c;
      if(uCA>0.){ vec2 k=d*dot(d,d)*uCA*.03; c=vec3(texture(tA,vUv-k).r,texture(tA,vUv).g,texture(tA,vUv+k).b); } else c=texture(tA,vUv).rgb;
      c=max(c,0.); vec3 b=texture(tB,vUv).rgb;
      if(uStreak>0.){ vec3 s=vec3(0); float w=0.; for(int i=-10;i<=10;i++){ float f=float(i)/10.; float g=exp(-3.*f*f); s+=g*texture(tB,vUv+vec2(f*.12,0.)).rgb; w+=g; } b+=s/w*uStreak*vec3(.55,.75,1.3); }
      if(uRays>0.){ vec2 dir=(uRayPos-vUv); vec3 s=vec3(0); float w=0.; float j=hash12(gl_FragCoord.xy+fract(uTime)*71.);
        for(int i=0;i<24;i++){ float f=(float(i)+j)/24.; float g=1.-f; s+=g*texture(tB,vUv+dir*f*.9).rgb; w+=g; } b+=s/w*uRays*uRayC; }
      c+=b*uBloom*vec3(1.+uHal*.35,1.,1.-uHal*.35); c*=uExp;
      if(uTone>1.5) c=aces(c); else if(uTone>.5) c=agx(c);
      c=toSrgb(c); c=(c-.5)*uCon+.5; c=mix(vec3(luma(c)),c,uSat); c=c*uGain+uLift*(1.-c);
      c*=1.-uVig*smoothstep(.25,1.05,length(d*vec2(uRes.x/uRes.y,1.)*1.1)); c=mix(c,uFadeC,uFade);
      if(uGrain>0.){ float n=hash13(vec3(gl_FragCoord.xy,fract(uTime*7.3)*97.)); c+=(n-.5)*uGrain*(1.-abs(luma(c)-.5)); }
      o=vec4(clamp(c,0.,1.),1.); }`,
    { tA: null, tB: null, uExp: 1, uBloom: 0, uTone: 1, uCon: 1, uSat: 1, uVig: 0, uGrain: 0, uCA: 0, uHal: 0, uFade: 0, uRays: 0, uStreak: 0, uLift: new THREE.Vector3(), uGain: new THREE.Vector3(1, 1, 1), uFadeC: new THREE.Vector3(), uRayC: new THREE.Vector3(1, 1, 1), uRayPos: new THREE.Vector2(.5, .5) });

  g.post = (src, dst, opt = {}) => {
    const { exposure = 1, bloom = .6, threshold = 1, radius = .85, tone = 'agx', contrast = 1.04, saturation = 1.05, vignette = .35, grain = .035, ca = .25, halation = .3,
      lift = [0, 0, 0], gain = [1, 1, 1], fade = 0, fadeColor = [0, 0, 0], rays = 0, rayPos = [.5, .5], rayColor = [1, 1, 1], streak = 0, time = 0 } = opt;
    let a = src;
    for (let i = 0; i < N; i++) { pDown.u.tA.value = a.texture; pDown.u.uPx.value.set(1 / a.width, 1 / a.height); pDown.u.uFirst.value = i ? 0 : 1; pDown.u.uThr.value = threshold; pDown.render(down[i]); a = down[i]; }
    let b = down[N - 1];
    for (let i = N - 2; i >= 0; i--) { pUp.u.tA.value = b.texture; pUp.u.tB.value = down[i].texture; pUp.u.uPx.value.set(1 / b.width, 1 / b.height); pUp.u.uR.value = radius; pUp.render(up[i]); b = up[i]; }
    const u = pPost.u;
    u.tA.value = src.texture; u.tB.value = up[0].texture; u.uExp.value = exposure; u.uBloom.value = bloom / N * 1.6; u.uTone.value = tone === 'aces' ? 2 : tone === 'agx' ? 1 : 0;
    u.uCon.value = contrast; u.uSat.value = saturation; u.uVig.value = vignette; u.uGrain.value = grain; u.uCA.value = ca; u.uHal.value = halation;
    u.uLift.value.set(...lift); u.uGain.value.set(...gain); u.uFade.value = fade; u.uFadeC.value.set(...fadeColor);
    u.uRays.value = rays; u.uRayPos.value.set(...rayPos); u.uRayC.value.set(...rayColor); u.uStreak.value = streak; u.uTime.value = time;
    pPost.render(dst);
  };

  const pOut = g.pass(HASH + `uniform sampler2D tA; uniform float uBlack; void main(){ vec3 c=texture(tA,vUv).rgb*(1.-uBlack); float n=hash13(vec3(gl_FragCoord.xy,fract(uTime)*61.))+hash13(vec3(gl_FragCoord.xy,fract(uTime)*61.+7.))-1.; o=vec4(c+n/255.,1.); }`, { tA: null, uBlack: 0 });
  g.present = (src, time = 0, black = 0) => { pOut.u.tA.value = src.texture; pOut.u.uTime.value = time; pOut.u.uBlack.value = black; pOut.render(null); };
  return g;
}

// Logical 1920x1080 safe area, centred and contain-fitted in the window.
export function createView() {
  const v = {
    W: 1920, H: 1080, scale: 1, x0: 0, y0: 0, L: 0, R: 1920, T: 0, B: 1080, ppu: 1,
    cam: new THREE.OrthographicCamera(0, 1920, 0, 1080, -1000, 1000),
    resize(W, H) {
      v.W = W; v.H = H; v.scale = Math.min(W / 1920, H / 1080); v.ppu = v.scale;
      v.x0 = (W - 1920 * v.scale) / 2; v.y0 = (H - 1080 * v.scale) / 2;
      v.L = -v.x0 / v.scale; v.R = (W - v.x0) / v.scale; v.T = -v.y0 / v.scale; v.B = (H - v.y0) / v.scale;
      Object.assign(v.cam, { left: v.L, right: v.R, top: v.T, bottom: v.B });
      v.cam.updateProjectionMatrix();
    },
  };
  return v;
}
