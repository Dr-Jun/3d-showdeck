// 3 · The pivot. A double helix lets go of its shape and becomes a neural network.
import { Stage } from '@engine/stage.js';
import { Particles, Sky, gen, dust } from '@engine/fx.js';
import { ease, lerp } from '@engine/util.js';
import { C, eyebrow, headline, body, caption } from './common.js';

export default {
  id: 'pivot', sound: 'transform', title: 'Bio → AI', mood: 'deep', enterWith: 'helix',
  beats: [{ dur: 2.8 }, { dur: 3.6 }, { dur: 2.8 }],
  notes: [
    'I first walked into a lab in 2012, so I have done experimental biology for 14 years.\nI grew T cells, ran primate studies and produced single-cell data.',
    'But as the data grew to tens of millions of cells, more and more questions could not be answered by experiments alone; they needed AI models.\nSo I turned toward AI. I did not leave biology. I added AI to biological research.',
    'From biology researcher to AI researcher — that is my pivot.\nThere are three pieces of evidence that I have actually done it.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 30, post: { bloom: 1.25, threshold: .7, vignette: .5, grain: .04, ca: .45 } });
    const sky = new Sky({ top: '#04040c', mid: '#0a0d24', bot: '#020207', horizon: '#3a2a8a', horizonAmt: .2, horizonK: 6, stars: .5, fog: .16, fogColor: '#2a1f7a' });
    st.scene.add(sky.mesh);
    const N = 60000, P = new Particles(N, { size: .05, turb: 2.6, freq: .3, stagger: .8, jitter: .025, gain: 1.15, aperture: 1.6 });
    P.define('helix', gen.helix({ R: 1.5, H: 10.5, turns: 3.4, colA: C.cyan, colB: C.pink, rung: '#fff0c0', thick: .07 }));
    P.define('net', gen.network({ layers: [4, 7, 9, 7, 4, 2], W: 10.5, H: 6.4, node: '#bfe0ff', edge: '#4f6bff', hot: C.gold, nodeR: .2 }));
    st.scene.add(P.mesh);
    st.scene.add(dust(600, { box: [34, 18, 22], color: '#a79bff', size: .05, gain: .45 }));

    const eb = eyebrow(st, 'PIVOT', { x: 130, y: 300 });
    const h0 = headline(st, '14 years of\nwet-lab biology', { x: 130, y: 350, size: 96 });
    const c0 = caption(st, 'T cells · primate preclinical · single-cell · spatial transcriptomics\n2012 → 2026', { x: 134, y: 630, size: 30 });
    const h1 = headline(st, 'Now, research\nwith {{AI}}', { x: 130, y: 350, size: 80 });
    const c1 = caption(st, 'PyTorch · TabPFN · ESM-2 · Boltz-2 · DiffDock · ChemProp', { x: 134, y: 630, size: 30 });
    const big = st.text('From biologist to {{AI researcher}}', { x: 960, y: 96, size: 76, font: 'extra', color: C.text, accent: C.gold, align: 'center' }).reveal({ by: 'glyph', stagger: 1 });
    const proofs = [['01', 'Analysis code for\ntens of millions of cells'], ['02', 'Co-authored book on\nAI drug discovery'], ['03', '1st place, AI agent\nhackathon']].map(([n, t], i) => [
      st.text(n, { x: 430 + i * 530, y: 872, size: 28, font: 'bold', color: C.gold, align: 'center', tracking: .2 }),
      st.text(t, { x: 430 + i * 530, y: 912, size: 36, font: 'medium', color: C.text, align: 'center', leading: 1.35 }),
    ]);
    return {
      update(s) {
        P.tick(s, ctx.gfx, st); sky.u.uTime.value = s.t;
        const m = s.k(1, .2, 3.4), fin = s.e(2);
        P.morph('helix', 'net', m);
        P.mesh.rotation.y = lerp(s.t * .35, Math.sin(s.t * .3) * .12, m);
        P.mesh.rotation.z = lerp(.32, 0, m);
        P.mesh.position.x = lerp(4.2, lerp(3.4, 0, fin), m); P.mesh.position.y = lerp(0, lerp(0, .15, fin), m);
        P.mesh.scale.setScalar(lerp(1, lerp(.95, .78, fin), m));
        st.eye.set(0, .3, lerp(21, 22, m)); st.look.set(0, 0, 0);
        const out0 = s.k(1, 0, .8, ease.in2), out1 = s.k(2, 0, .7, ease.in2);
        eb.p = s.k(0, .2, 1.2, ease.lin); eb.alpha = 1 - out1;
        h0.p = s.k(0, .4, 2, ease.lin); h0.alpha = 1 - out0; c0.p = s.k(0, 1.3, 2.6, ease.lin); c0.alpha = 1 - out0;
        h1.p = s.k(1, 1.5, 3, ease.lin); h1.alpha = 1 - out1; c1.p = s.k(1, 2.4, 3.6, ease.lin); c1.alpha = 1 - out1;
        big.p = s.k(2, .4, 2, ease.lin);
        proofs.forEach(([a, b], i) => { const k = s.k(2, 1 + i * .3, 2.1 + i * .3, ease.lin); a.p = k; b.p = k; });
        P.u.uTwinkle.value = lerp(.3, .7, m);
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
