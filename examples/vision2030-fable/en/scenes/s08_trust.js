// 8 · Research idea, in plain words: an AI that judges instead of writes,
// whose confidence is honest, and that hands the unclear cases to a person.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Stage } from '@engine/stage.js';
import { Sky, glow, dust, floor, makeEnv, lights, emissive } from '@engine/fx.js';
import { ease, lerp, clamp, rng, lin } from '@engine/util.js';
import { C, eyebrow, headline, body, caption, card, stat } from './common.js';
import { ceramic } from './models.js';

const CAM = [
  { e: [0, 6, 36], l: [0, -1.5, 0] }, { e: [-12, 2.2, 16], l: [-12, .6, 0] }, { e: [0, 2.6, 12.5], l: [0, .5, 0] }, { e: [14.2, 6.2, 16], l: [13.4, -1.3, 1.2] }, { e: [0, 9, 34], l: [0, -4.5, 0] },
];
const VAL = [.70, .20, .07, .03], RED = [2, 6, 8], YAX = new THREE.Vector3(0, 1, 0);

export default {
  id: 'trust', sound: 'explainer', title: 'Research I want to do — trustworthy AI judgments', mood: 'lab', enterWith: 'split',
  beats: [{ dur: 3 }, { dur: 3 }, { dur: 3.2 }, { dur: 3.2 }, { dur: 3 }],
  notes: [
    'Here is one more piece of research I want to do: showing, in numbers, how far you can trust a judgment made by an AI.\nI will explain it in four steps: judge, calibrate, defer, verify.',
    'Put simply: an AI like ChatGPT writes its answer one word at a time, like an essay. It sounds fluent, but it gives no number for how much to trust it.\nWhat I want to study is an AI that does not write. Like a multiple-choice sheet, it gives a probability for every option at once, "option 1: 70%, option 2: 20%", and only makes the call. This is called a non-autoregressive decision model.',
    'What matters is whether that 70% is actually right. If the forecast says "70% chance of rain", it should really rain on seven of ten such days before you can trust it.\nWhen I tested this myself, just changing the model version moved the number of answers above the "90% confident" line from 593 to 475. As it is, that is hard to trust.',
    'So I want to build rules. Like airport security: clear bags pass, and a person opens only the unclear ones.\nWhen the AI is not confident, it holds off and hands the case to an expert, and among the answers it does give, the error rate stays under a limit set in advance.',
    'The plan has three parts. Measure when this kind of AI helps, build rules that keep the error rate under its cap, and check the conclusions again with real human immune-cell experiments.\nFor validation I use the immune-cell single-cell data I have been analyzing and large tissue atlas data.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 30, post: { bloom: 1.0, threshold: .85, vignette: .5, grain: .04, ca: .4 } });
    const sky = new Sky({ top: '#03050c', mid: '#07112a', bot: '#020308', horizon: '#1f4f9a', horizonAmt: .2, horizonK: 7, stars: .4, fog: .1, fogColor: '#153a7a' });
    st.scene.add(sky.mesh); st.scene.environment = makeEnv(ctx.gfx, 'night');
    lights(st.scene, { keyAmt: 2.2, keyPos: [4, 9, 8], fill: '#7fb0ff', fillAmt: .9, rimAmt: 1.2 });
    st.scene.add(floor({ color: '#050912', grid: '#2a55c9', gridAmt: .3, gridScale: .5, fade: 34, y: -1.2, sheen: .5, size: 120 }));
    st.scene.add(dust(700, { box: [50, 16, 30], color: '#9fd0ff', size: .05, gain: .45 }));
    const r = rng(23), m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), cc = new THREE.Color();
    const slab = () => new THREE.Mesh(new RoundedBoxGeometry(3.4, 4, .1, 4, .08), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...lin('#0a1126')), roughness: .2, metalness: .3, clearcoat: 1, envMapIntensity: 1.3 }));
    // A · writer vs judge
    const A = new THREE.Group(); A.position.set(-12, .9, 0); st.scene.add(A);
    const wr = slab(); wr.position.x = -2.4; wr.rotation.y = .22; A.add(wr);
    const NT = 42, tok = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .13, .03), new THREE.MeshBasicMaterial(), NT), tw = []; for (let i = 0; i < NT; i++) tw.push(.22 + r() * .32);
    tok.position.z = .07; wr.add(tok);
    const jd = slab(); jd.position.x = 2.4; jd.rotation.y = -.22; A.add(jd);
    const bars = VAL.map((v, i) => { const y = 1.15 - i * .78, tr = new THREE.Mesh(new THREE.BoxGeometry(2.2, .22, .03), new THREE.MeshBasicMaterial({ color: new THREE.Color(.03, .05, .1) })); tr.position.set(.3, y, .07); jd.add(tr);
      const dot = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .04, 24), emissive(i === 0 ? C.gold : '#5d6883', i === 0 ? 3 : 1.2)); dot.rotation.x = Math.PI / 2; dot.position.set(-1.25, y, .08); jd.add(dot);
      const f = new THREE.Mesh(new THREE.BoxGeometry(2.2, .22, .04), emissive(i === 0 ? C.gold : C.blue, i === 0 ? 3 : 1.8)); f.position.set(.3, y, .09); jd.add(f); return f; });
    const flash = glow('#bfe0ff', 8, 0); flash.position.set(2.4, 0, .8); A.add(flash);
    // B · is 70% honest?
    const B = new THREE.Group(); B.position.set(0, .6, 0); st.scene.add(B);
    const balls = [...Array(10)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.3, 32, 20), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...lin('#c9d3e6')), roughness: .2, metalness: .1, clearcoat: 1, emissive: new THREE.Color(0, 0, 0), envMapIntensity: 1.4 })); m.position.set((i - 4.5) * .82, .6, 0); B.add(m); return m; });
    const rail = new THREE.Mesh(new RoundedBoxGeometry(8.8, .08, .9, 3, .03), ceramic('#111936', { roughness: .3 })); rail.position.y = -.1; B.add(rail);
    // C · the checkpoint
    const Cg = new THREE.Group(); Cg.position.set(12, -.2, 0); st.scene.add(Cg);
    const belt = new THREE.Mesh(new RoundedBoxGeometry(10.5, .14, 1.3, 3, .05), ceramic('#0f1730', { roughness: .35 })); Cg.add(belt);
    const belt2 = new THREE.Mesh(new RoundedBoxGeometry(5, .14, 1.3, 3, .05), ceramic('#0f1730', { roughness: .35 })); belt2.position.set(2.9, 0, 2.2); belt2.rotation.y = -.62; Cg.add(belt2);
    const arch = new THREE.Group(); [[-0, 1.25, -.85, .12, 2.5, .12], [0, 1.25, .85, .12, 2.5, .12], [0, 2.5, 0, .12, .12, 1.82]].forEach(([x, y, z, w, h, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), emissive(C.cyan, 3)); m.position.set(x, y, z); arch.add(m); }); Cg.add(arch);
    const scan = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(.2, .9, 1.4), transparent: true, opacity: .16, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); scan.rotation.y = Math.PI / 2; scan.position.y = 1.25; Cg.add(scan);
    const NBx = 12, bx = new THREE.InstancedMesh(new RoundedBoxGeometry(.62, .5, .62, 3, .08), new THREE.MeshPhysicalMaterial({ roughness: .3, clearcoat: 1, envMapIntensity: 1.2 }), NBx), bd = [...Array(NBx)].map((_, i) => ({ ph: i / NBx, unsure: [1, 4, 6, 9].includes(i) })); Cg.add(bx);
    const person = new THREE.Group(); const pm = ceramic('#ffb86b', { roughness: .35, emissive: new THREE.Color(...lin('#5a2c00')) }); const bodyM = new THREE.Mesh(new THREE.CapsuleGeometry(.36, .7, 8, 20), pm); bodyM.position.y = .8; const head = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 16), pm); head.position.y = 1.85; person.add(bodyM, head); person.position.set(5.6, 0, 4.1); Cg.add(person);
    const cN = lin('#aebbd6'), cOk = lin(C.mint), cNo = lin(C.amber);

    const eb = eyebrow(st, 'RESEARCH · TRUSTWORTHY AI', { x: 960, y: 130, align: 'center' });
    const h0 = headline(st, 'Trustworthy AI judgments', { x: 960, y: 178, size: 100, align: 'center' });
    const b0 = body(st, 'When can an AI\'s confidence be trusted?', { x: 960, y: 322, align: 'center', size: 40 });
    const f0 = [stat(st, 330, 920, 'Judge', 'a probability per option, at once', { size: 54 }), stat(st, 750, 920, 'Calibrate', 'confidence = actual accuracy', { size: 54 }), stat(st, 1170, 920, 'Defer', 'unclear → a person', { size: 54 }), stat(st, 1590, 920, 'Verify', 'human immune-cell experiments', { size: 54 })];
    const shade = st.shape({ kind: 'rect', x: 960, y: 890, w: 2600, h: 440, radius: 0, fill: '#020308', fillAlpha: 0, fill2: '#020308', fill2Alpha: .94, order: 2 });
    const tagW = [st.text('AI that writes', { size: 40, font: 'bold', color: '#b8c6ff', align: 'center', valign: 'bottom' }), caption(st, 'autoregressive · word by word\nfluent, but no confidence number', { size: 25, align: 'center' })];
    const tagJ = [st.text('AI that judges', { size: 40, font: 'bold', color: C.gold, align: 'center', valign: 'bottom' }), caption(st, 'non-autoregressive decision model\na confidence for every option at once', { size: 25, align: 'center' })];
    const pct = VAL.map((v, i) => st.text(Math.round(v * 100) + '%', { size: 30, font: 'bold', color: i === 0 ? C.gold : '#9fb4e6', align: 'left', valign: 'middle' }));
    const big70 = st.text('70%', { size: 150, font: 'black', color: C.gold, align: 'center', valign: 'bottom', gain: 1.4 });
    const cnt = st.text('7 out of 10', { size: 40, font: 'bold', color: C.mint, align: 'center' });
    const tc = [['Confidence check', C.cyan], ['Pass', C.mint], ['To a person', C.amber]].map(([t, c]) => st.text(t, { size: 26, font: 'bold', color: c, align: 'center', valign: 'bottom' }));
    const L = [
      [headline(st, 'Not an {{AI that writes}}, an {{AI that judges}}', { x: 110, y: 790, size: 60 }), caption(st, 'A multiple-choice sheet, not an essay — no writing, just "① 70% · ② 20%" for every option at once', { x: 112, y: 884, size: 29 })],
      [headline(st, 'Is that {{70%}} actually right?', { x: 110, y: 790, size: 60 }), caption(st, 'On "70% chance of rain" days it should rain 7 times in 10 — AI confidence must work the same way\nIn my own test, a new model version alone moved answers above the "90%" line from 593 → 475', { x: 112, y: 884, size: 29 })],
      [headline(st, 'Low confidence? {{Hand it to a person}}', { x: 110, y: 790, size: 60 }), caption(st, 'Like airport security — clear bags pass, a person opens only the unclear ones\nAmong the answers the AI gives, the error rate stays below a preset limit', { x: 112, y: 884, size: 29 })],
    ];
    const pc = card(st, 960, 760, 1640, 470);
    const pt = [
      eyebrow(st, 'Research plan', { x: 200, y: 560 }),
      headline(st, 'Few labeled answers,\nshifting patient groups —\n{{judgments you can trust}}', { x: 200, y: 600, size: 48, leading: 1.25 }),
      body(st, '{{①}}  When it helps — measured from zero labels\n{{②}}  Error-rate cap — calibration · deferral rules\n{{③}}  Lab check — human immune cells (T cells)', { x: 990, y: 574, size: 28, leading: 1.75 }),
      caption(st, 'Validation data — immune-cell single-cell data · large tissue atlas', { x: 200, y: 916, size: 23 }),
    ];
    return {
      update(s) {
        sky.u.uTime.value = s.t;
        let e = CAM[0].e.slice(), l = CAM[0].l.slice();
        for (let i = 1; i < CAM.length; i++) { const w = s.e(i); if (w > 0) for (let j = 0; j < 3; j++) { e[j] = lerp(e[j], CAM[i].e[j], w); l[j] = lerp(l[j], CAM[i].l[j], w); } }
        st.eye.set(e[0] + Math.sin(s.t * .2) * .25, e[1], e[2]); st.look.set(...l); st.prep(s);
        // A: typing vs one-shot answer
        const typed = (s.t * 9) % (NT + 14); let x = -1.35, row = 0;
        for (let i = 0; i < NT; i++) { if (x + tw[i] > 1.4) { x = -1.35; row++; } const on = i < typed ? 1 : 0, fresh = clamp(1 - (typed - i) / 6); v3.set(x + tw[i] / 2, 1.5 - row * .34, 0); sc.set(tw[i] * on, 1, 1); m4.compose(v3, q.identity(), sc); tok.setMatrixAt(i, m4); cc.setRGB(.35 + fresh * 3, .45 + fresh * 3.4, .9 + fresh * 4); tok.setColorAt(i, cc); x += tw[i] + .07; }
        tok.instanceMatrix.needsUpdate = true; tok.instanceColor.needsUpdate = true;
        const cy = (s.t % 4) / 4, shot = ease.out4(clamp((cy - .12) / .12)) * (1 - clamp((cy - .9) / .1));
        bars.forEach((f, i) => { const w = Math.max(.001, VAL[i] * shot); f.scale.x = w; f.position.x = .3 - 1.1 + 1.1 * w; });
        flash.setGain(Math.max(0, 1 - Math.abs(cy - .13) * 16) * 1.6 * s.e(1));
        // B: ten forecasts of 70%
        balls.forEach((b, i) => { const k = s.k(2, .8 + i * .16, 1.3 + i * .16, ease.outBack), red = RED.includes(i), c = red ? lin('#ff4d5e') : lin(C.mint); b.position.y = .6 + (red ? -.32 : .32) * k + Math.sin(s.t * 1.5 + i) * .03; b.material.emissive.setRGB(c[0] * k * 1.6, c[1] * k * 1.6, c[2] * k * 1.6); b.material.color.setRGB(lerp(.6, c[0], k), lerp(.65, c[1], k), lerp(.8, c[2], k)); });
        // C: conveyor
        bd.forEach((d, i) => { const u = (s.t * .09 + d.ph) % 1, xx = lerp(-5.4, 5.4, u), past = clamp(xx / 2.6); let z = 0, x2 = xx, c = cN;
          if (xx > 0) { if (d.unsure) { z = ease.io3(past) * 2.6 * clamp(xx / 3.2 + .2); x2 = xx * .82; c = cNo; } else c = cOk; }
          const edge = clamp(u * 10) * clamp((1 - u) * 10) * (d.unsure && xx > 4 ? clamp((5.4 - xx) / 1.2) : 1);
          v3.set(x2, .34, z); sc.setScalar(edge); q.setFromAxisAngle(YAX, d.unsure ? -past * .62 : 0); m4.compose(v3, q, sc); bx.setMatrixAt(i, m4); const mix = clamp(xx * 3); cc.setRGB(lerp(cN[0], c[0], mix), lerp(cN[1], c[1], mix), lerp(cN[2], c[2], mix)); bx.setColorAt(i, cc); });
        bx.instanceMatrix.needsUpdate = true; bx.instanceColor.needsUpdate = true; scan.material.opacity = .12 + .1 * Math.sin(s.t * 6);
        // type
        const o0 = s.k(1, 0, .7, ease.in2);
        eb.p = s.k(0, .2, 1.3, ease.lin); h0.p = s.k(0, .5, 2, ease.lin); b0.p = s.k(0, 1.3, 2.4, ease.lin); [eb, h0, b0].forEach(b => (b.alpha = 1 - o0));
        f0.forEach((x, i) => { x.p = s.k(0, 1.6 + i * .22, 2.6 + i * .22, ease.lin); x.alpha = 1 - o0; });
        shade.alpha = s.e(1) * (1 - s.e(4));
        const a1 = s.k(1, 1, 2.2, ease.lin), o1 = s.k(2, 0, .6, ease.in2);
        A.updateMatrixWorld(true); B.updateMatrixWorld(true); Cg.updateMatrixWorld(true);
        st.pin(tagW[0], wr.localToWorld(v3.set(0, 2.95, 0))); st.pin(tagW[1], wr.localToWorld(v3.set(0, 2.9, 0)), 0, 4);
        st.pin(tagJ[0], jd.localToWorld(v3.set(0, 2.95, 0))); st.pin(tagJ[1], jd.localToWorld(v3.set(0, 2.9, 0)), 0, 4);
        [...tagW, ...tagJ].forEach(t => { t.p = a1; t.alpha = 1 - o1; });
        pct.forEach((t, i) => { st.pin(t, jd.localToWorld(v3.set(.3 - 1.1 + 2.2 * VAL[i] * shot + .12, 1.15 - i * .78, .1))); t.p = a1 * (shot > .3 ? 1 : 0); t.alpha = (1 - o1) * clamp(shot * 2 - .6); });
        const o2 = s.k(3, 0, .6, ease.in2);
        st.pin(big70, B.localToWorld(v3.set(0, 1.75, 0))); big70.p = s.k(2, .3, 1.3, ease.lin); big70.alpha = 1 - o2;
        st.pin(cnt, B.localToWorld(v3.set(0, -.55, 0)), 0, 8); cnt.p = s.k(2, 2.4, 3.1, ease.lin); cnt.alpha = 1 - o2;
        const o3 = s.k(4, 0, .6, ease.in2), P3 = [[0, 2.75, 0], [5.2, .9, 0], [5.6, 2.45, 4.1]];
        tc.forEach((t, i) => { st.pin(t, Cg.localToWorld(v3.set(...P3[i]))); t.p = s.k(3, 1 + i * .35, 1.9 + i * .35, ease.lin); t.alpha = 1 - o3; });
        L.forEach(([h, c], i) => { const b = i + 1, out = s.k(b + 1, 0, .6, ease.in2); h.p = s.k(b, .6, 1.9, ease.lin); c.p = s.k(b, 1.2, 2.6, ease.lin); h.alpha = c.alpha = 1 - out; });
        const k4 = s.k(4, .6, 1.8, ease.out3); pc.alpha = k4; pt.forEach((t, i) => (t.p = s.k(4, .9 + i * .3, 2 + i * .3, ease.lin)));
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
