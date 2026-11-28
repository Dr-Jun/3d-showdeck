// 4 · Proof one. The trophy, then what the agent actually does: a gate that rejects unfounded claims.
import * as THREE from 'three';
import { Stage } from '@engine/stage.js';
import { Sky, glow, dust, floor, makeEnv, lights, emissive, tube } from '@engine/fx.js';
import { ease, lerp, clamp, rng, lin, TAU } from '@engine/util.js';
import { C, eyebrow, headline, body, caption, stat } from './common.js';
import { trophy } from './models.js';

export default {
  id: 'hackathon', sound: 'triumph', title: '1st place, AI agent hackathon', mood: 'bright', enterWith: 'glitch',
  beats: [{ dur: 3.2 }, { dur: 3.4 }, { dur: 3 }],
  notes: [
    'Here is the first piece of evidence. In November 2026, my team won first place in the final round of an AI agent hackathon.\nA biology researcher took first place in an AI agent competition.',
    'We built an agent that checks the conclusions an AI draws about drugs. A critic agent checks each one in three steps, source, numbers and interpretation, and sends back any conclusion without evidence.\nI built the workflow that predicts how molecules bind.',
    'We checked it with numbers too. On 440 FDA adverse-event reports, cases a person had to review first went from 302 to 138, false alarms from 68 to 3, and serious cases nearly missed from 16 to 3.\nIn one case it caught a risk 521 days before the official FDA announcement.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 30, post: { bloom: 1.05, threshold: .85, vignette: .5, grain: .04, ca: .4, rays: .5, rayColor: [1, .86, .6] } });
    const sky = new Sky({ top: '#03040a', mid: '#0a0c1c', bot: '#020206', horizon: '#6a4a16', horizonAmt: .22, horizonK: 7, stars: .25, fog: .08, fogColor: '#4a3410' });
    st.scene.add(sky.mesh); st.scene.environment = makeEnv(ctx.gfx, 'studio');
    lights(st.scene, { keyAmt: 2.8, keyPos: [-2, 9, 7], fillAmt: .5, rim: '#ffcf8a', rimAmt: 2.2, rimPos: [-9, 4, -6] });
    const fl = floor({ color: '#07080e', grid: '#a8802c', gridAmt: .22, gridScale: .5, fade: 22, y: -.5, sheen: .5 }); st.scene.add(fl);
    st.scene.add(dust(500, { box: [30, 14, 20], color: '#ffd9a0', size: .05, gain: .5 }));

    // trophy on a lit plinth
    const T = new THREE.Group(); T.position.set(-5.2, 0, 0); st.scene.add(T);
    const tr = trophy(); T.add(tr);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, .02, 8, 96), emissive(C.gold, 3)); ring.rotation.x = Math.PI / 2; ring.position.y = -.48; T.add(ring);
    const halo = glow(C.gold, 9, .5); halo.position.set(0, 2.2, -1); T.add(halo);
    const spot = new THREE.PointLight(new THREE.Color(...lin('#ffe2b0')), 30, 14, 1.6); spot.position.set(1, 5.5, 3); T.add(spot);
    // confetti
    const NC = 320, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.11, .06), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true }), NC), r = rng(31), cd = [];
    const pal = [C.gold, C.cream, C.cyan, C.pink, '#ffffff'].map(c => lin(c));
    for (let i = 0; i < NC; i++) { const c = r.pick(pal); conf.setColorAt(i, new THREE.Color(c[0] * 2.2, c[1] * 2.2, c[2] * 2.2)); cd.push({ x: r.range(-4.5, 4.5), z: r.range(-3, 3), y0: r.range(0, 9), v: r.range(.5, 1.3), w: r.range(1, 5), ph: r() * TAU }); }
    conf.frustumCulled = false; T.add(conf);

    // the gate: claims flow in, three critics check them, the unfounded are turned away
    const G = new THREE.Group(); G.position.set(2.4, 1.0, 0); G.rotation.set(.06, -.5, 0); st.scene.add(G);
    const lane = tube([[-6.5, 0, 0], [6.5, 0, 0]], { radius: .012, color: '#5d7cff', gain: 1, pulses: 0 }); G.add(lane);
    const rings = [-1.1, 0, 1.1].map((x, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(1.05, .035, 12, 96), emissive(C.gold, 3.5)); t.rotation.y = Math.PI / 2; t.position.x = x; G.add(t); const g2 = glow(C.gold, 3.2, .35); g2.position.x = x; G.add(g2); return t; });
    const NP = 150, balls = new THREE.InstancedMesh(new THREE.SphereGeometry(.075, 14, 10), new THREE.MeshBasicMaterial({ transparent: true }), NP), bd = [];
    for (let i = 0; i < NP; i++) bd.push({ ph: r(), sp: r.range(.1, .16), y: r.gauss() * .22, z: r.gauss() * .22, bad: r() < .42, gate: Math.floor(r() * 3), k: r() });
    balls.frustumCulled = false; G.add(balls);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), sc = new THREE.Vector3(), cc = new THREE.Color();
    const cN = lin('#9fb8ff'), cG = lin(C.mint), cB = lin('#ff4d5e');

    const eb = eyebrow(st, 'EVIDENCE 01', { x: 130, y: 250 });
    const h0 = headline(st, 'AI agent\nhackathon', { x: 130, y: 300, size: 84 });
    const first = st.text('1st', { x: 130, y: 540, size: 190, font: 'black', color: C.gold, gain: 1.6 }).reveal({ stagger: .5, rise: .3, scale: .6, blur: .5 });
    const c0 = caption(st, '2026. 11 · final round\nTeam project — {{verification agent}}', { x: 134, y: 800, size: 30 });
    const h1 = st.text('Verification agent', { x: 960, y: 70, size: 88, font: 'black', color: C.text, align: 'center' });
    const s1 = body(st, 'From molecule to patient — an AI agent that {{rejects claims without evidence}}', { x: 960, y: 196, align: 'center', size: 40 });
    const gl = ['Source', 'Numbers', 'Meaning'].map(t => st.text(t, { size: 22, font: 'bold', color: C.gold, align: 'center', valign: 'bottom' }));
    const lin1 = caption(st, 'Conclusions from AI', { size: 27, align: 'center', color: '#b8c6ff' });
    const lout = caption(st, 'Only verified results go\nto researchers · pharmacists', { size: 27, align: 'center', color: C.mint });
    const lrej = caption(st, 'No evidence → rejected', { size: 27, align: 'center', color: '#ff8a96' });
    const role = caption(st, 'My role — built the {{binding prediction}} workflow · Boltz-2 · DiffDock · OpenFold3', { x: 960, y: 930, align: 'center', size: 30 });
    const stats = [
      stat(st, 330, 900, '302 → 138', 'cases needing human review', { size: 62 }),
      stat(st, 750, 900, '68 → 3', 'false alarms', { size: 62 }),
      stat(st, 1170, 900, '16 → 3', 'serious cases nearly missed', { size: 62 }),
      stat(st, 1590, 900, '521 days', 'earlier than the FDA notice', { size: 62, color: C.mint }),
    ];
    const note = caption(st, 'Evaluated on 440 FDA adverse-event reports', { x: 960, y: 1000, align: 'center', size: 22 });
    return {
      update(s) {
        sky.u.uTime.value = s.t;
        const b1 = s.e(1), b2 = s.e(2);
        st.eye.set(lerp(-8.4, 2.4, b1), lerp(1.9, 1.5, b1), lerp(10, lerp(14.5, 13.6, b2), b1)); st.look.set(lerp(-7.6, 2.4, b1), lerp(1.55, lerp(1.25, .75, b2), b1), 0);
        st.prep(s);
        const rise = s.k(0, .2, 2.4, ease.out4);
        tr.position.y = lerp(-4.2, 0, rise); tr.rotation.y = s.t * .5 + (1 - rise) * 5; tr.star.rotation.y = s.t * 2; tr.star.scale.setScalar(.7 + .3 * Math.sin(s.t * 5));
        halo.setGain(.5 * rise * (1 - b1 * .6));
        const u = st.project(v3.set(-5.2, 3.2, 0), {}), vw = ctx.view;
        st.post.rayPos = [(u.x * vw.scale + vw.x0) / vw.W, 1 - (u.y * vw.scale + vw.y0) / vw.H]; st.post.rays = .55 * rise * (1 - b1);
        const fall = s.k(0, 1.2, 3.2, ease.lin);
        cd.forEach((d, i) => { const y = ((d.y0 - s.t * d.v) % 9 + 9) % 9 - .4; e3.set(s.t * d.w + d.ph, s.t * d.w * .7, d.ph); q.setFromEuler(e3); v3.set(d.x + Math.sin(s.t * .8 + d.ph) * .4, y, d.z); sc.setScalar(fall * (1 - b1) * clamp(y * 3)); m4.compose(v3, q, sc); conf.setMatrixAt(i, m4); });
        conf.instanceMatrix.needsUpdate = true;
        // gate flow
        const on = s.k(1, .6, 2.4, ease.out3);
        bd.forEach((d, i) => {
          const uu = (s.t * d.sp + d.ph) % 1, gx = (d.gate - 1) * 1.1; let x, y = d.y, z = d.z, a = 1, c = cN;
          const xin = lerp(-6.5, 6.5, uu);
          if (!d.bad || xin < gx) { x = xin; if (xin > 1.3) c = cG; }
          else { const t = (xin - gx) / (6.5 - gx); x = gx - t * 2.6 * (.6 + d.k); y = d.y + (2.4 * t - 5.2 * t * t) * (.6 + d.k); z = d.z + t * (d.k - .5) * 3; c = cB; a = 1 - t; }
          const edge = clamp((uu) * 12) * clamp((1 - uu) * 12);
          v3.set(x, y, z); sc.setScalar(on * a * edge * (d.bad && xin >= gx ? 1.2 : 1)); m4.compose(v3, q.identity(), sc); balls.setMatrixAt(i, m4);
          const g = d.bad && xin >= gx ? 3.2 : xin > 1.3 ? 2.6 : 1.6; cc.setRGB(c[0] * g, c[1] * g, c[2] * g); balls.setColorAt(i, cc);
        });
        balls.instanceMatrix.needsUpdate = true; balls.instanceColor.needsUpdate = true;
        rings.forEach((t, i) => { const k = s.k(1, .3 + i * .25, 1.5 + i * .25, ease.outBack); t.scale.setScalar(k); t.rotation.x = s.t * (.4 + i * .1); });
        lane.u.uAlpha.value = on;
        G.updateMatrixWorld(true);
        // type
        const out = s.k(1, 0, .7, ease.in2);
        [eb, h0, first, c0].forEach(b => (b.alpha = 1 - out));
        eb.p = s.k(0, .2, 1.2, ease.lin); h0.p = s.k(0, .5, 1.9, ease.lin); first.p = s.k(0, 1.7, 2.9, ease.lin); c0.p = s.k(0, 2.2, 3.2, ease.lin);
        h1.p = s.k(1, .5, 1.6, ease.lin); s1.p = s.k(1, 1.0, 2.4, ease.lin);
        gl.forEach((b, i) => { st.pin(b, G.localToWorld(v3.set((i - 1) * 1.1, 1.22, 0))); b.p = s.k(1, 1.2 + i * .25, 2 + i * .25, ease.lin); });
        st.pin(lin1, G.localToWorld(v3.set(-4.6, 0, 0)), 0, 60); lin1.p = s.k(1, 1.6, 2.6, ease.lin);
        st.pin(lout, G.localToWorld(v3.set(4.4, 0, 0)), 0, 60); lout.p = s.k(1, 2.2, 3.2, ease.lin);
        st.pin(lrej, G.localToWorld(v3.set(-1.9, -1.5, 0)), 0, 10); lrej.p = s.k(1, 2.4, 3.4, ease.lin);
        role.p = s.k(1, 2.4, 3.4, ease.lin); role.alpha = 1 - s.k(2, 0, .6, ease.in2);
        stats.forEach((x, i) => { x.p = s.k(2, .4 + i * .28, 1.6 + i * .28, ease.lin); });
        note.p = s.k(2, 1.8, 2.8, ease.lin);
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
