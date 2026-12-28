import { useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { WEDDING } from '../lib/wedding';
import { reduced, show } from '../lib/sky';

/** Where replies are saved: the Google Apps Script web app (see google-apps-script/Code.gs). */
const RSVP_ENDPOINT: string = import.meta.env.VITE_RSVP_ENDPOINT || (import.meta.env.DEV ? '/api/rsvp' : '');

/** Resolves only when the server confirms the reply was written down. */
async function saveReply(reply: object) {
  const res = await fetch(RSVP_ENDPOINT, {
    method: 'POST',
    // text/plain keeps this a "simple" request, which Google Apps Script needs
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(reply),
    signal: AbortSignal.timeout(20000),
  });
  const data = await res.json();
  if (!res.ok || data.ok !== true) throw new Error(data.error || 'not saved');
}

export default function Rsvp({ guest }: { guest: string | null }) {
  const ref = useRef<HTMLElement>(null);
  const [coming, setComing] = useState<'yes' | 'no' | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state !== 'idle') return;
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') || '').trim();
    if (!name) return setError('Please tell us your name.');
    if (!coming) return setError('Please let us know if you can join us.');
    if (!RSVP_ENDPOINT) return setError('Replies are not open yet. Please contact the family directly.');
    setError('');
    setState('sending');
    try {
      await saveReply({ name, attending: coming, guests: coming === 'yes' ? Number(f.get('guests')) : 0, message: String(f.get('message') || '').trim() });
    } catch {
      setState('idle');
      return setError('Your reply was not saved. Please check your connection and try again.');
    }
    // saved: go back to the lantern, then light it
    (document.activeElement as HTMLElement | null)?.blur();
    const calm = reduced(), el = ref.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    const wait = Math.abs(top - scrollY) > 40 ? (calm ? 50 : 1100) : 100;
    scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
    setTimeout(() => {
      setState('sent');
      show.sent = true;
      gsap.timeline()
        .to(show, { sentLit: 1, duration: calm ? 0.4 : 2, ease: 'sine.inOut' }, 0.2)
        .to(show, { lift: 1, duration: calm ? 0.6 : 8, ease: 'sine.in' }, calm ? 1 : 2.4);
    }, wait);
  };

  const sent = state === 'sent';
  return (
    <section id="rsvp" ref={ref} className={sent ? 'sent' : ''}>
      <div className="rsvp-head" aria-live="polite">
        {sent ? (
          <div className="thanks">
            <h2 className="title">{coming === 'yes' ? 'Your Light Is on Its Way' : 'Your Light Will Be With Us'}</h2>
            <p>{coming === 'yes' ? 'Thank you. We cannot wait to share this night with you.' : 'Thank you for telling us. You will be in our hearts that night.'}</p>
          </div>
        ) : (
          <><h2 className="title">Send Us Your Light</h2><p>One lantern is still waiting for its flame. Your reply will light it.</p></>
        )}
      </div>
      {!sent && (
        <form onSubmit={submit} noValidate>
          <label>Guest name<input name="name" autoComplete="name" maxLength={80} defaultValue={guest ?? ''} required /></label>
          <fieldset>
            <legend>Will you join us?</legend>
            <label><input type="radio" name="attending" checked={coming === 'yes'} onChange={() => setComing('yes')} /><span>Joyfully yes</span></label>
            <label><input type="radio" name="attending" checked={coming === 'no'} onChange={() => setComing('no')} /><span>Regretfully no</span></label>
          </fieldset>
          {coming !== 'no' && (
            <label>Number of guests
              <select name="guests" defaultValue="1">
                {Array.from({ length: WEDDING.maxGuests }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
              </select>
            </label>
          )}
          <label>A message for us<textarea name="message" rows={2} maxLength={600} /></label>
          <p className="error" role="alert">{error}</p>
          <button className="action" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send Your Light'}</button>
        </form>
      )}
    </section>
  );
}
