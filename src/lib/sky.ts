/**
 * One midnight sky behind the whole page.
 *  - the pier      opening picture → release video → the same pier without its lantern, sinking away
 *  - the sky       bare night, stars, clouds and lanterns at several depths; it never cuts, and scrolling
 *                  climbs from its amber horizon into the dark
 *  - the lake      the journey's end: the camera sinks back to the water
 *  - the guide     the heart lantern: it takes over from the video's last frame and leads the guest
 */
import gsap from 'gsap';
import track from './heart-track.json';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The heart curve: t 0…1, x and y roughly −0.5…0.5 of its width; t = 0 is the notch at the top */
/** n points spaced evenly around the heart, starting at the notch */
export const heartRing = (n: number) => {
  const pts = Array.from({ length: 721 }, (_, i) => heartPoint(i / 720)), len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return Array.from({ length: n }, (_, k) => pts[len.findIndex((l) => l >= (len[720] * k) / n)]);
};
export const heartPoint = (t: number) => {
  const a = t * Math.PI * 2;
  return { x: (16 * Math.sin(a) ** 3) / 32, y: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 32 };
};

const PICTURE = 1280 / 720; // height / width of the opening picture and video
const EXTRA = 620 / 1280; // painted sky above the closing plate, in picture heights
const HEART = track.aspect;
const LAKE = 1672 / 941, LAKE_EXTRA = 560 / 1672; // the finale's picture, and the painted sky above it
const FIRST = { x: 0.497, y: 0.345, w: 0.247 }; // the heart in the couple's hands
const LAST = track.last[track.last.length - 1];

/** How busy the sky is while each section is on screen */
const MOOD: Record<string, { far: number; mid: number; near: number; dust: number }> = {
  hero: { far: 0.65, mid: 0.8, near: 0.9, dust: 0.7 },
  invite: { far: 0.55, mid: 0.55, near: 0.7, dust: 0.8 },
  couple: { far: 0.45, mid: 0.3, near: 0.35, dust: 0.6 },
  countdown: { far: 0.6, mid: 0.4, near: 0.5, dust: 0.7 },
  timeline: { far: 0.5, mid: 0.35, near: 0.4, dust: 0.8 },
  venue: { far: 0.6, mid: 0.45, near: 0.5, dust: 0.7 },
  gallery: { far: 0.55, mid: 0.5, near: 0.6, dust: 0.6 },
  rsvp: { far: 0.4, mid: 0.2, near: 0.35, dust: 0.4 },
  farewell: { far: 0.7, mid: 0.4, near: 0.45, dust: 0.8 },
};
const IDS = Object.keys(MOOD), END = IDS.length - 1; // the finale

/** Shared state: the opening and the RSVP animate these with GSAP. */
export const show = {
  stage: 'still' as 'still' | 'video' | 'rising' | 'sky',
  handover: 0, // the live heart appearing over the filmed one
  self: 0, // 0–1 the heart's own flight when the video cannot play
  tilt: 0, // 0–1 camera rising from the pier into the sky
  sent: false,
  sentLit: 0,
  lift: 0,
};

/** Paths other sections share with the guide */
export const links: {
  trailX?: (pageY: number) => number;
  finalNotch?: () => { x: number; y: number };
} = {};

interface Pose { x: number; y: number; h: number; o: number; lit: number }
interface Way { at: number; pose: () => Pose; drive?: 'trail' }
interface Lantern { x: number; y: number; z: number; p: number; v: number; i: number; k: 0 | 1 | 2 }
interface Ember { x: number; y: number; vx: number; vy: number; life: number; r: number }

const embers: Ember[] = [];
/** Lets a section release golden dust into the sky */
export const spark = (x: number, y: number, n = 1) => {
  for (let i = 0; i < n && embers.length < 170; i++)
    embers.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: -12 - Math.random() * 46, life: 0.7 + Math.random() * 0.5, r: 4 + Math.random() * 10 });
};

