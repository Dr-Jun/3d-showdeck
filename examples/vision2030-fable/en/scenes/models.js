// Procedural 3D props. Everything is built from primitives and lit with the studio environment.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { pbr, emissive } from '@engine/fx.js';
import { rng, lin, TAU } from '@engine/util.js';

const col = c => new THREE.Color(...lin(c));
export const gold = (o = {}) => new THREE.MeshPhysicalMaterial({ color: col('#ffcf6a'), metalness: 1, roughness: .2, envMapIntensity: 1.5, ...o });
export const steel = (o = {}) => new THREE.MeshPhysicalMaterial({ color: col('#c9d3e6'), metalness: 1, roughness: .28, envMapIntensity: 1.3, ...o });
export const ceramic = (c = '#f4f6fb', o = {}) => new THREE.MeshPhysicalMaterial({ color: col(c), metalness: 0, roughness: .32, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.1, ...o });
export const glass = (c = '#bfe0ff', o = {}) => new THREE.MeshPhysicalMaterial({ color: col(c), metalness: 0, roughness: .06, transparent: true, opacity: .32, envMapIntensity: 2.2, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, ...o });

// ---- trophy ---------------------------------------------------------------------------------
export function trophy() {
  const g = new THREE.Group(), m = gold();
  const prof = [[0, 0], [.62, 0], [.66, .06], [.6, .14], [.3, .2], [.16, .34], [.12, .7], [.2, .86], [.32, .98], [.5, 1.2], [.74, 1.6], [.9, 2.1], [.96, 2.6], [.97, 2.72], [.9, 2.72], [.84, 2.2], [.68, 1.72], [.44, 1.32], [.2, 1.12], [0, 1.08]].map(([x, y]) => new THREE.Vector2(x, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), m); g.add(cup);
  for (const sx of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.TorusGeometry(.44, .06, 14, 44, Math.PI), m);
    h.position.set(sx * .8, 2.02, 0); h.rotation.z = -sx * Math.PI / 2; h.scale.set(1.25, 1, 1); g.add(h);
  }
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.5, .5, 1.5, 4, .06), new THREE.MeshPhysicalMaterial({ color: col('#0b0d14'), roughness: .25, metalness: .2, clearcoat: 1, envMapIntensity: 1.2 })); base.position.y = -.25; g.add(base);
  const plate = new THREE.Mesh(new RoundedBoxGeometry(.95, .26, .04, 2, .015), m); plate.position.set(0, -.25, .76); g.add(plate);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), emissive('#fff3c4', 6)); star.position.y = 3.25; g.add(star); g.star = star;
  return g;
}

// ---- molecule: fused rings + substituents, ball and stick --------------------------------------
export function molecule(seed = 1, { rings = 2, scale = 1 } = {}) {
  const r = rng(seed), g = new THREE.Group(), atoms = [], bonds = [];
  const C_ = '#3a4254', pal = ['#5a8dff', '#ff5d6c', '#ffd27a', '#6ff0c2'];
  let cx = 0;
  for (let k = 0; k < rings; k++) {
    const n = 6, R = 1, base = atoms.length;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.PI / 6; atoms.push({ p: new THREE.Vector3(cx + Math.cos(a) * R, Math.sin(a) * R, (r() - .5) * .25), c: r() < .2 ? pal[0] : C_, s: .3 }); }
    for (let i = 0; i < n; i++) bonds.push([base + i, base + (i + 1) % n, i % 2 === 0]);
    // substituents
    for (let i = 0; i < n; i++) if (r() < .5) { const a = i / n * TAU + Math.PI / 6, p = new THREE.Vector3(cx + Math.cos(a) * R * 1.95, Math.sin(a) * R * 1.95, (r() - .5) * .9); atoms.push({ p, c: r.pick(pal), s: .24 + r() * .1 }); bonds.push([base + i, atoms.length - 1, false]); }
    cx += Math.sqrt(3) * R;
  }
  const c0 = new THREE.Vector3(); atoms.forEach(a => c0.add(a.p)); c0.multiplyScalar(1 / atoms.length);
  const sph = new THREE.SphereGeometry(1, 28, 20), cyl = new THREE.CylinderGeometry(.075, .075, 1, 12);
  atoms.forEach(a => { const m = new THREE.Mesh(sph, ceramic(a.c, { roughness: .22 })); m.position.copy(a.p).sub(c0); m.scale.setScalar(a.s); g.add(m); });
  const bm = ceramic('#d8deea', { roughness: .3 }), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  bonds.forEach(([i, j, dbl]) => {
    const a = atoms[i].p.clone().sub(c0), b = atoms[j].p.clone().sub(c0); d.subVectors(b, a); const len = d.length();
    for (const off of dbl ? [-.09, .09] : [0]) { const m = new THREE.Mesh(cyl, bm); m.position.copy(a).add(b).multiplyScalar(.5); m.position.z += off; m.scale.y = len; m.quaternion.setFromUnitVectors(up, d.clone().normalize()); g.add(m); }
  });
  g.scale.setScalar(scale);
  return g;
}

