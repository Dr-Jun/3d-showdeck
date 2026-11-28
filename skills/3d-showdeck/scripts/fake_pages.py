"""Anonymous stand-in first pages (no text): python3 -I fake_pages.py <outdir>"""
import random, sys, pathlib
from PIL import Image, ImageDraw, ImageFilter
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
W, H = 880, 1214
ACC = ['#2b4c9b', '#8a2b3c', '#1f6f6a', '#5a3f8f', '#b0602a', '#24507a', '#7a2f62', '#2f6d3a', '#3d3d7a', '#8c4b1f', '#1d5f8a', '#6a3a2a']
KIND = ['thesis', 'paper', 'paper', 'paper', 'patent', 'patent', 'paper', 'paper', 'paper', 'paper', 'paper', 'paper']
INK = (60, 64, 78)
def lines(d, R, x0, x1, y0, y1, step=17, h=6, light=False):
    y = y0
    while y < y1:
        w = x1 - x0 if R.random() > 0.12 else int((x1 - x0) * R.uniform(0.35, 0.8))
        d.rounded_rectangle([x0, y, x0 + w, y + h], radius=2, fill=(150, 154, 166) if light else (112, 116, 130)); y += step
        if R.random() < 0.06: y += step
SPEC = [(f'p{i + 1:02d}', k, ACC[i], 100 + i) for i, k in enumerate(KIND)] + [('p00', 'thesis', '#6b4a2b', 99)]
for name, kind, acc, seed in SPEC:
    R = random.Random(seed)
    im = Image.new('RGB', (W, H), (250, 248, 243)); d = ImageDraw.Draw(im)
    if kind == 'thesis':
        d.rectangle([60, 60, W - 60, H - 60], outline=acc, width=4)
        d.ellipse([W / 2 - 70, 170, W / 2 + 70, 310], outline=acc, width=6)
        for k, (w, h) in enumerate([(560, 22), (480, 22), (380, 22)]): d.rounded_rectangle([W / 2 - w / 2, 400 + k * 52, W / 2 + w / 2, 400 + k * 52 + h], radius=6, fill=INK)
        for k, w in enumerate([300, 240]): d.rounded_rectangle([W / 2 - w / 2, 720 + k * 40, W / 2 + w / 2, 732 + k * 40], radius=4, fill=(130, 134, 148))
        for k, w in enumerate([340, 260, 200]): d.rounded_rectangle([W / 2 - w / 2, 960 + k * 36, W / 2 + w / 2, 970 + k * 36], radius=4, fill=(130, 134, 148))
    elif kind == 'patent':
        d.rectangle([50, 50, W - 50, 92], fill=acc)
        for col in (0, 1):
            x0 = 60 + col * 400; lines(d, R, x0, x0 + 360, 130, 330, step=20, h=7)
        d.line([60, 350, W - 60, 350], fill=(120, 124, 136), width=2)
        lines(d, R, 60, W - 60, 380, 560, step=18)
        bx = [180, 600, W - 180, 1120]; d.rectangle(bx, outline=(90, 94, 110), width=3)
        for k in range(5):
            y = 640 + k * 90; d.rectangle([240 + (k % 2) * 160, y, 420 + (k % 2) * 160, y + 54], outline=acc, width=3)
            if k: d.line([330 + ((k - 1) % 2) * 160, y - 36, 330 + (k % 2) * 160, y], fill=acc, width=3)
    else:
        d.rectangle([0, 0, W, 64], fill=acc)
        d.rounded_rectangle([50, 22, 260, 42], radius=4, fill=(235, 236, 244))
        for k, w in enumerate([R.randint(640, 760), R.randint(420, 640)]): d.rounded_rectangle([50, 110 + k * 46, 50 + w, 136 + k * 46], radius=6, fill=INK)
        lines(d, R, 50, 50 + R.randint(560, 720), 220, 260, step=16, h=7, light=True)
        d.rectangle([50, 280, W - 50, 470], fill=(238, 238, 236)); lines(d, R, 70, W - 70, 300, 455, step=16, h=6)
        cw = (W - 130) // 2
        fig = R.choice([0, 1]); fy0 = R.randint(520, 760)
        for col in (0, 1):
            x0 = 50 + col * (cw + 30)
            if col == fig:
                lines(d, R, x0, x0 + cw, 500, fy0 - 20, step=17)
                d.rectangle([x0, fy0, x0 + cw, fy0 + 280], fill=(242, 242, 246), outline=(170, 172, 184), width=2)
                pts = [(x0 + 20 + k * (cw - 40) / 9, fy0 + 240 - R.uniform(20, 200)) for k in range(10)]
                d.line(pts, fill=acc, width=4)
                for p in pts: d.ellipse([p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6], fill=acc)
                lines(d, R, x0, x0 + cw, fy0 + 300, H - 60, step=17)
            else:
                lines(d, R, x0, x0 + cw, 500, H - 60, step=17)
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(out / f'{name}.jpg', quality=88)
print('wrote', len(SPEC))
