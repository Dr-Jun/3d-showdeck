// 9 · Roadmap 2026.12 → 2030. One road, six gates (each with what happens in research, papers,
// funding and career), then an aerial view with the whole plan laid out as a chart.
import * as THREE from 'three';
import { Stage } from '@engine/stage.js';
import { Sky, glow, dust, emissive } from '@engine/fx.js';
import { HASH, NOISE } from '@engine/glsl.js';
import { ease, lerp, clamp, lin } from '@engine/util.js';
import { C, eyebrow, headline, caption, card } from './common.js';

const TAGC = { 연구: C.cyan, 논문: C.gold, 연구비: C.mint, 커리어: C.violet, 서류: C.mint };
const GATES = [
  { y: '2026. 12', tick: '26.12', t: 'AI 연구 본격화', rows: [
    ['연구', 'AI 분석 환경 구축 · 면역 데이터 정리'],
    ['연구', '믿을 수 있는 AI 판정 연구 시작'],
    ['연구', 'AI 에이전트 · 자동화 실험 설계'] ] },
  { y: '2027 상반기', tick: '27 전반', t: '첫 프로젝트', rows: [
    ['연구', 'AI 모델로 면역세포 · 단일세포 데이터 분석'],
    ['논문', '저널 논문 게재 목표 (공동 1저자, 지금 리비전 중)'],
    ['연구', '판정형 AI 성능 측정'] ] },
  { y: '2027 하반기', tick: '27 후반', t: '방법 논문 · 코드 공개', rows: [
    ['연구', 'AI 에이전트와 자동화 실험 연결'],
    ['논문', '제1저자 방법 논문 투고 · 분석 코드 공개'],
    ['연구비', '독립 연구비 신청 (목표)'] ] },
  { y: '2028', tick: '2028', t: '실적 완성', rows: [
    ['논문', '제1저자 대표 논문 게재'],
    ['연구', '사람 면역세포 실험으로 AI 판정 검증'],
    ['커리어', '독립 연구자 준비'] ] },
  { y: '2029', tick: '2029', t: '교수 임용 도전', rows: [
    ['커리어', '교수 임용 도전'],
    ['서류', '대표 논문 + 저서 + 해커톤 1위'],
    ['연구', 'AI 자율 실험 플랫폼 고도화'] ] },
  { y: '2030', tick: '2030', t: '내 연구실', rows: [
    ['연구', 'AI 자율 실험 × 면역학 연구실 시작'],
    ['커리어', '첫 연구비 · 첫 대학원생'] ] },
];
const NG = GATES.length, GAP = 30, GZ = i => -14 - i * GAP;

// the whole plan as a chart: time runs 2026.9 → 2031.0
// the whole plan as one board : three lanes, solid bars for fixed periods,
// dashed bars for periods that depend on a decision, dots for single events, labels under the marks.
const T0 = 2026.75, T1 = 2031.0;
const LANES = [['연구 · 논문', 340, '#ffd27a'], ['연구비 · 커리어', 640, '#9fd2ff']];
const ITEMS = [
  { lane: 0, bar: [2026.92, 2029.0], label: 'AI 판정 · AI 에이전트 연구 · 2026.12–2028' },
  { lane: 0, bar: [2029.0, 2029.5], label: '연구 계속', dash: true },
  { lane: 0, bar: [2029.5, 2031.0], label: '독립 연구실 (목표)', hot: true },
  { lane: 0, at: 2027.3, label: '저널 논문 게재 (목표)', row: 1 },
  { lane: 0, at: 2027.8, label: '방법 논문 투고 · 코드 공개', row: 2 },
  { lane: 0, at: 2028.35, label: '제1저자 대표 논문', row: 1 },
  { lane: 1, at: 2027.85, label: '독립 연구비 신청 (목표)' },
  { lane: 1, bar: [2028.4, 2028.95], label: '독립 연구자 준비', row: 1 },
  { lane: 1, bar: [2029.0, 2029.5], label: '교수 임용 도전' },
  { lane: 1, at: 2029.7, label: '첫 연구비 · 첫 대학원생', row: 2 },
];

