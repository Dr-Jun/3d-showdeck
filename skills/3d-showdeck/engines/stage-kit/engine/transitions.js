// GPU transitions. Each one takes the finished picture of the outgoing scene (tA) and the incoming
// scene (tB) and joins them physically: lenses, tiles, pages, fire, light.
import { HASH, NOISE } from './glsl.js';

const HEAD = `uniform sampler2D tA,tB; uniform float uP; ${HASH}${NOISE}
#define PI 3.14159265
float ss(float t){ return t*t*(3.-2.*t); }
`;
const make = (dur, body, extra = {}) => ({
  dur,
  create(ctx) {
    const pass = ctx.gfx.pass(HEAD + body, { tA: null, tB: null, uP: 0, ...extra });
    return { render({ A, B, p, out, time }) { pass.u.tA.value = A.texture; pass.u.tB.value = B.texture; pass.u.uP.value = p; pass.u.uTime.value = time; pass.render(out); } };
  },
});

export const transitions = {
  fade: make(.9, `void main(){ float e=ss(uP); vec2 c=vUv-.5; vec3 a=texture(tA,.5+c*(1.-.035*e)).rgb; vec3 b=texture(tB,.5+c*(1.+.035*(1.-e))).rgb; o=vec4(mix(a,b,e),1.); }`),

  // a lens opens in the middle of the old world and the new one is already inside it
  iris: make(1.5, `void main(){ float asp=uRes.x/uRes.y; vec2 c=(vUv-.5)*vec2(asp,1.); float r=length(c); float e=ss(uP);
    float R=pow(uP,1.7)*1.25; float edge=R-r; float w=.1*(1.-uP)+.015; float rim=smoothstep(w,0.,abs(edge));
    vec2 dir=c/max(r,1e-4); vec2 off=dir*rim*.07*sign(edge)/vec2(asp,1.);
    vec3 a=texture(tA,vUv+off*1.6+(vUv-.5)*e*.12).rgb; float z=mix(1.4,1.,e); vec2 ub=.5+(vUv-.5)/z-off;
    vec3 b=vec3(texture(tB,ub+off*.35).r,texture(tB,ub).g,texture(tB,ub-off*.35).b);
    float m=smoothstep(-.004,.004,edge); vec3 col=mix(a*(1.-.5*e),b,m); col+=vec3(.55,.72,1.)*rim*rim*1.1*(1.-uP)*step(.002,uP);
    o=vec4(col,1.); }`),

  // a wall of tiles turns over, each in its own time
  flip: make(1.7, `void main(){ float asp=uRes.x/uRes.y; vec2 n=vec2(16.,floor(16./asp+.5)); vec2 g=vUv*n; vec2 id=floor(g); vec2 f=fract(g)-.5;
    float d=(id.x/n.x)*.55+(1.-id.y/n.y)*.3+hash12(id)*.15; float t=clamp((uP*1.8-d)/.8,0.,1.); t=ss(t);
    float ang=t*PI, c=cos(ang), s=sin(ang); float k=.7;
    float v=f.y/(c-f.y*s*k+1e-5); float u=f.x*(1.+v*s*k);
    vec3 col=vec3(0.012,0.014,0.02);
    if(abs(v)<.49&&abs(u)<.49){ bool front=c>0.; vec2 uv=(id+.5+vec2(u,front?v:-v))/n; vec3 tx=front?texture(tA,uv).rgb:texture(tB,uv).rgb;
      float sh=mix(1.,.28,abs(s)); float spec=pow(max(0.,1.-abs(abs(s)-.75)*4.),3.)*.25*(.5+v); col=tx*sh+spec*vec3(.8,.9,1.)*abs(s); }
    o=vec4(col,1.); }`),

  // the picture loses its footing and flows into the next one
  liquid: make(1.6, `void main(){ float e=uP; float asp=uRes.x/uRes.y; vec3 q=vec3(vUv*vec2(asp,1.)*2.6,uTime*.2);
    vec2 n=vec2(fbm(q),fbm(q+vec3(5.2,1.3,2.8)))-.5; vec2 n2=vec2(fbm(q*2.3+vec3(n*2.,0.)),fbm(q*2.3+vec3(1.7,9.2,0.)+vec3(n*2.,0.)))-.5; vec2 w=n+n2*.5;
    vec3 a=texture(tA,vUv+w*e*e*.8).rgb; vec3 b=texture(tB,vUv-w*(1.-e)*(1.-e)*.8).rgb; float th=fbm(q*.7+7.);
    float m=smoothstep(th-.16,th+.16,e*1.4-.2); vec3 col=mix(a,b,m); col+=vec3(.5,.7,1.)*(1.-abs(m*2.-1.))*.18*sin(e*PI);
    o=vec4(col,1.); }`),

  // the old slide burns away from the centre; the next one is behind the paper
  burn: make(1.9, `void main(){ float asp=uRes.x/uRes.y; vec2 p=vUv*vec2(asp,1.); float n=fbm(vec3(p*3.2,1.))*.7+fbm(vec3(p*13.,4.))*.3;
    float d=n*.75+length(vUv-vec2(.5,.45))*.55; float th=uP*1.5-.12; float edge=d-th;
    vec3 a=texture(tA,vUv).rgb,b=texture(tB,vUv).rgb; vec3 col;
    if(edge<0.){ col=b+vec3(1.,.45,.15)*smoothstep(-.06,0.,edge)*.55*(1.-uP); }
    else { a*=mix(1.,.12,smoothstep(.2,0.,edge)); float rim=smoothstep(.07,0.,edge); vec3 em=mix(vec3(1.,.22,.02),vec3(1.,.9,.6),smoothstep(.03,0.,edge))*rim*2.4;
      float sp=step(.985,hash12(floor(p*220.)+floor(uTime*20.)))*smoothstep(.2,0.,edge)*1.5; col=a+em+vec3(1.,.6,.2)*sp; }
    o=vec4(col,1.); }`),

  // jump: both worlds stretch into speed lines around a white-blue flash
  warp: make(1.3, `void main(){ vec2 c=vUv-.5; float e=uP; float k=sin(e*PI); float j=hash12(gl_FragCoord.xy+fract(uTime)*37.);
    vec3 a=vec3(0),b=vec3(0); float zA=1./(1.+e*e*3.), zB=mix(.22,1.,ss(e));
    for(int i=0;i<18;i++){ float f=(float(i)+j)/18.; float s=1.-f*k*.6; a+=texture(tA,.5+c*s*zA).rgb; b+=texture(tB,.5+c*s*zB).rgb; }
    a/=18.; b/=18.; float m=smoothstep(.38,.62,e); vec3 col=mix(a,b,m); float r=length(c);
    col+=vec3(.65,.82,1.)*pow(k,6.)*(.16+.3*smoothstep(.6,0.,r)); o=vec4(col,1.); }`),

  // a double helix sweeps across the frame and rewrites it
  helix: make(1.7, `void main(){ float asp=uRes.x/uRes.y; float e=ss(uP); float x0=mix(-.22,1.22,e); float ph=vUv.y*10.+uTime*3.; float amp=.075;
    float sn=sin(ph), cs=cos(ph); float s1=x0+sn*amp, s2=x0-sn*amp;
    float bend=(smoothstep(amp*2.5,0.,abs(vUv.x-x0)))*.02; vec2 uv=vUv+vec2(bend*sn,0.);
    vec3 a=texture(tA,uv).rgb,b=texture(tB,uv).rgb; float m=smoothstep(.006,-.006,vUv.x-x0-sn*amp*.4*cs);
    vec3 col=mix(a,b,m); float d1=abs(vUv.x-s1)*asp, d2=abs(vUv.x-s2)*asp;
    float g1=.0022/(d1*d1*60.+.0022)*(.55+.45*cs), g2=.0022/(d2*d2*60.+.0022)*(.55-.45*cs);
    float rung=smoothstep(.12,0.,abs(fract(ph/PI*1.5)-.5)-.3)*step(min(s1,s2),vUv.x)*step(vUv.x,max(s1,s2))*.5;
    float vis=step(.001,uP)*step(uP,.999);
    col+=(vec3(.3,.85,1.)*g1*2.2+vec3(1.,.4,.72)*g2*2.2+vec3(1.,.9,.65)*rung*.6)*vis; o=vec4(col,1.); }`),

  // the old slide is a page; it curls away to the left
  page: make(1.6, `vec3 back(vec2 uv){ return mix(vec3(.2,.23,.32),texture(tA,vec2(uv.x,uv.y)).rgb,.3); }
    void main(){ float e=ss(uP); float R=.11; float cx=mix(1.+R*3.3,-R*1.6,e); vec2 uv=vUv; float d=uv.x-cx; vec3 col;
    vec3 B=texture(tB,uv).rgb;
    if(d>R){ float sh=smoothstep(R*3.5,R,d); col=B*(1.-.55*sh*sh); }
    else if(d>0.){ float th=asin(d/R); float x1=cx+R*th, x2=cx+R*(PI-th);
      if(x2<=1.){ col=back(vec2(x2,uv.y))*(.55+.45*cos(th)); col+=pow(max(0.,sin(th)),6.)*.25; }
      else if(x1<=1.){ col=texture(tA,vec2(x1,uv.y)).rgb*(.45+.55*cos(th)); }
      else col=B*(.45+.55*smoothstep(0.,R,d)); }
    else { float x3=cx+R*PI-d; if(x3<=1.){ col=back(vec2(x3,uv.y))*.98; col*=.82+.18*smoothstep(0.,-.12,d); } else { col=texture(tA,uv).rgb; col*=1.-.45*smoothstep(-.1,0.,d)*step(cx+R*PI,1.+.2); } }
    o=vec4(col,1.); }`),

  // signal loss: blocks of the picture switch over one by one
  glitch: make(1.1, `void main(){ float e=uP; float k=sin(e*PI); vec2 uv=vUv; float t=floor(uTime*24.);
    float by=floor(uv.y*mix(7.,34.,hash11(t))); float sh=(hash12(vec2(by,t))-.5)*step(.6,hash12(vec2(by*1.7,t+3.)))*k*.22; uv.x+=sh;
    vec2 blk=floor(vUv*vec2(24.,13.)); float sw=step(hash12(blk*1.37+11.),e*1.2-.1); float ca=.014*k;
    vec3 a=vec3(texture(tA,uv+vec2(ca,0.)).r,texture(tA,uv).g,texture(tA,uv-vec2(ca,0.)).b);
    vec3 b=vec3(texture(tB,uv+vec2(ca,0.)).r,texture(tB,uv).g,texture(tB,uv-vec2(ca,0.)).b);
    vec3 col=mix(a,b,sw); col*=1.-.18*k*step(.5,fract(vUv.y*uRes.y*.25)); col+=vec3(.1,.9,.75)*step(.93,hash12(blk+t))*k*.22;
    o=vec4(col,1.); }`),

  // first light: warmth rises from the horizon and the next scene is what it lights
  dawn: make(2.2, `void main(){ float asp=uRes.x/uRes.y; float e=uP; vec2 c=(vUv-vec2(.5,.36))*vec2(asp,1.); float r=length(c);
    float wave=smoothstep(0.,1.,e*1.9-r*1.05); vec3 a=texture(tA,vUv).rgb,b=texture(tB,vUv).rgb; float g=sin(clamp(e,0.,1.)*PI);
    vec3 light=vec3(1.,.8,.56)*g*1.25*exp(-r*2.4*(1.-e*.55)); vec3 col=mix(a,b,wave); col=1.-(1.-col)*(1.-clamp(light,0.,1.));
    o=vec4(col,1.); }`),

  // lights down, a held breath, lights up
  blackout: make(2.6, `void main(){ float e=uP; float fa=1.-smoothstep(0.,.42,e), fb=smoothstep(.58,1.,e); vec2 c=vUv-.5;
    vec3 a=texture(tA,.5+c*(1.-.03*(1.-fa))).rgb*fa*fa; vec3 b=texture(tB,.5+c*(1.+.03*(1.-fb))).rgb*fb; o=vec4(e<.5?a:b,1.); }`),

  // the frame parts along the horizon
  split: make(1.4, `void main(){ float e=ss(uP); float gap=e*.56; vec2 uv=vUv; float y=uv.y-.5; float sd=sign(y); vec3 col;
    vec3 b=texture(tB,.5+(uv-.5)/mix(1.18,1.,e)).rgb*mix(.25,1.,e);
    if(abs(y)<gap){ col=b*(.35+.65*smoothstep(0.,.1,gap-abs(y))); }
    else { col=texture(tA,vec2(uv.x,uv.y-sd*gap)).rgb; }
    col+=vec3(.6,.78,1.)*smoothstep(.006,0.,abs(abs(y)-gap))*step(.002,uP)*step(uP,.995)*.9; o=vec4(col,1.); }`),

  // wells of a plate fill one after another, from the centre out
  wells: make(1.6, `void main(){ float asp=uRes.x/uRes.y; float N=11.; vec2 p=vUv*vec2(asp,1.)*N; vec2 r=vec2(1.,1.7320508), h=r*.5;
    vec2 a=mod(p,r)-h, b=mod(p-h,r)-h; vec2 gv=dot(a,a)<dot(b,b)?a:b; vec2 id=p-gv; float d=length(gv);
    float dist=length(id/N-vec2(asp*.5,.5)); float t=clamp(uP*2.-dist*1.15-hash12(id)*.18,0.,1.); float R=ss(t)*.64;
    float m=smoothstep(R,R-.035,d); vec3 A=texture(tA,vUv).rgb; vec2 ub=vUv+gv/N*(1.-ss(t))*.25; vec3 B=texture(tB,ub).rgb;
    float rim=smoothstep(.06,0.,abs(d-R))*step(.01,t)*step(t,.97); vec3 col=mix(A*(1.-.3*uP),B,m)+vec3(.35,.8,1.)*rim*.9; o=vec4(col,1.); }`),
};
