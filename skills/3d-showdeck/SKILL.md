---
name: 3d-showdeck
description: Turn any topic and its source material into a cinematic, real-time 3D presentation in ONE offline HTML file, at the quality of a benchmark single-file WebGL keynote. The bar includes 22 checkable items, custom shaders, transitions that carry the argument, per-glyph typography, a synthesized score and presenter tools. The story, world, objects, transitions and sound are designed from the topic, never reused from earlier decks. Use when someone asks for a "3D HTML deck", a "showreel-style presentation", a "keynote that looks like a film", or wants a reference deck's level applied to a new subject.
---

# 3D Showdeck

**Goal:** on any topic, reach the level of the reference deck described in `references/quality-bar.md`.
That deck is a single 5 MB offline HTML with 13 scenes, about 312 custom shaders, zero model files, and
transitions that turn each image into the next idea.

This skill is a **method** for getting there. It is not a template:
- `engines/` contains rendering libraries with **no scenes in them**.
- The Vision 2030 decks in the repository's `examples/` folder are records of earlier runs. They fall short of the bar in several places (see the gap table).
  Never start from them, copy them, or rebuild them with new words.

## Workflow

### 1. Study the reference and set the bar
Read `references/quality-bar.md`: the 22 items, the method, and what separates that level.
If the user brings another reference, analyze it the same way before designing:
- run it in a browser;
- capture every beat;
- read how it renders, animates text, transitions and makes sound.

Write down three things: the techniques to adopt, the bar to beat, and what does not fit the topic.
Take the techniques. Never take the reference's subject, metaphors, scene order or wording.

### 2. Facts first
Keep a fact sheet: claim → value → source → verified?
- Where sources disagree, ask with a default in brackets.
- Nothing unverified goes on screen.

→ `references/storyboard.md`

### 3. Turn each message into a physical idea
For every claim, write:
- the **physical quantity** it becomes (at true scale, with a human-scale reference);
- the **one object** of its scene;
- the **one operation per beat** that makes the argument (grow, multiply, cut, zoom, split, reveal).

Also decide:
- the topic's **recurring material**: its own medium, such as its documents, parts or interface;
- the **surprise** in the first 60 s;
- the **bookend**: how the ending returns to the opening.

### 4. Story table
Write one row per beat: scene → beat → what moves → on-screen words (≤ 12) → spoken notes → transition into the next scene.
- **Pacing:** 8–15 scenes of 2–4 beats. Normal beats take 4–7 s, with one 9–14 s hero beat per scene. Alternate heavy and light scenes.
- **Transitions:** at least 70 % are purpose-built, turning the outgoing image into the incoming metaphor.
- **Wording:** plain words on screen, no metaphors in text. Spoken moments get visuals only.

### 5. Originality gate
Redesign before writing code if either of these is true:
- the plan resembles the reference or an example: same metaphors, same objects, same scene order, same transitions;
- a scene could be swapped into another topic's deck unchanged.

Show the user the story table and a one-line visual concept per scene. Get an OK, unless the user said to go ahead.

### 6. Build the scenes from scratch
1. Create a new deck folder outside the skill. It holds only the boot file and an empty scene list from the chosen engine's `new-deck/`.
2. Write each scene, prop, shader and transition for this topic.
3. Add what the engines lack (see the gap table in `quality-bar.md`): depth of field, motion blur, raymarched volumes,
   log-space scale flights, anchored handoffs, a story-driven grade. A new deck should close gaps, not inherit them.

Choose an engine for its rendering features:

| | `engines/stage-kit` | `engines/world-kit` |
|---|---|---|
| Rendering | stage per scene, particles up to ~60k, PBR props, god rays, reflective floor | HDR world target, instanced cloud sea, glass/crystal materials, per-glyph text atlases |
| Transitions | 13 shader transitions | 8, including a homography portal, shatter and page curl |
| Build / check | `node build.mjs <deck-dir> out.html` · `tools/shoot.mjs` | `python3 -I tools/build.py <deck-dir> <ver>` · `tools/verify.py` (every beat + transition midpoint) |
| API | `references/stage-kit.md`, `stage-kit-audio.md` | `references/world-kit.md` |

Every change gets a new version number. Never overwrite a released file.

### 7. Verify every beat
Capture every beat and every transition midpoint in a real browser, and look at each capture.
The run passes with zero requests and zero console or shader errors.
Measure the median frame time per scene (≤ 16.7 ms at 1080p).
→ `references/verify.md`, `references/readability.md`

### 8. Score against the bar
Go through the 22 items in `quality-bar.md` one by one. Report the score, each failing item and the reason.
Do not report "done" with an unexamined item.

### 9. Iterate with the owner
Each round of comments is a new version. Check these before the owner has to ask:
- plain words instead of metaphors;
- real artefacts instead of drawn ones;
- exact dates and periods;
- no text in spoken scenes;
- music that matches the mood;
- an advance cue.

### 10. Publish and translate (if asked)
- **Public edition:** a separate anonymized build. Run `scripts/privacy_scan.py` on the HTML and on the source.
  Applying somewhere, or a job move, is private. → `references/public-release.md`
- **Translation:** map whole strings with a script that fails on leftovers. Re-check every capture.

## Files

| Path | What it is |
|---|---|
| `references/quality-bar.md` | **the target:** 22 items, the method behind them, what separates this level, and the gap table for our engines |
| `references/storyboard.md` | facts → physical ideas → story table → script |
| `references/look.md` | rendering techniques and how to invent new ones |
| `references/readability.md`, `verify.md`, `public-release.md` | checks |
| `references/stage-kit.md`, `stage-kit-audio.md`, `world-kit.md` | engine APIs |
| `engines/stage-kit/`, `engines/world-kit/` | rendering libraries (no scenes); `new-deck/` = boot file + empty scene list |
| `scripts/privacy_scan.py`, `scripts/fake_pages.py` | public-edition tools |
