// The shapes of a footballer 1.80 m tall, facing +z with his feet on y = 0.
// `w` is how heavy the build is: -1 slim, 0 average, 1 and up heavy.
import { clamp, cut, egg, join, limb, mesh, mix, step } from './solid';

const { abs, max, min, sin } = Math;
export const buildOf = (cm, kg) => clamp((kg / (cm / 100) ** 2 - 22.8) / 5, -1, 1.3);

// |x| without the crease a mirrored shape gets down its middle.
const soft = (x, r = 0.007) => Math.sqrt(x * x + r * r);
const NECK = [[0, 1.45, -0.02], [0, 1.58, -0.012]];
const SHOULDER = [0.172, 1.424, -0.008], ELBOW = [0.262, 1.175, -0.03], WRIST = [0.296, 0.945, 0.035];

// ---------- Head ----------
const neck = (x, y, z, w) => limb(x, y, z, NECK[0], NECK[1], 0.058 + w * 0.006, 0.05 + w * 0.006);
const skull = (x, y, z) => egg(x, y, z, 0, 1.704, -0.012, 0.078, 0.096, 0.099);
function faceless(x, y, z, w) {
  const ax = abs(x);
  let d = skull(x, y, z);
  d = join(d, limb(soft(x), y, z, [0.018, 1.66, 0.03], [0.013, 1.59, 0.06], 0.056 + w * 0.003, 0.027 + w * 0.004), 0.05); // jaw and chin
  d = join(d, limb(ax, y, z, [0.054, 1.655, -0.004], [0.04, 1.604, 0.034], 0.021 + w * 0.003, 0.021 + w * 0.005), 0.04);
  return join(d, egg(ax, y, z, 0.043, 1.657, 0.05, 0.025 + w * 0.003, 0.018, 0.026), 0.03); // cheekbone
}
// A hint of a smile: the corners sit higher.
const lips = (x, y0, z) => { const ax = abs(x), y = y0 - ax * ax * 9; return min(egg(ax, y, z, 0.0085, 1.6295, 0.0865, 0.017, 0.0046, 0.0085), egg(x, y, z, 0, 1.6205, 0.0855, 0.0195, 0.0058, 0.0085)); };
function head(x, y, z, w) {
  const ax = abs(x);
  let d = faceless(x, y, z, w);
  d = join(d, limb(ax, y, z, [0.012, 1.709, 0.083], [0.047, 1.71, 0.064], 0.0085, 0.008), 0.018); // brow
  d = cut(d, -egg(ax, y, z, 0.032, 1.688, 0.1, 0.022, 0.014, 0.02), 0.014); // eye socket
  d = join(d, Math.hypot(ax - EYE[0], y - EYE[1], z - EYE[2]) - 0.0148, 0.006); // lids, open in an almond
  d = cut(d, -egg(ax, y + (ax - EYE[0]) * -0.12, z, EYE[0], EYE[1], 0.092, 0.0142, 0.0066, 0.02), 0.0015);
  d = join(d, limb(x, y, z, [0, 1.698, 0.084], [0, 1.657, 0.103], 0.0075, 0.0115), 0.014); // nose
  d = join(d, egg(ax, y, z, 0.0125, 1.653, 0.092, 0.0085, 0.0075, 0.011), 0.008);
  d = join(d, lips(x, y, z), 0.005);
  d = join(d, cut(egg(ax, y, z, 0.086, 1.678, -0.012, 0.012, 0.031, 0.02), -egg(ax, y, z, 0.098, 1.68, -0.006, 0.009, 0.019, 0.011), 0.006), 0.006); // ear
  return join(d, neck(x, y, z, w), 0.028);
}

export const EYE = [0.0315, 1.688, 0.0712];
const BOX = [[-0.108, 1.44, -0.13], [0.108, 1.82, 0.13]];
export const headGeo = (w) => mesh((x, y, z) => head(x, y, z, w), BOX[0], BOX[1], 0.0031, true);

// 0-1 per vertex: how much of the lips and of the shaved beard colours the skin.
export const lipsAt = (x, y, z) => (z < 0.07 ? 0 : 1 - step(0, 0.003, lips(x, y, z)));
// Below this line, from the ear down round the mouth, a beard grows.
const beardLine = (x, z) => mix(1.672, 1.644, step(0.02, 0.075, z)) - 0.012 * step(0.02, 0.05, abs(x)) * step(0.05, 0.08, z);
export const beardAt = (x, y, z) => step(-0.006, 0.006, beardLine(x, z) - y) * step(1.565, 1.59, y) * step(-0.012, 0.006, z);
export const scalpAt = (x, y, z) => 1 - step(-0.004, 0.006, hairline(x, y, z, 1.606));

