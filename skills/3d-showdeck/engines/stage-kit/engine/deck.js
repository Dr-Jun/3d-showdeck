// Deck runner: scene/beat state machine, GPU transitions, presenter UX. No permanent chrome.
import * as THREE from 'three';
import { createGfx, createView } from './gfx.js';
import { createType, loadFonts } from './text.js';
import { clamp, ease, damp } from './util.js';

const nullAudio = () => ({ unlock() {}, mute() {}, emit() {}, hit() {}, update() {}, get on() { return false; }, get running() { return false; }, get muted() { return false; }, set quiet(v) {} });

export async function createDeck({ canvas, ui, scenes, transitions, makeAudio = null, onProgress = () => {} }) {
  const qs = new URLSearchParams(location.search);
  const headless = qs.has('headless');
  await loadFonts();
  const gfx = createGfx(canvas, { headless }), view = createView(), type = createType(view);
  const audio = (makeAudio || nullAudio)();
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const ctx = { THREE, gfx, view, type, audio, mouse, headless, deck: null, sfx: (n, o) => audio.hit(n, o) };
  const tA = gfx.target({}), tB = gfx.target({}), tC = gfx.target({});

  class Runner {
    constructor(def, i) {
      this.def = def; this.i = i; this.inst = null; this.ready = false;
      const n = def.beats.length, self = this;
      this.s = {
        t: 0, dt: 0, beat: 0, n, p: new Array(n).fill(0), _since: new Array(n).fill(0), enter: 1, exit: 0, dir: 1, mouse, view,
        // seconds into beat i
        at: i => self.s.p[i] * def.beats[i].dur,
        // eased 0..1 over [a,b] seconds of beat i
        k: (i, a = 0, b = def.beats[i].dur, fn = ease.io3) => fn(clamp((self.s.p[i] * def.beats[i].dur - a) / Math.max(1e-4, b - a))),
        e: (i, fn = ease.io3) => fn(self.s.p[i]),
        on: i => self.s.beat >= i,
      };
    }
    init() { if (!this.ready) { this.inst = this.def.create(ctx); this.ready = true; } }
    reset(beat = 0, done = false) {
      const s = this.s; s.t = 0; s.beat = beat; s.enter = 1; s.exit = 0;
      for (let i = 0; i < s.n; i++) { const on = i < beat || (done && i <= beat); s.p[i] = on ? 1 : 0; s._since[i] = on ? 30 : 0; }
    }
    step(dt) {
      const s = this.s, B = this.def.beats; s.dt = dt; s.t += dt;
      for (let i = 0; i < s.n; i++) {
        if (i <= s.beat) { s._since[i] += dt; if (s._since[i] >= (B[i].delay || 0)) s.p[i] = Math.min(1, s.p[i] + dt / B[i].dur * (i < s.beat ? 3 : 1)); }
        else { s._since[i] = 0; s.p[i] = Math.max(0, s.p[i] - dt / B[i].dur * 2.5); }
      }
      this.inst.update(s);
    }
    render(target) { this.inst.render(target, this.s); }
  }
  const R = scenes.map((d, i) => new Runner(d, i));
  const T = {};
  for (const k in transitions) T[k] = { def: transitions[k], inst: null };
  const getT = name => { const t = T[name] || T.fade; if (!t.inst) t.inst = t.def.create(ctx); return t; };

  let cur = -1, tr = null, time = 0, black = 0, blackTo = 0, auto = false, queued = 0;
  const listeners = {};
  const fire = (ev, d) => (listeners[ev] || []).forEach(f => f(d));

  const deck = {
    ctx, gfx, view, scenes, R,
    get cur() { return cur; }, get trans() { return tr; }, get auto() { return auto; }, get blacked() { return blackTo > 0; },
    on(ev, f) { (listeners[ev] = listeners[ev] || []).push(f); return deck; },
    advance() {
      if (tr) { tr.speed = 3.5; queued = 1; return; }
      const r = R[cur];
      if (r.s.beat < r.s.n - 1) { r.s.beat++; r.s.dir = 1; audio.emit('beat', { scene: r.def.id, beat: r.s.beat, mood: r.def.mood }); fire('move'); }
      else if (cur < R.length - 1) deck.go(cur + 1, { with: scenes[cur + 1].enterWith || 'fade' });
    },
    back() {
      if (tr) { tr.speed = 3.5; return; }
      const r = R[cur]; r.s.dir = -1;
      if (r.s.beat > 0) { r.s.beat--; audio.emit('back', {}); fire('move'); }
      else if (cur > 0) deck.go(cur - 1, { with: scenes[cur].enterWith || 'fade', reverse: true, beat: scenes[cur - 1].beats.length - 1 });
    },
    go(i, { with: name = 'fade', reverse = false, beat = 0 } = {}) {
      if (i === cur || i < 0 || i >= R.length) return;
      const to = R[i]; to.init(); to.reset(beat, reverse);
      if (to.inst.enter) to.inst.enter(to.s);
      if (cur < 0) { cur = i; fire('move'); return; }
      const t = getT(name);
      const dur = t.def.dur * (reverse ? .6 : 1);
      if (!reverse) to.s._since[0] = -dur * .45;
      tr = { from: cur, to: i, T: t, name, p: 0, t: 0, dur, speed: 1, reverse };
      audio.emit('transition', { name, to: scenes[i].id, mood: scenes[i].mood, dur, reverse });
      fire('move');
    },
    jump(i, beat = 0) {
      if (typeof i === 'string') i = scenes.findIndex(s => s.id === i);
      if (i < 0 || i >= R.length) return;
      if (tr) finish();
      if (i === cur) { R[i].reset(beat, true); fire('move'); return; }
      const to = R[i]; to.init(); to.reset(beat, true); if (to.inst.enter) to.inst.enter(to.s);
      cur = i; audio.emit('transition', { name: 'fade', to: scenes[i].id, mood: scenes[i].mood, dur: .6 }); fire('move');
    },
    setAuto(v) { auto = v; fire('auto'); },
    toggleBlack() { blackTo = blackTo ? 0 : 1; },
    info() { const r = R[tr ? tr.to : cur]; return { id: r.def.id, index: r.i, beat: r.s.beat, beats: r.s.n, title: r.def.title, notes: (r.def.notes || [])[r.s.beat] || '', total: R.length }; },
    next() { const r = R[tr ? tr.to : cur]; if (r.s.beat < r.s.n - 1) return { title: r.def.title, notes: (r.def.notes || [])[r.s.beat + 1] || '' }; const q = R[r.i + 1]; return q ? { title: q.def.title, notes: (q.def.notes || [])[0] || '' } : null; },
  };
  ctx.deck = deck;

  function finish() {
    if (!tr) return;
    const { from, to } = tr; R[from].s.exit = 0; R[to].s.enter = 1; cur = to; tr = null; fire('move');
    if (queued) { queued = 0; deck.advance(); }
  }
  function resize() {
    const cw = canvas.clientWidth || innerWidth, ch = canvas.clientHeight || innerHeight;
    let px = Math.min(devicePixelRatio || 1, 2); if (qs.get('px')) px = +qs.get('px');
    let W = cw * px, H = ch * px; const k = Math.min(1, Math.sqrt(2560 * 1440 / (W * H)));
    W = Math.max(2, Math.round(W * k * quality)); H = Math.max(2, Math.round(H * k * quality));
    view.resize(W, H); gfx.resize(W, H); type.refresh();
    for (const r of R) if (r.ready && r.inst.resize) r.inst.resize();
  }
  let quality = 1, slow = 0;
  function update(dt) {
    time += dt;
    const m = damp(5, dt); mouse.x += (mouse.tx - mouse.x) * m; mouse.y += (mouse.ty - mouse.y) * m;
    black += (blackTo - black) * damp(6, dt);
    if (tr) {
      tr.t += dt * tr.speed; tr.p = clamp(tr.t / tr.dur);
      const a = R[tr.from], b = R[tr.to];
      a.s.exit = tr.p; b.s.enter = tr.p;
      a.step(dt); b.step(dt);
      if (tr.p >= 1) finish();
    } else if (cur >= 0) {
      const r = R[cur]; r.step(dt);
      if (auto) { const b = r.def.beats[r.s.beat]; if (r.s._since[r.s.beat] > (b.delay || 0) + b.dur + (b.hold ?? 3.5)) { if (cur === R.length - 1 && r.s.beat === r.s.n - 1) deck.setAuto(false); else deck.advance(); } }
    }
    if (cur >= 0) { const r = R[tr ? tr.to : cur]; audio.update(dt, { scene: r.def.id, beat: r.s.beat }); }
  }
  function render() {
    if (cur < 0) return;
    let out = tA;
    if (tr) {
      const a = R[tr.from], b = R[tr.to];
      a.render(tA); b.render(tB);
      // reverse: play the same transition backwards (A/B swapped, progress mirrored)
      if (tr.reverse) tr.T.inst.render({ A: tB, B: tA, p: 1 - tr.p, out: tC, time, reverse: true });
      else tr.T.inst.render({ A: tA, B: tB, p: tr.p, out: tC, time, reverse: false });
      out = tC;
    } else R[cur].render(tA);
    gfx.present(out, time, black);
  }
  let last = 0, running = false, acc = 0, frames = 0;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    let dt = Math.min(.1, (now - last) / 1000); last = now;
    if (document.hidden) return;
    update(dt); render();
    // adaptive quality: sustained slow frames step the internal resolution down once or twice
    acc += dt; frames++;
    if (acc > 2) { const avg = acc / frames; acc = 0; frames = 0; if (avg > 1 / 26 && !headless) { slow++; if (slow >= 2 && quality > .7) { quality = Math.max(.7, quality - .15); slow = 0; resize(); } } else slow = 0; }
  }

  // --- warm-up: build every scene and compile every shader behind the loader ------------------
  deck.warm = async () => {
    resize(); audio.quiet = true;
    for (let i = 0; i < R.length; i++) {
      await new Promise(r => setTimeout(r, 0));
      const r = R[i];
      try {
        r.init();
        for (let b = 0; b < r.s.n; b++) { r.reset(b, false); r.s.p[b] = .5; r.step(1e-3); r.render(tB); }
        const t = getT(r.def.enterWith || 'fade'); t.inst.render({ A: tB, B: tB, p: .5, out: tC, time: 0, reverse: false });
        r.reset(0);
      } catch (e) { console.error('warm', r.def.id, e); deck.errors = (deck.errors || []).concat(r.def.id + ': ' + e.message); }
      gfx.gl.finish();
      onProgress((i + 1) / R.length);
      await new Promise(r => requestAnimationFrame(r));
    }
    audio.quiet = false;
  };
  deck.start = (i = 0, beat = 0) => { deck.jump(i, beat); if (cur < 0) { R[0].init(); R[0].reset(0); cur = 0; } running = true; last = performance.now(); requestAnimationFrame(frame); };
  deck.stop = () => { running = false; };
  // manual stepping for tests / thumbnails
  deck.tick = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) update(dt); render(); };
  deck.thumb = (i, w = 480, h = 270) => {
    const r = R[i]; r.init();
    const keep = { t: r.s.t, beat: r.s.beat, p: r.s.p.slice(), since: r.s._since.slice(), enter: r.s.enter, exit: r.s.exit };
    const isCur = i === cur || (tr && (tr.from === i || tr.to === i));
    if (!isCur) { r.reset(r.s.n - 1, true); r.s.t = 4; r.step(1 / 60); r.step(1 / 60); }
    r.render(tB);
    if (!thumbT) { thumbT = gfx.target({ w, h, type: THREE.UnsignedByteType }); }
    gfx.copy(tB, thumbT);
    const px = new Uint8Array(w * h * 4); gfx.r.readRenderTargetPixels(thumbT, 0, 0, w, h, px);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    x.putImageData(im, 0, 0);
    if (!isCur) { r.s.t = keep.t; r.s.beat = keep.beat; r.s.p = keep.p; r.s._since = keep.since; r.reset(0); }
    return c.toDataURL('image/jpeg', .82);
  };
  let thumbT = null;
  deck.resize = resize;
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = (e.clientY / innerHeight) * 2 - 1; });
  return deck;
}
