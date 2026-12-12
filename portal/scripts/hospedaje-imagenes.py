"""
Fotos de «Dónde dormir»: recorte, retoque y exportación a WebP.

Origen: fotos de los establecimientos incluidas en el documento «SITUR Sotaquirá turística y cultural».
1) Se extraen del .docx (word/media) y se recortan las que venían en collage.
2) Se escalan x4 con Real-ESRGAN (modelo RealESRGAN_x4plus, cargado con `spandrel` + PyTorch en CPU).
3) Este script recorta cada foto al encuadre de la tarjeta (3:2) y del fondo (16:10), aplica un retoque
   suave (color, contraste, nitidez) y guarda en public/img/hospedaje/.

Uso: python scripts/hospedaje-imagenes.py <carpeta con las fotos escaladas x4>
"""
import sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'public' / 'img' / 'hospedaje'

# nombre de salida: (archivo escalado, centro x, centro y) — centro del encuadre en fracciones 0..1
CARDS = {
    'hosteria-sutaquira':   ('hosteria.png', .5, .5),
    'posada-sotairaes':     ('sotairaes.png', .5, .62),
    'macani-eco-glam':      ('macani.png', .5, .5),
    'villa-san-diego':      ('sandiego.png', .5, .5),
    'glamping-hirlanda':    ('hirlanda.png', .5, .45),
    'finca-la-cabana':      ('cabana.png', .5, .5),
}
BACKDROPS = {
    'fondo-hosteria-sutaquira': ('hosteria.png', .5, .3),
    'fondo-posada-sotairaes':   ('sotairaes-2.png', .5, .4),
    'fondo-macani-eco-glam':    ('macani.png', .5, .45),
    'fondo-villa-san-diego':    ('sandiego.png', .5, .5),
    'fondo-glamping-hirlanda':  ('hirlanda-2.png', .5, .42),
    'fondo-finca-la-cabana':    ('cabana-3.png', .5, .5),
}


def crop(im, ratio, cx, cy):
    w, h = im.size
    if w / h > ratio:
        nw, nh = round(h * ratio), h
    else:
        nw, nh = w, round(w / ratio)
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
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (f, cx, cy) in CARDS.items():
        im = finish(crop(Image.open(src / f).convert('RGB'), 3 / 2, cx, cy), 960)
        im.save(OUT / f'{name}.webp', quality=82, method=6)
        print(name, im.size)
    for name, (f, cx, cy) in BACKDROPS.items():
        im = finish(crop(Image.open(src / f).convert('RGB'), 16 / 10, cx, cy), 2400)
        im.save(OUT / f'{name}.webp', quality=78, method=6)
        print(name, im.size)


if __name__ == '__main__':
    main(sys.argv[1])
