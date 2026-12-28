"""Builds the heart lantern, opening plates, clouds and lantern sprites from public/new.

Run from the project root:  python scripts/build_sky_assets.py
Needs Pillow, numpy, scipy, opencv-python and ffmpeg.
"""
import glob, json, os, subprocess, tempfile
import cv2
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

SRC, OUT = 'public/new/', 'public/media/'
VIDEO = glob.glob(SRC + 'Bride_and_groom*.mp4')[0]
os.makedirs(OUT, exist_ok=True)

def save(img, name, q=82):
    img.save(f'{OUT}{name}.webp', quality=q, method=5, alpha_quality=92)
    print(f'{name:16}{img.size} {os.path.getsize(OUT + name + ".webp") // 1024} KB')

arr = lambda im: np.asarray(im, float)
pic = lambda a: Image.fromarray(a.clip(0, 255).astype('uint8'))

# ---------- video: no sound track, starts quickly
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VIDEO, '-an', '-c:v', 'libx264', '-crf', '25', '-preset', 'veryslow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT + 'release.mp4'], check=True)
tmp = tempfile.mkdtemp()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + 'release.mp4', tmp + '/%03d.png'], check=True)
frame = lambda n: Image.open(f'{tmp}/{n:03d}.png').convert('RGB')
N = len(glob.glob(tmp + '/*.png'))

