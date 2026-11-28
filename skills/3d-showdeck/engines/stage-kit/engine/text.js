// GPU typography: every glyph is an instanced quad cut from a per-block canvas atlas,
// drawn inside the HDR pipeline so bloom, grading and transitions treat type like any other light.
import * as THREE from 'three';
import { hex, clamp, ease } from './util.js';

export const FONTS = {
  light: { family: 'Paperlogy', weight: 300 }, regular: { family: 'Paperlogy', weight: 400 }, medium: { family: 'Paperlogy', weight: 500 },
  semi: { family: 'Paperlogy', weight: 600 }, bold: { family: 'Paperlogy', weight: 700 }, extra: { family: 'Paperlogy', weight: 800 }, black: { family: 'Paperlogy', weight: 900 },
  pen: { family: 'V Pen', weight: 400 }, brush: { family: 'V Brush', weight: 400 },
  serif: { family: 'V Serif', weight: 400 }, serifBold: { family: 'V Serif', weight: 700 }, serifExtra: { family: 'V Serif', weight: 800 },
};
const css = (f, px) => { const d = typeof f === 'string' ? FONTS[f] || FONTS.regular : f; return `normal ${d.weight} ${px}px "${d.family}", "Paperlogy", sans-serif`; };

export async function loadFonts() {
  const F = window.__FONTS || {};
  const defs = [];
  for (const w of [300, 400, 500, 600, 700, 800, 900]) defs.push(['Paperlogy', `sans-${w}`, w]);
  defs.push(['V Pen', 'pen-400', 400], ['V Brush', 'brush-400', 400], ['V Serif', 'serif-400', 400], ['V Serif', 'serif-700', 700], ['V Serif', 'serif-800', 800]);
  await Promise.all(defs.map(async ([fam, key, weight]) => {
    if (!F[key]) return;
    try { const ff = new FontFace(fam, `url(${F[key]})`, { weight: String(weight) }); await ff.load(); document.fonts.add(ff); } catch (e) { console.warn('font', key, e.message); }
  }));
  await document.fonts.ready;
}

const VERT = `precision highp float;
in vec2 position; in vec4 iRect, iUv, iAnim, iFx, iColor, iClip;
uniform mat4 projectionMatrix, modelViewMatrix; uniform float uFlip, uUnit;
out vec2 vUv; out vec4 vColor; out vec4 vFx; out vec2 vP; out vec4 vClip; flat out vec4 vCell;
void main(){
  vec2 c = iRect.xy + iRect.zw*.5;
  vec2 q = position * iRect.zw * iAnim.z;
  float s=sin(iAnim.w), k=cos(iAnim.w); q = vec2(q.x*k - q.y*s, q.x*s + q.y*k);
  vec2 p = c + q + iAnim.xy; vP = p;
  vUv = iUv.xy + (position+.5)*iUv.zw; vCell = vec4(iUv.xy, iUv.xy+iUv.zw);
  vColor=iColor; vFx=iFx; vClip=iClip;
  p *= uUnit;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(p.x, uFlip>.5 ? -p.y : p.y, 0., 1.);
}`;
const FRAG = `precision highp float;
in vec2 vUv; in vec4 vColor, vFx, vClip; in vec2 vP; flat in vec4 vCell; out vec4 o;
uniform sampler2D tA; uniform vec2 uPx; uniform float uAlpha, uGain, uPpu;
float smp(vec2 u){ return (any(lessThan(u,vCell.xy))||any(greaterThan(u,vCell.zw))) ? 0. : texture(tA,u).a; }
void main(){
  if(vFx.w>.5 && (vP.y<vClip.x || vP.y>vClip.y)) discard;
  float a; float b = vFx.y*uPpu;
  if(b<.4) a=smp(vUv);
  else { a=0.; float w=0.; for(int i=0;i<24;i++){ float f=(float(i)+.5)/24.; float r=sqrt(f)*b; float t=float(i)*2.399963; float g=exp(-2.2*f); a+=g*smp(vUv+vec2(cos(t),sin(t))*r*uPx); w+=g; } a/=w; }
  a *= vFx.x*uAlpha;
  vec3 c = vColor.rgb; c = mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045,c)); c *= uGain*(1.+vFx.z);
  o = vec4(c*a, a*vColor.a);
}`;

