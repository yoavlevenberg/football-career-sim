// Every accent on the screen comes from the club's one colour in the data.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export const luminance = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

function toHsl(hex) {
  const [r, g, b] = rgb(hex);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0, l];
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}

function fromHsl(h, s, l) {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function kitOf(color = '#c9252d') {
  const [h, s, l] = toHsl(color);
  const plain = s < 0.12; // black, white and grey clubs
  const hi = fromHsl(h, plain ? 0.12 : Math.max(s, 0.6), Math.min(0.78, Math.max(l, 0.68)));
  const light = luminance(color) > 0.42;
  return {
    shirt: color,
    shirt2: fromHsl(h, s, light ? l * 0.82 : l * 0.55),
    glow: plain ? '#3a4a60' : fromHsl(h, s, Math.min(l, 0.32)),
    deep: plain ? '#1c2838' : fromHsl(h, s, Math.min(l * 0.55, 0.17)),
    hi,
    hi2: fromHsl(h, plain ? 0.1 : Math.max(s, 0.55), 0.58),
    trim: light ? '#16233a' : '#ffffff',
  };
}

const near = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) < 0.5;

// The away side changes when the shirts would clash.
export const awayShirt = (home, away) => (near(home, away) ? (near(home, '#f1f4f8') ? '#1d2c46' : '#f1f4f8') : away);

// What the player wears at home: the shirt's colour and, for a striped one, its second colour.
export const homeShirt = (club) => {
  const [color, stripe] = club.kitPattern?.colors || [club.color];
  return { color, stripe };
};
