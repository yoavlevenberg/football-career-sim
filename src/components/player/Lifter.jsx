import { useEffect, useRef, useState } from 'react';
import Trophy from '@/components/ui/Trophy';
import Player from './Player';
import { armOf, lifting, POSE_H, POSE_W } from './paint';

const pct = (v, of) => `${(100 * v) / of}%`;

// The player swinging a trophy up over his head. The arm is a layer of its own behind the
// body, turning at the shoulder, and the trophy sits behind the fist that holds it.
export default function Lifter({ avatar, color, stripe, kind }) {
  const body = useRef(null), limb = useRef(null), [ready, setReady] = useState(false), [flat, setFlat] = useState(false);
  const { face, number } = avatar, { hand, shoulder, right } = armOf(face);
  useEffect(() => {
    let live = true;
    lifting({ face, number }, color, stripe).then((parts) => {
      if (!live) return;
      [body, limb].forEach((ref, i) => ref.current.getContext('2d').drawImage(parts[i], 0, 0));
      setReady(true);
    }).catch(() => live && setFlat(true));
    return () => { live = false; };
  }, [face, number, color, stripe]);
  if (flat) return <div className="lifter ready"><Player avatar={avatar} color={color} stripe={stripe} /></div>;
  return (
    <div className={`lifter${ready ? ' ready' : ''}`} style={{ '--from': right ? '125deg' : '-125deg', '--sway': right ? '5deg' : '-5deg', '--room': right ? '-5.5vw' : '5.5vw' }}>
      <div className="limb" style={{ transformOrigin: `${pct(shoulder[0], POSE_W)} ${pct(shoulder[1], POSE_H)}` }}>
        <span style={{ left: pct(hand[0], POSE_W), top: pct(hand[1], POSE_H) }}><Trophy kind={kind} /></span>
        <canvas ref={limb} width={POSE_W} height={POSE_H} />
      </div>
      <canvas ref={body} width={POSE_W} height={POSE_H} />
    </div>
  );
}
