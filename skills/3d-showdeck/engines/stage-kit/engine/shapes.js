// Vector shapes (rounded panels, arcs, capsule lines, discs) drawn as SDF quads inside the HDR pipeline.
import * as THREE from 'three';
import { hex } from './util.js';
import { SDF, HASH } from './glsl.js';

const VERT = `precision highp float; in vec3 position; uniform mat4 projectionMatrix, modelViewMatrix; uniform vec2 uSize; uniform float uFlip,uUnit,uPad; out vec2 vP;
void main(){ vec2 p = position.xy*(uSize+uPad*2.); vP=p; p*=uUnit; gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x, uFlip>.5?-p.y:p.y, 0., 1.); }`;
const FRAG = `precision highp float; in vec2 vP; out vec4 o;
uniform vec2 uSize; uniform float uRadius,uKind,uBorder,uAlpha,uGlow,uGlowR,uGain,uArc0,uArc1,uThick,uTime,uShine,uDash;
uniform vec4 uFill,uFill2,uStroke;
${SDF}${HASH}
vec3 lin(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045,c)); }
void main(){
  float d;
  if(uKind<.5) d=sdRound2(vP,uSize*.5,uRadius);
  else if(uKind<1.5){
    float R=uSize.x*.5-uThick*.5; float r=length(vP); float a=atan(vP.x,-vP.y); if(a<0.) a+=6.2831853;
    if(uArc1-uArc0>6.2831) d=abs(r-R)-uThick*.5;
    else if(a>=uArc0&&a<=uArc1) d=abs(r-R)-uThick*.5;
    else { vec2 e0=vec2(sin(uArc0),-cos(uArc0))*R, e1=vec2(sin(uArc1),-cos(uArc1))*R; d=min(length(vP-e0),length(vP-e1))-uThick*.5; }
    if(uArc1<=uArc0+1e-4) d=1e4;
  }
  else if(uKind<2.5) d=sdSeg2(vP,vec2(-uSize.x*.5+uSize.y*.5,0.),vec2(uSize.x*.5-uSize.y*.5,0.))-uSize.y*.5;
  else d=length(vP)-uSize.x*.5;
  float aa=max(fwidth(d)*.75,1e-4);
  float fill=smoothstep(aa,-aa,d);
  float t=clamp(vP.y/max(uSize.y,1.)+.5,0.,1.);
  vec4 f=mix(uFill,uFill2,t);
  vec3 col=lin(f.rgb)*uGain; float al=f.a*fill;
  if(uShine>0.){ float sh=smoothstep(.9,-.6,(vP.x/uSize.x+vP.y/uSize.y)+.2); col+=uShine*sh*.12*fill; }
  if(uDash>0.&&uKind>1.5&&uKind<2.5){ float m=step(.5,fract((vP.x-uTime*uDash*2.)/uDash)); al*=m; }
  vec4 c=vec4(col*al,al);
  if(uBorder>0.){ float bd=smoothstep(aa,-aa,abs(d+uBorder*.5)-uBorder*.5); float sh=uShine>0.? mix(.25,1.,smoothstep(.8,-.8,(vP.x/uSize.x+vP.y/uSize.y))) : 1.; float ba=bd*uStroke.a*sh; c=c*(1.-ba)+vec4(lin(uStroke.rgb)*uGain*ba,ba); }
  if(uGlow>0.){ float g=exp(-max(d,0.)/uGlowR)*uGlow*(1.-fill*.999); c+=vec4(lin(uStroke.rgb)*g,g*.0); }
  o=c*uAlpha;
}`;
const PLANE = new THREE.PlaneGeometry(1, 1);
const v4 = (c, a = 1) => { const h = hex(c); return new THREE.Vector4(h[0], h[1], h[2], a); };

export class Shape {
  // kind: 'rect' | 'arc' | 'line' | 'disc'
  constructor(o = {}) {
    this.o = { kind: 'rect', x: 0, y: 0, w: 100, h: 100, radius: 16, fill: '#ffffff', fillAlpha: 1, fill2: null, fill2Alpha: null, stroke: '#ffffff', strokeAlpha: 1, border: 0, glow: 0, glowR: 24, gain: 1, thick: 8, arc0: 0, arc1: Math.PI * 2, shine: 0, dash: 0, world: false, unit: .01, depthTest: false, ...o };
    const k = { rect: 0, arc: 1, line: 2, disc: 3 }[this.o.kind];
    const q = this.o;
    this.mat = new THREE.RawShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, glslVersion: THREE.GLSL3, transparent: true, depthTest: q.depthTest, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        uSize: { value: new THREE.Vector2(q.w, q.h) }, uRadius: { value: q.radius }, uKind: { value: k }, uBorder: { value: q.border }, uAlpha: { value: 1 }, uGlow: { value: q.glow }, uGlowR: { value: q.glowR }, uGain: { value: q.gain },
        uArc0: { value: q.arc0 }, uArc1: { value: q.arc1 }, uThick: { value: q.thick }, uTime: { value: 0 }, uShine: { value: q.shine }, uDash: { value: q.dash },
        uFill: { value: v4(q.fill, q.fillAlpha) }, uFill2: { value: v4(q.fill2 || q.fill, q.fill2Alpha ?? q.fillAlpha) }, uStroke: { value: v4(q.stroke, q.strokeAlpha) },
        uFlip: { value: q.world ? 1 : 0 }, uUnit: { value: q.world ? q.unit : 1 }, uPad: { value: q.glow > 0 ? q.glowR * 4 : 2 },
      },
    });
    this.u = this.mat.uniforms;
    this.mesh = new THREE.Mesh(PLANE, this.mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = q.order ?? 5;
    this.x = q.x; this.y = q.y; this.alpha = 1; this.scale = 1; this.rotation = 0; this.w = q.w; this.h = q.h;
  }
  // line helper: place a capsule between two points (overlay coordinates)
  span(x1, y1, x2, y2, thick) { const dx = x2 - x1, dy = y2 - y1; this.x = (x1 + x2) / 2; this.y = (y1 + y2) / 2; this.w = Math.hypot(dx, dy) + (thick ?? this.h); if (thick) this.h = thick; this.rotation = Math.atan2(dy, dx); return this; }
  sync(time = 0) {
    const m = this.mesh;
    m.visible = !this.hidden && this.alpha > .002;
    if (!m.visible) return;
    this.u.uSize.value.set(this.w, this.h); this.u.uAlpha.value = this.alpha; this.u.uTime.value = time;
    if (!this.o.world) { m.position.set(this.x, this.y, 0); m.scale.setScalar(this.scale); m.rotation.z = this.rotation; }
  }
}
