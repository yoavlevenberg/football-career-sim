import { useEffect, useRef, useState } from 'react';
import { ABILITY_KEYS, ABILITY_LABELS } from '@/game/constants';
import { tween } from './bits';

const pt = (i, r) => { const a = -Math.PI / 2 + (i * Math.PI) / 3; return [145 + Math.cos(a) * r, 125 + Math.sin(a) * r]; };
const poly = (f) => ABILITY_KEYS.map((_, i) => pt(i, f(i)).map((n) => n.toFixed(1)).join()).join(' ');
const scale = (v) => Math.max(6, (v - 10) * 0.94);

// The six abilities. `next` draws, in gold, where training would take them.
export default function Radar({ abilities, next }) {
  const goal = ABILITY_KEYS.map((k) => (next || abilities)[k]);
  const [gold, setGold] = useState(goal);
  const last = useRef(goal);
  const key = goal.map((v) => v.toFixed(1)).join();
  useEffect(() => {
    const from = last.current;
    return tween(600, (t) => { last.current = goal.map((v, i) => from[i] + (v - from[i]) * t); setGold(last.current); });
  }, [key]);
  return (
    <svg className="radar" viewBox="-6 0 302 250" role="img" aria-label="היכולות שלך">
      {[28, 54, 80].map((r) => <polygon key={r} points={poly(() => r)} fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.13)" />)}
      {/* The gain is drawn larger than life, or a point or two would not show. */}
      {next && <polygon points={poly((i) => scale(abilities[ABILITY_KEYS[i]] + (gold[i] - abilities[ABILITY_KEYS[i]]) * 3))} fill="var(--gold)" fillOpacity=".9" stroke="var(--gold)" strokeWidth="3" strokeLinejoin="round" />}
      <polygon points={poly((i) => scale(abilities[ABILITY_KEYS[i]]))} fill="var(--glow)" stroke="var(--hi)" strokeWidth="2" strokeLinejoin="round" />
      {ABILITY_KEYS.map((k, i) => {
        const [x, y] = pt(i, i % 3 ? 106 : 98);
        const up = goal[i] - abilities[k];
        return (
          <g key={k}>
            <text x={x} y={y - 2}>{ABILITY_LABELS[k]}</text>
            <text x={x} y={y + 13} className={up > 0.05 ? 'v g' : 'v'} direction="ltr">{Math.round(abilities[k])}{up > 0.05 ? ` +${up.toFixed(1)}` : ''}</text>
          </g>
        );
      })}
    </svg>
  );
}
