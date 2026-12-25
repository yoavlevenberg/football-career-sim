import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { POSITION_LABELS } from '@/game/constants';
import { LEGACY_PATHS } from '@/game/engine';
import { findClub } from '@/game/league';
import { kitOf } from '@/components/ui/kit';
import { Count, Crest, calm } from '@/components/ui/bits';
import { Cup } from '@/components/ui/icons';
import Player from '@/components/player/Player';
import { send, shareCard } from './shareCard';

const clubOf = (name) => findClub(name) || { name, color: '#8fa1b6' };
const tally = (list) => [...new Set(list)].map((x) => [x, list.filter((y) => y === x).length]).sort((a, b) => b[1] - a[1]);

// Consecutive seasons at one club, in order.
function spells(log) {
  const out = [];
  for (const s of log) {
    let last = out[out.length - 1];
    if (!last || last.club !== s.club) out.push(last = { club: s.club, seasons: [], matches: 0, goals: 0, assists: 0, cleanSheets: 0, trophies: [] });
    last.seasons.push(s);
    for (const k of ['matches', 'goals', 'assists', 'cleanSheets']) last[k] += s[k];
    last.trophies.push(...s.trophies);
  }
  return out;
}

function LevelChart({ parts, log }) {
  const ages = log.map((s) => s.age), first = ages[0], last = ages[ages.length - 1];
  const low = Math.min(...log.map((s) => s.ovr)) - 3, high = Math.max(...log.map((s) => s.ovr));
  const x = (a) => 868 - ((a - first) / Math.max(1, last - first)) * 836, y = (v) => 152 - ((v - low) / Math.max(1, high - low)) * 108;
  const peak = log.find((s) => s.ovr === high);
  const ticks = [...new Set([first, ...parts.map((p) => p.seasons[0].age), last])].filter((a) => a === first || a === last || (a - first > 1 && last - a > 1)).filter((a, i, all) => i === 0 || a === last || a - all[i - 1] > 1);
  return (
    <svg className="path" viewBox="0 0 900 190" role="img" aria-label={`הרמה לאורך הקריירה. שיא ${Math.round(high)} בגיל ${peak.age}`}>
      {parts.map((p, i) => {
        const next = parts[i + 1]?.seasons[0];
        const pts = [...p.seasons, ...(next ? [next] : [])];
        return <polyline key={i} className="ln" style={{ '--n': i }} pathLength="1" fill="none" stroke={kitOf(clubOf(p.club).color).hi} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" points={pts.map((s) => `${x(s.age)},${y(s.ovr)}`).join(' ')} />;
      })}
      <circle cx={x(peak.age)} cy={y(high)} r="8" fill="var(--gold)" />
      <text className="pk" x={Math.min(840, Math.max(60, x(peak.age)))} y={y(high) - 16}>שיא {Math.round(high)}</text>
      {ticks.map((a) => <text key={a} x={x(a)} y="184">{a}</text>)}
    </svg>
  );
}

