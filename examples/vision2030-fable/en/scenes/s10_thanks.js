// 10 · Closing. Drifting light gathers into "Thank you" while the sky warms.
import { Stage } from '@engine/stage.js';
import { Particles, Sky, gen, sampleCanvas, dust } from '@engine/fx.js';
import { ease, lerp, lin, clamp } from '@engine/util.js';
import { C, eyebrow, caption } from './common.js';

export default {
  id: 'thanks', sound: 'opening', title: 'Thank you', mood: 'love', enterWith: 'dawn',
  beats: [{ dur: 3.6, hold: 4 }, { dur: 3, hold: 8 }],
  notes: [
    'That was how a bio researcher is turning into an AI researcher, and what research I plan to do through 2030.',
    'In short, my goal is a lab where someone who knows experiments uses AI to design and verify them.\nThank you for listening.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 30, post: { bloom: 1.0, threshold: .8, vignette: .55, grain: .04, ca: .4, rays: .12, rayColor: [1, .78, .55], rayPos: [.5, .2] } });
    const sky = new Sky({ top: '#07081a', mid: '#1a1636', bot: '#060509', horizon: '#ffa070', horizonAmt: .18, horizonK: 7, sun: [0, -.2, -1], sunColor: '#ffd29a', sunAmt: .3, stars: .7, fog: .06, fogColor: '#3a2a58' });
    st.scene.add(sky.mesh);
    const N = 56000, P = new Particles(N, { size: .05, turb: 2.4, freq: .25, stagger: .8, jitter: .028, gain: .95, aperture: 1.6 });
    P.define('motes', gen.cloud(13, '#ffc89a', 5, .55));
    const gold = lin(C.gold), sky1 = lin('#9fc4ff');
    const tp = sampleCanvas((x, w, h) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 400px "V Brush"`; x.fillText('Thank you', w / 2, h * .52); }, { w: 1900, h: 700, count: N, scale: .0105, depth: .3, seed: 33 });
    P.define('thanks', gen.fromArray(tp, (i, p) => { const t = clamp((p[0] + 9) / 18), k = .6 + Math.random() * .8; return [lerp(sky1[0], gold[0], t) * k, lerp(sky1[1], gold[1], t) * k, lerp(sky1[2], gold[2], t) * k]; }));
    st.scene.add(P.mesh);
    st.scene.add(dust(900, { box: [40, 20, 28], color: '#ffd8b8', size: .06, gain: .55 }));
    const eb = eyebrow(st, 'VISION 2030', { x: 960, y: 170, align: 'center', size: 34 });
    const sub = caption(st, 'Bio × AI  ·  2026 → 2030', { x: 960, y: 222, size: 30, align: 'center', color: C.cream });
    const top = [lin('#07081a'), lin('#16204a')], mid = [lin('#1a1636'), lin('#6a3a4a')];
    return {
      update(s) {
        P.tick(s, ctx.gfx, st); sky.u.uTime.value = s.t;
        const a = s.k(0, .3, 3.3), b = s.e(1), dawn = clamp(a * .5 + b * .5);
        P.chain(['motes', 'thanks', 'thanks'], [a, 0]);
        P.mesh.rotation.y = Math.sin(s.t * .3) * .12 * (1 - a * .6) + (1 - a) * .8; P.mesh.position.y = .1;
        st.eye.set(0, .2, lerp(21, 19.5, a) + b * 1.2); st.look.set(0, 0, 0);
        for (let j = 0; j < 3; j++) { sky.u.uTop.value.setComponent(j, lerp(top[0][j], top[1][j], dawn)); sky.u.uMid.value.setComponent(j, lerp(mid[0][j], mid[1][j], dawn)); }
        sky.u.uSun.value = lerp(.25, .5, dawn); sky.u.uStars.value = .7 * (1 - dawn * .7);
        eb.p = s.k(1, .3, 1.3, ease.lin); sub.p = s.k(1, .8, 2.2, ease.lin);
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