# ---------- the heart, found in a frame by its light against the dark sky
def heart_mask(im, seed):
    a = np.asarray(im)[:, :, ::-1].copy()
    cx, cy, w = seed
    h = w * .94
    m = np.full(a.shape[:2], cv2.GC_BGD, 'uint8')
    x0, x1, y0, y1 = [int(v) for v in (cx - w * .6, cx + w * .6, max(cy - h * .62, 0), cy + h * .62)]
    m[y0:y1, x0:x1] = cv2.GC_PR_BGD
    t = np.linspace(0, 2 * np.pi, 200)
    hx, hy = 16 * np.sin(t) ** 3, -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))
    for s, v in ((1.0, cv2.GC_PR_FGD), (.78, cv2.GC_FGD)):
        pts = np.stack([cx + hx / 32 * w * s, cy - h * .03 + (hy + 1.5) / 29 * h * s], 1).astype('int32')
        cv2.fillPoly(m, [pts], int(v))
    cv2.grabCut(a, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    fg = ndi.binary_opening(ndi.binary_fill_holes((m == 1) | (m == 3)), iterations=2)
    yy, xx = np.mgrid[-21:22, -21:22]
    fg = ndi.binary_opening(fg, structure=np.hypot(xx, yy) <= 21)   # drop small lanterns touching the edge
    lab, _ = ndi.label(fg)
    return ndi.binary_fill_holes(lab == lab[int(cy), int(cx)])

box = lambda m: (lambda ys, xs: (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))(*np.where(m))

still = Image.open(SRC + 'Heart Lanterns Over the Lake.png').convert('RGB')
CLEAN = 66                                        # released from the hands, not yet behind the leaves
if __name__ == '__main__':
    # follow the heart by matching its picture from frame to frame
    ref = frame(CLEAN)
    g = lambda im: cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2GRAY)
    cy0 = None
    red = arr(ref)[:, :, 0]
    zone = np.zeros_like(red, bool); zone[150:480, 230:490] = True
    lab, k = ndi.label(ndi.binary_opening((red > 105) & zone, iterations=3))
    big = 1 + int(np.argmax(ndi.sum(np.ones_like(lab), lab, range(1, k + 1))))
    x0, y0, x1, y1 = box(lab == big); print('clean heart', x0, y0, x1, y1)
    mask = heart_mask(ref, ((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0))
    bx = box(mask); print('mask', bx)
    pad = 8
    crop = (bx[0] - pad, bx[1] - pad, bx[2] + pad, bx[3] + pad)
    S = 4
    rgb = ref.crop(crop); W, H = rgb.size
    big_rgb = rgb.resize((W * S, H * S), Image.BICUBIC).filter(ImageFilter.UnsharpMask(5, 90, 2))
    al = ndi.gaussian_filter(np.asarray(Image.fromarray((mask[crop[1]:crop[3], crop[0]:crop[2]] * 255).astype('uint8')).resize((W * S, H * S), Image.BICUBIC), float) / 255, 5)
    al = np.clip((al - .5) / .16, 0, 1)
    al = ndi.gaussian_filter(al, .9)
    lit = arr(big_rgb)
    heart = pic(np.dstack([lit, al * 255]))
    ys, xs = np.where(al > .5); tight = (xs.min() - 6, ys.min() - 6, xs.max() + 7, ys.max() + 7)
    heart = heart.crop(tight); save(heart, 'heart-film', 88)

    # the filigree heart: the lantern of the whole invitation
    fil = Image.open(SRC + 'Glowing Golden Filigree Heart Lantern.png')
    lab, _ = ndi.label(np.asarray(fil.getchannel('A')) > 110)
    b = box(lab == 1 + int(np.argmax(np.bincount(lab.ravel())[1:])))
    fil = fil.crop((b[0] - 6, b[1] - 6, b[2] + 6, b[3] + 6)); fil.thumbnail((760, 760), Image.LANCZOS)
    save(fil, 'heart-lit', 84)
    tinyh = fil.copy(); tinyh.thumbnail((190, 190), Image.LANCZOS); save(tinyh, 'heart-small', 82)
    # unlit: the same silk and engraving with the inner light taken away
    a = arr(fil); lum = a[..., :3] @ [.3, .59, .11]
    paper = 60 + 34 * np.tanh((lum - 95) / 90)
    detail = np.clip(lum - ndi.gaussian_filter(lum, 12), -30, 80)
    v = (paper + detail * .5)[..., None] / 100
    save(pic(np.dstack([v * [142, 113, 92], a[..., 3]])), 'heart-unlit', 84)

    # track over the last frames, in fractions of the picture width/height
    tpl = np.asarray(g(ref))[bx[1] + 8:bx[3] - 4, bx[0] + 14:bx[2] - 14]
    ccx, ccy = bx[0] + 14 + tpl.shape[1] / 2, bx[1] + 8 + tpl.shape[0] / 2
    hx0 = crop[0] + (tight[0] + tight[2]) / 2 / S; hy0 = crop[1] + (tight[1] + tight[3]) / 2 / S
    hw = (tight[2] - tight[0]) / S
    track = []
    for n in range(N - 29, N + 1):
        G, best = g(frame(n))[:420, 200:540], None
        for s in np.arange(.84, 1.13, .01):
            t = cv2.resize(tpl, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            r = cv2.matchTemplate(G, t, cv2.TM_CCOEFF_NORMED); _, v, _, p = cv2.minMaxLoc(r)
            if best is None or v > best[0]:
                best = (v, s, 200 + p[0] + t.shape[1] / 2 + (hx0 - ccx) * s, p[1] + t.shape[0] / 2 + (hy0 - ccy) * s)
        track.append(best)
    T = np.array(track); print('match', T[:, 0].min(), T[:, 0].max(), 'scale', T[0, 1], T[-1, 1])
    sm = np.stack([np.polyval(np.polyfit(range(30), T[:, i], 2), range(30)) for i in (1, 2, 3)], 1)
    track = [[round(x / 720, 4), round(y / 1280, 4), round(hw * s / 720, 4)] for s, x, y in sm]
    json.dump({'frames': N, 'fps': 24, 'aspect': round(heart.height / heart.width, 4), 'last': track}, open('src/lib/heart-track.json', 'w'))
    print(track[0], track[-1])

    # ---------- closing plate: the last frame with its heart taken away (the camera never moves)
    last = arr(frame(N))
    lx, ly, lw = sm[-1][1], sm[-1][2], hw * sm[-1][0]
    yy, xx = np.mgrid[0:1280, 0:720]
    d = np.hypot((xx - lx) / (lw * .5), (yy - ly) / (lw * .5))
    m = np.clip((1.72 - d) / .42, 0, 1)
    # borrow the patch from the frame with the least going on around its rim
    rim = (d > 1.2) & (d < 1.8)
    early = min((arr(frame(n)) for n in range(1, 60, 3)), key=lambda f: np.abs(f - last)[rim].mean() + f.max(2)[rim].mean())
    m = (m * m * (3 - 2 * m))[..., None]
    ring = (d > 1.75) & (d < 2.0) & (last.max(2) < 60) & (early.max(2) < 60)
    plate = last * (1 - m) + (early + (last[ring].mean(0) - early[ring].mean(0))) * m
    # small lanterns that happen to float in the borrowed patch are fine: they are part of the same sky

    # carry the scene on above the frame, all of it sharp: open sky, a finished blossom tree, lanterns and stars
    up = 620; r = np.random.default_rng(7)
    clear = plate[:90, 330:640].reshape(-1, 3); clear = np.median(clear[clear.max(1) < 60], 0)
    def tree_key(p):                                 # the blossom tree without the sky and lanterns behind it
        k = np.clip((p[..., 0] - p[..., 2] + 7) / 14, 0, 1)
        lab, n = ndi.label(ndi.binary_dilation(k > .5, iterations=2)); sz = ndi.sum(k > .5, lab, range(1, n + 1))
        return k * (lab == 1 + int(np.argmax(sz)))
    zone = plate[:480].copy(); zone[:, 455:] = clear
    tk = tree_key(zone); disc = np.zeros(tk.shape); disc[:62, 270:328] = 1
    tk = tk * (1 - ndi.gaussian_filter(disc, 1.2))                 # a lantern hangs here; it is painted whole below
    yy, xx = np.mgrid[0:up, 0:720].astype(np.float32); dist = up - 1 - yy
    # the crown leans and tightens as it rises, so it does not read as a mirror image
    my = dist * (1.25 + .25 * np.sin(xx / 90)) ; mx = xx + dist * .34 + 16 * np.sin(dist / 46) * np.clip(dist / 60, 0, 1)
    warp = lambda q: cv2.remap(q.astype(np.float32), mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    crown = np.clip(warp(tk), 0, 1); leaf = np.clip(warp(zone), 0, 255)
    a = np.clip(np.arange(up) / (up * .93), 0, 1); a = np.repeat((a * a * (3 - 2 * a))[:, None], 720, 1)
    def over(rgb, al, top, ta):                      # put one sharp layer over another, keeping see-through sky
        o = ta + al * (1 - ta); return (top * ta[..., None] + rgb * (al * (1 - ta))[..., None]) / np.maximum(o, .001)[..., None], o
    seam = np.clip(1 - np.arange(up)[::-1] / 70, 0, 1)[:, None, None]
    first = ndi.gaussian_filter1d(np.where(plate[4:5].max(2, keepdims=True) < 60, plate[4:5], clear), 30, axis=1)
    ext = np.repeat((clear * (1 - seam) + first * seam), 1, 1) + r.normal(0, 1, (up, 720, 1))
    layer = Image.new('RGBA', (720, up)); art = [Image.open(OUT + f'sky-lantern-{n}.webp').convert('RGBA') for n in (1, 2, 3)]
    spots = []
    for q in range(400):
        if len(spots) == 46: break
        hh = 5 + 9 * r.random() if len(spots) > 13 else 18 + 34 * r.random(); x, y = r.random() * 700, 20 + r.random() * (up - 90)
        if any(np.hypot(x - u, (y - v)) < (hh + w) * .8 + 12 for u, v, w in spots): continue
        spots.append((x, y, hh)); g = art[q % 3]; g = g.resize((max(3, round(g.width * hh / g.height)), max(4, round(hh))), Image.LANCZOS)
        layer.alpha_composite(g, (int(x), int(y)))
    for _ in range(70):
        layer.putpixel((int(r.random() * 720), int(r.random() * up)), (255, 236, 205, int(70 + 130 * r.random())))
    la = arr(layer); ext, ea = over(ext, a, la[..., :3], la[..., 3] / 255); ext, ea = over(ext, ea, leaf, crown)
    tall = np.concatenate([ext, plate]); th = tall.shape[0]; ta = np.concatenate([ea, np.ones((1280, 720))])
    # lanterns cut by the frame, or half hidden by the heart, are painted whole (left, right, bottom)
    fix = Image.fromarray(np.clip(tall, 0, 255).astype('uint8'))
    for n, (x0, x1, base) in enumerate(((278, 323, 662), (653, 708, 660), (593, 610, 632), (461, 506, 745), (453, 498, 819))):
        g = art[n % 3]; g = g.resize((x1 - x0, round((x1 - x0) * g.height / g.width)), Image.LANCZOS); fix.paste(g, (x0, base - g.height), g)
        m = np.zeros((th, 720)); q = arr(g)[..., 3] / 255; m[base - g.height:base, x0:x1] = q; ta = np.maximum(ta, m)
    tall = arr(fix)
    save(pic(np.dstack([tall, ta * 255])), 'pier-end', 86)
    save(still, 'opening', 86)
    og = still.crop((0, 380, 941, 874)).resize((1200, 630), Image.LANCZOS); og.save(OUT + 'og.jpg', quality=84)
    ic = heart.copy(); ic.thumbnail((180, 180)); c = Image.new('RGBA', (192, 192), (8, 12, 22, 255))
    c.alpha_composite(ic, ((192 - ic.width) // 2, (192 - ic.height) // 2)); c.save(OUT + 'icon.png')

    # ---------- the living sky: the picture is taken apart into bare sky + lanterns at different depths
    src = arr(Image.open(SRC + 'Lanterns Ascending Through the Night.png').convert('RGB')); h, w = src.shape[:2]
    rows = np.stack([ndi.gaussian_filter1d(np.percentile(src[..., c], 40, axis=1), 34, mode='nearest') for c in range(3)], 1)
    bare = np.repeat(rows[:, None], 360, 1) + np.random.default_rng(2).normal(0, 1.3, (h, 360, 1))   # grain hides banding
    save(pic(bare), 'sky-base', 90)
    diff = (src - rows[:, None]).max(2)
    al = np.clip((diff - 16) / 62, 0, 1)
    lab, k = ndi.label(ndi.binary_dilation(diff > 34, iterations=2))
    size = np.zeros(k + 1); edge = np.zeros(k + 1, bool)
    for n, sl in enumerate(ndi.find_objects(lab), 1):
        size[n] = sl[0].stop - sl[0].start; edge[n] = sl[0].start <= 3 or sl[0].stop >= h - 3 or sl[1].start <= 2 or sl[1].stop >= w - 2
    near_lab = ndi.grey_dilation(lab, size=(9, 9))
    pure = rows[:, None] + (src - rows[:, None]) / np.maximum(al, .35)[..., None]           # lantern light without the sky mixed in
    for name, lo, hi in (('sky-far', 1, 34), ('sky-mid', 34, 78)):
        keep = ((size >= lo) & (size < hi) & ~edge)[near_lab] & (near_lab > 0)
        save(pic(np.dstack([pure, al * keep * 255])), name, 78)
    big = sorted([n for n in range(1, k + 1) if size[n] > 78 and not edge[n]], key=lambda n: -size[n])[:4]
    print('large lanterns', [int(size[n]) for n in big])
    for i, n in enumerate(big[:3], 1):
        sl = ndi.find_objects(lab)[n - 1]
        ys, xs = slice(max(sl[0].start - 8, 0), sl[0].stop + 8), slice(max(sl[1].start - 8, 0), sl[1].stop + 8)
        body = ndi.binary_opening(ndi.binary_fill_holes((src[ys, xs, 0] > 92) & (src[ys, xs, 0] - src[ys, xs, 2] > 60)), iterations=4)
        m = np.clip(ndi.gaussian_filter(ndi.binary_erosion(body, iterations=1).astype(float), .9), 0, 1)
        c = pic(np.dstack([src[ys, xs], m * 255])).crop([int(v) for v in box(m > .3)])
        c = c.resize((round(c.width * 210 / c.height), 210), Image.LANCZOS); save(c, f'sky-lantern-{i}', 86)
        if i == 1:
            b = Image.new('RGBA', (c.width + 60, c.height + 60)); b.paste(c, (30, 30)); b = arr(b); pa = b[..., 3:] / 255
            pm = ndi.gaussian_filter(np.dstack([b[..., :3] * pa, pa]), (6, 6, 0))
            save(pic(np.dstack([pm[..., :3] / np.maximum(pm[..., 3:], .01), pm[..., 3] * 255])), 'sky-lantern-near', 80)

    # ---------- the finale: the lake, with painted sky above it to descend through
    lake = arr(Image.open(SRC + 'Romantic Lanterns Over Moonlit Lake.png').convert('RGB')); pier_up, pier_a = up, a; up = 560
    refl = lake[:up][::-1]; st = [refl if r == 0 else ndi.gaussian_filter(refl, (r, r, 0), mode='nearest') for r in (0, 6, 18, 34)]
    t = np.clip((up - np.arange(up)) / up / .26, 0, 1) * 3
    pier, th, ta_pier = tall, tall.shape[0], ta
    tall = np.concatenate([sum(q * np.clip(1 - np.abs(t - i), 0, 1)[:, None, None] for i, q in enumerate(st)), lake])
    a = np.clip(np.arange(tall.shape[0]) / (up * .95), 0, 1); a = (a * a * (3 - 2 * a))[:, None]
    save(pic(np.dstack([tall, a * np.ones((1, 941)) * 255])), 'lake', 84)
    # wide screens: the same lake carried on to both sides, with real shoreline and water from the picture
    H = tall.shape[0]; W = 941; r = np.random.default_rng(12); lk = tall[up:]
    edge = np.median(np.concatenate([tall[:, 20:150], tall[:, 800:930]], 1), 1)
    sky = np.stack([ndi.gaussian_filter1d(edge[:, c], 34) for c in range(3)], 1)
    lowsky = sky[up + 560].copy(); v = np.clip(np.arange(H) / (up + 560), 0, 1)[:, None] ** 2.2   # even midnight blue above, amber below
    sky = np.where(np.arange(H)[:, None] < up + 560, np.array([10, 14, 29]) * (1 - v) + lowsky * v, sky)
    strips = [lk[:1380, :185], lk[:1380, 756:]]
    def shore(outward):                              # one side, built from the picture's edge outwards
        o = np.repeat(sky[:, None], W, 1); w = np.zeros((1, W, 1)); acc = np.zeros((1380, W, 3)); x, i = -30, 0
        while x < W:
            t = strips[i % 2]; t = t[:, ::-1] if (i // 2) % 2 else t
            n = int(185 * (1 + .45 * r.random())); t = cv2.resize(t, (n, 1380), interpolation=cv2.INTER_CUBIC)
            f = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 45, 0.001, 1)[None, :, None]
            lo, hi = max(x, 0), min(x + n, W); acc[:, lo:hi] += (t * f)[:, lo - x:hi - x]; w[:, lo:hi] += f[:, lo - x:hi - x]
            x += n - 46; i += 1
        acc /= np.maximum(w, .001)
        k = np.clip((np.arange(1380) - 850) / 70, 0, 1)[:, None, None]
        o[up:up + 1380] = o[up:up + 1380] * (1 - k) + acc * k
        n = H - up - 1380; low = ndi.gaussian_filter(acc[-n:][::-1], (3, 1, 0)) * np.linspace(.95, .6, n)[:, None, None]; o[up + 1380:] = low
        join = ndi.gaussian_filter(o[up + 1300:up + 1460], (8, 1, 0)); m = np.clip(1 - np.abs(np.linspace(-1, 1, 160)), 0, 1)[:, None, None]
        o[up + 1300:up + 1460] = o[up + 1300:up + 1460] * (1 - m) + join * m
        return o if outward > 0 else o[:, ::-1]
    pano = np.concatenate([shore(-1), np.repeat(sky[:, None], W, 1), shore(1)], 1)
    u = np.minimum(np.arange(W), np.arange(W)[::-1]) / W
    ms = lambda v: v * v * (3 - 2 * v)
    down = ms(np.clip((np.arange(H) - up - 820) / 120, 0, 1))[:, None]
    mk = (ms(np.clip(u / .24, 0, 1))[None] * (1 - down) + ms(np.clip(u / .05, 0, 1))[None] * down)[..., None]
    # behind the soft edge of the picture the shoreline runs on, so nothing goes dark there
    under = pano[:, W:2 * W].copy(); under[:, :W // 2] = pano[:, :W][:, ::-1][:, :W // 2]; under[:, W // 2:] = pano[:, 2 * W:][:, ::-1][:, W // 2:]
    pano[:, W:2 * W] = under * (1 - mk) + tall * mk
    pano = np.asarray(pic(pano).resize((1800, round(H * 1800 / (3 * W))), Image.LANCZOS)).astype(float)
    im = Image.fromarray(pano.astype('uint8')).convert('RGBA'); f = 1800 / (3 * W)
    lan = [Image.open(f'public/media/sky-lantern-{i}.webp').convert('RGBA') for i in (1, 2, 3)]
    for side in (0, 1):
        for q in range(150):
            d = r.random() ** .75; y = up + 900 - d * 1150; h = 4 + 5 * r.random() + (d ** 2) * (34 if q % 7 == 0 else 12)
            x = r.random() * (W * 1.12); x = (W * 1.12 - x) if side == 0 else (W * 1.88 + x)
            g = lan[q % 3]; g = g.resize((max(2, round(g.width * h / g.height)), max(3, round(h))), Image.LANCZOS)
            g.putalpha(g.getchannel('A').point(lambda v, o=.55 + .45 * r.random(): int(v * o)))
            im.alpha_composite(g, (int(np.clip(x * f, 0, 1800 - g.width)), int(y * f)))
    pano = np.asarray(im.convert('RGB')).astype(float)
    # the opening pier, carried on to both sides with the same shoreline
    full = np.asarray(Image.fromarray(pano.astype('uint8')).resize((3 * W, H), Image.LANCZOS)).astype(float); sh = 261
    L, R = full[sh:sh + th, W - 720:W].copy(), full[sh:sh + th, 2 * W:2 * W + 720].copy()
    # same midnight blue as the picture, keeping only the lanterns of the wide lake sky
    part = np.concatenate([pier[:, 560:], np.where(pier[:, 360:460].max(2, keepdims=True) < 90, pier[:, 360:460], np.nan)], 1)
    part = np.where(part.max(2, keepdims=True) < 105, part, np.nan); tone = np.nan_to_num(np.nanmedian(part[:1230], 1), nan=15.)
    tone = np.concatenate([tone, np.repeat(tone[-1:], th - 1230, 0)]); tone = ndi.gaussian_filter1d(tone, 14, axis=0)[:, None]
    lakesky = sky[sh:sh + th][:, None]; k = ms(np.clip((np.arange(th) - 1150) / 75, 0, 1))[:, None, None]
    def side(S):
        light = np.clip((S - lakesky).max(2, keepdims=True) / 60 - .25, 0, 1)
        return (tone * (1 - light) + S * light) * (1 - k) + S * k
    L, R = side(L), side(R)
    # flowers and deck finish just outside the picture instead of being cut
    rowy = np.arange(th)[:, None]; reach = 38 + np.clip(rowy - 1780, 0, None) * .9
    near = ms(np.clip((reach + 34 - np.arange(720)[None]) / 34, 0, 1)) * ms(np.clip((rowy - 1570) / 40, 0, 1))
    R = R * (1 - near[..., None]) + pier[:, ::-1] * near[..., None]
    near = near[:, ::-1]; L = L * (1 - near[..., None]) + pier[:, ::-1] * near[..., None]
    row = np.concatenate([pier_a[:, 0], np.ones(1280)])[:, None]; high = 1 - ms(np.clip((rowy - 1130) / 90, 0, 1))
    xs = np.arange(720)[None]; ml = ms(np.clip(xs / 170, 0, 1)); mr = ms(np.clip((719 - xs) / 60, 0, 1)); keep = 1 - (1 - ml * mr) * high
    low = ms(np.clip(np.minimum(xs, 719 - xs) / 26, 0, 1)); keep = keep * (1 - (1 - low) * (1 - high) * (rowy < 1540))
    mid = pier * keep[..., None] + np.where(xs[..., None] < 360, L[:, ::-1], R[:, ::-1]) * (1 - keep[..., None])
    ma = ta_pier * keep + row * (1 - keep)
    # the picture lies on top of this one: together they must fade like the sides do
    css = np.clip(xs / 158, 0, 1) * np.clip((719 - xs) / 58, 0, 1) * ta_pier
    ma = np.where(rowy < pier_up, np.clip((ma - css) / np.maximum(1 - css, .02), 0, 1), ma)
    c = np.concatenate([L, mid, R], 1); ca = np.concatenate([np.repeat(row, 720, 1), ma, np.repeat(row, 720, 1)], 1)
    dim = 1 - .4 * ms(np.clip((np.abs(np.arange(2160) - 1080) / 1080 - .3) / .7, 0, 1))
    save(pic(np.dstack([c * dim[None, :, None], ca * 255])).resize((1800, round(th * 1800 / 2160)), Image.LANCZOS), 'pier-wide', 80)
    x = np.abs(np.arange(1800) - 900) / 900; fall = 1 - .42 * ms(np.clip((x - .3) / .7, 0, 1))
    al = np.asarray(Image.fromarray((a * 255).astype('uint8')).resize((1, pano.shape[0]))).astype(float)
    save(pic(np.dstack([pano * fall[None, :, None], np.repeat(al, 1800, 1)])), 'lake-wide', 80)

    # ---------- drifting clouds: layered noise, moonlit above and amber below
    def cloud(seed, w, h, cut, col_a, col_b, name):
        r = np.random.default_rng(seed); n = np.zeros((h, w)); amp = 1
        for o in range(6):
            s = 150 / 2 ** o
            n += amp * (lambda z: z / z.std())(ndi.gaussian_filter(r.standard_normal((h, w)), (s * .55, s), mode='wrap')); amp *= .52
        n = (n - n.min()) / (n.max() - n.min())
        al = np.clip((n - cut) / (1 - cut), 0, 1) ** 1.25
        yy = np.linspace(0, 1, h)[:, None]
        al *= np.clip(np.minimum(yy, 1 - yy) / .3, 0, 1) ** 1.2
        xx = np.linspace(0, 1, w)[None]; al = al * np.clip(np.minimum(xx, 1 - xx) / .16, 0, 1)
        shade = np.clip((ndi.gaussian_filter(n, 6) - ndi.gaussian_filter(np.roll(n, 14, 0), 10)) * 7 + .5, 0, 1)[..., None]
        save(pic(np.dstack([np.array(col_a) * (1 - shade) + np.array(col_b) * shade, al * 255])), name, 60)
    cloud(4, 1100, 620, .42, [30, 42, 74], [96, 104, 136], 'cloud-far')
    cloud(11, 1100, 520, .44, [96, 66, 60], [186, 140, 112], 'cloud-near')

    # ---------- the venue: arch, dock and name sign, deepened a little to sit in the night sky
    v = Image.open('public/Paradise in Bolgoda Sunset Wedding Dock.png').convert('RGB').crop((0, 410, 979, 1496))
    a = arr(v); dusk = np.clip(1 - np.arange(a.shape[0]) / 420, 0, 1)[:, None, None]
    save(pic(a * (1 - .3 * dusk)).resize((860, 954), Image.LANCZOS), 'venue', 82)
