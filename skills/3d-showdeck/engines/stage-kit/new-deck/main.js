import { createDeck } from '@engine/deck.js';
import { attachUI } from '@engine/ui.js';
import { transitions } from '@engine/transitions.js';
import { makeAudio } from '@engine/audio.js';
import { scenes } from './scenes/index.js';
import { preload } from '@engine/images.js';
import { PAPERS } from './gen/assets.js';

// deck.json is injected at build time as __DECK__ ({ title, lang, loader })
const MSG = { ko: { gl: '이 브라우저는 WebGL 2를 지원하지 않습니다.\n최신 Chrome · Edge · Safari에서 열어 주세요.', fail: '시작하지 못했습니다: ' }, en: { gl: 'This browser does not support WebGL 2.\nPlease open it in a recent Chrome, Edge or Safari.', fail: 'Could not start: ' } }[__DECK__.lang] ;

(async () => {
  const canvas = document.getElementById('stage'), ui = document.getElementById('ui'), load = document.getElementById('load'), bar = document.getElementById('bar');
  const qs = new URLSearchParams(location.search);
  const fail = msg => { load.classList.add('err'); load.innerHTML = `<p>${msg}</p>`; };
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe) return fail(MSG.gl);
  try {
    await preload(Object.values(PAPERS));
    const only = qs.get('only');
    const list = only ? scenes.filter(s => only.split(',').includes(s.id)) : scenes;
    const deck = await createDeck({ canvas, ui, scenes: list, transitions, makeAudio: () => makeAudio(list), onProgress: p => { bar.style.width = (p * 100).toFixed(1) + '%'; } });
    const u = attachUI(deck, ui, { title: __DECK__.title, lang: __DECK__.lang });
    window.__deck = deck;
    if (qs.has('dev')) {
      // deterministic capture helpers for testing
      window.__shot = (id, beat = 0, secs = null) => { deck.stop(); deck.jump(id, beat); const r = deck.R[deck.cur]; if (secs != null) { r.reset(beat, false); for (let t = 0; t < secs; t += 1 / 30) deck.tick(1 / 30); } else for (let k = 0; k < 60; k++) deck.tick(1 / 30); return deck.info(); };
      window.__trans = (from, to, p) => { deck.stop(); deck.jump(from, list.find(s => s.id === from).beats.length - 1); for (let k = 0; k < 30; k++) deck.tick(1 / 30); const i = list.findIndex(s => s.id === to); deck.go(i, { with: list[i].enterWith || 'fade' }); let n = 0; while (deck.trans && deck.trans.p < p && n++ < 600) deck.tick(1 / 60); return deck.trans ? deck.trans.p : 1; };
      // contact sheet: several states in one picture. items: [id, beat, secs|null] or ['T', from, to, p]
      window.__sheet = (items, cols = 2) => {
        let c = document.getElementById('sheet'); if (c) c.remove(); if (!items) return;
        c = document.createElement('canvas'); c.id = 'sheet'; c.width = innerWidth; c.height = innerHeight; c.style.cssText = 'position:fixed;inset:0;z-index:99;background:#000';
        const x = c.getContext('2d'), rows = Math.ceil(items.length / cols), w = c.width / cols, h = c.height / rows; const out = [];
        items.forEach((it, i) => { try { if (it[0] === 'T') window.__trans(it[1], it[2], it[3]); else window.__shot(it[0], it[1], it[2] ?? null); x.drawImage(canvas, (i % cols) * w, Math.floor(i / cols) * h, w, h); } catch (e) { out.push(String(e && e.stack || e).slice(0, 400)); } });
        document.body.appendChild(c); return out.concat(deck.errors || []);
      };
    }
    if (qs.has('nowarm')) deck.resize(); else await deck.warm();
    const h = u.parseHash();
    deck.start(h ? h.i : 0, h ? h.beat : 0);
    if (h && !qs.has('done')) deck.R[h.i].reset(h.beat, false);
    if (qs.has('auto')) deck.setAuto(true);
    load.style.opacity = 0; setTimeout(() => load.remove(), 950);
    window.__ready = true;
    if (deck.errors) console.error(deck.errors.join('\n'));
  } catch (e) { console.error(e); fail(MSG.fail + (e && e.message)); window.__error = String(e && e.stack || e); }
})();
