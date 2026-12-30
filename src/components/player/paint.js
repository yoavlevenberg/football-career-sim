// Dresses a player's photo in the club's colours. The pictures in public/players are
// cut-outs in a plain green kit, 300x640, feet at the bottom and the neck at the same height.
import { luminance } from '@/components/ui/kit';

export const W = 300, H = 640;
// Celebrating (joy) and disappointed (sad) pictures: the same scale, with room for the arms.
export const POSE_W = 520, POSE_H = 700;
const CHEST = 434; // how far the shirt number is above the boots
const GREEN = 134; // how bright the green shirt is where it is neither lit nor in shade
const NECK = [96, 175]; // the head keeps its width; from here down the body follows the weight
const FONT = '800 46px "Rubik Variable", Arial, sans-serif';
// Without the font the number is drawn in Arial; the photo must not be lost with it.
const numberFont = () => document.fonts.load(FONT, '10').catch(() => {});
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const photos = new Map(), dressed = new Map();
const photo = (name, folder = 'players') => {
  if (!photos.has(name)) {
    photos.set(name, new Promise((done, fail) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => { photos.delete(name); fail(new Error(`no picture ${folder}/${name}`)); };
      img.src = `${import.meta.env.BASE_URL}${folder}/${name}.webp`;
    }));
  }
  return photos.get(name);
};

const blank = (w = W, h = H) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
};

const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));

// `stripe` is a second colour, in upright bands across a picture `width` wide.
function dye(px, color, stripe, width = W) {
  const plain = rgb(color), band = stripe && rgb(stripe);
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    if (!px[i + 3] || g <= r || g < b) continue; // skin, hair and white are never greenest
    const kit = band && Math.floor(((i / 4) % width) / 25) % 2 ? band : plain;
    const t = clamp(((g - Math.min(r, b)) / g - 0.12) / 0.4), shade = g / GREEN;
    // `t` is how much of the pixel is cloth; the rest is the white trim beside it.
    for (let k = 0; k < 3; k++) px[i + k] = t * (kit[k] * shade + 16 * shade) + (1 - t) * g;
  }
}

function print(q, number, color, x, y, stripe) {
  q.font = FONT; q.textAlign = 'center'; q.textBaseline = 'middle';
  q.fillStyle = !stripe && luminance(color) > 0.42 ? '#16233a' : '#fff'; q.globalAlpha = 0.93;
  if (stripe) { q.lineWidth = 9; q.lineJoin = 'round'; q.strokeStyle = '#0b1522'; q.strokeText(number, x, y); } // readable on both colours
  q.fillText(number, x, y);
}

async function dress(face, color, number, stripe) {
  const key = [face, color, number, stripe].join();
  if (!dressed.has(key)) {
    const [img] = await Promise.all([photo(face), numberFont()]), [c, q] = blank();
    q.drawImage(img, 0, 0);
    const data = q.getImageData(0, 0, W, H);
    dye(data.data, color, stripe);
    q.putImageData(data, 0, 0);
    print(q, number, color, W / 2 + (face === 1 ? 3 : 0), 206, stripe);
    if (dressed.size > 40) dressed.delete(dressed.keys().next().value);
    dressed.set(key, c);
  }
  return dressed.get(key);
}

// The middle of the shirt just below the chest, where no sleeve can pull it aside.
function shirtMiddle({ data }) {
  let sum = 0, n = 0;
  for (let y = POSE_H - CHEST + 50; y < POSE_H - CHEST + 80; y++) {
    for (let x = 0; x < POSE_W; x++) {
      const i = (y * POSE_W + x) * 4;
      if (data[i + 3] > 200 && data[i + 1] > data[i] * 1.4) { sum += x; n++; }
    }
  }
  return n ? sum / n : POSE_W / 2;
}

// Fetched early, so the picture is there when the moment comes.
export const preload = ({ face = 1 }) => [`joy/${face}`, `sad/${face}`, `joy/${HEADS[face]?.from ?? face}`].forEach((name) => { photo(name).catch(() => {}); });

export async function posed({ face = 1, number, height, weight }, color, pose, stripe) {
  const [img] = await Promise.all([photo(`${pose}/${face}`), numberFont()]), [from, q] = blank(POSE_W, POSE_H);
  q.drawImage(img, 0, 0);
  const data = q.getImageData(0, 0, POSE_W, POSE_H), middle = shirtMiddle(data);
  dye(data.data, color, stripe, POSE_W);
  q.putImageData(data, 0, 0);
  print(q, number, color, middle, POSE_H - CHEST, stripe);
  const [c, out] = blank(POSE_W, POSE_H), w = POSE_W * (1 + (girth({ height, weight }) - 1) * 0.5);
  out.drawImage(from, (POSE_W - w) / 2, 0, w, POSE_H);
  return c;
}

