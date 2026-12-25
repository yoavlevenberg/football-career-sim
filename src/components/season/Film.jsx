import { useEffect, useRef } from 'react';

const DARK = ['brown', 'dark', 'deep'];
const fileOf = ({ skin }) => `${import.meta.env.BASE_URL}ceremony/lift${DARK.includes(skin) ? '-dark' : ''}.mp4`;

// Brought in quietly during the season, so it starts at once when a trophy is won.
export function fetchFilm(avatar) {
  if (!navigator.connection?.saveData) fetch(fileOf(avatar), { priority: 'low' }).then((r) => r.blob()).catch(() => {});
}

// Two and a half seconds of two hands raising the cup. It only opens the ceremony: whenever it
// can't play (slow connection, battery saver), onEnd comes at once and nothing is missed.
export default function Film({ avatar, gone, onEnd }) {
  const video = useRef(null);
  useEffect(() => {
    let over = false;
    const end = () => { if (!over) { over = true; onEnd(); } };
    const v = video.current;
    v.muted = true; // React leaves the attribute out, and phones then refuse to start it
    let late = setTimeout(end, 1800);
    v.onplaying = () => { clearTimeout(late); late = setTimeout(end, 4000); };
    v.onended = end; v.onerror = end;
    v.play()?.catch(end);
    return () => { over = true; clearTimeout(late); v.pause(); };
  }, []);
  return <video ref={video} className={`film${gone ? ' gone' : ''}`} src={fileOf(avatar)} muted playsInline preload="auto" aria-hidden="true" />;
}
