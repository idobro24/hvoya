# Миниатюры для списков: img/поза.jpg -> img/s/поза.webp. Запуск из корня: python3 tools/thumbs.py
import pathlib
from PIL import Image
out = pathlib.Path('img/s'); out.mkdir(exist_ok=True)
for f in sorted(pathlib.Path('img').glob('*.jpg')):
    if f.stem != 'forest':
        Image.open(f).convert('RGB').resize((480, 480), Image.LANCZOS).save(out / (f.stem + '.webp'), quality=74, method=6)
