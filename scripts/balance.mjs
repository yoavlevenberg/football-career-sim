// Headless balance harness.
//
//   npx esbuild scripts/balance.mjs --bundle --platform=node --outfile=/tmp/b.cjs && node /tmp/b.cjs
//   node /tmp/b.cjs --runs=400 --seed=1234
//
// Drives the real reducer, so what it measures is what the player experiences.
// Seeded: the same --seed produces the same careers, so a constant change can be
// compared against a previous run without noise.
import { gameReducer, initialState } from '../src/game/reducer.js';
import { ABILITY_KEYS, POSITION_WEIGHTS, PEAK_AGE, setSeed, rnd } from '../src/game/constants.js';
import { computeOVR, clutchChance } from '../src/game/engine.js';
import { CARDS } from '../src/game/cards.js';

const argS = (k, d) => {
  const m = process.argv.find((a) => a.startsWith(`--${k}=`));
  return m ? m.split('=')[1] : d;
};
const POLICY = argS('policy', 'random'); // 'random' = careless player, 'greedy' = skilled player

const arg = (k, d) => {
  const m = process.argv.find((a) => a.startsWith(`--${k}=`));
  return m ? Number(m.split('=')[1]) : d;
};
const RUNS = arg('runs', 400);
const SEED = arg('seed', 20260817);

const D = (s, a) => gameReducer(s, a);

// Training policy.
// 'random' spends on the position's three heaviest abilities regardless of age.
// 'greedy' also accounts for durability: investing in pace at 25 is largely thrown
// away, since it starts declining at 24. This is the core strategic lesson of the
// game, so the skilled-player benchmark has to model it.
function allocate(state) {
  const w = POSITION_WEIGHTS[state.player.position];
  const age = state.player.age;
  const rank = (k) => {
    if (POLICY === 'random') return w[k];
    const yearsLeft = PEAK_AGE[k] - age;
    const durability = yearsLeft >= 4 ? 1.0 : yearsLeft >= 0 ? 0.7 : 0.3;
    return w[k] * durability;
  };
  const keys = [...ABILITY_KEYS].sort((a, b) => rank(b) - rank(a)).slice(0, 3);
  const alloc = {};
  let left = state.trainingPoints, i = 0;
  while (left > 0) { const k = keys[i % keys.length]; alloc[k] = (alloc[k] || 0) + 1; left--; i++; }
  return alloc;
}

const cardSeen = {};
let totalSeasons = 0, totalCards = 0;

// Skilled-player card policy: value ability gains for the position, protect
// manager trust (it gates minutes), and avoid stacking injury risk.
function scoreOption(card, opt, player, edge) {
  const w = POSITION_WEIGHTS[player.position];
  const val = (eff, mult = 1) => {
    let s = 0;
    for (const [k, v] of Object.entries(eff || {})) {
      if (k === 'managerTrust') s += v * 0.9;
      else if (k === 'reputation') s += v * 0.25;
      else if (k === 'injuryRisk') s -= v * 0.45;
      else if (w[k] !== undefined) s += v * (2 + w[k] * 14);
    }
    return s * mult;
  };
  if (card.type === 'clutch') {
    const p = clutchChance(card, opt, player, edge) / 100;
    return val(opt.reward, p) + val(opt.failPenalty, 1 - p);
  }
  return val(opt.effects);
}

function pickOption(card, player, edge) {
  const n = card.options ? card.options.length : 0;
  if (!n) return 0;
  if (POLICY === 'random') return Math.floor(rnd() * n);
  let bi = 0, bs = -1e9;
  card.options.forEach((o, i) => { const s = scoreOption(card, o, player, edge); if (s > bs) { bs = s; bi = i; } });
  return bi;
}

