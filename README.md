<div align="center">

# ✦ 3D Showdeck ✦

### A Claude skill for presentations that play like a film — on any topic, in one HTML file.

Real-time 3D, custom shaders, per-glyph typography, transitions that carry the argument, a synthesized score.<br>
No slides. No video files. No internet. **Double-click and present.**

<br>

[![Claude Skill](https://img.shields.io/badge/Claude-Skill-ff7ab8?style=for-the-badge&labelColor=0a0e1c)](skills/3d-showdeck/SKILL.md)
[![Quality bar](https://img.shields.io/badge/Quality_bar-22_items-ffd27a?style=for-the-badge&labelColor=0a0e1c)](skills/3d-showdeck/references/quality-bar.md)
[![Example runs](https://img.shields.io/badge/▶_Example_runs-4_decks-7aa2ff?style=for-the-badge&labelColor=0a0e1c)](https://awesomejun.github.io/3d-showdeck/demo/)

![Built with Claude Fable 5.2](https://img.shields.io/badge/built_with-Claude_Fable_5.2-d97757?style=flat-square&labelColor=1a1a1a)
![Built with Claude Opus 5.5](https://img.shields.io/badge/built_with-Claude_Opus_5.5-d97757?style=flat-square&labelColor=1a1a1a)
![WebGL 2](https://img.shields.io/badge/WebGL-2.0-990000?style=flat-square&labelColor=1a1a1a)
![single file](https://img.shields.io/badge/output-1_HTML_file-6ff0c2?style=flat-square&labelColor=1a1a1a)
![offline](https://img.shields.io/badge/network-0_requests-5ad1ff?style=flat-square&labelColor=1a1a1a)
![license](https://img.shields.io/badge/license-MIT-b28cff?style=flat-square&labelColor=1a1a1a)

**English** · [한국어](README.ko.md)

[Goal](#-the-goal) · [Method](#-the-method) · [Quality bar](#-the-quality-bar) · [Example runs](#-example-runs) · [Inside](#-whats-inside) · [Use it](#-use-it)

<br>

<img src="docs/media/hero.webp" width="49%" alt="Example run 1: particles gather into a title, a DNA helix becomes a neural network">
<img src="docs/media/opus/anim-title.webp" width="49%" alt="Example run 2: a thread of light writes 2030 above a sea of clouds">

<sub>Two example runs of the skill. Every frame is rendered live in WebGL 2.</sub>

</div>

---

## 🎯 The goal

Give the skill a topic and its material: a career plan, a product launch, a research result, a lecture or a pitch.
It produces a keynote that reaches the level of a **benchmark single-file WebGL presentation** that we took apart in a real browser.
That benchmark has:
- 13 scenes and 43 beats;
- about 312 custom shaders and zero model files;
- transitions that turn each image into the next idea;
- a synthesized score;
- zero network requests.

It is a **method, not a template.** There are no scenes to copy. Every deck's story, 3D world, objects, transitions and sound are designed from its own topic.

## 🧭 The method

```mermaid
flowchart LR
  A[🔬 Study a reference<br/>set the bar] --> B[📚 Facts<br/>with sources]
  B --> C[💡 Message → physical idea<br/>one object, one operation per beat]
  C --> D[📝 Story table<br/>pacing · transitions · bookend]
  D --> E{🚦 Originality gate}
  E -- looks like an earlier deck --> C
  E --> F[🛠️ Build scenes from scratch<br/>on a rendering library]
  F --> G[🔍 Verify every beat<br/>0 requests · 0 errors]
  G --> H[📏 Score the 22 items]
  H -- gaps --> F
  H --> I[🔒 Public edition · 🌐 translation]
```

1. **Study the reference and set the bar.** Capture every beat in a browser and read how it renders, animates and sounds. Take the techniques, never the content.
2. **Facts first.** Every number on screen has a source.
3. **Turn each message into a physical idea:** a quantity at true scale, one object per scene, one operation per beat. The topic's own medium (its documents, parts, interface) becomes the recurring material.
4. **Story table:** a surprise in the first minute, one hero beat per scene, purpose-built transitions, and an ending that returns to the opening.
5. **Originality gate:** if a scene could be swapped into another deck unchanged, redesign it.
6. **Build every scene from scratch** on a rendering library, and add the effects the libraries still lack.
7. **Verify every beat**, then **score the 22 items** and report what fails.

## 📏 The quality bar

[`quality-bar.md`](skills/3d-showdeck/references/quality-bar.md) lists 22 checkable items in five groups, for example:

| Group | Examples |
|---|---|
| Story | 8–15 scenes of 2–4 beats · a 9–14 s hero beat per scene · a surprise within 60 s · ≥ 70 % purpose-built transitions · the ending returns to the opening |
| Typography | per-glyph reveal, re-rasterized on resize · headlines 70–112 px, punchlines 160–240 px · ≤ 12 headline words · a source under every number |
| Image | HDR → bloom → AgX/ACES → grade → grain → dither · grade driven by the story · ≥ 3 depth cues per shot · procedural 3D only · log-space scale flights |
| Motion & sound | keyed camera with field of view and roll · scrubbable beats · synthesized score in one key, hits tied to events |
| Presenter | notes and notes window, overview, deep links, advance cue · full warm-up · ≤ 16.7 ms median frame · resolution ladder |

It also has a gap table: what the bundled libraries already do and what a new deck still has to build.

## 🎬 Example runs

These are records of earlier runs. The same brief (an anonymized research-career keynote) was given to two models.
They are shown as evidence, not as templates. They fall short of the 22-item bar in several places; see the gap table.

| | Run 1 · Claude Fable 5.2 | Run 2 · Claude Opus 5.5 |
|---|:---:|:---:|
| 🇺🇸 English | [**▶ Play**](https://awesomejun.github.io/3d-showdeck/demo/fable/vision2030.en.html) | [**▶ Play**](https://awesomejun.github.io/3d-showdeck/demo/opus/vision2030.en.html) |
| 🇰🇷 한국어 | [**▶ 보기**](https://awesomejun.github.io/3d-showdeck/demo/fable/vision2030.ko.html) | [**▶ 보기**](https://awesomejun.github.io/3d-showdeck/demo/opus/vision2030.ko.html) |
| World | particle galaxy, gold trophy, 3D book, robot lab, dawn road | one cloud sea crossed by a thread of light |
| Size | 10 scenes · 38 beats | 8 scenes · 31 beats |

**Controls:** `→` / click = next · `←` = back · `F` full screen · `M` sound · `N` notes · `P` notes window · `O` overview · `A` autoplay · `H` help.
A small `●●○ Next ›` appears when a beat has finished.

<details>
<summary><b>Run 1 scenes</b></summary>
<img src="docs/media/scenes.en.jpg" width="100%" alt="Run 1, all scenes">
</details>

<details>
<summary><b>Run 2 scenes and transitions</b></summary>

<table>
<tr>
<td width="50%" align="center"><img src="docs/media/opus/transition-shatter.webp" alt="shatter transition"><br><b>shatter</b> · the frame cracks into Voronoi glass</td>
<td width="50%" align="center"><img src="docs/media/opus/transition-portal.webp" alt="portal transition"><br><b>portal</b> · the frame becomes a card in the next world</td>
</tr>
<tr>
<td align="center"><img src="docs/media/opus/transition-page.webp" alt="page transition"><br><b>page</b> · a page curls away</td>
<td align="center"><img src="docs/media/opus/transition-thread.webp" alt="thread transition"><br><b>thread</b> · a line of light burns the frame away</td>
</tr>
</table>

<img src="docs/media/opus/contact-sheet.en.jpg" width="100%" alt="Run 2, every beat and transition midpoint">
</details>

## 📦 What's inside

```text
skills/3d-showdeck/              ← the skill (copy this folder)
├── SKILL.md                     goal, 10-step method, originality gate, scoring
├── references/
│   ├── quality-bar.md           the target: 22 items, method, gap table
│   ├── storyboard.md            facts → physical ideas → story table → script
│   ├── look.md                  rendering techniques: image chain, depth, scale, camera, text, transitions
│   ├── readability.md · verify.md · public-release.md
│   └── stage-kit.md · stage-kit-audio.md · world-kit.md     library APIs
├── engines/                     rendering libraries, no scenes
│   ├── stage-kit/               Node build · particles, PBR props, 13 transitions, presenter UI, procedural audio
│   └── world-kit/               Python build · HDR world, homography portal, shatter, page curl, full verifier
└── scripts/                     privacy_scan.py · fake_pages.py

examples/                        ← outside the skill: sources of the two example runs (for reading only)
demo/                            built example decks
```

## 🚀 Use it

```bash
git clone https://github.com/awesomejun/3d-showdeck.git
cp -R 3d-showdeck/skills/3d-showdeck ~/.claude/skills/      # Claude Code: personal skills
```

Then ask Claude, for example: *"Make a 3D showdeck about our product launch from these notes."*
Claude will first propose physical ideas and a story table for your topic, and build after you approve them.

<details>
<summary><b>Build by hand</b></summary>

```bash
# stage-kit
cd skills/3d-showdeck/engines/stage-kit && npm install && python3 -m pip install fonttools brotli
cp -R new-deck ~/my-deck            # boot file + empty scene list; write your scenes in ~/my-deck/scenes
node build.mjs ~/my-deck ~/my-deck/dist/deck.html

# world-kit
cd skills/3d-showdeck/engines/world-kit && pip install fonttools brotli playwright pillow && python3 -m playwright install chromium
cp -R new-deck ~/my-deck2
python3 -I tools/build.py ~/my-deck2 0.1.0
python3 -I tools/verify.py ~/my-deck2/build/*_v0.1.0.html ~/my-deck2/verify/0.1.0
```

Fonts (Paperlogy, Nanum; SIL OFL) are not in the repository. See each library's `fonts/README.md` or `vendor/fonts/README.md`.
</details>

## 🔒 About the example content

Both example decks are anonymized. Names, institutions, applications, job plans and family plans were removed or replaced,
and every document page and cover is a generated sample, not a real document.

## 📜 License & credits

- Code: [MIT](LICENSE). three.js is MIT, and the fonts embedded in the demos are SIL OFL 1.1. See [NOTICE.md](NOTICE.md).
- Example run 1 and `stage-kit`: **Claude Fable 5.2**.
- Example run 2 and `world-kit`: **Claude Opus 5.5**.
- Skill method, quality-bar analysis and this repository: Claude Opus 5.5.
