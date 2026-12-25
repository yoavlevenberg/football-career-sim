import {
  ABILITY_KEYS, CLUBS, POSITION_WEIGHTS, DEFENSIVE_POSITIONS,
  PROMOTIONS, RELEGATIONS, LEAGUE_LABELS,
  clamp, randInt, rnd,
} from './constants.js';
import {
  computeOVR, createPlayer, applyAgeCurve, trainingResult, trainingPointsFor, breakthroughBonus, minutesFactorFor,
  rateSeason, injuryCheck, driftRelations, generateTransferOffers, suggestAllocation, joiningTrust,
  splitPending, planStops, pickCard, resolveConsequenceCard, resolveCard, RECENT_CARDS,
  legacyScore, legacyRank, legacyPaths, trophyBonus, simulateNationalTeam, diminishingAt,
  prestigeGrowthForSeason, loyaltyBonus,
} from './engine.js';
import {
  createSeason, cloneSeason, playRound, advanceCups, pendingFinal, freezeMatch, freezeFinal, applyOutcome,
  finishFrozenRound, finishFinal, simulateFinal, finalTable, rivalTopScorer, simulateWholeLeague, swapClubs,
  pairedLeague, leagueNames, clubInWorld, qualifiesForEurope, europeSpots, myPosition, inThe,
} from './league.js';
import { MOMENTS } from './moments.js';
import { CARDS } from './cards.js';

const initialState = {
  gamePhase: 'create',
  player: null,
  currentClub: null,
  seasonLog: [],
  careerTotals: { matches: 0, goals: 0, assists: 0, cleanSheets: 0, bigMoments: 0, trophies: [], awards: [] },
  pendingConsequences: [],
  recentCardIds: [],
  trainingPoints: 0,
  season: null,      // the league season being played (see league.js)
  stops: [],         // rounds still ahead where something happens
  match: null,       // the frozen match behind the current moment card
  stretch: null,     // what happened between the previous card and this one
  cardsQueue: [],
  cardIndex: 0,
  cardResult: null,
  lastSeason: null,
  transferOffers: [],
  draftClubs: [],
  trainingAllocation: {},
  seasonMeta: null,
  flags: {},
  legacy: null,
  leagueComposition: {},
  inEurope: false,
  keyMoments: [],
  choices: [],       // what was chosen this season and what it changed
  lastNationalTeam: null,
  seasonJump: 1,
};

export function applyDeltasToPlayer(player, deltas) {
  const next = {
    ...player,
    abilities: { ...player.abilities },
    relations: { ...player.relations },
  };
  for (const k of Object.keys(deltas)) {
    const v = deltas[k];
    if (k in next.abilities) {
      // Same floor as the age curve, so card penalties can't push an ability
      // somewhere the rest of the engine treats as impossible.
      next.abilities[k] = clamp(next.abilities[k] + v, 15, 95);
    } else if (k in next.relations) {
      next.relations[k] = clamp(next.relations[k] + v, 0, 100);
    } else if (k === 'injuryRisk') {
      next.injuryRisk = clamp(next.injuryRisk + v, 0, 100);
    }
  }
  return next;
}

// Where the player stands now, to compare with at the end of the season.
const standing = (player) => ({ abilities: player.abilities, trust: player.relations.managerTrust });

// ---------- Playing the season ----------

const matchContext = (state) => {
  const { player, currentClub } = state;
  return { player, club: currentClub, ovr: computeOVR(player.abilities, player.position), minutes: minutesFactorFor(player.relations.managerTrust) };
};

const remember = (state, text, weight) => [...state.keyMoments, { age: state.player.age, club: state.currentClub.name, text, weight }];

function buildCard(state, stop, season) {
  if (stop.kind === 'due') return resolveConsequenceCard(CARDS.find((c) => c.id === stop.cardId));
  const { player, currentClub, recentCardIds } = state;
  return pickCard(stop.kind, player, currentClub, recentCardIds, season.round === 0);
}

