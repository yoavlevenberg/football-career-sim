import { useEffect, useMemo, useState } from 'react';
import { ABILITY_LABELS, POSITION_WEIGHTS } from '@/game/constants';
import { computeOVR, trainingResult } from '@/game/engine';
import { Signed } from '@/components/ui/bits';

const FOCUSES = [
  { label: 'סיומת', abilities: ['shooting', 'dribbling'] },
  { label: 'מהירות', abilities: ['pace', 'dribbling'] },
  { label: 'יצירת מצבים', abilities: ['passing', 'dribbling'] },
  { label: 'משחק הגנתי', abilities: ['defending', 'physical'] },
  { label: 'כוח וריצה', abilities: ['physical', 'pace'] },
  { label: 'מסירה ובעיטה', abilities: ['passing', 'shooting'] },
];

// The coach's plan plus three pairs that suit the position; the three rotate
// with age so the choice is not the same every summer.
function plansFor(player, points, suggested) {
  const w = POSITION_WEIGHTS[player.position];
  const ranked = [...FOCUSES].sort((a, b) => w[b.abilities[0]] + w[b.abilities[1]] - w[a.abilities[0]] - w[a.abilities[1]]).slice(0, 5);
  const three = [0, 1, 2].map((i) => ranked[(player.age + i) % ranked.length]);
  return [
    { label: 'התוכנית של המאמן', allocation: suggested },
    ...three.map(({ label, abilities: [a, b] }) => {
      const first = Math.round((points * w[a]) / (w[a] + w[b]));
      return { label, allocation: { [a]: first, [b]: points - first } };
    }),
  ];
}

export default function Training({ state, dispatch, onPreview }) {
  const { player, trainingPoints, trainingAllocation, currentClub, seasonMeta } = state;
  const plans = useMemo(() => plansFor(player, trainingPoints, trainingAllocation).map((p) => {
    const next = trainingResult(player, p.allocation, currentClub.tier);
    return { ...p, next, gain: Object.keys(p.allocation).filter((k) => next[k] - player.abilities[k] > 0.04).map((k) => [k, next[k] - player.abilities[k]]) };
  }), [player, trainingPoints, trainingAllocation, currentClub]);
  const [chosen, setChosen] = useState(0);
  useEffect(() => { onPreview(plans[chosen].next); }, [plans, chosen]);

  const now = computeOVR(player.abilities, player.position);
  const go = () => {
    dispatch({ type: 'SET_ALLOCATION', allocation: plans[chosen].allocation });
    dispatch({ type: 'CONFIRM_TRAINING' });
  };
  return (
    <>
      <h2 className="big">קיץ, גיל {player.age}</h2>
      {seasonMeta.srText && <p className="say">{seasonMeta.srText} מאחוריך, ויש לך {trainingPoints} נקודות אימון.{seasonMeta.bonus > 0 ? ` ${seasonMeta.bonus} מהן בונוס על העונה.` : ''}</p>}
      {seasonMeta.news && <p className="news">{seasonMeta.news}</p>}
      {player.injuryStatus.active && <p className="news bad">אתה עדיין פצוע, ותתחיל את העונה בחוץ.</p>}
      <h3>במה להתאמן?</h3>
      <div className="opts">
        {plans.map((p, i) => {
          const after = computeOVR(p.next, player.position);
          return (
            <button key={p.label} type="button" className="opt" aria-pressed={i === chosen} onClick={() => setChosen(i)}>
              <span className="ot"><b>{p.label}</b>
                <span className="fxs">{p.gain.map(([k, v]) => <span key={k} className="p"><b><Signed v={v} /></b> {ABILITY_LABELS[k]}</span>)}</span>
              </span>
              <span className="lvl"><b>{Math.round(after)}</b><small>רמה, היום {Math.round(now)}</small></span>
            </button>
          );
        })}
      </div>
      <div className="acts"><button type="button" className="go" onClick={go}>לצאת לעונה</button></div>
    </>
  );
}
