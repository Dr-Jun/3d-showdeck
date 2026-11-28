// Presenter UX layered over the canvas. Nothing is permanently on screen.
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

const LANG = {
  ko: { on: '♪ 소리 켜기 · M', off: '♪ 소리 꺼짐 · M', live: '♪ 소리 켜짐 · M', next: '다음', nextScene: '다음 장면', auto: '자동', cueOn: '넘김 표시 켜짐', cueOff: '넘김 표시 꺼짐',
    nxt: '다음 ▸ ', end: '끝', popup: '팝업이 차단되었습니다 — N 키로 노트를 여세요', notesT: '발표자 노트', popHint: '이 창에서도 → ← Space 로 넘길 수 있습니다 · R 타이머 리셋',
    autoOn: '자동 재생 켜짐', autoOff: '자동 재생 꺼짐', sOn: '소리 켜짐', sOff: '소리 꺼짐',
    help: [['→ ↓ Space Enter 클릭', '다음'], ['← ↑', '이전'], ['F', '전체 화면'], ['A', '자동 재생'], ['M', '소리'], ['I', '넘김 표시'], ['N', '발표자 노트'], ['P', '노트 새 창'], ['O', '전체 장면'], ['B', '화면 끄기'], ['Home / End', '처음 / 끝'], ['H ?', '도움말']] },
  en: { on: '♪ Sound on · M', off: '♪ Sound muted · M', live: '♪ Sound playing · M', next: 'Next', nextScene: 'Next scene', auto: 'Auto', cueOn: 'Advance cue on', cueOff: 'Advance cue off',
    nxt: 'Next ▸ ', end: 'End', popup: 'Pop-up blocked — press N for notes', notesT: 'Speaker notes', popHint: '→ ← Space also work in this window · R resets the timer',
    autoOn: 'Auto-play on', autoOff: 'Auto-play off', sOn: 'Sound on', sOff: 'Sound off',
    help: [['→ ↓ Space Enter click', 'Next'], ['← ↑', 'Back'], ['F', 'Full screen'], ['A', 'Auto-play'], ['M', 'Sound'], ['I', 'Advance cue'], ['N', 'Speaker notes'], ['P', 'Notes window'], ['O', 'All scenes'], ['B', 'Black screen'], ['Home / End', 'First / last'], ['H ?', 'Help']] },
};