// Plays league rounds until the next stop and deals its card. With no stops left
// it plays out the season, gives the player any cup final he earned, and ends.
function playOn(state) {
  const season = cloneSeason(state.season);
  const ctx = matchContext(state);
  const total = season.fixtures.length;
  const from = season.round;
  const before = myPosition(season);
  const stops = [...state.stops];
  const news = [];
  const done = (extra) => ({
    ...state, season, stops, cardResult: null, match: null, gamePhase: 'card',
    stretch: { from, to: season.round, results: season.results.filter((r) => r.round >= from && r.round < season.round), before, after: myPosition(season), news },
    ...extra,
  });
  const deal = (card, match) => done({
    match,
    cardsQueue: [...state.cardsQueue, card],
    cardIndex: state.cardsQueue.length,
    recentCardIds: [card.id, ...state.recentCardIds.filter((id) => id !== card.id)].slice(0, RECENT_CARDS),
  });
  const playTo = (round) => {
    while (season.round < round) { playRound(season, ctx); news.push(...advanceCups(season, ctx)); }
  };

  while (stops.length) {
    const stop = stops.shift();
    playTo(Math.min(stop.round, total));
    // An injury picked up on the way pushes moments back; too late means skipped.
    if (stop.kind === 'clutch' && (season.round < season.outUntil || season.round >= total)) continue;
    const card = buildCard(state, stop, season);
    if (!card) continue;
    return deal(card, card.type === 'clutch' ? freezeMatch(season, MOMENTS[card.id], ctx) : null);
  }

  playTo(total);
  for (let key = pendingFinal(season); key; key = pendingFinal(season)) {
    const card = season.outUntil >= total ? null : pickCard('clutch', state.player, state.currentClub, state.recentCardIds, false);
    if (card) return deal(card, freezeFinal(season, key, MOMENTS[card.id], ctx));
    simulateFinal(season, key, ctx);
  }
  return runSeason({ ...done({}), cardResult: null });
}

// Turns a resolved moment into a final score, and plays the rest of that round.
function settleMoment(state, card, result) {
  const season = cloneSeason(state.season);
  const ctx = matchContext(state);
  const { gives, success } = result;
  const outcome = gives === 'goal' && success ? 'goal' : gives === 'assist' && success ? 'assist' : gives === 'stop' && !success ? 'conceded' : null;
  const match = applyOutcome(state.match, outcome);
  let cupWon = null;
  if (match.comp === 'league') {
    const before = myPosition(season);
    finishFrozenRound(season, match, ctx);
    match.before = before;
    match.after = myPosition(season);
    advanceCups(season, ctx);
  } else {
    cupWon = finishFinal(season, match.comp, match);
    match.cupWon = cupWon;
  }
  match.outcome = outcome;
  if (success && gives !== 'keep') season.bigMoments++;
  return { season, match };
}

