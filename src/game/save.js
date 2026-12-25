// Keeps the career in the browser, so closing the page never loses it, and the summaries of
// the last careers. The random seed is saved too: reloading can't be used to roll again.
import { getSeed, setSeed } from './constants.js';

const NOW = 'career-sim:now', PAST = 'career-sim:past';
const VERSION = 1; // raise it when an older saved career can no longer be played
const KEEP = 8;

// Storage can be full or blocked (private browsing); the game then simply plays without it.
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

export const pack = (state) => ({ version: VERSION, seed: getSeed(), state });
export function unpack(saved) { setSeed(saved.seed); return saved.state; }

export const saveCareer = (state) => write(NOW, pack(state));
export function savedCareer() {
  const saved = read(NOW);
  return saved?.version === VERSION && saved.state?.player ? saved : null;
}

export function pastCareers() {
  const past = read(PAST);
  return Array.isArray(past) ? past.filter((c) => c?.version === VERSION) : [];
}

// The career is over: only what its summary shows is kept.
export function finishCareer({ player, currentClub, seasonLog, careerTotals, legacy, keyMoments }) {
  const done = { version: VERSION, id: Date.now(), player, currentClub, seasonLog, careerTotals, legacy, keyMoments };
  if (write(PAST, [done, ...pastCareers()].slice(0, KEEP))) { try { localStorage.removeItem(NOW); } catch { /* nothing to remove */ } }
}
