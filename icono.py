"""Icono de la app: un reloj del salpicadero. Escribe public/icons/app-180.png y app-512.png."""
from PIL import Image, ImageDraw, ImageFilter
import math
N = 2048; C = N / 2
im = Image.new('RGB', (N, N)); d = ImageDraw.Draw(im)
def mez(a, b, t): return tuple(round(x + (y - x) * t) for x, y in zip(a, b))
for y in range(N): d.line((0, y, N, y), fill=mez((42, 100, 150), (15, 45, 73), y / N))
def disco(r, f): d.ellipse((C - r, C - r, C + r, C + r), fill=f)
sombra = Image.new('L', (N, N)); ImageDraw.Draw(sombra).ellipse((C - 800, C - 740, C + 800, C + 860), fill=150)
im.paste((4, 16, 30), mask=sombra.filter(ImageFilter.GaussianBlur(50)))
for i in range(720):  # aro cromado
    t = (math.cos(math.radians(i * 1.5 + 60)) + 1) / 2
    d.pieslice((C - 800, C - 800, C + 800, C + 800), i / 2, i / 2 + .8, fill=mez((92, 98, 102), (246, 248, 248), t))
disco(706, (5, 6, 7)); disco(694, (22, 25, 27))
def p(r, a): a = math.radians(a); return C + r * math.sin(a), C - r * math.cos(a)
d.arc((C - 660, C - 660, C + 660, C + 660), -8, 22, fill=(201, 138, 26), width=52); d.arc((C - 660, C - 660, C + 660, C + 660), 22, 45, fill=(216, 48, 28), width=52)
for i in range(11): d.line((*p(660, -135 + 27 * i), *p(530, -135 + 27 * i)), fill=(240, 235, 220), width=30)
a = 48; x, y = p(1, a); nx, ny = p(1, a + 90); v = lambda r, w: (C + r * (x - C) + w * (nx - C), C + r * (y - C) + w * (ny - C))
d.polygon([v(620, 0), v(0, 44), v(-150, 30), v(-150, -30), v(0, -44)], fill=(244, 83, 42))
disco(104, (60, 66, 70)); disco(80, (18, 20, 22))
for t in (180, 512): im.resize((t, t), Image.LANCZOS).save(f'public/icons/app-{t}.png')