// ---- 96-well plate ---------------------------------------------------------------------------
export function wellPlate() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(3.3, .28, 2.3, 3, .06), ceramic('#e9edf5', { roughness: .4 })); g.add(body);
  const n = 96, wells = new THREE.InstancedMesh(new THREE.CylinderGeometry(.1, .1, .06, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }), n), m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const cx = i % 12, cy = Math.floor(i / 12); m4.makeTranslation(-1.43 + cx * .26, .13, -.91 + cy * .26); wells.setMatrixAt(i, m4); wells.setColorAt(i, new THREE.Color(.02, .03, .05)); }
  g.add(wells); g.wells = wells;
  const c = new THREE.Color();
  // light the wells like an assay read-out; v(i) in 0..1 -> cold blue .. hot gold
  g.read = fn => { for (let i = 0; i < n; i++) { const v = fn(i, i % 12, Math.floor(i / 12)); c.setRGB(.03 + v * v * 5.5, .05 + v * 2.6, .12 + (1 - v) * v * 5 + v * .3); wells.setColorAt(i, c); } wells.instanceColor.needsUpdate = true; };
  return g;
}

// ---- 3-axis lab robot arm with a pipette -------------------------------------------------------
export function robotArm() {
  const g = new THREE.Group(), white = ceramic('#f2f4f8'), dark = new THREE.MeshPhysicalMaterial({ color: col('#161a24'), roughness: .35, metalness: .6, envMapIntensity: 1.2 }), acc = emissive('#5ad1ff', 3);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.55, .65, .3, 40), dark); base.position.y = .15; g.add(base);
  const yaw = new THREE.Group(); yaw.position.y = .3; g.add(yaw);
  const col1 = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, .6, 32), white); col1.position.y = .3; yaw.add(col1);
  const sh = new THREE.Group(); sh.position.y = .68; yaw.add(sh);
  const j1 = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .62, 32), dark); j1.rotation.x = Math.PI / 2; sh.add(j1);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(.3, .02, 8, 40), acc); sh.add(ring1);
  const upper = new THREE.Mesh(new RoundedBoxGeometry(.34, 1.9, .36, 4, .12), white); upper.position.y = .95; sh.add(upper);
  const el = new THREE.Group(); el.position.y = 1.9; sh.add(el);
  const j2 = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .54, 32), dark); j2.rotation.x = Math.PI / 2; el.add(j2);
  const fore = new THREE.Mesh(new RoundedBoxGeometry(.28, 1.6, .3, 4, .1), white); fore.position.y = .8; el.add(fore);
  const wr = new THREE.Group(); wr.position.y = 1.6; el.add(wr);
  const j3 = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 16), dark); wr.add(j3);
  const tool = new THREE.Group(); wr.add(tool);
  const pip = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, .7, 16), dark); pip.position.y = -.4; tool.add(pip);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.045, .5, 12), glass('#dff1ff', { opacity: .55 })); tip.rotation.x = Math.PI; tip.position.y = -1.0; tool.add(tip);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), emissive('#6ff0c2', 5)); drop.position.y = -1.22; tool.add(drop);
  Object.assign(g, { yaw, sh, el, wr, tool, drop });
  // pose(a,b,c): yaw, shoulder, elbow in radians; the tool always hangs straight down
  g.pose = (a, b, c) => { yaw.rotation.y = a; sh.rotation.z = b; el.rotation.z = c; wr.rotation.z = -(b + c); };
  return g;
}

// ---- agent core: a mind in a cage of rings ------------------------------------------------------
export function agentCore() {
  const g = new THREE.Group();
  const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(.62, 1), new THREE.MeshPhysicalMaterial({ color: col('#0e1430'), emissive: col('#4c6cff'), emissiveIntensity: 1.6, roughness: .25, metalness: .4, flatShading: true, envMapIntensity: 1.6 })); g.add(inner);
  const cage = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.02, 1)), new THREE.LineBasicMaterial({ color: new THREE.Color(1.2, 2.2, 4), transparent: true, opacity: .6 })); g.add(cage);
  const rings = [0, 1, 2].map(i => { const t = new THREE.Mesh(new THREE.TorusGeometry(1.45 + i * .22, .012, 8, 120), emissive(i === 1 ? '#ffd27a' : '#7aa2ff', 3)); t.rotation.set(i * 1.1, i * .7, 0); g.add(t); return t; });
  g.tick = t => { inner.rotation.set(t * .5, t * .7, 0); cage.rotation.set(-t * .25, t * .2, t * .1); rings.forEach((r, i) => { r.rotation.x += .004 * (i + 1); r.rotation.y += .006 * (2 - i * .5); }); inner.material.emissiveIntensity = 1.5 + Math.sin(t * 3) * .5; };
  return g;
}

