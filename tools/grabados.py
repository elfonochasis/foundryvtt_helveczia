"""Saca de grabados en dominio público (CC0) las piezas de assets/: escena de la Virtud, láminas de clase, moresca y marco.
Uso: python3 tools/grabados.py <carpeta con los originales; ver assets/CREDITOS.md>"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

origen = sys.argv[1]
TINTA = (17, 17, 17)


def limpio(archivo, caja, rel=True, negro=.38, blanco=.86):
    """Recorta y devuelve la tinta de 0 (papel) a 1, sin el tono del papel."""
    im = Image.open(f"{origen}/{archivo}").convert("L")
    w, h = im.size
    im = im.crop(tuple(int(v * d) for v, d in zip(caja, (w, h, w, h))) if rel else caja)
    papel = np.asarray(im.resize((im.width // 4, im.height // 4)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(25)).resize(im.size), float)
    return np.clip((blanco - np.asarray(im, float) / papel) / (blanco - negro), 0, 1)


def reducir(a, ancho):
    m = Image.fromarray((a * 255).astype("uint8"))
    return np.asarray(m.resize((ancho, round(ancho * m.height / m.width)), Image.LANCZOS), float) / 255


def alfa(a):
    r = np.zeros((*a.shape, 4), "uint8")
    r[..., :3] = TINTA
    r[..., 3] = (np.clip(a, 0, 1) * 255).astype("uint8")
    return Image.fromarray(r)


def guarda(im, nombre, **o):
    im.save(f"assets/{nombre}.webp", method=6, **({"quality": 74, "alpha_quality": 80} | o))


def escena(archivo, caja, ancho, bordes, nombre, fuerza=1.0):
    a = reducir(np.clip(limpio(archivo, caja, negro=.28, blanco=.90) * fuerza, 0, 1), ancho)
    H, W = a.shape
    x, y = np.linspace(0, 1, W)[None, :], np.linspace(0, 1, H)[:, None]
    for t, v in zip(bordes, (x, y, 1 - x, 1 - y)):
        if t:
            a = a * np.clip(v / t, 0, 1) ** 1.3
    guarda(alfa(a), nombre)


escena("tent.jpg", (.135, .018, .83, .37), 1100, (.10, .04, .22, .34), "demonio")
escena("fair.jpg", (.17, .06, .74, .405), 1100, (.28, .30, .10, .12), "iglesia", 1.6)
escena("vang.jpg", (.335, .31, .655, .955), 420, (.10, .0, .05, .05), "compania")
escena("vang.jpg", (.012, .24, .988, .965), 1400, (.03, .0, .03, .06), "bohemios")

# Láminas de clase, sobre papel, y sus fichas redondas.
LAMINAS = {
    "guerrero": ("397374.jpg", (.05, .035, .95, .95), (.27, .045, .80, .43)),
    "vagabundo": ("418967.jpg", (.045, .03, .95, .945), (.40, .015, .90, .345)),
    "clerigo": ("434162.jpg", (.04, .03, .965, .835), (.10, .05, .95, .66)),
    "estudiante": ("faust.jpg", (.05, .035, .955, .955), (.10, .36, .62, .77)),
}
for clase, (archivo, caja, cara) in LAMINAS.items():
    oscuro = {"estudiante": {"negro": .16, "blanco": .93}, "clerigo": {"negro": .46, "blanco": .93}}.get(clase, {"negro": .30, "blanco": .88})
    a = reducir(limpio(archivo, caja, **oscuro), 560)
    guarda(Image.fromarray((255 - a * 238).astype("uint8")), f"lamina-{clase}", quality=70)
    c = reducir(limpio(archivo, cara, **oscuro), 400)[:400]
    f = Image.new("L", (400, 400), 255)
    f.paste(Image.fromarray((255 - c * 238).astype("uint8")), (0, 0))
    m = Image.new("L", (1600, 1600), 0)
    ImageDraw.Draw(m).ellipse((8, 8, 1592, 1592), fill=255)
    aro = Image.new("L", (1600, 1600), 0)
    d = ImageDraw.Draw(aro)
    d.ellipse((8, 8, 1592, 1592), outline=255, width=52)
    d.ellipse((92, 92, 1508, 1508), outline=255, width=14)
    d.ellipse((60, 60, 1540, 1540), outline=0, width=32)
    f = Image.composite(Image.new("L", (400, 400), 17), f, aro.resize((400, 400), Image.LANCZOS))
    f = f.convert("RGBA")
    f.putalpha(m.resize((400, 400), Image.LANCZOS))
    guarda(f, f"ficha-{clase}", quality=74)

# Moresca de Pellegrino: florón, inicial, friso y esquina.
def moresca(archivo, caja, ancho):
    return reducir(limpio(archivo, caja, rel=False, negro=.42, blanco=.66), ancho)


floron = moresca("665078.jpg", (1390, 932, 2130, 1250), 540)
floron[-8:, :90] = floron[-8:, -90:] = floron[:6] = 0
guarda(alfa(floron), "floron", lossless=True)
guarda(alfa(moresca("665078.jpg", (1420, 1838, 1734, 2136), 220)), "inicial", lossless=True)
friso = moresca("665078.jpg", (1010, 2664, 2486, 2920), 1100)
guarda(alfa(friso), "friso", lossless=True)
esquina = moresca("665116.jpg", (1186, 736, 1400, 950), 126)

# Marco de 9 cortes a triple tamaño: dos pares de líneas entintadas a mano y un brote en cada esquina.
L, B = 1200, 132
azar = np.random.default_rng(1698)


def linea(n, base, grueso):
    """Centro y grosor de una línea irregular que empieza y acaba igual, para poder repetirse."""
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)
    onda = lambda k, f: sum(azar.normal(0, k / (i ** .5)) * np.sin(i * t + azar.uniform(0, 6.3)) for i in range(2, f))
    return base + onda(.55, 26), np.clip(grueso + onda(.7, 60), 1.2, None)


a = np.zeros((L, L))
tramo = L - 2 * B
yy = np.arange(B)[:, None]
for lado in range(4):
    franja = np.zeros((B, tramo))
    for base, grueso in ((14, 9), (30, 3.2), (104, 3.2), (118, 6)):
        c, g = linea(tramo, base, grueso)
        franja = np.maximum(franja, np.clip(g / 2 - np.abs(yy - c) + .5, 0, 1))
    marco = np.zeros((L, L))
    marco[:B, B:L - B] = franja
    a = np.maximum(a, np.rot90(marco, lado))
brote = np.zeros((L, L))
brote[:126, :126] = esquina[:126, :126]
a = np.maximum.reduce([a, brote, brote[::-1], brote[:, ::-1], brote[::-1, ::-1]])
guarda(alfa(a), "marco", lossless=True)
