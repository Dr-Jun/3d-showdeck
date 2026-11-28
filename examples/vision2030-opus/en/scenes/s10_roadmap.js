// 10. Roadmap 2026–2030: flying along the thread through five gates over the clouds, then a detailed
// two-lane timeline (research, funding and career).
import * as THREE from 'three';
import { stage, T, scrim, E, clamp, lerp, beatMix } from '@engine/scene.js';
import { makeClouds, makeThread, makeParticles, orb, blendSky } from '@engine/world/world.js';

const W = [
  { y: '2026.12 – 2027 H1', k: 'AI research ramps up · foundation', b: ['Finalize the research topic', 'Build AI analysis and data systems', 'Design automated experiments'] },
  { y: '2027 H2', k: 'First results', b: ['Present first results at conferences', 'Submit first paper'] },
  { y: '2028 H1', k: 'Consolidate the record', b: ['Submit further papers', 'Co-first-author paper published (goal)', 'Apply for independent funding (goal)'] },
  { y: '2028 H2', k: 'Prepare to work independently', b: ['Write up the research plan', 'Advance the autonomous-experiment platform'] },
  { y: '2029 – 2030', k: 'Independent lab', b: ['Pursue a faculty position (goal)', 'Launch an AI drug discovery & automated-experiment lab (goal)'] },
];
// months since 2026-10 on the board
const M0 = 2026 * 12 + 9, M1 = 2030 * 12 + 12;
const mo = (y, m) => y * 12 + (m - 1);