// Negative where hair grows: over the forehead, in front of the ears and down to the nape.
function hairline(x, y, z, nape) {
  const temple = 0.012 * step(0.03, 0.062, abs(x));
  return join(join(1.75 + temple - y - 0.02 * step(0.07, 0.03, z), max(z - 0.03 + 0.16 * max(0, 1.72 - y), 1.668 - y), 0.02), max(z + 0.03, nape - y), 0.02);
}
const curls = (count, spread, size) => Array.from({ length: count }, (_, i) => {
  const t = (i + 0.5) / count, a = i * 2.39996, up = 1 - t * 1.32, r = Math.sqrt(max(0, 1 - up * up));
  return [sin(a) * r * 0.081 * spread, 1.704 + up * 0.096 * spread, -0.012 + Math.cos(a) * r * 0.099 * spread, size * (0.85 + 0.3 * ((i * 7) % 5) / 4)];
}).filter(([x, y, z]) => hairline(x, y, z, 1.62) < 0.004);

const HAIR = {
  buzz: (x, y, z, d) => cut(d - 0.0035, hairline(x, y, z, 1.606), 0.004),
  short(x, y, z, d) {
    const top = step(1.735, 1.785, y), front = step(-0.02, 0.09, z);
    const lay = 0.0022 * sin(x * 210 + sin(z * 60) * 1.6) * top;
    return cut(d - (0.0045 + top * (0.012 + front * 0.009) + lay), hairline(x, y, z, 1.612), 0.008);
  },
  side(x, y, z, d) {
    const top = step(1.73, 1.775, y), over = step(-0.034, 0.02, x), part = 1 - step(0.002, 0.007, abs(x + 0.036));
    const lay = 0.0018 * sin(z * 170 + x * 60) * top;
    return cut(d - (0.006 + top * (0.01 + over * 0.016 * step(-0.07, 0.07, z)) + lay - part * top * 0.011), hairline(x, y, z, 1.61), 0.008);
  },
  mohawk(x, y, z, d) {
    const crest = (1 - step(0.012, 0.026, abs(x))) * step(1.70, 1.76, y + max(0, -z) * 0.7);
    return cut(d - (0.003 + crest * (0.034 + 0.005 * sin(z * 190))), hairline(x, y, z, 1.612), 0.005);
  },
  long(x, y, z, d) {
    const top = step(1.72, 1.78, y), part = 1 - step(0.002, 0.008, abs(x)), lay = 0.0018 * sin(abs(x) * 230 + y * 24);
    const cap = cut(d - (0.012 + top * 0.007 + lay - part * top * 0.009), hairline(x, y, z, 1.6), 0.008);
    const ax = abs(x), fall = join(limb(ax, y, z, [0.062, 1.70, -0.022], [0.075, 1.5, -0.012], 0.034, 0.02), limb(ax, y, z, [0.02, 1.68, -0.075], [0.03, 1.47, -0.078], 0.04, 0.026), 0.04) + lay;
    return join(cap, fall, 0.02);
  },
  bun(x, y, z, d) {
    const lay = 0.0014 * sin(x * 260);
    const cap = cut(d - (0.0065 + lay), hairline(x, y, z, 1.612), 0.006);
    return join(cap, egg(x, y, z, 0, 1.772, -0.105, 0.036, 0.034, 0.033) + 0.0016 * sin(y * 260 + x * 90), 0.012);
  },
};
function inBalls(list, k) {
  const v = new Float32Array(list.flat());
  return (x, y, z) => {
    let d = 1, near = 9;
    for (let i = 0; i < v.length; i += 4) {
      const a = x - v[i], b = y - v[i + 1], c = z - v[i + 2], q = a * a + b * b + c * c;
      if (q < near) near = q;
      if (q < 0.003) d = join(d, Math.sqrt(q) - v[i + 3], k);
    }
    return d < 1 ? d : Math.sqrt(near) - 0.02;
  };
}
export function hairGeo(style, w) {
  if (style === 'curly' || style === 'afro') {
    const big = style === 'afro', balls = inBalls(big ? curls(150, 1.38, 0.021) : curls(120, 1.1, 0.0155), 0.008);
    const base = (x, y, z) => cut(faceless(x, y, z, w) - (big ? 0.03 : 0.008), hairline(x, y, z, 1.61), 0.01);
    return mesh((x, y, z) => join(base(x, y, z), balls(x, y, z), 0.008), [-0.17, 1.56, -0.19], [0.17, 1.9, 0.17], 0.0055);
  }
  const f = HAIR[style];
  return f ? mesh((x, y, z) => f(x, y, z, faceless(x, y, z, w)), [-0.13, 1.42, -0.17], [0.13, 1.87, 0.15], 0.0045) : null;
}

