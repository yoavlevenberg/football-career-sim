import { LEAGUE_LABELS, TIER_NAMES, POSITION_LABELS } from '@/game/constants';
import { computeOVR, nationalTeamRole, roleAtClub } from '@/game/engine';
import { Crest, Signed } from '@/components/ui/bits';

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
