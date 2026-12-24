// The league: a real double round-robin, played match by match.
// Everything here works on a mutable "draft" season; the reducer clones the
// season with cloneSeason() before handing it over.
import {
  CLUBS, PROMOTIONS, RELEGATIONS, BASE_GOALS, BASE_ASSISTS, TIER_MOD,
  clamp, rand, randInt, rnd,
} from './constants.js';
import { matchEdge } from './engine.js';

const BY_NAME = new Map(CLUBS.map((c) => [c.name, c]));
export const findClub = (name) => BY_NAME.get(name) || null;
const BIG_LEAGUES = ['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1'];

export const leagueNames = (league, compositions = {}) => (
  compositions[league] || CLUBS.filter((c) => c.league === league).map((c) => c.name)
);
export const pairedLeague = (league) => PROMOTIONS[league] || RELEGATIONS[league] || null;

// How many places at the top of a league lead to next season's Champions League.
export const europeSpots = (league) => (BIG_LEAGUES.includes(league) ? 4 : league === 'Ligat HaAl' ? 1 : 0);

function shuffle(a) {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) { const j = randInt(0, i); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

// Circle method. Returns rounds of [home, away] index pairs; the second half
// mirrors the first with the venues swapped.
export function makeFixtures(n) {
  const rounds = [];
  let a = Array.from({ length: n }, (_, i) => i);
  for (let r = 0; r < n - 1; r++) {
    const round = [];
    for (let i = 0; i < n / 2; i++) {
      const pair = [a[i], a[n - 1 - i]];
      // Venues alternate: teams move one seat a round, the first one never moves.
      round.push((i ? i : r) % 2 ? pair : [pair[1], pair[0]]);
    }
    rounds.push(round);
    a = [a[0], a[n - 1], ...a.slice(1, n - 1)];
  }
  return [...rounds, ...rounds.map((r) => r.map(([h, w]) => [w, h]))];
}

function poisson(lambda) {
  const limit = Math.exp(-lambda);
  let k = 0;
  let p = rnd();
  while (p > limit) { k++; p *= rnd(); }
  return k;
}

function makeRow(name, own) {
  const c = own && own.name === name ? own : BY_NAME.get(name);
  return {
    name, logo: c?.logo || null, color: c?.color || '#94a3b8', strength: c?.clubAvgOvr ?? 55,
    played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, form: [],
  };
}

export const pointsOf = (r) => r.won * 3 + r.drawn;

export function sortedTable(rows) {
  return [...rows].sort((a, b) => pointsOf(b) - pointsOf(a) || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || (a.name < b.name ? -1 : 1));
}

function record(row, gf, ga) {
  row.played++; row.gf += gf; row.ga += ga;
  const k = gf > ga ? 'won' : gf < ga ? 'lost' : 'drawn';
  row[k]++;
  row.form = [...row.form, k[0]].slice(-5);
}

// Strength gaps are scaled to the league's own spread, so a second division with
// near-equal squads still produces a table with a top and a bottom.
const spreadFactor = (rows) => {
  const s = rows.map((r) => r.strength);
  return 0.62 / Math.max(10, Math.max(...s) - Math.min(...s));
};

const scoreRates = (sh, sa, k) => [
  clamp(1.5 * Math.exp((sh - sa) * k), 0.25, 4.2),
  clamp(1.15 * Math.exp((sa - sh) * k), 0.2, 3.8),
];

// A full league with no player in it (the division above or below).
export function simulateWholeLeague(names) {
  const rows = names.map((n) => makeRow(n));
  const k = spreadFactor(rows);
  for (const round of makeFixtures(rows.length)) {
    for (const [h, a] of round) {
      const [lh, la] = scoreRates(rows[h].strength, rows[a].strength, k);
      const gh = poisson(lh), ga = poisson(la);
      record(rows[h], gh, ga); record(rows[a], ga, gh);
    }
  }
  return sortedTable(rows);
}

// ---------- The player's season ----------

export function createSeason({ player, club, compositions, inEurope }) {
  const names = shuffle(leagueNames(club.league, compositions));
  if (!names.includes(club.name)) names[names.length - 1] = club.name;
  const rows = names.map((n) => makeRow(n, club));
  const fixtures = makeFixtures(rows.length);
  const inj = player.injuryStatus;
  const share = !inj.active ? 0 : inj.severity === 'major' ? 0.6 : 0.2;
  return {
    league: club.league,
    rows, fixtures,
    me: names.indexOf(club.name),
    k: spreadFactor(rows),
    round: 0,
    results: [],
    outUntil: Math.round(fixtures.length * share),
    // Hidden form: the same player has better and worse years.
    form: rand(0.84, 1.18),
    matches: 0, goals: 0, assists: 0, expected: 0, cleanSheets: 0, bigMoments: 0,
    cups: {
      local: { name: 'הגביע המקומי', stage: 0, alive: true, won: false },
      europe: inEurope ? { name: 'ליגת האלופות', stage: 0, alive: true, won: false } : null,
    },
  };
}

export const cloneSeason = (s) => ({
  ...s,
  rows: s.rows.map((r) => ({ ...r })),
  results: [...s.results],
  cups: { local: { ...s.cups.local }, europe: s.cups.europe && { ...s.cups.europe } },
});

export function myFixture(season, round) {
  const pair = season.fixtures[round]?.find((p) => p.includes(season.me));
  if (!pair) return null;
  const home = pair[0] === season.me;
  return { opp: home ? pair[1] : pair[0], home };
}

export const myPosition = (season) => sortedTable(season.rows).indexOf(season.rows[season.me]) + 1;

// What the player is expected to produce in one full match.
export function matchExpectation(player, club, form = 1) {
  const ab = player.abilities;
  const attack = 0.6 * ab.shooting + 0.2 * ab.dribbling + 0.2 * ab.pace;
  const create = 0.6 * ab.passing + 0.25 * ab.dribbling + 0.15 * ab.pace;
  const tier = TIER_MOD[club.tier] ?? 1;
  return {
    goals: (BASE_GOALS[player.position] / 34) * (attack / 70) ** 2 * tier * form,
    assists: (BASE_ASSISTS[player.position] / 34) * (create / 70) ** 2 * tier * form,
  };
}

// One player lifts a team, but does not carry it alone.
export const playerImpact = (ovr, club, player) => (
  clamp((ovr - club.clubAvgOvr) * 0.2, -1.5, 3.5) + (player.isCaptain ? 0.6 : 0)
);

function shareGoals(teamGoals, rate, exp) {
  const p = clamp(exp.goals / Math.max(rate, 0.6), 0, 0.62);
  const q = clamp(exp.assists / Math.max(rate, 0.6), 0, 0.5);
  let goals = 0, assists = 0;
  for (let i = 0; i < teamGoals; i++) {
    const r = rnd();
    if (r < p) goals++; else if (r < p + (1 - p) * q) assists++;
  }
  return { goals, assists };
}

// ctx: { player, club, ovr, minutes } where minutes is the chance to play.
function ownRates(season, opp, home, ctx, plays) {
  const mine = season.rows[season.me].strength + (plays ? playerImpact(ctx.ovr, ctx.club, ctx.player) * season.form : 0);
  const theirs = season.rows[opp].strength;
  const [lh, la] = home ? scoreRates(mine, theirs, season.k) : scoreRates(theirs, mine, season.k);
  return home ? [lh, la] : [la, lh];
}

function commitOwn(season, m, ctx) {
  record(season.rows[season.me], m.us, m.them);
  record(season.rows[m.opp], m.them, m.us);
  if (m.plays) {
    const exp = matchExpectation(ctx.player, ctx.club);
    season.matches++;
    season.goals += m.goals; season.assists += m.assists;
    season.expected += exp.goals + exp.assists;
    if (m.them === 0) season.cleanSheets++;
  }
  season.results.push({ round: season.round, opp: m.opp, home: m.home, us: m.us, them: m.them, goals: m.goals, assists: m.assists, plays: m.plays });
}

function playOthers(season) {
  for (const pair of season.fixtures[season.round]) {
    if (pair.includes(season.me)) continue;
    const [h, a] = pair.map((i) => season.rows[i]);
    const [lh, la] = scoreRates(h.strength, a.strength, season.k);
    const gh = poisson(lh), ga = poisson(la);
    record(h, gh, ga); record(a, ga, gh);
  }
}

export function playRound(season, ctx) {
  const { opp, home } = myFixture(season, season.round);
  const plays = season.round >= season.outUntil && rnd() < ctx.minutes;
  const [us, them] = ownRates(season, opp, home, ctx, plays);
  const gu = poisson(us), gt = poisson(them);
  const share = plays ? shareGoals(gu, us, matchExpectation(ctx.player, ctx.club, season.form)) : { goals: 0, assists: 0 };
  commitOwn(season, { opp, home, us: gu, them: gt, plays, ...share }, ctx);
  playOthers(season);
  season.round++;
}

// ---------- Moments: a match frozen at the minute the player has to act ----------

const DRAWS = [[0, 0], [1, 1], [1, 1], [2, 2]];
const BEHIND = [[0, 1], [0, 1], [1, 2]];

export function freezeMatch(season, meta, ctx) {
  const { opp, home } = myFixture(season, season.round);
  const [lu, lt] = ownRates(season, opp, home, ctx, true);
  let score;
  if (meta.lead === 'draw') score = DRAWS[randInt(0, DRAWS.length - 1)];
  else if (meta.lead === 'behind') score = BEHIND[randInt(0, BEHIND.length - 1)];
  else score = [poisson(lu * meta.at / 95), poisson(lt * meta.at / 95)];
  const share = shareGoals(score[0], lu, matchExpectation(ctx.player, ctx.club, season.form));
  return { comp: 'league', edge: matchEdge(ctx.club.clubAvgOvr, season.rows[opp].strength, false), opp, home, minute: meta.at, us: score[0], them: score[1], ...share };
}

// outcome: 'goal' | 'assist' | 'conceded' | null
export function applyOutcome(match, outcome) {
  const m = { ...match };
  if (outcome === 'goal') { m.us++; m.goals++; }
  if (outcome === 'assist') { m.us++; m.assists++; }
  if (outcome === 'conceded') m.them++;
  return m;
}

export function finishFrozenRound(season, match, ctx) {
  commitOwn(season, { ...match, plays: true }, ctx);
  playOthers(season);
  season.round++;
}

// ---------- Cups ----------
// Four knockout ties spread over the season, then a final. The final is played
// as a moment when the player is fit, and simulated otherwise.
const TIE_AT = [0.18, 0.38, 0.58, 0.78];
// "the cup" -> "in the cup": in Hebrew the article folds into the preposition.
export const inThe = (name) => `ב${name.replace(/^ה/, '')}`;

export const CUP_STAGES = ['שמינית גמר', 'רבע גמר', 'חצי גמר', 'גמר'];
const stageLabel = (n) => ['סיבוב ראשון', ...CUP_STAGES][n];

const winChance = (mine, theirs) => 1 / (1 + Math.exp((theirs - mine) / 5));

function cupOpponent(season, club, europe, stage) {
  const pool = europe
    ? CLUBS.filter((c) => c.tier <= 2 && c.name !== club.name)
    : CLUBS.filter((c) => c.country === club.country && c.name !== club.name);
  const strongest = [...pool].sort((a, b) => b.clubAvgOvr - a.clubAvgOvr);
  // Later rounds are drawn from fewer, stronger clubs.
  const keep = Math.max(5, Math.round(strongest.length * [1, 0.8, 0.6, 0.45, 0.35][stage]));
  return strongest[randInt(0, keep - 1)];
}

function cupStrength(season, ctx) {
  const fit = season.round >= season.outUntil;
  return ctx.club.clubAvgOvr + (fit ? playerImpact(ctx.ovr, ctx.club, ctx.player) * ctx.minutes * season.form : 0);
}

export function advanceCups(season, ctx) {
  const at = season.round / season.fixtures.length;
  const news = [];
  for (const [key, cup] of Object.entries(season.cups)) {
    if (!cup) continue;
    while (cup.alive && cup.stage < TIE_AT.length && at >= TIE_AT[cup.stage]) {
      const opp = cupOpponent(season, ctx.club, key === 'europe', cup.stage);
      if (rnd() < winChance(cupStrength(season, ctx), opp.clubAvgOvr)) {
        cup.stage++;
        if (cup.stage >= 3) news.push(`${cup.name}: עליתם ל${stageLabel(cup.stage)}`);
      } else {
        cup.alive = false;
        cup.outAt = stageLabel(cup.stage);
        cup.outTo = opp.name;
        if (cup.stage >= 2) news.push(`${cup.name}: הודחתם ב${stageLabel(cup.stage)} מול ${opp.name}`);
      }
    }
  }
  return news;
}

export const pendingFinal = (season) => ['local', 'europe'].find((k) => {
  const c = season.cups[k];
  return c && c.alive && c.stage === TIE_AT.length && !c.done;
}) || null;

export function freezeFinal(season, key, meta, ctx) {
  const opp = cupOpponent(season, ctx.club, key === 'europe', 4);
  const [us, them] = DRAWS[randInt(0, DRAWS.length - 1)];
  const share = shareGoals(us, 1.4, matchExpectation(ctx.player, ctx.club, season.form));
  return { comp: key, edge: matchEdge(ctx.club.clubAvgOvr, opp.clubAvgOvr, true), oppClub: { name: opp.name, logo: opp.logo, color: opp.color }, home: true, minute: meta.at, us, them, ...share };
}

export function finishFinal(season, key, match) {
  const cup = season.cups[key];
  let won = match.us > match.them;
  if (match.us === match.them) { won = rnd() < 0.5; match.shootout = won ? 'won' : 'lost'; }
  cup.done = true; cup.won = won; cup.alive = won;
  if (!won) { cup.outAt = 'גמר'; cup.outTo = match.oppClub?.name; }
  season.matches++; season.goals += match.goals; season.assists += match.assists;
  return won;
}

export function simulateFinal(season, key, ctx) {
  const cup = season.cups[key];
  const opp = cupOpponent(season, ctx.club, key === 'europe', 4);
  cup.done = true;
  cup.won = rnd() < winChance(cupStrength(season, ctx), opp.clubAvgOvr);
  if (!cup.won) { cup.alive = false; cup.outAt = 'גמר'; cup.outTo = opp.name; }
}

// ---------- End of season ----------

export function finalTable(season) {
  return sortedTable(season.rows).map((r, i) => ({
    ...r, league: season.league, position: i + 1, points: pointsOf(r), isPlayer: r === season.rows[season.me],
  }));
}

// The best scorer/creator among everyone else, so the player's awards are won
// against somebody and not by a dice roll.
export function rivalTopScorer(season) {
  let best = { goals: 0, name: '' }, assists = 0;
  season.rows.forEach((r, i) => {
    if (i === season.me) return;
    const g = Math.round(r.gf * rand(0.24, 0.43));
    if (g > best.goals) best = { goals: g, name: r.name };
    assists = Math.max(assists, Math.round(r.gf * rand(0.14, 0.27)));
  });
  return { ...best, assists };
}

// Two up, two down between a league and its pair. Sizes never change.
export function swapClubs(upperNames, lowerNames, upperTable, lowerTable) {
  const down = upperTable.slice(-2).map((r) => r.name);
  const up = lowerTable.slice(0, 2).map((r) => r.name);
  return {
    upper: [...upperNames.filter((n) => !down.includes(n)), ...up],
    lower: [...lowerNames.filter((n) => !up.includes(n)), ...down],
  };
}

// A club as it stands in this career: it may have changed division since the
// static data was written.
export function clubInWorld(club, compositions) {
  for (const [league, names] of Object.entries(compositions)) {
    if (!names.includes(club.name)) continue;
    if (league === club.league) return club;
    const up = PROMOTIONS[club.league] === league;
    return { ...club, league, tier: clamp(club.tier + (up ? -1 : 1), 1, 7) };
  }
  return club;
}

// Would this club be in Europe next season? For the player's own league the real
// table decides; elsewhere the strongest squads are assumed to have qualified.
export function qualifiesForEurope(club, table, compositions) {
  const spots = europeSpots(club.league);
  if (!spots) return false;
  const row = table?.[0]?.league === club.league ? table.find((r) => r.name === club.name) : null;
  if (row) return row.position <= spots;
  const ranked = leagueNames(club.league, compositions).map(findClub).filter(Boolean).sort((a, b) => b.clubAvgOvr - a.clubAvgOvr);
  return ranked.findIndex((c) => c.name === club.name) < spots;
}
