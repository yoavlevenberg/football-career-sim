// A career that is saved and loaded at every single step must end exactly like one that never was.
import { gameReducer as D, initialState } from '../src/game/reducer.js';
import { POSITIONS, setSeed, getSeed, rnd } from '../src/game/constants.js';
import { pack, unpack } from '../src/game/save.js';

function next(s) {
  const p = s.gamePhase;
  if (p === 'training') return { type: 'CONFIRM_TRAINING' };
  if (p === 'card') return s.cardResult ? { type: 'ADVANCE_CARD' } : { type: 'RESOLVE_CARD', optionIndex: Math.floor(rnd() * (s.cardsQueue[s.cardIndex].options?.length || 1)) };
  if (p === 'season_recap') return { type: 'FINISH_SEASON' };
  if (p === 'transfer') return { type: 'CHOOSE_TRANSFER', club: rnd() < 0.4 ? s.transferOffers[0] : null };
  if (p === 'national_team') return { type: 'PLAY_NATIONAL_TEAM' };
  if (p === 'national_team_recap') return { type: 'FINISH_NATIONAL_TEAM' };
  throw new Error(`stuck in ${p}`);
}

let largest = 0;
function career(seed, position, saving) {
  setSeed(seed);
  let s = D(initialState, { type: 'CREATE_PLAYER', name: 'T', position });
  s = D(s, { type: 'CHOOSE_CLUB', club: s.draftClubs[0] });
  for (let g = 0; s.gamePhase !== 'retired' && g < 600; g++) {
    if (saving) {
      const text = JSON.stringify(pack(s));
      largest = Math.max(largest, text.length);
      setSeed(1); // whatever was rolled in the meantime must not matter
      s = unpack(JSON.parse(text));
    }
    s = D(s, next(s));
  }
  return JSON.stringify([s, getSeed()]);
}

let wrong = 0;
for (let n = 0; n < 60; n++) {
  const position = POSITIONS[n % POSITIONS.length];
  if (career(1000 + n, position, true) !== career(1000 + n, position, false)) { wrong++; console.log(`career ${n} (${position}) changed after loading`); }
}
console.log(`60 careers, ${wrong} changed by saving. Largest save: ${Math.round(largest / 1024)} KB`);
if (wrong || largest > 400 * 1024) process.exit(1);
