import gsap from 'gsap';

/** Background song. It may only start from a touch, so startMusic() is called from the lantern itself. */
const LOUD = 0.6, SONG = '/media/song.m4a';
const SILENCE = `data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACA${'gICA'.repeat(266)}gA==`;
let song: HTMLAudioElement | null = null, wanted = false;
const heard = new Set<(on: boolean) => void>();

function play(src = SONG) {
  if (!song) {
    song = new Audio(); song.loop = true; song.volume = 0;
    // silent while the guest is in another app or tab
    document.addEventListener('visibilitychange', () => { if (document.hidden) song!.pause(); else if (wanted) song!.play().catch(() => {}); });
  }
  if (song.getAttribute('src') !== src) song.src = src;
  wanted = true;
  song.play().then(() => gsap.to(song, { volume: LOUD, duration: 3, ease: 'sine.inOut', overwrite: true })).catch((e) => { if (e.name === 'NotAllowedError') { wanted = false; tell(); } });
  tell();
}
function tell() { heard.forEach((f) => f(wanted)); }

/** Called inside the first touch. Phones only allow sound from a touch, so a silent clip plays until the film has finished loading. */
export const startMusic = async (filmReady: Promise<unknown>) => {
  if (wanted) return;
  play(SILENCE);
  await Promise.race([filmReady, new Promise((r) => setTimeout(r, 5000))]);
  if (wanted && !document.hidden) play(); else if (song) song.src = SONG;
};
export const toggleMusic = () => {
  if (!wanted) return play();
  wanted = false; tell();
  gsap.to(song, { volume: 0, duration: 0.5, overwrite: true, onComplete: () => { if (!wanted) song!.pause(); } });
};
export const onMusic = (f: (on: boolean) => void) => { heard.add(f); f(wanted); return () => { heard.delete(f); }; };
