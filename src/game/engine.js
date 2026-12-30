import {
  ABILITY_KEYS, POSITION_WEIGHTS, PEAK_AGE, ANNUAL_DECLINE, DEFENSIVE_POSITIONS,
  BASE_GOALS, BASE_ASSISTS, CLUBS, LEGACY_RANKS, SEASON_MATCHES,
  clamp, rand, randInt, rnd,
} from './constants.js';
import { CARDS } from './cards.js';
import { pickStar } from './teamStars.js';
import { BODY_MOMENTS, MOMENTS, KEEPER_MOMENTS, PRESEASON_CARDS } from './moments.js';

// ---------- OVR ----------
// The level before rounding: what the screen shows a small gain with.
export function exactOVR(abilities, position) {
  const w = POSITION_WEIGHTS[position];
  let sum = 0;
  for (const k of ABILITY_KEYS) sum += abilities[k] * w[k];
  return sum;
}
export const computeOVR = (abilities, position) => Math.round(exactOVR(abilities, position));

// ---------- Starting abilities ----------
export function rollStartingAbilities(position) {
  const w = POSITION_WEIGHTS[position];
  for (let attempt = 0; attempt < 200; attempt++) {
    const abilities = {};
    for (const k of ABILITY_KEYS) {
      const center = 46 + w[k] * 45;
      abilities[k] = clamp(center + rand(-8, 8), 28, 76);
    }
    const ovr = computeOVR(abilities, position);
    if (ovr >= 55 && ovr <= 65) {
      for (const k of ABILITY_KEYS) abilities[k] = Math.round(abilities[k]);
      return abilities;
    }
  }
  // fallback — tuned to land inside 55-65
  const abilities = {};
  for (const k of ABILITY_KEYS) abilities[k] = Math.round(clamp(49 + w[k] * 40, 35, 72));
  return abilities;
}

// Every player is born with one ability that grows fast, another that grows a bit
// faster, and one that lags. The strong one leans towards the position but is not
// guaranteed to fit it, so the best training plan differs between careers.
export function rollTalent(position) {
  const w = POSITION_WEIGHTS[position];
  const pick = (exclude, bias) => {
    const keys = ABILITY_KEYS.filter((k) => !exclude.includes(k));
    let x = rnd() * keys.reduce((s, k) => s + bias + w[k], 0);
    return keys.find((k) => (x -= bias + w[k]) <= 0) || keys[0];
  };
  const best = pick([], 0.08), good = pick([best], 0.15), weak = pick([best, good], 0.2);
  // Some players simply have more in them. The ceiling is never shown.
  const potential = rand(0.62, 1.5);
  const out = {};
  for (const k of ABILITY_KEYS) out[k] = potential * (k === best ? 1.45 : k === good ? 1.2 : k === weak ? 0.75 : 1);
  return out;
}

export const DEFAULT_AVATAR = { number: 10, face: 1, skin: 'fair', hair: 'short', hairColor: 'brown', beard: 'none', height: 180, weight: 75 };

// What the body gives and takes, against the ordinary one above. Every gain has an equal
// price, so no body is best everywhere: a tall centre-back gains, a tall winger loses.
const bmi = ({ height, weight }) => weight / (height / 100) ** 2;
const build = (avatar) => ({ tall: (avatar.height - DEFAULT_AVATAR.height) / 10, heavy: (bmi(avatar) - bmi(DEFAULT_AVATAR)) / 3 });

export function bodyEffects(avatar) {
  const { tall, heavy } = build(avatar);
  const raw = {
    physical: 1.5 * tall + 2 * heavy, defending: tall, shooting: heavy,
    dribbling: -1.5 * tall - heavy, pace: -tall - 2 * heavy,
  };
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Math.round(v)]).filter(([, v]) => v));
}

// How much the body moves the odds in each kind of situation, up to 10 either way.
export function bodyOdds(avatar) {
  const { tall, heavy } = build(avatar);
  return BODY_MOMENTS.map((m) => ({ ...m, value: Math.round(clamp(m.tall * tall + m.heavy * heavy, -10, 10)) }));
}
export const bodyEdge = (card, avatar) => bodyOdds(avatar).find((m) => m.cards.includes(card.id));

export function withBody(abilities, avatar) {
  const out = { ...abilities };
  for (const [k, v] of Object.entries(bodyEffects(avatar))) out[k] = clamp(out[k] + v, 15, 95);
  return out;
}

export function createPlayer(name, position, preRolledAbilities, avatar = DEFAULT_AVATAR) {
  const abilities = withBody(preRolledAbilities || rollStartingAbilities(position), avatar);
  // The same body also makes those abilities a little quicker or slower to develop.
  const talent = rollTalent(position);
  for (const [k, v] of Object.entries(bodyEffects(avatar))) talent[k] *= 1 + v * 0.012;
  const ovr = computeOVR(abilities, position);
  return {
    name: name || 'שחקן',
    position,
    age: 17,
    abilities,
    relations: { managerTrust: 50 },
    injuryRisk: 5,
    injuryStatus: { active: false, severity: null },
    peakOvr: ovr,
    prestige: 10,
    isCaptain: false,
    talent,
    avatar: { ...avatar },
  };
}

