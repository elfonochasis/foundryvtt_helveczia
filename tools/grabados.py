"""Saca de los grabados de Callot (CC0, Cleveland Museum of Art) las piezas de tinta con transparencia de assets/.
Uso: python3 tools/grabados.py <carpeta con vang.jpg, tent.jpg y fair.jpg>"""
import sys
import numpy as np
from PIL import Image, ImageFilter

origen = sys.argv[1]
AZUL, ROJO, NEGRO = (18, 58, 99), (166, 27, 38), (26, 23, 18)


def tinta(archivo, caja, ancho, color, bordes, salida, fuerza=1.0):
    im = Image.open(f"{origen}/{archivo}").convert("L")
    w, h = im.size
    im = im.crop(tuple(int(v * d) for v, d in zip(caja, (w, h, w, h))))
    papel = np.asarray(im.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(60)), float)
    a = np.clip((0.90 - np.asarray(im, float) / papel) / 0.62 * fuerza, 0, 1)
    m = Image.fromarray((a * 255).astype("uint8"))
    m = m.resize((ancho, round(ancho * m.height / m.width)), Image.LANCZOS)
    a = np.asarray(m, float) / 255
    H, W = a.shape
    x, y = np.linspace(0, 1, W)[None, :], np.linspace(0, 1, H)[:, None]
    izq, arr, der, aba = bordes
    f = np.ones_like(a)
    for t, v in ((izq, x), (der, 1 - x), (arr, y), (aba, 1 - y)):
        if t:
            f = f * np.clip(v / t, 0, 1) ** 1.3
    rgba = np.zeros((H, W, 4), "uint8")
    rgba[..., :3] = color
    rgba[..., 3] = (a * f * 255).astype("uint8")
    Image.fromarray(rgba).save(f"assets/{salida}.webp", quality=72, method=6, alpha_quality=80)


tinta("tent.jpg", (.135, .018, .83, .37), 1100, ROJO, (.10, .04, .22, .34), "demonio")
tinta("fair.jpg", (.17, .06, .74, .405), 1100, AZUL, (.28, .30, .10, .12), "iglesia", 1.6)
tinta("vang.jpg", (.335, .31, .655, .955), 420, NEGRO, (.10, .0, .05, .05), "compania")
tinta("vang.jpg", (.012, .24, .988, .965), 1400, AZUL, (.03, .0, .03, .06), "bohemios")
