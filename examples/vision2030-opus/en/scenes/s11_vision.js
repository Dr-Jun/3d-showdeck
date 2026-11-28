// 11. Finale: sunrise over the cloud sea; two threads of light (AI prediction, experimental validation) twist into one helix.
import * as THREE from 'three';
import { stage, T, E, clamp, lerp, scrim } from '@engine/scene.js';
import { makeClouds, makeThread, makeParticles, orb } from '@engine/world/world.js';

function helixPts(phase, n = 260) {
  const P = [];
  const side = phase === 0 ? -1 : 1;
  for (let i = 0; i <= 40; i++) { const t = i / 40; P.push(new THREE.Vector3(side * lerp(900, 60, E.io2(t)), lerp(20, 90, t), lerp(-200, -600, t) + Math.sin(t * 3) * 40)); }
  for (let i = 1; i <= n; i++) { const t = i / n; const a = t * Math.PI * 9 + phase * Math.PI; const r = lerp(120, 60, t); P.push(new THREE.Vector3(Math.cos(a) * r, 90 + t * 640, -600 + Math.sin(a) * r)); }
  return P;
}

export default {
  id: 'vision', title: 'Closing: prediction and validation', enterWith: 'thread',
  beats: [{ dur: 7, hold: 2, delay: 0.5 }, { dur: 5, hold: 4 }, { dur: 6, hold: 6 }],
  notes: [
    'The two threads of light are AI prediction and experimental validation.',
    'Vision 2030 is about binding these two strands into one line of research.',
    'Thank you.',
  ],
  create(ctx) {
    const st = stage(ctx, { sky: 'golden', fov: 42, look: { tone: 'aces', exposure: 0.95, bloom: 0.9, threshold: 0.95, contrast: 1.08, saturation: 1.16, vignette: 0.3, halation: 0.6, grain: 0.025 } });
    const { scene, cam, ov } = st;
    const clouds = makeClouds(st.sky.U, { seed: 14, count: 190, area: [-1800, 1800, -3000, 300], y: -80, scale: 1.25 }); scene.add(clouds.mesh);
    const A = makeThread(helixPts(0), { radius: 3.4, color: '#ffc27a', intensity: 5, seg: 1600, halo: 4.5 }); scene.add(A.group);
    const B = makeThread(helixPts(1), { radius: 3.4, color: '#8fd8ff', intensity: 5, seg: 1600, halo: 4.5 }); scene.add(B.group);
    const rungs = new THREE.Group(); scene.add(rungs); const rM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.1, 1.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 4; i < 64; i++) { const t = i / 64; const a = t * Math.PI * 9; const r = lerp(120, 60, t); const p1 = new THREE.Vector3(Math.cos(a) * r, 90 + t * 640, -600 + Math.sin(a) * r), p2 = new THREE.Vector3(Math.cos(a + Math.PI) * r, 90 + t * 640, -600 + Math.sin(a + Math.PI) * r); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1, 6), rM); m.position.copy(p1).add(p2).multiplyScalar(0.5); m.scale.y = p1.distanceTo(p2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize()); m.userData.t = t; rungs.add(m); }
    const sun = orb({ color: '#ffe2b0', size: 380, intensity: 1.6 }); sun.mesh.position.set(0, 980, -1700); scene.add(sun.mesh);
    const meet = orb({ color: '#fff3e0', size: 60, intensity: 0 }); meet.mesh.position.set(0, 90, -600); scene.add(meet.mesh);
    const dust = makeParticles({ count: 1400, box: [1800, 900, 1600], center: [0, 300, -700], size: [0.8, 3], color: '#ffe8c8', color2: '#cfe6ff', intensity: 2, drift: [0, 6, 0] }); scene.add(dust.mesh);
    const sc = scrim(ctx, { mode: 'b', strength: 0.5 }); st.post = (rt) => sc.draw(rt);
    const head = T(ctx, 'Prediction meets validation', 'title', { x: 960, y: 800, size: 92, align: 'center', valign: 'middle' });
    const sub = T(ctx, 'Two strands, one line of research', 'h3', { x: 960, y: 900, size: 40, align: 'center', color: '#fff0de' });
    const sig = T(ctx, 'VISION 2030  ·  RESEARCHER A', 'kicker', { x: 960, y: 972, align: 'center' });
    ov.add(head, sub, sig);
    return {
      update(s) {
        const d = s.k(0, 0, 6.5, E.io2), rise = s.k(1, 0, 5, E.io2) * 0.5 + s.k(2, 0, 6, E.io2) * 0.5;
        const draw = lerp(0, 0.34, d) + rise * 0.66; A.set(draw); B.set(draw); A.U.uT.value = B.U.uT.value = s.t;
        rungs.children.forEach((m) => { m.visible = m.userData.t < draw * 1.08 - 0.05; }); rM.opacity = 0.35 * clamp(rise * 3);
        meet.U.uI.value = 5 * clamp(d * 3 - 2) * (1 - rise); sun.U.uI.value = 1.2 + 1.8 * rise;
        dust.U.uT.value = s.t; clouds.U.uT.value = s.t;
        st.sky.U.uSunDir.value.set(0, lerp(0.02, 0.16, rise), -1).normalize();
        const ent = 1 - s.enter;
        cam.position.set(s.mouse.x * 20 + Math.sin(s.t * 0.04) * 20, lerp(120, 330, rise) + s.mouse.y * 10 + ent * 60, lerp(300, 420, rise) + ent * 200);
        cam.lookAt(0, lerp(110, 540, rise), -620);
        const ex = clamp(s.exit * 2);
        head.show(s.k(1, 0.6, 2.2, E.lin), { style: 'rise', by: 'glyph', stagger: 0.4, q: ex });
        sub.show(s.k(1, 1.8, 3.0, E.lin), { style: 'blur', by: 'word', q: ex });
        sig.show(s.k(2, 1.0, 2.2, E.lin), { style: 'fade', q: ex });
        s.once('vision', s.beat === 1 && s.at(1) > 0.5, () => ctx.sfx('shimmer', { gain: 0.8 }));
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
