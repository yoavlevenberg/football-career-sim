import { useEffect, useRef, useState } from 'react';
import { ABILITY_LABELS, POSITION_WEIGHTS } from '@/game/constants';

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Runs f(0..1) over ms. Returns a cancel function.
export function tween(ms, f) {
  if (calm() || document.hidden) { f(1); return () => {}; }
  let id = 0;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    f(1 - (1 - t) ** 3);
    if (t < 1) id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  return () => cancelAnimationFrame(id);
}

// A number that rolls to its new value.
export function Count({ value, ms = 900, from = value }) {
  const [shown, setShown] = useState(from);
  const last = useRef(from);
  useEffect(() => {
    const a = last.current;
    if (a === value) return undefined;
    return tween(ms, (k) => { last.current = a + (value - a) * k; setShown(last.current); });
  }, [value, ms]);
  return <>{Math.round(shown)}</>;
}

export const signed = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v * 10) / 10)}`;
export const Signed = ({ v }) => <bdi dir="ltr">{signed(v)}</bdi>;

// "52 to 58", read right to left like the sentence around it.
export const FromTo = ({ from, to }) => <b className="ft">{Math.round(from)} ← {Math.round(to)}</b>;

const EFFECT_LABELS = { ...ABILITY_LABELS, managerTrust: 'אמון המאמן', injuryRisk: 'סיכון לפציעה' };
// A higher injury risk is bad news even though the number goes up.
const isGood = (k, v) => (k === 'injuryRisk' ? v < 0 : v > 0);

export function Effects({ effects, big }) {
  const list = Object.entries(effects || {}).filter(([, v]) => v);
  if (!list.length) return null;
  return (
    <span className={big ? 'chips' : 'fxs'}>
      {list.map(([k, v], i) => (
        <span key={k} className={isGood(k, v) ? 'p' : 'm'} style={{ '--n': i }}><b><Signed v={v} /></b> {EFFECT_LABELS[k] || k}</span>
      ))}
    </span>
  );
}

// The same changes with where each one started and ended.
export function Changes({ effects, before, after }) {
  const read = (p, k) => p.abilities[k] ?? p.relations[k] ?? p[k];
  const list = Object.entries(effects || {}).filter(([, v]) => v);
  if (!list.length) return null;
  return (
    <ul className="chg">
      {list.map(([k, v], i) => (
        <li key={k} className={isGood(k, v) ? 'p' : 'm'} style={{ '--n': i }}>
          <span>{EFFECT_LABELS[k] || k}</span><FromTo from={read(before, k)} to={read(after, k)} /><b><Signed v={v} /></b>
        </li>
      ))}
    </ul>
  );
}

const initials = (name) => {
  const w = name.replace(/['"׳״.]/g, '').trim().split(/\s+/);
  return w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[1][0];
};

// What the position is judged by, most important first.
export function Matters({ position }) {
  const top = Object.entries(POSITION_WEIGHTS[position]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return <p className="note mid">הכי חשוב לרמה בעמדה שלך: {top.map(([k, w]) => `${ABILITY_LABELS[k]} ${Math.round(w * 100)}%`).join(', ')}.</p>;
}

export function Crest({ club, size = 26 }) {
  const [failed, setFailed] = useState(null);
  const box = { width: size, height: size };
  if (club.logo && failed !== club.logo) {
    return <img className="crest" src={club.logo} alt="" style={box} onError={() => setFailed(club.logo)} />;
  }
  return <span className="crest none" style={{ ...box, fontSize: size * 0.38, '--c': club.color || '#64748b' }}>{initials(club.name)}</span>;
}

export function Seg({ options, value, onChange, label }) {
  return (
    <div className="seg" role="group" aria-label={label} style={{ '--n': options.length, '--i': options.findIndex((o) => o[0] === value) }}>
      {options.map(([id, text]) => <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>{text}</button>)}
    </div>
  );
}

export function Ring({ value, max = 100, label }) {
  return (
    <div>
      <div className="ring" style={{ '--v': Math.min(100, (value / max) * 100) }}><Count value={value} /></div>
      <span>{label}</span>
    </div>
  );
}

export function Meter({ label, value, need, hint, percent }) {
  return (
    <div>
      <span>{label}</span>
      <b>{percent ? `${value}%` : value >= need ? 'הושג' : `${value} מתוך ${need}`}</b>
      <i style={{ '--v': Math.min(100, (value / need) * 100) }} />
      {hint && <small>{hint}</small>}
    </div>
  );
}
