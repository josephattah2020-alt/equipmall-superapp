#!/usr/bin/env python3
"""
EQUIPMALL V12.9 — Compression haute qualité des images lourdes (> 180 KB) dans public/assets/
- Conserve les noms de fichiers EXACTEMENT identiques (zéro lien cassé dans v7_catalog.json).
- Redimensionne les visuels géants à max 1080px (qualité visuelle identique sur mobile & desktop).
- Compresse PNG (quantization adaptative / optimize=True) et JPEG/WebP (progressive, qualité 82).
"""
import os
import sys
from PIL import Image, ImageOps

ROOT = os.path.join(os.getcwd(), 'public', 'assets')
THRESHOLD = 180 * 1024  # 180 KB
MAX_DIM = 1080

if not os.path.isdir(ROOT):
    print("Dossier public/assets introuvable, étape ignorée.")
    sys.exit(0)

saved_total = 0
count = 0

for dirpath, _, filenames in os.walk(ROOT):
    for fn in filenames:
        ext = os.path.splitext(fn)[1].lower()
        if ext not in ('.png', '.jpg', '.jpeg', '.webp'):
            continue
        path = os.path.join(dirpath, fn)
        orig_size = os.path.getsize(path)
        if orig_size <= THRESHOLD:
            continue
        try:
            with Image.open(path) as im:
                im = ImageOps.exif_transpose(im)
                w, h = im.size
                if max(w, h) > MAX_DIM:
                    im.thumbnail((MAX_DIM, MAX_DIM), Image.Resampling.LANCZOS)

                tmp = path + '.v129tmp'
                if ext == '.png':
                    if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
                        # Quantize RGBA with fast octree keeps transparency crisp & cuts 6MB -> ~250KB
                        q = im.convert('RGBA').quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
                        q.save(tmp, format='PNG', optimize=True, compress_level=9)
                    else:
                        q = im.convert('RGB').quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
                        q.save(tmp, format='PNG', optimize=True, compress_level=9)
                elif ext in ('.jpg', '.jpeg'):
                    im.convert('RGB').save(tmp, format='JPEG', quality=82, optimize=True, progressive=True)
                elif ext == '.webp':
                    im.save(tmp, format='WEBP', quality=80, method=6)

                new_size = os.path.getsize(tmp)
                if new_size < orig_size:
                    os.replace(tmp, path)
                    diff = orig_size - new_size
                    saved_total += diff
                    count += 1
                    print(f"OK {os.path.relpath(path)}: {orig_size//1024} KB -> {new_size//1024} KB (-{diff//1024} KB)")
                else:
                    os.remove(tmp)
        except Exception as e:
            print(f"WARN {fn}: {e}")

print(f"=== Optimisation terminée : {count} images allégées, {saved_total / (1024*1024):.2f} MB économisés ===")