const QUAD = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, .5, -.5, .5, .5, -.5, .5]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
const mctx = document.createElement('canvas').getContext('2d');
const STRIDE = 24;

export function createType(view) {
  const blocks = new Set();

  class Block {
    constructor(text, o = {}) {
      this.o = { x: 0, y: 0, size: 48, font: 'regular', color: '#ffffff', accent: '#ffd27a', accentFont: null, align: 'left', valign: 'top', leading: 1.28, tracking: 0, maxWidth: 0, world: false, unit: .01, raster: 2, gain: 1, additive: false, depthTest: false, ...o };
      this.alpha = 1; this.x = this.o.x; this.y = this.o.y; this.scale = 1; this.rotation = 0; this.p = 1; this.max = 0; this._ppu = 0;
      this.rev = { stagger: .7, rise: .55, blur: .3, by: 'glyph', clip: false, scale: 0, ease: ease.out4 };
      this.mat = new THREE.RawShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, glslVersion: THREE.GLSL3, transparent: true, depthTest: this.o.depthTest, depthWrite: false, side: THREE.DoubleSide,
        blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        uniforms: { tA: { value: null }, uPx: { value: new THREE.Vector2() }, uAlpha: { value: 1 }, uGain: { value: this.o.gain }, uFlip: { value: this.o.world ? 1 : 0 }, uUnit: { value: this.o.world ? this.o.unit : 1 }, uPpu: { value: 1 } },
      });
      this.canvas = document.createElement('canvas');
      this.tex = new THREE.CanvasTexture(this.canvas);
      this.tex.generateMipmaps = false; this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; this.tex.premultiplyAlpha = false; this.tex.flipY = false;
      this.mat.uniforms.tA.value = this.tex;
      const g0 = new THREE.InstancedBufferGeometry(); g0.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
      this.mesh = new THREE.Mesh(g0, this.mat);
      this.mesh.frustumCulled = false; this.mesh.renderOrder = 10;
      blocks.add(this);
      this.set(text);
    }
    set(text) { if (text === this.text) return this; this.text = text; this._layout(); this._ppu = 0; return this; }
    style(o) { Object.assign(this.o, o); if ('x' in o) this.x = o.x; if ('y' in o) this.y = o.y; const t = this.text; this.text = null; return this.set(t); }
    reveal(o) { Object.assign(this.rev, o); return this; }
    animate(fn) { this._fn = fn; return this; }
    addTo(parent) { parent.add(this.mesh); return this; }

    _parse(text) {
      const o = this.o;
      const segs = typeof text === 'string' ? [{ t: text }] : text;
      const chars = []; let i = 0;
      for (const sg of segs) {
        const parts = String(sg.t).split(/\{\{|\}\}/);
        parts.forEach((part, k) => {
          const acc = k % 2 === 1;
          for (const ch of part) chars.push({ ch, size: sg.size || o.size, font: sg.font || (acc && o.accentFont) || o.font, color: sg.color || (acc ? o.accent : o.color), glow: sg.glow || 0, i: i++ });
        });
      }
      return chars;
    }
    _layout() {
      const o = this.o, chars = this._parse(this.text);
      let lines = [[]];
      for (const c of chars) c.ch === '\n' ? lines.push([]) : lines[lines.length - 1].push(c);
      const measure = L => {
        let x = 0, i = 0;
        while (i < L.length) {
          let j = i; while (j < L.length && L[j].font === L[i].font && L[j].size === L[i].size) j++;
          mctx.font = css(L[i].font, L[i].size);
          let str = '';
          for (let k = i; k < j; k++) { str += L[k].ch; const full = mctx.measureText(str).width, w = mctx.measureText(L[k].ch).width; L[k].x = x + full - w + (k - i) * o.tracking * L[k].size; L[k].w = w; }
          x += mctx.measureText(str).width + (j - i) * o.tracking * L[i].size; i = j;
        }
        return x - (L.length ? o.tracking * L[L.length - 1].size : 0);
      };
      if (o.maxWidth) {
        const out = [];
        for (const L of lines) {
          let cur = [], word = [];
          const flush = () => {
            if (!word.length) return;
            const both = cur.concat(word);
            if (cur.length && measure(both) > o.maxWidth) { while (cur.length && cur[cur.length - 1].ch === ' ') cur.pop(); out.push(cur); while (word.length && word[0].ch === ' ') word.shift(); cur = word; } else cur = both;
            word = [];
          };
          for (const c of L) { if (c.ch === ' ') { flush(); word = [c]; flush(); } else word.push(c); }
          flush(); out.push(cur);
        }
        lines = out;
      }
      const lh = lines.map(L => Math.max(o.size * (L.length ? 0 : 1), ...L.map(c => c.size), 0) * o.leading);
      this.height = lh.reduce((a, b) => a + b, 0); this.width = 0;
      lines.forEach(L => { L._w = measure(L); this.width = Math.max(this.width, L._w); });
      const y0 = o.valign === 'middle' ? -this.height / 2 : o.valign === 'bottom' ? -this.height : 0;
      this.glyphs = []; this.lines = [];
      let y = 0, n = 0, words = 0;
      lines.forEach((L, li) => {
        const lx = o.align === 'center' ? -L._w / 2 : o.align === 'right' ? -L._w : 0, h = lh[li];
        const base = y0 + y + h * .5 + Math.max(0, ...L.map(c => c.size)) * .35;
        this.lines.push({ x: lx, y: y0 + y, w: L._w, h });
        let inWord = false;
        L.forEach(c => {
          if (c.ch === ' ') { inWord = false; return; }
          if (!inWord) { words++; inWord = true; }
          this.glyphs.push({ ch: c.ch, n: n++, line: li, word: words - 1, x: lx + c.x, y: base, w: c.w, size: c.size, font: c.font, color: hex(c.color), glow: c.glow, top: y0 + y, bot: y0 + y + h, cx: lx + c.x + c.w / 2, cy: y0 + y + h / 2 });
        });
        y += h;
      });
      this.n = n; this.words = words; this.nlines = lines.length;
      for (const g of this.glyphs) g.u = n > 1 ? g.n / (n - 1) : 0;
      if (n > this.max || !this.buf) {
        this.max = Math.max(16, Math.ceil(n * 1.2));
        const geo = new THREE.InstancedBufferGeometry(); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
        geo.setIndex(QUAD.index.clone()); geo.setAttribute('position', QUAD.getAttribute('position').clone());
        this.buf = new THREE.InstancedInterleavedBuffer(new Float32Array(this.max * STRIDE), STRIDE, 1);
        this.buf.setUsage(THREE.DynamicDrawUsage);
        ['iRect', 'iUv', 'iAnim', 'iFx', 'iColor', 'iClip'].forEach((name, k) => geo.setAttribute(name, new THREE.InterleavedBufferAttribute(this.buf, 4, k * 4)));
        this.mesh.geometry.dispose(); this.mesh.geometry = geo;
      }
      this.mesh.geometry.instanceCount = n;
    }
    _raster() {
      const ppu = Math.min(this.o.world ? this.o.raster : view.ppu * Math.max(1, this.o.raster / 2), 6);
      if (Math.abs(ppu - this._ppu) < .001) return;
      const pad = g => g.size * .3 + 3;
      let s = ppu;
      const area = this.glyphs.reduce((a, g) => a + (g.w + 2 * pad(g)) * (g.size * 1.35 + 2 * pad(g)), 0);
      const maxSide = 4096;
      if (Math.sqrt(area) * s * 1.2 + 64 > maxSide) s = (maxSide - 64) / (Math.sqrt(area) * 1.2);
      this._ppu = ppu; this._s = s;
      const side = Math.min(maxSide, Math.max(64, Math.ceil(Math.sqrt(area) * s * 1.15 + 64)));
      let x = 1, y = 1, rowH = 0; const cells = [];
      for (const g of this.glyphs) {
        const w = Math.ceil((g.w + 2 * pad(g)) * s), h = Math.ceil((g.size * 1.35 + 2 * pad(g)) * s);
        if (x + w + 1 > side) { x = 1; y += rowH + 1; rowH = 0; }
        cells.push([x, y, w, h]); x += w + 1; rowH = Math.max(rowH, h);
      }
      const H = Math.max(4, y + rowH + 1);
      if (this.canvas.width !== side || this.canvas.height !== H) { this.canvas.width = side; this.canvas.height = H; this.tex.dispose(); }
      const c = this.canvas.getContext('2d');
      c.clearRect(0, 0, side, H); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
      this.glyphs.forEach((g, i) => {
        const [cx, cy, w, h] = cells[i], pd = pad(g);
        c.font = css(g.font, g.size * s);
        c.fillText(g.ch, cx + pd * s, cy + (pd + g.size * 1.0) * s);
        g.rect = [g.x - pd, g.y - g.size * 1.0 - pd, w / s, h / s];
        g.uv = [cx / side, cy / H, w / side, h / H];
      });
      this.tex.needsUpdate = true;
      this.mat.uniforms.uPx.value.set(1 / side, 1 / H);
      this.mat.uniforms.uPpu.value = s;
    }
    // Called once per frame by the owning stage, before drawing.
    sync() {
      const m = this.mesh, o = this.o;
      m.visible = !this.hidden && this.alpha > .002 && this.p > 0 && this.n > 0;
      if (!m.visible) return;
      this._raster();
      if (!o.world) { m.position.set(this.x, this.y, 0); m.scale.setScalar(this.scale); m.rotation.z = this.rotation; m.updateMatrixWorld(true); }
      this.mat.uniforms.uAlpha.value = this.alpha;
      const d = this.buf.array, rv = this.rev, a = { dx: 0, dy: 0, scale: 1, rot: 0, alpha: 1, blur: 0, glow: 0, clip: 0 };
      const count = rv.by === 'word' ? this.words : rv.by === 'line' ? this.nlines : this.n;
      const p = clamp(this.p);
      for (let i = 0; i < this.n; i++) {
        const g = this.glyphs[i];
        a.dx = a.dy = a.rot = a.blur = a.glow = 0; a.scale = a.alpha = 1; a.clip = rv.clip ? 1 : 0;
        if (p < 1) {
          const idx = rv.by === 'word' ? g.word : rv.by === 'line' ? g.line : g.n;
          const u = count > 1 ? idx / (count - 1) : 0;
          const e = rv.ease(clamp(p * (1 + rv.stagger) - u * rv.stagger));
          a.alpha = rv.clip ? (e > 0 ? 1 : 0) : e; a.dy = (1 - e) * g.size * rv.rise * (rv.clip ? 2.2 : 1); a.blur = (1 - e) * g.size * rv.blur * (rv.clip ? 0 : 1); a.scale = 1 + (1 - e) * rv.scale;
        }
        if (this._fn) this._fn(g, a, this);
        const k = i * STRIDE;
        d[k] = g.rect[0]; d[k + 1] = g.rect[1]; d[k + 2] = g.rect[2]; d[k + 3] = g.rect[3];
        d[k + 4] = g.uv[0]; d[k + 5] = g.uv[1]; d[k + 6] = g.uv[2]; d[k + 7] = g.uv[3];
        d[k + 8] = a.dx; d[k + 9] = a.dy; d[k + 10] = a.scale; d[k + 11] = a.rot;
        d[k + 12] = a.alpha; d[k + 13] = a.blur; d[k + 14] = a.glow + g.glow; d[k + 15] = a.clip;
        d[k + 16] = g.color[0]; d[k + 17] = g.color[1]; d[k + 18] = g.color[2]; d[k + 19] = o.additive ? 0 : 1;
        d[k + 20] = g.top; d[k + 21] = g.bot;
      }
      this.buf.needsUpdate = true;
    }
    dispose() { blocks.delete(this); this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose(); }
  }
  return { block: (t, o) => new Block(t, o), refresh() { for (const b of blocks) b._ppu = 0; }, css };
}
