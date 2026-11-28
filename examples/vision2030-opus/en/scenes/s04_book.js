// 4. The book: it opens on a dark desk, crystal molecules rise from its pages, then 1,000 compounds funnel down to a few.
import * as THREE from 'three';
import { stage, T, scrim, E, clamp, lerp } from '@engine/scene.js';
import { makeEnv, crystal, makeParticles, orb } from '@engine/world/world.js';
import { fontCss } from '@engine/engine/text.js';
import { rng, lin } from '@engine/engine/util.js';

function coverTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1434; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 1434); gr.addColorStop(0, '#101a52'); gr.addColorStop(0.6, '#2442c4'); gr.addColorStop(1, '#6d7fe8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1434);
  g.strokeStyle = 'rgba(255,226,180,.55)'; g.lineWidth = 3; const hex = (x, y, r) => { g.beginPath(); for (let i = 0; i <= 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); };
  hex(700, 980, 90); hex(700 + 156, 980 - 90, 90); hex(700, 980 + 180, 90); g.beginPath(); g.moveTo(856, 890 - 90); g.lineTo(930, 760); g.stroke();
  for (const [x, y] of [[700, 890], [778, 935], [778, 1025], [700, 1070], [622, 1025], [622, 935]]) { g.fillStyle = '#ffe2b4'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  // anonymous cover: no real title, authors or publisher
  g.fillStyle = '#ffffff'; g.font = fontCss(500, 40); g.fillText('A PRACTICAL GUIDE', 90, 250);
  g.font = fontCss(800, 124); g.fillText('AI ×', 84, 410); g.fillText('DRUG', 84, 545); g.fillText('DISCOVERY', 84, 680);
  g.fillStyle = '#ffd9a6'; g.fillRect(90, 740, 120, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function pageTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 720; const g = c.getContext('2d'); g.fillStyle = '#f6f2e9'; g.fillRect(0, 0, 512, 720);
  g.fillStyle = 'rgba(40,44,70,.55)'; for (let y = 70; y < 680; y += 22) { const w = 360 + ((y * 37) % 60); if (y % 176 < 22) continue; g.fillRect(70, y, w, 5); }
  g.fillStyle = 'rgba(36,66,196,.6)'; g.fillRect(70, 40, 160, 9);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function molecule(mat, bond, R, n = 9) {
  const g = new THREE.Group(); const S = new THREE.SphereGeometry(0.16, 24, 16), C = new THREE.CylinderGeometry(0.035, 0.035, 1, 8);
  const atoms = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; atoms.push(new THREE.Vector3(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0)); }
  let last = atoms[0].clone(); for (let i = 0; i < n - 6; i++) { const nx = last.clone().add(new THREE.Vector3((R() - 0.2) * 0.6, (R() - 0.5) * 0.6, (R() - 0.5) * 0.5)); atoms.push(nx); last = nx; }
  atoms.forEach((p, i) => { const m = new THREE.Mesh(S, mat); m.position.copy(p); m.scale.setScalar(i % 4 === 3 ? 1.3 : 1); g.add(m); });
  const link = (a, b) => { const m = new THREE.Mesh(C, bond); const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(m); };
  for (let i = 0; i < 6; i++) link(atoms[i], atoms[(i + 1) % 6]); link(atoms[0], atoms[6]); for (let i = 6; i < atoms.length - 1; i++) link(atoms[i], atoms[i + 1]);
  return g;
}

export default {
  id: 'book', title: 'Book', enterWith: 'page',
  beats: [{ dur: 5, hold: 2.5 }, { dur: 5.5, hold: 2.5 }, { dur: 6.5, hold: 3 }],
  notes: [
    'The first piece of preparation is a book. This year I published, as first author, a practical guide to AI drug discovery for biomedical researchers. The cover shown is an anonymized sample.',
    'It walks through molecular data handling, activity prediction, docking and virtual screening, and lead optimization as hands-on exercises. Its core view is that AI is a tool for prioritizing experiments.',
    'The worked example narrows 1,000 compounds to 50 hits and then to final candidates. The conclusion: a prediction matters once an experiment validates it.',
  ],
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 32, near: 0.1, far: 500, clear: 0x05060d, look: { tone: 'aces', exposure: 1.0, bloom: 0.55, threshold: 1.2, contrast: 1.06, saturation: 1.1, vignette: 0.4, halation: 0.3, grain: 0.03 } });
    const { scene, cam, ov } = st;
    const env = makeEnv(ctx.gfx, { top: '#2a3480', bottom: '#120c18', horizon: '#c9a58a', lights: [[[0.3, 1, 0.4], '#fff1dc', 10, 0.45], [[-0.9, 0.3, -0.3], '#8fa4ff', 4, 0.6], [[0.9, 0.2, -0.5], '#ffb27a', 3, 0.5]] });
    scene.environment = env;
    const bgU = { uA: { value: new THREE.Vector3(...lin('#1b2560')) }, uB: { value: new THREE.Vector3(...lin('#05060d')) } };
    const bg = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: bgU, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vD; uniform vec3 uA,uB; void main(){ vec3 d=normalize(vD); gl_FragColor=vec4(mix(uB,uA,smoothstep(-.2,.9,d.y))*1.2,1.); }' }));
    scene.add(bg);
    const key = new THREE.DirectionalLight(0xfff0dd, 2.2); key.position.set(4, 10, 6); scene.add(key);
    const rimL = new THREE.DirectionalLight(0x8fa6ff, 1.4); rimL.position.set(-8, 4, -6); scene.add(rimL);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshPhysicalMaterial({ color: 0x0b0d18, roughness: 0.32, metalness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.2 }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    // book lying flat; x width, z height, spine on -x
    const book = new THREE.Group(); scene.add(book); book.rotation.y = -0.32;
    const coverTex = coverTexture(); const coverMat = new THREE.MeshPhysicalMaterial({ map: coverTex, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.35 });
    const boardMat = new THREE.MeshPhysicalMaterial({ color: 0x070b14, roughness: 0.45, clearcoat: 0.5 });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.85 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(6, 0.12, 8.2), boardMat); back.position.set(0, 0.06, 0); book.add(back);
    const block = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.9, 8.2), pageMat); block.position.set(0.05, 0.57, 0); book.add(block);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.14, 8.4), boardMat); spine.position.set(-3, 0.57, 0); book.add(spine);
    const hinge = new THREE.Group(); hinge.position.set(-3, 1.08, 0); book.add(hinge);
    const front = new THREE.Mesh(new THREE.BoxGeometry(6, 0.12, 8.2), [boardMat, boardMat, coverMat, pageMat, boardMat, boardMat]); front.position.set(3, 0.06, 0); hinge.add(front);
    const ptex = pageTexture(); const sheets = []; for (let i = 0; i < 7; i++) { const h = new THREE.Group(); h.position.set(-2.95, 1.03 - i * 0.004, 0); const s = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 8.1, 12, 1), new THREE.MeshStandardMaterial({ map: ptex, roughness: 0.8, side: THREE.DoubleSide })); s.rotation.x = -Math.PI / 2; s.position.x = 2.9; h.add(s); book.add(h); sheets.push(h); }
    // molecules
    const R = rng(11); const cm = crystal(env, { tint: '#bcd8ff', att: 3, irid: 0.5 }); const bond = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb860, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.6 });
    const mols = [0, 1, 2].map((i) => { const m = molecule(cm, bond, R, 9 + i * 2); m.scale.setScalar(1.25); scene.add(m); return m; });
    // funnel of compounds
    const ringMat = (c, I) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...lin(c)).multiplyScalar(I), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const rings = [[3.6, 9.5, '#8fa4ff', 2.2], [1.6, 6.2, '#ffd59a', 3.5], [0.55, 3.4, '#ffe9c8', 6]].map(([r, y, c, I]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 128), ringMat(c, I)); m.rotation.x = Math.PI / 2; m.position.set(0, y, 0); scene.add(m); return m; });
    const NP = 1000, pa = new Float32Array(NP * 4); for (let i = 0; i < NP; i++) pa.set([R() * Math.PI * 2, Math.sqrt(R()), i < 50 ? (i < 5 ? 0.002 : 0.03) : 0.5 + R() * 0.5, R()], i * 4);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); pg.setAttribute('aR', new THREE.BufferAttribute(pa, 4)); pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const FU = { uU: { value: 0 }, uT: { value: 0 }, uPx: { value: 1 }, uA: { value: 0 } };
    const fun = new THREE.Points(pg, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: FU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `precision highp float; in vec3 position; in vec4 aR; uniform mat4 projectionMatrix,modelViewMatrix; uniform float uU,uT,uPx; out vec3 vC; out float vA;
      void main(){ float a=aR.x+uT*.25*(1.+aR.w), r0=aR.y*5.2, rank=aR.z; float u=clamp(uU*1.15-aR.w*.15,0.,1.);
        float y=mix(13.,9.5,smoothstep(0.,.35,u)); float r=mix(r0,3.4*aR.y,smoothstep(0.,.35,u)); float fade=1.;
        if(rank>.04){ float k=smoothstep(.35,.55,u); r+=k*6.*aR.w; y+=k*2.*(aR.y-.5); fade=1.-k; }
        else { y=mix(y,6.2,smoothstep(.35,.65,u)); r=mix(r,1.4*aR.y,smoothstep(.35,.65,u)); if(rank>.004){ float k=smoothstep(.65,.8,u); r+=k*2.5; fade=1.-k; } else { y=mix(y,2.2+aR.w*.6,smoothstep(.65,.95,u)); r=mix(r,.35+aR.y*.25,smoothstep(.65,.95,u)); } }
        vec3 p=vec3(cos(a)*r,y,sin(a)*r); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; float big=rank<.004?3.:rank<.04?1.6:1.; gl_PointSize=uPx*big*90./-mv.z;
        vC=rank<.004?vec3(3.,2.2,1.2):rank<.04?vec3(1.6,1.3,.8):vec3(.55,.65,1.4); vA=fade; }`,
      fragmentShader: `precision highp float; in vec3 vC; in float vA; out vec4 o; uniform float uA; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float a=exp(-r*3.5)*vA*uA; o=vec4(vC*a,a); }` }));
    fun.frustumCulled = false; scene.add(fun);
    const finals = [0, 1, 2, 3, 4].map(() => { const o = orb({ size: 1.4, intensity: 6 }); scene.add(o.mesh); return o; });
    const motes = makeParticles({ count: 400, box: [30, 18, 30], center: [0, 7, 0], size: [0.02, 0.07], color: '#ffe8c8', color2: '#aebcff', intensity: 2, drift: [0, 0.3, 0] });
    scene.add(motes.mesh);
    const sc = scrim(ctx, { mode: 'l', strength: 0.7 }); st.post = (rt) => sc.draw(rt); st.shift = 0.2;
    const kick = T(ctx, 'Book', 'kicker', { x: 140, y: 120, color: '#ffd9a6' });
    const t1 = T(ctx, 'A Practical Guide to\nAI Drug Discovery', 'h2', { x: 140, y: 380, size: 70 });
    const t2 = T(ctx, 'Published 2026 · first author\nCover shown is an anonymized sample', 'body', { x: 144, y: 580, size: 30, color: '#dfe4ff' });
    const steps = ['Molecular & protein data', 'QSAR · ChemBERTa · GNNs', 'Docking · virtual screening', 'Lead optimization'];
    const chips = steps.map((s, i) => { const p = new ctx.Panel({ x: 140, y: 330 + i * 92, w: 560, h: 72, r: 36, color: '#ffffff', alpha: 0, fill: 0.08, stroke: '#ffd9a6', strokeW: 1.5, strokeA: 0.7 }); const t = T(ctx, `${i + 1}   ${s}`, 'body', { x: 176, y: 345 + i * 92, size: 30, weight: 600 }); ov.add(p, t); return { p, t }; });
    const msg = T(ctx, 'Core view: AI is a tool\nfor prioritizing experiments', 'h3', { x: 140, y: 740, size: 40, color: '#ffe8c8' });
    const cntT = T(ctx, 'Worked example: narrowing the candidates', 'body', { x: 144, y: 250, size: 28, weight: 600, color: '#ffd9a6' });
    const cnt = [['1,000', 'compounds'], ['50', 'hits'], ['Finalists', 'Pareto optimization']].map(([a, b], i) => ({ n: T(ctx, a, 'num', { x: 140, y: 310 + i * 150, size: 88 }), l: T(ctx, b, 'body', { x: 144, y: 410 + i * 150, size: 26, color: '#cfd6ff' }) }));
    const quote = T(ctx, 'A prediction matters once\nan experiment validates it', 'h3', { x: 140, y: 800, size: 38, color: '#ffe0b0' });
    const quoteS = T(ctx, 'Conclusion of the book', 'small', { x: 144, y: 912, size: 22, color: '#aeb8e8' });
    ov.add(kick, t1, t2, msg, quote, quoteS, cntT, ...cnt.flatMap((c) => [c.n, c.l]));
    return {
      async init() { await coverTex.userData.ready; },
      update(s) {
        const open = s.k(1, 0, 2.2, E.io3), fan = s.k(1, 1.2, 4.5, E.io2), fu = s.k(2, 0, 6, E.lin);
        hinge.rotation.z = open * 2.95;
        sheets.forEach((h, i) => { h.rotation.z = E.io3(clamp(fan * 1.6 - i * 0.1)) * (2.6 - i * 0.18); });
        mols.forEach((m, i) => { const r = s.k(1, 0.6 + i * 0.5, 4 + i * 0.4, E.out3) * (1 - s.k(2, 0, 2, E.io2) * 0.7); m.position.set(Math.cos(i * 2.1 + s.t * 0.2) * 2.4 + 0.5, 1.2 + r * (3.2 + i * 1.1), Math.sin(i * 2.1 + s.t * 0.2) * 2 - 0.5); m.rotation.set(s.t * 0.3 + i, s.t * 0.4 + i * 2, 0); m.scale.setScalar(1.25 * clamp(r * 3)); m.visible = r > 0.001; });
        FU.uU.value = fu; FU.uT.value = s.t; FU.uPx.value = ctx.gfx.H / 1080 * 12; FU.uA.value = s.k(2, 0, 0.8, E.lin) * (1 - s.exit);
        rings.forEach((r, i) => { r.material.opacity = s.k(2, i * 0.8, 0.8 + i * 0.8, E.lin) * (1 - s.exit); r.visible = r.material.opacity > 0.01; r.rotation.z = s.t * 0.2; });
        finals.forEach((o, i) => { const a = i / 5 * Math.PI * 2 + s.t * 0.4; o.mesh.position.set(Math.cos(a) * 0.6, 2.3 + Math.sin(s.t + i) * 0.1, Math.sin(a) * 0.6); o.U.uA.value = s.k(2, 5, 6.2, E.lin) * (1 - s.exit); });
        motes.U.uT.value = s.t;
        // camera: from above the closed book, round to the open pages, then up to the funnel
        const c0 = s.k(0, 0, 5, E.io2), c2 = s.k(2, 0, 3.2, E.io3); const enterK = 1 - s.enter;
        const c1 = s.k(1, 0, 4, E.io2);
        cam.position.set(lerp(lerp(lerp(9, 10, c0), 11, c1), 13, c2) + s.mouse.x * 0.6, lerp(lerp(lerp(17, 15, c0), 13, c1), 8, c2) + enterK * 8 + s.mouse.y * 0.4, lerp(lerp(lerp(13, 12, c0), 13, c1), 18, c2));
        cam.lookAt(lerp(lerp(-3.2, -2.6, c1), -2.4, c2), lerp(0.6, 6.0, c2), lerp(0.6, -1, c2));
        const ex = clamp(s.exit * 2), q0 = Math.max(s.k(1, 0, 0.7, E.lin), ex), q1 = Math.max(s.k(2, 0, 0.7, E.lin), ex);
        kick.show(s.k(0, 0.2, 1.2, E.lin), { style: 'fade', q: ex });
        t1.show(s.k(0, 0.8, 2.2, E.lin), { q: q0, by: 'glyph', stagger: 0.5 }); t2.show(s.k(0, 1.8, 3, E.lin), { style: 'blur', by: 'word', q: q0 });
        chips.forEach((c, i) => { const v = s.k(1, 0.4 + i * 0.4, 1.2 + i * 0.4, E.out3) * (1 - q1); c.p.alpha(v).set(140 - (1 - v) * 40, 330 + i * 92, 560, 72); c.t.show(v, { style: 'fade' }); });
        msg.show(s.k(1, 2.6, 3.8, E.lin), { by: 'word', q: q1 });
        const ph = [s.k(2, 0.6, 1.6, E.lin), s.k(2, 2.6, 3.6, E.lin), s.k(2, 4.6, 5.6, E.lin)];
        cnt.forEach((c, i) => { c.n.show(ph[i], { q: ex }); c.l.show(ph[i], { style: 'fade', q: ex }); });
        quote.show(s.k(2, 5.4, 6.4, E.lin), { by: 'word', q: ex }); quoteS.show(s.k(2, 5.8, 6.4, E.lin), { style: 'fade', q: ex }); cntT.show(s.k(2, 0.2, 1, E.lin), { style: 'fade', q: ex });
        sc.set(0.55);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
