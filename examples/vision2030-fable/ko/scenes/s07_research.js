// 7 · The research I want to do: a closed loop where an AI designs, a robot makes and tests,
// and the result teaches the AI. The agent sits in the middle and keeps the loop turning.
import * as THREE from 'three';
import { Stage } from '@engine/stage.js';
import { Sky, glow, dust, floor, makeEnv, lights, emissive, tube } from '@engine/fx.js';
import { ease, lerp, clamp, rng, lin, TAU } from '@engine/util.js';
import { C, eyebrow, headline, body, caption, card } from './common.js';
import { molecule, robotArm, wellPlate, agentCore, ceramic } from './models.js';

const R = 4.8;
const ST = [
  { n: 'DESIGN', k: '설계', p: [-R, 0, 0], c: C.cyan },
  { n: 'MAKE', k: '합성 · 분주', p: [0, 0, R], c: C.mint },
  { n: 'TEST', k: '측정', p: [R, 0, 0], c: C.gold },
  { n: 'LEARN', k: '학습', p: [0, 0, -R], c: C.violet },
];
const CAM = [
  { eye: [-3.2, 7.6, 17.5], look: [-3.2, .2, 0] },
  { eye: [-10.5, 3.4, 9.5], look: [-4.2, .5, 0] },
  { eye: [6.2, 4.2, 13.2], look: [2.3, .1, 2.4] },
  { eye: [-1.2, 13.2, 15.6], look: [-3.0, -1.7, .5] },
  { eye: [0, 5.2, 20], look: [0, -2.2, 0] },
];