// ---------- Age curve ----------
// Decline is driven mainly by absolute age, not just by how far past the peak an
// ability is. Before 32 an ageing player barely slips; from 32 it bites, and from
// 35 it accelerates hard. That is what makes the last few seasons a real decision
// (retire, or grind to hold on) instead of a slow fade from 27 onwards.
export function ageDeclineFactor(age) {
  if (age >= 36) return 2.6;
  if (age >= 34) return 2.0;
  if (age >= 32) return 1.5;
  if (age >= 30) return 0.5;
  return 0.3;
}

export function applyAgeCurve(abilities, age) {
  const out = { ...abilities };
  const accel = ageDeclineFactor(age);
  for (const k of ABILITY_KEYS) {
    const peak = PEAK_AGE[k];
    if (age > peak) {
      // Floor at 15: without a lower bound an untrained ability goes negative,
      // which then drags OVR below what any real rating scale allows.
      out[k] = clamp(out[k] - ANNUAL_DECLINE[k] * accel, 15, 95);
    }
  }
  return out;
}

// ---------- Training ----------
// Reaching 90+ is meant to be possible but earned. The high-end brackets stay
// slow, and the only way to push through them is an elite environment: a top-tier
// club plus a manager who trusts you. A good player at a mid club plateaus in the
// mid-80s; the same player at Real Madrid with trust 85 can break 90.
// Shared diminishing-returns curve. Every source of growth must run through this
// — otherwise one of them quietly becomes the dominant path and the rating curve
// stops meaning anything.
export function diminishingAt(abilityValue) {
  if (abilityValue < 64) return 1.0;
  if (abilityValue < 72) return 0.50;
  if (abilityValue < 80) return 0.23;
  if (abilityValue < 86) return 0.12;
  if (abilityValue < 92) return 0.11;
  return 0.05;
}

export function trainingGain(abilityValue, age, managerTrust, clubTier = 4) {
  // Smooth and continuous rather than a step function: a 20-year-old shouldn't
  // suddenly develop a third slower than a 19-year-old. Younger is always faster,
  // but the drop-off is gradual, and the prime years (20-27) still make real
  // progress instead of flatlining.
  // Quick up to 20, then a sharp drop to 25 so the head start doesn't make 85 routine.
  // 17 -> 2.30 | 18 -> 2.18 | 20 -> 1.94 | 22 -> 1.46 | 25 to 31 -> 0.75 | 33 -> 0.60
  const ageFactor = age <= 20 ? 2.3 - (Math.max(age, 17) - 17) * 0.12
    : age <= 25 ? 1.94 - (age - 20) * 0.238
      : Math.max(0.3, 0.75 - Math.max(0, age - 31) * 0.075);
  // Now that players keep developing through their twenties, the upper bands have
  // to bite much harder — otherwise everyone ends up in the high 80s and the
  // rating stops meaning anything. 95 is the hard ceiling: about a third of careers
  // peak at 85 or more, and only a few pass 90 (see scripts/progress.mjs).
  const diminishing = diminishingAt(abilityValue);
  // These two are the separation between a good career and a great one. An elite
  // environment (top club + a manager who builds the team around you) is worth
  // ~2.4x a mid-table one, which is what makes 90+ reachable without lifting the
  // floor for everybody else.
  const trustBonus = managerTrust > 88 ? 1.45 : managerTrust > 80 ? 1.3 : managerTrust > 70 ? 1.12 : managerTrust >= 30 ? 1.0 : 0.7;
  const clubBonus = clubTier <= 1 ? 1.28 : clubTier <= 2 ? 1.16 : clubTier <= 3 ? 1.06 : 1.0;
  return ageFactor * diminishing * trustBonus * clubBonus;
}

// Steeper than linear on purpose: an outstanding season should compound into the
// next one. This is the main lever that lets an exceptional career break OVR 90
// while an average one plateaus in the mid-70s.
// SR 4 -> 4 | 5.8 -> 7 | 7 -> 10 | 8 -> 12 | 9 -> 14
// Pre-filled training allocation.
// Distributing points one tap at a time was 139 of the ~245 taps in a full career
// — more than half the game. The screen now opens already filled with a sensible
// spread so the default action is a single confirm, while every +/- still works
// for anyone who wants to override it.
export function suggestAllocation(player, points, clubTier = 4) {
  const w = POSITION_WEIGHTS[player.position];
  const value = (k) => {
    const yearsLeft = PEAK_AGE[k] - player.age;
    const durability = yearsLeft >= 4 ? 1.0 : yearsLeft >= 0 ? 0.7 : 0.3;
    return w[k] * durability * (player.talent?.[k] ?? 1) * trainingGain(player.abilities[k], player.age, player.relations.managerTrust, clubTier);
  };
  const keys = [...ABILITY_KEYS].sort((a, b) => value(b) - value(a)).slice(0, 3);
  const alloc = {};
  let left = points, i = 0;
  while (left > 0) { const k = keys[i % keys.length]; alloc[k] = (alloc[k] || 0) + 1; left--; i++; }
  return alloc;
}

// Bonus training points for an outstanding season, on top of the normal award.
// Deliberately visible and spendable rather than a silent stat bump, and worth
// more when young — a breakout year at 19 should change the shape of a career.
export function breakthroughBonus(seasonRating, age) {
  const young = age <= 23;
  if (seasonRating >= 8.5) return young ? 4 : 2;
  if (seasonRating >= 7.5) return young ? 3 : 2;
  if (seasonRating >= 6.8) return young ? 2 : 1;
  return 0;
}

