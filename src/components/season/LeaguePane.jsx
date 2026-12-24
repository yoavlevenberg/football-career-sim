import { useLayoutEffect, useRef, useState } from 'react';
import { LEAGUE_LABELS, PROMOTIONS, RELEGATIONS } from '@/game/constants';
import { sortedTable, pointsOf, leagueNames, findClub, europeSpots } from '@/game/league';
import { Crest, Seg, calm } from '@/components/ui/bits';

const RESULT = { w: 'נ', d: 'ת', l: 'ה' };
const blankRow = (name, own) => {
  const c = own.name === name ? own : findClub(name);
  return { name, logo: c?.logo, color: c?.color, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, form: [] };
};

// The live table. Rows slide to their new place when results come in.
export default function LeaguePane({ state }) {
  const { season, currentClub, leagueComposition, seasonLog, player } = state;
  const [tab, setTab] = useState('table');
  const body = useRef(null), tops = useRef(new Map()), places = useRef(new Map()), moves = useRef(new Map());
  const league = season ? season.league : currentClub.league;
  const mine = season ? season.rows[season.me].name : currentClub.name;
  const rows = season ? sortedTable(season.rows)
    : [...new Set([currentClub.name, ...leagueNames(league, leagueComposition)])].map((n) => blankRow(n, currentClub)).sort((a, b) => a.name.localeCompare(b.name, 'he'));
  const n = rows.length;
  const order = rows.map((r) => r.name).join('|') + (season ? season.round : '');

  // How far each club moved since the last time results were shown.
  const lastOrder = useRef('');
  if (lastOrder.current !== order) {
    lastOrder.current = order;
    const was = places.current;
    moves.current = new Map(rows.map((r, i) => [r.name, season && season.round > 1 && was.has(r.name) ? was.get(r.name) - i : 0]));
    places.current = new Map(rows.map((r, i) => [r.name, i]));
  }

  useLayoutEffect(() => {
    if (!body.current) { tops.current = new Map(); return; }
    const now = new Map();
    for (const tr of body.current.children) {
      const top = tr.offsetTop, old = tops.current.get(tr.dataset.club);
      now.set(tr.dataset.club, top);
      if (old !== undefined && old !== top && !calm()) {
        tr.animate([{ transform: `translateY(${old - top}px)` }, { transform: 'none' }], { duration: 1000, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    }
    tops.current = now;
  }, [order, tab]);

  const up = PROMOTIONS[league], down = RELEGATIONS[league], europe = europeSpots(league);
  const zone = (i) => (i === 0 || (up && i < 2) ? 'z1' : i < europe ? 'z3' : down && i >= n - 2 ? 'z2' : '');

  return (
    <section className="pane tbl">
      <div className="hd"><h2>{tab === 'past' ? 'העונות שלך' : LEAGUE_LABELS[league]}</h2></div>
      <Seg label="תצוגה" value={tab} onChange={setTab} options={[['table', 'טבלה'], ['form', 'כושר'], ['past', 'עונות']]} />
      {tab === 'past' ? <Past log={seasonLog} gk={player.position === 'GK'} /> : (
        <>
          <table>
            <thead><tr><th /><th>קבוצה</th>{tab === 'form' ? <th>5 אחרונים</th> : <><th>מש׳</th><th>הפרש</th></>}<th>נק׳</th></tr></thead>
            <tbody ref={body}>
              {rows.map((r, i) => {
                const move = moves.current.get(r.name) || 0, diff = r.gf - r.ga;
                return (
                  <tr key={r.name} data-club={r.name} className={`${r.name === mine ? 'mine' : ''} ${season?.round ? zone(i) : ''}`}>
                    <td><span>{season?.round ? i + 1 : ''}</span></td>
                    <td><div className="tn"><Crest club={r} size={24} /><span>{r.name}</span>{move !== 0 && <i className={move > 0 ? 'mv u' : 'mv d'} aria-label={move > 0 ? 'עלתה' : 'ירדה'}>{move > 0 ? '▲' : '▼'}</i>}</div></td>
                    {tab === 'form' ? <td className="fm">{r.form.map((f, k) => <span key={k} className={`f ${f}`}>{RESULT[f]}</span>)}</td>
                      : <><td>{r.played}</td><td><bdi dir="ltr">{diff > 0 ? '+' : ''}{diff}</bdi></td></>}
                    <td>{pointsOf(r)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="key">
            {up ? 'שתי הראשונות עולות ליגה. ' : europe > 1 ? `המקומות 1 עד ${europe} עולים לליגת האלופות. ` : europe ? 'האלופה עולה לליגת האלופות. ' : ''}
            {down ? 'שתי האחרונות יורדות.' : ''}
          </p>
        </>
      )}
    </section>
  );
}

function Past({ log, gk }) {
  if (!log.length) return <p className="note">כאן יופיעו העונות שסיימת.</p>;
  return (
    <ul className="past">
      {[...log].reverse().map((s, i) => (
        <li key={i}>
          <Crest club={findClub(s.club) || { name: s.club }} size={32} />
          <div><b>{s.club}</b><small>גיל {s.age}, מקום {s.position}, רמה {Math.round(s.ovr)}</small>{s.trophies.length > 0 && <em>{s.trophies.join(', ')}</em>}</div>
          <span><b>{gk ? s.cleanSheets : s.goals}</b><small>{gk ? 'נקיים' : 'שערים'}</small></span><span><b>{s.assists}</b><small>בישולים</small></span>
        </li>
      ))}
    </ul>
  );
}
