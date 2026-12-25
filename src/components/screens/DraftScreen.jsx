import { CLUBS } from '@/game/constants';
import { computeOVR } from '@/game/engine';
import { homeShirt, kitOf } from '@/components/ui/kit';
import { Crest } from '@/components/ui/bits';
import Player from '@/components/player/Player';

export default function DraftScreen({ state, dispatch }) {
  const { player, draftClubs } = state;
  const ovr = computeOVR(player.abilities, player.position);
  const league = CLUBS.filter((c) => c.league === draftClubs[0].league).sort((a, b) => b.clubAvgOvr - a.clubAvgOvr);
  return (
    <div className="app draft">
      <header className="intro"><h1>החוזה הראשון</h1><p>ארבע קבוצות מהליגה הלאומית רוצות אותך. הרמה שלך: {Math.round(ovr)}.</p></header>
      <div className="four">
        {draftClubs.map((club) => {
          const rank = league.findIndex((c) => c.name === club.name) + 1;
          const kit = kitOf(club.color);
          const hint = rank <= 5 ? 'קבוצה חזקה. יותר סיכוי לעלות ליגה, אבל קשה יותר לבלוט.'
            : rank <= 11 ? 'אמצע הטבלה. איזון בין הצלחה קבוצתית למקום לבלוט.'
              : 'קבוצה חלשה. קל יותר לבלוט, אבל צפויה עונה קשה.';
          return (
            <button key={club.name} type="button" className="pane offer" style={{ '--glow': kit.glow, '--hi': kit.hi, '--hi2': kit.hi2 }} onClick={() => dispatch({ type: 'CHOOSE_CLUB', club })}>
              <Player avatar={player.avatar} {...homeShirt(club)} crop="waist" />
              <span className="who"><Crest club={club} size={44} /><b>{club.name}</b></span>
              <span className="note">מדורגת {rank} מתוך {league.length} לפי רמת הסגל, {Math.round(club.clubAvgOvr)}.</span>
              <span>{hint}</span>
              <span className="go">לחתום</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
