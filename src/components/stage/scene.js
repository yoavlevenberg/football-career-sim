// The 3D match: pitch, crowd, 22 players, cameras and the penalty view.
// Plain three.js with no React; Stage.jsx owns its lifetime.
// Math.random is fine here: nothing in this file decides anything in the game.
import { Group, WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, HemisphereLight, DirectionalLight, Mesh, InstancedMesh, Object3D, MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry, SphereGeometry, CylinderGeometry, CapsuleGeometry, LatheGeometry, BoxGeometry, RingGeometry, IcosahedronGeometry, CanvasTexture, RepeatWrapping, SRGBColorSpace, ACESFilmicToneMapping, PCFSoftShadowMap, DoubleSide, Vector2, Vector3, Sprite, SpriteMaterial, AdditiveBlending } from 'three';

const W = 70, H = 45, GX = 35, GW = 7.6, GH = 2.6;
const F = [[3, 50], [18, 16], [14, 38], [14, 62], [18, 84], [32, 30], [28, 50], [32, 70], [46, 18], [47, 50], [46, 82]];
const dirOf = (s) => (s ? 1 : -1); // side 0 (home) attacks -x
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), ease = (t) => t * t * (3 - 2 * t);
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

export function createScene(canvas) {
  const R = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = PCFSoftShadowMap; R.toneMapping = ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  const S = new Scene(), cam = new PerspectiveCamera(32, 1.6, 0.1, 220), sky = new Color('#0b1a2b'); S.background = sky; S.fog = new Fog(sky, 60, 130);
  S.add(new HemisphereLight('#dcecff', '#2c5a3a', 1.5));
  const sun = new DirectionalLight('#fff6e2', 3.1); sun.position.set(-22, 42, 26); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 34, bottom: -34, near: 5, far: 110 }); S.add(sun);
  const rim = new DirectionalLight('#9fd0ff', 1.2); rim.position.set(20, 20, -40); S.add(rim);

  // grass
  const K = 24, gw = (W + 14) * K, gh = (H + 12) * K;
  const grass = canvasTex(gw, gh, (g) => {
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#2f9a4b' : '#27863f'; g.fillRect(7 * K + i * W * K / 14, 0, W * K / 14 + 1, gh); }
    g.fillStyle = '#237a39'; g.fillRect(0, 0, 7 * K, gh); g.fillRect(gw - 7 * K, 0, 7 * K, gh);
    for (let i = 0; i < 42000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.045)' : 'rgba(0,30,0,.075)'; g.fillRect(Math.random() * gw, Math.random() * gh, 2, 5); }
    g.translate(7 * K, 6 * K); g.scale(K, K); g.strokeStyle = 'rgba(255,255,255,.92)'; g.fillStyle = g.strokeStyle; g.lineWidth = .16;
    g.strokeRect(0, 0, W, H); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.beginPath(); g.arc(W / 2, H / 2, 6.5, 0, 7); g.stroke();
    for (const s of [0, 1]) { const x = (d) => (s ? W - d : 0); g.strokeRect(x(12), H / 2 - 13, 12, 26); g.strokeRect(x(4.6), H / 2 - 7, 4.6, 14); const px = s ? W - 9.5 : 9.5; g.beginPath(); g.arc(px, H / 2, .2, 0, 7); g.fill(); g.beginPath(); const a = Math.acos(2.5 / 6.2); g.arc(px, H / 2, 6.2, s ? Math.PI - a : -a, s ? Math.PI + a : a); g.stroke(); }
  });
  const ground = new Mesh(new PlaneGeometry(W + 14, H + 12), new MeshStandardMaterial({ map: grass, roughness: .95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
  const under = new Mesh(new PlaneGeometry(300, 300), new MeshStandardMaterial({ color: '#122a22', roughness: 1 })); under.rotation.x = -Math.PI / 2; under.position.y = -.06; S.add(under);

  // boards
  let boardTex = null; const boardMat = new MeshBasicMaterial({ color: '#ffffff' }), boards = [];
  const board = (w, x, z, ry) => { const m = new Mesh(new BoxGeometry(w, 1, .12), boardMat); m.position.set(x, .5, z); m.rotation.y = ry; S.add(m); boards.push(m); };
  board(W + 6, 0, -H / 2 - 3.4, 0); board(H, -GX - 5.4, 0, Math.PI / 2); board(H, GX + 5.4, 0, Math.PI / 2);

  // stands + crowd
  const seats = [], conc = new MeshStandardMaterial({ color: '#1b2c40', roughness: 1 });
  const stand = (len, rows, place, ry) => {
    for (let r = 0; r < rows; r++) { const st = new Mesh(new BoxGeometry(len, 1.05, 1.15), conc), p = place(0, r); st.position.set(p[0], 1 + r * .85 - .5, p[1]); st.rotation.y = ry; S.add(st); for (let c = 0; c < len / .82; c++) if (Math.random() < .9) { const q = place(-len / 2 + c * .82 + .4, r); seats.push([q[0], 1.02 + r * .85, q[1], Math.random() * 6.3, ry]); } }
  };
  stand(92, 13, (u, r) => [u, -H / 2 - 5.6 - r * 1.15], 0);
  stand(56, 11, (u, r) => [-GX - 7.4 - r * 1.15, u], Math.PI / 2); stand(56, 11, (u, r) => [GX + 7.4 + r * 1.15, u], Math.PI / 2);
  const cb = new InstancedMesh(new CapsuleGeometry(.23, .42, 1, 5), new MeshStandardMaterial({ roughness: .9 }), seats.length), ch = new InstancedMesh(new IcosahedronGeometry(.18, 0), new MeshStandardMaterial({ roughness: .8 }), seats.length);
  const o = new Object3D(), skins = ['#f0c8a0', '#d9a074', '#a06a3e', '#fce4c8', '#6b4423'];
  seats.forEach((s, i) => { o.position.set(s[0], s[1] + .4, s[2]); o.rotation.y = s[4]; o.updateMatrix(); cb.setMatrixAt(i, o.matrix); o.position.y += .56; o.updateMatrix(); ch.setMatrixAt(i, o.matrix); ch.setColorAt(i, new Color(skins[i % 5])); });
  cb.frustumCulled = ch.frustumCulled = false; S.add(cb, ch);

  // floodlights
  const glow = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.16, 'rgba(235,245,255,.75)'); r.addColorStop(1, 'rgba(160,200,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  for (const [x, z] of [[-46, -42], [46, -42], [-15, -44], [15, -44], [-52, 22], [52, 22]]) { const s = new Sprite(new SpriteMaterial({ map: glow, blending: AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, 19, z); s.scale.setScalar(15); S.add(s); }

  // goals
  const white = new MeshStandardMaterial({ color: '#fff', roughness: .35 }), netT = canvasTex(64, 64, (g) => { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64); }); netT.wrapS = netT.wrapT = RepeatWrapping;
  const netMat = (x, y) => { const t = netT.clone(); t.repeat.set(x, y); t.needsUpdate = true; return new MeshBasicMaterial({ map: t, transparent: true, opacity: .55, side: DoubleSide, depthWrite: false }); };
  const nets = [-1, 1].map((d) => {
    const post = (h, x, y, z, rx) => { const m = new Mesh(new CylinderGeometry(.075, .075, h, 14), white); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; S.add(m); };
    post(GH, d * GX, GH / 2, -GW / 2, 0); post(GH, d * GX, GH / 2, GW / 2, 0); post(GW + .15, d * GX, GH, 0, Math.PI / 2);
    const back = new Mesh(new PlaneGeometry(GW, GH, 26, 10), netMat(26, 9)); back.rotation.y = d * Math.PI / 2; back.position.set(d * (GX + 1.9), GH / 2, 0); S.add(back);
    const top = new Mesh(new PlaneGeometry(1.9, GW), netMat(7, 26)); top.rotation.x = Math.PI / 2; top.position.set(d * (GX + .95), GH, 0); S.add(top);
    for (const z of [-1, 1]) { const m = new Mesh(new PlaneGeometry(1.9, GH), netMat(7, 9)); m.position.set(d * (GX + .95), GH / 2, z * GW / 2); S.add(m); }
    return { back, d, t: 9, x: 0, y: 0 };
  });

  // players: every body part is one instanced mesh, posed through a small joint tree
  const M = (o = {}) => new MeshStandardMaterial({ roughness: .62, ...o }), N = 22;
  const down = (g, l) => g.translate(0, -l / 2, 0);
  const prof = [[0, 0], [.17, 0], [.185, .1], [.2, .26], [.235, .42], [.225, .5], [.13, .56], [.065, .6], [0, .6]].map((p) => new Vector2(...p));
  const geo = { torso: new LatheGeometry(prof, 18).scale(1, 1, .64), hips: new CapsuleGeometry(.165, .1, 4, 12).scale(1.05, 1, .8), head: new SphereGeometry(.135, 18, 14).scale(.92, 1.12, 1), hair: new SphereGeometry(.146, 18, 10, 0, 6.3, 0, 1.55).scale(.95, 1.1, 1.04), upper: down(new CapsuleGeometry(.068, .2, 4, 10), .26), fore: down(new CapsuleGeometry(.047, .22, 4, 10), .26), thigh: down(new CapsuleGeometry(.098, .28, 4, 10), .4), shin: down(new CapsuleGeometry(.062, .32, 4, 10), .4), boot: new CapsuleGeometry(.055, .15, 4, 8).rotateX(Math.PI / 2).translate(0, -.44, .06) };
  const per = { torso: 1, hips: 1, head: 1, hair: 1, upper: 2, fore: 2, thigh: 2, shin: 2, boot: 2 }, inst = {};
  for (const k in geo) { const m = new InstancedMesh(geo[k], M(k === 'boot' ? { roughness: .3 } : {}), N * per[k]); m.castShadow = true; m.frustumCulled = false; for (let i = 0; i < N * per[k]; i++) m.setColorAt(i, new Color('#fff')); S.add(m); inst[k] = m; }
  const J = (p, x, y, z) => { const j = new Object3D(); j.position.set(x, y, z); p.add(j); return j; };
  const P = Array.from({ length: N }, (_, i) => {
    const root = new Object3D(); root.rotation.order = 'YXZ'; root.scale.setScalar(1.16); const hip = J(root, 0, .93, 0), torso = J(hip, 0, .06, 0), head = J(torso, 0, .74, 0);
    const a = [-1, 1].map((s) => { const u = J(torso, s * .25, .48, 0); return { u, f: J(u, 0, -.27, 0) }; }), l = [-1, 1].map((s) => { const t = J(hip, s * .1, -.05, 0); return { t, s: J(t, 0, -.42, 0) }; });
    return { i, s: i < 11 ? 0 : 1, n: i % 11, x: 0, z: 0, vx: 0, vz: 0, h: 0, ph: rnd(0, 6), w: rnd(.4, .9), root, hip, torso, head, a, l, kick: 9, cheer: 0, dive: 0, dw: 0, dy: 0, crouch: 0, tx: 0, tz: 0, max: 7, tall: 1, wide: 1 };
  });
  const numMat = new MeshBasicMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), num = new Mesh(new PlaneGeometry(.3, .34), numMat); num.matrixAutoUpdate = false; S.add(num); const numL = new Object3D(); numL.position.set(0, .31, -.147); numL.rotation.y = Math.PI;
  const ring = new Mesh(new RingGeometry(.62, .82, 40), new MeshBasicMaterial({ color: '#ffd25a', transparent: true, side: DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; S.add(ring);
  const tag = new Sprite(new SpriteMaterial({ transparent: true, depthTest: false })); tag.scale.set(3, 1, 1); S.add(tag);
  const drawTag = (name) => canvasTex(240, 80, (g) => { g.fillStyle = '#ffd25a'; g.beginPath(); g.roundRect(30, 6, 180, 50, 25); g.fill(); g.beginPath(); g.moveTo(106, 54); g.lineTo(134, 54); g.lineTo(120, 74); g.fill(); g.fillStyle = '#241a00'; g.font = '700 34px "Rubik Variable",Arial'; g.textAlign = 'center'; g.fillText(name, 120, 43, 164); });
  const ballM = new Mesh(new SphereGeometry(.2, 24, 18), new MeshStandardMaterial({ roughness: .4, map: canvasTex(256, 128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1a222d'; for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(x * 51 + (y % 2) * 25 + 13, 22 + y * 42, 11, 0, 7); g.fill(); } }) })); ballM.castShadow = true; S.add(ballM);

  // keeper's gloves: the only thing you see of the keeper in a penalty
  const gm = new MeshStandardMaterial({ color: '#ff7a1f', roughness: .55 }), gw2 = new MeshStandardMaterial({ color: '#f7f9fc', roughness: .5 }), gd = new MeshStandardMaterial({ color: '#1b2430', roughness: .6 });
  const gloves = [-1, 1].map((s) => {
    const g = new Group(), add = (geo, m, x, y, z, rz = 0) => { const q = new Mesh(geo, m); q.position.set(x, y, z); q.rotation.z = rz; q.castShadow = true; g.add(q); return q; };
    add(new SphereGeometry(.34, 24, 18), gm, 0, 0, 0).scale.set(1, 1.05, .42); add(new SphereGeometry(.25, 20, 14), gw2, 0, -.02, .075).scale.set(1, 1.05, .34);
    [-.235, -.08, .08, .235].forEach((x, i) => { const l = [.3, .38, .37, .27][i]; add(new CapsuleGeometry(.082, l, 6, 14), gm, x * 1.12, .3 + l / 2, 0, -x * .55); add(new CapsuleGeometry(.052, l * .72, 4, 10), gw2, x * 1.12, .31 + l / 2, .046, -x * .55); });
    add(new CapsuleGeometry(.088, .24, 6, 14), gm, -.4, .1, .02, .85); add(new CylinderGeometry(.21, .25, .24, 24), gd, 0, -.4, 0).scale.z = .6; add(new CylinderGeometry(.222, .222, .07, 24), gm, 0, -.4, 0).scale.z = .62;
    g.visible = false; S.add(g); return { g, s, p: new Vector3(), to: new Vector3() };
  });

  // confetti
  const CN = 220, conf = new InstancedMesh(new PlaneGeometry(.2, .12), new MeshBasicMaterial({ side: DoubleSide }), CN), cf = Array.from({ length: CN }, () => ({ y: -5, x: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0 })); conf.frustumCulled = false; S.add(conf);

  let me = P[8], meSide = 0, mode = 'play', running = false, t = 0, slow = 1, excite = .1, exciteTo = .1, seq = 0, scorer = null, shot = null, camMode = 'wide', cut = true, frame = null;
  const ball = { p: new Vector3(0, .2, 0), holder: P[9], fly: null, last: 0 };
  const cp = new Vector3(0, 19, 34), cl = new Vector3(), v = new Vector3(), v2 = new Vector3();
  const pos = (p) => new Vector3(p.x, .2, p.z);
  const fly = (to, d, h, done) => { ball.holder = null; ball.fly = { a: ball.p.clone(), to, d, h, t: 0, done }; };
  const pass = (to, d = .75) => { if (ball.holder) ball.holder.kick = 0; ball.last = to.s; fly(() => pos(to), d, Math.min(2.6, Math.hypot(to.x - ball.p.x, to.z - ball.p.z) * .07), () => { ball.holder = to; think = rnd(.5, 1.4); }); };
  let think = 1;
  function decide() {
    const h = ball.holder; if (!h) return; const d = dirOf(h.s); let best = null, bs = -99;
    for (const p of P) if (p.s === h.s && p !== h && p.n) { const q = Math.random() * 11 + d * (p.x - h.x) * .3 - Math.abs(Math.hypot(p.x - h.x, p.z - h.z) - 11) * .5 + (p === me ? 2.5 : 0); if (q > bs) { bs = q; best = p; } }
    if (Math.random() < .2) { let nd = 99, o = null; for (const p of P) if (p.s !== h.s && p.n) { const e = Math.hypot(p.x - best.x, p.z - best.z); if (e < nd) { nd = e; o = p; } } best = o; }
    pass(best);
  }
  function targets() {
    const bx = ball.p.x, bz = ball.p.z; let press = null, pd = 99;
    if (ball.holder) for (const p of P) if (p.s !== ball.holder.s && p.n) { const e = Math.hypot(p.x - bx, p.z - bz); if (e < pd) { pd = e; press = p; } }
    for (const p of P) {
      const d = dirOf(p.s), f = F[p.n], own = ball.last === p.s; p.max = 6.6; p.face = null;
      if (!p.n) { p.tx = -d * 33.6; p.tz = clamp(bz * .16, -2.4, 2.4); p.max = 3; p.face = [bx, bz]; continue; }
      p.tx = clamp(-d * GX + d * f[0] * .7 + bx * .45 + d * (own ? 7 : 0), -32, 32); p.tz = clamp((f[1] / 100 - .5) * H * .92 + bz * .22 + Math.sin(t * p.w + p.ph) * 2.2, -21, 21); p.tx += Math.cos(t * p.w * .8 + p.ph) * 1.8;
      if (p === ball.holder) { p.tx = clamp(p.x + d * 6, -24, 24); p.tz = p.z + Math.sin(t + p.ph) * 3; p.max = 5; }
      if (p === press) { p.tx = bx - dirOf(ball.holder.s) * -1.1; p.tz = bz + .5; p.max = 5.6; }
    }
  }
  function move(p, dt) {
    let dx = p.tx - p.x, dz = p.tz - p.z; const e = Math.hypot(dx, dz), sp = Math.min(p.max, e * 2.2), k = 1 - Math.exp(-6 * dt); dx = e > .05 ? dx / e * sp : 0; dz = e > .05 ? dz / e * sp : 0;
    p.vx += (dx - p.vx) * k; p.vz += (dz - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt; const s = Math.hypot(p.vx, p.vz); let want = p.h;
    if (p.face) want = Math.atan2(p.face[0] - p.x, p.face[1] - p.z); else if (s > .5) want = Math.atan2(p.vx, p.vz); else want = Math.atan2(ball.p.x - p.x, ball.p.z - p.z);
    let da = want - p.h; da = Math.atan2(Math.sin(da), Math.cos(da)); p.h += da * (1 - Math.exp(-9 * dt)); p.ph2 = (p.ph2 || p.ph) + s * dt * 2.25; p.sp = s; p.kick += dt;
  }
  function pose(p) {
    const r = clamp(p.sp / 6, 0, 1), a = Math.sin(p.ph2), idle = Math.sin(t * 2 + p.ph) * .04, c = p.cheer, D = p.dive;
    p.root.position.set(p.x, (c ? Math.abs(Math.sin(t * 6 + p.ph)) * .42 * c : Math.abs(a) * .05 * r) + p.dy, p.z); p.root.rotation.set(0, p.h, 0); const sc = p.hidden ? .0001 : 1.16 * p.tall; p.root.scale.set(sc * p.wide, sc, sc * p.wide);
    p.hip.position.y = .93 - .13 * p.crouch * (1 - D); p.torso.rotation.set(.05 + r * .2 + p.crouch * .35 * (1 - D), a * .16 * r, 0); p.head.rotation.x = -r * .12 - p.crouch * .25;
    p.l.forEach((l, i) => { const s = i ? 1 : -1, w = a * s; l.t.rotation.set(-w * .85 * r - p.crouch * .55 * (1 - D), 0, s * (.03 + p.crouch * .16)); l.s.rotation.x = r * (.35 + Math.max(0, Math.cos(p.ph2) * s) * 1.15) + p.crouch * .95 * (1 - D); });
    p.a.forEach((q, i) => { const s = i ? 1 : -1; q.u.rotation.set(a * s * .8 * r + idle - p.crouch * .5, 0, s * (.12 + p.crouch * .55)); q.f.rotation.x = -.25 - r * 1.15 - p.crouch * .5; if (c) { q.u.rotation.set(-2.7 * c + Math.sin(t * 9 + s) * .14, 0, s * .45); q.f.rotation.x = -.2; } });
    if (p.kick < .5) { const k = p.kick / .5, w = k < .35 ? k / .35 * .9 : .9 - ease((k - .35) / .65) * 2.1, f = Math.sin(k * Math.PI); p.l[1].t.rotation.x = w * f * 1.25; p.l[1].s.rotation.x = k < .4 ? 1.3 * f : .15; p.torso.rotation.x += .12 * f; p.a[0].u.rotation.set(-.8 * f, 0, -1 * f); p.a[1].u.rotation.set(.7 * f, 0, .7 * f); }
    if (D) { const lx = p.dw * -Math.sin(p.h); p.root.rotation.z = -lx * D * 1.32; p.a.forEach((q, i) => { q.u.rotation.set(-2.95 * D, 0, (i ? 1 : -1) * .16); q.f.rotation.x = -.1; }); p.l[0].t.rotation.x = -.5 * D; p.l[0].s.rotation.x = 1 * D; p.l[1].t.rotation.x = .12; p.l[1].s.rotation.x = .25; }
    p.root.updateMatrixWorld(true); const i = p.i; inst.torso.setMatrixAt(i, p.torso.matrixWorld); inst.hips.setMatrixAt(i, p.hip.matrixWorld); inst.head.setMatrixAt(i, p.head.matrixWorld); inst.hair.setMatrixAt(i, p.head.matrixWorld);
    for (const k of [0, 1]) { const n = i * 2 + k; inst.upper.setMatrixAt(n, p.a[k].u.matrixWorld); inst.fore.setMatrixAt(n, p.a[k].f.matrixWorld); inst.thigh.setMatrixAt(n, p.l[k].t.matrixWorld); inst.shin.setMatrixAt(n, p.l[k].s.matrixWorld); inst.boot.setMatrixAt(n, p.l[k].s.matrixWorld); }
  }
  const penP = (d, i) => new Vector3(d * GX, i > 2 ? 2.08 : .52, [-2.6, 0, 2.6][i % 3] * d);
  function script(dt) {
    seq += dt;
    if (mode === 'attack') {
      const d = dirOf(scorer.s); scorer.tx = d * 23; scorer.tz = shot.z; scorer.max = 9; scorer.face = null; const k = P[scorer.s ? 0 : 11]; k.tz = clamp(ball.p.z * .25, -2, 2);
      if (shot.how === 'block') { me.tx = d * 27.5; me.tz = shot.z * .72; me.max = 9; me.face = [scorer.x, scorer.z]; }
      if (shot.st === 0) { shot.st = 1; if (ball.holder !== scorer) pass(scorer, .85); }
      if (shot.st === 1 && seq > 1.15) { shot.st = 2; ball.holder = null; ball.p.set(scorer.x + d * .8, .2, scorer.z); scorer.kick = .15; 
        const z = shot.gz, away = (from) => { const e = new Vector3(from.x - d * 7, .2, from.z + (Math.sign(from.z) || 1) * 7); fly(() => e, .9, 2.2, () => {}); };
        if (shot.how === 'goal') { k.dw = -Math.sign(z); k.diving = 1; fly(() => new Vector3(d * (GX + 1.6), shot.gy, z), .5, .5, () => net(d, z, shot.gy)); }
        else if (shot.how === 'save') { k.dw = Math.sign(z); k.reach = 1.1; k.diving = 1; const to = new Vector3(d * (GX - 1.5), 1, k.z + Math.sign(z) * 2.2); fly(() => to, .46, .4, () => away(to)); }
        else if (shot.how === 'block') { const to = new Vector3(me.x - d * .4, .8, me.z); me.kick = 0; fly(() => to, .28, .2, () => away(to)); }
        else { k.dw = Math.sign(z); k.diving = 1; const to = new Vector3(d * (GX + 4), 2.2, z + Math.sign(z) * 3.4); fly(() => to, .6, .8, () => {}); }
      }
    }
    if (mode === 'celeb') { for (const p of P) { if (p === scorer) { p.max = 6; if (seq > .75) { p.cheer = Math.min(1, p.cheer + dt * 5); p.face = [cam.position.x, cam.position.z]; } } else if (p.s === scorer.s && p.n > 4) { const a = p.n * 1.1; p.tx = scorer.x + Math.cos(a) * 1.7 - dirOf(p.s) * .5; p.tz = scorer.z - Math.abs(Math.sin(a)) * 1.5 - .5; p.max = 8.5; p.cheer = seq > 1.2 ? Math.min(1, p.cheer + dt * 4) : 0; } else { p.tx = p.x; p.tz = p.z; p.max = 1; } } }
    if (mode === 'pen') {
      const d = dirOf(meSide);
      gloves.forEach((q) => { const sway = Math.sin(t * 1.7) * .55 + Math.sin(t * 3.9) * .2; q.to.set(d * (GX - .35), 1.2 + Math.sin(t * 4.4 + q.s) * .13, sway + q.s * .62); });
      if (!shot) { me.tx = d * (GX - 13); me.tz = 2.1; me.face = [d * GX, 0]; }
      else {
        if (shot.st === 0) { me.face = null; me.tx = d * (GX - 9.9); me.tz = 1.05; me.max = 6.4; if (seq > .78) { shot.st = 1; seq = 0; me.kick = .16; me.tx = me.x + d * .5; me.face = [d * GX, 0]; const to = penP(d, shot.i); to.x += d * (shot.ok ? 1.7 : -.55); if (shot.wide) { to.x += d * 3; to.y = 3.6; } fly(() => to, .62, .25, () => { if (shot.ok) net(d, to.z, to.y); else if (!shot.wide) { const e = new Vector3(d * (GX - 5), .2, (to.z || 1) * 1.7); fly(() => e, .8, 1.2, () => {}); } }); } }
        if (shot.st === 1) { const spread = shot.ok || shot.wide, c = spread ? [shot.covered[1], shot.covered[0]] : [shot.i, shot.i]; if (spread && penP(d, c[0]).z > penP(d, c[1]).z) c.reverse(); gloves.forEach((q, i) => { q.to.copy(penP(d, c[i])); q.to.x -= d * .35; if (!spread) q.to.z += q.s * .36; }); }
        slow = shot.st === 1 && seq < .5 ? .55 : 1;
      }
    }
    gloves.forEach((q) => { q.g.visible = mode === 'pen'; if (mode === 'pen') { q.p.lerp(q.to, 1 - Math.exp(-(shot && shot.st ? 9 : 5) * dt)); q.g.position.copy(q.p); q.g.rotation.set(0, -dirOf(meSide) * Math.PI / 2, 0); const m = q.s * dirOf(meSide); q.g.scale.set(m * 1.15, 1.15, 1.15); q.g.rotateZ(-m * .14 - (q.to.z - q.p.z) * dirOf(meSide) * .22); } });
    for (const k of [P[0], P[11]]) if (k.diving) { if (k.diving === 1) { k.diving = 2; k.d0 = 0; k.z0 = k.z; } k.d0 += dt; const u = clamp(k.d0 / .5, 0, 1), e = ease(u); k.vx = k.vz = 0; k.tx = k.x; k.tz = k.z = k.z0 + k.dw * (k.reach ?? 1.4) * e; k.dive = k.dw ? e : 0; if (!k.dw) { k.cheer = e * .95; } k.dy = Math.sin(Math.min(1, k.d0 / .75) * Math.PI) * (k.high ?? .3) + k.dive * .1; k.crouch *= .9; }
  }
  function net(d, z, y) { const n = nets[d > 0 ? 1 : 0]; n.t = 0; n.x = z; n.y = y - GH / 2; ball.p.set(d * (GX + 1.6), y, z); fly(() => new Vector3(d * (GX + 1.2), .2, z), .55, 0, () => {}); }
  const clear = () => { slow = 1; for (const c of cf) c.y = -5; for (const p of P) { p.cheer = p.dive = p.dy = p.crouch = p.diving = 0; p.hidden = false; p.reach = p.high = undefined; p.kick = 9; p.face = null; } };
  function snap() { targets(); for (const p of P) { p.x = p.tx; p.z = p.tz; p.vx = p.vz = 0; } }

  function camera(dt) {
    let k = 2.4, fov = 32; const d = dirOf(scorer ? scorer.s : meSide), asp = cam.aspect;
    if (camMode === 'wide') { v.set(ball.p.x * .55, 17, 31); v2.set(ball.p.x * .72, 0, ball.p.z * .25 - 1.5); fov = asp < 1.35 ? 34 : 29; }
    if (camMode === 'attack') { v.set(ball.p.x * .7, 8.5, 21); v2.set(ball.p.x * .85 + d * 3, .6, ball.p.z * .5); k = 2.6; fov = 34; }
    if (camMode === 'celeb') { const a = .5 + seq * .22; v.set(scorer.x - d * Math.sin(a) * 6.4, 1.9 + seq * .25, scorer.z + Math.cos(a) * 6.4); v2.set(scorer.x, 1.35, scorer.z); k = 5; fov = 38; }
    if (camMode === 'pen') { const z = shot && shot.st ? 1 : 0; v.set(d * (GX - 17 + z), 3.2, -1.2); v2.set(d * GX, -.35, 0); k = 3; fov = clamp(2 * Math.atan(4.9 / 15.6 / asp) * 57.3, 23, 38); }
    const e = cut ? 1 : 1 - Math.exp(-k * dt); cp.lerp(v, e); cl.lerp(v2, e); cam.fov += (fov - cam.fov) * e; cut = false; cam.position.copy(cp); cam.lookAt(cl); cam.updateProjectionMatrix();
  }
  let lw = 0, lh = 0, prev = performance.now(), played = 0;
  let raf = 0;
  // A slow device draws fewer frames, but every frame catches up with real time.
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (now - prev > 700) prev = now - 50; // back from another tab: carry on, don't fast-forward
    while (now - prev > 50) advance(prev + 50, false);
    advance(now);
  }
  function advance(now, draw = true) {
    const w = canvas.clientWidth, h = canvas.clientHeight, real = Math.min(.05, (now - prev) / 1000); prev = now; if (!w || !h) return;
    if (w !== lw || h !== lh) { lw = w; lh = h; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; }
    const dt = real * slow; t += dt; played += real;
    if (mode === 'play') { targets(); if (running) { think -= dt; if (think < 0) { think = 9; decide(); } } else for (const p of P) { p.tx = clamp(p.tx, p.s ? -33 : .8, p.s ? -.8 : 33); p.max = 2.5; } }
    script(dt); for (const p of P) { move(p, dt); pose(p); }
    if (ball.fly) { const f = ball.fly; f.t += dt / f.d; const e = Math.min(1, f.t), to = f.to(); v.copy(ball.p); ball.p.lerpVectors(f.a, to, e); ball.p.y += Math.sin(e * Math.PI) * f.h; ballM.rotation.x += (ball.p.z - v.z) * 4; ballM.rotation.z -= (ball.p.x - v.x) * 4; if (f.t >= 1) { ball.fly = null; f.done(); } }
    else if (ball.holder && running) { const p = ball.holder, x = p.x + Math.sin(p.h) * .75, z = p.z + Math.cos(p.h) * .75; ballM.rotation.x += (z - ball.p.z) * 4; ballM.rotation.z -= (x - ball.p.x) * 4; ball.p.set(x, .2, z); }
    ballM.position.copy(ball.p);
    for (const k in inst) inst[k].instanceMatrix.needsUpdate = true;
    numL.updateMatrix(); num.matrix.multiplyMatrices(me.torso.matrixWorld, numL.matrix); num.matrixWorldNeedsUpdate = true;
    const far = camMode === 'wide' || camMode === 'attack'; ring.visible = tag.visible = far; ring.position.set(me.x, .03, me.z); const q = 1 + Math.sin(t * 4) * .07; ring.scale.set(q * 1.25, q * 1.25, 1); tag.position.set(me.x, 3.15, me.z);
    for (const n of nets) if (n.t < 1.6) { n.t += dt; const A = Math.exp(-3.2 * n.t) * Math.cos(n.t * 13) * 1.05, g = n.back.geometry.attributes.position; for (let i = 0; i < g.count; i++) { const dx = g.getX(i) - -n.d * n.x, dy = g.getY(i) - n.y; g.setZ(i, A * Math.exp(-(dx * dx + dy * dy) * .55)); } g.needsUpdate = true; }
    excite += (exciteTo - excite) * (1 - Math.exp(-3 * real)); const A = cb.instanceMatrix.array, B = ch.instanceMatrix.array; for (let i = 0; i < seats.length; i++) { const y = seats[i][1] + .4 + Math.max(0, Math.sin(now * .0075 + seats[i][3] + seats[i][0] * .12)) * excite * .75; A[i * 16 + 13] = y; B[i * 16 + 13] = y + .56; } cb.instanceMatrix.needsUpdate = ch.instanceMatrix.needsUpdate = true;
    cf.forEach((c, i) => { if (c.y > -1) { c.vy -= 5 * dt; c.vy = Math.max(c.vy, -1.7); c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; c.vx *= .985; c.vz *= .985; c.r += dt * 6; } o.position.set(c.x, c.y, c.z); o.rotation.set(c.r, c.r * .7 + i, 0); o.updateMatrix(); conf.setMatrixAt(i, o.matrix); }); conf.instanceMatrix.needsUpdate = true;
    if (boardTex) boardTex.offset.x -= real * .035; camera(real); if (!draw) return; R.render(S, cam); if (frame) frame();
  }
  const shade = (c, m) => new Color(c).multiplyScalar(m);
  const api = {
    teams({ home, away, side, kit, hi, on, slot = 8, name = '', number = 10, height = 180, weight = 75, skin = '#f0c8a0', hair = '#4a2c14', boards: signs = [] }) {
      meSide = side; me = P[side * 11 + slot]; scorer = null; tag.material.map?.dispose(); tag.material.map = drawTag(name); tag.material.needsUpdate = true;
      P.forEach((p) => { p.tall = p === me ? height / 180 : 1; p.wide = p === me ? clamp(1 + (weight / (height / 100) ** 2 - 22.8) * .03, .92, 1.16) : 1; const gk = !p.n, c = new Color(gk ? (p.s ? '#ff8a2b' : '#9a5cff') : p.s ? away : home), sk = new Color(p === me ? skin : skins[(p.i * 7 + 2) % 5]), sh = gk ? shade(c, .45) : p.s ? (c.r + c.g + c.b > 2 ? new Color('#1d2c46') : shade(c, .3)) : new Color('#f3f6fa'), hr = new Color(p === me ? hair : ['#1a1a1a', '#4a2c14', '#2a1a10', '#c9a04e'][p.i % 4]);
        inst.torso.setColorAt(p.i, c); inst.hips.setColorAt(p.i, sh); inst.head.setColorAt(p.i, sk); inst.hair.setColorAt(p.i, hr);
        for (const k of [0, 1]) { const n = p.i * 2 + k; inst.upper.setColorAt(n, c); inst.fore.setColorAt(n, gk ? c : sk); inst.thigh.setColorAt(n, sh); inst.shin.setColorAt(n, c); inst.boot.setColorAt(n, new Color(p === me ? '#ffd25a' : '#11161d')); } });
      for (const k in inst) inst[k].instanceColor.needsUpdate = true;
      const lum = new Color(side ? away : home), light = lum.r * .3 + lum.g * .6 + lum.b * .1 > .45; numMat.map?.dispose(); numMat.map = canvasTex(128, 144, (g) => { g.fillStyle = light ? '#132f70' : '#fff'; g.font = '800 112px "Rubik Variable",Arial'; g.textAlign = 'center'; g.fillText(String(number), 64, 112, 120); }); numMat.needsUpdate = true;
      const cols = [kit, kit, kit, hi, '#e8edf3', '#27384c', '#3b4c62', '#ffffff']; seats.forEach((s, i) => cb.setColorAt(i, new Color(cols[Math.floor(Math.random() * cols.length)]))); cb.instanceColor.needsUpdate = true; if (ch.instanceColor) ch.instanceColor.needsUpdate = true;
      boardTex?.dispose(); boardTex = canvasTex(1024, 64, (g) => { g.fillStyle = kit; g.fillRect(0, 0, 1024, 64); g.fillStyle = hi; g.fillRect(0, 58, 1024, 6); g.fillStyle = on; g.font = '700 36px "Rubik Variable",Arial'; g.textAlign = 'center'; signs.forEach((x, i) => g.fillText(x, 170 + i * 340, 43, 320)); }); boardTex.wrapS = RepeatWrapping; boardTex.repeat.set(2, 1); boardMat.map = boardTex; boardMat.needsUpdate = true;
      conf.count = CN; for (let i = 0; i < CN; i++) conf.setColorAt(i, new Color([kit, hi, '#fff', '#ffd25a'][i % 4])); conf.instanceColor.needsUpdate = true; api.kickoff(false);
    },
    kickoff(run) { clear(); mode = 'play'; running = false; camMode = 'wide'; cut = true; exciteTo = .1; shot = null; ball.fly = null; ball.p.set(0, .2, 0); ball.last = Math.random() < .5 ? 0 : 1; ball.holder = P[ball.last * 11 + 9]; snap(); for (const p of P) { p.x = p.tx = clamp(p.x, p.s ? -33 : .8, p.s ? -.8 : 33); } ball.holder.x = ball.last ? -.8 : .8; ball.holder.z = 0; running = !!run; think = .5; },
    // how: 'goal' | 'save' | 'block' | 'wide'. role: 'me' shoots, 'assist' lays it on,
    // otherwise a team-mate or a rival shoots.
    attack(s, role, how = 'goal') { clear(); const mine = role === 'me'; mode = 'attack'; camMode = 'attack'; seq = 0; exciteTo = .5; scorer = mine ? me : P[s * 11 + [9, 10, 5, 7][Math.floor(Math.random() * 4)]]; if (!mine && scorer === me) scorer = P[s * 11 + (me.n === 9 ? 10 : 9)]; if (role === 'assist') { const d = dirOf(s); me.x = d * 15; me.z = -7; ball.fly = null; ball.holder = me; ball.last = s; } shot = { st: 0, how, z: rnd(-6, 6), gz: rnd(1.6, 3.1) * (Math.random() < .5 ? -1 : 1), gy: rnd(.5, 1.9) }; if (Math.abs(scorer.x - dirOf(s) * 23) > 14) scorer.x = dirOf(s) * 11; },
    goal(s, big) { if (!scorer || scorer.s !== s) scorer = me; const d = dirOf(s); mode = 'celeb'; slow = 1; seq = 0; ball.holder = null; if (scorer.x * d < 15) { scorer.x = d * 23; scorer.z = 2; } scorer.tx = scorer.x - d * 2; scorer.tz = clamp(scorer.z + 5, -6, 14); camMode = 'celeb'; cut = true; exciteTo = big ? 1 : .22; if (big) for (const c of cf) Object.assign(c, { x: scorer.tx + rnd(-4, 4), y: rnd(3.5, 8), z: scorer.tz + rnd(-5, 2), vx: rnd(-2, 2), vy: rnd(0, 4), vz: rnd(-1.5, 1.5), r: rnd(0, 6) }); },
    pen() { clear(); mode = 'pen'; camMode = 'pen'; cut = true; running = false; shot = null; scorer = null; seq = 0; exciteTo = .35; const d = dirOf(meSide), k = P[meSide ? 0 : 11]; ball.fly = null; ball.holder = null; ball.p.set(d * (GX - 9.5), .2, 0); let i = 0; for (const p of P) { if (p === me) { p.x = p.tx = d * (GX - 13); p.z = p.tz = 2.1; } else if (p === k) { p.x = p.tx = d * (GX + 1); p.z = p.tz = 0; p.hidden = true; } else if (!p.n) { p.x = p.tx = -d * 33; p.z = p.tz = 0; } else { const q = i++; p.hidden = true; p.x = p.tx = d * (GX - 12.8 - (q % 3) * 1.1); p.z = p.tz = (q % 2 ? 1 : -1) * (5.6 + Math.floor(q / 2) * 1.25); p.face = [d * GX, 0]; } p.vx = p.vz = 0; p.h = p === k ? Math.atan2(-d, 0) : Math.atan2(d, 0); } gloves.forEach((q) => q.p.set(d * (GX - .35), 1.2, q.s * .62)); },
    shoot(i, ok, covered) { shot = { i, ok, covered, wide: !ok && !covered.includes(i), st: 0 }; seq = 0; scorer = null; },
    saved() { exciteTo = .08; },
    aim(i) { v.copy(penP(dirOf(meSide), i)).project(cam); return [(v.x + 1) * 50, (1 - v.y) * 50]; },
    onFrame(f) { frame = f; },
    clock: () => played * 1000, // ms actually animated; falls behind real time on a slow device
    dispose() { cancelAnimationFrame(raf); S.traverse((x) => { x.geometry?.dispose(); [x.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose?.(); }); }); R.dispose(); R.forceContextLoss(); },
    step: advance, // lets a test drive frames when the page is in the background
    state: () => ({ mode, camMode, calls: R.info.render.calls, tris: R.info.render.triangles }),
  };
  raf = requestAnimationFrame(tick); return api;
}
