// How fast players develop, over 500 careers, for comparing before and after a change.
//   node scripts/progress.mjs [careers] [careless|smart] [height weight] [position]
// careless: random decisions and transfers. smart: weighs every option and moves up when it can.
import { gameReducer as D, initialState } from '../src/game/reducer.js';
import { POSITIONS, POSITION_WEIGHTS, setSeed, rnd } from '../src/game/constants.js';
import { computeOVR, clutchChance } from '../src/game/engine.js';

const RUNS = Number(process.argv[2]) || 500, SMART = process.argv[3] === 'smart';
const value = (eff, w) => Object.entries(eff || {}).reduce((s, [k, v]) => s + (k === 'managerTrust' ? v * 0.9 : k === 'injuryRisk' ? -v * 0.45 : w[k] ? v * (2 + w[k] * 14) : 0), 0);
function choose(s) {
  const card = s.cardsQueue[s.cardIndex], w = POSITION_WEIGHTS[s.player.position];
  if (!card?.options?.length) return 0;
  if (!SMART) return Math.floor(rnd() * card.options.length);
  const worth = card.options.map((o) => {
    if (card.type !== 'clutch') return value(o.effects, w);
    const p = clutchChance(card, o, s.player, s.match?.edge.value) / 100;
    return p * value(o.reward, w) + (1 - p) * value(o.failPenalty, w);
  });
  return worth.indexOf(Math.max(...worth));
}

const BODY = process.argv[5] && { height: Number(process.argv[4]), weight: Number(process.argv[5]) };
const ONLY = process.argv[6];

setSeed(2026);
const at = {}, peaks = [];
for (let n = 0; n < RUNS; n++) {
  const position = ONLY || POSITIONS[n % POSITIONS.length];
  let s = D(initialState, { type: 'CREATE_PLAYER', name: 'T', position, avatar: BODY || undefined });
  s = D(s, { type: 'CHOOSE_CLUB', club: s.draftClubs[0] });
  const ovr = () => computeOVR(s.player.abilities, position);
  for (let g = 0; s.gamePhase !== 'retired' && g < 600; g++) {
    if (s.gamePhase === 'training') s = D(s, { type: 'CONFIRM_TRAINING' });
    else if (s.gamePhase === 'card') s = D(s, s.cardResult ? { type: 'ADVANCE_CARD' } : { type: 'RESOLVE_CARD', optionIndex: choose(s) });
    else if (s.gamePhase === 'season_recap') { (at[s.player.age] ||= []).push(ovr()); s = D(s, { type: 'FINISH_SEASON' }); }
    else if (s.gamePhase === 'transfer') {
      const up = s.transferOffers.filter((c) => c.clubAvgOvr <= ovr() + 4 && c.tier < s.currentClub.tier).sort((a, b) => b.clubAvgOvr - a.clubAvgOvr)[0];
      s = D(s, { type: 'CHOOSE_TRANSFER', club: SMART ? up || null : rnd() < 0.4 ? s.transferOffers[0] : null });
    } else if (s.gamePhase === 'national_team') s = D(s, { type: 'PLAY_NATIONAL_TEAM' });
    else if (s.gamePhase === 'national_team_recap') s = D(s, { type: 'FINISH_NATIONAL_TEAM' });
    else throw new Error(`stuck in ${s.gamePhase}`);
  }
  peaks.push(s.player.peakOvr);
}
const mean = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
console.log(`${SMART ? 'smart   ' : 'careless'} careers=${RUNS} | mean OVR at 18: ${mean(at[18])}, 21: ${mean(at[21])}, 25: ${mean(at[25])}, 30: ${mean(at[30])}`
  + ` | peak mean ${mean(peaks)}, highest ${Math.max(...peaks)} | 85+: ${(100 * peaks.filter((p) => p >= 85).length / RUNS).toFixed(1)}%`);
