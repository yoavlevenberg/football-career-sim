// Dresses a player's photo in the club's colours. The pictures in public/players are
// cut-outs in a plain green kit, 300x640, feet at the bottom and the neck at the same height.
import { luminance } from '@/components/ui/kit';

export const W = 300, H = 640;
const GREEN = 134; // how bright the green shirt is where it is neither lit nor in shade
const NECK = [96, 175]; // the head keeps its width; from here down the body follows the weight
const FONT = '800 46px "Rubik Variable", Arial, sans-serif';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const photos = new Map(), dressed = new Map();
const photo = (face) => {
  if (!photos.has(face)) {
    photos.set(face, new Promise((done, fail) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => { photos.delete(face); fail(new Error(`no picture for player ${face}`)); };
      img.src = `${import.meta.env.BASE_URL}players/${face}.webp`;
    }));
  }
  return photos.get(face);
};

const blank = () => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  return [c, c.getContext('2d', { willReadFrequently: true })];
};

function dye(px, color) {
  const kit = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    if (!px[i + 3] || g <= r || g < b) continue; // skin, hair and white are never greenest
    const t = clamp(((g - Math.min(r, b)) / g - 0.12) / 0.4), shade = g / GREEN;
    // `t` is how much of the pixel is cloth; the rest is the white trim beside it.
    for (let k = 0; k < 3; k++) px[i + k] = t * (kit[k] * shade + 16 * shade) + (1 - t) * g;
  }
}

async function dress(face, color, number) {
  const key = [face, color, number].join();
  if (!dressed.has(key)) {
    const [img] = await Promise.all([photo(face), document.fonts.load(FONT, '10')]), [c, q] = blank();
    q.drawImage(img, 0, 0);
    const data = q.getImageData(0, 0, W, H);
    dye(data.data, color);
    q.putImageData(data, 0, 0);
    q.font = FONT; q.textAlign = 'center'; q.textBaseline = 'middle';
    q.fillStyle = luminance(color) > 0.42 ? '#16233a' : '#fff'; q.globalAlpha = 0.93;
    q.fillText(number, W / 2 + (face === 1 ? 3 : 0), 206);
    if (dressed.size > 40) dressed.delete(dressed.keys().next().value);
    dressed.set(key, c);
  }
  return dressed.get(key);
}

// How wide the body is, 1 for an ordinary build.
const girth = ({ height, weight }) => clamp(1 + (weight / (height / 100) ** 2 - 23) * 0.022, 0.88, 1.15);

export async function wholeBody({ face = 1, number, height, weight }, color) {
  const from = await dress(face, color, number), [c, q] = blank(), wide = girth({ height, weight });
  for (let y = 0; y < H; y++) {
    const t = clamp((y - NECK[0]) / (NECK[1] - NECK[0])), w = W * (1 + (wide - 1) * t * t * (3 - 2 * t));
    q.drawImage(from, 0, y, W, 1, (W - w) / 2, y, w, 1);
  }
  return c;
}

export async function bust({ face = 1 }, color) {
  const from = await dress(face, color, ''), c = document.createElement('canvas');
  c.width = c.height = 190;
  c.getContext('2d').drawImage(from, W / 2 - 95, 4, 190, 190, 0, 0, 190, 190);
  return c;
}
