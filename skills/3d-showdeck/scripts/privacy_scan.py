"""Scan built decks and source trees for private strings before publishing.
python3 -I privacy_scan.py <terms.txt> <file-or-dir> [...]
terms.txt: one term per line (names, institutions, project names, URLs, family words ...). Lines starting with # are ignored.
Hangul terms match inside words too, so review each hit: short names can appear inside ordinary words.
Always also flags absolute home paths and e-mail addresses. base64 data URLs are skipped (fonts/images).
Exit code 1 when anything is found."""
import pathlib, re, sys

terms = [t.strip() for t in pathlib.Path(sys.argv[1]).read_text(encoding='utf-8').splitlines() if t.strip() and not t.startswith('#')]
targets = [pathlib.Path(p) for p in sys.argv[2:]]
B64 = re.compile(r'data:[a-z/0-9.+-]+;base64,[A-Za-z0-9+/=]+')
GENERIC = [(re.compile(r'(/Users/|/home/|C:\\\\Users\\\\)[A-Za-z0-9._-]+'), 'home path'),
           (re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'), 'e-mail')]
TEXT = {'.html', '.js', '.mjs', '.css', '.md', '.json', '.py', '.txt', '.yml', '.yaml', '.svg'}
hits = 0
files = [f for t in targets for f in ([t] if t.is_file() else sorted(t.rglob('*'))) if f.is_file() and f.suffix.lower() in TEXT]
for f in files:
    s = B64.sub('DATA', f.read_text(encoding='utf-8', errors='replace'))
    for t in terms:
        # ASCII terms: whole words; case-sensitive when the term has a capital (names), otherwise case-insensitive
        rx = re.compile(r'(?<![A-Za-z0-9])' + re.escape(t) + r'(?![A-Za-z0-9])', 0 if any(c.isupper() for c in t) else re.I) if t.isascii() else re.compile(re.escape(t))
        for m in rx.finditer(s):
            hits += 1; print(f'{f}: term {t!r}: …{s[max(0, m.start() - 40):m.end() + 40]!r}…')
    for rx, label in GENERIC:
        for m in rx.finditer(s):
            if label == 'e-mail' and m.group(0).endswith(('.png', '.jpg', '.js')): continue
            hits += 1; print(f'{f}: {label}: {m.group(0)!r}')
print(f'scanned {len(files)} files, {len(terms)} terms: {hits} hit(s)')
sys.exit(1 if hits else 0)
