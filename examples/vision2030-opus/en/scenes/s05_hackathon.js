// 5. Hackathon: a crystal protein on a dark stage; a gold ligand docks while the agent pipeline lights up; then first place.
import * as THREE from 'three';
import { stage, T, scrim, E, clamp, lerp } from '@engine/scene.js';
import { makeEnv, crystal, makeParticles, orb } from '@engine/world/world.js';
import { rng, lin } from '@engine/engine/util.js';

function backbone(R) {
  const pts = []; let p = new THREE.Vector3(-3, -2, 0); let dir = new THREE.Vector3(1, 0.3, 0.2).normalize();
  for (let seg = 0; seg < 9; seg++) {
    if (seg % 2 === 0) { // helix
      const n = 14 + Math.floor(R() * 10), ax = dir.clone(), u = new THREE.Vector3().crossVectors(ax, new THREE.Vector3(0, 1, 0.3)).normalize(), v = new THREE.Vector3().crossVectors(ax, u);
      for (let i = 0; i < n; i++) { const a = i * 1.75; pts.push(p.clone().addScaledVector(u, Math.cos(a) * 0.55).addScaledVector(v, Math.sin(a) * 0.55).addScaledVector(ax, i * 0.17)); }
      p.addScaledVector(ax, n * 0.17);
    } else { // loop: wander back toward the centre
      for (let i = 0; i < 6; i++) { dir.add(new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(1.2)).addScaledVector(p, -0.06).normalize(); p = p.clone().addScaledVector(dir, 0.75); pts.push(p.clone()); }
    }
  }
  const c = new THREE.Vector3(); pts.forEach((q) => c.add(q)); c.divideScalar(pts.length); pts.forEach((q) => q.sub(c));
  return pts;
}