const mouthGap = (x, y, z) => egg(x, y, z, 0, 1.6255, 0.09, 0.026, 0.0115, 0.03);
const mustache = (x, y, z) => limb(abs(x), y, z, [0.002, 1.6405, 0.0935], [0.0235, 1.632, 0.0805], 0.0058, 0.0035);
const BEARD = {
  mustache,
  goatee: (x, y, z, w) => join(mustache(x, y, z), cut(cut(faceless(x, y, z, w) - 0.0075, egg(x, y, z, 0, 1.594, 0.09, 0.027, 0.034, 0.05), 0.008), -mouthGap(x, y, z), 0.003), 0.004),
  full: (x, y, z, w) => join(mustache(x, y, z), cut(cut(faceless(x, y, z, w) - 0.0085 - 0.004 * step(1.62, 1.585, y), max(y - beardLine(x, z), 0.002 - z, 1.555 - y), 0.006), -mouthGap(x, y, z), 0.003), 0.004),
};
export const beardGeo = (style, w) => BEARD[style] ? mesh((x, y, z) => BEARD[style](x, y, z, w), [-0.1, 1.545, -0.01], [0.1, 1.69, 0.12], 0.0038) : null;

// ---------- Body, for the left half; the right one mirrors it ----------
const bulk = (w) => 1 + w * (w > 0 ? 0.17 : 0.14);
function hand(x, y, z) {
  let d = egg(x, y, z, 0.302, 0.892, 0.05, 0.017, 0.047, 0.036);
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) * 0.0175, l = [0.9, 1, 0.96, 0.78][i];
    const k = [0.302, 0.862, 0.05 + s], m = [0.3, 0.862 - 0.036 * l, 0.056 + s * 0.95];
    d = join(d, limb(x, y, z, k, m, 0.0098, 0.009), 0.007);
    d = join(d, limb(x, y, z, m, [0.287, 0.862 - 0.068 * l, 0.058 + s * 0.85], 0.009, 0.0075), 0.004);
  }
  return join(d, join(limb(x, y, z, [0.296, 0.912, 0.074], [0.286, 0.88, 0.098], 0.013, 0.01), limb(x, y, z, [0.286, 0.88, 0.098], [0.278, 0.852, 0.1], 0.01, 0.0082), 0.004), 0.014);
}
export const limbsGeo = (w) => {
  const b = bulk(w);
  return mesh((x0, y, z) => {
    const x = abs(x0);
    if (y < 0.74) return legs(x, y, z, b);
    let d = limb(x, y, z, SHOULDER, ELBOW, 0.05 * b, 0.039 * b);
    d = join(d, limb(x, y, z, ELBOW, WRIST, 0.037 * b, 0.0255), 0.03);
    d = join(d, limb(x, y, z, [0.268, 1.13, -0.018], [0.285, 1.04, 0.01], 0.041 * b, 0.031 * b), 0.03);
    if (y < 1) d = join(d, hand(x, y, z), 0.02);
    return y > 0.84 ? d : min(d, legs(x, y, z, b));
  }, [-0.37, 0.36, -0.13], [0.37, 1.5, 0.16], 0.0078, true);
};
function legs(x, y, z, b) {
  const leg = limb(x, y, z, [0.105, 0.72, 0.004], [0.112, 0.5, 0.012], 0.082 * b, 0.055 * b);
  const low = limb(x, y, z, [0.112, 0.5, 0.008], [0.118, 0.36, -0.006], 0.053 * b, 0.05 * b);
  return join(join(leg, low, 0.03), egg(x, y, z, 0.112, 0.505, 0.05, 0.03, 0.036, 0.02), 0.03);
}