// Lifting a trophy: where the raised hand and its shoulder are in each celebrating picture,
// and where the arm is cut from the body so that it can swing. In some pictures no hand is
// up, so those players get the body of another (`from`), joined at the collar.
const ARMS = {
  1: { hand: [143, 82], shoulder: [186, 196], cut: 192, collar: [262, 199] },
  2: { hand: [210, 47], shoulder: [222, 190], cut: 224 },
  4: { hand: [160, 72], shoulder: [214, 190], cut: 214, collar: [267, 194] },
  5: { hand: [164, 65], shoulder: [192, 186], cut: 196 },
  9: { hand: [164, 146], shoulder: [200, 226], cut: 204 },
  10: { hand: [353, 51], shoulder: [330, 184], cut: 328, right: true },
  12: { hand: [142, 113], shoulder: [180, 212], cut: 186 },
};
const HEADS = { 3: { from: 1, collar: [261, 194] }, 6: { from: 1, collar: [261, 198] }, 7: { from: 4, collar: [261, 192] }, 8: { from: 1, collar: [261, 195] }, 11: { from: 1, collar: [260, 195] } };
export const armOf = (face = 1) => ARMS[HEADS[face]?.from ?? face];

// Two pictures of the same size: the body without the raised arm, and the arm alone.
export async function lifting({ face = 1, number }, color, stripe) {
  const swap = HEADS[face], arm = armOf(face);
  const [img, head] = await Promise.all([photo(`joy/${swap?.from ?? face}`), swap && photo(`joy/${face}`), numberFont()]);
  const [whole, q] = blank(POSE_W, POSE_H);
  q.drawImage(img, 0, 0);
  if (swap) {
    const [x, y] = arm.collar;
    q.clearRect(x - 52, 0, 104, y - 28);
    q.save(); q.beginPath();
    q.rect(x - 52, 0, 104, y - 25); q.ellipse(x, y - 27, 34, 29, 0, 0, Math.PI * 2);
    q.clip(); q.drawImage(head, x - swap.collar[0], y - swap.collar[1]); q.restore();
  }
  const data = q.getImageData(0, 0, POSE_W, POSE_H), middle = shirtMiddle(data);
  dye(data.data, color, stripe, POSE_W);
  q.putImageData(data, 0, 0);
  print(q, number, color, middle, POSE_H - CHEST, stripe);
  const [limb, a] = blank(POSE_W, POSE_H), low = arm.shoulder[1] + 40;
  const side = (x, top, bottom) => (arm.right ? [x, top, POSE_W - x, bottom - top] : [0, top, x, bottom - top]);
  const out = arm.right ? 1 : -1, fist = arm.hand[0] - out * 32; // up there the fist may reach past the cut
  a.beginPath(); a.rect(...side(fist, 0, 100)); a.rect(...side(arm.cut, 100, low)); a.clip(); a.drawImage(whole, 0, 0);
  q.clearRect(...side(fist, 0, 100));
  q.clearRect(...side(arm.cut + out * 8, 100, low)); // the two overlap a little, so no gap shows
  return [whole, limb];
}

// A photo of a place, with its green shirts in the club's colour when one is given.
export async function sceneIn(place, color) {
  const img = await photo(place, 'scenes');
  if (!color) return img;
  const [c, q] = blank(img.width, img.height);
  q.drawImage(img, 0, 0);
  const data = q.getImageData(0, 0, c.width, c.height);
  dye(data.data, color);
  q.putImageData(data, 0, 0);
  return c;
}

// How wide the body is, 1 for an ordinary build.
const girth = ({ height, weight }) => clamp(1 + (weight / (height / 100) ** 2 - 23) * 0.022, 0.88, 1.15);

export async function wholeBody({ face = 1, number, height, weight }, color, stripe) {
  const from = await dress(face, color, number, stripe), [c, q] = blank(), wide = girth({ height, weight });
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

// From the waist up, to show off the shirt.
export const WAIST_H = 330;
export async function waistUp(look, color, stripe) {
  const [c, q] = blank(W, WAIST_H);
  q.drawImage(await wholeBody(look, color, stripe), 0, 0);
  return c;
}
