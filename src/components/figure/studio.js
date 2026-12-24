// The player as a full figure that can be turned round, and small pictures of him.
// Plain three.js with no React; Figure.jsx and Portrait.jsx own its lifetime.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, DirectionalLight, DoubleSide, Group,
  HemisphereLight, LinearToneMapping, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, Scene, ShadowMaterial,
  SphereGeometry, SRGBColorSpace, WebGLRenderer,
} from 'three';
import { kitOf } from '@/components/ui/kit';
import { hairColor, skinColor } from '@/components/ui/look';
import { beardAt, beardGeo, bootsGeo, browGeo, EYE, buildOf, hairGeo, headGeo, limbsGeo, lipsAt, scalpAt, shirtGeo, shortsGeo, socksGeo, trimGeo } from './body';

// Shapes are slow to make and few, so each is made once.
const made = new Map();
const once = (key, f) => { if (!made.has(key)) made.set(key, f()); return made.get(key); };

function each(geo, f) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), out = new Color();
  for (let i = 0; i < p.count; i++) { f(out, p.getX(i), p.getY(i), p.getZ(i)); out.toArray(c, i * 3); }
  geo.setAttribute('color', new BufferAttribute(c, 3));
  return geo;
}
const masked = (geo, f) => { const p = geo.attributes.position, m = new Float32Array(p.count); for (let i = 0; i < p.count; i++) m[i] = f(p.getX(i), p.getY(i), p.getZ(i)); return m; };

// Front and back take their picture from the two halves of one canvas.
function halves(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, idx = geo.index.array, pos = [], nor = [], uv = [], out = [], seen = new Map();
  for (let t = 0; t < idx.length; t += 3) {
    const back = p.getZ(idx[t]) + p.getZ(idx[t + 1]) + p.getZ(idx[t + 2]) < 0 ? 1 : 0;
    for (let k = 0; k < 3; k++) {
      const i = idx[t + k], key = i * 2 + back;
      if (!seen.has(key)) {
        seen.set(key, pos.length / 3);
        pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));
        const u = (p.getX(i) * (back ? -1 : 1) + 0.37) / 0.74;
        uv.push((u + back) / 2, (p.getY(i) - 0.86) / 0.68);
      }
      out.push(seen.get(key));
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(out);
  return g;
}

function printShirt(ctx, { color, pattern, name, number }) {
  const kit = kitOf(color), [base, stripe] = pattern || [kit.shirt, kit.shirt2], W = 1024, H = 941;
  for (const side of [0, 1]) {
    ctx.save(); ctx.translate(side * W, 0); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = stripe; ctx.globalAlpha = pattern ? 1 : 0.55;
    for (let i = -4; i <= 4; i++) ctx.fillRect(W / 2 + i * 118 - 29, 0, 58, H);
    ctx.globalAlpha = 1; ctx.fillStyle = kit.trim; ctx.textAlign = 'center';
    ctx.strokeStyle = '#0b1522'; ctx.lineWidth = 12; ctx.lineJoin = 'round';
    const write = (text, size, x, y, wide) => { ctx.font = `800 ${size}px "Rubik Variable",Arial`; if (pattern) ctx.strokeText(text, x, y, wide); ctx.fillText(text, x, y, wide); };
    if (side) { write(name, 66, W / 2, 268, 330); write(String(number), 290, W / 2, 545, 360); } else write(String(number), 92, W / 2 - 98, 330, 120);
    ctx.restore();
  }
}