function runCareer(position) {
  let s = D(initialState, { type: 'CREATE_PLAYER', name: 'T', position });
  const startOvr = computeOVR(s.player.abilities, position);
  s = D(s, { type: 'CHOOSE_CLUB', club: s.draftClubs[0] });
  const tpLog = [], srLog = [], ovrByAge = {}, trustByAge = {};
  let guard = 0, bestTier = 6, transfers = 0, seasonsAtClub = 0;
  while (s.gamePhase !== 'retired' && guard++ < 300) {
    if (s.gamePhase === 'training') {
      totalSeasons++;
      tpLog.push(s.trainingPoints);
      s = D(s, { type: 'SET_ALLOCATION', allocation: allocate(s) });
      s = D(s, { type: 'CONFIRM_TRAINING' });
    } else if (s.gamePhase === 'card') {
      const c = s.cardsQueue[s.cardIndex];
      if (!c) { s = D(s, { type: 'ADVANCE_CARD' }); continue; }
      cardSeen[c.id] = (cardSeen[c.id] || 0) + 1; totalCards++;
      const n = c.options ? c.options.length : 0;
      // seeded, so the whole harness is reproducible from --seed alone
      s = D(s, { type: 'RESOLVE_CARD', optionIndex: n ? pickOption(c, s.player, s.match?.edge.value) : 0 });
      s = D(s, { type: 'ADVANCE_CARD' });
    } else if (s.gamePhase === 'season_recap') {
      // Retirement policy: hang up the boots once you're a shadow of your peak
      // or the manager has stopped picking you.
      const ovrNow = computeOVR(s.player.abilities, position);
      if (s.player.age >= 33 && (ovrNow <= s.player.peakOvr - 9 || s.player.relations.managerTrust < 25)) {
        s = D(s, { type: 'RETIRE' });
        continue;
      }
      ovrByAge[s.player.age] = ovrNow;
      trustByAge[s.player.age] = s.player.relations.managerTrust;
      srLog.push(s.lastSeason.seasonRating);
      seasonsAtClub++;
      bestTier = Math.min(bestTier, s.currentClub.tier);
      s = D(s, { type: 'FINISH_SEASON' });
    } else if (s.gamePhase === 'national_team') {
      s = D(s, { type: 'PLAY_NATIONAL_TEAM' });
    } else if (s.gamePhase === 'national_team_recap') {
      s = D(s, { type: 'FINISH_NATIONAL_TEAM' });
    } else if (s.gamePhase === 'transfer') {
      // A human doesn't move every year. Move only when settled and the offer is a
      // real step up, or when frozen out. Otherwise stay.
      const ovr = computeOVR(s.player.abilities, position);
      const frozen = s.player.relations.managerTrust < 35;
      const usable = s.transferOffers
        .filter((o) => o.clubAvgOvr <= ovr + (frozen ? 0 : 4))
        .sort((a, b) => b.clubAvgOvr - a.clubAvgOvr);
      const best = usable[0];
      const worthIt = best && (frozen
        ? best.clubAvgOvr <= ovr
        : seasonsAtClub >= 2 && best.tier < s.currentClub.tier);
      if (worthIt) { transfers++; seasonsAtClub = 0; }
      s = D(s, { type: 'CHOOSE_TRANSFER', club: worthIt ? best : null });
    } else break;
  }
  return {
    startOvr, retireAge: s.player.age, seasons: s.seasonLog.length, peak: s.player.peakOvr,
    goals: s.careerTotals.goals, trophies: s.careerTotals.trophies.length,
    awards: (s.careerTotals.awards || []).length, bestTier,
    legacy: s.legacy ? s.legacy.rank : '?', tpLog, srLog, transfers, ovrByAge, trustByAge,
    endedInjury: s.player.injuryStatus.severity === 'career',
  };
}

const P = (a, q) => { const x = [...a].sort((m, n) => m - n); return x[Math.floor(q * (x.length - 1))]; };
const avgAt = (rs, key, age) => {
  const v = rs.map((r) => r[key][age]).filter((x) => x !== undefined);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : '-';
};

