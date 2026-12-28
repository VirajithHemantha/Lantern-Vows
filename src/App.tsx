import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING } from './lib/wedding';
import { reduced, show, startSky } from './lib/sky';
import { startMusic } from './lib/music';
import { readGuestName } from './lib/invite';
import { Countdown, Couple, Farewell, Gallery, Hero, Invite, Timeline, Venue } from './components/Sections';
import MusicButton from './components/MusicButton';
import LightText from './components/LightText';
import Rsvp from './components/Rsvp';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const decode = (src: string) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const sky = useRef<ReturnType<typeof startSky> | null>(null);
  const film = useRef<Promise<boolean>>(Promise.resolve(false));
  const [guest] = useState(() => readGuestName());
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<'waiting' | 'release' | 'open'>('waiting');
  // sections that draw paths in pixels are rebuilt when the width really changes
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    const s = (sky.current = startSky(root.current!));
    let live = true;
    Promise.race([Promise.all([decode('/media/opening.webp'), document.fonts.ready]), wait(8000)]).then(() => live && setReady(true));
    // The whole film is fetched before it is needed: phones ignore "preload" until the guest touches the screen
    if (!reduced())
      film.current = decode('/media/opening.webp').then(() => fetch('/media/release.mp4', { priority: 'high' }))
        .then((r) => { if (!r.ok) throw 0; return r.blob(); })
        .then((b) => { s.video.src = URL.createObjectURL(b); s.video.load(); return true; })
        .catch(() => false);
    // Film first. Then, while it plays, every later picture is fetched and decoded one by one, so nothing pops in while scrolling
    const warm = async () => {
      await film.current;
      document.fonts.load("40px 'Great Vibes'").catch(() => {}); // the guest's name on the card
      for (const n of ['pier-end', 'heart-film', 'heart-lit', 'sky-far', 'sky-mid']) { if (!live) return; await decode(`/media/${n}.webp`); }
      const later = [...root.current!.querySelectorAll<HTMLImageElement>('main img')];
      for (const src of new Set(later.map((i) => i.getAttribute('src')!))) {
        if (!live) return;
        await decode(src);
        later.filter((i) => i.getAttribute('src') === src).forEach((i) => { i.loading = 'eager'; });
      }
      if (live) s.loadLake();
    };
    warm();
    const onResize = () => setWidth(window.innerWidth);
    addEventListener('resize', onResize);
    return () => { live = false; s.stop(); removeEventListener('resize', onResize); };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('locked', phase !== 'open');
    if (phase === 'open') ScrollTrigger.refresh();
  }, [phase]);

  /** Plays the film once. Resolves true at its last frame, false if it cannot play or stalls. */
  const playFilm = async () => {
    const v = sky.current!.video;
    if (!(await Promise.race([film.current, wait(5000).then(() => false)]))) return false;
    try { await Promise.race([v.play(), wait(2500).then(() => { throw 0; })]); } catch { v.pause(); return false; }
    sky.current!.setStage('video');
    return new Promise<boolean>((done) => {
      let last = -1, stuck = 0;
      const watch = setInterval(() => {
        if (document.hidden) return;
        stuck = v.currentTime === last ? stuck + 1 : 0; last = v.currentTime;
        if (v.paused && !v.ended) v.play().catch(() => {});
        if (stuck > 6) finish(false);
      }, 400);
      const finish = (ok: boolean) => { clearInterval(watch); v.onended = v.onerror = null; done(ok); };
      v.onended = () => finish(true); v.onerror = () => finish(false);
    });
  };

  const release = async () => {
    if (phase !== 'waiting' || !ready) return;
    startMusic(film.current); // must happen inside the touch itself
    setPhase('release');
    navigator.vibrate?.(12);
    const s = sky.current!;
    const open = () => { root.current?.classList.add('reveal'); s.setStage('sky'); setPhase('open'); };
    await decode('/media/pier-end.webp');

    if (reduced()) {
      show.handover = 1; s.setStage('rising');
      gsap.to(show, { tilt: 1, duration: 0.6, ease: 'none', onComplete: open });
      return;
    }
    const played = await playFilm();
    if (!played) {
      // no film: the couple's last pose appears while the live heart makes the same flight
      show.handover = 1; show.self = 0.001; s.setStage('rising');
      const still = root.current!.querySelector('.pier-still')!;
      gsap.fromTo(still, { opacity: 1 }, { opacity: 0, duration: 1.6, ease: 'sine.inOut' });
      await gsap.to(show, { self: 0.999, duration: 4, ease: 'sine.inOut' });
      show.self = 0;
    } else { show.handover = 1; s.setStage('rising'); }
    // the camera follows the same lantern up into the sky
    gsap.to(show, { tilt: 1, duration: 7, ease: 'sine.inOut', onComplete: open });
    gsap.delayedCall(5.6, () => root.current?.classList.add('reveal'));
  };

  return (
    <div ref={root} className="app" data-ready={ready} data-phase={phase}>
      <div className="stage" aria-hidden="true">
        <img className="sky-base" src="/media/sky-base.webp" alt="" />
        <div className="stars" />
        <img className="cloud cloud-a" src="/media/cloud-far.webp" alt="" />
        <img className="cloud cloud-b" src="/media/cloud-far.webp" alt="" />
        <img className="cloud cloud-c" src="/media/cloud-near.webp" alt="" />
        <div className="sky-layer"><div className="sky-far" /></div>
        <div className="sky-layer soft-middle"><div className="sky-mid" /></div>
        <div className="lake"><img className="lake-wide" alt="" /><img className="lake-plate" alt="" /></div>
        <div className="pier">
          <img className="pier-wide" alt="" />
          <img className="pier-end" src="/media/pier-end.webp" alt="" />
          <img className="pier-still" src="/media/opening.webp" alt="" fetchPriority="high" />
          <video className="pier-video" muted playsInline preload="auto" disablePictureInPicture tabIndex={-1} />
          <span className="hint-glow"><i /></span>
        </div>
        <canvas />
        <span className="probe-l" /><span className="probe-s" />
      </div>
      <div className="guide-layer" aria-hidden="true">
        <div className="guide">
          <span className="guide-beam" />
          <span className="guide-halo" />
          <img className="guide-unlit" src="/media/heart-unlit.webp" alt="" />
          <img className="guide-lit" src="/media/heart-lit.webp" alt="" />
          <img className="guide-film" src="/media/heart-film.webp" alt="" />
        </div>
      </div>

      {phase !== 'open' && <LightText lines={WEDDING.opening} start={ready} leaving={phase === 'release'} />}
      {phase !== 'open' && (
        <button className="opening" onClick={release} disabled={!ready || phase !== 'waiting'} aria-label={`${WEDDING.opening.wide.join(' ')}. Touch the lantern to begin our forever`}>
          <span>Touch the lantern to begin our forever</span>
        </button>
      )}

      {phase !== 'waiting' && <MusicButton />}

      <main id="journey" inert={phase !== 'open'}>
        <Hero />
        <Invite guest={guest ?? WEDDING.defaultGuest} />
        <Couple key={`c${width}`} />
        <Countdown />
        <Timeline key={`t${width}`} />
        <Venue />
        <Gallery />
        <Rsvp guest={guest} />
        <Farewell key={`f${width}`} />
      </main>
    </div>
  );
}