function makeFigure() {
  const root = new Group(), body = new Group(), face = new Group();
  root.add(body, face);
  const skin = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.56, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new Color('#ff9a78') });
  const limbs = new MeshPhysicalMaterial({ roughness: 0.56, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new Color('#ff9a78') });
  const hair = new MeshStandardMaterial({ roughness: 0.62 });
  const canvas = document.createElement('canvas'); canvas.width = 2048; canvas.height = 941;
  const print = new CanvasTexture(canvas); print.colorSpace = SRGBColorSpace; print.anisotropy = 8;
  const cloth = { roughness: 0.78, sheen: 0.5, sheenRoughness: 0.6 };
  const shirtM = new MeshPhysicalMaterial({ ...cloth, map: print, side: DoubleSide }), trimM = new MeshStandardMaterial({ roughness: 0.8, side: DoubleSide });
  const shortsM = new MeshPhysicalMaterial({ ...cloth, color: '#eef2f7' }), socksM = new MeshStandardMaterial({ roughness: 0.9, vertexColors: true }), bootsM = new MeshStandardMaterial({ roughness: 0.35, vertexColors: true });
  const add = (group, mat) => { const m = new Mesh(new BufferGeometry(), mat); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  const part = { limbs: add(body, limbs), shirt: add(body, shirtM), trim: add(body, trimM), shorts: add(body, shortsM), socks: add(body, socksM), boots: add(body, bootsM), head: add(face, skin), hair: add(face, hair), beard: add(face, hair) };
  part.brow = add(face, hair);
  const lens = (r, a) => new SphereGeometry(r, 28, 10, 0, Math.PI * 2, 0, a).rotateX(Math.PI / 2);
  const eye = [[new SphereGeometry(0.0132, 28, 20), '#ece8e2'], [lens(0.01335, 0.46), '#4b2f18'], [lens(0.01342, 0.21), '#0a0605']];
  const white = new MeshBasicMaterial({ color: '#ffffff' }), glint = new CircleGeometry(0.0011, 12);
  for (const s of [-1, 1]) {
    const ball = new Group(); ball.position.set(s * EYE[0], EYE[1], EYE[2]); face.add(ball);
    eye.forEach(([g, c]) => ball.add(new Mesh(g, new MeshStandardMaterial({ color: c, roughness: 0.2 }))));
    const shine = new Mesh(glint, white); shine.position.set(-0.0022, 0.0026, 0.01385); ball.add(shine);
  }
  const own = [];
  const paint = (mesh, geo, colors) => { const g = geo.clone(); own.push(g); mesh.geometry = each(g, colors); };
  let last = {};

  return {
    root, face,
    // `rough` stretches the shapes he has instead of making new ones, while a slider moves.
    wear({ avatar, color, pattern, name = '' }, rough = false) {
      const real = Math.round(buildOf(avatar.height, avatar.weight) * 8) / 8, w = rough && last.w !== undefined && !made.has(`shirt${real}`) ? last.w : real;
      const wide = 1 + (real - w) * 0.16; body.scale.set(wide, 1, wide);
      const tone = new Color(skinColor(avatar)), dye = new Color(hairColor(avatar)), kit = kitOf(color);
      const size = avatar.height / 180, now = { w, shape: `${w}|${avatar.skin}|${avatar.hairColor}|${avatar.hair}|${avatar.beard}`, kit: color, print: [color, pattern, name, avatar.number].join() };
      root.scale.setScalar(size);
      // A tall player's head is smaller for his body.
      const h = 1.07 * size ** -0.45; face.scale.setScalar(h); face.position.y = 1.47 * (1 - h) - 0.026;
      hair.color.copy(dye); limbs.color.copy(tone); trimM.color.set(kit.trim);
      if (now.w !== last.w) {
        part.limbs.geometry = once(`limbs${w}`, () => limbsGeo(w)); part.shirt.geometry = once(`shirt${w}`, () => halves(shirtGeo(w))); part.shorts.geometry = once(`shorts${w}`, () => shortsGeo(w)); part.trim.geometry = once(`trim${w}`, () => trimGeo(w));
      }
      if (now.shape !== last.shape) {
        const geo = once(`head${w}`, () => headGeo(w)), lips = once(`lips${w}`, () => masked(geo, lipsAt)), beard = once(`beard${w}`, () => masked(geo, beardAt)), scalp = once(`scalp${w}`, () => masked(geo, scalpAt));
        const lip = tone.clone().lerp(new Color('#9c3b38'), 0.38), shadow = tone.clone().lerp(dye, 0.62), shaved = tone.clone().lerp(dye, 0.8), blush = tone.clone().lerp(new Color('#c2503c'), 0.16);
        const chin = { none: 0.05, stubble: 0.8, mustache: 0.12, goatee: 0.2, full: 0.7 }[avatar.beard] ?? 0;
        let i = 0;
        paint(part.head, geo, (c, x, y, z) => {
          c.copy(tone); const ax = Math.abs(x);
          c.lerp(blush, Math.exp(-(((ax - 0.05) / 0.018) ** 2 + ((y - 1.655) / 0.016) ** 2)) * (z > 0.03 ? 1 : 0));
          c.lerp(shadow, beard[i] * chin); if (avatar.hair !== 'bald') c.lerp(shaved, scalp[i] * 0.85); c.lerp(lip, lips[i]); i++;
        });
        part.hair.geometry = once(`hair${avatar.hair}${w}`, () => hairGeo(avatar.hair, w) || new BufferGeometry()); part.brow.geometry = once(`brow${w}`, () => browGeo(w)); part.beard.geometry = once(`beards${avatar.beard}${w}`, () => beardGeo(avatar.beard, w) || new BufferGeometry());
      }
      if (now.w !== last.w || now.kit !== last.kit) {
        const main = new Color(kit.shirt), trim = new Color(kit.trim), dark = new Color('#12161d'), sole = new Color(kit.hi);
        paint(part.socks, once(`socks${w}`, () => socksGeo(w)), (c, x, y) => c.copy(y > 0.422 && y < 0.438 ? trim : main));
        paint(part.boots, once('boots', bootsGeo), (c, x, y, z) => c.copy(y < 0.02 || (Math.abs(y - 0.055 - z * 0.25) < 0.007 && z < 0.1 && z > -0.02) ? sole : dark));
      }
      if (now.print !== last.print) { printShirt(canvas.getContext('2d'), { color, pattern, name, number: avatar.number }); print.needsUpdate = true; }
      last = now;
      const settled = w === real;
      while (own.length > 12) own.shift().dispose();
      return settled;
    },
    dispose() { own.forEach((g) => g.dispose()); print.dispose(); [skin, limbs, hair, shirtM, trimM, shortsM, socksM, bootsM].forEach((m) => m.dispose()); },
  };
}

