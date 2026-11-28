// 6. The research I want to do: a luminous crystal ring with four stations (agent, drug design, automated lab, learning).
import * as THREE from 'three';
import { stage, T, scrim, E, clamp, lerp } from '@engine/scene.js';
import { makeEnv, crystal, makeParticles, orb } from '@engine/world/world.js';
import { rng, lin } from '@engine/engine/util.js';

const RAD = 6.2;
const ST = [
  { k: 'AI agents', s: 'Hypothesis', t: 'Analyze literature and data to form hypotheses\nand design the next experiment', c: '#4fd2ff' },
  { k: 'AI drug discovery', s: 'Design', t: 'Rank experimental candidates with molecular\nproperty prediction and virtual screening', c: '#ffc56b' },
  { k: 'Automated lab', s: 'Experiment', t: 'Run experiments on automated equipment and record structured results\nAn AI agent for lab operations and records (in development)', c: '#8cf2b4' },
  { k: 'Learn from data', s: 'Learn', t: 'Retrain models on experimental results\nto sharpen the next hypothesis', c: '#c69bff' },
];

export default {
  id: 'research', title: 'Research agenda', enterWith: 'portal',
  beats: [{ dur: 5, hold: 2.5 }, { dur: 4.5, hold: 2.5 }, { dur: 4.5, hold: 2.5 }, { dur: 5, hold: 2.5 }, { dur: 6, hold: 3 }],
  notes: [
    'The research I want to do is closed-loop research that links hypothesis, design, experiment and learning. AI forms hypotheses, automated equipment runs the experiments, and the model retrains on the resulting data.',
    'First, AI agents. They analyze literature and data to form hypotheses, design the next experiment, and report with the evidence attached.',
    'Second, AI drug discovery: ranking experimental candidates with molecular property prediction and virtual screening.',
    'Third, the automated lab. Automated equipment runs experiments and the results are recorded in structured form. As a first step, I am developing an AI agent that supports lab operations and record keeping.',
    'Each turn of this four-step loop sharpens the next hypothesis. Final judgment and approval of experiments stay with the researcher.',
  ],
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 36, near: 0.1, far: 400, clear: 0x2a3070, look: { tone: 'aces', exposure: 0.95, bloom: 0.55, threshold: 1.25, contrast: 1.04, saturation: 1.08, vignette: 0.22, halation: 0.25, grain: 0.022 } });
    const { scene, cam, ov } = st;
    const env = makeEnv(ctx.gfx, { top: '#8c96e8', bottom: '#151a46', horizon: '#d8dcff', lights: [[[0.3, 1, 0.5], '#ffffff', 8, 0.5], [[-1, 0.4, -0.2], '#a8b8ff', 4, 0.6], [[1, 0.2, -0.6], '#ffd2b0', 4, 0.5]] });
    scene.environment = env;
    const bg = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=mix(vec3(.16,.19,.52),vec3(.62,.66,.95),smoothstep(-.3,.75,d.y)); c=mix(c,vec3(1.,.82,.7),exp(-pow(d.y-.02,2.)*28.)*.45); gl_FragColor=vec4(c,1.); }' }));
    scene.add(bg);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(80, 96), new THREE.MeshPhysicalMaterial({ color: 0x1c2260, roughness: 0.3, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.4; scene.add(floor);
    scene.add(new THREE.HemisphereLight(0xc8d0ff, 0x202650, 0.8)); const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(5, 10, 4); scene.add(key);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RAD, 0.42, 48, 240), crystal(env, { tint: '#c9d4ff', att: 4, irid: 0.5 })); ring.rotation.x = Math.PI / 2; scene.add(ring);
    const core = new THREE.Mesh(new THREE.TorusGeometry(RAD, 0.06, 8, 240), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 2.2) })); core.rotation.x = Math.PI / 2; scene.add(core);
    // packets running around the ring
    const NP = 90, R = rng(9), pk = new Float32Array(NP * 4); for (let i = 0; i < NP; i++) pk.set([i / NP, R(), R(), R()], i * 4);
    const pg = new THREE.InstancedBufferGeometry(); const sph = new THREE.SphereGeometry(0.11, 12, 8); pg.index = sph.index; pg.setAttribute('position', sph.getAttribute('position')); pg.setAttribute('aP', new THREE.InstancedBufferAttribute(pk, 4)); pg.instanceCount = NP; pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const PU = { uPh: { value: 0 }, uR: { value: RAD }, uA: { value: 1 } };
    const packets = new THREE.Mesh(pg, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: PU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'precision highp float; in vec3 position; in vec4 aP; uniform mat4 projectionMatrix,modelViewMatrix; uniform float uPh,uR; out float vH; void main(){ float a=(aP.x+uPh)*6.2831853; vec3 c=vec3(cos(a)*uR,(aP.y-.5)*.25,sin(a)*uR); vH=fract(aP.x+uPh); gl_Position=projectionMatrix*modelViewMatrix*vec4(c+position*(.6+aP.z),1.); }',
      fragmentShader: 'precision highp float; in float vH; out vec4 o; uniform float uA; void main(){ vec3 a=vec3(.31,.82,1.),b=vec3(1.,.77,.42),c=vec3(.55,.95,.7),d=vec3(.78,.6,1.); float q=vH*4.; vec3 col=q<1.?mix(a,b,q):q<2.?mix(b,c,q-1.):q<3.?mix(c,d,q-2.):mix(d,a,q-3.); o=vec4(col*4.*uA,1.); }' }));
    packets.frustumCulled = false; scene.add(packets);
    // stations
    const stations = ST.map((d, i) => {
      const a = -Math.PI / 2 + i * Math.PI / 2; const g = new THREE.Group(); g.position.set(Math.cos(a) * RAD, 0.9, Math.sin(a) * RAD); scene.add(g);
      const col = new THREE.Color(...lin(d.c)); const glow = orb({ color: d.c, size: 2.6, intensity: 1.5 }); glow.mesh.position.y = 0.2; g.add(glow.mesh);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.25, 64), crystal(env, { tint: d.c, att: 2 })); base.position.y = -0.75; g.add(base);
      const obj = new THREE.Group(); g.add(obj);
      if (i === 0) { // agent: a nest of nodes and edges
        const ico = new THREE.IcosahedronGeometry(0.85, 1); const pos = ico.getAttribute('position');
        obj.add(new THREE.LineSegments(new THREE.EdgesGeometry(ico), new THREE.LineBasicMaterial({ color: col.clone().multiplyScalar(2.2) })));
        const S = new THREE.SphereGeometry(0.07, 12, 8), m = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(3) });
        for (let k = 0; k < pos.count; k += 3) { const s = new THREE.Mesh(S, m); s.position.fromBufferAttribute(pos, k); obj.add(s); }
        obj.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 3), crystal(env, { tint: d.c })));
      } else if (i === 1) { // molecule
        const S = new THREE.SphereGeometry(0.15, 20, 14), C = new THREE.CylinderGeometry(0.035, 0.035, 1, 8), mm = crystal(env, { tint: '#ffe2b0', att: 2 }), bm = new THREE.MeshStandardMaterial({ color: 0xffc66b, emissive: 0xffa640, emissiveIntensity: 1.2 });
        const P = []; for (let k = 0; k < 6; k++) { const a2 = k / 6 * Math.PI * 2; P.push(new THREE.Vector3(Math.cos(a2) * 0.5, Math.sin(a2) * 0.5, 0)); } P.push(new THREE.Vector3(1.0, 0.4, 0.2), new THREE.Vector3(-0.95, -0.45, 0.1), new THREE.Vector3(1.4, 0.1, -0.2));
        P.forEach((p) => { const s = new THREE.Mesh(S, mm); s.position.copy(p); obj.add(s); });
        const L = (a2, b2) => { const c = new THREE.Mesh(C, bm); const dd = b2.clone().sub(a2); c.position.copy(a2).addScaledVector(dd, 0.5); c.scale.y = dd.length(); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dd.normalize()); obj.add(c); };
        for (let k = 0; k < 6; k++) L(P[k], P[(k + 1) % 6]); L(P[0], P[6]); L(P[3], P[7]); L(P[6], P[8]);
      } else if (i === 2) { // 96-well plate and a pipette head
        const plate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 1.45), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transmission: 0.6, thickness: 0.3, envMap: env })); obj.add(plate);
        const W = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12); const wells = [];
        for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) { const m = new THREE.Mesh(W, new THREE.MeshBasicMaterial({ color: 0x223344 })); m.position.set(-1.0 + c * 0.182, 0.1, -0.64 + r * 0.182); obj.add(m); wells.push(m); }
        const head = new THREE.Group(); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.015, 0.6, 12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transmission: 0.8, envMap: env })); tip.position.y = 0.5; head.add(tip);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.18), new THREE.MeshStandardMaterial({ color: 0xeef0ff, roughness: 0.3, metalness: 0.2 })); arm.position.y = 1.0; head.add(arm); obj.add(head);
        obj.userData = { wells, head }; obj.rotation.x = 0.35;
      } else { // learning: data columns
        const bars = []; for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1, 0.2), crystal(env, { tint: d.c, att: 1.5 })); b.position.set(-0.7 + k * 0.23, 0, 0); obj.add(b); bars.push(b); }
        obj.userData = { bars };
      }
      const label = ctx.text(`${d.s} · ${d.k}`, { size: 44, weight: 700, color: '#ffffff', align: 'center', valign: 'middle', raster: 1.5 });
      const lg = label.in3D(0.0075, { gain: 1.2, depthTest: true }); lg.position.set(0, 1.9, 0); lg.visible = false;
      return { g, obj, glow, label, lg, a };
    });
    const motes = makeParticles({ count: 300, box: [30, 10, 30], center: [0, 1.5, 0], size: [0.02, 0.06], color: '#ffffff', color2: '#c8d0ff', intensity: 2, additive: true });
    scene.add(motes.mesh);
    const sc = scrim(ctx, { mode: 'l', strength: 0.6 }); st.post = (rt) => sc.draw(rt); st.shift = 0.22;
    const ink = '#ffffff';
    const kick = T(ctx, '02  Research agenda', 'kicker', { x: 140, y: 120, color: '#bfc8ff' });
    const t0 = T(ctx, 'Closed-loop research:\nhypothesis · design · experiment · learning', 'h2', { x: 140, y: 250, size: 46, color: ink });
    const t0b = T(ctx, 'AI drug discovery  ×  AI agents  ×  automated lab', 'body', { x: 144, y: 410, size: 27, weight: 600, color: '#ffd9a6' });
    const heads = ST.map((d, i) => T(ctx, `${String(i + 1).padStart(2, '0')}  ${d.k}`, 'h2', { x: 140, y: 250, size: 60, color: ink }));
    const bodies = ST.map((d) => T(ctx, d.t, 'body', { x: 144, y: 350, size: 32, color: '#e4e8ff', leading: 1.55 }));
    const final = T(ctx, 'Researchers keep final judgment\nand approve every experiment', 'h3', { x: 144, y: 500, size: 32, color: '#ffd9a6' });
    const labLink = { place() {} }; // public edition: no external links
    ov.add(kick, t0, t0b, ...heads, ...bodies, final);
    let phase = 0;
    return {
      update(s) {
        const speed = 0.04 + 0.05 * s.p[1] + 0.05 * s.p[2] + 0.06 * s.p[3] + 0.18 * s.k(4, 0, 4, E.io2);
        phase += s.dt * speed; PU.uPh.value = phase; motes.U.uT.value = s.t;
        let focus = -1; for (let b = 1; b <= 4; b++) if (s.p[b] > 0.02) focus = b - 1;
        const fa = focus < 0 ? -0.3 : stations[focus].a; const wide = Math.max(1 - clamp(s.p[1] * 2), s.k(4, 0, 3, E.io3));
        const ang = fa + Math.PI * 0.62 + Math.sin(s.t * 0.1) * 0.05 + (1 - s.enter) * 0.6;
        const dist = lerp(12.5, 21, wide), h = lerp(3.6, 9, wide);
        const tx = lerp(Math.cos(fa) * RAD, 0, wide), tz = lerp(Math.sin(fa) * RAD, 0, wide);
        cam.position.set(tx + Math.cos(ang) * dist + s.mouse.x * 0.6, h + s.mouse.y * 0.5, tz + Math.sin(ang) * dist);
        cam.lookAt(tx - Math.cos(ang) * 2.4 * (1 - wide) , lerp(0.6, -0.6, wide), tz - Math.sin(ang) * 2.4 * (1 - wide));
        stations.forEach((o, i) => {
          const on = focus === i ? 1 : focus < 0 ? 0.6 : 0.35; o.glow.U.uI.value = lerp(o.glow.U.uI.value, 0.6 + 1.8 * on, 0.08); o.obj.rotation.y = s.t * 0.4 + i;
          o.label.alpha = (focus === i ? 0.25 : lerp(0.5, 0.9, on)) * clamp((cam.position.distanceTo(o.g.position) - 9) / 4); o.label.animate(); o.lg.quaternion.copy(cam.quaternion);
          if (i === 2) { const { wells, head } = o.obj.userData; const n = Math.floor(clamp(s.k(3, 0.4, 4.6, E.lin) + s.p[4]) * 96); wells.forEach((w, k) => w.material.color.setRGB(...(k < n ? [0.5, 3.2, 1.6] : [0.12, 0.16, 0.22]))); const c = n % 12, r = Math.floor(n / 12) % 8; head.position.set(-1.0 + c * 0.182, 0.15 + Math.abs(Math.sin(s.t * 6)) * 0.15, -0.64 + r * 0.182); o.obj.rotation.y = 0.5; }
          if (i === 3) o.obj.userData.bars.forEach((b, k) => { const v = 0.3 + (0.25 + 0.75 * clamp(s.p[4] * 1.4)) * (0.4 + 0.6 * Math.abs(Math.sin(k * 1.7 + s.t * 0.6))) * 1.6; b.scale.y = v; b.position.y = v / 2 - 0.6; });
        });
        const ex = clamp(s.exit * 2);
        kick.show(s.k(0, 0.2, 1.2, E.lin), { style: 'fade', q: ex });
        const q0 = Math.max(s.k(1, 0, 0.6, E.lin), ex);
        t0.show(s.k(0, 0.6, 2.2, E.lin), { q: q0, stagger: 0.55 }); t0b.show(s.k(0, 2, 3.2, E.lin), { style: 'blur', by: 'word', q: q0 });
        heads.forEach((t, i) => { const b = i + 1; const q = Math.max(b < 4 ? s.k(b + 1, 0, 0.6, E.lin) : 0, ex); t.show(s.k(b, 0.2, 1.2, E.lin), { q, stagger: 0.4 }); bodies[i].show(s.k(b, 0.7, 2, E.lin), { style: 'blur', by: 'word', q }); });
        final.show(s.k(4, 2.6, 3.8, E.lin), { by: 'word', q: ex });
        labLink.place(144, s.p[4] > 0.05 ? 580 : 490, Math.max(s.k(3, 2.2, 3.0, E.lin), s.p[4] > 0.05 ? 1 : 0) * (1 - ex));
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