// Exactly what CONFIRM_TRAINING will add, so the training screen can show it.
export function trainingResult(player, allocation, clubTier) {
  const abilities = { ...player.abilities };
  for (const k of ABILITY_KEYS) {
    const pts = allocation[k] || 0;
    if (!pts) continue;
    // Point by point, so piling everything on one ability pays less and less.
    for (let i = 0; i < pts; i++) {
      const gain = trainingGain(abilities[k], player.age, player.relations.managerTrust, clubTier) * (player.talent?.[k] ?? 1);
      abilities[k] = clamp(abilities[k] + gain, 0, 95);
    }
  }
  return abilities;
}

// Titles pay in level points of their own (honourGains), so they add nothing here.
export function trainingPointsFor(seasonRating) {
  return clamp(6 + Math.round((seasonRating - 5.8) * 2.2), 4, 16);
}

// ---------- Minutes factor ----------
export function minutesFactorFor(managerTrust) {
  if (managerTrust >= 75) return 0.95;
  if (managerTrust >= 60) return 0.80;
  if (managerTrust >= 45) return 0.60;
  if (managerTrust >= 30) return 0.35;
  return 0.12;
}

// ---------- Trophy bonus ----------
// Every title and personal award raises the level itself, by an amount the player can
// see. The closer he is to the ceiling the less it adds, so titles alone never carry
// anyone to 95, and a title in a weak league is worth less than one in a strong league.
const HONOURS = {
  'ליגת האלופות': 2.5, 'כדורגלן העונה': 2, 'אליפות הליגה': 1.75, 'מלך השערים': 1.6,
  'מלך הבישולים': 1.4, 'מגן העונה': 1.4, 'שוער העונה': 1.4,
};
const CUP = 1;
export function honourWorth(name, player, club) {
  const room = clamp((93 - exactOVR(player.abilities, player.position)) / 22, 0, 1);
  const league = club.tier <= 2 ? 1 : club.tier <= 4 ? 0.85 : 0.7;
  return (HONOURS[name] ?? CUP) * room * league;
}
// Applies them one after the other and says how much each one really added.
export function honourGains(player, names, club) {
  const w = POSITION_WEIGHTS[player.position];
  let now = player;
  const honours = names.map((name) => {
    const worth = honourWorth(name, now, club), abilities = { ...now.abilities };
    for (const k of ABILITY_KEYS) if (w[k] > 0) abilities[k] = clamp(abilities[k] + worth, 15, 95);
    const gain = exactOVR(abilities, player.position) - exactOVR(now.abilities, player.position);
    now = { ...now, abilities };
    return { name, gain };
  });
  return { abilities: now.abilities, honours };
}

// ---------- Prestige (מוניטין) ----------
// Personal reputation, separate from club prestige. Starts at 10 and grows
// slowly from performance — high prestige is hard to reach, and the higher you
// are the slower it climbs, so the last points toward an elite reputation are
// earned only with sustained, trophy-laden seasons.
export function prestigeGrowthForSeason(prestige, seasonRating, trophies, awards) {
  const base = (seasonRating - 5.5) * 0.5;
  const gain = base + trophies * 0.35 + awards * 0.3;
  const dim = prestige >= 80 ? 0.4 : prestige >= 65 ? 0.6 : prestige >= 45 ? 0.85 : 1.0;
  return gain * dim;
}

// Loyalty: each season you stay at the same club deepens your standing there —
// a small, steady nudge to both reputation and the manager's trust.
export function loyaltyBonus() {
  return { prestigeGain: 0.8, trustGain: 3 };
}

// ---------- Season rating ----------
// Output is judged against what THIS player was expected to produce, so a
// defender is not punished for not scoring. Returns null for a season without a
// single match: there is nothing to rate.
export function rateSeason(player, club, season, minutes) {
  if (season.matches === 0) return null;
  const { abilities, position, age } = player;
  const out = season.goals + season.assists;
  const contribution = season.expected > 0.5 ? 1.2 * clamp(out / season.expected - 1, -1, 1) : 0;
  const output = clamp(out / 22, 0, 1.2) * 1.2;
  const minutesTerm = minutes - 0.55;
  const ovrTerm = clamp(0.8 * (computeOVR(abilities, position) - club.clubAvgOvr) / 12, -0.9, 1.3);
  const keeping = ['GK', ...DEFENSIVE_POSITIONS].includes(position)
    ? clamp((season.cleanSheets / season.matches - 0.28) * 3.2, -0.5, 1) : 0;
  const youth = age <= 18 ? 0.7 : age <= 21 ? 0.45 : age <= 24 ? 0.2 : 0;
  return clamp(4.9 + contribution + output + minutesTerm + ovrTerm + keeping + youth + rand(-0.3, 0.3), 3, 9.8);
}

// ---------- Injury check ----------
export function injuryOdds(player) {
  const ageMod = player.age <= 22 ? 0.7 : player.age <= 28 ? 1.0 : player.age <= 33 ? 1.3 : 1.6;
  return Math.min(1, (player.injuryRisk / 100) * ageMod);
}