// The end of a career, or (with onClose) a look back at an earlier one.
export default function RetireScreen({ state, dispatch, onClose }) {
  const { player, seasonLog: log, careerTotals: t, legacy, keyMoments } = state;
  const [picture, setPicture] = useState(null);
  useEffect(() => { if (!onClose && !calm()) confetti({ particleCount: 180, spread: 110, origin: { y: 0.35 }, disableForReducedMotion: true }); }, []);
  const gk = player.position === 'GK';
  const parts = spells(log), trophies = tally(t.trophies), awards = tally(t.awards);
  const moments = [...keyMoments].sort((a, b) => b.weight - a.weight).slice(0, 7).sort((a, b) => a.age - b.age);
  const best = Object.entries(legacy.paths).sort((a, b) => b[1] - a[1])[0][0];
  const seasons = log.length === 1 ? 'עונה אחת' : `${log.length} עונות`;
  // Drawn ahead of time: a phone opens its share menu only straight from the tap.
  useEffect(() => {
    let live = true;
    shareCard({
      avatar: player.avatar, name: player.name, color: state.currentClub.color, rank: legacy.rank, score: Math.round(legacy.score),
      about: `${POSITION_LABELS[player.position]}, ${seasons}, מגיל ${log[0].age} עד ${log[log.length - 1].age}`,
      totals: [['משחקים', t.matches], gk ? ['שערים נקיים', t.cleanSheets] : ['שערים', t.goals], ['בישולים', t.assists], ['תארים', t.trophies.length]],
      clubs: [...new Set(parts.map((p) => p.club))].map(clubOf),
      honours: trophies.slice(0, 3).map(([n, c]) => (c > 1 ? `${n} (${c})` : n)).join(', '),
    }).then((blob) => live && setPicture(blob)).catch(() => {}); // without a picture there is simply no button
    return () => { live = false; };
  }, []);
  return (
    <div className="app">
      <article className="pane car">
        <header>
          <Player avatar={player.avatar} color={state.currentClub.color} crop="bust" />
          <h1>{player.name}</h1>
          <p>{POSITION_LABELS[player.position]}. {seasons}, מגיל {log[0].age} עד {log[log.length - 1].age}.</p>
          <p className="rank"><b>{legacy.rank}</b><span>ציון קריירה {Math.round(legacy.score)} מתוך 100</span></p>
        </header>
        <div className="tot four">
          {[['משחקים', t.matches], gk ? ['שערים נקיים', t.cleanSheets] : ['שערים', t.goals], ['בישולים', t.assists], ['תארים', t.trophies.length]].map(([l, v]) => <div key={l}><b><Count from={0} value={v} ms={1500} /></b><span>{l}</span></div>)}
        </div>
        <LevelChart parts={parts} log={log} />
        <section><h2>הקבוצות</h2>
          <div className="stops">
            {parts.map((p, i) => {
              const a = p.seasons[0].age, b = p.seasons[p.seasons.length - 1].age;
              return (
                <div className="stop" key={i}>
                  <Crest club={clubOf(p.club)} size={42} />
                  <div><b>{p.club}</b><small>{a === b ? `גיל ${a}` : `גיל ${a} עד ${b}`}, {p.matches} משחקים{p.trophies.length > 0 && <em>. {p.trophies.length === 1 ? 'תואר אחד' : `${p.trophies.length} תארים`}</em>}</small></div>
                  <div>{gk ? p.cleanSheets : p.goals}<small>{gk ? 'נקיים' : 'שערים'}</small></div><div>{p.assists}<small>בישולים</small></div>
                </div>
              );
            })}
          </div>
        </section>
        <div className="two">
          <section><h2>ארון התארים</h2>
            {trophies.length + awards.length === 0 && <p className="note">הארון נשאר ריק הפעם.</p>}
            <div className="cups">{trophies.map(([n, c]) => <div key={n}><Cup />{n}<b>{c}</b></div>)}{awards.map(([n, c]) => <div key={n} className="aw">{n}<b>{c}</b></div>)}</div>
          </section>
          <section><h2>הרגעים ששינו את הקריירה</h2>
            {moments.length ? <ul className="turn">{moments.map((m, i) => <li key={i}><b>גיל {m.age}</b><span>{m.text}</span></li>)}</ul> : <p className="note">קריירה שקטה, בלי רגע אחד ששינה הכול.</p>}
          </section>
        </div>
        <section><h2>איך יזכרו אותך</h2>
          <div className="need three">{Object.entries(legacy.paths).map(([k, v]) => <div key={k} className={k === best ? 'best' : ''}><span>{LEGACY_PATHS[k]}</span><b>{Math.round(v * 100)}%</b><i style={{ '--v': v * 100 }} /></div>)}</div>
          <p className="note">יש שלוש דרכים להיזכר: מספרים, נאמנות ותארים. הדרך החזקה שלך נחשבת הכי הרבה בציון.</p>
        </section>
        <div className="acts">
          <button type="button" className="go" onClick={onClose || (() => dispatch({ type: 'NEW_RUN' }))}>{onClose ? 'חזרה' : 'קריירה חדשה'}</button>
          {picture && <button type="button" className="ghost" onClick={() => send(picture, player.name)}>לשתף כתמונה</button>}
        </div>
      </article>
    </div>
  );
}
