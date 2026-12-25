import { computeOVR, injuryOdds, minutesFactorFor } from '@/game/engine';
import { applyDeltasToPlayer } from '@/game/reducer';

const share = (p) => Math.round(minutesFactorFor(p.relations.managerTrust) * 100);
const odds = (p) => Math.round(injuryOdds(p) * 100);
const level = (p) => Math.round(computeOVR(p.abilities, p.position));

// What the numbers will change in practice, in words. Only real changes are
// listed: trust that stays inside the same step does not change playing time.
export function meaningOf(before, after) {
  const out = [];
  const [s1, s2] = [share(before), share(after)];
  if (s1 !== s2) out.push({ good: s2 > s1, text: `${s2 > s1 ? 'יותר' : 'פחות'} זמן משחק: בערך ${s2}% מהמשחקים במקום ${s1}%` });
  const [l1, l2] = [level(before), level(after)];
  if (l1 !== l2) out.push({ good: l2 > l1, text: `הרמה הכללית שלך: ${l2} במקום ${l1}` });
  // A player who is out now is not checked for another injury this season.
  const [o1, o2] = [odds(before), odds(after)];
  if (!before.injuryStatus.active && Math.abs(o2 - o1) >= 3) out.push({ good: o2 < o1, text: `סיכוי להיפצע בסוף העונה: ${o2}% במקום ${o1}%` });
  return out;
}

export const meaningOfEffects = (player, effects) => meaningOf(player, applyDeltasToPlayer(player, effects || {}));

// How the match ends if the moment gives this. The rest of the match is not
// played on, so the score after the moment is the final score.
export function scoreAfter(match, gives, success) {
  const us = match.us + (success && (gives === 'goal' || gives === 'assist') ? 1 : 0);
  const them = match.them + (!success && gives === 'stop' ? 1 : 0);
  const cup = match.comp !== 'league';
  const score = `${Math.max(us, them)}:${Math.min(us, them)}`;
  if (us === them) return cup ? `${score}, והגמר יוכרע בפנדלים` : `תיקו ${score}, נקודה אחת`;
  if (us > them) return cup ? `ניצחון ${score} וזכייה בגביע` : `ניצחון ${score}, 3 נקודות`;
  return cup ? `הפסד ${score} בגמר` : `הפסד ${score}`;
}
