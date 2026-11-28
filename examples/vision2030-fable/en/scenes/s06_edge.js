// 6 · Leverage. Three separate strengths fall into one point.
import * as THREE from 'three';
import { Stage } from '@engine/stage.js';
import { Particles, Sky, dust, glow } from '@engine/fx.js';
import { ease, lerp, rng, lin } from '@engine/util.js';
import { C, eyebrow, headline, body, caption } from './common.js';

const PTS = [[-5.4, .4, 0, C.cyan], [0, .4, 0, C.gold], [5.4, .4, 0, C.pink]];
const LAB = [['Lab experience', '14 years in bio\ncells · primates · single-cell'], ['AI agent building', '1st place\nAI agent hackathon'], ['AI drug discovery', 'Co-authored book\non AI drug discovery']];

export default {
  id: 'edge', sound: 'transform', title: 'Three things I bring', mood: 'deep', enterWith: 'liquid',
  beats: [{ dur: 2.8 }, { dur: 3.4 }],
  notes: [
    'To sum up, I bring three things.\n14 years of lab experience, building an AI agent that won first place in a competition, and writing a book on AI drug discovery.',
    'Many people have one of these. Few have all three.\nWith these three, I want to apply AI models to real research: AI drug discovery, and autonomous labs where AI designs the experiments and robots run them.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 30, post: { bloom: 1.3, threshold: .7, vignette: .55, grain: .04, ca: .5 } });
    const sky = new Sky({ top: '#04040b', mid: '#0b0c22', bot: '#020207', horizon: '#40308a', horizonAmt: .18, horizonK: 6, stars: .7, fog: .12, fogColor: '#2a1f7a' });
    st.scene.add(sky.mesh);
    const N = 48000, P = new Particles(N, { size: .05, turb: 2.4, freq: .3, stagger: .7, jitter: .03, gain: 1.1, aperture: 1.4 }), r = rng(4);
    const cols = PTS.map(p => lin(p[3])), white = lin('#fff3d6');
    P.define('three', (i, n, o) => { const k = i % 3, p = PTS[k], d = r.sphere(1.25 * (.55 + .45 * Math.sqrt(r()))); o.p = [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; const q = .5 + r() * .8; o.c = cols[k].map(v => v * q); });
    P.define('one', (i, n, o) => { const k = i % 3, d = r.sphere(r() < .7 ? 1.7 * (.9 + r() * .1) : 2.6 + r() * 2.2); o.p = [d[0], .4 + d[1] * (r() < .7 ? 1 : .12), d[2]]; const q = .5 + r() * .9, m = r() * .5; o.c = cols[k].map((v, j) => lerp(v, white[j], m) * q); });
    st.scene.add(P.mesh);
    const core = glow('#fff0cc', 10, 0); core.position.set(0, .4, 0); st.scene.add(core);
    st.scene.add(dust(600, { box: [34, 16, 22], color: '#a79bff', size: .05, gain: .45 }));
    const eb = eyebrow(st, 'Three things I bring', { x: 960, y: 110, align: 'center' });
    const labs = LAB.map(([a, b], i) => [
      st.text(a, { size: 44, font: 'bold', color: PTS[i][3], align: 'center' }),
      st.text(b, { size: 28, font: 'regular', color: '#cfd6e6', align: 'center', leading: 1.4 }),
    ]);
    const h1 = headline(st, 'With these three,\n{{I apply AI to real research}}', { x: 960, y: 96, size: 88, align: 'center' });
    const s1 = body(st, 'AI drug discovery   ·   AI agents   ·   Self-driving labs', { x: 960, y: 920, size: 40, align: 'center', font: 'medium', color: C.text });
    const v = new THREE.Vector3();
    return {
      update(s) {
        P.tick(s, ctx.gfx, st); sky.u.uTime.value = s.t;
        const m = s.k(1, .1, 2.8);
        P.morph('three', 'one', m);
        P.mesh.rotation.y = s.t * .12 * m; P.mesh.rotation.x = .12 * m;
        st.eye.set(0, .8, lerp(21, 19, m)); st.look.set(0, .5, 0); st.prep(s);
        core.setGain(ease.in3(m) * .9 * (1 + .1 * Math.sin(s.t * 3)));
        const out = s.k(1, 0, .8, ease.in2);
        eb.p = s.k(0, .2, 1.2, ease.lin); eb.alpha = 1 - out;
        labs.forEach(([a, b], i) => { st.pin(a, v.set(PTS[i][0], -1.5, 0)); st.pin(b, v.set(PTS[i][0], -1.5, 0), 0, 70); const k = s.k(0, .6 + i * .35, 1.6 + i * .35, ease.lin); a.p = b.p = k; a.alpha = b.alpha = 1 - out; });
        h1.p = s.k(1, 1.4, 3, ease.lin); s1.p = s.k(1, 2.4, 3.4, ease.lin);
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
