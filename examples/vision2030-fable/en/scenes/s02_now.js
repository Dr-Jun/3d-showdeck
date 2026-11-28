// 2 · 2008 → 2026 on one time axis laid on the floor. Periods are bars (study / work).
// Document first pages (sample images in this public deck) are shown large and crisp in camera space
// (curl, soft shadow, slide-in, one row at the end), each tied by a line to its date on the axis.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Stage } from '@engine/stage.js';
import { Sky, tube, glow, dust, floor, emissive, makeEnv, lights } from '@engine/fx.js';
import { ease, lerp, clamp, lin } from '@engine/util.js';
import { imageTex, image } from '@engine/images.js';
import { PAPERS as IMG } from '../gen/assets.js';
import { C, eyebrow, stat } from './common.js';
import { book, trophy, bookCover, gold as goldMat, ceramic } from './models.js';

const D = (y, m = 1) => y + (m - 1) / 12;   // first day of month
const E = (y, m = 12) => y + m / 12;        // last day of month
const T0 = 2017.4, U = 3, X = t => (t - T0) * U;
const Z = { paper: -2.0, study: -.6, work: 1.0, axis: 2.4, front: 3.55 };
const AX0 = 2007.85, AX1 = 2027.45;

const BARS = [
  { z: 'study', a: D(2008, 3), b: E(2012, 2), n: 'BSc · University A, genetic engineering', s: 'BSc', p: '2008 – 2012', c: C.cyan },
  { z: 'study', a: D(2012, 3), b: E(2014, 8), n: 'MSc · University B, biomedical sciences', s: 'MSc', p: '2012.03 – 2014.08', c: C.cyan },
  { z: 'study', a: D(2014, 9), b: E(2023, 8), n: 'PhD · University B (immunology · regulatory T cells)', s: 'PhD', p: '2014.09 – 2023.08', c: C.cyan, cap: true },
  { z: 'work', a: D(2016, 9), b: E(2019, 8), n: 'Researcher · University B transplantation institute', s: 'Transplant inst.', p: '2016.09 – 2019.08', c: C.mint },
  { z: 'work', a: D(2019, 9), b: E(2021, 4), n: 'Researcher · University B xenotransplantation center', s: 'Xeno center', p: '2019.09 – 2021.04', c: C.mint },
  { z: 'work', a: D(2021, 5), b: E(2025, 9), n: 'Antibody drug biotech company', s: 'Biotech', p: '2021.05 – 2025.09', c: C.blue, split: D(2023, 9) },
  { z: 'work', a: D(2025, 10), b: E(2026, 11), n: 'Postdoc · University C medical school', s: 'Postdoc', p: '2025 – now', c: C.violet },
];
// documents: shown large per period, each tied to its date pin on the back row of the axis
const DOCS = [
  { img: 'patent1', t: D(2017, 8.55), era: 1, col: C.mint, L: ['2017', 'Patent 1 (filed)', 'granted 2019'] },
  { img: 'paper1', t: D(2019, 9.1), era: 1, col: '#9fc4ff', L: ['2019', 'Paper 1', 'co-first author'] },
  { img: 'paper2', t: D(2022, 8.1), era: 2, col: '#9fc4ff', L: ['2022', 'Paper 2', 'co-first author'] },
  { img: 'thesis', t: D(2023, 8.5), era: 2, col: C.gold, L: ['2023', 'PhD thesis', 'immunology'] },
  { img: 'paper3', t: D(2024, 3.6), era: 2, col: '#9fc4ff', L: ['2024', 'Paper 3', 'co-first author'] },
  { img: 'patent2', t: D(2024, 7.03), era: 2, col: C.mint, L: ['2024', 'Patent 2 (filed)', 'antibody drug'] },
  { img: 'paper4', t: D(2024, 11.5), era: 2, col: '#9fc4ff', L: ['2024', 'Paper 4', 'first author'] },
  { img: 'paper5', t: D(2024, 12.6), era: 2, col: '#9fc4ff', L: ['2024', 'Paper 5', 'first author'] },
];
const OBJ = {
  book: { t: D(2026, 9.7), x: 28.0, L: ['2026', 'AI drug discovery book', 'co-author'] },
  cup: { t: D(2026, 11.3), x: 30.6, L: ['2026.11', 'AI agent hackathon', '1st place'] },
  natim: { t: 2027.0, x: 33.2, L: ['in revision', 'Journal paper', 'co-first author'] },
};
const ERAS = [
  ['2008 – 2014', 'BSc · MSc'],
  ['2014 – 2021', 'PhD · researcher · first patent · first co-first-author paper'],
  ['2021 – 2025', 'Biotech · PhD degree · 4 papers · patent'],
  ['2025 – 2026', 'Postdoc · book · 1st at hackathon'],
  ['2008 → 2026', 'At a glance'],
];
const key = (x, k, low) => (low ? { e: [x, 5.0, 17.5], l: [x, 1.4, -2.5] } : { e: [x, 6.9 * k, 13.8 * k], l: [x, 2.35, -.5] });
const CAM = [key(X(2008.9), 1, true), key(X(2011.15), 1, true), key(X(2017.95), 1.42), key(X(2023.6), 1.08), key(X(2027.05), 1.08), { e: [.5, 34, 57], l: [.5, 3.6, -1] }];
const CUR = [2007.9, 2014.8, 2021.5, 2025.1, AX1, AX1];