export default {
  id: 'roadmap', sound: 'road', title: '로드맵 2026.12 → 2030', mood: 'warm', enterWith: 'warp',
  beats: [...GATES.map(() => ({ dur: 3 })), { dur: 3.4, hold: 6 }],
  notes: [
    '앞으로의 계획입니다. 2026년 12월부터 AI 연구를 본격적으로 시작합니다.\n처음 몇 달은 데이터를 정리하고 AI 분석 환경을 만들고, 믿을 수 있는 AI 판정 연구와 AI 에이전트 실험 설계를 함께 시작합니다.',
    '2027년 상반기에는 AI 모델로 면역세포 데이터를 분석하는 첫 프로젝트를 진행합니다.\n리비전 중인 공동 1저자 논문은 이때쯤 게재되는 것이 목표입니다.',
    '2027년 하반기에는 AI 에이전트를 자동화 실험과 연결합니다.\n제1저자 방법 논문을 투고하고 분석 코드도 공개합니다. 그리고 독립 연구비를 신청합니다.',
    '2028년은 실적을 완성하는 해입니다.\n제1저자 대표 논문을 내고, AI 판정 결과를 사람 면역세포 실험으로 검증하면서 독립 연구자로 설 준비를 합니다.',
    '2029년에는 교수 임용에 도전합니다.\n논문, 책, 해커톤 수상을 함께 정리하고, AI 자율 실험 플랫폼도 계속 발전시킵니다.',
    '그리고 2030년, 제 연구실을 시작하는 것이 목표입니다. AI가 실험을 설계하고 결과로 다시 학습하는 면역학 연구실입니다.\n첫 연구비를 받고, 첫 대학원생을 뽑는 것까지가 이 로드맵의 끝입니다.',
    '지금까지 말씀드린 계획을 한 장에 정리하면 이렇습니다.\n위는 연구와 논문, 아래는 연구비와 커리어 일정입니다. 점선은 상황에 따라 달라지는 기간이고, 날짜는 모두 목표입니다.',
  ],
  create(ctx) {
    const st = new Stage(ctx, { fov: 34, far: 900, post: { bloom: 1.05, threshold: .8, vignette: .45, grain: .035, ca: .4, rays: .3, rayColor: [1, .82, .58] } });
    const sky = new Sky({ top: '#0a1030', mid: '#3a3a78', bot: '#0a0c1c', horizon: '#ffb070', horizonAmt: .3, horizonK: 9, sun: [0, .02, -1], sunColor: '#ffe2b0', sunAmt: .7, stars: .6, fog: .06, fogColor: '#5a4a8a' });
    st.scene.add(sky.mesh);
    // terrain with a calm corridor for the road
    const tu = { uTime: { value: 0 }, uWarm: { value: 0 }, uCam: { value: 0 } };
    const tg = new THREE.PlaneGeometry(260, 460, 130, 230); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -170);
    const terrain = new THREE.Mesh(tg, new THREE.ShaderMaterial({
      uniforms: tu,
      vertexShader: `${HASH}${NOISE} varying vec3 vW; varying float vH;
        void main(){ vec3 p=position; float c=smoothstep(3.5,26.,abs(p.x)); float h=(fbm(vec3(p.xz*.045,1.))*15.+fbm(vec3(p.xz*.16,4.))*2.2)*c; p.y=h-.02; vH=h; vW=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform float uWarm,uCam; varying vec3 vW; varying float vH;
        void main(){ vec2 g=abs(fract(vW.xz*.25-.5)-.5)/fwidth(vW.xz*.25); float line=1.-min(min(g.x,g.y),1.);
          vec3 base=mix(vec3(.01,.012,.04),vec3(.05,.025,.03),uWarm); vec3 lc=mix(vec3(.15,.3,1.),vec3(1.,.5,.2),uWarm);
          float d=length(vW.xz-vec2(0.,uCam)); float fog=exp(-d*.0065);
          vec3 c=base+lc*line*(.25+vH*.05); vec3 hz=mix(vec3(.1,.1,.25),vec3(1.,.5,.25),uWarm);
          gl_FragColor=vec4(mix(hz*.4,c,fog),1.); }`,
    })); st.scene.add(terrain);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 460), new THREE.ShaderMaterial({
      uniforms: tu, transparent: true,
      vertexShader: `varying vec2 vP; varying vec3 vW; void main(){ vP=position.xy; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform float uTime,uWarm,uCam; varying vec2 vP; varying vec3 vW;
        void main(){ float x=abs(vP.x); float edge=smoothstep(.07,0.,abs(x-2.5)); float dash=smoothstep(.06,0.,x)*step(.5,fract(vW.z*.16+uTime*.25));
          vec3 lc=mix(vec3(.4,.65,1.4),vec3(1.5,.9,.45),uWarm); float fog=exp(-abs(vW.z-uCam)*.0065);
          vec3 c=vec3(.01,.012,.025)+lc*(edge*1.6+dash*1.2); gl_FragColor=vec4(c*fog,.96); }`,
    })); road.rotation.x = -Math.PI / 2; road.position.set(0, .02, -170); st.scene.add(road);
    st.scene.add(dust(1000, { box: [50, 14, 70], color: '#ffe2b0', size: .06, gain: .5 }));
    const gates = GATES.map((g, i) => {
      const grp = new THREE.Group(); grp.position.set(0, 0, GZ(i));
      const col = i === NG - 1 ? C.gold : i === 0 ? C.cyan : C.cream;
      const arc = new THREE.Mesh(new THREE.TorusGeometry(3.6, .07, 12, 96, Math.PI), emissive(col, 3.2)); grp.add(arc);
      const arc2 = new THREE.Mesh(new THREE.TorusGeometry(3.9, .018, 8, 96, Math.PI), emissive(col, 1.6)); grp.add(arc2);
      for (const sx of [-1, 1]) { const f = glow(col, 2.4, .8); f.position.set(sx * 3.6, .1, 0); grp.add(f); }
      st.scene.add(grp);
      return { grp, arc, tag: st.text(g.y, { size: i === NG - 1 ? 78 : 56, font: 'black', color: col, align: 'center', valign: 'bottom', gain: 1.3 }) };
    });
    const eb = eyebrow(st, '로드맵 · 2026.12 → 2030', { x: 110, y: 84 });
    const shade = st.shape({ kind: 'rect', x: 700, y: 820, w: 1700, h: 620, radius: 0, fill: '#020308', fillAlpha: 0, fill2: '#020308', fill2Alpha: .7, order: 2 });
    const panel = card(st, 590, 786, 1060, 500, { fillAlpha: .8, fill2Alpha: .88, strokeAlpha: .28 });
    // per-gate panel: year, title, three rows (tag + text)
    const P = GATES.map((g, i) => ({
      y: st.text(g.y, { x: 110, y: 560, size: 38, font: 'bold', color: i === NG - 1 ? C.gold : C.cream, tracking: .04 }),
      t: headline(st, g.t, { x: 110, y: 606, size: i === NG - 1 ? 84 : 70 }),
      rows: g.rows.map(([tag, txt], r) => [
        st.shape({ kind: 'rect', x: 110 + 58, y: 760 + r * 66 + 20, w: 116, h: 40, radius: 20, fill: TAGC[tag] || C.cream, fillAlpha: .16, stroke: TAGC[tag] || C.cream, strokeAlpha: .7, border: 1.5, order: 6 }),
        st.text(tag, { x: 110 + 58, y: 760 + r * 66 + 20, size: 22, font: 'bold', color: TAGC[tag] || C.cream, align: 'center', valign: 'middle' }),
        st.text(txt, { x: 250, y: 760 + r * 66 + 20, size: 31, font: 'regular', color: '#e6ebf5', valign: 'middle' }),
      ]),
    }));
    const bar = st.shape({ kind: 'line', x: 1560, y: 1010, w: 600, h: 4, fill: '#ffffff', fillAlpha: .18 });
    const prog = st.shape({ kind: 'line', x: 1260, y: 1010, w: 4, h: 4, fill: C.gold });
    const ticks = GATES.map((g, i) => st.text(g.tick, { x: 1260 + i * 120, y: 964, size: 20, font: 'semi', color: C.dim, align: 'center' }));

    // board (last beat)
    const BX0 = 430, BX1 = 1770, BY = 250, tx = t => BX0 + (t - T0) / (T1 - T0) * (BX1 - BX0);
    const dim = st.shape({ kind: 'rect', x: 960, y: 540, w: 2600, h: 1500, radius: 0, fill: '#04061a', fillAlpha: .62, order: 3 });
    const ch = { card: card(st, 960, 570, 1680, 760, { fillAlpha: .96, fill2Alpha: .97, fill: '#141c52', fill2: '#0e143c', stroke: '#ffffff', strokeAlpha: .18, shine: 0 }) };
    ch.title = st.text('2026.12 → 2030 상세 일정', { x: 160, y: 112, size: 46, font: 'extra', color: C.text });
    ch.years = [2027, 2028, 2029, 2030].map(y => [st.shape({ kind: 'rect', x: tx(y), y: BY + 350, w: 2, h: 640, radius: 1, fill: '#ffffff', fillAlpha: .16, order: 5 }), st.text(String(y), { x: tx(y) + 8, y: BY - 8, size: 24, font: 'bold', color: '#ffffff' })]);
    ch.lanes = LANES.map(([n, y, c]) => st.text(n, { x: 160, y: y - 6, size: 31, font: 'bold', color: c }));
    ch.items = ITEMS.map((it, k) => {
      const [, ly, c] = LANES[it.lane], yy = ly + (it.row || 0) * 64, col = c;
      if (it.bar) {
        const x0 = tx(it.bar[0]), x1 = tx(it.bar[1]), w = x1 - x0;
        const sh = st.shape({ kind: 'rect', x: x0 + w / 2, y: yy + 15, w, h: 30, radius: 15, fill: col, fillAlpha: it.dash ? .3 : .85, stroke: col, strokeAlpha: it.dash ? 1 : 0, border: it.dash ? 2 : 0, glow: it.hot ? .35 : 0, glowR: 14, order: it.dash ? 6 : 7 });
        return { a: it.bar[0], k, sh, w, x0, tx: st.text(it.label, { x: x0 + 4, y: yy + 38, size: 21, font: 'medium', color: '#ffffff', leading: 1.35 }) };
      }
      const sh = st.shape({ kind: 'disc', x: tx(it.at), y: yy + 15, w: 24, h: 24, fill: col, stroke: col, glow: .7, glowR: 14, order: 8 });
      return { a: it.at, k, sh, w: 24, tx: st.text(it.label, { x: tx(it.at) - 6, y: yy + 38, size: 21, font: 'medium', color: '#ffffff' }) };
    });
    ch.note = st.text('논문 · 연구비 · 임용 시점은 모두 목표', { x: 1770, y: 902, size: 20, font: 'regular', color: '#c9d0ff', align: 'right' });

    const v = new THREE.Vector3(), cT = [lin('#0a1030'), lin('#2c5aa8')], cM = [lin('#33356e'), lin('#d98a7a')], cH = [lin('#ffa860'), lin('#ffd49a')];
    return {
      update(s) {
        const w = []; let f = 0; for (let i = 1; i < NG; i++) { w[i] = s.e(i); f += w[i]; }
        const ov = s.e(NG), start = s.k(0, 0, 2.6, ease.out3), cz = lerp(34, GZ(0) + 15, start) - f * GAP, dawn = clamp(f / (NG - 1) * .9 + ov * .1);
        const ez = lerp(cz, GZ(0) + 26, ov), ey = lerp(1.7 + Math.sin(s.t * .4) * .05, 26, ov);
        st.eye.set(Math.sin(s.t * .25) * .25 * (1 - ov), ey, ez); st.look.set(0, lerp(2.5, 0, ov), lerp(cz - 22, GZ(NG - 1) - 30, ov)); st.prep(s);
        sky.u.uTime.value = s.t; tu.uTime.value = s.t; tu.uWarm.value = dawn; tu.uCam.value = lerp(cz, GZ(2), ov);
        for (let j = 0; j < 3; j++) { sky.u.uTop.value.setComponent(j, lerp(cT[0][j], cT[1][j], dawn)); sky.u.uMid.value.setComponent(j, lerp(cM[0][j], cM[1][j], dawn)); sky.u.uHor.value.setComponent(j, lerp(cH[0][j], cH[1][j], dawn)); }
        const el = lerp(.0, .16, dawn); sky.u.uSunDir.value.set(0, el, -1).normalize(); sky.u.uSun.value = lerp(.6, 1, dawn) * (1 - .75 * ov); sky.u.uHorA.value = lerp(.3, .5, dawn); sky.u.uStars.value = .6 * (1 - dawn);
        const sp = st.project(v.set(0, 1.7 + el * 400, cz - 400), {}), vw = ctx.view;
        st.post.rayPos = [(sp.x * vw.scale + vw.x0) / vw.W, 1 - (sp.y * vw.scale + vw.y0) / vw.H]; st.post.rays = lerp(.22, .34, dawn) * (1 - ov); st.post.exposure = lerp(1.0, .9, dawn) * (1 - ov * .12); st.post.bloom = lerp(1.05, .45, ov);
        gates.forEach((g, i) => { st.pin(g.tag, v.set(0, 4.25, GZ(i))); const dz = cz - GZ(i); g.tag.alpha = clamp((dz - 3) / 6) * clamp((150 - dz) / 60) * (1 - ov); g.tag.scale = clamp(22 / Math.max(dz, 8), .25, 1.25); g.tag.p = 1; });
        eb.p = s.k(0, .2, 1.2, ease.lin); eb.alpha = 1 - ov; shade.alpha = s.k(0, .6, 1.8, ease.out3) * (1 - ov); panel.alpha = s.k(0, .8, 2, ease.out3) * (1 - ov);
        P.forEach((blk, i) => {
          const inn = i === 0 ? s.k(0, 1.0, 2.6, ease.lin) : s.k(i, .8, 2.4, ease.lin), out = s.k(i + 1, 0, .6, ease.in2), a = 1 - out;
          blk.y.p = clamp(inn * 1.5); blk.t.p = clamp(inn * 1.5 - .15); blk.y.alpha = blk.t.alpha = a;
          blk.rows.forEach(([pill, tag, txt], r) => { const k = clamp(inn * 1.6 - .35 - r * .18); pill.alpha = ease.out3(k) * a; tag.p = k; txt.p = k; tag.alpha = txt.alpha = a; });
        });
        bar.alpha = s.k(0, 1, 2, ease.out3) * (1 - ov); const pp = f / (NG - 1); prog.span(1260, 1010, 1260 + 600 * pp, 1010, 4); prog.alpha = bar.alpha;
        ticks.forEach((t, i) => { t.p = s.k(0, 1.2 + i * .1, 2 + i * .1, ease.lin); t.alpha = (f + .01 >= i ? 1 : .45) * (1 - ov); });
        // board
        const c0 = s.k(NG, .3, 1.3, ease.out3);
        ch.card.alpha = c0; ch.card.y = 570 + (1 - c0) * 30; ch.title.p = s.k(NG, .3, 1.2, ease.lin);
        ch.years.forEach(([l, t], i) => { l.alpha = .9 * c0; t.p = c0; });
        ch.lanes.forEach((t, i) => { t.p = s.k(NG, .6 + i * .2, 1.4 + i * .2, ease.lin); });
        ch.items.forEach(it => { const k = s.k(NG, .8 + (it.a - T0) * .3, 1.4 + (it.a - T0) * .3, ease.out3); it.sh.alpha = k; if (it.x0 != null) { it.sh.w = Math.max(1, it.w * k); it.sh.x = it.x0 + it.sh.w / 2; } it.tx.p = k; });
        ch.note.p = s.k(NG, 2.2, 3.2, ease.lin); dim.alpha = c0;
      },
      render(out, s) { st.render(out, s); },
    };
  },
};