export default {
  id: 'research', sound: 'process', title: '하고 싶은 연구 — AI 자율 실험실', mood: 'lab', enterWith: 'wells',
  beats: [{ dur: 3.4 }, { dur: 2.8 }, { dur: 3 }, { dur: 3 }, { dur: 3.2 }],
  notes: [
    '하고 싶은 연구를 한 장면으로 정리하면 이렇습니다.\nAI가 가설을 세우고, 로봇이 실험하고, 그 결과로 AI를 다시 학습시키는 순환 구조입니다. 가운데의 AI 에이전트가 이 과정을 계속 반복합니다.',
    '첫 단계는 설계입니다. AI가 "이 단백질에는 이런 분자가 결합할 것이다" 하고 후보 분자를 설계합니다.\nBoltz-2나 DiffDock 같은 모델이 하는 일이고, 해커톤에서도 다뤘던 도구입니다.',
    '그다음은 원래 사람이 직접 하던 실험입니다. 로봇이 시약을 옮기고, 96개 웰에 나눠 넣고, 결과를 측정합니다.\n사람은 하루 여덟 시간 일하지만, 자동화 장비는 스물네 시간 실험할 수 있습니다.',
    '마지막 단계가 가장 중요합니다. 실험 결과로 모델을 다시 학습시킵니다.\n실패한 실험도 버리지 않고 학습 데이터로 씁니다. 이 과정을 반복할수록 AI의 예측이 정확해집니다.',
    '이것을 실제 연구실에 적용하려고 랩 에이전트 플랫폼을 개발하고 있습니다.\n연구실의 사람, 시료, 장비, 데이터를 하나의 시스템으로 연결하고, AI 에이전트가 실험 계획과 기록, 분석을 돕습니다. 연구 방향을 정하고 최종 승인하는 것은 사람입니다.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 30, post: { bloom: 1.0, threshold: .85, vignette: .5, grain: .04, ca: .4 } });
    const sky = new Sky({ top: '#03050c', mid: '#07122a', bot: '#020308', horizon: '#1c5f8a', horizonAmt: .2, horizonK: 7, stars: .35, fog: .1, fogColor: '#12406a' });
    st.scene.add(sky.mesh); st.scene.environment = makeEnv(ctx.gfx, 'night');
    lights(st.scene, { keyAmt: 2.4, keyPos: [5, 10, 7], fill: '#7fb0ff', fillAmt: .9, rim: '#6ff0c2', rimAmt: 1.3, rimPos: [-6, 5, -8] });
    const fl = floor({ color: '#050912', grid: '#2a66c9', gridAmt: .3, gridScale: .5, fade: 24, y: -.02, sheen: .5 }); st.scene.add(fl);
    st.scene.add(dust(700, { box: [36, 16, 30], color: '#9fd0ff', size: .05, gain: .45 }));
    const W = new THREE.Group(); st.scene.add(W);
    // the loop
    const circle = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU; circle.push([Math.cos(a) * R, .06, -Math.sin(a) * R]); }
    const loop = tube(circle.slice(0, 64), { radius: .035, color: '#6f9cff', gain: 1.6, closed: true, pulses: 4, pulseSpeed: .22, segments: 256 }); W.add(loop);
    const wide = tube(circle.slice(0, 64), { radius: .22, color: '#2f55ff', gain: .16, closed: true, pulses: 0, segments: 128 }); W.add(wide);
    // agent core + spokes
    const core = agentCore(); core.position.y = 1.9; W.add(core);
    const cg = glow('#7aa2ff', 7, .5); cg.position.y = 1.9; W.add(cg);
    const spokes = ST.map(d => { const t = tube([[0, 1.9, 0], [d.p[0] * .5, 2.6, d.p[2] * .5], [d.p[0] * .92, 1.3, d.p[2] * .92]], { radius: .012, color: d.c, gain: 1.5, pulses: 3, pulseSpeed: .6, segments: 60 }); W.add(t); return t; });
    // pedestals
    const pads = ST.map(d => { const g = new THREE.Group(); g.position.set(...d.p); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, .14, 64), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...lin('#0b1020')), roughness: .3, metalness: .5, envMapIntensity: 1.2 })); c.position.y = .07; g.add(c); const rg = new THREE.Mesh(new THREE.TorusGeometry(1.55, .018, 8, 96), emissive(d.c, 3)); rg.rotation.x = Math.PI / 2; rg.position.y = .15; g.add(rg); g.ring = rg; W.add(g); return g; });
    // DESIGN: a candidate molecule
    const mol = molecule(5, { rings: 2, scale: .5 }); mol.position.y = 1.5; pads[0].add(mol);
    const mg = glow(C.cyan, 4, .35); mg.position.y = 1.5; pads[0].add(mg);
    // MAKE: arm + plate
    const arm = robotArm(); arm.scale.setScalar(.62); arm.position.set(-1.0, .14, 0); pads[1].add(arm);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(.75, .8, .5, 40), ceramic('#1a2136', { roughness: .4 })); table.position.set(.55, .39, 0); pads[1].add(table);
    const plate = wellPlate(); plate.scale.setScalar(.36); plate.position.set(.55, .7, 0); pads[1].add(plate);
    // TEST: read-out bars
    const NB = 8, bars = new THREE.InstancedMesh(new THREE.BoxGeometry(.2, 1, .2), new THREE.MeshBasicMaterial(), NB); bars.position.set(-.95, .15, 0); pads[2].add(bars);
    const bh = [.5, .8, .35, 1.25, .6, 1.7, .9, 1.1], bc = bh.map(h => { const t = h / 1.7, a = lin(C.blue), b = lin(C.gold); return new THREE.Color(lerp(a[0], b[0], t) * 2.6, lerp(a[1], b[1], t) * 2.6, lerp(a[2], b[2], t) * 2.6); });
    bc.forEach((c, i) => bars.setColorAt(i, c));
    // LEARN: a small network that rewires
    const NN = new THREE.Group(); NN.position.y = 1.5; pads[3].add(NN);
    const lay = [3, 4, 3, 2], nodes = [], r = rng(9);
    lay.forEach((n, li) => { for (let k = 0; k < n; k++) nodes.push({ x: (li / (lay.length - 1) - .5) * 2.4, y: (n > 1 ? k / (n - 1) - .5 : 0) * 1.7, li }); });
    const nm = new THREE.InstancedMesh(new THREE.SphereGeometry(.085, 14, 10), new THREE.MeshBasicMaterial(), nodes.length); NN.add(nm);
    const ep = []; nodes.forEach(a => nodes.forEach(b => { if (b.li === a.li + 1) ep.push(a.x, a.y, 0, b.x, b.y, 0); }));
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ep), 3));
    const lines = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: new THREE.Color(1.2, .9, 2.6), transparent: true, opacity: .5 })); NN.add(lines);
    const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), cc = new THREE.Color(), vio = lin(C.violet);

    const shade = st.shape({ kind: 'rect', x: 960, y: 900, w: 2600, h: 420, radius: 0, fill: '#020308', fillAlpha: 0, fill2: '#020308', fill2Alpha: .92, order: 2 });
    const tags = ST.map(d => [st.text(d.n, { size: 30, font: 'bold', color: d.c, align: 'center', tracking: .22, valign: 'bottom' }), st.text(d.k, { size: 24, font: 'regular', color: '#cfd6e6', align: 'center' })]);
    const agentTag = st.text('AI AGENT', { size: 24, font: 'bold', color: '#bcd0ff', align: 'center', tracking: .3, valign: 'bottom' });
    const eb = eyebrow(st, '02 · 앞으로 할 연구', { x: 110, y: 84 });
    const T = [
      [headline(st, 'AI가 가설을 세우고,\n로봇이 실험하고,\n{{결과로 AI를 재학습한다}}', { x: 110, y: 140, size: 60, leading: 1.22 }), null],
      [headline(st, '{{DESIGN}} — AI가 후보 분자를 설계한다', { x: 110, y: 800, size: 56, accent: C.cyan }), caption(st, 'Boltz-2 · DiffDock 같은 구조 · 생성 모델이 표적 단백질에 결합할 분자를 제안', { x: 112, y: 890, size: 30 })],
      [headline(st, '{{MAKE · TEST}} — 로봇이 합성하고 측정한다', { x: 110, y: 800, size: 56, accent: C.mint }), caption(st, '사람은 하루 8시간 · 자동화 장비는 24시간 실험', { x: 112, y: 890, size: 30 })],
      [headline(st, '{{LEARN}} — 결과로 모델을 재학습', { x: 110, y: 800, size: 56, accent: C.violet }), caption(st, '실패한 실험도 학습 데이터로 쓴다 · 반복할수록 예측이 정확해진다', { x: 112, y: 890, size: 30 })],
    ];
    const lc = card(st, 960, 832, 1520, 280);
    const lt = st.text('Lab Agent', { x: 262, y: 752, size: 68, font: 'black', color: C.text });
    const ls = body(st, '연구실의 {{사람 · 시료 · 장비 · 데이터}}를 하나의 시스템으로 연결하고,\nAI 에이전트가 실험 계획 · 기록 · 분석을 돕는 연구실 운영 플랫폼', { x: 720, y: 736, size: 32, leading: 1.5 });
    const lf = caption(st, '연구 방향 결정과 최종 승인은 사람이 한다 · 개발 중인 프로젝트', { x: 720, y: 884, size: 26, color: C.gold });
    return {
      update(s) {
        sky.u.uTime.value = s.t;
        const K = CAM; let e = K[0].eye.slice(), l = K[0].look.slice();
        for (let i = 1; i < K.length; i++) { const w = s.e(i); if (w > 0) for (let j = 0; j < 3; j++) { e[j] = lerp(e[j], K[i].eye[j], w); l[j] = lerp(l[j], K[i].look[j], w); } }
        st.eye.set(e[0] + Math.sin(s.t * .2) * .3, e[1], e[2]); st.look.set(...l); st.prep(s);
        const intro = s.k(0, .2, 2.6, ease.out3), fast = s.e(3);
        loop.u.uTime.value = s.t * (1 + fast * 2.5); loop.u.uProg.value = intro; wide.u.uProg.value = intro;
        core.tick(s.t); core.scale.setScalar(ease.outBack(s.k(0, .4, 1.8, ease.lin))); cg.setGain(.5 + .2 * Math.sin(s.t * 3) + fast * .5);
        spokes.forEach((t, i) => { t.u.uTime.value = s.t; t.u.uProg.value = s.k(0, 1.2 + i * .2, 2.4 + i * .2, ease.out3); const act = i === 0 ? s.e(1) * (1 - s.e(2)) : i === 3 ? s.e(3) * (1 - s.e(4)) : s.e(2) * (1 - s.e(3)); t.u.uGain.value = 1.2 + act * 3; });
        pads.forEach((g, i) => { const k = ease.outBack(s.k(0, .8 + i * .22, 2 + i * .22, ease.lin)); g.scale.setScalar(Math.max(.001, k)); g.ring.rotation.z = s.t * .3; });
        mol.rotation.set(s.t * .4, s.t * .6, .3); mol.position.y = 1.5 + Math.sin(s.t * 1.3) * .12;
        // pipetting: sweep across the plate, dip, lift
        const cyc = (s.t * .55) % 1, dip = Math.sin(clamp((cyc - .25) / .5) * Math.PI);
        arm.pose(Math.sin(s.t * .55 * TAU / 4) * .28, -.52 - dip * .09, -1.28 - dip * .2); arm.drop.scale.setScalar(.6 + dip);
        const fill = (s.t * .5) % 1.6;
        plate.read((i, cx, cy) => { const d = (cx + cy * 12) / 96; return d < fill ? (.25 + .75 * Math.abs(Math.sin(i * 12.9898 + Math.floor(s.t * .31) * 3.7))) * clamp((fill - d) * 6) : 0; });
        const act2 = s.e(2);
        for (let i = 0; i < NB; i++) { const h = Math.max(.02, bh[i] * (.25 + .75 * act2) * (.8 + .2 * Math.sin(s.t * 2 + i * 1.7))); v3.set(i * .27, h / 2, 0); sc.set(1, h, 1); m4.compose(v3, q.identity(), sc); bars.setMatrixAt(i, m4); }
        bars.instanceMatrix.needsUpdate = true;
        nodes.forEach((n, i) => { const pu = .5 + .5 * Math.sin(s.t * 3 - n.li * 1.2 + i); v3.set(n.x, n.y, 0); sc.setScalar(.8 + pu * .6); m4.compose(v3, q, sc); nm.setMatrixAt(i, m4); cc.setRGB(vio[0] * (1 + pu * 3), vio[1] * (1 + pu * 3), vio[2] * (1 + pu * 3)); nm.setColorAt(i, cc); });
        nm.instanceMatrix.needsUpdate = true; nm.instanceColor.needsUpdate = true; NN.rotation.y = Math.sin(s.t * .4) * .3;
        W.rotation.y = fast * (s.t * .0) + s.e(4) * .0;
        // labels
        const lab = s.k(0, 2.2, 3.2, ease.lin), away = s.e(4);
        tags.forEach(([a, b], i) => { const d = ST[i]; st.pin(a, v3.set(d.p[0], 3.25, d.p[2])); st.pin(b, v3.set(d.p[0], 3.25, d.p[2]), 0, 6); a.p = b.p = lab; a.alpha = b.alpha = 1 - away; });
        st.pin(agentTag, v3.set(0, 3.75, 0)); agentTag.p = lab; agentTag.alpha = 1 - away;
        shade.alpha = s.e(1);
        eb.p = s.k(0, .2, 1.2, ease.lin); eb.alpha = 1 - s.e(1);
        T.forEach(([h, c], i) => { const inn = i === 0 ? s.k(0, .5, 2.6, ease.lin) : s.k(i, .7, 2, ease.lin), out = i < 4 ? s.k(i + 1, 0, .6, ease.in2) : 0; h.p = inn; h.alpha = 1 - out; if (c) { c.p = i === 0 ? inn : s.k(i, 1.3, 2.5, ease.lin); c.alpha = 1 - out; } });
        const L = s.k(4, .8, 2, ease.out3); lc.alpha = L; lc.scale = .96 + .04 * L; lt.p = s.k(4, 1, 2, ease.lin); ls.p = s.k(4, 1.3, 2.7, ease.lin); lf.p = s.k(4, 2.1, 3.1, ease.lin);
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
