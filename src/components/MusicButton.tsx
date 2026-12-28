import { useEffect, useState } from 'react';
import { onMusic, toggleMusic } from '../lib/music';

export default function MusicButton() {
  const [on, setOn] = useState(false);
  useEffect(() => onMusic(setOn), []);
  return (
    <button className={`music ${on ? 'on' : ''}`} onClick={toggleMusic} aria-label={on ? 'Turn the music off' : 'Turn the music on'}>
      <i /><i /><i /><i />
    </button>
  );
}