// Careers start in the Israeli second division.
function rollDraftClubs() {
  const pool = CLUBS.filter((c) => c.league === 'Liga Leumit');
  const out = [];
  for (let i = 0; i < 4 && pool.length; i++) {
    const idx = randInt(0, pool.length - 1);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'CREATE_PLAYER': {
      const player = createPlayer(action.name, action.position, action.abilities, action.avatar);
      return {
        ...initialState,
        player,
        gamePhase: 'draft',
        draftClubs: rollDraftClubs(),
        seasonJump: action.seasonJump || 1,
      };
    }

    case 'CHOOSE_CLUB': {
      const club = action.club;
      const ovr = computeOVR(state.player.abilities, state.player.position);
      return {
        ...state,
        currentClub: club,
        gamePhase: 'training',
        trainingPoints: 8,
        trainingAllocation: suggestAllocation(state.player, 8, club.tier),
        seasonMeta: { ovrStart: ovr, afterCurve: ovr, ageDecline: 0, ovrAfterTraining: ovr, trainingGain: 0, before: standing(state.player) },
        leagueComposition: {},
      };
    }

    case 'SET_ALLOCATION': {
      return { ...state, trainingAllocation: action.allocation };
    }

    case 'CONFIRM_TRAINING': {
      if (state.gamePhase !== 'training') return state;
      const { currentClub, trainingAllocation } = state;
      let player = { ...state.player, abilities: trainingResult(state.player, trainingAllocation, currentClub.tier) };
      const ovrAfterTraining = computeOVR(player.abilities, player.position);

      const { waiting, effects, due } = splitPending(state.pendingConsequences, player.age);
      const applied = {};
      for (const eff of effects) {
        player = applyDeltasToPlayer(player, eff);
        for (const k of Object.keys(eff)) applied[k] = (applied[k] || 0) + eff[k];
      }

      const season = createSeason({ player, club: currentClub, compositions: state.leagueComposition, inEurope: state.inEurope });
      const stops = planStops(season.fixtures.length, season.outUntil, due.length);
      for (const s of stops) if (s.kind === 'due') s.cardId = due.shift().cardId;
      // A queued consequence never vanishes; what didn't fit waits a year.
      const pending = [...waiting, ...due.map((d) => ({ ...d, triggerAtAge: player.age + 1 }))];

      return playOn({
        ...state,
        player,
        pendingConsequences: pending,
        season,
        stops,
        cardsQueue: [],
        cardIndex: 0,
        choices: [],
        seasonMeta: { ...state.seasonMeta, ovrAfterTraining, trainingGain: ovrAfterTraining - state.seasonMeta.afterCurve, delayed: applied },
      });
    }

    case 'RESOLVE_CARD': {
      // A card resolves once. A second dispatch (double click while the option
      // buttons fade out) must not apply the effects again.
      if (state.gamePhase !== 'card' || state.cardResult) return state;
      const card = state.cardsQueue[state.cardIndex];
      const result = { ...resolveCard(card, action.optionIndex, state.player, state.match?.edge.value), optionIndex: action.optionIndex };
      const player = applyDeltasToPlayer(state.player, result.deltas);
      const settled = card.type === 'clutch' ? settleMoment(state, card, result) : null;
      let season = settled ? settled.season : state.season;

      const sideEffects = result.sideEffects;
      const pending = [...state.pendingConsequences];
      const flags = { ...state.flags };
      if (sideEffects.queueConsequence) {
        const [dmin, dmax] = sideEffects.queueConsequence.delay;
        pending.push({
          triggerAtAge: player.age + randInt(dmin, dmax),
          kind: 'card',
          cardId: sideEffects.queueConsequence.cardId,
        });
      }
      if (sideEffects.effectsDelayed) {
        const [dmin, dmax] = sideEffects.effectsDelayed.delay;
        pending.push({
          triggerAtAge: player.age + randInt(dmin, dmax),
          kind: 'effects',
          effects: sideEffects.effectsDelayed.effects,
        });
      }
      if (sideEffects.setsCaptain) player.isCaptain = true;
      if (sideEffects.forcesTransfer) flags.forcedTransfer = true;
      // Asking to go out on loan means moving on at the end of the season.
      if (sideEffects.triggersLoan) flags.forcedTransfer = true;
      if (sideEffects.blocksTransferThisSeason) flags.blocksTransfer = true;
      let keyMoments = state.keyMoments;
      if (sideEffects.forcesInjury) {
        const { severity } = sideEffects.forcesInjury;
        player.injuryStatus = { active: true, severity };
        player.recentInjury = true;
        season = cloneSeason(season);
        season.outUntil = season.round + Math.round(season.fixtures.length * (severity === 'major' ? 0.6 : 0.2));
        keyMoments = remember(state, `${card._title || card.title}: פציעה שעצרה את העונה`, 3);
      }
      if (settled) {
        const m = settled.match;
        const title = card._title || card.title;
        if (m.comp !== 'league') {
          const cup = season.cups[m.comp].name;
          keyMoments = remember(state, m.cupWon
            ? `זכייה ${inThe(cup)}${m.outcome === 'goal' ? ', עם שער שלך בגמר' : m.outcome === 'assist' ? ', עם בישול שלך בגמר' : ''}`
            : `הפסד בגמר ${cup}`, m.cupWon ? 6 : 3);
        } else if (result.success && result.chance < 40 && result.gives !== 'keep') {
          keyMoments = remember(state, `${title} מול ${season.rows[m.opp].name}: סיכוי של ${Math.round(result.chance)}%, והצלחת`, 1 + (40 - result.chance) / 20);
        }
      }

      return {
        ...state,
        player,
        season,
        match: settled ? settled.match : null,
        pendingConsequences: pending,
        flags,
        keyMoments,
        choices: [...state.choices, {
          title: card._title || card.title, label: result.label, clutch: !!settled,
          gives: result.gives, success: result.success, deltas: result.deltas,
        }],
        cardResult: { ...result, before: state.player },
      };
    }

    case 'ADVANCE_CARD': {
      if (state.gamePhase !== 'card' || !state.cardResult) return state;
      return playOn(state);
    }

    case 'FINISH_SEASON': {
      if (state.gamePhase !== 'season_recap') return state;
      const blocked = state.flags.blocksTransfer;
      const offers = blocked ? [] : state.transferOffers;
      if (offers.length > 0) {
        return { ...state, transferOffers: offers, gamePhase: 'transfer' };
      }
      return advanceSeason(state);
    }

    case 'CHOOSE_TRANSFER': {
      if (state.gamePhase !== 'transfer') return state;
      const club = action.club; // null = stay
      let player = state.player;
      let currentClub = state.currentClub;
      if (club) {
        currentClub = club;
        const ovr = computeOVR(player.abilities, player.position);
        // Standing on arrival comes from how far clear of THAT CLUB's bar you are
        // — joiningTrust takes the club itself, not its tier.
        // The armband stays with the old club.
        player = { ...player, isCaptain: false, relations: { ...player.relations, managerTrust: joiningTrust(ovr, club) } };
      }
      const keyMoments = club && club.tier < state.currentClub.tier && club.tier <= 3
        ? remember({ ...state, currentClub: club, player: { ...state.player, age: state.player.age + state.seasonJump } }, `מעבר ל${club.name}`, 2 + (4 - club.tier)) : state.keyMoments;
      const inEurope = club ? qualifiesForEurope(club, state.lastSeason.leagueTable, state.leagueComposition) : state.inEurope;
      const nextState = { ...state, keyMoments, inEurope, currentClub, player, flags: { ...state.flags, blocksTransfer: false, forcedTransfer: false }, transferOffers: [] };
      return advanceSeason(nextState);
    }

    case 'RETIRE': {
      if (state.gamePhase !== 'season_recap') return state;
      return retire(state);
    }

    case 'PLAY_NATIONAL_TEAM': {
      const result = simulateNationalTeam(state.player);
      return { ...state, lastNationalTeam: result, gamePhase: 'national_team_recap' };
    }

    case 'FINISH_NATIONAL_TEAM': {
      const nt = state.lastNationalTeam;
      let player = state.player;
      if (nt && nt.trustGain) {
        player = { ...player, relations: { ...player.relations, managerTrust: clamp(player.relations.managerTrust + nt.trustGain, 0, 100) } };
      }
      return {
        ...state,
        player,
        gamePhase: 'training',
        lastNationalTeam: nt,
      };
    }

    case 'RESUME':
      return action.state;

    case 'NEW_RUN': {
      return { ...initialState };
    }

    default:
      return state;
  }
}

