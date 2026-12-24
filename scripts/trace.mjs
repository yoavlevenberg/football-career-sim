// Traces every club change and records WHY it happened. Written because raising
// the tier-1 rating bar was making tier-1 arrivals MORE common, which is only
// possible if some path bypasses the bar entirely.
import { gameReducer, initialState } from '../src/game/reducer.js';
import { POSITION_WEIGHTS, setSeed, rnd } from '../src/game/constants.js';
import { computeOVR, clutchChance, clubRatingBar, stretchFor, formBonus } from '../src/game/engine.js';
const D = (s, a) => gameReducer(s, a);
function sc(c, o, p, edge) {
  const w = POSITION_WEIGHTS[p.position];
  const v = (e, m = 1) => { let s = 0; for (const [k, x] of Object.entries(e || {})) {
    if (k === 'managerTrust') s += x * 0.9; else if (k === 'injuryRisk') s -= x * 0.45;
    else if (w[k] !== undefined) s += x * (2 + w[k] * 14); } return s * m; };
  if (c.type === 'clutch') { const q = clutchChance(c, o, p, edge) / 100; return v(o.reward, q) + v(o.failPenalty, 1 - q); }
  return v(o.effects);
}
setSeed(4242);
const reasons = {}, tier1Reasons = {}, violations = [];
for (let n = 0; n < 400; n++) {
  const pos = ['ST', 'RW', 'CAM', 'CDM', 'CB'][n % 5];
  let s = D(initialState, { type: 'CREATE_PLAYER', name: 'T', position: pos });
  s = D(s, { type: 'CHOOSE_CLUB', club: s.draftClubs[0] });
  let g = 0, prevClub = s.currentClub, viaTransfer = false;
  while (s.gamePhase !== 'retired' && g++ < 400) {
    if (s.gamePhase === 'training') s = D(s, { type: 'CONFIRM_TRAINING' });
    else if (s.gamePhase === 'card') {
      const c = s.cardsQueue[s.cardIndex];
      if (!c) { s = D(s, { type: 'ADVANCE_CARD' }); continue; }
      const nn = c.options ? c.options.length : 0; let i2 = 0;
      if (nn) { let bs = -1e9; c.options.forEach((o, i) => { const q = sc(c, o, s.player, s.match?.edge.value); if (q > bs) { bs = q; i2 = i; } }); }
      s = D(s, { type: 'RESOLVE_CARD', optionIndex: i2 }); s = D(s, { type: 'ADVANCE_CARD' });
    }
    else if (s.gamePhase === 'national_team') s = D(s, { type: 'PLAY_NATIONAL_TEAM' });
    else if (s.gamePhase === 'national_team_recap') s = D(s, { type: 'FINISH_NATIONAL_TEAM' });
    else if (s.gamePhase === 'season_recap') {
      const ls = s.lastSeason;
      const after = s.currentClub;
      if (after.tier !== prevClub.tier || after.name !== prevClub.name) {
        const why = ls?.promotionNote ? 'promotion' : ls?.relegationNote ? 'relegation' : viaTransfer ? 'transfer' : 'UNKNOWN';
        reasons[why] = (reasons[why] || 0) + 1;
        if (after.tier === 1) tier1Reasons[why] = (tier1Reasons[why] || 0) + 1;
        prevClub = after;
      }
      viaTransfer = false;
      s = D(s, { type: 'FINISH_SEASON' });
    }
    else if (s.gamePhase === 'transfer') {
      const ovr = computeOVR(s.player.abilities, s.player.position);
      const sr = s.lastSeason ? s.lastSeason.seasonRating : 6;
      for (const o of s.transferOffers) {
        if (o.tier >= 7) continue;
        const need = clubRatingBar(o) - stretchFor(o.tier) - formBonus(sr, o.tier);
        if (ovr < need - 0.001) violations.push(`${o.name} t${o.tier} bar ${clubRatingBar(o)} need ${need.toFixed(0)} ovr ${ovr.toFixed(0)}`);
      }
      const best = [...s.transferOffers].sort((a, b) => a.tier - b.tier)[0];
      const take = best && best.tier <= s.currentClub.tier;
      if (take) { viaTransfer = true; prevClub = s.currentClub; }
      s = D(s, { type: 'CHOOSE_TRANSFER', club: take ? best : null });
      if (take) prevClub = { ...prevClub, tier: 99 }; // force detection at next recap
    }
    else break;
  }
}
console.log('club changes by cause:', JSON.stringify(reasons));
console.log('arrivals at TIER 1 by cause:', JSON.stringify(tier1Reasons));
console.log('offers below the club bar:', violations.length);
violations.slice(0, 8).forEach(v => console.log('   ' + v));
