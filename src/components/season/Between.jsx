import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { LEAGUE_LABELS, TIER_NAMES, POSITION_LABELS } from '@/game/constants';
import { computeOVR, nationalTeamRole, roleAtClub } from '@/game/engine';
import { Count, Crest, Signed, calm } from '@/components/ui/bits';
import { Cup } from '@/components/ui/icons';

const INJURY = { minor: 'פציעה קלה. תפספס את תחילת העונה הבאה.', major: 'פציעה קשה. תפספס יותר מחצי מהעונה הבאה, והמהירות והפיזיות ירדו ב־3.', career: 'הפציעה הזאת סיימה את הקריירה.' };

export function Recap({ state, dispatch }) {
  const { player, lastSeason: s, flags, transferOffers } = state;
  useEffect(() => {
    if (!s.trophies.length || calm()) return;
    confetti({ particleCount: 160, spread: 100, origin: { y: 0.55 }, disableForReducedMotion: true });
  }, [s]);
  const change = [['גיל', s.ageDecline], ['אימונים', s.trainingGain], ['משחקים והחלטות', s.ovrEnd - s.ovrStart - s.ageDecline - s.trainingGain]].filter(([, v]) => Math.abs(v) >= 0.05);
  const cups = Object.values(s.cups).filter(Boolean);
  const offers = !flags.blocksTransfer && transferOffers.length > 0;
  return (
    <>
      <h2 className="big">{s.position === 1 ? 'אלופים!' : `סיימתם במקום ${s.position}`}</h2>
      {(s.promotionNote || s.relegationNote) && <p className={s.promotionNote ? 'news good' : 'news bad'}>{s.promotionNote || s.relegationNote}</p>}
      {!s.played && <p className="news bad">לא שיחקת אף משחק העונה.</p>}
      <div className="tot four">
        <div><b><Count from={0} value={s.matches} /></b><span>משחקים</span></div>
        {player.position === 'GK' ? <div><b><Count from={0} value={s.cleanSheets} /></b><span>שערים נקיים</span></div> : <div><b><Count from={0} value={s.goals} /></b><span>שערים</span></div>}
        <div><b><Count from={0} value={s.assists} /></b><span>בישולים</span></div>
        <div><b>{s.played ? s.seasonRating.toFixed(1) : '-'}</b><span>ציון העונה</span></div>
      </div>
      {(s.trophies.length > 0 || s.awards.length > 0) && (
        <div className="won">{s.trophies.map((t) => <span key={t}><Cup />{t}</span>)}{s.awards.map((t) => <span key={t} className="aw">{t}</span>)}</div>
      )}
      <ul className="facts">
        <li><span>רמה</span><b>{Math.round(s.ovrStart)} ← {Math.round(s.ovrEnd)}</b><small>{change.map(([l, v]) => <span key={l}>{l} <Signed v={v} /></span>)}</small></li>
        <li><span>אמון המאמן</span><b>{Math.round(s.trustEnd)}</b></li>
        {s.rival.goals > 0 && <li><span>מלך השערים בליגה</span><b>{s.goals > s.rival.goals ? `אתה, ${s.goals}` : `${s.rival.goals} שערים`}</b>{s.goals <= s.rival.goals && <small>{s.rival.name}</small>}</li>}
        {cups.map((c) => <li key={c.name}><span>{c.name}</span><b>{c.won ? 'זכייה' : `הודחתם ב${c.outAt}`}</b>{c.outTo && <small>מול {c.outTo}</small>}</li>)}
        {s.inEurope && <li><span>העונה הבאה</span><b>ליגת האלופות</b></li>}
      </ul>
      {s.newInjury && <p className="news bad">{INJURY[s.newInjury.severity]}</p>}
      <div className="acts">
        <button type="button" className="go" onClick={() => dispatch({ type: 'FINISH_SEASON' })}>{offers ? 'לחלון ההעברות' : 'לעונה הבאה'}</button>
        {player.age >= 33 && <button type="button" className="ghost" onClick={() => dispatch({ type: 'RETIRE' })}>לפרוש</button>}
      </div>
    </>
  );
}

export function Transfer({ state, dispatch }) {
  const { player, currentClub, transferOffers } = state;
  const ovr = computeOVR(player.abilities, player.position);
  const trust = Math.round(player.relations.managerTrust);
  const row = (club, stay) => {
    const role = stay ? null : club.expectedRole ?? roleAtClub(ovr, club);
    return (
      <button key={club.name} type="button" className={`opt ${stay ? 'stay' : ''}`} onClick={() => dispatch({ type: 'CHOOSE_TRANSFER', club: stay ? null : club })}>
        <Crest club={club} size={48} />
        <span className="ot"><b>{stay ? `להישאר ב${club.name}` : club.name}</b>
          <small>{LEAGUE_LABELS[club.league]}, {TIER_NAMES[club.tier]}</small>
          <small>{stay ? `אמון המאמן נשאר ${trust}${player.isCaptain ? ', וגם סרט הקפטן' : ''}. נאמנות מוסיפה אמון.` : `התפקיד שלך שם: ${role.label}. אמון התחלתי ${role.trust}.`}</small>
        </span>
        <span className="lvl"><b>{Math.round(club.clubAvgOvr)}</b><small>רמת הקבוצה</small></span>
      </button>
    );
  };
  return (
    <>
      <h2 className="big">חלון ההעברות</h2>
      <p className="say">{transferOffers.length === 1 ? 'קיבלת הצעה אחת.' : `קיבלת ${transferOffers.length} הצעות.`} הרמה שלך: {Math.round(ovr)}.</p>
      <div className="opts">{transferOffers.map((c) => row(c, false))}{row(currentClub, true)}</div>
    </>
  );
}

export function NationalTeam({ state, dispatch }) {
  const { player, lastNationalTeam: nt, gamePhase } = state;
  if (gamePhase === 'national_team') {
    const role = nationalTeamRole(computeOVR(player.abilities, player.position));
    return (
      <>
        <h2 className="big">זומנת לנבחרת ישראל</h2>
        <p className="say">8 משחקים בינלאומיים בתור {POSITION_LABELS[player.position]}. התפקיד שלך לפי הרמה: {role.label}.</p>
        <p className="note mid">הופעה טובה בנבחרת מעלה את אמון המאמן בקבוצה.</p>
        <div className="acts"><button type="button" className="go" onClick={() => dispatch({ type: 'PLAY_NATIONAL_TEAM' })}>לשחק בנבחרת</button></div>
      </>
    );
  }
  return (
    <>
      <h2 className="big">חזרת מהנבחרת</h2>
      <div className="tot four">
        <div><b>{nt.matches}</b><span>משחקים</span></div><div><b>{nt.goals}</b><span>שערים</span></div>
        <div><b>{nt.assists}</b><span>בישולים</span></div><div><b>{nt.rating.toFixed(1)}</b><span>ציון</span></div>
      </div>
      <div className="center"><span className="chips"><span className="p"><b><Signed v={nt.trustGain} /></b> אמון המאמן</span></span></div>
      <div className="acts"><button type="button" className="go" onClick={() => dispatch({ type: 'FINISH_NATIONAL_TEAM' })}>לאימוני הקיץ</button></div>
    </>
  );
}