export function attachUI(deck, root, { title = '', lang = 'ko' } = {}) {
  const { scenes } = deck, audio = deck.ctx.audio, L = LANG[lang] || LANG.ko;
  let notes = null, help = null, over = null, pop = null, t0 = performance.now(), idleT = 0;

  const pill = el('button', 'sound-pill', L.on); root.appendChild(pill);
  const paintPill = () => { pill.textContent = !audio.running ? L.on : audio.muted ? L.off : L.live; pill.classList.toggle('dim', audio.on); };
  // browsers only allow sound after a gesture: the first click or key press starts the score; M mutes / unmutes
  const wake = () => { if (!audio.running) { audio.unlock(); setTimeout(paintPill, 150); } };
  addEventListener('pointerdown', wake, true); addEventListener('keydown', e => { if (e.key !== 'm' && e.key !== 'M') wake(); }, true);
  const toggleSound = () => { if (!audio.running) { audio.mute(false); audio.unlock(); } else audio.mute(!audio.muted); setTimeout(paintPill, 150); paintPill(); };
  pill.addEventListener('click', e => { e.stopPropagation(); toggleSound(); });

  const toast = el('div', 'toast'); toast.style.opacity = 0; root.appendChild(toast);
  let toastT = 0; const say = m => { toast.textContent = m; toast.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => (toast.style.opacity = 0), 1600); };

  // advance cue: once the current cut has finished animating, show how many cuts remain and that a click is due.
  // The deck never moves on by itself unless auto-play (A) is on; then the cue shows the countdown instead.
  const cue = el('div', 'cue', '<span class="dots"></span><span class="lbl"></span><span class="chev">›</span><i class="ab"></i>'); root.appendChild(cue);
  const cDots = cue.querySelector('.dots'), cLbl = cue.querySelector('.lbl'), cBar = cue.querySelector('.ab');
  let cueOn = true, cueKey = '';
  (function cueLoop() {
    requestAnimationFrame(cueLoop);
    const tr = deck.trans, i = tr ? tr.to : deck.cur, r = deck.R && deck.R[i];
    if (!r) return;
    const s = r.s, b = r.def.beats[s.beat], since = s._since[s.beat], need = (b.delay || 0) + b.dur;
    const last = i === deck.R.length - 1 && s.beat === s.n - 1;
    const ready = cueOn && !tr && !over && !last && !deck.blacked && since >= need * .9;
    const key = `${ready}|${i}|${s.beat}|${deck.auto}`;
    if (key !== cueKey) {
      cueKey = key; cue.classList.toggle('on', ready); cue.classList.toggle('auto', deck.auto);
      cDots.innerHTML = s.n > 1 ? Array.from({ length: s.n }, (_, k) => `<b class="${k <= s.beat ? 'f' : ''}"></b>`).join('') : '';
      cLbl.textContent = deck.auto ? L.auto : s.beat === s.n - 1 ? L.nextScene : L.next;
    }
    if (ready && deck.auto) cBar.style.transform = `scaleX(${Math.min(1, Math.max(0, (since - need) / (b.hold ?? 3.5))).toFixed(3)})`;
  })();

  function paintNotes() {
    const i = deck.info(), nx = deck.next();
    if (notes) notes.innerHTML = `<p>${esc(i.notes || '—')}</p><div class="meta">${i.index + 1} / ${i.total} · ${esc(i.title)} · ${i.beat + 1}/${i.beats}</div>`;
    if (pop && !pop.closed) {
      const d = pop.document, sec = Math.floor((performance.now() - t0) / 1000);
      d.getElementById('ttl').textContent = `${i.index + 1}/${i.total} · ${i.title} (${i.beat + 1}/${i.beats})`;
      d.getElementById('cur').textContent = i.notes || '—';
      d.getElementById('nxt').textContent = nx ? `${L.nxt}${nx.title}\n${nx.notes}` : L.end;
      d.getElementById('clk').textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    }
  }
  function toggleNotes() { if (notes) { notes.remove(); notes = null; } else { notes = el('div', 'notes'); root.appendChild(notes); paintNotes(); } }
  function openPresenter() {
    pop = window.open('', 'vision2030-notes', 'width=760,height=620');
    if (!pop) { say(L.popup); return; }
    pop.document.write(`<!doctype html><meta charset="utf-8"><title>${L.notesT} · ${esc(title)}</title><style>body{margin:0;background:#0d0f14;color:#eef1f6;font:20px/1.6 "Paperlogy",system-ui,-apple-system,sans-serif;padding:28px 34px}#ttl{color:#8fa2c8;font-size:15px;letter-spacing:.02em}#cur{white-space:pre-line;font-size:25px;margin:18px 0 28px}#nxt{white-space:pre-line;color:#8b93a3;font-size:16px;border-top:1px solid #2a2f3a;padding-top:16px}#clk{position:fixed;right:28px;top:22px;font:600 26px ui-monospace,monospace;color:#ffd27a}small{color:#5d6675}</style><div id="clk"></div><div id="ttl"></div><div id="cur"></div><div id="nxt"></div><p><small>${L.popHint}</small></p>`);
    pop.document.close();
    pop.addEventListener('keydown', e => { if (e.key === 'r' || e.key === 'R') { t0 = performance.now(); paintNotes(); } else onKey(e); });
    paintNotes();
  }
  setInterval(() => { if (pop && !pop.closed) paintNotes(); }, 1000);

  function toggleHelp() {
    if (help) { help.remove(); help = null; return; }
    help = el('div', 'help', L.help.map(([k, v]) => `<b>${k}</b><span>${v}</span>`).join(''));
    root.appendChild(help);
  }
  function toggleOver() {
    if (over) { over.remove(); over = null; return; }
    over = el('div', 'over');
    scenes.forEach((sc, i) => {
      const b = el('button'); const th = el('div', 'th'); b.appendChild(th); b.appendChild(el('span', '', `${i + 1}. ${esc(sc.title)}`));
      if (i === deck.cur) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', e => { e.stopPropagation(); toggleOver(); deck.jump(i, 0); deck.R[i].reset(0, false); });
      over.appendChild(b);
      setTimeout(() => { if (!over) return; try { th.style.backgroundImage = `url(${deck.thumb(i)})`; } catch (err) { /* thumbnail is optional */ } }, 30 + i * 25);
    });
    over.addEventListener('click', e => { if (e.target === over) toggleOver(); });
    root.appendChild(over);
  }

  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (over && k !== 'Escape' && k !== 'o' && k !== 'O') return;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === ' ' || k === 'PageDown' || k === 'Enter') { deck.advance(); e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { deck.back(); e.preventDefault(); }
    else if (k === 'Home') deck.jump(0, 0);
    else if (k === 'End') deck.jump(scenes.length - 1, 0);
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
    else if (k === 'a' || k === 'A') { deck.setAuto(!deck.auto); say(deck.auto ? L.autoOn : L.autoOff); }
    else if (k === 'm' || k === 'M') { toggleSound(); setTimeout(() => say(audio.on ? L.sOn : L.sOff), 160); }
    else if (k === 'i' || k === 'I') { cueOn = !cueOn; say(cueOn ? L.cueOn : L.cueOff); }
    else if (k === 'n' || k === 'N') toggleNotes();
    else if (k === 'p' || k === 'P') openPresenter();
    else if (k === 'o' || k === 'O') toggleOver();
    else if (k === 'b' || k === 'B' || k === '.') deck.toggleBlack();
    else if (k === 'h' || k === 'H' || k === '?') toggleHelp();
    else if (k === 'Escape') { if (over) toggleOver(); if (help) toggleHelp(); }
  }
  addEventListener('keydown', onKey);
  const stage = document.getElementById('stage');
  stage.addEventListener('click', () => deck.advance());
  stage.addEventListener('contextmenu', e => { e.preventDefault(); deck.back(); });
  let touchX = 0;
  stage.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - touchX; if (dx > 60) { deck.back(); e.preventDefault(); } }, { passive: false });

  addEventListener('pointermove', () => { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.add('idle'), 2500); });
  deck.on('move', () => { const i = deck.info(); try { history.replaceState(null, '', '#' + i.id + (i.beat ? '-' + i.beat : '')); } catch (e) { /* file:// may refuse */ } paintNotes(); });
  deck.on('auto', paintNotes);
  addEventListener('hashchange', () => { const h = parseHash(); if (h && (h.i !== deck.cur)) deck.jump(h.i, h.beat); });
  function parseHash() { const m = location.hash.slice(1).match(/^(.+?)(?:-(\d+))?$/); if (!m) return null; const i = scenes.findIndex(s => s.id === m[1]); return i < 0 ? null : { i, beat: Math.min(+(m[2] || 0), scenes[i].beats.length - 1) }; }
  return { parseHash, say, paintPill };
}
