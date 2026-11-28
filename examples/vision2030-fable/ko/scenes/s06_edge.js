// 6 · Leverage. Three separate strengths fall into one point.
import * as THREE from 'three';
import { Stage } from '@engine/stage.js';
import { Particles, Sky, dust, glow } from '@engine/fx.js';
import { ease, lerp, rng, lin } from '@engine/util.js';
import { C, eyebrow, headline, body, caption } from './common.js';

const PTS = [[-5.4, .4, 0, C.cyan], [0, .4, 0, C.gold], [5.4, .4, 0, C.pink]];
const LAB = [['실험 경험', '바이오 14년\n세포 · 영장류 · 단일세포'], ['AI 에이전트 개발', 'AI 에이전트\n해커톤 1위'], ['AI 신약개발 저술', 'AI 신약개발\n책 공저']];

export default {
  id: 'edge', sound: 'transform', title: '내가 가진 세 가지', mood: 'deep', enterWith: 'liquid',
  beats: [{ dur: 2.8 }, { dur: 3.4 }],
  notes: [
    '정리하면 저는 세 가지를 가지고 있습니다.\n14년 동안의 실험 경험, AI 에이전트를 직접 만들어 대회에서 1위를 한 경험, 그리고 AI 신약개발을 책으로 쓴 경험입니다.',
    '이 중 하나를 가진 사람은 많지만, 셋을 모두 가진 사람은 드뭅니다.\n이 세 가지를 바탕으로 AI 모델을 실제 연구에 적용하려고 합니다. AI 신약개발, 그리고 AI가 실험을 설계하고 로봇이 수행하는 자율 실험실입니다.',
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
    const eb = eyebrow(st, '내가 가진 세 가지', { x: 960, y: 110, align: 'center' });
    const labs = LAB.map(([a, b], i) => [
      st.text(a, { size: 44, font: 'bold', color: PTS[i][3], align: 'center' }),
      st.text(b, { size: 28, font: 'regular', color: '#cfd6e6', align: 'center', leading: 1.4 }),
    ]);
    const h1 = headline(st, '이 세 가지를 바탕으로,\n{{AI를 실제 연구에 적용}}한다', { x: 960, y: 96, size: 88, align: 'center' });
    const s1 = body(st, 'AI 신약개발   ·   AI 에이전트   ·   AI 자율주행 실험실', { x: 960, y: 920, size: 40, align: 'center', font: 'medium', color: C.text });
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
