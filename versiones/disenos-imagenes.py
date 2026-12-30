"""Prepara las imágenes de los diseños del panel: recorta el fondo verde de las generadas con Gemini y las guarda en WebP.
Uso: python -I disenos-imagenes.py <carpeta con las imágenes de Gemini> <carpeta de salida>"""
import glob, os, site, sys
sys.path.append(site.getusersitepackages())
import numpy as np
from PIL import Image

ent, sal = sys.argv[1:3]
RECORTES = {}  # nombre -> (imagen, caja común)

def sin_verde(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    otro = np.maximum(r, b)
    alfa = 1 - np.clip((g - otro - 14) / 120, 0, 1)
    g2 = np.minimum(g, otro + 4)  # quita el reflejo verde de los bordes
    # Los bordes salen mezclados con el fondo: se recupera su color.
    k = np.clip(alfa, .15, 1)[..., None]
    rgb = np.dstack([r, g2, b]) / k
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), alfa * 255]).astype(np.uint8), 'RGBA')

def guarda(im, n, q=84):
    p = os.path.join(sal, n + '.webp'); im.save(p, quality=q, method=6); print(n, im.size, os.path.getsize(p) // 1024, 'KB')

for f in glob.glob(os.path.join(ent, '*.jpeg')):
    im = Image.open(f); i = os.path.basename(f).split('_')[-1][:4]
    fondo = {'ef58': 'superdeportivo', '12de': 'hiperdeportivo', '8c7c': 'pista', 'f007': 'nogal'}.get(i)
    if fondo: guarda(im.convert('RGB'), fondo, 80)
    elif i in ('3742', 'e49e'): RECORTES[i] = sin_verde(im)
# Los once coches de 2026 (coche-<equipo>.png) comparten geometría y encuadre: así los medidores de las ruedas valen para todos.
solido = lambda im: im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()
coches = {os.path.basename(f)[:-4]: sin_verde(Image.open(f)) for f in glob.glob(os.path.join(ent, 'coche-*.png'))}
if coches:
    cajas = [solido(c) for c in coches.values()]
    caja = (min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas))
    for n, c in coches.items(): guarda(c.crop(caja), n, 86)
# Tapa cerrada y abierta comparten encuadre para que el cambio no salte.
cajas = [solido(c) for c in RECORTES.values()]
if RECORTES: caja = (min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas))
if RECORTES:
  for i, n in (('3742', 'arranque'), ('e49e', 'arranque-abierto')):
    c = RECORTES[i].crop(caja); c.thumbnail((520, 640)); guarda(c, n, 88)