function studio(canvas, extra, shadow = 2048) {
  const R = new WebGLRenderer({ canvas, antialias: true, alpha: true, ...extra });
  R.toneMapping = LinearToneMapping; R.toneMappingExposure = 0.92; R.shadowMap.enabled = true; R.shadowMap.type = PCFSoftShadowMap;
  const S = new Scene(), cam = new PerspectiveCamera(20, 1, 0.1, 30);
  S.add(new HemisphereLight('#e8f1ff', '#6b6f78', 1.55));
  const key = new DirectionalLight('#fff1de', 2.5); key.position.set(-1.8, 3.6, 3.2); key.target.position.set(0, 0.95, 0); key.castShadow = true; key.shadow.mapSize.set(shadow, shadow); key.shadow.normalBias = 0.012; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -1.1, right: 1.1, top: 1.3, bottom: -1.1, near: 0.5, far: 9 });
  const rims = [[2.6, 2.4, -2.4, 1.5], [-2.8, 1.8, -2, 1]].map(([x, y, z, p]) => { const l = new DirectionalLight('#cfe4ff', p); l.position.set(x, y, z); S.add(l); return l; });
  S.add(key, key.target);
  const man = makeFigure(); S.add(man.root);
  return { R, S, cam, rims, man };
}

const VIEWS = { body: { y: 0.98, tall: 2.16 }, face: { y: 1.67, tall: 0.46 } };
const aim = (cam, y, tall) => { cam.position.set(0, y + tall * 0.06, tall / 2 / Math.tan((cam.fov * Math.PI) / 360)); cam.lookAt(0, y, 0); };

export function createFigure(canvas, onReady) {
  const { R, S, cam, rims, man } = studio(canvas);
  const floor = new Mesh(new CircleGeometry(0.75, 48), new ShadowMaterial({ opacity: 0.38 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  let turn = -0.32, want = -0.32, view = { ...VIEWS.body }, goal = VIEWS.body, height = 180, id = 0, rest = 0, dead = false;
  const frame = () => {
    id = 0;
    const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.14, y = goal === VIEWS.face ? goal.y * (height / 180) : goal.y;
    turn += (want - turn) * k; view.y += (y - view.y) * k; view.tall += (goal.tall - view.tall) * k;
    man.root.rotation.y = turn; aim(cam, view.y, view.tall); R.render(S, cam);
    if (onReady) { onReady(); onReady = null; }
    if (Math.abs(want - turn) + Math.abs(y - view.y) + Math.abs(goal.tall - view.tall) > 0.0008) draw();
  };
  const draw = () => { if (!id && !dead) id = requestAnimationFrame(frame); };
  const fit = () => { const { clientWidth: w, clientHeight: h } = canvas.parentElement; if (!w || !h) return; R.setPixelRatio(Math.min(2, devicePixelRatio)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); };
  const seen = new ResizeObserver(fit); seen.observe(canvas.parentElement); fit();
  return {
    wear(look) { clearTimeout(rest); if (!man.wear(look, true)) rest = setTimeout(() => { man.wear(look); draw(); }, 180); height = look.avatar.height; rims[0].color.set(kitOf(look.color).hi).lerp(new Color('#ffffff'), 0.55); draw(); },
    look(where) { goal = VIEWS[where]; if (where === 'face') want = Math.round(want / (Math.PI * 2)) * Math.PI * 2 - 0.32; draw(); },
    spin(by) { want += by; draw(); },
    dispose() { dead = true; clearTimeout(rest); cancelAnimationFrame(id); seen.disconnect(); man.dispose(); R.dispose(); },
  };
}

// Still pictures, all taken in one hidden studio, one at a time. done(null) means there is no 3D here.
let shop = null;
const shots = new Map(), queue = [];
let busy = false;
function work() {
  const job = queue.shift();
  if (!job) { busy = false; return; }
  if (!job.off) {
    try { shop ||= studio(document.createElement('canvas'), { preserveDrawingBuffer: true }, 1024); } catch { job.done(null); setTimeout(work); return; }
    const { R, S, cam, man } = shop, { look, crop } = job, [w, h] = crop === 'body' ? [200, 400] : [240, 240];
    R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    man.wear(look); man.root.rotation.y = -0.3;
    const s = look.avatar.height / 180; if (crop === 'body') aim(cam, 0.93 * s, 1.98 * s); else aim(cam, 1.675 * s, 0.4 * s);
    R.render(S, cam);
    const url = R.domElement.toDataURL('image/png');
    if (shots.size > 160) shots.delete(shots.keys().next().value);
    shots.set(job.key, url); job.done(url);
  }
  setTimeout(work);
}
export function takePortrait(look, crop, done) {
  const { skin, hair, hairColor: dye, beard, height, weight, number } = look.avatar;
  const key = [crop, look.color, look.pattern, skin, hair, dye, beard, height, weight, crop === 'body' && number].join();
  if (shots.has(key)) { done(shots.get(key)); return () => {}; }
  const job = { key, look, crop, done }; queue[crop === 'body' ? 'unshift' : 'push'](job); if (!busy) { busy = true; setTimeout(work); }
  return () => { job.off = true; };
}