export function injuryCheck(player) {
  if (rnd() > injuryOdds(player)) return null;
  // severity
  const r = rnd();
  if (player.age >= 28 && r > 0.93) {
    return { active: true, severity: 'career' };
  }
  if (r > 0.6) {
    return { active: true, severity: 'major' };
  }
  return { active: true, severity: 'minor' };
}

// ---------- Relationship drift ----------
// managerTrust is the only relationship meter. Its target must be able to fall
// low enough that a bad season genuinely costs playing time — otherwise there is
// no failure state and the player can never get stuck.
// Targets are calibrated against minutesFactorFor: ~60 = regular starter,
// ~45 = rotation, <30 = frozen out.
// SR 3 -> 20 | 4 -> 35 | 5 -> 50 | 6 -> 65 | 7 -> 80 | 8 -> 92
export function driftRelations(relations, seasonRating) {
  const target = clamp((seasonRating - 3) * 15 + 20, 5, 92);
  const drift = (target - relations.managerTrust) * 0.18;
  return {
    ...relations,
    managerTrust: clamp(relations.managerTrust + drift, 0, 100),
  };
}

// ---------- Transfers ----------
export function expectedPlayingTime(ovr, clubAvgOvr) {
  const diff = ovr - clubAvgOvr;
  if (diff >= 6) return { factor: 0.95, label: 'שחקן הרכב' };
  if (diff >= 2) return { factor: 0.8, label: 'שחקן הרכב' };
  if (diff >= -2) return { factor: 0.6, label: 'רוטציה' };
  if (diff >= -6) return { factor: 0.35, label: 'ספסל' };
  return { factor: 0.12, label: 'בכלל לא משחק' };
}

export function playingTimeLabel(managerTrust) {
  if (managerTrust >= 75) return 'שחקן הרכב';
  if (managerTrust >= 60) return 'שחקן הרכב';
  if (managerTrust >= 45) return 'רוטציה';
  if (managerTrust >= 30) return 'ספסל';
  return 'בכלל לא משחק';
}

// Absolute rating required to sign for a club of each tier. This is the whole
// gate: no reputation, no form bonus, no exceptions. Either you're good enough
// for that level or you aren't.
// Tier 7 is always open — but arriving under 60 means rotation or the bench,
// which is what TIER_REF_OVR below expresses.
export const TIER_MIN_OVR = { 1: 94, 2: 84, 3: 80, 4: 76, 5: 71, 6: 66, 7: 60 };

// Rating a specific club demands, not just its tier. The tier bar is the baseline;
// a club's standing inside its own tier shifts it. Real Madrid and Inter are both
// tier 1, but Madrid asks for more.
const TIER_MID_OVR = {};
export function clubRatingBar(club) {
  const t = club.tier;
  if (TIER_MID_OVR[t] === undefined) {
    const peers = CLUBS.filter((c) => c.tier === t).map((c) => c.clubAvgOvr).sort((a, b) => a - b);
    TIER_MID_OVR[t] = peers[Math.floor(peers.length / 2)];
  }
  return Math.round((TIER_MIN_OVR[t] ?? 60) + (club.clubAvgOvr - TIER_MID_OVR[t]));
}

// How far below a club's bar you can still be signed — as a squad player, not a
// starter. Elite clubs barely stretch at all: they have no reason to take someone
// who isn't already at their level. Smaller clubs stretch a lot.
export const STRETCH_BY_TIER = { 1: 2, 2: 3, 3: 5, 4: 6, 5: 7, 6: 8, 7: 10 };
export const STRETCH_MARGIN = 7; // kept for callers that want the typical value
export function stretchFor(tier) { return STRETCH_BY_TIER[tier] ?? 7; }

// The role you'd be signed into, from your rating against that club's own bar.
export function roleAtClub(ovr, club) {
  const margin = ovr - clubRatingBar(club);
  if (margin >= 6) return { role: 'key', label: 'עמוד תווך בקבוצה', trust: 88 };
  if (margin >= 2) return { role: 'starter', label: 'שחקן הרכב', trust: 76 };
  if (margin >= -2) return { role: 'rotation', label: 'רוטציה', trust: 58 };
  if (margin >= -stretchFor(club.tier)) return { role: 'bench', label: 'ספסל', trust: 34 };
  return { role: 'none', label: 'לא רלוונטי', trust: 15 };
}

// Standing on arrival at a new club, from how far clear of that club's bar you
// are. Scraping in makes you a squad player; comfortably above it makes you a
// first-choice signing.
export function joiningTrust(ovr, club) {
  return roleAtClub(ovr, club).trust;
}

// Form counts, quietly. A club will gamble a point or two on a player coming off
// a big season, and won't look as hard at one coming off a bad one. This only
// affects WHO makes an offer — the role you'd get there is still judged on your
// real rating, so a hot season buys you the move, not the shirt.
// Elite clubs barely gamble at all, hence the tier damping.
export function formBonus(seasonRating, tier = 4) {
  let b;
  if (seasonRating >= 8.2) b = 4;
  else if (seasonRating >= 7.5) b = 3;
  else if (seasonRating >= 7.0) b = 2;
  else if (seasonRating >= 6.4) b = 1;
  else if (seasonRating < 5.2) b = -3;
  else if (seasonRating < 5.8) b = -1;
  else b = 0;
  if (b > 0 && tier <= 2) b = Math.round(b * 0.4);
  return b;
}

