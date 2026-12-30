import { POSITION_LABELS, DEFENSIVE_POSITIONS } from '@/game/constants';
import { honourWorth } from '@/game/engine';
import { Matters, Ring, Meter, Signed } from '@/components/ui/bits';
import { homeShirt } from '@/components/ui/kit';
import Player from '@/components/player/Player';
import Radar from '@/components/ui/Radar';

// Trust levels at which the manager plays you more (see minutesFactorFor).
const TRUST_STEPS = [[30, 'לשחק מדי פעם'], [45, 'לשחק ברוב המשחקים'], [60, 'להיות בהרכב'], [75, 'להיות בהרכב כמעט תמיד']];

// What this position can win, biggest first.
export const prizesFor = (position) => ['ליגת האלופות', 'כדורגלן העונה', 'אליפות הליגה',
  position === 'GK' ? 'שוער העונה' : DEFENSIVE_POSITIONS.includes(position) ? 'מגן העונה' : 'מלך השערים'];

export default function PlayerPane({ state, preview, onLeave }) {
  const { player, currentClub, season, careerTotals } = state;
  const trust = Math.round(player.relations.managerTrust);
  const step = TRUST_STEPS.find(([need]) => trust < need);
  const gk = player.position === 'GK', clean = season ? season.cleanSheets : 0;
  const goals = season ? season.goals : 0, assists = season ? season.assists : 0;
  // Once the season is over the career totals already include it.
  const now = state.gamePhase === 'card' ? season : { matches: 0, goals: 0, assists: 0, cleanSheets: 0 };

  return (
    <aside className="pane player">
      <div className="hero">
        <Player avatar={player.avatar} {...homeShirt(currentClub)} crop="waist" label={`${player.name} במדי ${currentClub.name}, מספר ${player.avatar.number}`} />
        <h1>{player.name}</h1>
        <p>{POSITION_LABELS[player.position]}, גיל {player.age}{player.isCaptain ? ', קפטן' : ''}</p>
        <div className="rings">
          <Ring value={trust} label="אמון המאמן" />
          {gk ? <Ring value={clean} max={20} label="שערים נקיים" /> : <Ring value={goals + assists} max={25} label="שערים ובישולים" />}
        </div>
      </div>
      <Radar abilities={player.abilities} next={preview} />
      <Matters position={player.position} />
      <h2>הצעד הבא</h2>
      <div className="need">
        {step && <Meter label={`אמון כדי ${step[1]}`} value={trust} need={step[0]} />}
        <Meter label="סיכון לפציעה" value={Math.round(player.injuryRisk)} need={100} percent hint={player.injuryRisk > 35 ? 'גבוה. שווה לנוח כשיש הזדמנות.' : 'נמוך.'} />
      </div>
      <h2>פרסים שמעלים רמה</h2>
      <ul className="prizes">{prizesFor(player.position).map((name) => <li key={name}>{name}<b className="y"><Signed v={honourWorth(name, player, currentClub)} /></b></li>)}</ul>
      <h2>הקריירה עד עכשיו</h2>
      <p className="line">
        <span><b>{careerTotals.matches + now.matches}</b> משחקים</span>
        {gk ? <span><b>{careerTotals.cleanSheets + now.cleanSheets}</b> שערים נקיים</span> : <span><b>{careerTotals.goals + now.goals}</b> שערים</span>}
        <span><b>{careerTotals.assists + now.assists}</b> בישולים</span>
        <span><b>{careerTotals.trophies.length}</b> תארים</span>
      </p>
      <div className="leave"><p className="note">הקריירה נשמרת לבד. אפשר לסגור ולהמשיך אחר כך.</p><button type="button" className="ghost" onClick={onLeave}>למסך הפתיחה</button></div>
    </aside>
  );
}
