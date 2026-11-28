// 2. Journey so far: flying along a thread of light over the clouds; the real first pages of the papers,
// thesis and patents of each period fan out on the right, then gather into one row of the whole record.
import * as THREE from 'three';
import { stage, T, scrim, E, clamp, lerp, beatMix } from '@engine/scene.js';
import { makeClouds, makeThread, makeParticles, orb } from '@engine/world/world.js';

const MS = [
  { y: '2008 – 2014', a: 'B.S. Biotechnology · M.S. Biomedical Sciences', b: 'Research on monocyte activation' },
  { y: '2014 – 2023', a: 'Ph.D. Biomedical Sciences · regulatory T cells', b: 'Transplant immunology alongside' },
  { y: '2021 – 2025', a: 'Biotech · preclinical lead, antibody therapeutics', b: 'Preclinical evaluation of immune antibodies · built single-cell & spatial pipelines' },
  { y: '2025 – present', a: 'Postdoctoral researcher, medical school', b: 'Cross-tissue transcriptomic atlas · multi-cohort integration' },
];
const STATS = [['20', '', 'papers · 6 first / co-first'], ['2', '', 'patents · co-inventor'], ['$1.2M', '', 'grant proposals led (4)'], ['17', '', 'trainees mentored']];
// [asset, period(0..3)]
const PAGES = [
  ['pages/p00', 0],
  ['pages/p01', 1], ['pages/p02', 1], ['pages/p03', 1], ['pages/p04', 1], ['pages/p05', 1],
  ['pages/p06', 2], ['pages/p07', 2], ['pages/p08', 2], ['pages/p09', 2], ['pages/p10', 2],
  ['pages/p11', 3], ['pages/p12', 3],
];
const CAP = [
  'M.S. thesis\nanonymized sample page',
  'Ph.D. thesis\n3 papers (2 co-first author)\n1 granted patent\nanonymized sample pages',
  '1 patent application\n4 papers (1 co-first author)\nanonymized sample pages',
  '2 papers (2 co-first author)\nanonymized sample pages',
];

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d');
  g.filter = 'blur(18px)'; g.fillStyle = 'rgba(0,0,0,1)'; g.fillRect(40, 40, 176, 240);
  const t = new THREE.CanvasTexture(c); return t;
}