// `world` is every club as it stands in this career (promotions included).
export function generateTransferOffers(player, club, seasonRating, forced, world = CLUBS) {
  const ovr = computeOVR(player.abilities, player.position);
  const offers = [];
  const currentTier = club.tier;

  // Performance factor: a strong recent season boosts interest
  const strongSeason = seasonRating >= 7.0;

  // A club will only pursue a player whose level is close enough to theirs.
  // Big clubs (high clubAvgOvr) won't chase weak players — they need proven quality.
  // Rating is the only gate, and it's measured against the specific club, not the
  // tier as a whole. Clearing the bar gets you signed as a starter; being within
  // STRETCH_MARGIN of it still gets you signed, but as a squad player — that's how
  // the top of tier 3 earns bench offers from tier 2. Tier 7 always accepts.
  const clubInterested = (c) => c.tier >= 7
    || (ovr + formBonus(seasonRating, c.tier)) >= clubRatingBar(c) - stretchFor(c.tier);

  const pickFromTier = (tier, n) => {
    const pool = world.filter((c) => c.tier === tier && c.name !== club.name && clubInterested(c));
    const out = [];
    for (let i = 0; i < n && pool.length; i++) {
      const idx = randInt(0, pool.length - 1);
      out.push(pool.splice(idx, 1)[0]);
    }
    return out;
  };

  // Offers are gated purely by rating (clubInterested). What varies here is how
  // many suitors appear: a strong season brings more of them, a poor one mostly
  // brings offers from below.
  if (forced || strongSeason || seasonRating >= 6.0) {
    offers.push(...pickFromTier(Math.max(1, currentTier - 1), 3));
  }
  if (currentTier > 1) {
    offers.push(...pickFromTier(Math.max(1, currentTier - 2), 2));
  }
  // Lateral move — same tier, different club (strong season attracts suitors)
  if (strongSeason && rnd() < 0.7) {
    offers.push(...pickFromTier(currentTier, 2));
  }
  // Downward offers — available when struggling or forced
  if (seasonRating < 5.6 || forced) {
    offers.push(...pickFromTier(Math.min(7, currentTier + 1), 2));
  }

  // dedupe + cap 5, then tag each offer with that club's own rating bar and the
  // role you'd actually walk into there — both are shown on the transfer screen.
  const seen = new Set();
  const tag = (c) => ({ ...c, ratingBar: clubRatingBar(c), expectedRole: roleAtClub(ovr, c) });
  const unique = offers
    .filter((c) => (seen.has(c.name) ? false : (seen.add(c.name), true)))
    .slice(0, 5)
    .map(tag);

  // Fallback: make sure there is always somewhere to go, from the tier below and
  // then laterally. Tier 7 always accepts, so this can't come back empty.
  if (unique.length === 0) {
    const down = pickFromTier(Math.min(7, currentTier + 1), 1);
    if (down.length) return down.map(tag);
    const lateral = pickFromTier(currentTier, 1);
    if (lateral.length) return lateral.map(tag);
  }

  // Best offers first: the club that rates you highest, then the biggest club.
  return unique.sort((a, b) => b.ratingBar - a.ratingBar);
}

// ---------- National team ----------
// Called every 4 seasons. The player is always Israeli, so the call-up is
// automatic; the role (starter / rotation / bench) is decided by OVR, and the
// break’s stats flow from the role. A strong break buys standing with your club.
export function nationalTeamRole(ovr) {
  if (ovr >= 78) return { role: 'starter', label: 'שחקן הרכב', minutesFactor: 0.9 };
  if (ovr >= 70) return { role: 'rotation', label: 'רוטציה', minutesFactor: 0.55 };
  return { role: 'bench', label: 'ספסל', minutesFactor: 0.2 };
}

export function simulateNationalTeam(player) {
  const ovr = computeOVR(player.abilities, player.position);
  const { role, label, minutesFactor } = nationalTeamRole(ovr);
  const matches = Math.max(0, Math.round(8 * minutesFactor));
  const ratio = 8 / SEASON_MATCHES;
  const attackRating = 0.6 * player.abilities.shooting + 0.2 * player.abilities.dribbling + 0.2 * player.abilities.pace;
  const creativeRating = 0.6 * player.abilities.passing + 0.25 * player.abilities.dribbling + 0.15 * player.abilities.pace;
  const expGoals = BASE_GOALS[player.position] * ratio * Math.pow(attackRating / 70, 2) * minutesFactor;
  const expAssists = BASE_ASSISTS[player.position] * ratio * Math.pow(creativeRating / 70, 2) * minutesFactor;
  const goals = Math.max(0, Math.round(expGoals * rand(0.75, 1.3)));
  const assists = Math.max(0, Math.round(expAssists * rand(0.75, 1.3)));
  const expectation = expGoals + expAssists;
  const contributionRatio = expectation > 0.3 ? (goals + assists) / expectation : 1;
  const roleTerm = role === 'starter' ? 0.3 : role === 'bench' ? -0.3 : 0;
  let rating = clamp(5.5 + 1.4 * clamp(contributionRatio - 1, -1, 1) + roleTerm + rand(-0.3, 0.3), 3.0, 9.5);
  // A good international break is noticed back at the club: it buys standing with
  // your manager. (This replaced a reputation gain, which no longer exists.)
  const trustGain = role === 'starter' ? Math.round(rating * 1.4)
    : role === 'rotation' ? Math.round(rating * 0.7)
    : Math.round(rating * 0.25);
  return { role, roleLabel: label, matches, goals, assists, rating, trustGain };
}

