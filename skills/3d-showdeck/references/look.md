# Look: rendering techniques

These are techniques, not scenes. Combine them into new images for each topic.
The numbers are ranges measured on the reference deck (see `quality-bar.md`).

## Image chain
- Render into HalfFloat (HDR) targets. Then: multi-mip bloom with a soft threshold and firefly clamp → exposure →
  AgX or ACES → contrast, saturation, lift/gain → aspect-correct vignette → midtone-weighted grain → ±1/255 dither.
- Ranges: exposure 0.62–1.2, bloom 0.16–0.85, contrast 1.05–1.36, saturation 1.05–1.28, vignette 0.1–0.42,
  grain 0.016–0.035, halation 0.4–0.6. Use chromatic aberration rarely.
- **Animate the grade with story state** (night → dawn as the plan unfolds, colder as stakes rise), not only per scene.

## Depth (at least 3 cues per 3D shot)
- Haze or fog.
- Soft shadows: PCSS, or occluder-height maps for crowds.
- Depth of field: a gather pass, with tilt-shift for miniature scale.
- Reflections: half-resolution mirror.
- Light shafts: quarter-resolution god rays.
- Motion blur: reprojection, or radial or spiral blur for speed and zoom.
- Ambient occlusion where objects touch.

## Matter without model files
- **Props:** primitives and custom BufferGeometry: extrusions, lathes, ribbons, folded paper, terrain.
  Physical materials with clearcoat look premium under a studio environment.
- **Crowds of 10³–10⁶:** InstancedMesh, or positions computed from `gl_InstanceID` in the vertex shader; points for dust and stars.
- **Volumes:** raymarch clouds, water, atmosphere or extruded words when the topic needs them. Bake noise volumes at load.
- **Simple physics:** Verlet chains, analytic toppling, damped strings and pendulums make motion feel real.

## Scale
- Turn a number into something you can fly through at true scale. Interpolate camera height and distance in **log space**
  so the flight feels constant-speed. Keep a human-scale object in shot.
- For large ranges, use a floating origin and a scale-normalized world.

## Camera
- Hermite keys for position, target, field of view (26–76°) and roll.
- Easing: out3/out4 or io3/io4. Use outBack only for UI pops.
- Add handheld drift (a sum of sines), and mouse parallax of 0.02–0.05 rad smoothed with 1−e^(−5dt).

## Text in the image
- Per-glyph quads from a per-block atlas, re-rasterized on resize.
- Reveal styles: masked rise, blur-in, typing, tracking. The next beat drives the exit.
- Numbers are heroes: odometers, counters pinned to objects. Put a source line under every number.
- Sizes on a 1920×1080 grid:

  | Text | Size |
  |---|---|
  | Headlines | 70–112 px |
  | Punchlines | 160–240 px |
  | Captions | 28–36 px |
  | Left margin | 100–130 px |

- Keep text inside x 100–1820 and y 70–1000. Keep the bottom-right corner free for the advance cue.

## Transitions that carry the argument
Design each one for its pair of scenes:
- The outgoing frame becomes something in the next world: a screen, a page, a card, a reflection.
  Map it with a homography onto the target's corners (`portal`).
- The frame is physically transformed: folded, torn (the tear becomes the next layout's divider), washed, collapsed into a line, shattered.
- The camera passes through something: a rack focus through bokeh, a cloud bank, the inside of an object.
- Let each scene report its anchors (screen corners and positions of its key object), so the handoff lands exactly.
- Length 1.9–3.4 s. Pressing next during a transition speeds it up rather than cutting it.

## Look-up during design
For each scene, write one line:

> object → operation per beat → depth cues → grade change → transition out

If two scenes have the same line, one of them needs a new idea.