function runSeason(state) {
  let player = state.player;
  const { currentClub, seasonMeta, careerTotals, seasonLog, season } = state;
  const age = player.age;
  const minutes = season.matches / season.fixtures.length;
  const leagueTable = finalTable(season);
  const position = leagueTable.find((r) => r.isPlayer).position;
  const played = season.matches > 0;
  const rival = rivalTopScorer(season);

  // The injury that opened (or interrupted) this season is behind him now.
  const wasInjured = player.injuryStatus.active;
  let injuryStatus = { active: false, severity: null };
  let careerEnded = false;
  let newInjury = null;
  if (!wasInjured) {
    newInjury = injuryCheck(player);
    if (newInjury) {
      injuryStatus = newInjury;
      careerEnded = newInjury.severity === 'career';
      if (newInjury.severity === 'major') {
        // permanent penalty
        player = {
          ...player,
          abilities: { ...player.abilities, pace: clamp(player.abilities.pace - 3, 15, 99), physical: clamp(player.abilities.physical - 3, 15, 99) },
        };
      }
    }
  }

  // Trophies are what the team actually won, and only count with a match played.
  const trophies = [];
  if (played) {
    if (position === 1) trophies.push('אליפות הליגה');
    if (season.cups.local.won) trophies.push(season.cups.local.name);
    if (season.cups.europe?.won) trophies.push(season.cups.europe.name);
  }

  // Rating: null when he never played.
  const base = rateSeason(player, currentClub, season, minutes);
  const awards = [];
  if (played) {
    const defensive = DEFENSIVE_POSITIONS.includes(player.position);
    const conceded = [...leagueTable].sort((a, b) => a.ga - b.ga).findIndex((r) => r.isPlayer);
    if (season.goals > rival.goals) awards.push('מלך השערים');
    if (season.assists > rival.assists) awards.push('מלך הבישולים');
    if (defensive && minutes > 0.5 && base >= 6.4 && conceded < 3 && rnd() < 0.55) awards.push('מגן העונה');
    if (player.position === 'GK' && minutes > 0.5 && base >= 6.4 && conceded < 3 && rnd() < 0.55) awards.push('שוער העונה');
    if (base >= 7.4 && position <= 4 && rnd() < 0.4) awards.push('כדורגלן העונה');
  }
  let finalSR = 5;
  if (base !== null) {
    // A good place in a strong league says more than the same place in a weak one.
    const level = currentClub.tier <= 2 ? 1 : currentClub.tier <= 4 ? 0.75 : 0.5;
    const place = position === 1 ? 0.8 : position <= 3 ? 0.45 : position <= 6 ? 0.2 : 0;
    const cups = trophies.filter((t) => t !== 'אליפות הליגה').reduce((s, t) => s + (t === 'ליגת האלופות' ? 0.7 : 0.25), 0);
    finalSR = clamp(base + place * level + cups + awards.length * 0.2 + season.bigMoments * 0.12, 3, 9.8);
  }

  // drift relations
  const relations = played ? driftRelations(player.relations, finalSR) : player.relations;

  // injury risk decay
  const injuryRisk = clamp(player.injuryRisk - 6, 0, 100);

  // Auto-improvement after a strong season — youth development only.
  // Hard stop at 22: past that, all growth must come from training allocation,
  // otherwise the age curves never force a real decision.
  let autoGrowth = 0;
  const ageBonus = player.age <= 18 ? 2.2 : player.age <= 20 ? 1.8 : player.age <= 21 ? 1.4 : 1.1;
  const autoThreshold = player.age <= 20 ? 6.0 : 6.5;
  if (played && player.age <= 22 && finalSR >= autoThreshold) {
    const w = POSITION_WEIGHTS[player.position];
    const growthPoints = Math.round((finalSR - (autoThreshold - 0.3)) * 1.8 * ageBonus) * (state.seasonJump || 1);
    const newAbilities = { ...player.abilities };
    for (let i = 0; i < growthPoints; i++) {
      const totalW = ABILITY_KEYS.reduce((s, k) => s + w[k], 0);
      let r = rnd() * totalW;
      let picked = ABILITY_KEYS[0];
      for (const k of ABILITY_KEYS) { r -= w[k]; if (r <= 0) { picked = k; break; } }
      const cur = newAbilities[picked];
      // Same curve as every other growth source — a separate ladder here was how
      // youth development quietly outran the diminishing returns.
      const gain = diminishingAt(cur) * ageBonus * (player.talent?.[picked] ?? 1);
      newAbilities[picked] = clamp(cur + gain, 0, 95);
      autoGrowth += gain;
    }
    player = { ...player, abilities: newAbilities };
  }

  // Trophy bonus: winning trophies boosts the stats relevant to the position.
  let trophyGain = 0;
  if (trophies.length > 0) {
    const tb = trophyBonus(player, trophies);
    player = { ...player, abilities: tb.abilities };
    trophyGain = tb.gain;
  }

  // Promotion: finishing top 2 in a second-tier league promotes the club.
  let promotedClub = null;
  let promotionNote = null;
  if (position <= 2 && PROMOTIONS[currentClub.league]) {
    const targetLeague = PROMOTIONS[currentClub.league];
    promotedClub = {
      ...currentClub,
      league: targetLeague,
      tier: Math.max(1, currentClub.tier - 1),
      prestige: currentClub.prestige + 6,
      clubAvgOvr: currentClub.clubAvgOvr + 4,
    };
    promotionNote = `עלית ליגה ל${LEAGUE_LABELS[targetLeague] || targetLeague}`;
  }

  // Relegation: finishing bottom 2 drops the club to a lower league.
  let relegatedClub = null;
  let relegationNote = null;
  if (!promotedClub && position > leagueTable.length - 2 && RELEGATIONS[currentClub.league]) {
    const targetLeague = RELEGATIONS[currentClub.league];
    relegatedClub = {
      ...currentClub,
      league: targetLeague,
      tier: Math.min(7, currentClub.tier + 1),
      prestige: Math.max(10, currentClub.prestige - 6),
      clubAvgOvr: Math.max(40, currentClub.clubAvgOvr - 4),
    };
    relegationNote = `ירידת ליגה ל${LEAGUE_LABELS[targetLeague] || targetLeague}`;
  }

  const ovrEnd = computeOVR(player.abilities, player.position);
  const peakOvr = Math.max(player.peakOvr, ovrEnd);

  // Prestige (מוניטין) grows slowly from performance — high prestige is hard to
  // reach and climbs slower the higher you are.
  const prestigeGain = prestigeGrowthForSeason(
    player.prestige ?? 10, finalSR, trophies.length, awards.length,
  );
  const newPrestige = clamp((player.prestige ?? 10) + prestigeGain, 10, 99);

  const updatedPlayer = { ...player, relations, injuryRisk, injuryStatus, peakOvr, prestige: newPrestige, recentInjury: wasInjured || !!newInjury };

  // ---- The world moves on: real top two and bottom two change places ----
  const compositions = { ...state.leagueComposition };
  const names = season.rows.map((r) => r.name);
  compositions[season.league] = names;
  const pair = pairedLeague(season.league);
  if (pair) {
    const pairNames = leagueNames(pair, state.leagueComposition);
    const pairTable = simulateWholeLeague(pairNames);
    const isUpper = !!RELEGATIONS[season.league];
    const { upper, lower } = isUpper
      ? swapClubs(names, pairNames, leagueTable, pairTable)
      : swapClubs(pairNames, names, pairTable, leagueTable);
    compositions[isUpper ? season.league : pair] = upper;
    compositions[isUpper ? pair : season.league] = lower;
  }
  const newClub = promotedClub || relegatedClub || currentClub;
  const inEurope = position <= europeSpots(season.league);

  // Clubs only come calling after a season that justifies it, or when you're
  // clearly being frozen out.
  const blocked = state.flags.blocksTransfer;
  const attractedInterest = state.flags.forcedTransfer || relations.managerTrust < 35 || rnd() < 0.7;
  let transferOffers = [];
  if (!blocked && attractedInterest) {
    transferOffers = generateTransferOffers(updatedPlayer, currentClub, finalSR, state.flags.forcedTransfer, CLUBS.map((c) => clubInWorld(c, compositions)));
  }

  const seasonEntry = {
    age, club: currentClub.name, league: season.league, position, ovr: ovrEnd,
    matches: season.matches, goals: season.goals, assists: season.assists, cleanSheets: season.cleanSheets,
    seasonRating: finalSR, trophies, awards, captain: player.isCaptain,
  };

  let keyMoments = state.keyMoments;
  const note = (text, weight) => { keyMoments = [...keyMoments, { age, club: currentClub.name, text, weight }]; };
  if (trophies.includes('אליפות הליגה')) note(`אליפות עם ${currentClub.name}`, currentClub.tier <= 2 ? 6 : 4);
  if (!played) note('עונה שלמה בלי משחק', 3);
  if (promotionNote) note(`${currentClub.name} עלתה ל${LEAGUE_LABELS[newClub.league]}`, 4);
  if (relegationNote) note(`${currentClub.name} ירדה ליגה`, 3);
  if (awards.includes('מלך השערים')) note(`מלך השערים עם ${season.goals} שערים`, 4);
  if (newInjury && newInjury.severity !== 'minor') note(careerEnded ? 'פציעה שסיימה את הקריירה' : 'פציעה קשה בסוף העונה', careerEnded ? 9 : 3);

  const nextState = {
    ...state,
    player: updatedPlayer,
    currentClub: newClub,
    inEurope,
    keyMoments,
    seasonLog: [...seasonLog, seasonEntry],
    careerTotals: {
      matches: careerTotals.matches + season.matches,
      goals: careerTotals.goals + season.goals,
      assists: careerTotals.assists + season.assists,
      cleanSheets: careerTotals.cleanSheets + season.cleanSheets,
      bigMoments: careerTotals.bigMoments + season.bigMoments,
      trophies: [...careerTotals.trophies, ...trophies],
      awards: [...careerTotals.awards, ...awards],
    },
    transferOffers,
    lastSeason: {
      matches: season.matches, goals: season.goals, assists: season.assists, cleanSheets: season.cleanSheets,
      played, rounds: season.fixtures.length, position,
      seasonRating: finalSR, trophies, awards, rival, cups: season.cups, inEurope,
      leagueTable,
      ovrStart: seasonMeta.ovrStart, ageDecline: seasonMeta.ageDecline, trainingGain: seasonMeta.trainingGain,
      autoGrowth, trophyGain, ovrEnd,
      trustEnd: relations.managerTrust, prestigeGain,
      before: seasonMeta.before, after: standing(updatedPlayer),
      newInjury, club: currentClub, promotionNote, relegationNote,
    },
    gamePhase: 'season_recap',
    leagueComposition: compositions,
  };

  // career-ending injury or forced retirement at 37
  if (careerEnded || age >= 37) return retire(nextState);
  return nextState;
}

