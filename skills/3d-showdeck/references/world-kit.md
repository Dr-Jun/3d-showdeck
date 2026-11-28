# world-kit architecture

A library: it has no scenes. UI strings follow the deck language (`lang` in `deck.json`: `ko` or English).

Read this before writing a scene, a transition or a sound.

## Files

| Path | Role |
|---|---|
| `src/main.js`, `src/boot.js` | Entry: loader, font load, WebGL 2 check, warm-up of every scene, presenter UI, hash start |
| `src/engine/deck.js` | Runtime: scenes × beats, timing, navigation, autoplay, transitions, adaptive resolution, warm-up, test hooks |
| `src/engine/gfx.js` | Renderer, render targets, fullscreen passes, HDR post (bloom, AgX/ACES tone mapping, grade, vignette, grain, halation), final present with dither |
| `src/engine/text.js` | GPU typography: each text block rasterizes its glyphs into its own atlas and draws instanced quads (per-glyph move/rotate/blur/colour, soft shadow); `.in3D()` places the same block in world space |
| `src/engine/shapes.js` | Overlay vector shapes as SDF quads in logical 1920×1080 px: `Panel` (rounded rect, gradient, stroke, glow, shadow), `Stroke` (polyline with draw head), `Img` |
| `src/engine/ui.js` | Presenter UI: notes (N), notes window (P), overview grid (O), help (H), toasts, sound pill, advance cue, hash sync |
| `src/engine/links.js` | Inlined image assets (`ctx.tex`) and click-only link buttons (`ctx.link`) |
| `src/world/world.js` | Shared world kit: sky presets, puffy cloud sea, thread of light, particles, environment maps, crystal glass material, glass cards, orbs |
| `src/scene.js` (`@engine/scene.js`) | `stage()` (HDR scene → graded output → crisp overlay), text presets `TY`, `T()`, `scrim()`, `beatMix()` |
| `src/transitions/*.js` | GPU transitions (`fade`, `dip`, `cloud`, `thread`, `page`, `portal`, `shatter`, `dawn`) |
| `src/audio/*.js` | `dsp.js` offline synthesis primitives, `bank.js` every sound rendered at load in time slices, `audio.js` scene beds, transition sounds, mixer |
| `tools/build.py`, `tools/verify.py`, `tools/shot.py` | Single-file build, full browser verification, quick captures |

## Scene contract

```js
export default {
  id: 'roadmap', title: '2026–2030 Roadmap', enterWith: 'cloud',   // transition used when entering this scene
  beats: [{ dur: 5, hold: 2.5 }, { dur: 6.5, hold: 4, delay: 0.5 }],  // dur = animation, hold = autoplay wait after it
  notes: ['speaker note for beat 1', 'speaker note for beat 2'],
  create(ctx) {
    const st = stage(ctx, { sky: 'dawn', fov: 44, look: { tone: 'aces', bloom: 0.45, exposure: 0.82 } });
    const title = T(ctx, 'Heading', 'h2', { x: 140, y: 240 }); st.ov.add(title);
    return {
      async init() { /* await textures */ },
      update(s) { title.show(s.k(0, 0.3, 1.3), { style: 'rise', by: 'word', q: s.exit }); },
      render(rt, s) { st.render(rt, s); },
      // optional: enter(s), exit(s), resize(), portal: { in(s) -> { c: [TL, TR, BR, BL], a, shade } }
    };
  },
};
```

State `s` passed to `update`:

| Field | Meaning |
|---|---|
| `s.beat`, `s.n` | current beat, beat count |
| `s.k(b, a, z, ease)` | eased 0→1 progress of beat `b` between seconds `a` and `z` of that beat |
| `s.p[b]`, `s.at(b)` | raw progress and elapsed seconds of beat `b` |
| `s.enter`, `s.exit` | 0→1 while a transition brings the scene in / takes it out (use `exit` to fade text) |
| `s.t`, `s.dt`, `s.mouse` | time, frame delta, smoothed pointer (parallax) |
| `s.once(key, cond, fn)` | fire a one-shot (e.g. a sound) when `cond` becomes true while moving forward |

Coordinates for overlay text and shapes are logical 1920×1080 px, y down. 3D content lives in the scene's own Three.js scene and camera.

## Rendering pipeline

1. Each scene renders its world into its own MSAA HDR target.
2. `gfx.post` applies that scene's look: bloom, tone mapping (AgX or ACES), contrast/saturation, vignette, grain, chromatic aberration, halation.
3. Overlay text and shapes draw on top, crisp, after grading.
4. A transition receives both finished frames (`A` outgoing, `B` incoming) plus both scene objects, and writes the blend. Transitions are therefore free to fold, burn, shatter or re-project a frame.
5. The final pass only presents (dither, black-screen key).

Performance rules: the deck warms every scene and transition once at load (shader compile and texture upload happen behind the loader), parks scenes more than one step away, and steps resolution down a 100→86→74→62 % ladder when frame time stays high.

## Transition contract

```js
export const name = { dur: 1.6, create(ctx) { return { start() {}, render({ A, B, p, out, a, b, sa, sb, time }) { /* draw into out */ } }; } };
```

Register it in `src/transitions/index.js`, add a case for its name in `transitionSound()` in `audio.js`, and list it in `TRANSITION_SOUNDS`. Pick transitions that continue the deck's visual thread rather than generic wipes; `portal` can land the outgoing frame on a screen inside the next scene when that scene exposes a `portal.in()` hook.

## Audio

- No audio files. `bank.js` renders every instrument and hit into AudioBuffers at load, in small time slices so the loader stays responsive.
- `audio.js` holds named beds (`BEDS[name]`: `init`, `to(beat)`, `step(time)`); a scene picks one with `bed: '<name>'` (default: its id) tuned in just intonation, plus a sound per transition and per beat change. Audio unlocks on the first click or key.

## Build

`python3 -I tools/build.py <deck-dir> <version>` builds a deck that lives anywhere (`deck.json`, `scenes/index.js` exporting `SCENES`, optional `assets/**.jpg`); scenes import the engine as `@engine/…`. Start from `new-deck/`. It collects every character used in `src/` and the deck's scenes, subsets each Paperlogy weight to those glyphs (WOFF2, base64), base64-inlines `<deck-dir>/assets/**.jpg`, bundles `src/main.js` with esbuild (IIFE, minified) with `three` aliased to `vendor/three/three.module.js`, inlines CSS, and writes one HTML. It prints any external `src`/`href` it finds; that list must be empty.
