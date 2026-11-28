# Audio

All sound is synthesized at load time (`audio/bank.js` → PADsynth pads, bells, plucks, risers, hits).
No audio files, so the deck stays small and offline.

- Browsers only allow sound after a gesture: the score starts on the first click or key press. `M` mutes.
- Each scene chooses a **bed** with `sound: '<bed>'`. Beats inside the scene change chords / add hits.
- Transitions play their own sweep (mapped in `engine/audio.js`).

| Bed | Feel | Good for |
|---|---|---|
| `opening` | bright strings, shimmer on each beat | title, closing |
| `timeline` | warm pad, gentle rise per beat | career timeline |
| `transform` | strings opening up, riser | pivot, combining strengths |
| `artifact` | warm chords, page sound | book, document |
| `triumph` | win chime + choir on beat 1, bright major after | award, result |
| `process` | ticking pulse, rising chords | loops, workflows |
| `constellation` | sparse glass melody | many items, network |
| `explainer` | calm strings, chime per beat | explaining an idea |
| `outcomes` | choir, bells | results, where people went |
| `road` | wind + rising strings | roadmap |
| `choice` | two-voice pad | options, branches |
| `hush` | near silence, heartbeat | a quiet, serious moment |
| `pledge` | lantern hits per beat | promises, list of commitments |
| `finale` | choir swell, bell | the last emotional beat |

Match the cue to what is on screen: e.g. a win chime lands on the beat where the result appears, not on the beat before.
If a bed's big moment is on the wrong beat, change the beat condition in `audio/audio.js` for that bed.
You cannot hear the result: say so to the user and ask them to listen (sound is off until first gesture).
