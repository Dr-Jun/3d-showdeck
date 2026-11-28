# Verify

Look at every cut. Code review alone misses overlaps, clipping and empty frames.

## Capture

### stage-kit
```bash
node tools/shoot.mjs dist/deck.html /tmp/shots '[["title",0,3.5],["title",1,3],["now",4,4.5]]' 1920x1080
cat /tmp/shots/errors.txt     # must be "errors: 0"
```
Each entry is `[sceneId, beat, secondsIntoBeat, optionalName]`. Use `secs ≈ dur + 1` to see the finished cut,
smaller values to check mid-animation. `errors.txt` lists console errors, exceptions and any non-`file:`/`data:` request.

### world-kit
```bash
pip install playwright pillow && python3 -m playwright install chromium
python3 -I tools/verify.py <deck-dir>/build/<file>.html verify/<semver>   # exits 1 on any request, console, page or shader error
python3 -I tools/shot.py <deck-dir>/build/<file>.html /tmp/shots <scene>:<beat>:<seconds>   # quick single captures while fixing
```
`verify.py` runs the real boot path (loader, keys N/O/H, arrows, hash navigation, reload at hash), captures every
beat plus the midpoint of every transition, measures GPU time per scene, and writes `contact_sheet.jpg` and `report.json`.

Combine screenshots into contact sheets (PIL, 2×2 or 5×2) to review many cuts per image.

## Checklist
- [ ] every beat of every scene captured; `errors: 0`; no network requests
- [ ] no text overlapping text, 3D objects or the frame edge; nothing important under the bottom-right cue
- [ ] numbers and dates match the fact sheet
- [ ] first and last beat of each scene, and going **back** a beat, look right
- [ ] other aspect ratios (`1440x900`, `2560x1080`) keep text inside the frame
- [ ] translated builds: grep for leftover source-language characters
- [ ] frame time: `?dev` + DevTools performance, aim < 8 ms/frame at 1440p

## Report honestly
Say what you checked (browser, resolution, which cuts) and what you could not (sound, Safari/Firefox,
projector). Ask the user to listen to the sound.
