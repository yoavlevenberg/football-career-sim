import { useEffect, useRef, useState } from 'react';
import PlayerFace from '@/components/ui/PlayerFace';
import { HEIGHT } from '@/components/ui/look';
import { bust, posed, wholeBody, H, POSE_H, POSE_W, W } from './paint';

// The player in his club's shirt: all of him, or head and shoulders.
// `pose` ('joy' or 'sad') shows how he feels about what just happened. `label` describes him
// to a screen reader; without it he is only decoration.
export default function Player({ avatar, color, crop = 'body', pose, label }) {
  const canvas = useRef(null), [ready, setReady] = useState(false), [flat, setFlat] = useState(false);
  const { face, number, height, weight } = avatar, body = crop === 'body';
  useEffect(() => {
    let live = true;
    const look = { face, number, height, weight };
    (pose ? posed(look, color, pose) : body ? wholeBody(look, color) : bust(look, color)).then((picture) => {
      if (!live) return;
      const q = canvas.current.getContext('2d');
      q.clearRect(0, 0, q.canvas.width, q.canvas.height);
      q.drawImage(picture, 0, 0);
      setReady(true);
    }).catch(() => live && setFlat(true));
    return () => { live = false; };
  }, [face, number, height, weight, color, body, pose]);
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  if (flat) return <span className="player-pic" {...a11y}><PlayerFace appearance={avatar} size={78} /></span>;
  const [w, h] = pose ? [POSE_W, POSE_H] : body ? [W, H] : [190, 190];
  return <canvas ref={canvas} className={`player-pic ${pose ? 'posed' : crop}${ready ? ' ready' : ''}`} width={w} height={h} style={body && !pose ? { '--tall': height / HEIGHT[1] } : undefined} {...a11y} />;
}
