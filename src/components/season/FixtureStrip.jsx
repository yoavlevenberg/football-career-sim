import { useEffect, useRef } from 'react';
import { myFixture } from '@/game/league';
import { Crest } from '@/components/ui/bits';

// Every round of the season in a row: results behind you, opponents ahead.
export default function FixtureStrip({ season, fresh }) {
  const box = useRef(null);
  const { round } = season;
  useEffect(() => {
    const now = box.current.querySelector('.now') || box.current.lastElementChild;
    const b = box.current;
    b.scrollTo({ left: now.offsetLeft - b.clientWidth / 2 + 46, behavior: 'smooth' });
  }, [round]);
  return (
    <div className="strip" ref={box} aria-label="המשחקים שלך העונה">
      {season.fixtures.map((_, r) => {
        const { opp, home } = myFixture(season, r);
        const res = season.results[r], club = season.rows[opp];
        const cls = res ? (res.us > res.them ? 'w' : res.us < res.them ? 'l' : 'd') : '';
        const isNew = res && fresh != null && r >= fresh;
        return (
          <div key={r} className={`fx ${cls} ${r === round ? 'now' : ''} ${isNew ? 'new' : ''}`} style={isNew ? { '--n': r - fresh } : undefined} title={club.name}>
            מחזור {r + 1}<Crest club={club} size={32} />
            <b>{res ? <bdi dir="ltr">{res.them}:{res.us}</bdi> : home ? 'בית' : 'חוץ'}</b>
            {res && (res.goals > 0 || res.assists > 0) && <i className="did">{res.goals > 0 ? `${res.goals === 1 ? 'שער' : `${res.goals} שערים`}` : 'בישול'}</i>}
          </div>
        );
      })}
    </div>
  );
}
