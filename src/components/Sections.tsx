import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING } from '../lib/wedding';
import { clamp, heartPoint, heartRing, links, reduced, smooth, spark } from '../lib/sky';
import Lightbox from './Lightbox';

/** Builds a section's scroll animation once mounted and cleans it up afterwards. */
function useScene(ref: RefObject<HTMLElement | null>, build: (el: HTMLElement) => void | (() => void)) {
  useLayoutEffect(() => {
    if (reduced() || !ref.current) return;
    let extra: void | (() => void);
    const ctx = gsap.context(() => { extra = build(ref.current!); }, ref);
    return () => { extra?.(); ctx.revert(); };
  }, []);
}

/** Adds .seen once an element is on screen (soft light reveals). */
function useSeen(ref: RefObject<HTMLElement | null>, selector: string) {
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: 0.25 });
    ref.current!.querySelectorAll(selector).forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
}

const sticky = (el: HTMLElement): ScrollTrigger.Vars => ({ trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 });
const { bride, groom } = WEDDING;

export function Names({ as: Tag = 'h2' }: { as?: 'h1' | 'h2' }) {
  return (
    <Tag className="names" aria-label={`${bride.name} and ${groom.name}`}>
      <span className="gold">{bride.name}</span><em>&amp;</em><span className="gold">{groom.name}</span>
    </Tag>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, () => {
    gsap.to('.scroll-hint', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: '3% top', end: '14% top', scrub: true } });
    gsap.to('.hero-text', { yPercent: -22, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: '14% top', end: '60% top', scrub: true } });
  });
  return (
    <section id="hero" ref={ref}>
      <div className="pin">
        <div className="hero-text">
          <p className="soft">Together With Our Families</p>
          <Names as="h1" />
          <svg className="flourish" viewBox="0 0 300 40" aria-hidden="true">
            <path pathLength="1" d="M150 21C128 3 112 8 116 19s22 8 20-3-24-14-44-3-50 14-86 6" /><path pathLength="1" d="M150 21c22-18 38-13 34-2s-22 8-20-3 24-14 44-3 50 14 86 6" />
            <path pathLength="1" className="fine" d="M96 26c-14 8-32 8-46 3M204 26c14 8 32 8 46 3" /><path className="bead" d="M150 31c-5-4-7-6-7-9a3.600 3.600 0 0 1 7-1.200 3.600 3.600 0 0 1 7 1.200c0 3-2 5-7 9z" />
          </svg>
          <p className="date">{WEDDING.dateText}</p>
        </div>
        <button className="scroll-hint" onClick={() => document.getElementById('invite')!.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' })}>
          Scroll Down<i aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export function Invite({ guest }: { guest: string }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (el) => {
    const card = el.querySelector<HTMLElement>('.card')!, gone = { v: 0 };
    let last = 0;
    gsap.timeline({ scrollTrigger: sticky(el), defaults: { ease: 'none' } })
      .fromTo(card, { scale: 0.08, yPercent: 4, autoAlpha: 0, filter: 'brightness(1.5)' }, { scale: 0.62, yPercent: 2, autoAlpha: 1, filter: 'brightness(1.12)', duration: 0.2, ease: 'sine.out' }, 0.02)
      .to(card, { scale: 1, yPercent: 0, filter: 'brightness(1)', duration: 0.2, ease: 'sine.out' }, 0.22)
      .from('.card-text > *', { autoAlpha: 0, y: 14, stagger: 0.04, duration: 0.12, ease: 'sine.out' }, 0.36)
      // it lifts away and turns to golden dust, from its lower edge upwards
      .to(card, { yPercent: -16, duration: 0.26, ease: 'sine.in' }, 0.74)
      .to(gone, {
        v: 1, duration: 0.24,
        onUpdate: () => {
          card.style.setProperty('--gone', String(gone.v));
          if (gone.v > last && gone.v < 0.98) {
            const r = card.getBoundingClientRect(), line = r.bottom - r.height * gone.v * 1.05;
            for (let i = 0; i < 7; i++) spark(r.left + r.width * (0.06 + Math.random() * 0.88), line + (Math.random() - 0.3) * 40);
          }
          last = gone.v;
        },
      }, 0.76);
  });
  return (
    <section id="invite" ref={ref}>
      <div className="pin">
        <div className="card">
          <span className="rays" aria-hidden="true" />
          <div className="card-face">
          <img src="/media/card-gold.webp" alt="" loading="lazy" width="880" height="1114" />
          <span className="sheen" aria-hidden="true" />
          <div className="card-text">
            <p className="dear">Dear</p>
            <h2 className={guest.length > 20 ? 'long' : ''}>{guest}</h2>
            <p>We warmly invite you to celebrate the beginning of our forever.</p>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Couple() {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (el) => {
    const pin = el.querySelector<HTMLElement>('.pin')!;
    const W = pin.clientWidth, H = pin.clientHeight, wide = W / H > 0.85;
    const svg = el.querySelector('svg')!;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const [a, b, m] = [...svg.querySelectorAll<SVGPathElement>('.trail')];
    const cx = W / 2, my = H * 0.545, at = (x: number, yy: number) => `${(x * W).toFixed(1)} ${(yy * H).toFixed(1)}`;
    const hw = wide ? H * 0.36 : Math.min(H * 0.17, W * 0.34); // width of the heart the two trails become
    const point = (t: number) => { const p = heartPoint(t); return `${(cx + p.x * hw).toFixed(1)} ${(my + p.y * hw + hw * 0.02).toFixed(1)}`; };
    // the trails cross once on their way in, so they are woven before they meet
    a.setAttribute('d', wide
      ? `M${at(0.97, 0.14)} C${at(0.8, 0.12)} ${at(0.64, 0.24)} ${at(0.5, 0.34)} S${at(0.41, 0.44)} ${at(0.45, 0.52)} S${at(0.48, 0.545)} ${cx} ${my}`
      : `M${at(0.95, 0.1)} C${at(0.985, 0.2)} ${at(1.02, 0.37)} ${at(0.88, 0.43)} S${at(0.6, 0.47)} ${at(0.5, 0.5)} S${at(0.4, 0.53)} ${cx} ${my}`);
    b.setAttribute('d', wide
      ? `M${at(0.03, 0.14)} C${at(0.2, 0.12)} ${at(0.36, 0.24)} ${at(0.5, 0.34)} S${at(0.59, 0.44)} ${at(0.55, 0.52)} S${at(0.52, 0.545)} ${cx} ${my}`
      : `M${at(0.05, 0.99)} C${at(0.015, 0.9)} ${at(-0.02, 0.72)} ${at(0.12, 0.665)} S${at(0.4, 0.62)} ${at(0.5, 0.59)} S${at(0.6, 0.56)} ${cx} ${my}`);
    // one heart, drawn from its point upwards by both lights
    let d = `M${point(0.5)}`;
    for (let i = 1; i <= 60; i++) d += `L${point(0.5 + i / 60)}`;
    m.setAttribute('d', d);
    const pair = [...el.querySelectorAll<HTMLElement>('.twin')];
    const follow = (path: SVGPathElement, node: HTMLElement) => {
      const len = path.getTotalLength(), o = { t: 0 };
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      const put = () => { const p = path.getPointAtLength(o.t * len); node.style.transform = `translate(${p.x}px,${p.y}px)`; path.style.strokeDashoffset = String(len * (1 - o.t)); };
      put();
      return gsap.to(o, { t: 1, duration: 0.55, ease: 'sine.inOut', onUpdate: put });
    };
    const ml = m.getTotalLength();
    gsap.set(m, { strokeDasharray: `0 ${ml}` });
    gsap.timeline({ scrollTrigger: sticky(el), defaults: { ease: 'none' } })
      .fromTo(pair, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0)
      .add(follow(a, pair[0]), 0.06).add(follow(b, pair[1]), 0.06)
      .fromTo('.p-bride', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.18, ease: 'sine.out' }, 0.04)
      .fromTo('.p-bride .portrait-img', { clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(80% at 50% 50%)', duration: 0.24 }, 0.07)
      .fromTo('.p-groom', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.18, ease: 'sine.out' }, 0.22)
      .fromTo('.p-groom .portrait-img', { clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(80% at 50% 50%)', duration: 0.24 }, 0.25)
      .fromTo('.union', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.12, ease: 'sine.out' }, 0.58)
      .to(pair, { autoAlpha: 0, duration: 0.07 }, 0.63)
      .to(m, { strokeDasharray: `${ml} 0`, duration: 0.24, ease: 'sine.inOut' }, 0.66)
      .to([a, b], { opacity: 0.35, duration: 0.2 }, 0.7)
      .to('.union', { autoAlpha: 0.5, duration: 0.12 }, 0.8)
      .to({}, { duration: 0.02 }, 0.98);
  });
  const person = (p: typeof bride | typeof groom, side: 'bride' | 'groom') => (
    <figure className={`person p-${side}`}>
      <div className="portrait">
        <img className="portrait-img" src={p.photo} alt={`Portrait of ${p.name}`} loading="lazy" width="480" height="640" />
        <img className="portrait-frame" src={`/media/frame-${side === 'bride' ? 'left' : 'right'}.webp`} alt="" loading="lazy" width="640" height="870" />
      </div>
      <figcaption><h3 className="gold">{p.name}</h3><p>{p.parents}</p></figcaption>
    </figure>
  );
  return (
    <section id="couple" ref={ref}>
      <div className="pin">
        <svg className="trails" aria-hidden="true"><path className="trail" /><path className="trail" /><path className="trail merged" /></svg>
        <h2 className="title">Two Hearts, One Light</h2>
        {person(bride, 'bride')}
        {person(groom, 'groom')}
        <span className="union" aria-hidden="true" />
        {[0, 1].map((i) => <span className="twin" key={i} aria-hidden="true"><img src="/media/heart-lit.webp" alt="" /></span>)}
      </div>
    </section>
  );
}

function remaining() {
  const s = Math.max(0, Math.floor((new Date(WEDDING.startsAt).getTime() - Date.now()) / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}

export function Countdown() {
  const ref = useRef<HTMLElement>(null);
  const [left, setLeft] = useState(remaining);
  useEffect(() => { const t = setInterval(() => setLeft(remaining()), 1000); return () => clearInterval(t); }, []);
  useScene(ref, (el) => {
    gsap.from('.count', { y: (i) => 220 + i * 60, autoAlpha: 0, stagger: 0.08, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 75%', end: 'top 5%', scrub: 0.8 } });
  });
  const units = ['Days', 'Hours', 'Minutes', 'Seconds'];
  return (
    <section id="countdown" ref={ref}>
      <div className="pin">
        <h2 className="title">Until Our Forever</h2>
        <div className="counts" role="timer" aria-label={`${left[0]} days, ${left[1]} hours and ${left[2]} minutes until the wedding`}>
          {units.map((u, i) => (
            <div className="count" key={u} aria-hidden="true">
              <div className="count-float">
                <img src="/media/heart-lit.webp" alt="" loading="lazy" />
                <span className="pulse" key={left[i]} />
                <div className="count-in"><b>{String(left[i]).padStart(2, '0')}</b><small>{u}</small></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Timeline() {
  const ref = useRef<HTMLElement>(null);
  const n = WEDDING.events.length;
  useLayoutEffect(() => {
    const el = ref.current!, walk = el.querySelector<HTMLElement>('.walk')!, lit = el.querySelector<HTMLElement>('.walked')!;
    const stops = [...el.querySelectorAll<HTMLElement>('.stop')];
    const W = walk.clientWidth, H = walk.clientHeight, step = H / n;
    const amp = Math.min(W * 0.27, 210);
    // the trail swings to the far side of each event
    const xAt = (yy: number) => W / 2 + Math.cos((yy / step - 0.5) * Math.PI) * amp * smooth(yy / (step * 0.55) + 0.12);
    let twin = '';
    for (let yy = -56; yy <= H + step * 0.6; yy += 8) twin += `${twin ? 'L' : 'M'}${(xAt(yy) + Math.sin(yy / 46) * 9).toFixed(1)} ${yy.toFixed(0)}`;
    let d = '';
    for (let yy = -56; yy <= H + step * 0.6; yy += 8) d += `${d ? 'L' : 'M'}${xAt(yy).toFixed(1)} ${yy.toFixed(0)}`;
    walk.querySelectorAll(':scope > svg, .walked > svg').forEach((s) => {
      s.setAttribute('viewBox', `0 0 ${W} ${H}`);
      (s as SVGElement).style.height = `${H}px`;
      s.querySelectorAll('path').forEach((p) => p.setAttribute('d', p.classList.contains('twine') ? twin : d));
    });
    walk.querySelectorAll<HTMLElement>('.marker').forEach((k, i) => { const yy = step * (i + 0.5); k.style.transform = `translate(${xAt(yy)}px,${yy}px)`; });
    const markers = [...walk.querySelectorAll('.marker')];
    const top = () => walk.getBoundingClientRect().top + scrollY;
    links.trailX = (pageY) => walk.getBoundingClientRect().left + xAt(pageY - top());
    if (reduced()) { lit.style.height = `${H + 200}px`; [...stops, ...markers].forEach((s) => s.classList.add('lit')); return; }
    const st = ScrollTrigger.create({
      trigger: walk, start: 'top bottom', end: 'bottom top',
      onUpdate: () => {
        const at = scrollY + innerHeight * 0.58 - top();
        lit.style.height = `${Math.max(0, at + 200)}px`;
        stops.forEach((s, i) => { s.classList.toggle('lit', at > step * (i + 0.2)); markers[i].classList.toggle('lit', at > step * (i + 0.44)); });
      },
    });
    return () => { st.kill(); links.trailX = undefined; };
  }, []);
  return (
    <section id="timeline" ref={ref}>
      <h2 className="title">A Sky Full of Moments</h2>
      <div className="walk" style={{ ['--n' as string]: n }}>
        <svg aria-hidden="true"><path className="way-dim" /></svg>
        <div className="walked" aria-hidden="true">
          <svg><path className="way-glow" /><path className="way-line" /><path className="way-line twine" /><path className="way-grains twine" /></svg>
        </div>
        {WEDDING.events.map((e, i) => <span className="marker" key={e.name} aria-hidden="true"><img src={`/media/sky-lantern-${(i % 3) + 1}.webp`} alt="" loading="lazy" /></span>)}
        <ol>
        {WEDDING.events.map((e, i) => (
          <li className={`stop ${i % 2 ? 'right' : 'left'}`} key={e.name}>
            <img className="event-art" src={`/media/timeline-${e.art}.webp`} width={460} height={460} loading="lazy" alt="" />
            <h3>{e.name}</h3>
            <time>{e.time}</time>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}

export function Venue() {
  const ref = useRef<HTMLElement>(null);
  const { venue } = WEDDING;
  useScene(ref, (el) => {
    gsap.timeline({ scrollTrigger: sticky(el), defaults: { ease: 'none' } })
      .fromTo('.title', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0)
      .fromTo('.venue-picture', { scale: 0.86, y: 40 }, { scale: 1, y: 0, duration: 0.6, ease: 'sine.out' }, 0)
      .fromTo('.venue-arch', { autoAlpha: 0, filter: 'brightness(.12) saturate(.4)' }, { autoAlpha: 1, filter: 'brightness(.3) saturate(.6)', duration: 0.18 }, 0.02)
      .to('.venue-arch', { filter: 'brightness(1.08) saturate(1)', duration: 0.36, ease: 'sine.inOut' }, 0.24)
      .fromTo('.venue-glow', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.4 }, 0.24)
      .fromTo('.venue-cloud', { autoAlpha: 0, xPercent: (i) => (i ? 14 : -14) }, { autoAlpha: 1, xPercent: 0, duration: 0.5, ease: 'sine.out' }, 0.05)
      .fromTo('.venue-text > *', { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.12, ease: 'sine.out' }, 0.52)
      .to({}, { duration: 0.12 });
  });
  return (
    <section id="venue" ref={ref}>
      <div className="pin">
        <h2 className="title">Where Our Lights Meet</h2>
        <div className="venue-picture" role="img" aria-label={`A flower arch on the lakeside dock at ${venue.name}`}>
          <span className="venue-glow" />
          <span className="venue-arch"><img src="/media/venue.webp" alt="" loading="lazy" width="979" height="1086" /></span>
          <span className="venue-cloud" /><span className="venue-cloud b" />
        </div>
        <div className="venue-text">
          <h3 className="gold">{venue.name}</h3>
          <p className="date">{WEDDING.dateText}</p>
          <p>{WEDDING.timeText}</p>
          <p>{venue.address}</p>
          <a className="action" href={venue.mapUrl} target="_blank" rel="noreferrer">Get Directions</a>
        </div>
      </div>
    </section>
  );
}

export function Gallery() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  useSeen(ref, '.shot');
  useScene(ref, (el) => {
    const k = innerWidth < 700 ? 0.4 : 1, depth = [30, -46, 64, -24, 44, -58, 26].map((d) => d * k);
    el.querySelectorAll('.shot').forEach((s, i) => gsap.fromTo(s, { y: depth[i % 7] * 1.4 }, { y: -depth[i % 7], ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }));
  });
  return (
    <section id="gallery" ref={ref}>
      <h2 className="title">Memories Among the Stars</h2>
      <div className="shots">
        {WEDDING.gallery.map((p, i) => (
          <button className={`shot g${(i % 7) + 1}`} key={p.src} onClick={() => setOpen(i)} aria-label={`Open photograph: ${p.alt}`}>
            <span><img src={p.src} alt="" loading="lazy" width={p.w} height={p.h} /></span>
          </button>
        ))}
      </div>
      {open !== null && <Lightbox index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}

export function Farewell() {
  const ref = useRef<HTMLElement>(null);
  const COUNT = 22;
  useLayoutEffect(() => {
    const el = ref.current!, pin = el.querySelector<HTMLElement>('.pin')!;
    const W = pin.clientWidth, H = pin.clientHeight, size = Math.min(W * 0.74, H * 0.36), cx = W / 2, cy = H * 0.235;
    const hearts = [...el.querySelectorAll<HTMLElement>('.far-heart')];
    const ring = heartRing(COUNT + 1);
    const goal = hearts.map((_, i) => { const p = ring[i + 1]; return { x: cx + p.x * size, y: cy + p.y * size }; });
    const n = heartPoint(0);
    links.finalNotch = () => ({ x: cx, y: pin.getBoundingClientRect().top + cy + n.y * size });
    const mono = el.querySelector<SVGElement>('.monogram')!;
    mono.style.cssText = `left:${cx - size * 0.28}px;top:${cy - size * 0.13}px;width:${size * 0.56}px;height:${size * 0.373}px`;
    const place = (t: number) => {
      hearts.forEach((h, i) => {
        const k = smooth((t * 1.5 - (i % 7) * 0.07) / 0.92);
        // each lantern is born on the horizon and grows as it comes nearer
        const sx = cx + (((i * 0.618) % 1) - 0.5) * Math.min(W, H) * 0.95, sy = H * (0.55 + ((i * 0.37) % 1) * 0.035);
        h.style.transform = `translate(${(sx + (goal[i].x - sx) * k).toFixed(1)}px,${(sy + (goal[i].y - sy) * k).toFixed(1)}px) scale(${0.12 + 0.88 * k})`;
        h.style.opacity = String(clamp(k * 5));
      });
      el.classList.toggle('gathered', t > 0.72);
    };
    if (reduced()) { place(1); return; }
    place(0);
    const o = { t: 0 };
    const tw = gsap.to(o, { t: 1, ease: 'none', onUpdate: () => place(o.t), scrollTrigger: { trigger: el, start: 'top -45%', end: 'bottom 128%', scrub: 0.8 } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); links.finalNotch = undefined; };
  }, []);
  return (
    <section id="farewell" ref={ref}>
      <div className="pin">
        <div className="heart-shade" />
        <div aria-hidden="true">{Array.from({ length: COUNT }, (_, i) => <span className="far-heart" key={i}><i style={{ animationDelay: `${(i * 3.6) / COUNT}s` }} /><img src="/media/heart-small.webp" alt="" loading="lazy" style={{ animationDelay: `${-i * 0.7}s` }} /></span>)}</div>
        <svg className="monogram" viewBox="0 0 300 200" aria-hidden="true">
          <text x="74" y="148" textAnchor="middle">{bride.name[0]}</text><text className="and" x="150" y="138" textAnchor="middle">&amp;</text><text x="228" y="148" textAnchor="middle">{groom.name[0]}</text>
        </svg>
        <div className="bye-shade" />
        <div className="bye">
          <p className="soft">Thank You for Being Part of Our Journey</p>
          <Names />
          <p className="date">{WEDDING.dateText}</p>
          <footer className="foot">
            <p>Want a beautiful wedding website like this? Create yours with <a href="https://wa.me/94707819074" target="_blank" rel="noreferrer">invitemint</a></p>
            <a className="credit" href={WEDDING.songCredit.url} target="_blank" rel="noreferrer">{WEDDING.songCredit.text}</a>
          </footer>
        </div>
      </div>
    </section>
  );
}
