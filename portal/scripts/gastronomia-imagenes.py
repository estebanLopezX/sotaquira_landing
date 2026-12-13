"""
Fotos de «Gastronomía»: recorte, retoque y exportación a WebP.

Origen: fotos de los restaurantes incluidas en el documento «SITUR Sotaquirá turística y cultural».
1) Se extraen del .docx (word/media); la de los indios sotaquireños venía en collage y se toma su mitad izquierda.
2) Se escalan x4 con Real-ESRGAN (realesr-general-x4v3, cargado con `spandrel` + PyTorch en CPU).
3) Este script recorta cada foto al encuadre del fondo (16:10) y de la miniatura/ficha (4:3),
   aplica un retoque suave (color, contraste, nitidez) y guarda en src/sections/gastronomia/assets/.

Uso: python scripts/gastronomia-imagenes.py <carpeta con las fotos escaladas x4>
"""
import sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'src' / 'sections' / 'gastronomia' / 'assets'

# nombre de salida: (archivo escalado, proporción, ancho, centro x, centro y)
JOBS = {
    'fondo-naty':     ('naty-fondo.png', 16 / 10, 1600, .5, .5),
    'fondo-colonial': ('colonial-fondo.png', 16 / 10, 1600, .5, .5),
    'fondo-casa':     ('casa-fondo.png', 16 / 10, 1600, .5, .55),
    'fondo-viviana':  ('viviana-fondo.png', 16 / 10, 1600, .5, .5),
    'fondo-paulina':  ('paulina-fondo.png', 16 / 10, 1600, .5, .5),
    'fondo-origen':   ('origen-fondo.png', 16 / 10, 1600, .5, .55),
    'foto-naty':      ('naty-plato.png', 4 / 3, 900, .5, .5),
    'foto-colonial':  ('colonial-plato.png', 4 / 3, 900, .5, .5),
    'foto-casa':      ('casa-plato.png', 4 / 3, 900, .5, .78),
    'foto-viviana':   ('viviana-plato.png', 4 / 3, 900, .5, .5),
    'foto-paulina':   ('paulina-plato.png', 4 / 3, 900, .5, .42),
    'foto-origen':    ('origen-plato.png', 4 / 3, 900, .5, .5),
}


def crop(im, ratio, cx, cy):
    w, h = im.size
    nw, nh = (round(h * ratio), h) if w / h > ratio else (w, round(w / ratio))
    x = min(max(round(cx * w - nw / 2), 0), w - nw)
    y = min(max(round(cy * h - nh / 2), 0), h - nh)
    return im.crop((x, y, x + nw, y + nh))


def finish(im, width):
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(1.08)
    im = ImageEnhance.Contrast(im).enhance(1.05)
    return im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=35, threshold=2))


def main(src):
    src = Path(src)
    for name, (f, ratio, width, cx, cy) in JOBS.items():
        im = finish(crop(Image.open(src / f).convert('RGB'), ratio, cx, cy), width)
        im.save(OUT / f'{name}.webp', quality=80, method=6)
        print(name, im.size)


if __name__ == '__main__':
    main(sys.argv[1])
