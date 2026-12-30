"""Prepara la consola del diseño Superdeportivo a partir de versiones/superdeportivo-original.webp.
1. Borra de la foto los tres hexágonos irregulares y los rellena con fibra. 2. Pinta de negro los cristales de Sonido y Norte.
3. Deja la sombra del botón y de los medidores. 4. Genera marco-hexagono.webp con el metal de la placa del botón: hexágono regular, seis lados iguales.
Uso: python superdeportivo-consola.py (desde cualquier carpeta). Coordenadas en píxeles del escenario de 1180x820."""
import numpy as np, cv2
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
R = Path(__file__).parent; D = R.parent / 'public/disenos'; F = 2304 / 1340
foto = np.asarray(Image.open(R / 'superdeportivo-original.webp').convert('RGB')).astype(np.float32); alto, ancho = foto.shape[:2]
px = lambda p: ((p[0] + 80) * F, (p[1] + 225) * F)
def zona(polis, borde=0):                           # máscara 0..1 de unos polígonos, con el borde difuminado
    m = Image.new('L', (ancho, alto)); g = ImageDraw.Draw(m)
    for p in polis: g.polygon([px(v) for v in p], fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(borde * F)) if borde else m).astype(np.float32) / 255
hexa = lambda cx, cy, a, b, h: [(cx - b, cy - h), (cx + b, cy - h), (cx + a, cy), (cx + b, cy + h), (cx - b, cy + h), (cx - a, cy)]
# 1. Fibra: la luz sale de los alrededores y el dibujo, de la fibra de más abajo
huecos = [hexa(436, 574, 77, 47, 57), hexa(590, 573, 77, 45, 60), hexa(744, 574, 77, 47, 57)]
m = zona(huecos); f8 = foto.clip(0, 255).astype(np.uint8)
luz = cv2.GaussianBlur(cv2.inpaint(cv2.resize(f8, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), (cv2.resize(m, None, fx=.25, fy=.25) > .02).astype(np.uint8), 5, cv2.INPAINT_TELEA), (0, 0), 3)
luz = cv2.resize(luz, (ancho, alto), interpolation=cv2.INTER_CUBIC).astype(np.float32)
dibujo = np.roll(foto - cv2.GaussianBlur(foto, (0, 0), 14), -round(118 * F), 0).clip(-22, 22) * .8
w = zona(huecos, 1.2)[..., None]; sal = foto * (1 - w) + (luz + dibujo) * w
# 2. Cristales negros, con las esquinas redondas del marco
izq = [(140.4, 569.5), (315, 547.5), (341.5, 582), (311, 618.5), (121, 618.5), (110.6, 594)]
m = zona([izq, [(1180 - x, y) for x, y in izq]]); r = round(8 * F); k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
w = cv2.GaussianBlur(cv2.morphologyEx(m, cv2.MORPH_OPEN, k), (0, 0), .9)[..., None]; sal = sal * (1 - w) + np.array([3, 3, 4]) * w
# 3. Sombra de las tres piezas que van encima
s = zona([hexa(436, 580, 64, 32, 56), hexa(744, 580, 64, 32, 56), hexa(590, 581, 61, 33, 62)], 5)[..., None]; sal = sal * (1 - .75 * s)
Image.fromarray(sal.clip(0, 255).astype('uint8')).save(D / 'superdeportivo.webp', quality=90, method=6)
# 4. Marco regular: un doceavo de la placa del botón (de la punta a medio lado) repetido en espejo
A = np.asarray(Image.open(D / 'arranque.webp').convert('RGBA')).astype(np.float32); A[..., :3] *= A[..., 3:] / 255
C, T, M = np.array([253.5, 382.]), np.array([507.5, 382.]), np.array([447.5, 510.])
L = 8; N = 66 * L; a = 64.0                         # L px por px de escenario; a = radio hasta la punta
yy, xx = np.mgrid[-58 * L:58 * L, -N:N] / L; ang = np.arctan2(yy, xx); q = np.abs((ang + np.pi / 6) % (np.pi / 3) - np.pi / 6); d = np.hypot(xx, yy)
u, v = d * np.cos(q), d * np.sin(q); t, mm = np.array([a, 0]), np.array([a * .75, a * .4330127])
g2 = v / mm[1]; g1 = (u - g2 * mm[0]) / a; O = C + g1[..., None] * (T - C) + g2[..., None] * (M - C)
P = cv2.remap(A, O[..., 0].astype(np.float32), O[..., 1].astype(np.float32), cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0)).clip(0, 255)
ap = np.max([np.abs(xx * np.cos(z) + yy * np.sin(z)) for z in np.radians([30, 90, 150])], 0)     # distancia por apotema: iguala los seis lados
P[..., :3] *= (1.12 - .22 * yy / 55)[..., None]     # luz desde arriba
for lim, col in ((45.6, (120, 122, 126)), (44.8, (2, 2, 3))):
    c = ((lim - ap) * L / 2 + .5).clip(0, 1)[..., None]; P = P * (1 - c) + np.array([*col, 255]) * c
al = P[..., 3:].clip(1, 255); P[..., :3] = P[..., :3] * 255 / al
Image.fromarray(P.clip(0, 255).astype('uint8'), 'RGBA').resize((132 * 4, 116 * 4), Image.LANCZOS).save(D / 'marco-hexagono.webp', quality=92, method=6)
