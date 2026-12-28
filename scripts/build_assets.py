"""Builds the invitation card, portrait frames and photographs from public/new (card, frames) and public/pre (photographs).

Run from the project root:  python scripts/build_assets.py
Needs Pillow and numpy.
"""
import os
import numpy as np
from PIL import Image, ImageOps

SRC, OUT = 'public/new/', 'public/media/'
os.makedirs(OUT, exist_ok=True)

def save(img, name, q=82):
    img.save(f'{OUT}{name}.webp', quality=q, method=6, alpha_quality=90)
    print(f'{name:18}{img.size} {os.path.getsize(OUT + name + ".webp") // 1024} KB')

def cut(im):
    b = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    return im.crop(b)

# ---------- card and portrait frames
# the lantern card, its paper warmed from pale cream to bright champagne gold
im = Image.open(f'{SRC}Golden Lantern Wedding Invitation Background (1).png').crop((10, 54, 1077, 1405)); a = np.asarray(im, float)
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
d = np.clip(np.hypot((xx / a.shape[1] - .5) / .62, (yy / a.shape[0] - .5) / .66), 0, 1)[..., None] ** 1.7
tint = np.array([255, 247, 222]) * (1 - d) + np.array([250, 208, 128]) * d
rgb = np.clip(a[..., :3] * tint / np.array([242, 223, 206]), 0, 255)
im = Image.fromarray(np.dstack([rgb, np.clip(a[..., 3] * 1.03, 0, 255)]).astype('uint8'))
save(im.resize((880, round(880 * im.height / im.width)), Image.LANCZOS), 'card-gold', 84)
# soft golden rays that turn slowly behind the card
yy, xx = np.mgrid[-1:1:640j, -1:1:640j]; ang = np.arctan2(yy, xx); far = np.clip(np.hypot(xx, yy), 0, 1)
ray = sum(w * np.clip(np.cos(k * ang + p), 0, 1) ** e for k, p, e, w in ((9, 0, 5, .55), (14, 1.3, 7, .4), (23, 2.1, 6, .25)))
al = np.clip(ray, 0, 1) * np.clip((1 - far) / .7, 0, 1) ** 1.3 * 175
save(Image.fromarray(np.dstack([np.full_like(al, 255), np.full_like(al, 214), np.full_like(al, 136), al]).astype('uint8')), 'rays', 60)
im = Image.open(f'{SRC}Ornate Golden Wedding Photo Frames.png')
for nme, box in (('frame-left', (0, 0, 768, 1024)), ('frame-right', (768, 0, 1536, 1024))):
    c = cut(im.crop(box)); c.thumbnail((540, 760), Image.LANCZOS); save(c, nme, 82)
for nme in ('arrival', 'ceremony', 'rings', 'reception', 'dinner', 'farewell'):
    save(Image.open(f'{SRC}timeline/timeline-{nme}.png').resize((460, 460), Image.LANCZOS), f'timeline-{nme}', 84)

# ---------- portraits and photographs 

def shot(name, file, box, w, q=82, warm=(1, 1, 1)):
    """box: left, top, right, bottom as fractions of the photograph"""
    im = ImageOps.exif_transpose(Image.open(f'public/pre/{file}.jpg')).convert('RGB')
    im = im.crop([round(b * im.size[i % 2]) for i, b in enumerate(box)])
    im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    im = Image.merge('RGB', [c.point(lambda v, k=k: min(255, round(v * k))) for c, k in zip(im.split(), warm)])
    save(im, name, q)

# the two portraits
shot('groom', 'pexels-davincidelasfotos-31215805', (.23, .03, .81, .546), 560, 84, (1.06, .98, .9))
shot('bride', 'pexels-parsadastmalchi-7524005', (.22, .29, .65, .672), 560, 84, (1.12, 1.03, .94))
# the gallery, each cropped for the shape of its frame
shot('gallery-1', 'pexels-nishant-kumar-1426296-10939185', (.2, .08, .98, 1), 1100)
shot('gallery-2', 'pexels-iitsbruna-29099979', (.08, .2, 1, 1), 1000)
shot('gallery-3', 'pexels-theshortguyfilms-29187302', (0, 0, 1, .89), 900, 72)
shot('gallery-4', 'pexels-eric-moura-859101902-24602231', (0, 0, 1, 1), 1100)
shot('gallery-5', 'pexels-theshortguyfilms-29187294', (0, 0, 1, 1), 900, 72)
shot('gallery-6', 'pexels-theshortguyfilms-29187270', (.2, .2, 1, .733), 780, 74)
shot('gallery-7', 'pexels-fliqaindia-33222444', (0, .13, 1, 1), 900, 78)
