// The league has to be a real one: every table that a career produces must add up,
// titles must match the table, and a season's own numbers must match its results.
// Run: node scripts/season.mjs [careers]
import { gameReducer as D, initialState } from '../src/game/reducer.js';
import { POSITIONS, setSeed, rnd, CLUBS } from '../src/game/constants.js';
import { makeFixtures } from '../src/game/league.js';
import { clutchChance, penaltyOdds, dealPenalty, rollPenalty, matchEdge, riskOf, MAX_CHANCE, MIN_CHANCE } from '../src/game/engine.js';

const CAREERS = Number(process.argv[2]) || 250;
let fail = 0; const bad = (m) => { if (fail++ < 12) console.log('  FAIL:', m); };
const sizes = {}; for (const c of CLUBS) sizes[c.league] = (sizes[c.league] || 0) + 1;
const stopsSeen = {}, champPts = {}, moments = { n: 0, ok: 0 }; let seasons = 0, blank = 0, finals = 0, europe = 0;

setSeed(99);
for (let n = 0; n < CAREERS; n++) {
  let s = D(initialState, { type: 'CREATE_PLAYER', name: 'T', position: POSITIONS[n % POSITIONS.length] });
  s = D(s, { type: 'CHOOSE_CLUB', club: s.draftClubs[0] });
  let guard = 0;
  while (s.gamePhase !== 'retired' && guard++ < 2000) {
    if (s.gamePhase === 'training') s = D(s, { type: 'CONFIRM_TRAINING' });
    else if (s.gamePhase === 'card') {
      const c = s.cardsQueue[s.cardIndex];
      if (c.type === 'clutch') {
        if (!s.match) bad('moment without a match');
        c.options.forEach((o) => { const p = clutchChance(c, o, s.player, s.match.edge.value); if (!(p >= MIN_CHANCE && p <= MAX_CHANCE)) bad(`${c.id} chance ${p}`); });
        const e = s.match.edge; if (!e.label || !(e.value >= -10 && e.value <= 6)) bad(`match edge ${JSON.stringify(e)}`);
        if (s.match.comp !== 'league') finals++;
      }
      const pre = s;
      const i = c.options ? Math.floor(rnd() * c.options.length) : 0;
      s = D(s, { type: 'RESOLVE_CARD', optionIndex: i });
      if (c.type === 'clutch' && s.cardResult.chance !== clutchChance(c, c.options[i], pre.player, pre.match.edge.value)) bad(`${c.id}: rolled other odds than shown`);
      if (c.type === 'clutch') {
        moments.n++; if (s.cardResult.success) moments.ok++;
        const m = s.match, g = m.us - pre.match.us, a = m.them - pre.match.them;
        if ((m.outcome === 'goal' || m.outcome === 'assist') !== (g === 1) || (m.outcome === 'conceded') !== (a === 1)) bad('outcome and score disagree');
      }
      for (const [k, v] of Object.entries(s.cardResult.deltas)) if (!Number.isFinite(v)) bad(`${c.id} delta ${k}=${v}`);
      s = D(s, { type: 'ADVANCE_CARD' });
    } else if (s.gamePhase === 'season_recap') {
      seasons++;
      const ls = s.lastSeason, t = ls.leagueTable, z = s.season;
      stopsSeen[s.cardsQueue.length] = (stopsSeen[s.cardsQueue.length] || 0) + 1;
      if (t.length !== sizes[z.league]) bad(`${z.league} has ${t.length} clubs`);
      if (t.some((r) => r.played !== z.fixtures.length)) bad('not everybody played every round');
      const sum = (k) => t.reduce((x, r) => x + r[k], 0);
      if (sum('won') !== sum('lost') || sum('gf') !== sum('ga') || sum('drawn') % 2) bad('table does not add up');
      if (t.some((r, i) => i && r.points > t[i - 1].points)) bad('table not sorted');
      if ((t[0].isPlayer && ls.played) !== ls.trophies.includes('אליפות הליגה')) bad('title does not match the table');
      if (!ls.played) { blank++; if (ls.trophies.length || ls.awards.length) bad('honours without a match'); }
      const g = z.results.reduce((x, r) => x + r.goals, 0);
      if (g > z.goals || z.results.length !== z.fixtures.length) bad('results and totals disagree');
      if (z.results.some((r) => r.goals + r.assists > r.us)) bad('more goal involvements than goals');
      if (z.cups.europe) europe++;
      (champPts[z.league] ||= []).push(t[0].points);
      for (const [lg, names] of Object.entries(s.leagueComposition)) {
        if (names.length !== sizes[lg] || new Set(names).size !== names.length) bad(`${lg} line-up broken: ${names.length}`);
      }
      if (s.leagueComposition[s.currentClub.league] && !s.leagueComposition[s.currentClub.league].includes(s.currentClub.name)) bad(`${s.currentClub.name} not in its own league`);
      s = D(s, { type: 'FINISH_SEASON' });
    } else if (s.gamePhase === 'transfer') {
      s = D(s, { type: 'CHOOSE_TRANSFER', club: rnd() < 0.5 ? s.transferOffers[0] : null });
    } else if (s.gamePhase === 'national_team') s = D(s, { type: 'PLAY_NATIONAL_TEAM' });
    else if (s.gamePhase === 'national_team_recap') s = D(s, { type: 'FINISH_NATIONAL_TEAM' });
    else { bad('phase ' + s.gamePhase); break; }
  }
  const sumG = s.seasonLog.reduce((x, e) => x + e.goals, 0);
  if (sumG !== s.careerTotals.goals) bad('career goals do not match the seasons');
}

