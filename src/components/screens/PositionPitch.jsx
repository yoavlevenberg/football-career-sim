import { useSyncExternalStore } from 'react';
import { POSITION_LABELS } from '@/game/constants';
import PlayerFace from '@/components/ui/PlayerFace';
import { MiniShirt } from '@/components/ui/Shirt';

// [position, across, back]: 0-1 from the attacking left wing and from the goal attacked.
const SPOTS = [
  ['ST', 0.5, 0.1], ['LW', 0.15, 0.2], ['RW', 0.85, 0.2], ['CAM', 0.5, 0.31], ['CM', 0.34, 0.47], ['CDM', 0.62, 0.6],
  ['LB', 0.12, 0.72], ['RB', 0.88, 0.72], ['CB', 0.35, 0.78], ['CB', 0.65, 0.78], ['GK', 0.5, 0.94],
];
const SHORT = { GK: 'שוער', ST: 'חלוץ', RW: 'כנף', LW: 'כנף', CAM: 'קשר התקפי', CM: 'קשר', CDM: 'קשר אחורי', RB: 'מגן', LB: 'מגן', CB: 'בלם' };

const NARROW = '(max-width: 560px)';
const useNarrow = () => useSyncExternalStore(
  (f) => { const m = matchMedia(NARROW); m.addEventListener('change', f); return () => m.removeEventListener('change', f); },
  () => matchMedia(NARROW).matches,
);

// Looks down the pitch from the stand: along it on a phone, from the side otherwise.
// `at` turns a point on the grass into a point in the picture, and a size there.
function view(tall) {
  const [W, H, k, top] = tall ? [380, 450, 0.3, 34] : [800, 372, 0.34, 40];
  const far = 1 / (1 + k);
  const at = (across, back) => {
    const [u, v] = tall ? [across, back] : [back, 1 - across];
    const s = 1 / (1 + k * (1 - v));
    return [W / 2 + (u - 0.5) * W * 0.95 * s, top + (H - top - 26) * ((s - far) / (1 - far)), s];
  };
  const line = (pts) => pts.map(([a, b]) => at(a, b).slice(0, 2).map((n) => n.toFixed(1)).join()).join(' ');
  const box = (a, b, c, d) => line([[a, b], [c, b], [c, d], [a, d]]);
  return { W, H, at, line, box };
}

const CIRCLE = Array.from({ length: 49 }, (_, i) => [0.5 + 0.14 * Math.cos((i * Math.PI) / 24), 0.5 + 0.09 * Math.sin((i * Math.PI) / 24)]);

export default function PositionPitch({ value, onChange, avatar, club }) {
  const { W, H, at, line, box } = view(useNarrow());
  const place = ([, across, back]) => { const [x, y, s] = at(across, back); return { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, '--s': s }; };
  // The centre-back stands in two spots; you take the first.
  const mine = SPOTS.findIndex(([p]) => p === value);
  return (
    <div className="board" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <polygon key={i} points={box(-0.03, i / 10, 1.03, (i + 1) / 10)} fill={i % 2 ? '#2c944a' : '#247f3e'} />)}
        <g fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.5" strokeLinejoin="round">
          <polygon points={box(0, 0, 1, 1)} /><polyline points={line([[0, 0.5], [1, 0.5]])} /><polyline points={line(CIRCLE)} />
          {[[0, 0.15, 0.055], [1, 0.85, 0.945]].map(([g, a, b]) => <g key={g}><polyline points={line([[0.2, g], [0.2, a], [0.8, a], [0.8, g]])} /><polyline points={line([[0.36, g], [0.36, b], [0.64, b], [0.64, g]])} /></g>)}
        </g>
      </svg>
      {SPOTS.map((spot, i) => (
        <button key={i} type="button" className="mate" style={place(spot)} aria-pressed={spot[0] === value} aria-label={POSITION_LABELS[spot[0]]} data-me={i === mine || undefined} onClick={() => onChange(spot[0])}>
          <MiniShirt color="#eef3f8" /><span>{SHORT[spot[0]]}</span>
        </button>
      ))}
      <div className="me" style={place(SPOTS[mine])} aria-hidden="true">
        <PlayerFace appearance={avatar} size={58} /><MiniShirt color={club.color} number={avatar.number} /><span>{SHORT[value]}</span>
      </div>
    </div>
  );
}
