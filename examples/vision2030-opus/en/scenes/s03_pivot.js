// 3. Pivot: a galaxy of T cells (12 programmes) reorganises into a neural network.
import * as THREE from 'three';
import { stage, T, scrim, E, clamp, lerp } from '@engine/scene.js';
import { makeParticles } from '@engine/world/world.js';
import { NOISE } from '@engine/engine/glsl.js';
import { rng, lin } from '@engine/engine/util.js';

const N = 60000;
const PAL = ['#ff8a7a', '#ffc36b', '#f6f08a', '#9cf08a', '#62e0c4', '#5cc8ff', '#6f8cff', '#a98bff', '#e48bff', '#ff8bd0', '#ffb3a1', '#c6f7ff'];

export default {
  id: 'pivot', title: 'From biology to AI', enterWith: 'thread',
  beats: [{ dur: 5, hold: 2.5 }, { dur: 6, hold: 3 }],
  notes: [
    'My core work after the Ph.D. was large-scale single-cell analysis: decomposing hundreds of thousands of memory T cells into gene programs and confirming the result across several disease cohorts.',
    'Building on that, I am bringing AI into research. This year I published a practical book on AI drug discovery and took first place at an AI agent hackathon.',
  ],
  create(ctx) {
    const st = stage(ctx, { sky: 'night', fov: 40, look: { tone: 'aces', exposure: 1.0, bloom: 0.9, threshold: 0.9, contrast: 1.08, saturation: 1.12, vignette: 0.32, halation: 0.4, grain: 0.03 } });
    const { scene, cam, ov } = st;
    st.sky.U.uStars.value = 0.7;
    const R = rng(5);
    // cluster centres (a UMAP-like layout) and network node positions
    const C = PAL.map((_, i) => { const a = i / 12 * Math.PI * 2 + R() * 0.4, r = 90 + R() * 70; return [Math.cos(a) * r * 1.5, Math.sin(a) * r * 0.8 + (R() - 0.5) * 40, (R() - 0.5) * 120]; });
    const layers = [6, 10, 12, 10, 6, 3]; const nodes = [];
    layers.forEach((n, L) => { for (let j = 0; j < n; j++) nodes.push([(L - (layers.length - 1) / 2) * 95, (j - (n - 1) / 2) * 34 + 70, 0, L]); });
    const pos = new Float32Array(N * 3), tgt = new Float32Array(N * 3), col = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
    const gauss = () => { let u = 0; for (let k = 0; k < 4; k++) u += R(); return (u - 2) / 1.15; };
    for (let i = 0; i < N; i++) {
      const c = Math.floor(R() * 12), cc = C[c]; const sp = 26 + 18 * (c % 3);
      pos.set([cc[0] + gauss() * sp * 1.4, cc[1] + gauss() * sp, cc[2] + gauss() * sp], i * 3);
      const nd = nodes[Math.floor(R() * nodes.length)];
      const ang = R() * Math.PI * 2, rr = Math.pow(R(), 2) * 7;
      if (R() < 0.82) tgt.set([nd[0] + Math.cos(ang) * rr, nd[1] + Math.sin(ang) * rr, nd[2] + (R() - 0.5) * 6], i * 3);
      else { // particles that become edges
        const L = nd[3]; const nb = nodes.filter((x) => x[3] === L + 1); const m = nb.length ? nb[Math.floor(R() * nb.length)] : nd; const t = R();
        tgt.set([lerp(nd[0], m[0], t), lerp(nd[1], m[1], t), 0], i * 3);
      }
      const k = lin(PAL[c]); col.set(k, i * 3); rnd.set([R(), R(), R(), R()], i * 4);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aT', new THREE.BufferAttribute(tgt, 3)); geo.setAttribute('aC', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aR', new THREE.BufferAttribute(rnd, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const U = { uM: { value: 0 }, uT: { value: 0 }, uPx: { value: 1 }, uA: { value: 1 }, uGold: { value: new THREE.Vector3(...lin('#ffd59a')) } };
    const pts = new THREE.Points(geo, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `precision highp float; in vec3 position,aT,aC; in vec4 aR; uniform mat4 projectionMatrix,modelViewMatrix; uniform float uM,uT,uPx; out vec3 vC; out float vA; ${NOISE}
      void main(){ float d=clamp(uM*1.6-aR.x*.6,0.,1.); d=d*d*(3.-2.*d); vec3 sw=vec3(sin(uT*.5+aR.y*20.),cos(uT*.4+aR.z*20.),sin(uT*.3+aR.w*20.))*2.;
        vec3 mid=mix(position,aT,d)+vec3(0.,0.,sin(d*3.14159)*60.*(aR.y-.5))+sw*(1.-d*.7);
        vec4 mv=modelViewMatrix*vec4(mid,1.); gl_Position=projectionMatrix*mv; float s=mix(1.6+aR.w*1.6,1.3+aR.w,d); gl_PointSize=s*uPx*1000./-mv.z; vC=mix(aC*2.4,vec3(1.,.86,.62)*2.2,d*.85); vA=mix(.6,.75,d); }`,
      fragmentShader: `precision highp float; in vec3 vC; in float vA; out vec4 o; uniform float uA; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float a=exp(-r*3.)*vA*uA; o=vec4(vC*a,a); }` }));
    pts.frustumCulled = false; scene.add(pts);
    const ev = []; nodes.forEach((a) => nodes.forEach((b) => { if (b[3] === a[3] + 1) ev.push(a[0], a[1], a[2], b[0], b[1], b[2]); }));
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ev), 3));
    const eU = { uA: { value: 0 }, uC: { value: new THREE.Vector3(...lin('#ffcf8a')) } };
    const edges = new THREE.LineSegments(eg, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: eU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'precision highp float; in vec3 position; uniform mat4 projectionMatrix,modelViewMatrix; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'precision highp float; out vec4 o; uniform float uA; uniform vec3 uC; void main(){ o=vec4(uC*.5*uA,1.); }' }));
    edges.frustumCulled = false; edges.position.y = 0; pts.position.y = 0; scene.add(edges);
    const dust = makeParticles({ count: 500, box: [900, 500, 600], center: [0, 0, -100], size: [0.5, 1.6], color: '#c9d4ff', intensity: 1.4 });
    scene.add(dust.mesh);
    const sc = scrim(ctx, { mode: 'b', strength: 0.55 }); st.post = (rt) => sc.draw(rt);
    const kick = T(ctx, 'Research direction', 'kicker', { x: 140, y: 120 });
    const a1 = T(ctx, 'Hundreds of thousands of memory T cells', 'h2', { x: 140, y: 770, size: 60 });
    const a2 = T(ctx, 'Many donors · gene-program decomposition · reproduced across disease cohorts', 'body', { x: 144, y: 860, size: 30, color: '#dfe4ff' });
    const a3 = T(ctx, 'Co-first-author paper · under review', 'small', { x: 144, y: 912, color: '#aeb8ff' });
    const b1 = T(ctx, 'From single-cell analysis to AI-driven research', 'h2', { x: 960, y: 800, size: 56, align: 'center' });
    const b2 = T(ctx, '2026  AI drug discovery handbook (first author)    ·    2026  1st place, AI agent hackathon', 'body', { x: 960, y: 890, size: 30, align: 'center', color: '#ffe3bd' });
    ov.add(kick, a1, a2, a3, b1, b2);
    return {
      update(s) {
        const m = s.k(1, 0, 4.2, E.io3);
        U.uM.value = m; U.uT.value = s.t; eU.uA.value = s.k(1, 2.4, 4.6, E.io2) * (1 - s.exit); U.uPx.value = ctx.gfx.H / 1080; dust.U.uT.value = s.t;
        const r = s.t * 0.06 * (1 - m) + 0.4 * (1 - s.enter);
        cam.position.set(Math.sin(r) * lerp(560, 700, m) + s.mouse.x * 30, 40 + s.mouse.y * 20 + lerp(30, 40, m), Math.cos(r) * lerp(560, 700, m) - s.exit * 300);
        cam.lookAt(0, lerp(-30, 10, m), 0);
        U.uA.value = 1 - s.exit * 0.6;
        const ex = clamp(s.exit * 2), q0 = Math.max(s.k(1, 0, 0.7, E.lin), ex);
        kick.show(s.k(0, 0.2, 1.2, E.lin), { style: 'fade', q: ex });
        a1.show(s.k(0, 0.6, 1.8, E.lin), { q: q0 }); a2.show(s.k(0, 1.2, 2.4, E.lin), { style: 'blur', by: 'word', q: q0 }); a3.show(s.k(0, 1.8, 2.8, E.lin), { style: 'fade', q: q0 });
        b1.show(s.k(1, 2.6, 4, E.lin), { style: 'rise', by: 'glyph', stagger: 0.5, q: ex }); b2.show(s.k(1, 3.6, 4.8, E.lin), { style: 'blur', by: 'word', q: ex });
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
