// A Stage is one scene's world: a 3D scene + camera, a 2D overlay in 1920x1080 logical space,
// and the film look it is graded with. Everything lands in the shared HDR buffer.
import * as THREE from 'three';
import { Shape } from './shapes.js';
import { clamp, lerp, damp } from './util.js';

const _v = new THREE.Vector3(), _o = {};

export class Stage {
  constructor(ctx, { fov = 32, near = .1, far = 600, post = {}, clear = 0x000000 } = {}) {
    this.ctx = ctx; this.scene = new THREE.Scene(); this.ui = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(fov, 16 / 9, near, far);
    this.fov = fov; this.post = { ...post }; this.clear = clear;
    this.blocks = []; this.shapes = [];
    this.eye = new THREE.Vector3(0, 0, 10); this.look = new THREE.Vector3(); this.roll = 0; this.parallax = .25;
  }
  text(str, o = {}) {
    const b = this.ctx.type.block(str, o);
    this.blocks.push(b);
    (o.world ? o.parent || this.scene : o.parent || this.ui).add(b.mesh);
    return b;
  }
  shape(o = {}) {
    const s = new Shape(o);
    this.shapes.push(s);
    (o.world ? o.parent || this.scene : o.parent || this.ui).add(s.mesh);
    return s;
  }
  // Point the camera; a little mouse parallax keeps the world feeling physical.
  aim(s) {
    const c = this.camera, m = s ? s.mouse : { x: 0, y: 0 };
    c.position.copy(this.eye);
    const d = this.eye.distanceTo(this.look) * this.parallax * .08;
    c.position.x += m.x * d; c.position.y += -m.y * d * .6;
    c.up.set(Math.sin(this.roll), Math.cos(this.roll), 0);
    c.lookAt(this.look);
  }
  // world position -> logical overlay coordinates
  project(p, out = {}) {
    const v = this.ctx.view; _v.copy(p).project(this.camera);
    out.x = ((_v.x * .5 + .5) * v.W - v.x0) / v.scale; out.y = ((-_v.y * .5 + .5) * v.H - v.y0) / v.scale; out.behind = _v.z > 1;
    return out;
  }
  // update camera matrices (call from update() before project(); render() calls it again)
  prep(s) {
    const { gfx } = this.ctx, c = this.camera;
    c.aspect = gfx.aspect;
    c.fov = gfx.aspect < 16 / 9 ? 2 * Math.atan(Math.tan(this.fov * Math.PI / 360) * (16 / 9) / gfx.aspect) * 180 / Math.PI : this.fov;
    c.updateProjectionMatrix();
    this.aim(s); c.updateMatrixWorld(true);
  }
  // pin an overlay block/shape to a world position
  pin(obj, p, dx = 0, dy = 0) { const q = this.project(p, _o); obj.x = q.x + dx; obj.y = q.y + dy; obj.hidden = q.behind; return q; }
  render(out, s) {
    const { gfx, view } = this.ctx;
    this.prep(s);
    for (const b of this.blocks) b.sync();
    for (const sh of this.shapes) sh.sync(s.t);
    gfx.draw(this.scene, this.camera, gfx.hdr, { clear: this.clear });
    gfx.draw(this.ui, view.cam, gfx.hdr, { clear: null });
    gfx.post(gfx.hdr, out, { ...this.post, time: s.t });
  }
}

// Smoothly-damped camera path helper: feed it keyframes per beat and it eases between them.
export class Rig {
  constructor(stage, keys) { this.stage = stage; this.keys = keys; this.e = new THREE.Vector3(); this.l = new THREE.Vector3(); this.init = false; }
  // keys: [{eye:[x,y,z], look:[x,y,z], fov?, roll?}] indexed by beat; w = eased weights of each beat (0..1)
  update(s, { drift = .0, rate = 2.2 } = {}) {
    const K = this.keys; let ex = K[0].eye[0], ey = K[0].eye[1], ez = K[0].eye[2], lx = K[0].look[0], ly = K[0].look[1], lz = K[0].look[2], fov = K[0].fov ?? this.stage.fov, roll = K[0].roll ?? 0;
    for (let i = 1; i < K.length; i++) {
      const w = s.e(i); if (w <= 0) continue; const k = K[i];
      ex = lerp(ex, k.eye[0], w); ey = lerp(ey, k.eye[1], w); ez = lerp(ez, k.eye[2], w);
      lx = lerp(lx, k.look[0], w); ly = lerp(ly, k.look[1], w); lz = lerp(lz, k.look[2], w);
      fov = lerp(fov, k.fov ?? fov, w); roll = lerp(roll, k.roll ?? 0, w);
    }
    if (drift) { ex += Math.sin(s.t * .21) * drift; ey += Math.sin(s.t * .17 + 1.3) * drift * .6; }
    this.stage.eye.set(ex, ey, ez); this.stage.look.set(lx, ly, lz); this.stage.fov = fov; this.stage.roll = roll;
  }
}
