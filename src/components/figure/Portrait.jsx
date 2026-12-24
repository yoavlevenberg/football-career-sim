import { useEffect, useRef, useState } from 'react';
import PlayerFace from '@/components/ui/PlayerFace';

// A still picture of the player: his face, or all of him with crop="body".
// Taken only once it is on the screen.
export default function Portrait({ avatar, color, crop = 'face', size }) {
  const [src, setSrc] = useState(null), [flat, setFlat] = useState(false), [seen, setSeen] = useState(false), box = useRef(null);
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); eye.disconnect(); } }, { rootMargin: '200px' });
    if (box.current) eye.observe(box.current);
    return () => eye.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return undefined;
    let stop = () => {}, gone = false;
    import('./studio').then(({ takePortrait }) => { if (!gone) stop = takePortrait({ avatar, color }, crop, (url) => (url ? setSrc(url) : setFlat(true))); }).catch(() => { if (!gone) setFlat(true); });
    return () => { gone = true; stop(); };
  }, [avatar, color, crop, seen]);
  if (flat) return <PlayerFace appearance={avatar} size={crop === 'body' ? 58 : size} />;
  const style = { width: size, height: crop === 'body' ? size * 2 : size };
  return src ? <img className="shot" src={src} alt="" style={style} draggable="false" /> : <span ref={box} className="shot" style={style} />;
}