// ---------- Cards ----------
// Single source of truth for clutch odds. The UI must import this rather than
// recomputing — a displayed percentage that differs from the rolled one is a lie.
// Ability moves the odds a lot, but there is always some luck.
// `edge` is what this particular match adds or takes, see matchEdge.
export const MIN_CHANCE = 5;
export const MAX_CHANCE = 95;
export function clutchChance(card, option, player, edge = 0) {
  const ab = player.abilities[card.relevantAbility];
  if (card.pen) return penaltyOdds(card.pen, card.options.indexOf(option), ab, edge);
  return clamp(card.baseChance + (ab - 60) + (option?.modifier || 0) + edge + (bodyEdge(card, player.avatar)?.value || 0), MIN_CHANCE, MAX_CHANCE);
}

// How the match itself moves the odds: a point for every point between the clubs,
// up to 6 either way, and 4 off for the pressure of a final. Never worse than -10.
export function matchEdge(ours, theirs, final) {
  const gap = Math.round(clamp(ours - theirs, -6, 6));
  const names = [final && 'גמר', gap >= 2 ? 'משחק נוח' : gap <= -2 ? 'יריבה חזקה' : !final && 'משחק שקול'].filter(Boolean);
  return { value: Math.max(-10, gap - (final ? 4 : 0)), label: names.join(', ') };
}

export function riskOf(chance) {
  const c = Math.round(chance);
  return c >= 65 ? { id: 'safe', label: 'בטוח יחסית' } : c >= 45 ? { id: 'even', label: 'מאוזן' } : { id: 'bold', label: 'הימור' };
}

// ---------- Penalty ----------
// The keeper covers 1 of the 3 low spots and 2 of the 3 high ones. From shooting
// 65 the player reads him and sees one covered high spot in advance.
export const READS_KEEPER_AT = 65;
export function dealPenalty(shooting) {
  const free = randInt(3, 5);
  const high = [3, 4, 5].filter((i) => i !== free);
  return { covered: [randInt(0, 2), ...high], seen: shooting >= READS_KEEPER_AT ? high[randInt(0, 1)] : -1 };
}
// How often an open spot is still missed, and how often a covered one goes in.
// Kinder to a beginner: the help is largest at 55 and gone by 75.
const penMiss = (s) => (s >= 75 ? clamp(0.13 - (s - 55) * 0.004, 0.02, 0.05) : clamp(0.1 - (s - 55) * (s < 55 ? 0.004 : 0.0025), 0.05, 0.18));
const penPower = (s) => (s >= 75 ? clamp((s - 60) * 0.009, 0.135, 0.25) : Math.max(0, 0.03 + (s - 55) * 0.00525));
const penBase = (pen, spot, shooting) => {
  if (spot === pen.seen) return penPower(shooting);
  const open = spot < 3 ? 2 / 3 : pen.seen >= 0 ? 1 / 2 : 1 / 3;
  return open * (1 - penMiss(shooting)) + (1 - open) * penPower(shooting);
};
export function penaltyOdds(pen, spot, shooting, edge = 0) {
  return clamp(Math.round(100 * penBase(pen, spot, shooting)) + edge, MIN_CHANCE, MAX_CHANCE);
}
// The keeper's corners are already set, so the roll depends on them. Both cases
// are scaled together so that overall it comes to exactly the odds shown.
export function rollPenalty(pen, spot, shooting, edge = 0) {
  const p = pen.covered.includes(spot) ? penPower(shooting) : 1 - penMiss(shooting);
  const base = penBase(pen, spot, shooting), shown = penaltyOdds(pen, spot, shooting, edge) / 100;
  return rnd() < (shown <= base ? p * shown / base : 1 - (1 - p) * (1 - shown) / (1 - base));
}

// ---------- Growth from big moments ----------
// The riskier the option that came off, the more the ability behind it grows,
// and a youngster learns more from it.
export function momentGrowth(chance, abilityValue, gives, age) {
  if (gives === 'keep') return 0;
  const base = chance < 35 ? 1 : chance < 55 ? 0.6 : 0.2;
  const young = age <= 18 ? 1.6 : age <= 20 ? 1.35 : 1;
  return Math.round(base * young * (abilityValue >= 82 ? 0.5 : 1) * 10) / 10;
}

export function eligibleCards(age, position, player) {
  return CARDS.filter((c) => {
    if (c.type === 'consequence') return false;
    if (age < c.minAge || age > c.maxAge) return false;
    if (c.positions && !c.positions.includes(position)) return false;
    if (position === 'GK' && c.type === 'clutch' && !KEEPER_MOMENTS.has(c.id)) return false;
    if (c.id === 'comeback_from_injury' && !player.recentInjury) return false;
    if (c.id === 'captain_offer' && player.isCaptain) return false;
    if (c.id === 'captaincy_pressure' && !player.isCaptain) return false;
    if (c.requires) {
      for (const k of Object.keys(c.requires)) {
        const val = player.relations[k];
        if (val === undefined || val < c.requires[k]) return false;
      }
    }
    return true;
  });
}