// Things that happen to a club over the summer, outside the player's control.
function summerNews(player, club) {
  const r = rnd();
  const trust = (d) => ({ ...player, relations: { ...player.relations, managerTrust: clamp(player.relations.managerTrust + d, 0, 100) } });
  if (r < 0.14) {
    const target = randInt(38, 66);
    return { player: { ...player, relations: { ...player.relations, managerTrust: target } }, text: 'מאמן חדש הגיע לקבוצה. הוא עוד לא מכיר אותך, והאמון מתחיל מחדש.' };
  }
  if (r < 0.24) return { player: trust(-randInt(5, 10)), text: 'המועדון הביא שחקן נוסף לעמדה שלך. תצטרך להילחם על המקום.' };
  if (r < 0.34) return { player: trust(randInt(4, 8)), text: 'המתחרה שלך על העמדה עזב. המאמן סומך עליך יותר.' };
  if (r < 0.42 && club.tier > 1) return { player, club: { ...club, clubAvgOvr: club.clubAvgOvr + 2, prestige: Math.min(97, club.prestige + 2) }, text: 'משקיע חדש הגיע למועדון, והסגל התחזק.' };
  return null;
}

function advanceSeason(state) {
  const player = state.player;
  const jump = state.seasonJump || 1;
  const newAge = player.age + jump;
  if (newAge > 37) return retire(state);

  const ovrStart = computeOVR(player.abilities, player.position);
  let afterCurveAbilities = player.abilities;
  for (let i = 1; i <= jump; i++) {
    afterCurveAbilities = applyAgeCurve(afterCurveAbilities, player.age + i);
  }
  const afterCurve = computeOVR(afterCurveAbilities, player.position);
  const ageDecline = afterCurve - ovrStart;

  const sr = state.lastSeason ? state.lastSeason.seasonRating : 6;
  const wonTrophy = state.lastSeason && state.lastSeason.trophies.length > 0;
  const baseTp = trainingPointsFor(sr, wonTrophy);
  const bonus = breakthroughBonus(sr, newAge);
  // Hard ceiling on the combined award: the breakthrough bonus stacks on top of an
  // already rating-scaled amount, and without this a great season could hand out
  // 20 points at once.
  const tp = clamp(Math.round((baseTp + bonus) * jump), 4, 18 * jump);

  const srText = state.lastSeason && !state.lastSeason.played ? 'עונה בלי משחקים'
    : sr >= 7 ? 'עונה חזקה' : sr >= 5.5 ? 'עונה סבירה' : 'עונה חלשה';
  const bonusText = bonus === 0 ? null
    : sr >= 8.5 ? `פריצת דרך אמיתית — בונוס +${bonus}`
    : sr >= 7.5 ? `עונה יוצאת דופן — בונוס +${bonus}`
    : `עונה טובה — בונוס +${bonus}`;

  let nextPlayer = { ...player, age: newAge, abilities: afterCurveAbilities };

  // Loyalty: staying at the same club slowly builds your reputation there and
  // deepens the manager's trust in you.
  const lastEntry = state.seasonLog[state.seasonLog.length - 1];
  const stayed = lastEntry && state.currentClub && lastEntry.club === state.currentClub.name;
  if (stayed) {
    const lb = loyaltyBonus();
    nextPlayer.prestige = clamp((nextPlayer.prestige ?? 10) + lb.prestigeGain, 10, 99);
    nextPlayer.relations = {
      ...nextPlayer.relations,
      managerTrust: clamp(nextPlayer.relations.managerTrust + lb.trustGain, 0, 100),
    };
  }

  const summer = summerNews(nextPlayer, state.currentClub);
  if (summer) nextPlayer = summer.player;
  const club = summer?.club || state.currentClub;

  // Everything the training screen needs, computed once. Both exit paths below use
  // it: the national-team detour returns to 'training' afterwards, and if these
  // weren't set here it would arrive carrying the previous season's points,
  // pre-filled allocation and OVR breakdown.
  const nextSeasonState = {
    player: nextPlayer,
    currentClub: club,
    season: null,
    match: null,
    stretch: null,
    trainingPoints: tp,
    // Opens pre-filled so the default action is one confirm tap, not 7-12 taps.
    trainingAllocation: suggestAllocation(nextPlayer, tp, club.tier),
    seasonMeta: { ovrStart, afterCurve, ageDecline, ovrAfterTraining: afterCurve, trainingGain: 0, srText, bonusText, bonus, news: summer?.text || null, before: standing(player) },
    cardResult: null,
    flags: { ...state.flags, blocksTransfer: false, forcedTransfer: false },
  };

  // National team call-up every 4 seasons (ages 21, 25, 29, 33). The player is
  // always Israeli, so the call-up is automatic; the role is decided by OVR.
  const nationalCallup = newAge > 17 && (newAge - 17) % 4 === 0;

  if (nationalCallup) {
    return {
      ...state,
      ...nextSeasonState,
      gamePhase: 'national_team',
      lastNationalTeam: null,
    };
  }

  return {
    ...state,
    ...nextSeasonState,
    gamePhase: 'training',
  };
}

function retire(state) {
  const score = legacyScore(state.player, state.careerTotals, state.seasonLog);
  const rank = legacyRank(score);
  return {
    ...state,
    gamePhase: 'retired',
    legacy: { score, rank, paths: legacyPaths(state.player, state.careerTotals, state.seasonLog) },
  };
}

export { initialState };