# Public release

A personal deck often contains things that must not be published. Make a **separate** public deck folder;
never edit the private one in place.

## Remove or replace
| Kind | Public version |
|---|---|
| names of the speaker, partner, family | "a bio researcher", no names |
| schools, companies, labs, PIs, programs | "University A/B/C", "an antibody drug biotech company", "Lab A–L" |
| journals, paper titles | "Paper 1–5", "Journal paper (in revision)" |
| real document images (papers, patents, covers) | generated sample pages marked "Sample image · not a real document" |
| **plans that reveal current actions** (where they applied, job moves, end dates of the current job, visa/city moves) | remove entirely; turn a roadmap into research goals |
| personal scenes (family, promises, apology, love) | remove; end on a neutral closing |
| grant amounts, award team names, event venues | generic labels |

The fact that someone **is applying** somewhere is itself private: people who know them will infer it.
Also check dates that imply it (e.g. "current job ends 2026.10").

## Check the built file, not just the source
- Korean and other non-ASCII text is stored as `\uXXXX` escapes in the minified bundle. Decode before searching:
  ```python
  import re; s=open('deck.html',encoding='utf8').read()
  d=re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m.group(1),16)),s)
  ```
- Search the decoded text for every name, school, company, city and keyword on your private list.
  Beware substrings (a two-syllable name can appear inside ordinary words).
- Search **source comments** too — they ship in the repo even if the minifier drops them.
- Confirm real images are not embedded (compare base64 prefixes or file hashes).
- Tell the user what identifying signal remains (career stats, year ranges) and let them decide.

## Step by step
1. **Copy, don't branch in place.** New folder, new deck name, so the private and public files can never be confused.
2. **Decide the scope with the owner**, with a recommendation for each item: identifying achievements (generalize or keep),
   applications in progress (remove by default), family and promise scenes (remove), unpublished data (generalize).
3. **Replace identifiers** in on-screen text, speaker notes, `<title>` and `aria-label`.
4. **Swap artefacts** for text-free stand-ins: `python3 -I scripts/fake_pages.py <outdir>`; label them "anonymized sample" on screen.
5. **Remove links** to personal projects; keep the call sites as no-ops so layout code stays intact.
6. **Remove scenes completely** (file, scene list, audio bed, beat count, agenda line, roadmap items, verify target).
7. **Scan.** Write a private terms file (people, schools, employers, labs, PIs, programs, project names, domains, family words,
   e-mail, username) and run until it exits 0:
   ```bash
   python3 -I scripts/privacy_scan.py terms.txt <built.html> <source-dir>
   ```
   Keep `terms.txt` out of the repository; it is itself private.
8. **Re-verify and look** at every capture: removed items often leave a half-empty beat or an empty timeline lane.
9. **Report what stays identifiable** (career years, paper counts, a niche topic) and let the owner decide.