// Card values were written for one card a season. With four to six of them each
// one has to weigh less. Scaling happens here, when the card is dealt, so what
// the player reads on the card is exactly what gets applied.
const CARD_SCALE = { ability: 0.45, trust: 0.55, injuryRisk: 0.5 };
export function scaleEffects(effects) {
  if (!effects) return effects;
  const out = {};
  for (const [k, v] of Object.entries(effects)) {
    if (!v) continue;
    if (ABILITY_KEYS.includes(k)) out[k] = Math.sign(v) * Math.max(0.5, Math.round(Math.abs(v) * CARD_SCALE.ability * 2) / 2);
    else out[k] = Math.sign(v) * Math.max(1, Math.round(Math.abs(v) * (k === 'injuryRisk' ? CARD_SCALE.injuryRisk : CARD_SCALE.trust)));
  }
  return out;
}
const scaleOption = (o) => ({
  ...o,
  ...(o.effects && { effects: scaleEffects(o.effects) }),
  ...(o.reward && { reward: scaleEffects(o.reward) }),
  ...(o.failPenalty && { failPenalty: scaleEffects(o.failPenalty) }),
  ...(o.effectsDelayed && { effectsDelayed: scaleEffects(o.effectsDelayed) }),
});

export function resolveConsequenceCard(card) {
  let v = card;
  if (card.variants) {
    let r = rnd() * card.variants.reduce((s, x) => s + x.weight, 0);
    v = card.variants.find((x) => (r -= x.weight) <= 0) || card.variants[0];
  }
  return { ...card, _title: v.title, _text: v.text, _effects: scaleEffects(v.effects), _forcesInjury: v.forcesInjury };
}

// Picks the shown options, fills in the team-mate's name and scales the values.
export function dealCard(card, player, club) {
  let options = card.options;
  if (card.optionPool) options = shuffle(card.optionPool).slice(0, Math.min(card.optionCount || 3, card.optionPool.length));
  const star = card.teammate ? pickStar(club.name) : null;
  const named = (s) => (s && star ? s.replace('{star}', star) : s);
  const dealt = {
    ...card,
    _title: named(card.title),
    _text: named(card.text),
    // Penalty values are already set for the new pace.
    options: options.map((o) => ({ ...(card.render === 'penalty_goal' ? o : scaleOption(o)), label: named(o.label) })),
  };
  if (card.render === 'penalty_goal') dealt.pen = dealPenalty(player.abilities.shooting);
  return dealt;
}

// Splits what earlier decisions left behind: effects to apply now, cards that are
// due this season, and entries still waiting.
export function splitPending(pending, age) {
  const waiting = [], effects = [], due = [];
  for (const entry of pending) {
    if (entry.triggerAtAge > age) waiting.push(entry);
    else if (entry.kind === 'effects') effects.push(entry.effects);
    else if (entry.cardId) due.push(entry);
  }
  return { waiting, effects, due };
}

// The season's running order: 4-6 stops, each a round and the kind of situation
// that comes up there. Moments wait until an injured player is back.
export function planStops(rounds, outUntil, dueCount) {
  const total = randInt(4, 6);
  const base = { 4: ['tradeoff', 'clutch', 'dilemma', 'clutch'], 5: ['tradeoff', 'clutch', 'dilemma', 'clutch', 'dilemma'], 6: ['tradeoff', 'clutch', 'dilemma', 'clutch', 'tradeoff', 'clutch'] }[total];
  // The order changes between seasons, so there is no rhythm to learn.
  const kinds = rnd() < 0.4 ? base : shuffle(base);
  let due = Math.min(dueCount, 2);
  const stops = kinds.map((kind, i) => {
    const at = i === 0 && kind === 'tradeoff' ? 0 : Math.round(((i + 0.5 + rand(-0.25, 0.25)) / total) * (rounds - 1));
    return { kind, round: clamp(at, 0, rounds - 1) };
  });
  for (const s of stops) {
    if (due > 0 && s.kind !== 'clutch') { s.kind = 'due'; due--; }
    if (s.kind === 'clutch' && s.round < outUntil) s.round = randInt(Math.min(outUntil, rounds - 1), rounds - 1);
  }
  stops.sort((a, b) => a.round - b.round);
  // A moment uses up its round, so two of them can't share one.
  const used = new Set();
  return stops.filter((s) => {
    if (s.kind !== 'clutch') return true;
    while (used.has(s.round) && s.round < rounds - 1) s.round++;
    if (used.has(s.round)) return false;
    used.add(s.round);
    return true;
  }).sort((a, b) => a.round - b.round);
}

