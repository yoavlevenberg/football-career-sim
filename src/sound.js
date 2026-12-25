// The sounds of a match: a crowd, the ball and the referee's whistle. Only big moments make a
// sound. The crowd is a short recording that loops; the rest is made on the spot.
const KEY = 'career-sim:sound';
let ctx = null, crowd = null, on = true;
try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* storage is blocked */ }

const listeners = new Set();
export const soundOn = () => on;
export const onSound = (f) => { listeners.add(f); return () => listeners.delete(f); };
export function setSound(value) {
  on = value;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage is blocked */ }
  if (on) wake(); else hush();
  listeners.forEach((f) => f());
}

// Browsers allow sound only after a click, so this runs on every one of them (see App.jsx).
export function wake() {
  if (!on) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!ctx) {
    ctx = new Audio();
    fetch(`${import.meta.env.BASE_URL}sounds/crowd.wav`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((buffer) => {
      const source = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), level = ctx.createGain();
      source.buffer = buffer; source.loop = true;
      tone.type = 'lowpass'; tone.frequency.value = 900; level.gain.value = 0;
      source.connect(tone).connect(level).connect(ctx.destination);
      source.start();
      crowd = { tone: tone.frequency, level: level.gain };
    }).catch(() => {}); // no crowd, the game goes on
    document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
  }
  if (ctx.state !== 'running') ctx.resume();
}

const ready = () => on && ctx?.state === 'running';

// Moves the crowd to a loudness and brightness, `after` seconds from now, over `time`.
function swell(level, tone, time, after = 0) {
  const at = ctx.currentTime + after;
  crowd.level.setTargetAtTime(level, at, time / 3);
  crowd.tone.setTargetAtTime(tone, at, time / 3);
}
const still = () => [crowd.level, crowd.tone].forEach((p) => { const v = p.value; p.cancelScheduledValues(ctx.currentTime); p.setValueAtTime(v, ctx.currentTime); });

export function hush() { if (ctx && crowd) { still(); swell(0, 900, 0.9); } }
export function murmur() { if (ready() && crowd) { still(); swell(0.07, 1100, 0.8); } }
export function cheer(seconds = 2.6) { if (ready() && crowd) { still(); swell(0.34, 6000, 0.25); swell(0.07, 1300, 1.8, seconds); } }
export function sigh() { if (ready() && crowd) { still(); swell(0.13, 650, 0.2); swell(0.04, 700, 1.4, 0.8); } }

export function kick(after = 0) {
  if (!ready()) return;
  const at = ctx.currentTime + after, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(170, at); o.frequency.exponentialRampToValueAtTime(48, at + 0.11);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.32, at + 0.004); g.gain.exponentialRampToValueAtTime(0.001, at + 0.17);
  o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 0.2);
}

// Two close tones and a fast flutter: the pea in the whistle.
export function whistle() {
  if (!ready()) return;
  const at = ctx.currentTime, g = ctx.createGain(), flutter = ctx.createOscillator(), depth = ctx.createGain();
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.035, at + 0.02); g.gain.setValueAtTime(0.035, at + 0.3); g.gain.linearRampToValueAtTime(0, at + 0.38);
  flutter.frequency.value = 38; depth.gain.value = 90; flutter.connect(depth);
  const tones = [2350, 2480].map((hz) => { const o = ctx.createOscillator(); o.frequency.value = hz; depth.connect(o.frequency); o.connect(g); return o; });
  g.connect(ctx.destination);
  [flutter, ...tones].forEach((o) => { o.start(at); o.stop(at + 0.4); });
}
