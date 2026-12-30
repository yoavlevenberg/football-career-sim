// Draws the career summary as one picture, ready to send to friends.
import { bust } from '@/components/player/paint';
import { kitOf } from '@/components/ui/kit';

const W = 1080, H = 1350, MID = W / 2;
const load = (src) => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });
const initials = (name) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

export async function shareCard({ avatar, name, about, rank, score, totals, clubs, honours, color }) {
  const face = (weight, size) => `${weight} ${size}px "Rubik Variable", Arial, sans-serif`;
  const [ground, head] = await Promise.all([
    load(`${import.meta.env.BASE_URL}scenes/stadium.webp`).catch(() => null), bust(avatar, color).catch(() => null),
    ...[800, 500].map((weight) => document.fonts.load(face(weight, 40), 'א1').catch(() => {})), // Arial will do
  ]);
  const c = document.createElement('canvas'), q = c.getContext('2d'), kit = kitOf(color);
  c.width = W; c.height = H;
  q.fillStyle = '#0b1522'; q.fillRect(0, 0, W, H);
  if (ground) { q.globalAlpha = 0.75; q.drawImage(ground, 0, -230, W, (W * ground.height) / ground.width); q.globalAlpha = 1; }
  const shade = q.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, `${kit.glow}66`); shade.addColorStop(0.36, 'rgba(11,21,34,.55)'); shade.addColorStop(0.5, 'rgba(11,21,34,.95)'); shade.addColorStop(1, '#0b1522');
  q.fillStyle = shade; q.fillRect(0, 0, W, H);

  q.direction = 'rtl'; q.textAlign = 'center'; q.textBaseline = 'alphabetic';
  const text = (value, x, y, weight, size, fill, room = W - 120) => {
    q.font = face(weight, size);
    const wide = q.measureText(value).width;
    if (wide > room) q.font = face(weight, Math.floor((size * room) / wide));
    q.fillStyle = fill; q.fillText(value, x, y);
  };

  if (head) {
    // The picture ends at the shoulders, so it fades out instead of being cut.
    const soft = document.createElement('canvas'), s = soft.getContext('2d');
    soft.width = soft.height = 440;
    s.drawImage(head, 0, 0, 440, 440);
    s.globalCompositeOperation = 'destination-in';
    const fade = s.createLinearGradient(0, 300, 0, 440); fade.addColorStop(0, '#000'); fade.addColorStop(1, 'transparent');
    s.fillStyle = fade; s.fillRect(0, 0, 440, 440);
    q.drawImage(soft, MID - 220, 60);
  }
  text(name, MID, 580, 800, 108, '#fff');
  text(about, MID, 640, 500, 36, '#dfe8f2');

  q.font = face(800, 50);
  const pill = Math.max(420, q.measureText(rank).width + 110);
  q.fillStyle = '#ffd25a'; q.beginPath(); q.roundRect(MID - pill / 2, 676, pill, 132, 40); q.fill();
  text(rank, MID, 738, 800, 50, '#241a00'); text(`ציון קריירה ${score} מתוך 100`, MID, 784, 500, 30, '#4a3800');

  totals.forEach(([label, value], i) => {
    const x = W - 60 - ((W - 120) / totals.length) * (i + 0.5);
    text(String(value), x, 920, 800, 84, i === totals.length - 1 ? '#ffd25a' : '#fff', 220); text(label, x, 964, 500, 32, '#a9b8cb', 220);
  });

  const shown = clubs.slice(0, 5), step = Math.min(210, (W - 100) / shown.length);
  shown.forEach((club, i) => {
    const x = MID + ((shown.length - 1) / 2 - i) * step;
    q.fillStyle = club.color; q.beginPath(); q.arc(x, 1060, 44, 0, 7); q.fill();
    q.lineWidth = 4; q.strokeStyle = 'rgba(255,255,255,.55)'; q.stroke();
    q.lineWidth = 6; q.strokeStyle = 'rgba(0,0,0,.45)'; q.lineJoin = 'round'; q.font = face(800, 34); q.strokeText(initials(club.name), x, 1072);
    text(initials(club.name), x, 1072, 800, 34, '#fff'); text(club.name, x, 1140, 500, 28, '#dfe8f2', step - 16);
  });

  if (honours) text(honours, MID, 1215, 700, 36, '#ffd25a');
  text('קריירה: סימולטור כדורגל', MID, 1284, 700, 30, '#fff');
  q.direction = 'ltr'; text(`${location.host}${location.pathname}`.replace(/\/$/, ''), MID, 1322, 500, 26, '#a9b8cb');
  return new Promise((done, fail) => { c.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/jpeg', 0.9); });
}

// On a phone this opens the usual share menu; on a computer the picture is downloaded.
export async function send(blob, name) {
  const file = new File([blob], 'career.jpg', { type: blob.type });
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `הקריירה של ${name}` }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
