# stage-kit API

A library: it has no scenes. A deck is a folder anywhere on disk that imports it as `@engine/…`;
build with `node build.mjs <deck-dir> out.html`. Start from `new-deck/` (boot file + empty scene list).

## Deck layout
```
<deck-dir>/
  deck.json          { "title": "…", "lang": "en" | "ko", "loader": "TEXT ON LOADING SCREEN" }
  main.js            boot (from new-deck/)
  assets/*.jpg|png   inlined as data URLs → import { PAPERS } from '../gen/assets.js' (key = file name)
  scenes/index.js    export const scenes = [ … ]  (play order)
  scenes/*.js        your own helpers and procedural props for this topic (write them for the deck)
  scenes/sNN_*.js    one scene per file
```

## Scene contract
```js
export default {
  id: 'launch',               // unique; used in URL hash (#launch-2) and overview
  title: 'Launch day',        // shown in overview / notes
  sound: 'triumph',           // music bed (references/audio.md)
  mood: 'bright',             // free tag
  enterWith: 'glitch',        // transition INTO this scene (see list below)
  beats: [{ dur: 3.2 }, { dur: 3.4, hold: 4, delay: .3 }],  // one per click. hold = auto-play wait
  notes: ['spoken text for beat 1', 'beat 2'],
  create(ctx) {               // build once; return update/render
    const st = new Stage(ctx, { fov: 30, post: { bloom: 1.05, threshold: .85, vignette: .5, grain: .04, ca: .4, rays: .5 } });
    // … build 3D + overlay …
    return {
      update(s) { /* animate from s */ },
      render(out, s) { st.render(out, s); },
    };
  },
};
```

### Beat state `s`
| | |
|---|---|
| `s.t` | seconds since scene entered |
| `s.beat` | current beat index |
| `s.k(i, a, b, ease?)` | 0→1 eased over seconds `a..b` of beat `i` (reverses when going back) |
| `s.e(i, ease?)` | 0→1 eased over the whole beat `i` |
| `s.at(i)` | seconds into beat `i` |
| `s.on(i)` | beat `i` reached |
| `s.mouse` | {x,y} −1..1 for parallax |

Write every animation as a function of these values — never accumulate state — so going back and
jumping (`#scene-3`) always render correctly.

## Stage
- `st.scene` 3D scene, `st.ui` overlay (1920×1080 logical px, letterboxed to any aspect).
- `st.eye`, `st.look` camera vectors; `st.prep(s)` before projecting; `Rig` eases between per-beat keyframes.
- `st.text(str, o)` GPU text block. Options: `x y size font color align valign leading tracking maxWidth accent accentFont gain world`.
  Fonts: `light regular medium semi bold extra black pen brush serif serifBold serifExtra`.
  `{{word}}` renders in the accent color. Animate with `.p` (reveal 0→1), `.alpha`, `.x/.y`, `.scale`; `.reveal({stagger, rise, blur})`.
- `st.shape({ kind: 'rect'|'arc'|'line'|'disc', x, y, w, h, radius, fill, fillAlpha, fill2, stroke, border, glow, order })`.
- `st.pin(obj, worldVec3, dx, dy)` keeps an overlay item glued to a 3D point.

## FX (`engine/fx.js`)
| | |
|---|---|
| `new Sky({top, mid, bot, horizon, sun, stars, fog …})` | gradient sky dome with stars and sun |
| `floor({color, grid, gridAmt, fade, sheen, y})` | reflective grid floor |
| `dust(n, {box, color, size, gain})` | floating motes |
| `glow(color, size, gain)` | additive sprite; `.setGain()` |
| `tube(points, {radius, color, gain, pulses})` | glowing path; `.u.uProg` draw-on, `.u.uTime` pulses |
| `new Particles(n, o)` | morphing point cloud: `define(name, gen.x())`, `chain([a,b,c],[p1,p2])`, `tick(s, gfx, st)` |
| `gen.sphere/cloud/helix/network/heart/ring/galaxy/fromArray` | particle shapes |
| `sampleCanvas(draw, {w,h,count})` | turn any canvas drawing (text!) into particle targets |
| `makeEnv(gfx, 'studio'|'night')`, `lights(scene, …)`, `pbr()`, `emissive()` | lighting and materials |

## Transitions (`enterWith`)
`fade iris flip liquid burn warp helix page glitch dawn blackout split wells`

## Dev hooks (open with `?dev`)
`window.__shot(id, beat, secs)` renders a scene at a time deterministically; `window.__sheet([...])` makes
a contact sheet; `#id-beat` in the URL jumps directly.
