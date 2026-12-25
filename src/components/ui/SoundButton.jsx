import { useSyncExternalStore } from 'react';
import { onSound, setSound, soundOn } from '@/sound';

export default function SoundButton() {
  const on = useSyncExternalStore(onSound, soundOn);
  return (
    <button type="button" className="mute" aria-pressed={on} aria-label="צלילים" title={on ? 'להשתיק' : 'להפעיל צלילים'} onClick={() => setSound(!on)}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" />
        {on ? <path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}
      </svg>
    </button>
  );
}