export default {
  id: 'now', sound: 'timeline', title: 'Career so far — 2008 → 2026', mood: 'night', enterWith: 'iris',
  beats: [{ dur: 3.4 }, { dur: 3.6 }, { dur: 3.8 }, { dur: 3.4 }, { dur: 3.2 }],
  notes: [
    'First, my career so far, year by year.\nI started my undergraduate degree in genetic engineering in 2008, and from 2012 I did a master\'s in biomedical sciences.',
    'In September 2014 I started my PhD, in immunology, specifically regulatory T cells.\nDuring the PhD I also worked as a researcher on transplantation. I filed my first patent in 2017 and it was granted in 2019.\nIn 2019 I published a paper on islet transplantation in monkeys as co-first author.',
    'In May 2021 I joined an antibody drug biotech company as a manager, and from September 2023, as Associate Director, I led antibody candidate evaluation and primate studies.\nWhile working there I received my PhD in August 2023 and filed a second patent in 2024. From 2022 to 2024, four co-first or first-author papers came out.',
    'Since fall 2025, as a postdoc at a medical school, I have integrated and analyzed tens of millions of skin and brain cells.\nIn 2026 I co-authored a book on AI drug discovery, and in November I won first place at an AI agent hackathon.\nOne co-first-author journal paper is in revision now.',
    'Here is everything at once.\n21 papers, 6 of them as first or co-first author. 2 patents, and 4 grants I wrote as lead author, about 1.2 million dollars.\nI have done 14 solid years of experimental biology.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 32, far: 900, post: { bloom: .95, threshold: .85, vignette: .45, grain: .035, ca: .35 } });
    const sky = new Sky({ top: '#040714', mid: '#0a1430', bot: '#03050c', horizon: '#3a5ac0', horizonAmt: .24, horizonK: 7, stars: .8, fog: .08, fogColor: '#1b2d7a' });
    st.scene.add(sky.mesh); st.scene.environment = makeEnv(ctx.gfx, 'studio');
    lights(st.scene, { keyAmt: 2.6, keyPos: [4, 9, 8], fill: '#8fb0ff', fillAmt: .9, rim: '#ffcf8a', rimAmt: 1.4, rimPos: [-6, 5, -8] });
    const fl = floor({ size: 160, color: '#060a18', grid: '#2b47c9', gridAmt: .22, gridScale: .5, fade: 70, y: -.01, sheen: .35 }); st.scene.add(fl);
    st.scene.add(dust(900, { box: [80, 14, 24], color: '#8fa8ff', size: .05, gain: .45 }));
    const W = new THREE.Group(); st.scene.add(W);
    const tmpV = new THREE.Vector3(), q = {};

    // axis + year ticks
    const axis = tube([[X(AX0), .03, Z.axis], [X(AX1), .03, Z.axis]], { radius: .03, color: '#9fc0ff', gain: 2, pulses: 0, segments: 240 }); W.add(axis);
    const axisHalo = tube([[X(AX0), .03, Z.axis], [X(AX1), .03, Z.axis]], { radius: .12, color: '#3f63ff', gain: .25, pulses: 0, segments: 120 }); W.add(axisHalo);
    const years = [];
    for (let y = 2008; y <= 2027; y++) {
      const tk = new THREE.Mesh(new THREE.BoxGeometry(.035, .02, .34), emissive('#b8ccff', 2.4)); tk.position.set(X(y), .03, Z.axis); W.add(tk);
      years.push({ y, tk, tag: st.text(String(y), { size: 21, font: 'semi', color: C.dim, align: 'center' }) });
    }
    const head = glow('#cfe0ff', 1.6, 0); W.add(head);
    // sweep: a soft vertical sheet of light that walks with the cursor
    const sweepU = { uA: { value: 0 } };
    const sweep = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.6), new THREE.ShaderMaterial({ uniforms: sweepU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float a=pow(1.-vU.y,2.2)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x); gl_FragColor=vec4(vec3(.35,.5,1.2)*a*uA,0.); }' }));
    sweep.rotation.y = Math.PI / 2; sweep.position.y = 1.3; sweep.position.z = (Z.paper + Z.front) / 2 + .1; W.add(sweep);

    // bars
    const slabGeo = new THREE.BoxGeometry(1, .07, .62), edgeGeo = new THREE.BoxGeometry(1, .03, .035);
    const bars = BARS.map(d => {
      const z = Z[d.z], l = lin(d.c);
      const slab = new THREE.Mesh(slabGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(l[0] * .26, l[1] * .26, l[2] * .26), transparent: true, opacity: .92 }));
      const e1 = new THREE.Mesh(edgeGeo, emissive(d.c, 2.6)), e2 = new THREE.Mesh(edgeGeo, emissive(d.c, 1.3));
      slab.position.set(0, .04, z); e1.position.set(0, .08, z + .31); e2.position.set(0, .08, z - .31); W.add(slab, e1, e2);
      const tip = glow(d.c, 1.3, 0); tip.position.set(X(d.a), .1, z); W.add(tip);
      const caps = [d.a, d.b].map(t => { const m = new THREE.Mesh(new THREE.BoxGeometry(.04, .1, .66), emissive(d.c, 3)); m.position.set(X(t), .06, z); W.add(m); return m; });
      const full = st.text([{ t: d.n, font: 'semi', color: C.text, size: 25 }, { t: '   ' + d.p, font: 'medium', color: d.c, size: 21 }], { valign: 'bottom' });
      const short = st.text(d.s, { size: 19, font: 'semi', color: C.text, align: 'center', valign: 'bottom' });
      const o = { d, z, slab, e1, e2, tip, caps, full, short };
      if (d.split) { const m = new THREE.Mesh(new THREE.BoxGeometry(.03, .1, .66), emissive('#ffffff', 2)); m.position.set(X(d.split), .07, z); W.add(m); o.splitM = m; o.splitT = st.text([{ t: '2023.09 ', font: 'bold', color: d.c, size: 18 }, { t: 'Manager → Associate Director', font: 'medium', color: '#dfe6f5', size: 18 }], { valign: 'bottom' }); }
      if (d.end) o.endT = st.text([{ t: d.end, font: 'bold', color: C.gold, size: 19 }], { align: 'right', valign: 'bottom' });
      return o;
    });
    // graduation cap at the end of the PhD bar
    const capG = new THREE.Group(); { const b = BARS[2]; capG.position.set(X(b.b), .62, Z.study); }
    const board = new THREE.Mesh(new RoundedBoxGeometry(.62, .035, .62, 2, .01), ceramic('#151a2c', { roughness: .35 })); board.rotation.y = Math.PI / 4; capG.add(board);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, .2, 32), ceramic('#151a2c', { roughness: .35 })); crown.position.y = -.11; capG.add(crown);
    const tassel = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), emissive(C.gold, 4)); tassel.position.set(.29, -.12, 0); capG.add(tassel);
    const tcord = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .14, 6), emissive(C.gold, 3)); tcord.position.set(.29, -.05, 0); capG.add(tcord);
    const capGlow = glow(C.gold, 1.6, 0); capG.add(capGlow); W.add(capG);

    // documents: date pins on the back row + large pages in camera space
    const SW = 1.5, SH = 2.12, SY = .62;
    const rig = new THREE.Group(); st.scene.add(rig);
    const shTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'); g.filter = 'blur(18px)'; g.fillStyle = '#000'; g.fillRect(40, 40, 176, 240); return new THREE.CanvasTexture(c); })();
    const pageGeo = asp => { const g = new THREE.PlaneGeometry(asp, 1, 12, 1), p = g.getAttribute('position'); for (let v = 0; v < p.count; v++) p.setZ(v, -.03 * Math.cos(p.getX(v) / asp * Math.PI)); return g; };
    const noDepth = { transparent: true, depthTest: false, depthWrite: false };
    const docs = DOCS.map((d, k) => {
      const im = image(IMG[d.img]), asp = (im.naturalWidth / im.naturalHeight) || .707;
      const mat = new THREE.MeshBasicMaterial({ map: imageTex(IMG[d.img]), color: new THREE.Color(.86, .86, .88), side: THREE.DoubleSide, ...noDepth });
      const m = new THREE.Mesh(pageGeo(asp), mat); m.renderOrder = 61 + k * 3;
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(asp + .03, 1.03), emissive(d.col, 1.3, noDepth)); fr.position.z = -.006; fr.renderOrder = 60 + k * 3;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(asp * 1.45, 1.4), new THREE.MeshBasicMaterial({ map: shTex, color: 0x000000, opacity: .55, ...noDepth })); sh.position.set(.05, -.06, -.012); sh.renderOrder = 59 + k * 3;
      const g = new THREE.Group(); g.add(sh, fr, m); rig.add(g);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .55, 6), emissive(d.col, 2.4)); post.position.set(X(d.t), .275, Z.paper); W.add(post);
      const pin = new THREE.Mesh(new THREE.TorusGeometry(.11, .018, 8, 36), emissive(d.col, 3)); pin.rotation.x = Math.PI / 2; pin.position.set(X(d.t), .03, Z.paper); W.add(pin);
      const drop = new THREE.Mesh(new THREE.BoxGeometry(.012, .005, Z.axis - Z.paper - .2), emissive(d.col, .45, { transparent: true })); drop.position.set(X(d.t), .015, (Z.axis + Z.paper) / 2 + .1); W.add(drop);
      const tag = st.text([{ t: d.L[0] + '\n', font: 'bold', color: d.col, size: 20 }, { t: d.L[1] + '\n', font: 'semi', color: C.text, size: 20 }, { t: d.L[2], font: 'regular', color: '#c3cbe0', size: 17 }], { align: 'center', leading: 1.3 });
      const line = st.shape({ kind: 'line', x: 0, y: 0, w: 10, h: 2, fill: d.col, fillAlpha: .75, order: 6 });
      return { d, k, asp, g, m, fr, sh, mat, post, pin, drop, tag, line, x: 960, y: 400, h: 300 };
    });
    // logical px -> camera space at depth dd (pages stay crisp whatever the 3D camera does)
    const place = (g, lx, ly, hPx, dd, rz = 0, ry = 0) => {
      const v = ctx.view, cam = st.camera, halfH = dd * Math.tan(cam.fov * Math.PI / 360), halfW = halfH * cam.aspect;
      g.position.set(((lx * v.scale + v.x0) / v.W * 2 - 1) * halfW, (1 - (ly * v.scale + v.y0) / v.H * 2) * halfH, -dd);
      g.scale.setScalar(hPx * v.scale / v.H * 2 * halfH); g.rotation.set(0, ry, rz);
    };
    // spread page centres so they do not overlap more than needed, as close as possible to their pins
    const spread = (xs, w, lo, hi) => {
      const n = xs.length, sp = Math.min(w + 34, (hi - lo - w) / Math.max(1, n - 1)), o = xs.slice();
      for (let i = 1; i < n; i++) o[i] = Math.max(o[i], o[i - 1] + sp);
      const over = o[n - 1] - (hi - w / 2); if (over > 0) { o[n - 1] -= over; for (let i = n - 2; i >= 0; i--) o[i] = Math.min(o[i], o[i + 1] - sp); }
      const under = lo + w / 2 - o[0]; if (under > 0) for (let i = 0; i < n; i++) o[i] += under;
      return o;
    };
    // the book and the trophy stand in the same row
    const bk = book(bookCover().cover, bookCover().back); bk.scale.setScalar(.62); bk.open(0);
    const bkG = new THREE.Group(); bkG.position.set(OBJ.book.x, SY + 1.1, Z.paper); bkG.add(bk); W.add(bkG);
    const cup = trophy(); cup.scale.setScalar(.6); const cupG = new THREE.Group(); cupG.position.set(OBJ.cup.x, SY - .05, Z.paper); cupG.add(cup); W.add(cupG);
    const objs = [['book', bkG, C.cyan], ['cup', cupG, C.gold]].map(([k, g, col]) => {
      const d = OBJ[k], halo = glow(col, 4, 0); halo.position.set(d.x, SY + 1.1, Z.paper - .4); W.add(halo);
      const post = tube([[X(d.t), .02, Z.paper], [lerp(X(d.t), d.x, .5), SY * .3, Z.paper], [d.x, SY - .05, Z.paper]], { radius: .012, color: col, gain: 2, pulses: 1, pulseSpeed: .5, segments: 24 }); W.add(post);
      const pin = new THREE.Mesh(new THREE.TorusGeometry(.11, .018, 8, 36), emissive(col, 3)); pin.rotation.x = Math.PI / 2; pin.position.set(X(d.t), .03, Z.paper); W.add(pin);
      const tag = st.text([{ t: d.L[0] + '\n', font: 'bold', color: col, size: 20 }, { t: d.L[1] + '\n', font: 'semi', color: C.text, size: 23 }, { t: d.L[2], font: 'regular', color: '#c3cbe0', size: 18 }], { align: 'center', valign: 'bottom', leading: 1.32 });
      return { d, g, halo, post, pin, tag };
    });
    // the paper still in revision: an empty, breathing frame
    const ghost = new THREE.Group(); ghost.position.set(OBJ.natim.x, SY, Z.paper); W.add(ghost);
    const gFill = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), emissive('#5ad1ff', .14, { transparent: true })); gFill.position.y = SH / 2; ghost.add(gFill);
    const gEdges = [[SW, .025, 0, SH], [SW, .025, 0, 0], [.025, SH, -SW / 2, SH / 2], [.025, SH, SW / 2, SH / 2]].map(([w, h, x, y]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), emissive('#5ad1ff', 2.4, { transparent: true })); m.position.set(x, y, .002); ghost.add(m); return m; });
    const gTitle = st.text('In\nrevision', { size: 26, font: 'serifBold', color: '#bfe8ff', align: 'center', valign: 'middle', leading: 1.25 });
    const gTag = st.text([{ t: OBJ.natim.L[0] + '\n', font: 'bold', color: C.cyan, size: 20 }, { t: OBJ.natim.L[1] + '\n', font: 'semi', color: C.text, size: 23 }, { t: OBJ.natim.L[2], font: 'regular', color: '#c3cbe0', size: 18 }], { align: 'center', valign: 'bottom', leading: 1.32 });

    // now
    const nowX = X(2026 + 10.9 / 12);
    const nowBeam = new THREE.Mesh(new THREE.BoxGeometry(.03, 3.4, .03), emissive(C.gold, 2.2, { transparent: true })); nowBeam.position.set(nowX, 1.7, Z.axis); W.add(nowBeam);
    const nowRing = new THREE.Mesh(new THREE.TorusGeometry(.26, .02, 8, 48), emissive(C.gold, 3)); nowRing.rotation.x = Math.PI / 2; nowRing.position.set(nowX, .04, Z.axis); W.add(nowRing);
    const nowGlow = glow(C.gold, 2.6, 0); nowGlow.position.set(nowX, .1, Z.axis); W.add(nowGlow);
    const nowT = st.text([{ t: 'NOW ', font: 'extra', color: C.gold, size: 26 }, { t: '2026.11', font: 'semi', color: C.cream, size: 22 }], { valign: 'middle' });

    // lane titles (left of the axis)
    const lanes = [['PAPERS', 'paper', .3], ['STUDY', 'study', .05], ['WORK', 'work', .05]].map(([t, k, y]) => ({ k, y, b: st.text(t, { size: 24, font: 'bold', color: k === 'us' ? '#ff8fb0' : C.dim, align: 'right', valign: 'middle', tracking: .08 }) }));

    const head1 = eyebrow(st, '01 · Career so far', { x: 110, y: 64 });
    const eras = ERAS.map(([a, b]) => st.text([{ t: a, font: 'extra', color: C.text, size: 44 }, { t: '    ' + b, font: 'medium', color: C.dim, size: 25 }], { x: 108, y: 100 }));
    const stats = [
      stat(st, 300, 952, '21', 'papers\n{{17 published · 1 in revision · 3 in prep}}', { size: 64, small: 22 }),
      stat(st, 630, 952, '6', 'first · co-first author\n{{1 in revision}}', { size: 64, small: 22 }),
      stat(st, 960, 952, '2', 'patents\n{{1 granted · 1 filed}}', { size: 64, small: 22 }),
      stat(st, 1290, 952, '17', 'junior researchers mentored\n{{experiments · analysis}}', { size: 64, small: 22 }),
      stat(st, 1620, 952, '$1.2M', 'grants as lead author\n{{4 grants}}', { size: 64, small: 22 }),
    ];
    const shade = st.shape({ kind: 'rect', x: 960, y: 1000, w: 2600, h: 300, radius: 0, fill: '#020308', fillAlpha: 0, fill2: '#020308', fill2Alpha: .85, order: 2 });

    const pinTo = (b, x, y, z, dx = 0, dy = 0) => { tmpV.set(x, y, z); st.project(tmpV, q); b.x = q.x + dx; b.y = q.y + dy; b.hidden = q.behind; return q; };
    const appear = (cur, t, w = .45) => ease.out3(clamp((cur - t) / w));
    const edge = b => clamp((b.x - b.width / 2 - 8) / 40) * clamp((1912 - b.x - b.width / 2) / 40);
    return {
      update(s) {
        sky.u.uTime.value = s.t;
        // time cursor and camera
        let cur = CUR[0];
        for (let i = 0; i < 5; i++) cur = lerp(cur, CUR[i + 1], i === 0 ? s.k(0, .25, 3.4, ease.io2) : s.e(i, ease.io2));
        const ov = s.e(4);
        const e = CAM[0].e.slice(), l = CAM[0].l.slice();
        for (let i = 1; i < CAM.length; i++) { const w = i === 1 ? s.k(0, 0, 3.4, ease.io2) : s.e(i - 1); if (w > 0) for (let j = 0; j < 3; j++) { e[j] = lerp(e[j], CAM[i].e[j], w); l[j] = lerp(l[j], CAM[i].l[j], w); } }
        const sway = Math.sin(s.t * .22) * .25 * (1 - ov);
        st.eye.set(e[0] + sway, e[1], e[2]); st.look.set(l[0], l[1], l[2]);
        st.prep(s);
        // axis
        const ap = clamp((cur - AX0) / (AX1 - AX0));
        axis.u.uProg.value = ap; axisHalo.u.uProg.value = ap; axis.u.uTime.value = s.t;
        const moving = clamp(Math.abs(cur - (s._lastCur ?? cur)) * 40); s._lastCur = cur;
        head.position.set(X(cur), .05, Z.axis); head.setGain((ap < 1 ? 1 : 0) * (.6 + moving));
        sweep.position.x = X(cur); sweepU.uA.value = lerp(sweepU.uA.value, moving * (ap < 1 ? .9 : 0), .15);
        years.forEach(Y => { const a = appear(cur, Y.y - .1, .3); Y.tk.scale.setScalar(Math.max(.001, a)); pinTo(Y.tag, X(Y.y), 0, Z.axis, 0, lerp(-31, 9, ov)); Y.tag.p = a; Y.tag.alpha = lerp(1, Y.y % 2 === 0 ? 1 : .55, ov) * (Y.y === 2027 ? 0 : 1); Y.tag.scale = lerp(1, .9, ov); });
        // bars
        bars.forEach(o => {
          const { d } = o, a0 = X(d.a), end = Math.min(cur, d.b), len = Math.max(0, X(end) - a0), on = cur > d.a ? 1 : 0;
          [o.slab, o.e1, o.e2].forEach(m => { m.scale.x = Math.max(.001, len); m.position.x = a0 + len / 2; m.visible = on > 0; });
          o.caps[0].visible = on > 0; o.caps[1].visible = cur >= d.b;
          o.tip.position.x = a0 + len; o.tip.setGain(on && cur < d.b ? 1.1 : 0);
          pinTo(o.full, X(d.a), .1, o.z); const xa = q.x, ya = q.y; pinTo(o.full, X(end), .1, o.z); const xb = q.x;
          // the label sticks to the visible part of the bar; if the full label does not fit, the short one is used
          const vl = Math.max(xa, 0), vr = Math.min(xb, 1920), room = vr - vl - 28, fw = o.full.width, sw = o.short.width;
          const useFull = room >= fw, useShort = !useFull && room >= sw;
          o.full.x = clamp(xa + 14, 26, vr - fw - 14); o.full.y = ya - 9; o.full.p = appear(cur, d.a + .15, .8);
          o.full.alpha = (1 - ov) * (useFull ? 1 : 0);
          pinTo(o.short, (X(d.a) + X(end)) / 2, .1, o.z); o.short.p = on;
          if (ov < .5) { o.short.x = clamp(xa + 14 + sw / 2, 26 + sw / 2, vr - sw / 2 - 14); o.short.y = ya - 9; } else o.short.y = q.y + 10;
          o.short.alpha = ov > .5 ? ov * clamp(((xb - xa) - sw) / 30) : (1 - ov) * (useShort ? 1 : 0);
          if (o.splitM) { o.splitM.visible = cur > d.split; pinTo(o.splitT, X(d.split), .1, o.z, 10, -9); o.splitT.p = appear(cur, d.split, .5); o.splitT.alpha = (1 - ov) * clamp((o.splitT.x - 20) / 60) * clamp((1900 - o.splitT.x - o.splitT.width) / 60); }
          if (o.endT) { pinTo(o.endT, X(d.b), .1, o.z, -8, -9); o.endT.p = appear(cur, d.b, .4); o.endT.alpha = (1 - ov) * clamp((o.endT.x - o.endT.width - 20) / 60); }
        });
        const cp = appear(cur, BARS[2].b, .5); capG.scale.setScalar(Math.max(.001, ease.outBack(cp))); capG.rotation.y = s.t * .6; capG.position.y = .62 + Math.sin(s.t * 1.6) * .05; capGlow.setGain(cp * .8);
        // documents
        rig.position.copy(st.camera.position); rig.quaternion.copy(st.camera.quaternion); rig.updateMatrixWorld(true);
        const all = s.e(4), eraW = [0, s.e(1) * (1 - s.e(2)), s.e(2) * (1 - s.e(3))];
        for (const e of [1, 2]) {
          const set = docs.filter(o => o.d.era === e); if (eraW[e] <= 0.001 && all <= 0.001) continue;
          const pins = set.map(o => pinTo(o.tag, X(o.d.t), .55, Z.paper) && { x: q.x, y: q.y });
          let base = Math.min(...pins.map(p => p.y)) - 100, h = Math.min(e === 1 ? 420 : 340, base - 168);
          const w = h * .707, xs = spread(pins.map(p => p.x), w, 60, 1860);
          set.forEach((o, j) => { o.fx = xs[j]; o.fy = base - h / 2; o.fh = h; o.px = pins[j].x; o.py = pins[j].y; o.base = base; });
        }
        docs.forEach((o, k) => {
          const a = appear(cur, o.d.t, .5), vis = eraW[o.d.era] * a, rowA = all * s.k(4, .3 + k * .1, 1.1 + k * .1, ease.out3);
          const rx = 960 + (k - (docs.length - 1) / 2) * 205, ry = 300, rh = 250, slide = 1 - ease.out3(clamp(a));
          const x = lerp(o.fx ?? rx, rx, all), y = lerp((o.fy ?? ry) + slide * 90, ry, all), h = lerp(o.fh ?? rh, rh, all);
          const rz = lerp((k % 2 ? 1 : -1) * .025, (k % 2 ? 1 : -1) * .02, all) + Math.sin(s.t * .6 + k) * .006, ryy = (1 - all) * ((x - 960) / 960 * -.18 + slide * .6);
          place(o.g, x, y, h, 10 + k * .05, rz, ryy);
          const op = Math.max(vis, rowA); o.mat.opacity = op; o.fr.material.opacity = op * .9; o.sh.material.opacity = .55 * op; o.g.visible = op > .003;
          o.post.scale.y = Math.max(.001, a); o.post.position.y = .275 * a; o.pin.scale.setScalar(Math.max(.001, a)); o.drop.material.opacity = a * (1 - all * .4);
          // label under the page, then a line down to the date pin
          o.tag.x = x; o.tag.y = y + h / 2 + 10; o.tag.scale = lerp(1, .82, all); o.tag.hidden = false; o.tag.p = clamp(Math.max(vis, rowA) * 1.4 - .3); o.tag.alpha = op;
          const ly0 = o.tag.y + o.tag.height * o.tag.scale + 6, ly1 = (o.py ?? 0) - 10, la = (1 - all) * vis * clamp((ly1 - ly0) / 20);
          if (la > .01) o.line.span(x, ly0, o.px, ly1, 2); o.line.alpha = la;
        });
        objs.forEach((o, i) => {
          const a = appear(cur, o.d.t, .5);
          o.g.scale.setScalar(Math.max(.001, ease.outBack(a))); o.g.rotation.y = (i ? s.t * .5 : Math.sin(s.t * .5) * .35 - .25); o.halo.setGain(a * .45);
          o.post.u.uProg.value = a; o.post.u.uTime.value = s.t; o.pin.scale.setScalar(Math.max(.001, a));
          pinTo(o.tag, o.d.x, i ? SY + 2.3 : SY + 2.35, Z.paper, 0, -6); o.tag.p = clamp(a * 1.4 - .3); o.tag.alpha = (1 - ov) * edge(o.tag);
        });
        cup.star.rotation.y = s.t * 2;
        const ga = appear(cur, OBJ.natim.t - .05, .4), br = .6 + .4 * Math.sin(s.t * 2.2);
        ghost.scale.setScalar(Math.max(.001, ga)); ghost.rotation.x = -.2; gFill.material.opacity = ga * br; gEdges.forEach(m => (m.material.opacity = ga * (.5 + .5 * br)));
        pinTo(gTitle, OBJ.natim.x, SY + SH * .5, Z.paper - .2); gTitle.p = ga; gTitle.alpha = ga * (1 - ov);
        pinTo(gTag, OBJ.natim.x, SY + SH * Math.cos(.2) + .12, Z.paper - SH * Math.sin(.2), 0, -6); gTag.p = clamp(ga * 1.4 - .3); gTag.alpha = 1 - ov;
        const na = appear(cur, 2026.9, .3);
        nowBeam.scale.y = Math.max(.001, na); nowBeam.position.y = 1.7 * na; nowBeam.material.opacity = na * (.6 + .4 * Math.sin(s.t * 3));
        nowRing.scale.setScalar(Math.max(.001, na * (1 + .15 * Math.sin(s.t * 3)))); nowGlow.setGain(na * .9);
        pinTo(nowT, nowX, 0, Z.axis, 30, 0); nowT.p = na; nowT.alpha = 1 - ov; nowT.scale = lerp(1, .8, ov);
        // lane titles show at the start and in the overview
        const lt = Math.max(1 - s.k(0, 2.2, 3.4, ease.io2), ov);
        lanes.forEach(L => { pinTo(L.b, X(AX0) - .5, L.y, Z[L.k]); L.b.p = 1; L.b.alpha = lt * clamp(s.k(0, .3, 1.2, ease.lin) + ov); L.b.scale = lerp(1, .85, ov); });
        // type
        head1.p = s.k(0, .2, 1.3, ease.lin);
        eras.forEach((b, i) => { b.p = s.k(i, i ? .3 : .6, i ? 1.4 : 1.8, ease.lin); b.alpha = i < 4 ? 1 - s.k(i + 1, 0, .5, ease.in2) : 1; });
        stats.forEach((x, i) => { x.p = s.k(4, .8 + i * .2, 1.9 + i * .2, ease.lin); });
        shade.alpha = ov;
        fl.u.uAlpha.value = 1;
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
