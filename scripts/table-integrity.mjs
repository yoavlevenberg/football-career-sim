// Regression test: the player's club must always have a row in its own league table.
// Runs seeded careers through the reducer with random choices (including transfers
// and promotion/relegation) and fails if any season_recap table lacks the player.
// Run: node scripts/table-integrity.mjs [careers] [seed]
import { gameReducer as D, initialState } from '../src/game/reducer.js';
import { POSITIONS, setSeed, rnd } from '../src/game/constants.js';

const CAREERS = Number(process.argv[2]) || 2000;
const SEED = Number(process.argv[3]) || 7;
setSeed(SEED);

// ---- Phase guards: a repeated dispatch must not run a season / age the player twice ----
function phaseGuardChecks() {
  const problems = [];
  setSeed(SEED);
  let s = D(initialState, { type: 'CREATE_PLAYER', name: 'T', position: 'ST' });
  s = D(s, { type: 'CHOOSE_CLUB', club: s.draftClubs[0] });
  s = D(s, { type: 'CONFIRM_TRAINING' });
  while (s.gamePhase === 'card') {
    if (!s.cardResult) s = D(s, { type: 'RESOLVE_CARD', optionIndex: 0 });
    else {
      const next = D(s, { type: 'ADVANCE_CARD' });
      if (next.gamePhase === 'season_recap') {
        const again = D(next, { type: 'ADVANCE_CARD' });
        if (again.seasonLog.length !== next.seasonLog.length) problems.push('ADVANCE_CARD after the last card ran the season twice');
        const again2 = D(next, { type: 'RESOLVE_CARD', optionIndex: 0 });
        if (again2 !== next) problems.push('RESOLVE_CARD outside the card phase changed state');
      }
      s = next;
    }
  }
  if (s.gamePhase === 'season_recap') {
    const once = D(s, { type: 'FINISH_SEASON' });
    if (once.gamePhase === 'training' || once.gamePhase === 'national_team') {
      const twice = D(once, { type: 'FINISH_SEASON' });
      if (twice.player.age !== once.player.age) problems.push('FINISH_SEASON twice aged the player twice');
    }
  } else problems.push('guard check did not reach season_recap (phase ' + s.gamePhase + ')');
  return problems;
}
const guardProblems = phaseGuardChecks();
for (const p of guardProblems) console.log('FAIL: ' + p);
if (guardProblems.length) process.exitCode = 1;
setSeed(SEED);

let seasons = 0;
let missing = 0;
const byLeague = {};
const failures = [];

for (let n = 0; n < CAREERS; n++) {
  let s = D(initialState, { type: 'CREATE_PLAYER', name: 'T', position: POSITIONS[n % POSITIONS.length], seasonJump: n % 4 === 0 ? 2 : 1 });
  s = D(s, { type: 'CHOOSE_CLUB', club: s.draftClubs[0] });
  let guard = 0;
  while (s.gamePhase !== 'retired' && guard++ < 5000) {
    switch (s.gamePhase) {
      case 'training': s = D(s, { type: 'CONFIRM_TRAINING' }); break;
      case 'card':
        if (s.cardResult) s = D(s, { type: 'ADVANCE_CARD' });
        else {
          const c = s.cardsQueue[s.cardIndex];
          s = D(s, { type: 'RESOLVE_CARD', optionIndex: c.options ? Math.floor(rnd() * c.options.length) : 0 });
        }
        break;
      case 'season_recap': {
        const ls = s.lastSeason;
        seasons++;
        const lg = ls.club.league;
        byLeague[lg] ||= { seasons: 0, missing: 0 };
        byLeague[lg].seasons++;
        if (!ls.leagueTable.some((r) => r.isPlayer)) {
          missing++;
          byLeague[lg].missing++;
          if (failures.length < 5) failures.push(`career ${n}, age ${s.player.age}, ${ls.club.name} (${lg}), table rows ${ls.leagueTable.length}`);
        }
        s = D(s, { type: 'FINISH_SEASON' });
        break;
      }
      case 'transfer': {
        const pick = s.transferOffers[Math.floor(rnd() * s.transferOffers.length)];
        s = D(s, { type: 'CHOOSE_TRANSFER', club: rnd() < 0.5 ? pick : null });
        break;
      }
      case 'national_team': s = D(s, { type: 'PLAY_NATIONAL_TEAM' }); break;
      case 'national_team_recap': s = D(s, { type: 'FINISH_NATIONAL_TEAM' }); break;
      default: throw new Error('unexpected phase ' + s.gamePhase);
    }
  }
  if (s.gamePhase !== 'retired') { console.log(`FAIL: career ${n} did not finish`); process.exitCode = 1; }
}

console.log(`careers=${CAREERS} seed=${SEED} seasons=${seasons} seasons without the player's row=${missing} (${(100 * missing / seasons).toFixed(1)}%)`);
for (const [lg, v] of Object.entries(byLeague)) console.log(`  ${lg.padEnd(16)} ${v.missing}/${v.seasons}`);
for (const f of failures) console.log('  e.g. ' + f);
if (missing > 0) { console.log('FAIL: player missing from league table'); process.exitCode = 1; } else if (!process.exitCode) console.log('PASS');
