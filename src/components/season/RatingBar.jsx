import { useEffect, useRef, useState } from 'react';
import { CLUBS } from '@/game/constants';
import { exactOVR, clubRatingBar } from '@/game/engine';
import { Count, Effects, Signed } from '@/components/ui/bits';

// What the level is worth next: a bigger club, and after that the next round number.
function goalOf(ovr, club) {
  const bigger = CLUBS.filter((c) => c.tier === club.tier - 1).map(clubRatingBar);
  const need = bigger.length ? Math.min(...bigger) : 0;
  return need > ovr ? { need, text: 'לקבוצה גדולה יותר' } : { need: Math.min(95, Math.floor(ovr / 5) * 5 + 5), text: 'היעד הבא' };
}

// The level is what the whole game is about, so it stays on top of every screen.
// The bar fills towards the next whole number: that way a small gain is seen too.
export default function RatingBar({ player, club, choices }) {
  const ovr = exactOVR(player.abilities, player.position), whole = Math.round(ovr);
  const last = useRef(ovr), seen = useRef(choices.length);
  const [change, setChange] = useState(null);
  useEffect(() => {
    const d = ovr - last.current, made = choices.length > seen.current ? choices[choices.length - 1].deltas : null;
    last.current = ovr;
    seen.current = choices.length;
    if (Math.abs(d) < 0.05 && !made) return undefined;
    setChange({ d, made, id: performance.now() });
    const id = setTimeout(() => setChange(null), 3200);
    return () => clearTimeout(id);
  }, [ovr, choices.length]);
  const goal = goalOf(whole, club), up = change && change.d >= 0.05;
  return (
    <div className="level" role="status" aria-label={`הרמה שלך ${whole}`}>
      <strong key={up ? change.id : 'still'} className={up ? 'up' : ''}><Count value={whole} /></strong>
      <div>
        <p>{change
          ? <span className="now" key={change.id}>{Math.abs(change.d) >= 0.05 && <em className={up ? 'y' : 'n'}><Signed v={change.d} /> רמה</em>}<Effects effects={change.made} /></span>
          : <><b>הרמה שלך</b><span>{goal.text}: <b>{goal.need}</b></span></>}</p>
        <i style={{ '--v': (ovr - whole + 0.5) * 100 }} />
      </div>
    </div>
  );
}
