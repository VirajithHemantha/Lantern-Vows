import { useEffect, useRef } from 'react';
import { WEDDING } from '../lib/wedding';

export default function Lightbox({ index, onIndex, onClose }: { index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const startX = useRef<number | null>(null);
  const list = WEDDING.gallery, n = list.length, p = list[index];
  const go = (d: number) => onIndex((index + d + n) % n);

  useEffect(() => {
    ref.current!.showModal();
    document.documentElement.classList.add('locked');
    return () => document.documentElement.classList.remove('locked');
  }, []);

  return (
    <dialog
      ref={ref} className="lightbox" aria-label="Photograph gallery" onClose={onClose}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current!.close(); }}
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        const d = startX.current === null ? 0 : e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(d) > 45) go(d < 0 ? 1 : -1);
      }}
    >
      <figure key={p.src}>
        <img src={p.src} alt={p.alt} width={p.w} height={p.h} draggable={false} />
        <figcaption>{p.alt}</figcaption>
      </figure>
      <button className="lb-prev" onClick={() => go(-1)} aria-label="Previous photograph"><Arrow /></button>
      <button className="lb-next" onClick={() => go(1)} aria-label="Next photograph"><Arrow /></button>
      <button className="lb-close" onClick={() => ref.current!.close()} aria-label="Close gallery">
        <svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </button>
    </dialog>
  );
}
const Arrow = () => <svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8" /></svg>;
