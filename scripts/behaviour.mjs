// Full-career behavioural test. Drives the real reducer through many careers and
// asserts nothing gets into an impossible state.
//   npx esbuild scripts/behaviour.mjs --bundle --platform=node --outfile=/tmp/x.cjs && node /tmp/x.cjs
import { gameReducer, initialState } from '../src/game/reducer.js';
import { ABILITY_KEYS, POSITIONS, setSeed, rnd } from '../src/game/constants.js';
import { computeOVR, formBonus, stretchFor } from '../src/game/engine.js';
const D = (s, a) => gameReducer(s, a);
let fail = 0; const bad = (m) => { if (fail < 12) console.log('  FAIL:', m); fail++; };

setSeed(2026);
let seasons = 0, retired = 0, maxPeak = 0, ntCount = 0;
const trust = [], joinViolations = [];
for (let n = 0; n < 500; n++) {
  const pos = POSITIONS[Math.floor(rnd() * POSITIONS.length)];
  let s = D(initialState, { type: 'CREATE_PLAYER', name: 'T', position: pos });
  if (s.draftClubs.length !== 4) bad('draft returned ' + s.draftClubs.length);
  if (s.player.reputation !== undefined) bad('player still carries a reputation field');
  s = D(s, { type: 'CHOOSE_CLUB', club: s.draftClubs[0] });
  let g = 0;
  while (s.gamePhase !== 'retired' && g++ < 400) {
    if (s.gamePhase === 'training') {
      seasons++;
      if (s.trainingPoints < 4 || s.trainingPoints > 18) bad('TP out of range: ' + s.trainingPoints);
      const spent = Object.values(s.trainingAllocation).reduce((a, b) => a + b, 0);
      if (spent !== s.trainingPoints) bad(`prefill spent ${spent} of ${s.trainingPoints}`);
      s = D(s, { type: 'CONFIRM_TRAINING' });
    } else if (s.gamePhase === 'card') {
      const c = s.cardsQueue[s.cardIndex];
      if (!c) { s = D(s, { type: 'ADVANCE_CARD' }); continue; }
      if (c.minAge !== undefined && (s.player.age < c.minAge || s.player.age > c.maxAge)) bad(`${c.id} at age ${s.player.age}`);
      if (c.positions && !c.positions.includes(s.player.position)) bad(`${c.id} shown to ${s.player.position}`);
      const n2 = c.options ? c.options.length : 0;
      s = D(s, { type: 'RESOLVE_CARD', optionIndex: n2 ? Math.floor(rnd() * n2) : 0 });
      if (s.cardResult?.breakdown && /undefined|NaN/.test(s.cardResult.breakdown)) bad('breakdown: ' + s.cardResult.breakdown);
      s = D(s, { type: 'ADVANCE_CARD' });
    } else if (s.gamePhase === 'national_team') {
      ntCount++; s = D(s, { type: 'PLAY_NATIONAL_TEAM' });
    } else if (s.gamePhase === 'national_team_recap') {
      if (s.lastNationalTeam?.repGain !== undefined) bad('national team still returns repGain');
      s = D(s, { type: 'FINISH_NATIONAL_TEAM' });
    } else if (s.gamePhase === 'season_recap') {
      const ls = s.lastSeason;
      if (ls.matches > ls.rounds + 2 || ls.matches < 0) bad('matches ' + ls.matches);
      if (ls.seasonRating < 3 || ls.seasonRating > 9.8) bad('SR ' + ls.seasonRating);
      for (const k of ABILITY_KEYS) { const v = s.player.abilities[k]; if (!(v >= 15 && v <= 99)) bad(`${k}=${v}`); }
      const t = s.player.relations.managerTrust;
      if (!(t >= 0 && t <= 100)) bad('trust ' + t);
      trust.push(t);
      maxPeak = Math.max(maxPeak, s.player.peakOvr);
      s = D(s, { type: 'FINISH_SEASON' });
    } else if (s.gamePhase === 'transfer') {
      if (!s.transferOffers.length) bad('transfer phase with no offers');
      const ovr = computeOVR(s.player.abilities, s.player.position);
      for (const o of s.transferOffers) {
        // Engine rule (generateTransferOffers): a club makes an offer when
        // ovr + formBonus(last season rating) >= that club's own rating bar - stretch(tier). Tier 7 always.
        const need = o.ratingBar - stretchFor(o.tier);
        const have = ovr + formBonus(s.lastSeason.seasonRating, o.tier);
        if (o.tier < 7 && have < need) joinViolations.push(`${o.name} tier${o.tier} needs ${need}, ovr+form ${have}`);
      }
      const pick = s.transferOffers[Math.floor(rnd() * s.transferOffers.length)];
      s = D(s, { type: 'CHOOSE_TRANSFER', club: rnd() < 0.6 ? pick : null });
    } else { bad('unknown phase ' + s.gamePhase); break; }
  }
  if (g >= 400) bad('career did not terminate');
  if (s.gamePhase === 'retired') {
    retired++;
    if (!s.legacy?.rank) bad('retired without a legacy rank');
    const sumG = s.seasonLog.reduce((a, e) => a + e.goals, 0);
    if (sumG !== s.careerTotals.goals) bad('goal totals mismatch');
  }
}
if (joinViolations.length) bad(`${joinViolations.length} offers the engine's own interest rule would not have produced, e.g. ${joinViolations[0]}`);
const P = (a, q) => { const x = [...a].sort((m, n) => m - n); return x[Math.floor(q * (x.length - 1))]; };
console.log(`  careers=500 retired=${retired} seasons=${seasons} nationalCallups=${ntCount} maxPeakOVR=${maxPeak}`);
console.log(`  managerTrust p10/p50/p90 = ${Math.round(P(trust, .1))}/${Math.round(P(trust, .5))}/${Math.round(P(trust, .9))}`);
console.log(fail ? `\n${fail} PROBLEM(S)` : '\nALL BEHAVIOURAL CHECKS PASSED');
