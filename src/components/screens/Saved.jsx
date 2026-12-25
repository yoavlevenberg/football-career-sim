import { POSITION_LABELS } from '@/game/constants';
import { computeOVR } from '@/game/engine';
import Player from '@/components/player/Player';

// The career that was left in the middle, first thing on the opening screen.
export function Resume({ saved, onResume }) {
  const { player, currentClub } = saved.state;
  return (
    <section className="pane resume">
      <Player avatar={player.avatar} color={currentClub?.color || '#0e8a4c'} crop="bust" />
      <div>
        <h2>{player.name} מחכה לך</h2>
        <p>{POSITION_LABELS[player.position]}, גיל {player.age}, רמה {Math.round(computeOVR(player.abilities, player.position))}. {currentClub ? currentClub.name : 'עוד בלי קבוצה'}.</p>
        <p className="note">אם תתחיל קריירה חדשה, היא תחליף את זאת.</p>
      </div>
      <button type="button" className="go" onClick={() => onResume(saved)}>להמשיך את הקריירה</button>
    </section>
  );
}

export const PastCareers = ({ list, onShow }) => (
  <section className="pane careers">
    <h2>הקריירות האחרונות</h2>
    <ul>{list.map((c) => {
      const gk = c.player.position === 'GK', t = c.careerTotals;
      return (
        <li key={c.id}><button type="button" onClick={() => onShow(c)}>
          <Player avatar={c.player.avatar} color={c.currentClub.color} crop="bust" />
          <span><b>{c.player.name}</b><small>{c.legacy.rank}. {gk ? `${t.cleanSheets} שערים נקיים` : `${t.goals} שערים`}, {t.trophies.length === 1 ? 'תואר אחד' : `${t.trophies.length} תארים`}</small></span>
          <strong aria-label={`ציון ${Math.round(c.legacy.score)}`}>{Math.round(c.legacy.score)}</strong>
        </button></li>
      );
    })}</ul>
  </section>
);