// `over` pushes the openings outwards, for the trim that covers their edges.
function shirt(x0, y, z, w, over = 0) {
  const x = abs(x0), mid = soft(x0, 0.03), b = bulk(w), r = b * 1.02;
  let d = egg(x, y, z, 0, 1.315, 0.002, 0.176 * r, 0.2, 0.112 * r);
  d = join(d, limb(x, y, z, [0, 1.446, -0.016], SHOULDER, 0.062, 0.057 * b), 0.07);
  d = join(d, limb(mid, y, z, [0.032, 1.16, 0], [0.052, 0.86, 0], 0.1 * r, 0.108 * r), 0.1);
  if (w > 0) d = join(d, egg(x, y, z, 0, 1.09, 0.035, 0.135 + 0.03 * w, 0.14, 0.085 + 0.05 * w), 0.09);
  d = join(d, egg(mid, y, z, 0.075, 1.36, 0.075, 0.07, 0.05, 0.034), 0.05);
  // Cloth hangs in soft folds, more of them low down and under the arm.
  const low = step(1.3, 0.95, y);
  d += 0.0035 * low * sin(x0 * 62 + y * 17 + sin(y * 23) * 1.2) * sin(y * 21 + z * 18 + x0 * 9);
  const sleeve = limb(x, y, z, SHOULDER, [0.246, 1.225, -0.027], 0.063 * b, 0.066 * b) + 0.002 * sin(y * 70 + z * 50);
  d = join(d, cut(sleeve, cuff(x, y, z) - over, 0.004), 0.045);
  d = cut(d, 0.868 + 0.005 * sin(x0 * 20) - y, 0.008);
  return cut(d, -collar(x, y, z, w) - over, 0.004);
}
// Distance past the end of the sleeve, and from the opening for the neck.
const cuff = (x, y, z) => ((x - 0.24) * 0.3 + (y - 1.247) * -0.95 + (z + 0.02) * -0.08);
const collar = (x, y, z, w) => limb(x, y, z, [0, 1.47, 0.012], [0, 1.62, -0.01], 0.069 + w * 0.006, 0.075);
// The collar and the cuffs, a hair's breadth over the shirt.
export const trimGeo = (w) => mesh((x, y, z) => {
  const d = shirt(x, y, z, w, 0.003) - 0.004;
  return min(cut(d, max(collar(x, y, z, w) - 0.014, 1.4 - y), 0.003), cut(d, max(-cuff(abs(x), y, z) - 0.016, 0.19 - abs(x), y - 1.4), 0.003));
}, [-0.37, 1.18, -0.13], [0.37, 1.54, 0.13], 0.0062);
export const shirtGeo = (w) => mesh((x, y, z) => shirt(x, y, z, w), [-0.37, 0.845, -0.2], [0.37, 1.54, 0.25], 0.009);

export const shortsGeo = (w) => {
  const b = bulk(w);
  return mesh((x0, y, z) => {
    const x = abs(x0), fold = 0.003 * sin(x0 * 55 + y * 12) * sin(y * 26 + z * 20);
    let d = egg(x, y, z, 0, 0.93, -0.004, 0.155 * b, 0.13, 0.112 * b);
    d = join(d, limb(x, y, z, [0.085, 0.87, 0], [0.118, 0.59, 0.006], 0.098 * b, 0.103 * b), 0.035);
    return cut(d + fold + 0.026 * step(0.85, 0.91, y), 0.598 + (0.11 - x) * 0.12 - y, 0.007);
  }, [-0.28, 0.56, -0.18], [0.28, 1.07, 0.18], 0.0095);
};
export const socksGeo = (w) => {
  const b = bulk(w);
  return mesh((x0, y, z) => {
    const x = abs(x0);
    let d = limb(x, y, z, [0.113, 0.46, 0], [0.128, 0.09, -0.012], 0.06 * b, 0.037);
    d = join(d, egg(x, y, z, 0.12, 0.335, -0.025, 0.05 * b, 0.105, 0.046 * b), 0.04);
    const roll = 0.004 * step(0.418, 0.428, y);
    return cut(d - roll, y - 0.452, 0.008);
  }, [-0.22, 0.05, -0.11], [0.22, 0.48, 0.09], 0.0078, true);
};
export const bootsGeo = () => mesh((x0, y, z) => {
  const x = abs(x0);
  let d = join(limb(x, y, z, [0.128, 0.05, -0.045], [0.141, 0.042, 0.07], 0.041, 0.043), limb(x, y, z, [0.141, 0.042, 0.07], [0.148, 0.032, 0.142], 0.042, 0.031), 0.03);
  d = join(d, limb(x, y, z, [0.128, 0.07, -0.02], [0.128, 0.118, -0.016], 0.042, 0.043), 0.03);
  d = cut(d, y - 0.122 - (z + 0.02) * 0.12, 0.006);
  return cut(d, 0.008 - y, 0.012);
}, [-0.21, -0.01, -0.11], [0.21, 0.15, 0.2], 0.0062, true);

// Eyebrows: a thin layer over the skin, along a curve.
export const browGeo = (w) => mesh((x, y, z) => {
  const ax = abs(x), t = (ax - 0.013) / 0.038, line = 1.7125 + 0.0055 * Math.sin(clamp(t, 0, 1) * 2.7);
  return cut(head(x, y, z, w) - 0.003, max(abs(y - line) - mix(0.0044, 0.0018, clamp(t, 0, 1)), 0.013 - ax, ax - 0.051, 0.03 - z), 0.002);
}, [-0.06, 1.7, 0.04], [0.06, 1.73, 0.11], 0.0024, true);