setSeed(SEED);
console.log(`seed=${SEED} runs=${RUNS}/position policy=${POLICY}\n`);
console.log('pos | start | peak p10/50/90 | OVR@20 @25 @30 @34 | retire p50/p90 | goals p50 | trophies | awards | tier1% | legend% | 90+% | max');
const byPos = {};
for (const p of ['ST', 'RW', 'CAM', 'CDM', 'CB']) {
  const rs = []; for (let i = 0; i < RUNS; i++) rs.push(runCareer(p));
  byPos[p] = rs;
  const peak = rs.map(r => r.peak), ret = rs.map(r => r.retireAge);
  const t1 = (100 * rs.filter(r => r.bestTier === 1).length / RUNS).toFixed(0);
  if(p==='ST'){const d={};rs.forEach(r=>d[r.bestTier]=(d[r.bestTier]||0)+1);console.log('   [debug ST bestTier dist]',JSON.stringify(d));}
  const leg = (100 * rs.filter(r => r.legacy === 'אגדה עולמית').length / RUNS).toFixed(0);
  const o90 = (100 * rs.filter(r => r.peak >= 90).length / RUNS).toFixed(1);
  const mx = Math.max(...peak);
  console.log(
    `${p.padEnd(3)} | ${Math.round(rs.reduce((a, r) => a + r.startOvr, 0) / RUNS)}    | ` +
    `${P(peak, .1)}/${P(peak, .5)}/${P(peak, .9)}       | ` +
    `${String(avgAt(rs, 'ovrByAge', 20)).padEnd(3)} ${String(avgAt(rs, 'ovrByAge', 25)).padEnd(3)} ${String(avgAt(rs, 'ovrByAge', 30)).padEnd(3)} ${String(avgAt(rs, 'ovrByAge', 34)).padEnd(3)}| ` +
    `${P(ret, .5)}/${P(ret, .9)}          | ${String(P(rs.map(r => r.goals), .5)).padEnd(3)}       | ` +
    `${P(rs.map(r => r.trophies), .5)}        | ${P(rs.map(r => r.awards), .5)}      | ${t1}%    | ${leg}%   | ${o90}%  | ${mx}`
  );
}

console.log('\nmanager trust by age (RW):',
  [20, 24, 28, 32, 35].map(a => `${a}:${avgAt(byPos.RW, 'trustByAge', a)}`).join('  '));

const srs = Object.values(byPos).flat().flatMap(r => r.srLog);
console.log('season rating p10/p25/p50/p75/p90:',
  [.1, .25, .5, .75, .9].map(q => P(srs, q).toFixed(2)).join(' / '));
console.log('transfers per career (median):', P(Object.values(byPos).flat().map(r => r.transfers), .5));

const tps = Object.values(byPos).flat().flatMap(r => r.tpLog);
const hist = {}; tps.forEach(t => hist[t] = (hist[t] || 0) + 1);
console.log('\ntraining points per season:',
  Object.keys(hist).sort((a, b) => a - b).map(k => `${k}:${(100 * hist[k] / tps.length).toFixed(0)}%`).join('  '));

console.log(`\ncards per season: ${(totalCards / totalSeasons).toFixed(2)}`);
const rows = CARDS.map(c => [c.id, 100 * (cardSeen[c.id] || 0) / totalSeasons]).sort((a, b) => b[1] - a[1]);
console.log('top cards (% of seasons):', rows.slice(0, 5).map(([id, p]) => `${id} ${p.toFixed(1)}%`).join(' | '));
console.log('never seen:', rows.filter(r => r[1] === 0).map(r => r[0]).join(', ') || 'none');

const all = Object.values(byPos).flat();
console.log('\ncareer-ending injury:', (100 * all.filter(r => r.endedInjury).length / all.length).toFixed(1) + '%');
console.log('median seasons:', P(all.map(r => r.seasons), .5));