// ---- book ------------------------------------------------------------------------------------
export function book(coverTex, backTex) {
  const g = new THREE.Group(), W = 2.5, H = 3.5, T = .56;
  const pages = new THREE.Mesh(new THREE.BoxGeometry(W - .08, H - .1, T - .1), new THREE.MeshPhysicalMaterial({ color: col('#f1ece0'), roughness: .9 })); pages.position.x = -.02; g.add(pages);
  const cm = side => new THREE.MeshPhysicalMaterial({ map: side, roughness: .42, clearcoat: .6, clearcoatRoughness: .3, envMapIntensity: .9 });
  const edge = new THREE.MeshPhysicalMaterial({ color: col('#0d1a44'), roughness: .5, clearcoat: .5 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, .05), [edge, edge, edge, edge, edge, cm(backTex || coverTex)]); back.position.z = -T / 2; g.add(back);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(.05, H, T + .05), edge); spine.position.x = -W / 2; g.add(spine);
  // front cover hinged on the spine
  const hinge = new THREE.Group(); hinge.position.set(-W / 2, 0, T / 2); g.add(hinge);
  const front = new THREE.Mesh(new THREE.BoxGeometry(W, H, .05), [edge, edge, edge, edge, cm(coverTex), new THREE.MeshPhysicalMaterial({ color: col('#e9e4d6'), roughness: .9 })]); front.position.x = W / 2; hinge.add(front);
  // a few loose leaves that fan open after the cover
  const leaves = [];
  for (let i = 0; i < 7; i++) { const h = new THREE.Group(); h.position.set(-W / 2 + .02, 0, T / 2 - .03 - i * .012); const p = new THREE.Mesh(new THREE.PlaneGeometry(W - .1, H - .12), new THREE.MeshPhysicalMaterial({ color: col('#fbf8f0'), roughness: .85, side: THREE.DoubleSide })); p.position.x = (W - .1) / 2; h.add(p); g.add(h); leaves.push(h); }
  // k: 0 closed .. 1 lying open. Three leaves settle on each side; the last one keeps turning (t = time).
  g.open = (k, t = 0) => {
    hinge.rotation.y = -k * 2.75;
    leaves.forEach((l, i) => {
      const d = Math.max(0, Math.min(1, k * 1.6 - .15 - i * .07));
      if (i < 3) l.rotation.y = -d * (2.66 - i * .07);
      else if (i < 6) l.rotation.y = -d * (.08 + (i - 3) * .07);
      else { const f = .5 - .5 * Math.cos(t * 1.1); l.rotation.y = -d * (.3 + 2.1 * f * f * (3 - 2 * f)); }
    });
  };
  g.dims = { W, H, T };
  return g;
}

// canvas texture helper
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }


// ---- the book's cover (an anonymous drawn cover for the public version) ----------------------------
let coverCache = null;
export function bookCover() {
  if (coverCache) return coverCache;
  const cover = canvasTex(1000, 1400, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0b1c4a'); g.addColorStop(.55, '#102a6e'); g.addColorStop(1, '#0a8f9c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(160,220,255,.22)'; x.lineWidth = 3;
    for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) { const cx = i * 150 + (j % 2) * 75 + 60, cy = 760 + j * 130; x.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 6 * TAU + Math.PI / 6; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * 86, cy + Math.sin(a) * 86); } x.stroke(); }
    x.fillStyle = '#ffd27a'; x.font = '700 34px "Paperlogy"'; x.fillText('A PRACTICAL GUIDE FOR BIO RESEARCHERS', 80, 170);
    x.fillStyle = '#ffffff'; x.font = '900 132px "Paperlogy"'; x.fillText('AI Drug', 74, 340); x.fillText('Discovery', 74, 510);
    x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '500 40px "Paperlogy"'; x.fillText('From molecular data to drug candidates', 80, 610);
    x.fillStyle = '#ffffff'; x.font = '600 46px "Paperlogy"'; x.fillText('Co-authored · 2026', 80, 1290);
  });
  const back = canvasTex(1000, 1400, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0a8f9c'); g.addColorStop(1, '#0b1c4a'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  return (coverCache = { cover, back });
}

// ---- clock -----------------------------------------------------------------------------------
export function clock() {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .14, 96), ceramic('#0d1224', { roughness: .2 })); face.rotation.x = Math.PI / 2; g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.62, .07, 20, 120), gold()); g.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, big = i % 3 === 0; const t = new THREE.Mesh(new THREE.BoxGeometry(big ? .06 : .03, big ? .26 : .14, .03), emissive(big ? '#ffd27a' : '#93a3c8', big ? 3 : 1.2)); t.position.set(Math.sin(a) * 1.34, Math.cos(a) * 1.34, .08); t.rotation.z = -a; g.add(t); }
  const mk = (len, w, c, z) => { const p = new THREE.Group(); const h = new THREE.Mesh(new RoundedBoxGeometry(w, len, .03, 2, .012), emissive(c, 2.6)); h.position.y = len / 2 - .12; p.add(h); p.position.z = z; g.add(p); return p; };
  g.hour = mk(.85, .08, '#ffffff', .1); g.min = mk(1.22, .05, '#bcd0ff', .13);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 12), gold()); cap.position.z = .15; g.add(cap);
  // time in hours (0..24)
  g.set = h => { g.hour.rotation.z = -(h % 12) / 12 * TAU; g.min.rotation.z = -(h % 1) * TAU; };
  return g;
}
