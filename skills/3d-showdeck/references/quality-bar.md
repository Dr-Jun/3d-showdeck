# Quality bar

The target is the reference deck this skill was benchmarked against: a single offline HTML keynote of about 5 MB.
- 13 scenes, 43 beats, about 6 minutes of motion.
- About 312 custom shaders and zero model files.
- Zero network requests.

We reverse-engineered it in a real browser. Below are the measurable bar it sets and the method behind it.
Use the method, not its content. Never reuse its scenes, metaphors or wording.

Score every new deck against the 22 items before calling it done. In the report, list any item that fails and why.

## The method: how each visual comes from its message
1. **Turn each claim into a physical quantity at true scale**, with a human-scale reference in shot.
   A number becomes something you can fly past, stack, or watch grow.
2. **One object per scene, one operation per beat.** The operation is the argument: grow, multiply, cut, zoom, split, reveal.
3. **Find the recurring material in the topic's own medium.** The reference turns slide parts (pages, selection boxes,
   menus, the page counter) into the props of every scene. Ask what the equivalent is for your topic:
   - a CV: pages and dates;
   - a product: its parts and its UI;
   - a lab: plates, tubes, instruments.
4. **Stage numbers as heroes:** odometers, counters pinned to objects. Put a source line under every number and label speculative visuals "illustration".
5. **Make the sound literal:** a rising tone under growth, a falling scale under collapse, creaks under tension.
6. **Make the transition carry the argument.** Each transition turns the outgoing image into the incoming metaphor.
7. **Bookend:** the ending returns to the opening image. A recap shows the deck's own earlier scenes as live renders.

## Story pacing
- **Acts:** hook (with restraint) → reframe → mechanism and escalation → stakes → return.
- **Scene shape:**
  1. an establishing image with one short statement (≤ 12 words);
  2. escalation by an order of magnitude, a reveal or one operation;
  3. a hero beat with a 2–5-word punchline and the longest hold.
- Alternate heavy and light scenes and change art styles. Each scene runs 14–29 s.
- Restraint is a tool. A plain or quiet opening makes the first big move land.

## The 22 items
Tags: **C** = read from the reference's code; **S** = seen on screen.

**Story**
1. 8–15 scenes of 2–4 beats. Each scene is one visual metaphor, and each beat does one visible thing to it. (C+S)
2. Normal beats animate in 4–7 s, with one 9–14 s hero beat per scene. The first beat after a transition waits 1–3 s. (C)
3. A reversal or self-referential surprise within the first 60 s. (S)
4. The ending returns to the opening, and the recap shows earlier scenes as live renders. (S)
5. At least 70 % of scene changes use a purpose-built transition of 1.9–3.4 s that turns the outgoing image into the incoming metaphor. (C+S)
6. At least 3 art styles, held together by one type system and one recurring UI motif. (S)

**Typography**
7. One display face, one text face and one mono face, on a 1920×1080 grid:
   - headlines 70–112 px;
   - punchlines 160–240 px;
   - captions 28–36 px;
   - left margin 100–130 px. (C+S)
8. At most about 12 headline words on screen. A source under every number, and illustrations labelled. (S)
9. Text animates per glyph, word or line (masked rise, blur-in, typing), and the next beat drives its exit. (C)
10. Text is re-rasterized at device resolution on resize, so it stays sharp at any size. (C)

**Image**
11. A film-style image chain: HDR targets → multi-mip bloom → AgX or ACES → grade → midtone grain → dither, with no banding. (C)
12. The grade changes with story state (sunrise, depth, zoom), not only per scene. (C+S)
13. Every 3D shot has at least 3 depth cues: haze, soft shadows, depth of field, reflections, light shafts, motion blur. (C+S)
14. All 3D is procedural, with zero model files. Crowds of 10³–10⁶ objects are drawn as instances or points. (C)
15. Scale flights interpolate in log space so they feel constant-speed, with a human-scale reference in shot. (C+S)

**Motion and sound**
16. Every camera move is keyframed: position, target, field of view and roll, plus handheld drift and 0.02–0.05 rad of mouse parallax. (C)
17. Every frame is a pure function of state: any moment can be jumped to, Back plays in reverse, and skipping fast-forwards. (C)
18. Sound is synthesized in one key: a bed per scene, a sound per transition, and hits tied to on-screen events. Mute is one key. (C)

**Presenter and robustness**
19. Navigation by keys, click and swipe. Per-beat notes, also in a second window; overview grid; `#scene-beat` links; autoplay; blackout; help; an advance cue. (C+S)
20. The loader compiles and pre-renders every scene beat and every transition, so nothing stutters on an advance. (C+S)
21. Median frame time ≤ 16.7 ms at 1080p, with a resolution ladder of at least 3 steps that steps down and back up by itself. (C+S)
22. One offline file with zero requests and zero errors. A fixed 16:9 layout that letterboxes at any aspect ratio. (C+S)

## What separates this level from a merely well-made 3D deck
1. The medium itself is the material. It is restyled, torn, folded and projected, and it returns at the end.
2. Transitions make the argument and land on the exact screen position of the next scene's object (scenes report anchors and portal corners).
3. You feel the scale: claims become quantities you fly through at true scale.
4. Film-grade image: about 312 custom shaders, a grade driven by the story, raymarched clouds, water or atmosphere where the story needs them.
5. Typography is part of the render. Numbers are heroes, and even the page counter tells the story.
6. The sound mirrors the story, from synthesized beds to event hits.
7. It is built for a live talk: animation you can scrub, notes with stage directions, a full warm-up, and quality that adapts.

## Where our toolkits stand (write what is missing)
| Item | stage-kit | world-kit | If missing, build it in the deck or the kit |
|---|---|---|---|
| Per-glyph text, re-rasterized on resize (9, 10) | ✓ | ✓ | — |
| HDR → bloom → AgX/ACES → grade → grain (11) | ✓ | ✓ | add dither and story-driven grade keys (12) |
| Depth of field, motion blur, SSAO, god rays, reflections (13) | partial (god rays, reflective floor, fog) | partial (haze, halation) | write passes as the shots need them |
| Raymarched volumes: clouds, water, atmosphere (A5 family) | — | instanced cloud puffs | write a raymarch pass when the topic needs one |
| Homography portal into the next world (5, d2) | — | ✓ (`portal`) | port it or write an anchor-based handoff |
| Paper fold, tear, split-flap, line collapse | — | page curl, thread burn | write one transition per metaphor |
| Log-space scale flights (15) | — | — | write the camera path in log space |
| Scrub, reverse and fast-forward (17) | partial | partial | keep every frame a pure function of beat progress |
| Warm-up of every beat and transition (20) | ✓ | ✓ | — |
| Resolution ladder (21) | partial (2 steps down, no step up) | ✓ | add steps and step-up |
| Advance cue, notes window, overview, deep links (19) | ✓ | ✓ | — |

The example runs in `examples/` fall short of this bar in the places marked above. A new deck should close more of the gaps, not inherit them.