export default {
  id: 'roadmap', title: '2026–2030 Roadmap', enterWith: 'cloud',
  beats: [{ dur: 5, hold: 2.5 }, { dur: 5, hold: 2.5 }, { dur: 5, hold: 2.5 }, { dur: 5, hold: 2.5 }, { dur: 5, hold: 2.5 }, { dur: 6.5, hold: 4 }],
  notes: [
    'From December 2026 the AI research ramps up. In the first half of 2027 I will finalize the research topic and build the AI analysis and data systems.',
    'In the second half of 2027 the goal is to present first results at conferences and submit the first paper.',
    'In the first half of 2028 I will submit further papers; the goals are to see the co-first-author paper under revision published and to apply for independent funding.',
    'In the second half of 2028 I will write up the research plan and advance the autonomous-experiment platform, preparing to work as an independent researcher.',
    'In 2029 I will pursue a faculty position, and by 2030 the goal is to launch a lab for AI-driven drug discovery and automated experimentation.',
    'On one page: research and papers on top, funding and career below. Detailed timing will be adjusted as things develop.',
  ],
  create(ctx) {
    const st = stage(ctx, { sky: 'dawn', fov: 44, look: { tone: 'aces', exposure: 0.82, bloom: 0.45, threshold: 1.15, contrast: 1.12, saturation: 1.2, vignette: 0.28, halation: 0.3 } });
    const { scene, cam, ov } = st;
    const clouds = makeClouds(st.sky.U, { seed: 41, count: 190, area: [-1500, 1500, -3600, 500], y: -80, scale: 1.2 }); scene.add(clouds.mesh);
    const P = [[0, 40, 600], [-60, 70, 200], [40, 95, -300], [-40, 115, -800], [60, 135, -1300], [-20, 160, -1800], [80, 200, -2300], [0, 250, -2800], [0, 300, -3300]];
    const thread = makeThread(P, { radius: 1.9, color: '#ffe2b4', intensity: 8, seg: 1600, halo: 3.5 }); scene.add(thread.group);
    const tAt = [0.16, 0.33, 0.5, 0.67, 0.84];
    const gates = tAt.map((t) => {
      const g = new THREE.Group(); g.position.copy(thread.at(t)); g.lookAt(thread.at(Math.min(1, t + 0.01)));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(34, 1.2, 16, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 1.3), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(ring);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(40, 0.35, 8, 128), ring.material.clone()); ring2.material.opacity = 0.4; g.add(ring2);
      const o = orb({ size: 26, intensity: 2.5 }); g.add(o.mesh);
      scene.add(g); return { g, ring, ring2, o };
    });
    const dust = makeParticles({ count: 1200, box: [1400, 600, 3600], center: [0, 150, -1400], size: [0.8, 2.8], color: '#fff2dc', color2: '#cbd3ff', intensity: 1.6, drift: [0, 1, 6] }); scene.add(dust.mesh);
    const sc = scrim(ctx, { mode: 'bl', strength: 0.62 }); const scB = scrim(ctx, { mode: 'b', strength: 0.35 }); const scF = scrim(ctx, { mode: 'full', strength: 0, color: [0.05, 0.07, 0.2] });
    st.post = (rt) => { scB.draw(rt); sc.draw(rt); scF.draw(rt); };
    const kick = T(ctx, '03  2026 → 2030 Roadmap', 'kicker', { x: 140, y: 120 });
    const ys = W.map((w) => T(ctx, w.y, 'num', { x: 136, y: 470, size: 80 }));
    const ks = W.map((w) => T(ctx, w.k, 'h3', { x: 140, y: 580, size: 46 }));
    const bs = W.map((w) => w.b.map((b, j) => T(ctx, '·  ' + b, 'body', { x: 144, y: 660 + j * 50, size: 29, color: '#f2f3ff' })));
    // small timeline bar
    const TX0 = 1080, TX1 = 1780, TY = 1000;
    const bar = new ctx.Stroke([[TX0, TY], [TX1, TY]], { width: 3, color: '#ffffff', alpha: 0.35 }); const barOn = new ctx.Stroke([[TX0, TY], [TX1, TY]], { width: 4, color: '#ffd9a6', head: 1 });
    const LBL = ['2026.12', '2027 H2', '2028 H1', '2028 H2', '2029–30'];
    const nodes = LBL.map((w, i) => { const x = lerp(TX0, TX1, i / 4); const d = new ctx.Panel({ x: x - 8, y: TY - 8, w: 16, h: 16, r: 8, color: '#ffffff', glow: 0.6, glowColor: '#ffd9a6', glowR: 14 }); const t = T(ctx, w, 'small', { x, y: TY - 46, size: 20, align: 'center', color: '#ffffff' }); ov.add(d, t); return { d, t, x }; });
    ov.add(bar.mesh, barOn.mesh, kick, ...ys, ...ks, ...bs.flat());
    // detailed board (last beat)
    const BX0 = 400, BX1 = 1780, BY = 250;
    const X = (m) => BX0 + (m - M0) / (M1 - M0) * (BX1 - BX0);
    const board = new ctx.Panel({ x: 120, y: 190, w: 1680, h: 760, r: 26, color: '#141c52', color2: '#1d2766', fill: 0.62, stroke: '#ffffff', strokeW: 1, strokeA: 0.18, alpha: 0 });
    ov.add(board);
    const bT = T(ctx, '2026 → 2030 detailed timeline', 'h3', { x: 160, y: 120, size: 40 });
    const years = [2027, 2028, 2029, 2030].map((y) => ({ x: X(mo(y, 1)), t: T(ctx, String(y), 'small', { x: X(mo(y, 1)) + 8, y: BY - 6, size: 22, weight: 700, color: '#ffffff' }), l: new ctx.Panel({ x: X(mo(y, 1)) - 1, y: BY + 30, w: 2, h: 640, r: 1, color: '#ffffff', alpha: 0 }) }));
    years.forEach((y) => ov.add(y.l, y.t));
    const LANES = [['Research · papers', 430, '#ffd27a'], ['Funding · career', 710, '#9fd2ff']];
    const laneT = LANES.map(([n, y, c]) => T(ctx, n, 'h3', { x: 160, y: y - 4, size: 30, color: c }));
    ov.add(bT, ...laneT);
    const items = [];
    // ext: [left, right] px the pill reaches under its neighbours (drawn under the solid pills) so joined bars read as one track
    const barI = (lane, a, b, label, { dash = false, row = 0, ext = [0, 0] } = {}) => { const [, y, c] = LANES[lane]; const yy = y + row * 64; const x0 = X(a) - ext[0], w = X(b) + ext[1] - x0; const p = new ctx.Panel({ x: x0, y: yy, w, h: 30, r: 15, color: c, fill: dash ? 0.5 : 0.85, stroke: c, strokeW: dash ? 2 : 0, strokeA: 1, alpha: 0, order: dash ? 0 : 1 }); const t = T(ctx, label, 'small', { x: X(a) + 4, y: yy + 38, size: 21, color: '#ffffff' }); ov.add(p, t); items.push({ p, t, x: x0, w, y: yy, h: 30, k: items.length }); };
    const dotI = (lane, m, label, { row = 0 } = {}) => { const [, y, c] = LANES[lane]; const yy = y + row * 64; const p = new ctx.Panel({ x: X(m) - 12, y: yy + 3, w: 24, h: 24, r: 12, color: c, glow: 0.7, glowColor: c, glowR: 14, alpha: 0 }); const t = T(ctx, label, 'small', { x: X(m) - 6, y: yy + 38, size: 21, color: '#ffffff' }); ov.add(p, t); items.push({ p, t, x: X(m) - 12, w: 24, y: yy + 3, h: 24, k: items.length }); };
    barI(0, mo(2026, 12), mo(2028, 12), 'AI research · 2026.12–');
    dotI(0, mo(2027, 9), 'First paper', { row: 1 });
    dotI(0, mo(2028, 3), 'More papers', { row: 1 });
    barI(0, mo(2028, 12), mo(2029, 7), 'Continues', { dash: true, ext: [30, 30] });
    barI(0, mo(2029, 7), mo(2030, 12), 'Independent lab (goal)');
    dotI(1, mo(2028, 3), 'Funding (goal)');
    barI(1, mo(2028, 8), mo(2028, 12), 'Prepare to work independently', { row: 1 });
    barI(1, mo(2029, 1), mo(2029, 5), 'Faculty position (goal)');
    const note = T(ctx, 'Timing will be adjusted as needed', 'small', { x: 1780, y: 900, size: 20, align: 'right', color: '#c9d0ff' });
    ov.add(note);
    const look = new THREE.Vector3();
    return {
      update(s) {
        const story = Math.min(5, Math.max(0, beatMix(s) - 1)); const i = Math.min(4, Math.floor(story)), f = E.io3(story - i);
        const over = s.k(5, 0, 3.5, E.io3);
        let tc = story < 4.999 ? lerp(tAt[i], tAt[Math.min(4, i + 1)], i < 4 ? f : 0) : tAt[4];
        tc = Math.max(0.04, tc - 0.055 + (1 - s.enter) * -0.03);
        thread.set(Math.min(1, tc + 0.5), 0); thread.U.uT.value = s.t;
        const p = thread.at(tc), ahead = thread.at(Math.min(1, tc + 0.07));
        cam.position.set(lerp(p.x - 150 + s.mouse.x * 15, 500, over), lerp(p.y + 55 + s.mouse.y * 8, 900, over), lerp(p.z + 120, 300, over));
        look.lerpVectors(ahead.clone().add(new THREE.Vector3(-70, 10, 0)), new THREE.Vector3(0, 100, -1500), over); cam.lookAt(look);
        blendSky(st.sky.U, 'dawn', 'golden', clamp(story / 5.5));
        gates.forEach((g, k) => { const on = clamp(1 - Math.abs(story - k) * 0.9); g.ring.material.opacity = 0.3 + 0.6 * on; g.o.U.uI.value = 1 + 3 * on; g.ring.rotation.z = s.t * 0.2 + k; g.ring2.rotation.z = -s.t * 0.15; });
        dust.U.uT.value = s.t; clouds.U.uT.value = s.t;
        const ex = clamp(s.exit * 2);
        kick.show(s.k(0, 0.2, 1.2, E.lin), { style: 'fade', q: Math.max(ex, s.k(5, 0, 0.6, E.lin)) });
        for (let k = 0; k < 5; k++) {
          const q = Math.max(s.k(k + 1, 0, 0.6, E.lin), ex);
          ys[k].show(s.k(k, 0.3, 1.3, E.lin), { q, stagger: 0.3 }); ks[k].show(s.k(k, 0.7, 1.8, E.lin), { q, by: 'word' });
          bs[k].forEach((t, j) => t.show(s.k(k, 1.3 + j * 0.45, 2.3 + j * 0.45, E.lin), { style: 'blur', by: 'word', q }));
        }
        const tl = s.k(0, 0, 1, E.lin) * (1 - ex) * (1 - s.k(5, 0, 0.6, E.lin)); bar.draw(1).alpha(0.35 * tl); barOn.draw(clamp(story / 4)).alpha(tl);
        nodes.forEach((n, k) => { const on = story >= k - 0.05 ? 1 : 0.35; n.d.alpha(tl * on).opt({ glow: 0.2 + 0.8 * clamp(1 - Math.abs(story - k)) }); n.t.alpha = tl * on; n.t.animate(); });
        // board
        const bv = s.k(5, 0.3, 1.3, E.out3) * (1 - ex);
        board.alpha(bv).set(120, 190 + (1 - bv) * 30, 1680, 760); bT.show(s.k(5, 0.3, 1.2, E.lin), { q: ex });
        years.forEach((y) => { y.l.alpha(0.18 * bv).set(y.x - 1, BY + 30, 2, 640); y.t.show(bv, { style: 'fade' }); });
        laneT.forEach((t, k) => t.show(s.k(5, 0.6 + k * 0.2, 1.4 + k * 0.2, E.lin), { style: 'fade', q: ex }));
        items.forEach((it) => { const v = s.k(5, 1.0 + it.k * 0.22, 1.8 + it.k * 0.22, E.out3) * (1 - ex); it.p.alpha(v).set(it.x, it.y, Math.max(1, it.w * (it.w > 30 ? v : 1)), it.h); it.t.show(v, { style: 'fade' }); });
        note.show(s.k(5, 4.0, 5.0, E.lin), { style: 'fade', q: ex });
        sc.set(0.62 * (1 - bv * 0.5)); scB.set(0.35); scF.set(0.18 * bv);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
