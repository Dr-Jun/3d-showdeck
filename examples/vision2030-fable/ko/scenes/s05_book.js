// 5 · Proof two. The book opens and what is inside it lifts off the page.
import * as THREE from 'three';
import { Stage } from '@engine/stage.js';
import { Sky, glow, dust, floor, makeEnv, lights } from '@engine/fx.js';
import { ease, lerp, clamp, TAU } from '@engine/util.js';
import { C, eyebrow, headline, caption, stat } from './common.js';
import { book, molecule, bookCover } from './models.js';

const CH = ['AI와 신약개발', '실습 기초', '분자 · 단백질 데이터', '리간드 기반 설계', '구조 기반 설계', '기술과 산업의 다음 흐름'];

export default {
  id: 'book', sound: 'artifact', title: 'AI 신약개발 책 (공저)', mood: 'lab', enterWith: 'page',
  beats: [{ dur: 3 }, { dur: 3.4 }, { dur: 2.6 }],
  notes: [
    '두 번째 근거는 책입니다. 2026년에 AI 신약개발 실무서를 공저로 냈습니다.\n500쪽이 넘고, 직접 실행해 볼 수 있는 실습 노트북이 들어 있습니다.',
    '분자 데이터를 다루는 법부터 후보물질을 좁혀 가는 과정까지 여섯 부로 정리했습니다.\n마지막 6부는 "기술과 산업의 다음 흐름" — 생성형 AI, 에이전트 AI, 그리고 자율주행 실험실입니다.',
    '책 6부에서는 에이전트 AI와 자율주행 실험실을 소개했습니다.\n책에서는 이런 기술이 오고 있다고 설명했고, 이제는 그 기술을 직접 연구하려고 합니다.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 30, post: { bloom: .9, threshold: .9, vignette: .5, grain: .04, ca: .4 } });
    const sky = new Sky({ top: '#03050b', mid: '#081226', bot: '#020307', horizon: '#1c6a7a', horizonAmt: .2, horizonK: 7, stars: .25, fog: .1, fogColor: '#12506a' });
    st.scene.add(sky.mesh); st.scene.environment = makeEnv(ctx.gfx, 'studio');
    lights(st.scene, { keyAmt: 2.6, keyPos: [4, 8, 8], fill: '#7fc8ff', fillAmt: .9, rim: '#6ff0c2', rimAmt: 1.6, rimPos: [-6, 4, -7] });
    st.scene.add(floor({ color: '#060a12', grid: '#1f8aa0', gridAmt: .22, gridScale: .5, fade: 20, y: -2.6, sheen: .5 }));
    st.scene.add(dust(500, { box: [30, 14, 20], color: '#9fe8ff', size: .05, gain: .45 }));
    const { cover, back: backT } = bookCover();
    const B = new THREE.Group(); st.scene.add(B);
    const bk = book(cover, backT); B.add(bk);
    const lamp = glow('#7fd8ff', 9, .35); lamp.position.set(0, .5, -2); B.add(lamp);
    const mols = [0, 1, 2, 3, 4].map(i => { const m = molecule(11 + i * 7, { rings: 1 + (i % 2), scale: .42 }); st.scene.add(m); m.userData = { a: i / 5 * TAU, r: 2.6 + (i % 3) * .7, h: 1.2 + i * .55, sp: .25 + i * .05 }; return m; });

    const eb = eyebrow(st, '근거 02', { x: 130, y: 210 });
    const h0 = headline(st, 'AI 신약개발\n실무서 (공저)', { x: 130, y: 258, size: 92 });
    const c0 = caption(st, '공저 · 2026년 출간', { x: 134, y: 510, size: 30 });
    const stats = [stat(st, 250, 800, '500+', '쪽', { size: 84 }), stat(st, 520, 800, '6', '부 구성', { size: 84 }), stat(st, 800, 800, '3', '공저자', { size: 84 })];
    const ch = CH.map((t, i) => [
      st.text('0' + (i + 1), { x: 1090, y: 250 + i * 104, size: 30, font: 'bold', color: i === 5 ? C.gold : C.cyan, tracking: .1 }),
      st.text(t, { x: 1170, y: 240 + i * 104, size: i === 5 ? 42 : 38, font: i === 5 ? 'bold' : 'regular', color: i === 5 ? C.gold : '#d5dcea', gain: i === 5 ? 1.4 : 1 }),
    ]);
    const ch6 = st.text('생성형 AI  ·  에이전트 AI  ·  자율주행 실험실', { x: 1170, y: 822, size: 29, font: 'medium', color: C.cream });
    const hl = st.shape({ kind: 'rect', x: 1470, y: 808, w: 840, h: 150, radius: 18, fill: C.gold, fillAlpha: .1, stroke: C.gold, strokeAlpha: .8, border: 2, glow: .25, glowR: 14 });
    const fin = headline(st, '책 6부에 쓴 기술을,\n{{이제 직접 연구한다}}', { x: 960, y: 330, size: 96, align: 'center', valign: 'middle' });
    const fin2 = caption(st, '생성형 AI  ·  에이전트 AI  ·  자율주행 실험실', { x: 960, y: 500, size: 34, align: 'center', color: C.cream });
    return {
      update(s) {
        sky.u.uTime.value = s.t;
        const o = s.k(1, .2, 2.6, ease.io3), f = s.e(2);
        bk.open(o, s.t);
        B.position.set(lerp(lerp(4.4, -3.4, s.e(1)), -1.2, f), lerp(0, -.3, o) - f * 2.6, 0);
        B.rotation.set(lerp(-.12, -.92, o), lerp(-.5 + Math.sin(s.t * .5) * .14, .12, o), lerp(.06, 0, o));
        B.scale.setScalar(lerp(1.12, .92, o) * s.k(0, 0, 1.6, ease.out4) * (1 - f * .2));
        lamp.setGain(.35 + o * .5);
        mols.forEach((m, i) => { const d = m.userData, k = clamp(o * 1.8 - .5 - i * .12), e = ease.out3(k), a = d.a + s.t * d.sp; m.position.set(B.position.x + 1.2 + Math.cos(a) * d.r * e * .8, -1.2 + d.h * e * 1.9 + Math.sin(s.t * .8 + i) * .15, Math.sin(a) * d.r * e * .6); m.rotation.set(s.t * .3 + i, s.t * .4 + i * 2, 0); m.scale.setScalar(.42 * e * (1 - f * .4)); });
        st.eye.set(0, lerp(.6, 2.4, o), lerp(13.5, 14.5, o) + f * 2); st.look.set(0, lerp(.1, .5, o), 0);
        const out0 = s.k(1, 0, .7, ease.in2), out1 = s.k(2, 0, .7, ease.in2);
        eb.p = s.k(0, .2, 1.2, ease.lin); h0.p = s.k(0, .5, 2, ease.lin); c0.p = s.k(0, 1.4, 2.4, ease.lin);
        [eb, h0, c0].forEach(b => (b.alpha = 1 - out0));
        stats.forEach((x, i) => { x.p = s.k(0, 1.6 + i * .25, 2.6 + i * .25, ease.lin); x.alpha = 1 - out0; });
        ch.forEach(([a, b], i) => { const k = s.k(1, 1.0 + i * .22, 1.9 + i * .22, ease.lin); a.p = b.p = k; a.alpha = b.alpha = 1 - out1; });
        ch6.p = s.k(1, 2.5, 3.3, ease.lin); ch6.alpha = 1 - out1;
        hl.alpha = s.k(1, 2.6, 3.4, ease.out3) * (1 - out1); hl.w = 840 * (.9 + .1 * s.k(1, 2.6, 3.4, ease.outBack));
        fin.p = s.k(2, .5, 2.2, ease.lin); fin2.p = s.k(2, 1.6, 2.6, ease.lin);
        st.post.vignette = .5 + f * .25;
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
