"""
Fotos de las fichas de detalle (galerías de alojamientos y restaurantes).

Origen: fotos de cada establecimiento en el documento «SITUR Sotaquirá turística y cultural» (.docx).
Pasos:
  1) python scripts/fichas-imagenes.py extraer <archivo.docx> <carpeta-origen>
     Saca del .docx las fotos de cada establecimiento, en el orden de la galería, y separa las que venían en collage.
  2) Escalar x4 con Real-ESRGAN (realesr-general-x4v3 con `spandrel` + PyTorch en CPU, ~5 s por foto):
     <carpeta-origen>/*.png  →  <carpeta-x4>/*.png  (mismos nombres)
  3) python scripts/fichas-imagenes.py exportar <carpeta-x4>
     Retoque suave y WebP en public/img/fichas/<id>/: NN.webp (lado mayor ≤ 1600 px, foto principal y ampliada)
     y NN-mini.webp (miniatura 4:3 de 240 px). Son archivos de /public: solo se descargan al abrir la ficha.

Si cambia el orden o la cantidad de fotos, actualice también `gallery(...)` en sections/hospedaje/data.js
y sections/gastronomia/data.js (allí van los textos alternativos de cada foto).
"""
import re
import sys
import zipfile
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'public' / 'img' / 'fichas'

# Fotos por establecimiento: (relación rId del .docx, recorte). Recorte: None, ('L', x) mitad izquierda, ('R', x) derecha.
GROUPS = {
    'hosteria': [(47, None), (48, None), (184, None)],          # fachada, salón, quesos Kilo en maduración
    'sotairaes': [(76, ('L', 424)), (76, ('R', 424))],          # collage: fachada | corredor con vista
    'macani': [(144, None), (146, None), (143, None), (145, None), (151, None), (152, None), (153, None)],
    'san-diego': [(178, None), (175, None), (176, None), (177, None)],
    'hirlanda': [(211, None), (212, None), (213, ('L', 620)), (213, ('R', 620))],
    'la-cabana': [(226, None), (225, None), (227, ('L', 615)), (227, ('R', 615))],
    'naty': [(43, None), (44, None)],
    'colonial': [(51, None), (53, None), (52, None), (54, None)],
    'casa': [(62, None), (61, None), (60, None), (59, None)],
    'viviana': [(70, None), (69, None), (67, None), (68, None)],
    'paulina': [(79, None), (80, None)],
    'origen': [(217, None), (219, None), (218, None), (220, None)],
}


def extraer(docx, dest):
    dest = Path(dest)
    dest.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(docx) as z:
        rels = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"', z.read('word/_rels/document.xml.rels').decode()))
        for gid, items in GROUPS.items():
            for n, (rid, cut) in enumerate(items, 1):
                im = Image.open(BytesIO(z.read('word/' + rels[f'rId{rid}']))).convert('RGB')
                if cut:
                    side, x = cut
                    im = im.crop((0, 0, x - 3, im.height)) if side == 'L' else im.crop((x + 4, 0, im.width, im.height))
                im.save(dest / f'{gid}-{n:02d}.png')
                print(gid, n, im.size)


def finish(im, long_side):
    s = long_side / max(im.size)
    if s < 1:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(1.06)
    im = ImageEnhance.Contrast(im).enhance(1.04)
    return im.filter(ImageFilter.UnsharpMask(radius=1.1, percent=30, threshold=2))


def mini(im, w=240, ratio=4 / 3):
    W, H = im.size
    nw, nh = (round(H * ratio), H) if W / H > ratio else (W, round(W / ratio))
    x, y = (W - nw) // 2, (H - nh) // 2
    return im.crop((x, y, x + nw, y + nh)).resize((w, round(w / ratio)), Image.LANCZOS)


def exportar(src):
    src = Path(src)
    for gid, items in GROUPS.items():
        out = OUT / gid
        out.mkdir(parents=True, exist_ok=True)
        for n in range(1, len(items) + 1):
            im = Image.open(src / f'{gid}-{n:02d}.png').convert('RGB')
            big = finish(im, 1600)
            big.save(out / f'{n:02d}.webp', quality=80, method=6)
            mini(big).save(out / f'{n:02d}-mini.webp', quality=74, method=6)
            print(gid, n, big.size)


if __name__ == '__main__':
    {'extraer': lambda: extraer(sys.argv[2], sys.argv[3]), 'exportar': lambda: exportar(sys.argv[2])}[sys.argv[1]]()