export function startSky(root: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const pier = $('.pier'), still = $('.pier-still'), video = $<HTMLVideoElement>('.pier-video'), end = $('.pier-end'), wideImg = $<HTMLImageElement>('.pier-wide');
  const base = $('.sky-base'), farSky = $('.sky-far'), midSky = $('.sky-mid'), lake = $('.lake'), lakeImg = $<HTMLImageElement>('.lake-plate'), lakeWide = $<HTMLImageElement>('.lake-wide'), filmImg = $('.guide-film');
  const stars = $('.stars'), cloudA = $('.cloud-a'), cloudB = $('.cloud-b'), cloudC = $('.cloud-c'), hint = $('.hint-glow');
  const guide = $('.guide'), litImg = $('.guide-lit'), halo = $('.guide-halo'), beam = $('.guide-beam');
  const canvas = $<HTMLCanvasElement>('.stage canvas'), g = canvas.getContext('2d')!;
  const calm = reduced();

  let vw = 0, vh = 0, sh = 0, wide = false, W = 0, H = 0, L = 0;
  let tile = 0, LW = 0, LH = 0, LT = 0, lastLake = 0, reach = 1;
  let tops: number[] = [], ways: Way[] = [], rsvp = { top: 0, h: 0 };
  let y = scrollY, fresh = true, lastTilt = 0, travel = 0;
  const pose: Pose = { x: 0, y: 0, h: 0, o: 1, lit: 1 };

  { // a tile of stars
    const c = document.createElement('canvas'); c.width = c.height = 640; const s = c.getContext('2d')!;
    for (let i = 0; i < 190; i++) {
      const b = Math.random(), r = b > 0.95 ? 1.35 : b > 0.75 ? 0.85 : 0.5;
      s.fillStyle = `rgba(${b > 0.6 ? '255,240,213' : '205,218,255'},${0.2 + b * 0.6})`;
      s.beginPath(); s.arc(Math.random() * 640, Math.random() * 640, r, 0, 7); s.fill();
    }
    stars.style.backgroundImage = `url(${c.toDataURL()})`;
  }

  function layout() {
    vw = document.documentElement.clientWidth;
    vh = $('.probe-l').offsetHeight; sh = $('.probe-s').offsetHeight;
    wide = vw / vh > 0.85;
    document.documentElement.classList.toggle('is-wide', wide);
    W = wide ? Math.max(vh * 0.66, vw / 2.95) : Math.max(vw, vh / PICTURE);
    H = W * PICTURE; L = (vw - W) / 2;
    for (const e of [still, video]) e.style.cssText += `;left:${L}px;top:0;width:${W}px;height:${H}px`;
    end.style.cssText += `;left:${L}px;top:${-EXTRA * H}px;width:${W}px;height:${H * (1 + EXTRA)}px`;
    if (wide) {
      wideImg.style.cssText = `left:${L - W}px;top:${-EXTRA * H}px;width:${W * 3}px;height:${H * (1 + EXTRA)}px`;
      if (!wideImg.getAttribute('src')) wideImg.src = '/media/pier-wide.webp';
    }
    tile = Math.max(vw * LAKE, vh * 1.02);
    for (const e of [farSky, midSky]) { e.style.height = `${tile * 2}px`; e.style.backgroundSize = `${vw}px ${tile}px`; }
    LW = wide ? Math.max(vh / LAKE, vw / 2.95) : Math.max(vw, vh / LAKE); LH = LW * LAKE; LT = (vh - LH) * (wide ? 0.7 : 0.5);
    const ll = (vw - LW) / 2, lt = LT - LAKE_EXTRA * LH, lh2 = LH * (1 + LAKE_EXTRA);
    lakeImg.style.cssText = `left:${ll}px;top:${lt}px;width:${LW}px;height:${lh2}px`;
    lakeWide.style.cssText = `left:${ll - LW}px;top:${lt}px;width:${LW * 3}px;height:${lh2}px`;
    hint.style.transform = `translate(${L + FIRST.x * W}px,${FIRST.y * H}px)`;
    hint.style.setProperty('--s', `${FIRST.w * W}px`);
    const dpr = Math.min(devicePixelRatio || 1, wide ? 1.25 : 1.5);
    canvas.width = vw * dpr; canvas.height = vh * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    measure(); fresh = true;
  }

  function measure() {
    const box = (id: string) => { const e = document.getElementById(id)!; return { top: e.getBoundingClientRect().top + scrollY, h: e.offsetHeight }; };
    const at = (id: string, q: number) => { const b = box(id); return b.top + q * (b.h - sh); };
    const p = (x: number, yy: number, h: number, o = 1, lit = 1) => () => ({ x: x * vw, y: yy * sh, h: h * sh, o, lit });
    const w = wide, tl = box('timeline'), ga = box('gallery');
    tops = IDS.map((id) => box(id).top); rsvp = box('rsvp'); reach = Math.max(1, tops[END]);
    const home = w ? p(0.71, 0.47, 0.36, 1, 0) : p(0.5, 0.62, 0.27, 1, 0);
    const list: Way[] = [
      { at: 0, pose: p(0.5, w ? 0.17 : 0.18, w ? 0.22 : 0.17) },
      { at: at('hero', 1), pose: p(0.5, 0.24, 0.17) },
      { at: at('invite', 0.02), pose: p(0.5, 0.46, 0.19) }, // the card is born from its light
      { at: at('invite', 0.4), pose: p(w ? 0.22 : 0.5, w ? 0.42 : 0.1, w ? 0.22 : 0.12) },
      { at: at('invite', 1), pose: p(w ? 0.22 : 0.5, w ? 0.36 : 0.1, w ? 0.22 : 0.12) },
      { at: at('couple', 0) - sh * 0.2, pose: p(0.5, 0.3, 0.12) },
      { at: at('couple', 0.03), pose: p(0.5, 0.34, 0.12, 0) }, // one light becomes two…
      { at: at('couple', 0.6), pose: p(0.5, 0.545, 0.1, 0) },
      { at: at('couple', 0.68), pose: p(0.5, 0.545, 0.1, 1) }, // …and two become one
      { at: at('couple', 1), pose: p(0.5, 0.545, 0.1, 1) },
      { at: at('countdown', 0) - sh * 0.35, pose: p(0.5, 0.36, 0.13) },
      { at: at('countdown', 0), pose: p(0.5, 0.5, 0.16, 0) },
      { at: at('countdown', 1), pose: p(0.5, 0.5, 0.14, 0) },
      { at: tl.top - sh * 0.3, pose: () => trail(y), drive: 'trail' },
      { at: tl.top + tl.h - sh * 0.75, pose: () => trail(y), drive: 'trail' },
      { at: at('venue', 0.1), pose: p(w ? 0.7 : 0.5, 0.86, 0.13) },
      { at: at('venue', 0.55), pose: p(w ? 0.62 : 0.37, w ? 0.55 : 0.43, w ? 0.12 : 0.08) }, // lights the entrance…
      { at: at('venue', 0.78), pose: p(w ? 0.9 : 0.85, w ? 0.2 : 0.18, w ? 0.14 : 0.09) }, // …then watches over it
      { at: at('venue', 1), pose: p(w ? 0.9 : 0.85, w ? 0.18 : 0.17, w ? 0.14 : 0.09) },
      { at: ga.top, pose: p(w ? 0.93 : 0.88, w ? 0.24 : 0.2, 0.1) },
      { at: ga.top + ga.h - sh * 1.2, pose: p(w ? 0.93 : 0.9, w ? 0.3 : 0.12, 0.1) },
      { at: rsvp.top - sh * 0.05, pose: () => ({ ...home(), lit: 0.12 }) },
      { at: rsvp.top, pose: home },
      { at: rsvp.top + (w ? rsvp.h - sh : sh * 0.14), pose: home },
      { at: rsvp.top + (w ? rsvp.h - sh * 0.5 : sh * 0.58), pose: () => ({ ...home(), o: 0 }) },
      { at: at('farewell', 0.2), pose: p(0.5, 0.52, 0.03, 0) },
      { at: at('farewell', 0.3), pose: p(0.5, 0.47, 0.045) }, // released once more, from the couple's own hands
      { at: at('farewell', 0.72), pose: () => notch() },
      { at: at('farewell', 1), pose: () => notch() },
    ];
    ways = list.sort((a, b) => a.at - b.at);
  }
  const notch = (): Pose => { const n = links.finalNotch?.() ?? { x: vw / 2, y: sh * 0.2 }; return { ...n, h: sh * (wide ? 0.085 : 0.062), o: 1, lit: 1 }; };
  const trail = (s: number): Pose => ({ x: links.trailX?.(s + sh * 0.58) ?? vw / 2, y: sh * 0.58, h: sh * (wide ? 0.13 : 0.105), o: 1, lit: 1 });

  function guideAt(s: number): Pose {
    const i = ways.findIndex((w) => w.at > s);
    if (i <= 0) return ways[i === 0 ? 0 : ways.length - 1].pose();
    const a = ways[i - 1], b = ways[i];
    if (a.drive && a.drive === b.drive) return trail(s);
    const t = smooth((s - a.at) / (b.at - a.at || 1)), A = a.pose(), B = b.pose();
    return { x: mix(A.x, B.x, t), y: mix(A.y, B.y, t), h: mix(A.h, B.h, t), o: mix(A.o, B.o, t), lit: mix(A.lit, B.lit, t) };
  }

  /* ---------- lanterns ---------- */
  const sprite = (src: string) => { const i = new Image(); i.src = `/media/${src}.webp`; return i; };
  const bodies = [1, 2, 3].map((n) => sprite(`sky-lantern-${n}`)), blurred = sprite('sky-lantern-near');
  const glow = document.createElement('canvas'); glow.width = glow.height = 64;
  { const c = glow.getContext('2d')!, r = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,240,213,1)'); r.addColorStop(0.18, 'rgba(255,205,125,.75)'); r.addColorStop(0.5, 'rgba(217,154,56,.18)'); r.addColorStop(1, 'rgba(217,154,56,0)');
    c.fillStyle = r; c.fillRect(0, 0, 64, 64); }
  // distant lanterns are a few pixels tall: one small drawing serves them all
  const tiny = document.createElement('canvas'); tiny.width = 20; tiny.height = 26;
  { const c = tiny.getContext('2d')!, r = c.createLinearGradient(0, 2, 0, 24);
    r.addColorStop(0, '#a85a20'); r.addColorStop(0.6, '#f0993a'); r.addColorStop(1, '#ffe2a0');
    c.fillStyle = r; c.beginPath(); c.moveTo(4, 5); c.quadraticCurveTo(10, 0, 16, 5); c.lineTo(17, 12); c.lineTo(14.5, 23); c.quadraticCurveTo(10, 25.5, 5.5, 23); c.lineTo(3, 12); c.fill(); }

  const small = innerWidth < 760;
  const make = (k: 0 | 1 | 2, n: number) => Array.from({ length: n }, (_, i): Lantern => ({ k, i, x: Math.random(), y: Math.random() * 1.2 - 0.1, z: Math.random(), p: Math.random() * 6.28, v: 0.65 + Math.random() * 0.7 }));
  const far = make(0, small ? 70 : 130), mid = make(1, small ? 9 : 16), near = make(2, small ? 4 : 6);
  const dust = make(0, small ? 26 : 50);
  const ripples = make(0, small ? 34 : 60);
  const mood = { far: 0, mid: 0, near: 0, dust: 0 };

  /** dy: how far the sky slid this frame (pixels, positive = everything sinks) */
  function draw(t: number, dt: number, dy: number, horizon: number) {
    g.clearRect(0, 0, vw, vh);
    const go = (q: Lantern, speed: number, depth: number, pad: number) => {
      q.y -= dt * speed * q.v; q.y += (dy / vh) * depth;
      if (q.y < -pad) { q.y += 1 + 2 * pad; q.x = Math.random(); } else if (q.y > 1 + pad) { q.y -= 1 + 2 * pad; q.x = Math.random(); }
    };
    // while the pier is in view, lanterns belong to the sky above it
    const clear = (py: number) => smooth((horizon - py) / (vh * 0.3));
    for (const q of far) {
      go(q, 0.006 + q.z * 0.006, 0.12 + q.z * 0.16, 0.04);
      const a = clamp((mood.far - q.i / far.length) * 12) * (0.35 + q.z * 0.6) * clear(q.y * vh) * (0.82 + 0.18 * Math.sin(t * 1.7 * q.v + q.p));
      if (a < 0.02) continue;
      const s = 2.6 + q.z * q.z * 7.5, px = q.x * vw + Math.sin(t * 0.2 * q.v + q.p) * 6, py = q.y * vh;
      if (s > 5) { g.globalAlpha = a * 0.45; g.drawImage(glow, px - s * 1.7, py - s * 1.5, s * 3.4, s * 3.4); }
      g.globalAlpha = a; g.drawImage(tiny, px - s / 2, py - s * 0.65, s, s * 1.3);
    }
    for (const q of mid) {
      go(q, 0.013 + q.z * 0.01, 0.4 + q.z * 0.35, 0.1);
      const a = clamp((mood.mid - q.i / mid.length) * 7) * clear(q.y * vh) * (q.z > 0.45 || q.x < 0.07 || q.x > 0.93 ? 0.95 : 0.3), im = bodies[q.i % 3];
      if (a < 0.02 || !im.naturalWidth) continue;
      const big = q.z > 0.45, x = big ? (q.p > 3.14 ? q.x * 0.07 : 0.93 + q.x * 0.07) : q.x;
      const s = mix(20, small ? 56 : 92, q.z * q.z), px = x * vw + Math.sin(t * 0.25 * q.v + q.p) * 12, py = q.y * vh;
      g.globalAlpha = a * 0.55; g.drawImage(glow, px - s * 1.4, py - s * 1.1, s * 2.8, s * 2.8);
      g.globalAlpha = a; g.save(); g.translate(px, py); g.rotate(Math.sin(t * 0.4 * q.v + q.p) * 0.07); g.drawImage(im, -s * 0.4, -s / 2, s * 0.8, s); g.restore();
    }
    for (const q of near) {
      go(q, 0.03 + q.z * 0.014, 1 + q.z * 0.3, 0.25);
      const a = clamp((mood.near - q.i / near.length) * 5) * clear(q.y * vh) * 0.72;
      if (a < 0.02 || !blurred.naturalWidth) continue;
      const s = mix(small ? 90 : 150, small ? 140 : 250, q.z), left = (q.i & 1) === 0;
      const px = (left ? -0.02 - q.x * 0.03 : 1.02 + q.x * 0.03) * vw + Math.sin(t * 0.3 + q.p) * 10;
      g.globalAlpha = a; g.drawImage(blurred, px - s * 0.42, q.y * vh - s / 2, s * 0.84, s);
    }
    for (const q of dust) {
      go(q, 0.008 + q.z * 0.01, 0.6, 0.04);
      const a = clamp((mood.dust - q.i / dust.length) * 6) * Math.pow(0.5 + 0.5 * Math.sin(t * 1.2 * q.v + q.p), 2) * 0.9;
      if (a < 0.02) continue;
      const s = 5 + q.z * 9; g.globalAlpha = a; g.drawImage(glow, (q.x + Math.sin(t * 0.12 * q.v + q.p) * 0.05) * vw - s / 2, q.y * vh - s / 2, s, s);
    }
    if (lastLake > 0.5) for (const q of ripples) { // warm light breaking on the water
      const a = Math.pow(Math.max(0, Math.sin(t * 0.9 * q.v + q.p)), 3) * 0.6 * (lastLake - 0.5) * 2, side = q.i & 1;
      const u = side ? 0.7 + q.x * 0.6 : 0.3 - q.x * 0.6, v = 0.595 + q.z * q.z * 0.3, wd = (10 + q.z * 46) * (LW / 480);
      if (a < 0.02) continue;
      g.globalAlpha = a; g.drawImage(glow, (vw - LW) / 2 + u * LW - wd / 2, LT + v * LH, wd, 3.4);
    }
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i]; e.life -= dt * 0.55;
      if (e.life <= 0) { embers.splice(i, 1); continue; }
      e.x += e.vx * dt; e.y += e.vy * dt + dy * 0.8; e.vx *= 0.985;
      g.globalAlpha = clamp(e.life); g.drawImage(glow, e.x - e.r / 2, e.y - e.r / 2, e.r, e.r);
    }
    g.globalAlpha = 1;
  }

  /* ---------- one frame ---------- */
  function frame(time: number, ms: number) {
    if (document.hidden) return;
    const dt = Math.min(ms, 60) / 1000, before = y;
    y = calm || fresh ? scrollY : mix(y, scrollY, 1 - Math.exp(-dt * 9));
    const drop = H * (1 + EXTRA) + vh * 0.1, sink = show.tilt * drop;
    // the way home: in the last section the camera sinks back towards the lake
    const home = show.stage === 'sky' ? smooth((y - (tops[END] - sh * 0.75)) / (sh * 1.35)) : 0;
    const dy = clamp(before - y, -140, 140) * 0.6 + (show.tilt - lastTilt) * drop - (home - lastLake) * vh * 0.9;
    lastLake = home;
    if (y > tops[END - 2] - sh) loadLake();
    lake.style.visibility = home > 0 ? 'visible' : 'hidden';
    lake.style.transform = `translate3d(0,${((1 - home) * vh * 1.42).toFixed(1)}px,0)`;
    lastTilt = show.tilt; travel += dy;

    let target: Pose, horizon = Infinity;
    if (show.stage !== 'sky') {
      const n = show.stage === 'video' ? video.currentTime * track.fps - (track.frames - track.last.length) : 1e9;
      const f = track.last[clamp(Math.floor(n), 0, track.last.length - 1)];
      const at = show.self > 0 && show.self < 1 ? [mix(FIRST.x, LAST[0], show.self), mix(FIRST.y, LAST[1], show.self), mix(FIRST.w, LAST[2], show.self)] : f;
      if (show.stage === 'video') show.handover = clamp((n - 19) / 9);
      target = { x: L + at[0] * W, y: at[1] * H, h: at[2] * W * HEART, o: show.handover, lit: 1 };
      if (show.stage === 'rising') {
        const k = smooth((show.tilt - 0.02) / 0.98), to = ways[0].pose();
        target = { x: mix(target.x, to.x, k), y: mix(target.y, to.y, k) - Math.sin(clamp(show.tilt * 2.4) * Math.PI) * sh * 0.03, h: mix(target.h, to.h, k), o: 1, lit: 1 };
      }
      pier.style.transform = `translate3d(0,${sink.toFixed(1)}px,0)`;
      horizon = show.stage === 'rising' ? sink - EXTRA * H * 0.35 : -vh;
      const m = MOOD.hero, k = smooth(show.tilt * 1.8);
      mood.far = m.far * k; mood.mid = m.mid * k; mood.near = m.near * smooth(show.tilt * 1.6 - 0.35); mood.dust = m.dust * k;
      Object.assign(pose, target);
    } else {
      const c = { ...MOOD.hero };
      IDS.forEach((id, i) => { if (!i) return; const a = smooth((y - (tops[i] - sh * 0.8)) / (sh * 0.8)); for (const k of ['far', 'mid', 'near', 'dust'] as const) c[k] = mix(c[k], MOOD[id][k], a); });
      Object.assign(mood, c);
      if (home > 0) horizon = (1 - home) * vh * 1.42 + LT + LH * 0.5;
      target = guideAt(y);
      const inRsvp = y > rsvp.top - sh * 0.5 && y < rsvp.top + rsvp.h;
      if (show.sent && inRsvp) {
        const e = smooth(show.lift);
        target.lit = Math.max(target.lit, show.sentLit);
        target.y -= e * (target.y + target.h * 0.3); target.x += Math.sin(show.lift * 5) * vw * 0.03 + (wide ? 0 : smooth(show.lift * 2.2) * vw * 0.39); // on phones it passes beside the thank-you, not over it
        target.h *= 1 - (wide ? e : smooth(show.lift * 2.2)) * 0.7; target.o *= 1 - smooth((show.lift - 0.88) / 0.12);
      }
      if (calm && y > sh * 0.4 && !inRsvp) target.o = 0;
      const k = calm || fresh ? 1 : 1 - Math.exp(-dt * 7);
      for (const q of ['x', 'y', 'h', 'o', 'lit'] as const) pose[q] = mix(pose[q], target[q], k);
      fresh = false;
    }

    // the filmed heart must match exactly, so the live one starts moving only as the camera rises
    const life = calm ? 0 : show.stage === 'sky' ? 1 : show.stage === 'rising' ? smooth(show.tilt * 3) : 0;
    const bob = Math.sin(time * 1.05) * pose.h * 0.035 * life, sway = Math.sin(time * 0.75) * 2.4 * life;
    guide.style.transform = `translate3d(${pose.x.toFixed(1)}px,${(pose.y + bob).toFixed(1)}px,0) scale(${(pose.h / (320 * HEART)).toFixed(4)}) rotate(${sway.toFixed(2)}deg)`;
    guide.style.opacity = pose.o.toFixed(3); guide.style.visibility = pose.o < 0.01 ? 'hidden' : 'visible';
    // the filmed heart turns into the engraved one while it climbs
    const film = show.stage === 'sky' ? 0 : 1 - smooth((show.tilt - 0.04) / 0.4);
    filmImg.style.opacity = film.toFixed(3);
    litImg.style.opacity = (smooth(pose.lit) * (film > 0.5 ? (1 - film) * 2 : 1)).toFixed(3); halo.style.opacity = pose.lit.toFixed(3);
    beam.style.opacity = (show.stage === 'sky' ? clamp(1 - y / (sh * 0.45)) : smooth((show.tilt - 0.72) / 0.28)).toFixed(3);

    const climb = show.stage === 'sky' ? clamp(y / reach) : 0;
    base.style.transform = `translate3d(0,${(-(1 - climb) * vh * 0.8 - (1 - smooth(show.tilt)) * vh * 0.05).toFixed(1)}px,0)`;
    [[farSky, 0.22, 5], [midSky, 0.5, 11]].forEach(([el, d, v]) => {
      const off = (((travel * (d as number) - (calm ? 0 : time * (v as number))) % tile) + tile) % tile;
      (el as HTMLElement).style.transform = `translate3d(0,${(off - tile).toFixed(1)}px,0)`;
    });
    farSky.parentElement!.style.opacity = (mood.far * 1.25).toFixed(3); midSky.parentElement!.style.opacity = clamp(mood.mid * 1.15).toFixed(3);
    stars.style.transform = `translate3d(0,${((((travel * 0.1) % 640) + 640) % 640 - 640).toFixed(1)}px,0)`;
    const band = vh * 1.9;
    [[cloudA, 0.22, 0.1], [cloudB, 0.36, 0.72], [cloudC, 0.85, 0.42]].forEach(([el, d, o], i) => {
      const cy = ((((travel * (d as number) + band * (o as number)) % band) + band) % band) - vh * 0.6;
      (el as HTMLElement).style.transform = `translate3d(${(Math.sin(time * 0.02 + i * 2) * 60).toFixed(1)}px,${cy.toFixed(1)}px,0)`;
    });

    if (!calm) {
      const moving = Math.abs(dy) + (show.lift > 0 && show.lift < 1 ? 7 : 0);
      if (pose.o > 0.6 && pose.lit > 0.8 && show.stage !== 'video' && embers.length < 60 && Math.random() < 0.06 + moving * 0.05)
        embers.push({ x: pose.x + (Math.random() - 0.5) * pose.h * 0.3, y: pose.y + pose.h * 0.45, vx: (Math.random() - 0.5) * 18, vy: 14 + Math.random() * 26, life: 1, r: 4 + Math.random() * 9 });
      draw(time, dt, dy, horizon);
    } else if (Math.random() < 0.05 || fresh) { draw(0, 0, 0, horizon); }
  }

  layout();
  let lw = vw, lh = vh;
  const onResize = () => { if (document.documentElement.clientWidth === lw && Math.abs($('.probe-l').offsetHeight - lh) < 2) return; layout(); lw = vw; lh = vh; };
  addEventListener('resize', onResize);
  const ro = new ResizeObserver(() => measure()); ro.observe(document.getElementById('journey')!);
  gsap.ticker.add(frame);
  function loadLake() { // the finale's picture is made ready long before the camera comes down to it
    if (!lakeImg.getAttribute('src')) { lakeImg.src = '/media/lake.webp'; lakeImg.decode().catch(() => {}); }
    if (wide && !lakeWide.getAttribute('src')) { lakeWide.src = '/media/lake-wide.webp'; lakeWide.decode().catch(() => {}); }
  }

  return {
    video, loadLake,
    setStage(s: typeof show.stage) {
      show.stage = s;
      video.style.opacity = s === 'video' ? '1' : '0';
      end.style.opacity = s === 'rising' ? '1' : '0';
      if (s === 'rising') { still.style.opacity = '0'; }
      if (s === 'sky') { pier.style.display = 'none'; video.removeAttribute('src'); video.load(); fresh = false; } // hidden, not removed: React still owns it
    },
    stop() { gsap.ticker.remove(frame); removeEventListener('resize', onResize); ro.disconnect(); },
  };
}
