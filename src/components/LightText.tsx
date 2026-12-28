import { useEffect, useRef } from 'react';
import { clamp, mix, reduced, smooth } from '../lib/sky';

interface Light { x: number; y: number; fx: number; fy: number; r: number; wait: number; tw: number; bend: number; out: number; dx: number; dy: number }

/** Words written in small lights: they gather from the water, glimmer, and drift away once `leaving` is set. */
export default function LightText({ lines, start, leaving }: { lines: { tall: readonly string[]; wide: readonly string[] }; start: boolean; leaving: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const gone = useRef(false);
  gone.current = leaving;

  useEffect(() => {
    if (!start) return;
    const cv = ref.current!, ctx = cv.getContext('2d')!, calm = reduced();
    const word = document.createElement('canvas'), wc = word.getContext('2d', { willReadFrequently: true })!;
    const glow = document.createElement('canvas'); glow.width = glow.height = 32;
    { const g = glow.getContext('2d')!, f = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      f.addColorStop(0, 'rgba(255,248,226,1)'); f.addColorStop(0.16, 'rgba(255,222,160,.95)'); f.addColorStop(0.4, 'rgba(255,176,82,.28)'); f.addColorStop(1, 'rgba(217,120,40,0)');
      g.fillStyle = f; g.fillRect(0, 0, 32, 32); }
    const lit = document.createElement('canvas'); // the finished words, kept as one picture while they wait
    let settled = false;
    let lights: Light[] = [], W = 0, H = 0, raf = 0, t0 = performance.now(), left = 0;

    const build = () => {
      settled = false;
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = word.width = W * dpr; cv.height = word.height = H * dpr;
      const wide = W / H > 0.85, rows = wide ? lines.wide : lines.tall;
      wc.setTransform(dpr, 0, 0, dpr, 0, 0); wc.textAlign = 'center'; wc.textBaseline = 'alphabetic';
      const font = (s: number) => { wc.font = `400 ${s}px Italiana, Georgia, serif`; };
      font(100);
      const size = Math.min((W * (wide ? 0.62 : 0.8) * 100) / Math.max(...rows.map((r) => wc.measureText(r).width)), H * (wide ? 0.125 : 0.092));
      font(size);
      const first = wide ? H * 0.175 : H * 0.065 + size * 0.78;
      const g = wc.createLinearGradient(0, first - size, 0, first + size * (rows.length - 1)); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffc56b');
      wc.fillStyle = g; rows.forEach((r, i) => wc.fillText(r, W / 2, first + i * size * 0.98));
      // one light for every small step along the letters
      const data = wc.getImageData(0, 0, word.width, word.height).data, step = Math.max(2, size / 24), at: [number, number][] = [];
      for (let y = 0; y < first + size * rows.length && y < H; y += step) for (let x = 0; x < W; x += step) {
        const px = Math.round((x + (Math.random() - 0.5) * step * 0.7) * dpr), py = Math.round((y + (Math.random() - 0.5) * step * 0.7) * dpr);
        if (px >= 0 && py >= 0 && px < word.width && data[(py * word.width + px) * 4 + 3] > 120) at.push([px / dpr, py / dpr]);
      }
      lights = at.map(([x, y]) => {
        const far = Math.abs(x - W / 2) / (W / 2);
        return { x, y, fx: W / 2 + (Math.random() - 0.5) * W * 1.15, fy: H * (0.42 + Math.random() * 0.6), r: size * (0.045 + Math.random() ** 3 * 0.085), wait: (x / W) * 0.9 + Math.random() * 0.9, tw: Math.random() * 6.28, bend: (Math.random() - 0.5) * W * 0.3, out: far * 0.45 + Math.random() * 0.55, dx: (x - W / 2) * 0.35 + (Math.random() - 0.5) * W * 0.3, dy: -H * (0.06 + Math.random() * 0.26) };
      });
    };

    const frame = (now: number) => {
      const t = calm ? 99 : (now - t0) / 1000;
      if (gone.current && !left) left = now;
      const away = left ? (now - left) / 1000 : 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      if (away > 3) return; // all lights have gone
      if (t > 4 && !left) {
        if (!settled) {
          settled = true; lit.width = cv.width; lit.height = Math.round(cv.height * 0.34); const l = lit.getContext('2d')!, k = cv.width / W;
          l.globalAlpha = 0.8; l.drawImage(word, 0, 0); l.setTransform(k, 0, 0, k, 0, 0); l.globalCompositeOperation = 'lighter'; l.globalAlpha = 0.55;
          for (const p of lights) l.drawImage(glow, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(lit, 0, 0);
        const k = cv.width / W; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < lights.length; i += 7) { // a few lights at a time catch the eye
          const p = lights[i], a = Math.max(0, Math.sin(now * 0.0016 + p.tw * 3)) ** 4; if (a < 0.03 || calm) continue;
          ctx.globalAlpha = a; const r = p.r * 1.7; ctx.drawImage(glow, p.x - r, p.y - r, r * 2, r * 2);
        }
        raf = requestAnimationFrame(frame); return;
      }
      // a faint solid letter under the lights keeps the words easy to read
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.8 * smooth((t - 1.9) / 1.6) * (1 - smooth(away / 0.7)); ctx.drawImage(word, 0, 0);
      const k = cv.width / W; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalCompositeOperation = 'lighter';
      for (const p of lights) {
        const a = smooth(clamp((t - p.wait) / 1.9)); if (!a) continue;
        const o = calm ? 0 : clamp((away - p.out) / 1.9), e = o * o * (2 - o);
        const x = mix(p.fx, p.x, a) + Math.sin(a * Math.PI) * p.bend + p.dx * e + Math.sin(o * 5 + p.tw) * 14 * o, y = mix(p.fy, p.y, a) + p.dy * e;
        const life = calm ? 1 - smooth(away / 0.6) : 1 - smooth(o);
        ctx.globalAlpha = life * Math.min(1, a * 1.6) * (0.62 + 0.38 * Math.sin(now * 0.0021 + p.tw * 3));
        const r = p.r * (1 + (1 - a) * 0.8 + o * 1.1); ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
      }
      raf = requestAnimationFrame(frame);
    };

    build(); raf = requestAnimationFrame(frame);
    const onResize = () => { if (cv.clientWidth !== W || Math.abs(cv.clientHeight - H) > 120) build(); };
    addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', onResize); };
  }, [start]);

  return <div className={`light-text ${leaving ? 'leaving' : ''}`} aria-hidden="true"><canvas ref={ref} /></div>;
}
