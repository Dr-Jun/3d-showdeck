// 1. Title: dawn above a sea of clouds; a thread of light writes "2030" across the sky.
import * as THREE from 'three';
import { stage, T, reveal, scrim, E, clamp, lerp, beatMix } from '@engine/scene.js';
import { makeClouds, makeThread, makeParticles } from '@engine/world/world.js';

// one continuous pen stroke through 2 0 3 0 (unit digits, y up)
function strokeDigits() {
  const P = [];
  const arc = (cx, cy, rx, ry, a0, a1, n, ox) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([ox + cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } };
  const line = (x0, y0, x1, y1, n, ox) => { for (let i = 1; i <= n; i++) P.push([ox + x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
  const D = 1.42;
  // 2
  arc(0.5, 1.12, 0.46, 0.44, Math.PI * 0.92, -Math.PI * 0.18, 26, 0); line(0.5 + Math.cos(-Math.PI * 0.18) * 0.46, 1.12 + Math.sin(-Math.PI * 0.18) * 0.44, 0.02, 0.02, 14, 0); line(0.02, 0.02, 1.0, 0.02, 8, 0);
  // swoop into 0 (start at top)
  P.push([D * 1 - 0.1, 0.5], [D * 1 + 0.2, 1.4]);
  arc(0.5, 0.8, 0.48, 0.8, Math.PI * 0.5, Math.PI * 2.5, 48, D);
  // swoop into 3
  P.push([D * 2 - 0.05, 1.3], [D * 2 + 0.1, 1.5]);
  arc(0.48, 1.2, 0.4, 0.38, Math.PI * 0.85, -Math.PI * 0.5, 30, D * 2); arc(0.5, 0.42, 0.46, 0.42, Math.PI * 0.5, -Math.PI * 0.82, 32, D * 2);
  // swoop into last 0
  P.push([D * 3 - 0.2, 0.3], [D * 3 + 0.2, 1.45]);
  arc(0.5, 0.8, 0.48, 0.8, Math.PI * 0.5, Math.PI * 2.5, 48, D * 3);
  // tail flourish off to the right
  P.push([D * 3 + 0.95, 1.1], [D * 3 + 1.6, 1.9], [D * 3 + 2.6, 2.3]);
  return P;
}

export default {
  id: 'title', title: 'Vision 2030', enterWith: 'fade',
  beats: [{ dur: 7, hold: 1.5, delay: 0.6 }, { dur: 5, hold: 2 }],
  notes: [
    'Vision 2030 is the four-year plan of one researcher moving from bioscience to AI-driven research.',
    'The talk has four parts: career so far, the research agenda, the roadmap to 2030, and a closing.',
  ],
  create(ctx) {
    const st = stage(ctx, { sky: 'dawn', fov: 38, look: { tone: 'aces', bloom: 0.7, threshold: 1.05, exposure: 0.92, contrast: 1.08, saturation: 1.16, vignette: 0.26, halation: 0.45, grain: 0.028 } });
    const { scene, cam, ov } = st;
    const clouds = makeClouds(st.sky.U, { seed: 7, count: 120, area: [-1600, 1600, -2900, -80], y: -70, scale: 1.2 });
    scene.add(clouds.mesh);
    const pts = strokeDigits().map(([x, y]) => new THREE.Vector3((x - 3.1) * 78, 150 + y * 78, -760 + Math.sin(x * 1.3) * 22));
    pts.unshift(new THREE.Vector3(-520, 40, -1400), new THREE.Vector3(-380, 140, -1000));
    const thread = makeThread(pts, { radius: 2.1, color: '#ffd6a0', intensity: 11, seg: 1400, halo: 5 });
    scene.add(thread.group);
    const dust = makeParticles({ count: 700, box: [1400, 500, 1400], center: [0, 140, -600], size: [0.8, 2.6], color: '#ffe6c8', color2: '#c9d2ff', intensity: 2.2, drift: [3, 2, 0] });
    scene.add(dust.mesh);
    const head = makeParticles({ count: 160, box: [60, 60, 60], center: [0, 0, 0], size: [0.6, 2.4], color: '#fff0d0', intensity: 6, drift: [0, 10, 0], twinkle: 1 });
    scene.add(head.mesh);
    const sc = scrim(ctx, { mode: 'bl', strength: 0.5 });
    st.post = (rt) => sc.draw(rt);
    const kick = T(ctx, 'VISION 2030', 'kicker', { x: 140, y: 700 });
    const ttl = T(ctx, 'Researcher A · The Next Four Years', 'title', { x: 136, y: 752, size: 80 });
    const sub = T(ctx, '2026–2030 research plan', 'body', { x: 140, y: 884, size: 34, color: '#f4ecff' });
    const items = ['Career so far', 'Research agenda', 'Roadmap to 2030', 'Closing: prediction and validation'].map((s, i) => T(ctx, `${String(i + 1).padStart(2, '0')}   ${s}`, 'body', { x: 140, y: 720 + i * 58, size: 34, weight: 600 }));
    const date = T(ctx, '2026. 11', 'small', { x: 1780, y: 980, align: 'right', color: '#eef0ff' });
    ov.add(kick, ttl, sub, ...items, date);
    return {
      update(s) {
        const story = beatMix(s);
        const u = s.k(0, 0, 6.2, E.io2);
        thread.set(lerp(0.0, 0.985, u)); thread.U.uT.value = s.t;
        const hp = thread.at(Math.max(0.001, thread.U.uDraw.value)); head.U.uCtr.value.copy(hp); head.U.uA.value = clamp(1 - s.k(0, 5.6, 7)) * clamp(u * 10); head.U.uT.value = s.t; dust.U.uT.value = s.t;
        const fly = s.k(1, 0.5, 5, E.io3);
        cam.position.set(Math.sin(s.t * 0.05) * 30 + s.mouse.x * 18, 70 + s.mouse.y * 8 + fly * 30 - s.exit * 50, 160 - story * 10 - fly * 180 - s.exit * 260);
        cam.lookAt(0, 175 + fly * 10 - s.exit * 60, -760);
        clouds.U.uT.value = s.t;
        st.sky.U.uSunDir.value.set(0.5, 0.035 + 0.02 * u, -1).normalize();
        // text: title on beat 0, agenda on beat 1
        const q1 = s.k(1, 0, 0.6, E.lin);
        reveal(kick, s, 0, { a: 1.2, z: 2.2, style: 'fade', keep: true });
        ttl.show(s.k(0, 2.0, 3.4, E.lin), { style: 'rise', by: 'glyph', stagger: 0.5, q: q1 });
        sub.show(s.k(0, 3.2, 4.6, E.lin), { style: 'blur', by: 'word', q: q1 });
        items.forEach((t, i) => t.show(s.k(1, 0.5 + i * 0.35, 1.5 + i * 0.35, E.lin), { style: 'rise', by: 'line', q: clamp(s.exit * 2) }));
        date.show(s.k(0, 4, 5, E.lin), { style: 'fade', q: clamp(s.exit * 2) });
        kick.y = lerp(700, 640, q1);
        sc.set(0.42 + 0.1 * q1);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