export default {
  id: 'journey', title: 'Career so far', enterWith: 'cloud',
  beats: [{ dur: 4.5, hold: 2 }, { dur: 4.5, hold: 2.5 }, { dur: 4.5, hold: 2.5 }, { dur: 4.5, hold: 2.5 }, { dur: 5, hold: 3 }],
  notes: [
    'First, my career so far. I started with a B.S. in biotechnology and an M.S. in biomedical sciences, where I studied monocyte activation. On the right is an anonymized sample page standing in for the master’s thesis.',
    'During my Ph.D. I studied regulatory T cells and transplant immunology. On the right are anonymized sample pages for the thesis, papers and patents of this period.',
    'For the next four years I led preclinical work on antibody therapeutics at a biotech company and built its single-cell and spatial analysis pipelines from scratch.',
    'Most recently, as a postdoctoral researcher at a medical school, I built a cross-tissue transcriptomic atlas and published two co-first-author papers.',
    'In numbers: 20 papers, 6 of them as first or co-first author, 2 patents, about 1.2 million dollars in grant proposals, and 17 trainees mentored.',
  ],
  create(ctx) {
    const st = stage(ctx, { sky: 'dawn', fov: 42, look: { tone: 'aces', exposure: 0.86, bloom: 0.5, threshold: 1.15, contrast: 1.12, saturation: 1.18, vignette: 0.28, halation: 0.3 } });
    const { scene, cam, ov } = st;
    st.sky.U.uSunDir.value.set(0.9, 0.08, -1).normalize();
    const clouds = makeClouds(st.sky.U, { seed: 21, count: 170, area: [-1400, 2200, -2600, 400], y: -90, scale: 1.15 });
    scene.add(clouds.mesh);
    const P = [[-700, 10, 500], [-420, 40, 160], [-160, 70, -200], [120, 80, -560], [400, 95, -900], [700, 110, -1240], [1000, 140, -1580], [1300, 190, -1900], [1700, 260, -2300]];
    const thread = makeThread(P, { radius: 1.6, color: '#ffe0b0', intensity: 7, seg: 1200, halo: 3.5 });
    scene.add(thread.group);
    const tAt = [0.24, 0.42, 0.6, 0.78];
    const marks = tAt.map((t) => { const o = orb({ size: 22, intensity: 8 }); o.mesh.position.copy(thread.at(t)); scene.add(o.mesh); return o; });
    const dust = makeParticles({ count: 900, box: [2400, 500, 2600], center: [400, 120, -900], size: [0.8, 2.6], color: '#fff2dc', color2: '#cbd3ff', intensity: 1.6, drift: [6, 1, -2] });
    scene.add(dust.mesh);
    // the paper rig lives in camera space so pages stay crisp and readable
    const rig = new THREE.Group(); scene.add(rig);
    const shTex = shadowTexture();
    const pages = PAGES.map(([name, period], idx) => {
      const tex = ctx.tex(name);
      const geo = new THREE.PlaneGeometry(1, 1.38, 12, 1); const pos = geo.getAttribute('position');
      for (let v = 0; v < pos.count; v++) { const x = pos.getX(v); pos.setZ(v, -0.035 * Math.cos(x * Math.PI)); }
      const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.12, 1.12, 1.12), transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
      const m = new THREE.Mesh(geo, mat); m.renderOrder = 60 + idx * 2;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.95), new THREE.MeshBasicMaterial({ map: shTex, color: 0x000000, transparent: true, opacity: 0.4, depthTest: false, depthWrite: false })); sh.renderOrder = 59 + idx * 2;
      const g = new THREE.Group(); g.add(sh, m); sh.position.set(0.06, -0.08, -0.01); rig.add(g);
      const inSet = PAGES.filter((p) => p[1] === period).findIndex((p) => p[0] === name);
      return { g, m, sh, mat, tex, period, inSet, idx };
    });
    const sc = scrim(ctx, { mode: 'bl', strength: 0.6 }); const sc2 = scrim(ctx, { mode: 'b', strength: 0.4 }); st.post = (rt) => { sc2.draw(rt); sc.draw(rt); };
    const kick = T(ctx, '01  Career so far', 'kicker', { x: 140, y: 120 });
    const yr = MS.map((m) => T(ctx, m.y, 'num', { x: 136, y: 610, size: 108 }));
    const ka = MS.map((m) => T(ctx, m.a, 'h3', { x: 140, y: 760, size: 38, maxWidth: 1180 }));
    const kb = MS.map((m) => T(ctx, m.b, 'body', { x: 140, y: 822, size: 29, color: '#eef0ff', maxWidth: 1000 }));
    const caps = CAP.map((c) => T(ctx, c, 'small', { x: 1800, y: 800, size: 21, align: 'right', color: '#ffffff', leading: 1.6 }));
    const nums = STATS.map((s, i) => T(ctx, s[0] + s[1], 'num', { x: 140 + i * 440, y: 650, size: 96 }));
    const labs = STATS.map((s, i) => T(ctx, s[2], 'body', { x: 144 + i * 440, y: 786, size: 28, color: '#eef0ff', maxWidth: 420 }));
    const tag = T(ctx, 'Immunology · transplant immunology · single-cell & spatial transcriptomics', 'h3', { x: 140, y: 900, size: 36, color: '#ffe8c8' });
    ov.add(kick, ...yr, ...ka, ...kb, ...caps, ...nums, ...labs, tag);
    const tmp = new THREE.Vector3(), look = new THREE.Vector3();
    const D = 10;
    // logical px -> camera-space units at depth d
    const place = (g, lx, ly, hPx, d, rz, ry, view) => {
      const halfH = d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); const u = 2 * halfH / view.h;
      g.position.set((lx - (view.x0 + view.w / 2)) * u, -(ly - (view.y0 + view.h / 2)) * u, -d); g.scale.setScalar(hPx * u / 1.38); g.rotation.set(0, ry, rz);
    };
    return {
      async init() { await Promise.all(pages.map((p) => p.tex.userData.ready)); },
      update(s) {
        const story = Math.min(4, Math.max(0, beatMix(s) - 1)); const i = Math.floor(Math.min(3, story)), f = E.io3(story - i);
        const tc = story >= 4 ? lerp(tAt[3], 0.95, s.k(4, 0, 4.5, E.io2)) : lerp(tAt[i], tAt[Math.min(3, i + 1)], i < 3 ? f : 0);
        const enterK = 1 - s.enter; const ex = clamp(s.exit * 2);
        thread.set(Math.min(1, Math.max(tc + 0.08, s.k(0, 0, 2.5, E.io2) * 0.3)), Math.max(0, tc - 0.1)); thread.U.uT.value = s.t;
        const p = thread.at(tc);
        cam.position.set(p.x - 250 + s.mouse.x * 20, p.y + 95 + s.mouse.y * 10 + enterK * 80, p.z + 330 + enterK * 200);
        look.copy(p).add(tmp.set(-120, 55, 0)); cam.lookAt(look); cam.updateMatrixWorld();
        rig.position.copy(cam.position); rig.quaternion.copy(cam.quaternion);
        marks.forEach((o, k) => { o.U.uI.value = 4 + 8 * clamp(1 - Math.abs(story - k) * 0.8); });
        // pages
        const all = s.k(4, 0.2, 2.6, E.io3); const view = ctx.view;
        pages.forEach((pg) => {
          const a = clamp(1 - Math.abs(story - pg.period) * 1.25);
          const j = pg.inSet, dir = story < pg.period ? 1 : -1;
          const fx = 1330 + j * 82 + (1 - E.out3(a)) * dir * 420, fy = 430 - j * 12, fh = 560 - j * 26, rz = -0.05 + j * 0.065, ry = (1 - a) * 0.5 * dir;
          const k = pg.idx, sx = 190 + k * 128, sy = 320 + Math.sin(k * 1.3) * 18, sh = 300, srz = (k % 2 ? 1 : -1) * 0.035;
          place(pg.g, lerp(fx, sx, all), lerp(fy, sy, all), lerp(fh, sh, all), D + lerp(j * 0.35, k * 0.02, all), lerp(rz, srz, all) + Math.sin(s.t * 0.6 + k) * 0.006, lerp(ry, 0, all), view);
          const op = Math.max(a * (1 - all), all * s.k(4, 0.2 + k * 0.08, 0.9 + k * 0.08, E.lin)) * (1 - ex);
          pg.mat.opacity = op; pg.sh.material.opacity = 0.4 * op; pg.g.visible = op > 0.003;
          pg.m.renderOrder = all > 0.5 ? 60 + k * 2 : 100 - j * 2; pg.sh.renderOrder = pg.m.renderOrder - 1;
        });
        dust.U.uT.value = s.t; clouds.U.uT.value = s.t;
        kick.show(s.k(0, 0.2, 1.2, E.lin), { style: 'fade', q: ex });
        for (let k = 0; k < 4; k++) {
          const q = Math.max(s.k(k + 1, 0, 0.6, E.lin), ex);
          yr[k].show(s.k(k, 0.3, 1.3, E.lin), { style: 'rise', q, stagger: 0.3 });
          ka[k].show(s.k(k, 0.7, 1.9, E.lin), { style: 'rise', by: 'word', q, stagger: 0.4 });
          kb[k].show(s.k(k, 1.2, 2.4, E.lin), { style: 'blur', by: 'word', q, stagger: 0.5 });
          caps[k].show(s.k(k, 1.4, 2.4, E.lin), { style: 'fade', by: 'line', q });
        }
        nums.forEach((t, k) => t.show(s.k(4, 0.6 + k * 0.25, 1.6 + k * 0.25, E.lin), { style: 'rise', q: ex }));
        labs.forEach((t, k) => t.show(s.k(4, 1.0 + k * 0.25, 2.0 + k * 0.25, E.lin), { style: 'fade', q: ex }));
        tag.show(s.k(4, 2.6, 3.8, E.lin), { style: 'rise', by: 'word', q: ex });
        sc.set(0.58 + 0.12 * s.p[4]);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