export default {
  id: 'hackathon', title: 'AI agent hackathon', enterWith: 'shatter',
  beats: [{ dur: 5, hold: 2.5 }, { dur: 7, hold: 3 }, { dur: 4.5, hold: 3 }, { dur: 5.5, hold: 3 }, { dur: 6, hold: 3.5 }],
  notes: [
    'The second is an AI agent hackathon. On a team of five, I was responsible for the drug-candidate discovery module, the command-line tool and module integration.',
    'The discovery module predicts structure from a protein sequence, then computes how and how strongly a drug candidate binds. A critic stage sends back any conclusion that goes beyond the evidence.',
    'We took first place in the final.',
    'On the demo target, the predicted structure was within 1.0 ångström of the experimental structure, redocking error was 0.71 ångström, and the affinity rank correlation was 0.767.',
    'The whole pipeline is wrapped in one command-line tool. Agents and researchers run it with the same commands, and results come back with evidence IDs. I want to extend this to AI drug discovery and automated-lab research.',
  ],
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 34, near: 0.1, far: 400, clear: 0x020309, look: { tone: 'aces', exposure: 1.05, bloom: 0.8, threshold: 1.0, contrast: 1.1, saturation: 1.12, vignette: 0.42, halation: 0.45, grain: 0.035, ca: 0.003 } });
    const { scene, cam, ov } = st;
    const env = makeEnv(ctx.gfx, { top: '#0d1640', bottom: '#020308', horizon: '#3a4a9a', lights: [[[0.2, 1, 0.3], '#d8e4ff', 12, 0.4], [[-1, 0.2, 0.1], '#55e0ff', 6, 0.5], [[1, 0.1, -0.4], '#b06bff', 6, 0.5], [[0, -0.3, 1], '#ffd59a', 3, 0.5]] });
    scene.environment = env;
    const bg = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uG: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 vD; uniform float uG; void main(){ vec3 d=normalize(vD); vec3 c=mix(vec3(.004,.006,.018),vec3(.02,.03,.09),smoothstep(-.3,.7,d.y)); c+=vec3(.9,.6,.25)*uG*.25*exp(-pow(length(d.xy-vec2(0.,.15)),2.)*3.); gl_FragColor=vec4(c,1.); }' }));
    scene.add(bg);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshPhysicalMaterial({ color: 0x05070f, roughness: 0.18, metalness: 0.4, clearcoat: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -4.2; scene.add(floor);
    const R = rng(3);
    const curve = new THREE.CatmullRomCurve3(backbone(R), false, 'catmullrom', 0.5);
    const prot = new THREE.Group(); scene.add(prot);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 900, 0.24, 14, false), crystal(env, { tint: '#9ad8ff', att: 2.2, irid: 0.6, dispersion: 0.8 })); prot.add(tube);
    const inner = new THREE.Mesh(new THREE.TubeGeometry(curve, 900, 0.05, 6, false), new THREE.MeshBasicMaterial({ color: new THREE.Color(...lin('#7fd6ff')).multiplyScalar(2.2) })); prot.add(inner);
    // binding pocket on the surface, and a gold ligand that docks
    const pocket = curve.getPointAt(0.55).clone().multiplyScalar(1.15);
    const lig = new THREE.Group(); const gold = new THREE.MeshStandardMaterial({ color: 0xffc66b, emissive: 0xffa640, emissiveIntensity: 2.4, roughness: 0.25, metalness: 0.7 });
    const S = new THREE.SphereGeometry(0.13, 20, 14), C = new THREE.CylinderGeometry(0.03, 0.03, 1, 8); const la = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; la.push(new THREE.Vector3(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0)); } la.push(new THREE.Vector3(0.75, 0.3, 0.1), new THREE.Vector3(1.1, 0.0, 0.2), new THREE.Vector3(-0.75, -0.3, -0.1));
    la.forEach((p) => { const m = new THREE.Mesh(S, gold); m.position.copy(p); lig.add(m); });
    const link = (a, b) => { const m = new THREE.Mesh(C, gold); const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); lig.add(m); };
    for (let i = 0; i < 6; i++) link(la[i], la[(i + 1) % 6]); link(la[0], la[6]); link(la[6], la[7]); link(la[3], la[8]);
    scene.add(lig);
    const pk = orb({ color: '#ffd59a', size: 2.2, intensity: 4 }); scene.add(pk.mesh);
    const lights = [new THREE.PointLight(0x66ddff, 30, 30), new THREE.PointLight(0xb070ff, 30, 30)]; lights[0].position.set(-6, 3, 4); lights[1].position.set(6, -1, -3); scene.add(...lights);
    const confetti = makeParticles({ count: 1400, box: [26, 18, 18], center: [0, 2, 0], size: [0.04, 0.16], color: '#ffd27a', color2: '#fff4dc', intensity: 6, drift: [0, 1.6, 0], twinkle: 1 });
    confetti.U.uA.value = 0; scene.add(confetti.mesh);
    const motes = makeParticles({ count: 500, box: [40, 20, 40], center: [0, 2, 0], size: [0.02, 0.06], color: '#9fd8ff', color2: '#c7a6ff', intensity: 2.5, drift: [0, 0.2, 0] });
    scene.add(motes.mesh);
    const sc = scrim(ctx, { mode: 'b', strength: 0.6 }); const sc2 = scrim(ctx, { mode: 'full', strength: 0 }); st.post = (rt) => { sc2.draw(rt); sc.draw(rt); };
    // text
    const kick = T(ctx, 'Award', 'kicker', { x: 140, y: 120, color: '#9fe3ff' });
    const h1 = T(ctx, '2026 AI Agent Hackathon', 'h2', { x: 140, y: 740, size: 66 });
    const h2 = T(ctx, 'Structure-based drug discovery AI agent (team project)', 'body', { x: 144, y: 840, size: 30, color: '#dfe8ff' });
    const h3 = T(ctx, 'Team of 5  ·  Role: discovery module · CLI development · module integration', 'small', { x: 144, y: 896, color: '#9fe3ff' });
    const STEPS = [['MSA-Search', 'Sequence alignment'], ['OpenFold3', 'Structure prediction'], ['DiffDock', 'Binding pose'], ['Boltz-2', 'Binding affinity'], ['Critic', 'Evidence review']];
    const W = 300, G = 44, X0 = (1920 - (W * 5 + G * 4)) / 2, Y0 = 820;
    const chips = STEPS.map(([a, b], i) => { const x = X0 + i * (W + G); const p = new ctx.Panel({ x, y: Y0, w: W, h: 116, r: 22, color: '#0c1640', alpha: 0, fill: 0.55, stroke: '#7fd6ff', strokeW: 1.6, glow: 0, glowColor: '#7fd6ff', glowR: 26 }); const t1 = T(ctx, a, 'h3', { x: x + W / 2, y: Y0 + 22, size: 34, align: 'center' }); const t2 = T(ctx, b, 'small', { x: x + W / 2, y: Y0 + 72, size: 24, align: 'center', color: '#a9dcff' }); ov.add(p, t1, t2); return { p, t1, t2, x }; });
    const arrows = STEPS.slice(1).map((_, i) => { const x = X0 + (i + 1) * (W + G) - G + 6; const s = new ctx.Stroke([[x, Y0 + 58], [x + G - 12, Y0 + 58]], { width: 3, color: '#7fd6ff' }); ov.add(s.mesh); return s; });
    const pipeT = T(ctx, 'Discovery module: from protein sequence to binding affinity', 'h3', { x: 960, y: 700, size: 40, align: 'center' });
    const win = T(ctx, '1st', 'num', { x: 960, y: 470, size: 260, align: 'center', valign: 'middle', color: '#ffd58a' });
    const winS = T(ctx, '2026 AI Agent Hackathon · final', 'body', { x: 960, y: 660, size: 32, align: 'center', color: '#fff1d6' });
    const M = [['1.0 Å', 'OpenFold3 structure error\n(CA RMSD)'], ['0.71 Å', 'DiffDock redocking error'], ['ρ 0.767', 'Boltz-2 affinity rank correlation']];
    const mets = M.map(([a, b], i) => ({ a: T(ctx, a, 'num', { x: 260 + i * 520, y: 560, size: 92 }), b: T(ctx, b, 'body', { x: 264 + i * 520, y: 680, size: 28, color: '#cfe6ff', leading: 1.45 }) }));
    const metT = T(ctx, 'Discovery module validation · one demo target', 'small', { x: 264, y: 480, color: '#9fe3ff' });
    const lever = T(ctx, 'Next: AI drug discovery · automated labs · AI agents for research', 'h3', { x: 960, y: 930, size: 34, align: 'center', color: '#ffe0b0' });
    // CLI terminal mock-up (tool name anonymised)
    const TX = 330, TY = 300, TW = 1260, TH = 470;
    const term = new ctx.Panel({ x: TX, y: TY, w: TW, h: TH, r: 18, color: '#060a18', color2: '#0b1430', fill: 0.92, stroke: '#7fd6ff', strokeW: 1.2, strokeA: 0.45, alpha: 0, shadow: 0.5 });
    const dots = ['#ff6b6b', '#ffd27a', '#7ff0a8'].map((c, i) => new ctx.Panel({ x: TX + 26 + i * 26, y: TY + 22, w: 14, h: 14, r: 7, color: c, alpha: 0 }));
    const termT = T(ctx, 'Research CLI (tool name anonymized)', 'small', { x: TX + TW / 2, y: TY + 16, size: 20, align: 'center', color: '#8fa3c8', shadow: 0 });
    const TL = [
      ['$ agent', '#ffffff'], ['  Interactive CLI · plain-language request or /discover <target> · approval before run', '#9fb4d8'],
      ['$ agent discover <target>', '#ffffff'], ['  MSA-Search → OpenFold3 → DiffDock → Boltz-2 → 3-stage critic', '#7fd6ff'], ['  Output: JSON + evidence IDs', '#9fb4d8'],
      ['$ agent --help', '#ffffff'], ['  9 subcommands', '#9fb4d8'],
    ];
    const termL = TL.map(([t, c], i) => ctx.text(t, { x: TX + 44, y: TY + 70 + i * 52, size: 28, weight: t.startsWith('$') ? 600 : 500, color: c, shadow: 0 }));
    const cliT = T(ctx, 'Research CLI: agents and researchers run the pipeline with the same commands', 'h3', { x: 960, y: 200, size: 34, align: 'center' });
    ov.add(term, ...dots, termT, ...termL, cliT);
    const demoLink = { place() {} }; // public edition: no external links
    const cliLink = { place() {} };
    ov.add(kick, h1, h2, h3, pipeT, win, winS, metT, lever, ...mets.flatMap((m) => [m.a, m.b]));
    const tmp = new THREE.Vector3(), from = new THREE.Vector3(6, 5, 3);
    return {
      update(s) {
        const dock = s.k(1, 0.5, 6.5, E.io3); const glory = s.k(2, 0, 1.2, E.out3); const ex = clamp(s.exit * 2);
        prot.rotation.y = s.t * 0.12; prot.rotation.x = Math.sin(s.t * 0.2) * 0.12;
        prot.updateMatrixWorld(); tmp.copy(pocket).applyMatrix4(prot.matrixWorld);
        lig.position.lerpVectors(from, tmp, dock); lig.rotation.set(s.t * 0.7 * (1 - dock), s.t * 0.5 * (1 - dock) + dock * 1.2, 0); lig.scale.setScalar(lerp(1.4, 1, dock));
        pk.mesh.position.copy(tmp); pk.U.uI.value = 2 + 10 * clamp(dock * 1.3 - 0.3) + 6 * glory;
        confetti.U.uA.value = s.k(2, 0, 0.8, E.lin) * (1 - s.k(3, 0, 2, E.lin)) * (1 - ex); confetti.U.uT.value = s.t; motes.U.uT.value = s.t;
        bg.material.uniforms.uG.value = glory * (1 - s.k(3, 0, 2, E.lin));
        const orbit = s.t * 0.05 + (1 - s.enter) * 0.8;
        const dist = lerp(lerp(lerp(13, 9.5, s.k(1, 0, 6, E.io2)), 15, glory), 19, s.k(3, 0, 3, E.io2));
        cam.position.set(Math.sin(orbit) * dist + s.mouse.x * 0.8, lerp(2.2, 3.2, glory) + s.mouse.y * 0.5, Math.cos(orbit) * dist);
        cam.lookAt(0, lerp(lerp(0.4, -0.6, s.k(1, 0, 3, E.io2)), 1.5, glory), 0);
        const q0 = Math.max(s.k(1, 0, 0.7, E.lin), ex), q1 = Math.max(s.k(2, 0, 0.5, E.lin), ex), q2 = Math.max(s.k(3, 0, 0.6, E.lin), ex), q3 = Math.max(s.k(4, 0, 0.6, E.lin), ex);
        kick.show(s.k(0, 0.2, 1.2, E.lin), { style: 'fade', q: ex });
        h1.show(s.k(0, 0.6, 2, E.lin), { q: q0, stagger: 0.5 }); h2.show(s.k(0, 1.4, 2.6, E.lin), { style: 'blur', by: 'word', q: q0 }); h3.show(s.k(0, 2.2, 3.2, E.lin), { style: 'fade', q: q0 });
        pipeT.show(s.k(1, 0.3, 1.4, E.lin), { by: 'word', q: q1 });
        chips.forEach((c, i) => { const on = s.k(1, 0.8 + i * 1.0, 1.4 + i * 1.0, E.out3) * (1 - q1); const lit = s.k(1, 1.2 + i * 1.0, 1.9 + i * 1.0, E.lin); c.p.alpha(on).set(c.x, Y0 + (1 - on) * 30, W, 116); c.p.opt({ glow: lit * 0.9, strokeA: 0.4 + 0.6 * lit }); c.t1.show(on, { style: 'fade' }); c.t2.show(on, { style: 'fade' }); });
        arrows.forEach((a, i) => { const v = s.k(1, 1.6 + i * 1.0, 2.1 + i * 1.0, E.io2) * (1 - q1); a.draw(v).alpha(v > 0 ? 1 : 0); });
        win.show(s.k(2, 0.1, 0.9, E.lin), { style: 'drop', q: q2, stagger: 0.3 }); winS.show(s.k(2, 0.8, 2, E.lin), { style: 'blur', by: 'word', q: q2 });
        s.once('win', s.beat === 2 && s.at(2) > 0.15, () => ctx.sfx('win'));
        metT.show(s.k(3, 0.2, 1.2, E.lin), { style: 'fade', q: q3 });
        mets.forEach((m, i) => { m.a.show(s.k(3, 0.5 + i * 0.5, 1.5 + i * 0.5, E.lin), { q: q3 }); m.b.show(s.k(3, 0.9 + i * 0.5, 1.9 + i * 0.5, E.lin), { style: 'fade', q: q3 }); });
        const tv = s.k(4, 0.2, 1.0, E.out3) * (1 - ex); term.alpha(tv).set(TX, TY + (1 - tv) * 30, TW, TH); dots.forEach((d) => d.alpha(tv)); termT.show(tv, { style: 'fade' });
        termL.forEach((t, i) => t.show(s.k(4, 0.8 + i * 0.45, 1.3 + i * 0.45, E.lin), { style: 'type', stagger: 0.9, q: ex }));
        cliT.show(s.k(4, 0.3, 1.4, E.lin), { by: 'word', q: ex }); lever.show(s.k(4, 4.0, 5.2, E.lin), { by: 'word', q: ex });
        demoLink.place(960, 968, s.k(1, 5.2, 6.2, E.lin) * (1 - q1));
        cliLink.place(960, 800, s.k(4, 3.6, 4.6, E.lin) * (1 - ex));
        sc.set(0.5 + 0.2 * s.p[3]); sc2.set(0.28 * s.k(2, 0, 1, E.lin) + 0.3 * s.k(3, 0, 1, E.lin) + 0.15 * s.k(4, 0, 1, E.lin));
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