// Every club plays every other home and away, without long runs at one venue.
for (const n of new Set(Object.values(sizes))) {
  const rounds = makeFixtures(n), seen = new Set();
  for (let c = 0; c < n; c++) {
    let run = 0, last = null, home = 0;
    for (const r of rounds) {
      const m = r.filter((p) => p.includes(c));
      if (m.length !== 1) bad(`club plays ${m.length} matches in a round`);
      const h = m[0][0] === c; if (h) { home++; seen.add(m[0].join('-')); }
      run = h === last ? run + 1 : 1; last = h;
      if (run > 3) bad(`${run} matches in a row at the same venue (${n} clubs)`);
    }
    if (home !== n - 1) bad(`${home} home matches, expected ${n - 1}`);
  }
  if (seen.size !== n * (n - 1)) bad(`${n} clubs: some pairings are missing`);
}

// The shown penalty odds must be the real ones.
for (const ab of [50, 64, 70, 88]) for (const spot of [1, 4]) for (const edge of [-10, 0, 6]) {
  let hit = 0, want = 0; const N = 40000;
  for (let i = 0; i < N; i++) { const p = dealPenalty(ab); let x = spot; if (x === p.seen) x = 3 + (x - 3 + 1) % 3; want += penaltyOdds(p, x, ab, edge); if (rollPenalty(p, x, ab, edge)) hit++; }
  const got = 100 * hit / N; want /= N;
  if (Math.abs(got - want) > 1.5) bad(`penalty spot ${spot} at ${ab}, edge ${edge}: shown ${want.toFixed(1)}% real ${got.toFixed(1)}%`);
}

{
  const pen = { covered: [0, 3, 4], seen: -1 };
  if (penaltyOdds(pen, 1, 55) !== 61 || penaltyOdds(pen, 4, 55) !== 32) bad('a beginner\'s penalty should be 61% low and 32% high');
  for (let ab = 36; ab <= 95; ab++) for (const x of [1, 4]) if (penaltyOdds(pen, x, ab) < penaltyOdds(pen, x, ab - 1)) bad(`penalty odds drop at shooting ${ab}`);
  const edges = [[60, 50, false, 6], [50, 60, false, -6], [50, 60, true, -10], [60, 50, true, 2], [50, 50, true, -4], [50, 50, false, 0]];
  for (const [a, b, f, want] of edges) if (matchEdge(a, b, f).value !== want) bad(`match edge ${a}-${b}`);
  if ([65, 64, 45, 44].map((c) => riskOf(c).id).join() !== 'safe,even,even,bold') bad('risk labels');
}

console.log(`careers=${CAREERS} seasons=${seasons} blank=${blank} european seasons=${europe} finals played=${finals}`);
console.log('situations per season:', Object.entries(stopsSeen).map(([k, v]) => `${k}:${(100 * v / seasons).toFixed(0)}%`).join('  '));
console.log(`moments: ${(moments.n / seasons).toFixed(2)} a season, ${(100 * moments.ok / moments.n).toFixed(0)}% come off with random choices`);
for (const [l, p] of Object.entries(champPts)) { p.sort((a, b) => a - b); console.log(`  ${l.padEnd(15)} champion points ${p[0]}/${p[p.length >> 1]}/${p[p.length - 1]} (${p.length} seasons)`); }
console.log(fail ? `\n${fail} PROBLEM(S)` : 'PASS');
if (fail) process.exitCode = 1;
