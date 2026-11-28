# Fonts

The build looks for these files in this folder first, then in the system font folders
(`~/Library/Fonts`, `/Library/Fonts`, `~/.local/share/fonts`, `/usr/share/fonts/truetype`).
Missing fonts are skipped and the browser's system font is used instead.
Only the characters a deck actually uses are embedded (subset with fontTools).

| Key | File | Source | License |
|---|---|---|---|
| sans 300–900 | `Paperlogy-3Light.ttf` … `Paperlogy-9Black.ttf` | `brew install --cask font-paperlogy` or [Sandoll Cloud](https://www.sandollcloud.com/free-font/21071/Paperlogy) | SIL OFL 1.1 |
| pen | `NanumPenScript-Regular.ttf` | [Google Fonts · Nanum Pen Script](https://fonts.google.com/specimen/Nanum+Pen+Script) | SIL OFL 1.1 |
| brush | `NanumBrushScript-Regular.ttf` | [Google Fonts · Nanum Brush Script](https://fonts.google.com/specimen/Nanum+Brush+Script) | SIL OFL 1.1 |
| serif | `NanumMyeongjo-Regular/Bold/ExtraBold.ttf` | [Google Fonts · Nanum Myeongjo](https://fonts.google.com/specimen/Nanum+Myeongjo) | SIL OFL 1.1 |

Font files are not committed to this repository; install them or drop them here.
Subsetting needs `python3 -m pip install fonttools brotli`.
