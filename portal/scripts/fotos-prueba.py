"""Descarga las FOTOS DE PRUEBA de Unsplash y genera WebP responsivos.

Uso:  python scripts/fotos-prueba.py   (desde portal/)
Salida: public/img/prueba/<nombre>-{960,1600,2400}.webp y <nombre>-480.webp (miniatura).
El registro de fuentes y licencias está en scripts/fotos-prueba.json y FOTOS-PRUEBA.md.
"""
import io, json, pathlib, urllib.request
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'public' / 'img' / 'prueba'
ANCHOS = [480, 960, 1600, 2400]

def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    datos = json.loads((RAIZ / 'scripts' / 'fotos-prueba.json').read_text(encoding='utf-8'))
    for nombre, _id, foto, _autor, _uso in datos['fotos']:
        if all((SALIDA / f'{nombre}-{w}.webp').exists() for w in ANCHOS):
            continue
        url = f'https://images.unsplash.com/{foto}?w=2400&q=90&fm=jpg'
        img = Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=60).read())).convert('RGB')
        for w in ANCHOS:
            copia = img if img.width <= w else img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
            copia.save(SALIDA / f'{nombre}-{w}.webp', 'WEBP', quality=72 if w > 480 else 65, method=6)
        print(nombre, img.size)

if __name__ == '__main__':
    main()