export const RECENT_CARDS = 34;
// Match moments lean towards what the position is about: a winger runs more, a
// centre-back defends more. Everything the position can meet still comes up.
function likely(cards, position) {
  const weight = (c) => (c.type === 'clutch' ? 0.12 + POSITION_WEIGHTS[position][c.relevantAbility] : 1);
  let r = rnd() * cards.reduce((s, c) => s + weight(c), 0);
  return cards.find((c) => (r -= weight(c)) <= 0) || cards[0];
}
export function pickCard(kind, player, club, recentIds, isPreseason) {
  const hasStar = !!pickStar(club.name);
  const pool = eligibleCards(player.age, player.position, player).filter((c) => (
    c.type === kind && (!c.teammate || hasStar) && (isPreseason || !PRESEASON_CARDS.has(c.id))
  ));
  if (!pool.length) return null;
  const fresh = pool.filter((c) => !recentIds.includes(c.id));
  // Everything seen lately: take the one seen longest ago.
  const card = fresh.length ? likely(fresh, player.position)
    : [...pool].sort((a, b) => recentIds.indexOf(b.id) - recentIds.indexOf(a.id))[0];
  return dealCard(card, player, club);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Resolve a card option ----------
export function resolveCard(card, optionIndex, player, edge = 0) {
  const option = card.options ? card.options[optionIndex] : null;
  const deltas = {};
  let success = null;
  let chance = null;
  const sideEffects = {};

  let gives = null, growth = 0;

  if (card.type === 'clutch') {
    const ab = player.abilities[card.relevantAbility];
    chance = clutchChance(card, option, player, edge);
    success = card.pen ? rollPenalty(card.pen, optionIndex, ab, edge) : rnd() * 100 < chance;
    gives = MOMENTS[card.id].gives[optionIndex];
    const apply = success ? option.reward : (option.failPenalty || {});
    for (const k of Object.keys(apply || {})) deltas[k] = apply[k];
    if (success) growth = momentGrowth(chance, ab, gives, player.age);
    if (growth) deltas[card.relevantAbility] = (deltas[card.relevantAbility] || 0) + growth;
  } else if (card.type === 'tradeoff' || card.type === 'dilemma') {
    const eff = option.effects || {};
    for (const k of Object.keys(eff)) deltas[k] = eff[k];
    if (option.queueConsequence) sideEffects.queueConsequence = { cardId: option.queueConsequence, delay: option.delay };
    if (option.setsCaptain) sideEffects.setsCaptain = true;
    if (option.triggersLoan) sideEffects.triggersLoan = true;
    if (option.forcesTransfer) sideEffects.forcesTransfer = true;
    if (option.effectsDelayed) sideEffects.effectsDelayed = { effects: option.effectsDelayed, delay: [1, 1] };
  } else if (card.type === 'consequence' && option === null) {
    // consequence auto-resolve: handled in the consequence branch below
    const eff = card._effects || card.effects || {};
    for (const k of Object.keys(eff)) deltas[k] = eff[k];
    const forcesInjury = card._forcesInjury || card.forcesInjury;
    if (forcesInjury) sideEffects.forcesInjury = forcesInjury;
    if (card.blocksTransferThisSeason) sideEffects.blocksTransferThisSeason = true;
  }

  return { deltas, success, chance, gives, growth, sideEffects, note: option ? option.note : undefined, label: option ? option.label : undefined };
}

// ---------- Legacy ----------
// There are three ways to be remembered, and the best one counts most, so no
// single route is the right one. Output is measured against the position's own
// baseline, which keeps defenders rankable.
export const LEGACY_PATHS = {
  scorer: 'מכונה של מספרים',
  leader: 'סמל של מועדון',
  winner: 'אוסף תארים',
};
export function legacyPaths(player, totals, log) {
  const pos = player.position;
  const keeper = pos === 'GK' || DEFENSIVE_POSITIONS.includes(pos);
  const baseline = (BASE_GOALS[pos] + BASE_ASSISTS[pos]) * 15;
  const sheets = totals.matches ? (totals.cleanSheets || 0) / totals.matches : 0;
  const scorer = keeper
    ? clamp(0.5 * (totals.goals + totals.assists) / baseline + clamp((sheets - 0.15) / 0.3, 0, 1) * 0.7, 0, 1)
    : clamp((totals.goals + totals.assists) / baseline, 0, 1);
  const tenure = {};
  for (const s of log) tenure[s.club] = (tenure[s.club] || 0) + 1;
  const longest = Math.max(0, ...Object.values(tenure));
  const captain = log.filter((s) => s.captain).length;
  const leader = clamp(longest / 13, 0, 1) * 0.55 + clamp(captain / 7, 0, 1) * 0.25 + clamp((totals.bigMoments || 0) / 28, 0, 1) * 0.2;
  const winner = clamp(totals.trophies.length / 9, 0, 1);
  return { scorer, leader, winner };
}

export function legacyScore(player, totals, log) {
  const rated = log.filter((e) => e.matches > 0);
  const avgSR = rated.length ? rated.reduce((s, e) => s + e.seasonRating, 0) / rated.length : 5;
  const p = Object.values(legacyPaths(player, totals, log)).sort((a, b) => b - a);
  const score = (player.peakOvr - 50) * 0.8 + log.length * 0.3 + clamp(avgSR - 5, -1.5, 3.5) * 7
    + p[0] * 20 + (p[1] + p[2]) * 5 + clamp((totals.awards || []).length, 0, 12) * 0.9;
  return clamp(score, 0, 100);
}

export function legacyRank(score) {
  for (const r of LEGACY_RANKS) if (score >= r.min) return r.label;
  return 'פוטנציאל מבוזבז';
}