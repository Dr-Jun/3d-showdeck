// 1 · Opening. A drifting field of light gathers into the title.
import * as THREE from 'three';
import { Stage } from '@engine/stage.js';
import { Particles, Sky, gen, sampleCanvas, dust } from '@engine/fx.js';
import { lin, ease, lerp, rng } from '@engine/util.js';
import { C, eyebrow, body, caption, seq } from './common.js';

export default {
  id: 'title', sound: 'opening', title: 'Vision 2030', mood: 'night', enterWith: 'fade',
  beats: [{ dur: 3.2, hold: 2 }, { dur: 3.4, hold: 3 }, { dur: 2.6, hold: 4 }],
  notes: [
    'Hello. Today I will talk about how a bio researcher is turning into an AI researcher, and what I plan to do over the next four years.',
    'The title is "Vision 2030".\nIt is my research and career plan from 2026 to 2030.',
    'There are three parts.\nMy career so far, the research I want to do, and the roadmap to 2030.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 30, post: { bloom: 1.1, threshold: .75, vignette: .55, grain: .04, ca: .5, exposure: 1.0 } });
    const sky = new Sky({ top: '#03040b', mid: '#07102a', bot: '#020308', horizon: '#2238a0', horizonAmt: .16, horizonK: 7, stars: 1, fog: .12, fogColor: '#1c2c7a' });
    st.scene.add(sky.mesh);
    const N = 52000, P = new Particles(N, { size: .05, turb: 2.2, freq: .22, stagger: .75, jitter: .03, gain: 1.1, aperture: 2.2 });
    const gold = lin(C.gold), cream = lin(C.cream), blue = lin(C.blue);
    P.define('field', gen.galaxy({ R: 15, arms: 4, col: '#4c6cff', core: '#ffd9a0', thick: 1.3, seed: 12 }));
    const tp = sampleCanvas((x, w, h) => {
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `900 250px "Paperlogy"`; x.fillText('VISION', w / 2, h * .3);
      x.font = `900 330px "Paperlogy"`; x.fillText('2030', w / 2, h * .71);
    }, { w: 1500, h: 760, count: N, scale: .0112, depth: .28, seed: 21 });
    P.define('title', gen.fromArray(tp, (i, p) => { const t = (p[1] + 4) / 8, k = .65 + Math.random() * .7; return p[1] < -.3 ? [gold[0] * k * 1.25, gold[1] * k * 1.25, gold[2] * k * 1.25] : [lerp(blue[0], cream[0], t) * k, lerp(blue[1], cream[1], t) * k, lerp(blue[2], cream[2], t) * k]; }));
    P.define('ring', gen.ring({ R: 6.2, tube: .1, col: C.gold, tilt: [1.25, 0, .2], seed: 8 }));
    st.scene.add(P.mesh);
    st.scene.add(dust(900, { box: [40, 20, 30], color: '#8fa8ff', size: .06, gain: .5 }));

    const to = st.text('From Bio to AI', { x: 960, y: 330, size: 150, font: 'brush', color: C.cream, align: 'center', valign: 'middle', gain: 1.5 }).reveal({ stagger: 1.4, rise: .25, blur: .5 });
    const date = eyebrow(st, '2026. 11', { x: 960, y: 470, align: 'center', color: C.dim });
    const sub = body(st, 'The next four years of a bio researcher', { x: 960, y: 846, align: 'center', size: 46, font: 'medium', color: C.text });
    const sub2 = eyebrow(st, '2026 → 2030', { x: 960, y: 924, align: 'center' });
    const agenda = [
      ['01', 'Career so far'], ['02', 'Research ahead'], ['03', 'Roadmap 2026–2030'],
    ].map(([n, t], i) => {
      const x = 400 + i * 560;
      return [st.text(n, { x, y: 838, size: 30, font: 'bold', color: C.gold, align: 'center', tracking: .2 }), st.text(t, { x, y: 884, size: 38, font: 'medium', color: C.text, align: 'center' })];
    });
    const rule = st.shape({ kind: 'line', x: 960, y: 800, w: 1500, h: 2, fill: '#ffffff', fillAlpha: .22 });

    return {
      update(s) {
        P.tick(s, ctx.gfx, st); sky.u.uTime.value = s.t;
        const a = s.k(1, 0, 3.2, ease.io3);
        P.chain(['field', 'title', 'title'], [a, 0]);
        P.mesh.rotation.y = lerp(s.t * .035 + .4, Math.sin(s.t * .25) * .05, a);
        P.mesh.rotation.x = lerp(.5, 0, a);
        P.mesh.position.y = lerp(-2.2, .75, a) + s.e(2) * .35;
        P.u.uSize.value = lerp(.075, .05, a);
        st.eye.set(0, lerp(1.5, .2, a), lerp(24, 19.5, a) + s.e(2) * 1.2); st.look.set(0, .3, 0);
        // opening card over the galaxy, then it yields to the title
        const out = s.k(1, 0, 1.0, ease.in2);
        to.p = s.k(0, .6, 2.6, ease.lin); to.alpha = 1 - out; to.y = 330 - out * 40;
        date.p = s.k(0, 1.6, 3.0, ease.lin); date.alpha = 1 - out;
        const ag = s.e(2);
        sub.p = s.k(1, 2.0, 3.2, ease.lin); sub.alpha = 1 - ag; sub2.p = s.k(1, 2.4, 3.4, ease.lin); sub2.alpha = 1 - ag;
        rule.alpha = ag; rule.w = 1500 * ag;
        agenda.forEach(([n, t], i) => { const k = s.k(2, .3 + i * .3, 1.5 + i * .3, ease.lin); n.p = k; t.p = k; });
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
