# Storyboard

The deck is only as good as its story. Write this before any code.

## 1. Facts first
- Read the source material yourself (CV, papers, application packages, product docs). Delegate wide fact-gathering
  to parallel helpers if there are many sources, but ask them for **numbers with their source**.
- Keep a fact sheet: claim → value → source file / URL → verified? Unverified items are shown to the user
  in a "please check" list at the end, never silently put on screen.
- Prefer exact dates (`2023.08`) and counts over adjectives. If the user's own numbers disagree with a
  document (e.g. a CV says August, the user says September), use the user's and mention the difference.

## 2. Arc
Order by what convinces this audience, not by the order of the source.
A strong default, taken from the reference's structure (`quality-bar.md`):

1. **Hook with restraint** — start quiet or plain, then break it within 60 s with a surprise that shows what the deck can do.
2. **Reframe** — the main claim turned into a physical object at true scale.
3. **Mechanism and escalation** — one scene per step of the argument, each an order of magnitude bigger or one operation further.
4. **Stakes** — what happens if it goes right or wrong, made visible.
5. **Return** — the ending comes back to the opening image; a recap shows earlier scenes.

Personal or emotional parts go **after** the plan, so the plan does not sound like an excuse.

## 3. The table
| Scene | Beat | On screen | Spoken (notes) |
|---|---|---|---|
| (scene id) | 1 | (object) → (operation) | (what the speaker says) |

- 2–4 beats per scene; normal beats 4–7 s, one 9–14 s hero beat per scene; the first beat after a transition waits 1–3 s.
- Each beat: one headline (≤ 8 words), up to three short lines, one visual change.
- Notes are full sentences the presenter can read aloud; they become the `notes` array.

## 4. Language rules
- **No metaphors on screen.** "Sales grew 3×", not "sales took off like a rocket". Explicit comparisons that help a
  lay audience ("like a multiple-choice answer sheet") are fine; mark them so the user can veto.
- Never write sentences in the speaker's voice that they did not ask for (feelings, promises). If you add any,
  list them so the user can remove them.
- Leave deliberate blanks where only the speaker can fill in (e.g. a specific apology).
