"""Icono de la app: la P de Panel, con un medidor en la panza. Tres tintas planas.
Escribe public/icons/app-180.png y app-512.png y los iconos de Android. Uso: python icono.py (necesita Pillow)."""
from PIL import Image, ImageDraw
import math, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
NARANJA, TINTA, HUESO = (255, 90, 31, 255), (23, 18, 14, 255), (246, 234, 211, 255)
L, S = 1024, 4                                  # lienzo y sobremuestreo
CX, CY, R, r, X, PIE = 544, 428, 256, 150, 262, 846  # panza y esfera son concéntricas

def dibujar(fondo, escala=1.0):
    im = Image.new('RGBA', (L * S, L * S), fondo); d = ImageDraw.Draw(im)
    f = lambda v: (L / 2 + (v - L / 2) * escala) * S
    caja = lambda x0, y0, x1, y1: (f(x0), f(y0), f(x1), f(y1))
    disco = lambda radio, color: d.ellipse(caja(CX - radio, CY - radio, CX + radio, CY + radio), fill=color)
    d.rectangle(caja(X, CY - R, CX, CY + R), fill=TINTA)
    d.rectangle(caja(X, CY, X + R - r + 44, PIE), fill=TINTA)
    disco(R, TINTA); disco(r, HUESO); disco(39, TINTA)
    a = math.radians(48); s, c = math.sin(a), -math.cos(a); m = 25; k = r + 20  # la aguja se funde con el aro
    d.polygon([(f(CX + u * s - v * c), f(CY + u * c + v * s)) for u, v in ((0, -m), (k, -m), (k, m), (0, m))], fill=TINTA)
    return im

def guardar(im, lado, ruta, alfa=False):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    im.resize((lado, lado), Image.LANCZOS).convert('RGBA' if alfa else 'RGB').save(ruta, optimize=True)

lleno = dibujar(NARANJA)
guardar(lleno, 180, 'public/icons/app-180.png')
guardar(lleno, 512, 'public/icons/app-512.png')
guardar(lleno, 192, 'android/res/mipmap-xxxhdpi/icono.png')
# Android 8 o posterior recorta el icono a su forma: la P va más pequeña, dentro de la zona segura, y el fondo aparte.
guardar(dibujar((0, 0, 0, 0), .62), 432, 'android/res/mipmap-xxxhdpi/icono_frente.png', alfa=True)
