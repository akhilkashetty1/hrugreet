import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const TAU = Math.PI * 2;
const rand = Math.random;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const C = (h) => new THREE.Color(h);

export const IS_MOBILE = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
const N = IS_MOBILE ? 14000 : 26000;

function buf() {
  return { pos: new Float32Array(N * 3), col: new Float32Array(N * 3), delay: new Float32Array(N) };
}
function setP(a, i, x, y, z) { a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; }
function setC(a, i, c) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }

/* ───────────────────────── SHAPES ───────────────────────── */

function shapeGalaxy() {
  const s = buf();
  const core = C('#ffb3cc').multiplyScalar(0.6), pink = C('#ff5c95'), violet = C('#9b4dff'), tmp = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const arm = i % 3;
    const r = Math.pow(rand(), 1.5) * 7.5 + 0.08;
    const a = (arm * TAU) / 3 + r * 0.8 + (rand() - 0.5) * 0.45;
    const sp = 0.25 + r * 0.07;
    setP(s.pos, i,
      Math.cos(a) * r + (rand() - 0.5) * sp,
      (rand() - 0.5) * 0.5 * Math.max(0.15, 1 - r / 7),
      Math.sin(a) * r + (rand() - 0.5) * sp);
    const t = r / 7.5;
    tmp.copy(core).lerp(pink, clamp(t * 2.2, 0, 1));
    if (t > 0.45) tmp.lerp(violet, (t - 0.45) * 1.4);
    if (rand() < 0.04) tmp.set('#ffffff');
    setC(s.col, i, tmp);
    s.delay[i] = rand() * 0.9;
  }
  return s;
}

function shapeText(text, font) {
  const W = 2048, H = 600;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  let size = 340;
  ctx.font = `${size}px ${font}`;
  while (ctx.measureText(text).width > W * 0.9 && size > 40) { size -= 10; ctx.font = `${size}px ${font}`; }
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, H / 2);
  const data = ctx.getImageData(0, 0, W, H).data;
  const pts = [];
  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    if (data[(y * W + x) * 4 + 3] > 130) {
      pts.push(x, y);
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  const s = buf();
  const worldW = 10;
  const sc = worldW / Math.max(1, maxX - minX);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const a = C('#ffd3e1'), b = C('#ff4d8d'), g = C('#ffc9a3'), tmp = new THREE.Color();
  const count = pts.length / 2 || 1;
  for (let i = 0; i < N; i++) {
    const k = Math.floor(rand() * count) * 2;
    const px = pts[k] + rand() * 2, py = pts[k + 1] + rand() * 2;
    const x = (px - cx) * sc, y = -(py - cy) * sc;
    setP(s.pos, i, x, y, (rand() - 0.5) * 0.3);
    const u = (px - minX) / Math.max(1, maxX - minX);
    tmp.copy(a).lerp(b, clamp(u * 1.6, 0, 1));
    if (u > 0.6) tmp.lerp(g, (u - 0.6) * 1.5);
    if (rand() < 0.05) tmp.set('#ffffff');
    setC(s.col, i, tmp);
    s.delay[i] = u * 1.4 + rand() * 0.35; // writes itself left → right
  }
  return { data: s, w: worldW, h: (maxY - minY) * sc };
}

// The parametric "mathematical rose" surface, sampled into particles,
// with a stem and two leaves. Blooms from the centre outwards.
function shapeRose() {
  const s = buf();
  const deep = C('#a5103a'), mid = C('#ff2a6d'), edge = C('#ffc0d3');
  const stemC = C('#1d5e36'), leafA = C('#1a5a33'), leafB = C('#4f9a68');
  const tmp = new THREE.Color();
  const nRose = Math.floor(N * 0.74), nStem = Math.floor(N * 0.1);
  const S = 2.4, base = 0.4;
  // layered petals: inner layers tight & upright, outer layers open with curled lips
  const K = 8, layers = [];
  let wsum = 0, ga = 0;
  for (let k = 0; k < K; k++) {
    const L = k / (K - 1);
    const petals = 3 + Math.round(L * 2);
    const lay = {
      L, petals,
      halfW: (Math.PI / petals) * 1.3,
      len: 0.65 + L * 0.45,
      lean: 0.04 + Math.pow(L, 1.5) * 0.6,
      r0: 0.02 + L * 0.14,
      y0: 0.3 * (1 - L),
      vary: Array.from({ length: 8 }, () => 0.82 + rand() * 0.3),
      off: (ga += 2.399963),
    };
    lay.w = lay.len * lay.len * 0.8 + 0.15;
    wsum += lay.w;
    layers.push(lay);
  }
  let i = 0;
  for (; i < nRose; i++) {
    let q = rand() * wsum, lay = layers[0];
    for (const l of layers) { q -= l.w; if (q <= 0) { lay = l; break; } }
    const p = Math.floor(rand() * lay.petals);
    const rim = rand() < 0.3;
    const v = rim ? 0.9 + rand() * 0.1 : Math.sqrt(rand());
    const u = rim ? rand() * 2 - 1 : (rand() * 2 - 1);
    const widthK = 0.3 + 0.7 * Math.sin(Math.min(1, v * 1.25) * Math.PI / 2);
    const a = lay.off + (p / lay.petals) * TAU + u * lay.halfW * widthK;
    const lk = lay.vary[p];
    const ang = lay.lean * Math.pow(v, 1.2);
    let rad = lay.r0 + lay.len * lk * v * Math.sin(ang) + Math.sin(Math.PI * v) * 0.14 * lay.L + u * u * (0.05 * lay.L + 0.06) * v;
    let y = lay.y0 + lay.len * lk * v * Math.cos(ang) - u * u * 0.32 * lay.len * v * v;
    if (v > 0.8) { const c = (v - 0.8) / 0.2; rad += c * c * 0.22 * lay.L; y -= c * c * 0.1 * lay.L; }
    setP(s.pos, i, Math.cos(a) * rad * S, y * S + base, Math.sin(a) * rad * S);
    tmp.copy(deep).lerp(mid, 0.3 + lay.L * 0.6);
    if (rim) tmp.lerp(edge, 0.35 + lay.L * 0.3);
    tmp.multiplyScalar(rim ? 1 : 0.4 + 0.45 * v);
    if (rand() < 0.012) tmp.set('#ffd9e6');
    setC(s.col, i, tmp);
    s.delay[i] = 0.7 + lay.L * 1.6 + v * 0.3;
  }
  // stem
  const stemPt = (u) => [Math.sin(u * Math.PI * 1.2) * 0.18, base + 0.05 - u * 3.4, Math.sin(u * 5) * 0.08];
  for (let k = 0; k < nStem; k++, i++) {
    const u = rand();
    const [cx, cy, cz] = stemPt(u);
    const a = rand() * TAU, rr = 0.05 + u * 0.015;
    setP(s.pos, i, cx + Math.cos(a) * rr, cy, cz + Math.sin(a) * rr);
    tmp.copy(stemC).multiplyScalar(0.8 + rand() * 0.4);
    setC(s.col, i, tmp);
    s.delay[i] = (1 - u) * 0.6;
  }
  // leaves
  const leaves = [{ u: 0.45, dir: 1, tilt: 0.35 }, { u: 0.68, dir: -1, tilt: 0.5 }];
  for (; i < N; i++) {
    const L = leaves[i % 2];
    const [bx, by, bz] = stemPt(L.u);
    const v = rand(), len = 1.25;
    const wmax = 0.4 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.9);
    const w = (rand() * 2 - 1) * wmax;
    const along = v * len;
    const x = bx + L.dir * along * Math.cos(L.tilt);
    const y = by + along * Math.sin(L.tilt) + 0.3 * v * v - 0.35 * w * w;
    const z = bz + w;
    setP(s.pos, i, x, y, z);
    tmp.copy(leafA).lerp(leafB, Math.abs(w) < 0.025 ? 0.8 : v * 0.3).multiplyScalar(0.6);
    setC(s.col, i, tmp);
    s.delay[i] = 0.35 + v * 0.5;
  }
  return s;
}

// An engagement ring: rose-gold band + faceted diamond
function shapeRing() {
  const s = buf();
  const gold = C('#ffc69a'), roseGold = C('#ff9cae'), tmp = new THREE.Color();
  const R = 1.65, r = 0.14;
  const nBand = Math.floor(N * 0.7), nGem = Math.floor(N * 0.25);
  let i = 0;
  for (; i < nBand; i++) {
    const u = rand() * TAU, v = rand() * TAU;
    setP(s.pos, i, (R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u) - 0.4, r * Math.sin(v));
    tmp.copy(gold).lerp(roseGold, 0.5 + 0.5 * Math.sin(u * 2));
    tmp.multiplyScalar(0.75 + 0.45 * Math.max(0, Math.cos(v - 0.8)));
    setC(s.col, i, tmp);
    s.delay[i] = ((u - Math.PI / 2 + TAU) % TAU) / TAU * 1.3;
  }
  // diamond
  const gy = R - 0.4 + r + 0.62;
  const girdle = 0.62, table = 0.36, crownH = 0.26, pavH = 0.66;
  const facet = (a) => Math.cos(Math.PI / 8) / Math.cos((a % (Math.PI / 4)) - Math.PI / 8);
  const gemCols = ['#ffffff', '#ffd0e2', '#cfe4ff', '#ffe9b8', '#e8ccff'].map((h) => C(h).multiplyScalar(0.42));
  for (let k = 0; k < nGem; k++, i++) {
    const a = rand() * TAU, f = facet(a), q = rand();
    let rr, yy;
    if (q < 0.45) { const t = rand(); rr = girdle * (1 - t); yy = -pavH * t; }          // pavilion
    else if (q < 0.8) { const t = rand(); rr = girdle + (table - girdle) * t; yy = crownH * t; } // crown
    else if (q < 0.93) { rr = table * Math.sqrt(rand()); yy = crownH; }               // table
    else { rr = girdle * rand() * 0.8; yy = (rand() - 0.6) * pavH * 0.8; }             // inner fire
    rr *= f;
    setP(s.pos, i, Math.cos(a) * rr, gy + yy, Math.sin(a) * rr);
    tmp.copy(gemCols[Math.floor(rand() * gemCols.length)]);
    setC(s.col, i, tmp);
    s.delay[i] = 1.3 + rand() * 0.6;
  }
  // prongs
  for (; i < N; i++) {
    const p = Math.floor(rand() * 4), a = Math.PI / 4 + p * Math.PI / 2, t = rand();
    const rr = 0.18 + t * (girdle * 0.95 - 0.18);
    setP(s.pos, i, Math.cos(a) * rr, R - 0.4 + r * 0.6 + t * 0.66, Math.sin(a) * rr);
    setC(s.col, i, gold);
    s.delay[i] = 1.1 + t * 0.3;
  }
  return s;
}

function shapeHeart() {
  const s = buf();
  const inner = C('#e0103f'), outer = C('#ff7eab'), glow = C('#ffd6e4'), tmp = new THREE.Color();
  const k = 0.145;
  for (let i = 0; i < N; i++) {
    const t = rand() * TAU;
    const sc = Math.pow(rand(), 0.3);
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const thick = 1.0 * Math.sqrt(Math.max(0, 1 - sc * sc)) + 0.06;
    setP(s.pos, i, x * sc * k, y * sc * k + 0.35, (rand() * 2 - 1) * thick);
    tmp.copy(inner).lerp(outer, sc);
    if (sc > 0.97) tmp.lerp(glow, 0.6);
    setC(s.col, i, tmp);
    s.delay[i] = sc * 1.0 + rand() * 0.25;
  }
  return s;
}

function shapeSky() {
  const s = buf();
  const cols = ['#ffd6e4', '#ff8fb5', '#ffffff', '#c9a7ff', '#ffb38a'].map(C);
  const tmp = new THREE.Color();
  for (let i = 0; i < N; i++) {
    setP(s.pos, i, (rand() - 0.5) * 44, (rand() - 0.5) * 28, -26 + rand() * 30);
    tmp.copy(cols[Math.floor(rand() * cols.length)]).multiplyScalar(0.55 + rand() * 0.5);
    setC(s.col, i, tmp);
    s.delay[i] = rand() * 1.0;
  }
  return s;
}

function shapeBurst() {
  const s = buf();
  const tmp = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const u = rand() * 2 - 1, a = rand() * TAU, rr = 6 + rand() * 12, q = Math.sqrt(1 - u * u);
    setP(s.pos, i, q * Math.cos(a) * rr, u * rr, q * Math.sin(a) * rr);
    tmp.setHSL(0.92 + rand() * 0.1, 0.9, 0.6 + rand() * 0.3);
    setC(s.col, i, tmp);
    s.delay[i] = rand() * 0.12;
  }
  return s;
}

/* ───────────────────────── SCENE ───────────────────────── */

const VERT = /* glsl */`
  attribute float aSize;
  attribute float aRand;
  attribute vec3 color;
  uniform float uTime;
  uniform float uSize;
  uniform float uPR;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    vec3 p = position;
    p += 0.025 * vec3(sin(uTime * 0.9 + aRand * 31.0), cos(uTime * 0.8 + aRand * 17.0), sin(uTime * 0.7 + aRand * 11.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.7 + 0.3 * sin(uTime * (1.5 + aRand * 2.0) + aRand * 60.0);
    gl_PointSize = uSize * aSize * tw * uPR / max(0.5, -mv.z);
    vColor = color;
    vTw = tw;
  }
`;
const FRAG = /* glsl */`
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 1.8);
    gl_FragColor = vec4(vColor, a * uOpacity * (0.6 + 0.4 * vTw));
  }
`;

function makeBackground() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(256, 230, 10, 256, 256, 380);
  grd.addColorStop(0, '#2c0b24');
  grd.addColorStop(0.5, '#160516');
  grd.addColorStop(1, '#050106');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class LoveScene {
  constructor(canvas, cfg) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, IS_MOBILE ? 1.5 : 1.75));
    this.renderer.setSize(innerWidth, innerHeight);
    this.scene = new THREE.Scene();
    this.scene.background = makeBackground();
    this.camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 120);
    this.camera.position.set(0, 0, 12);

    this.tilt = new THREE.Group();
    this.spin = new THREE.Group();
    this.tilt.add(this.spin);
    this.scene.add(this.tilt);

    const nameT = shapeText(cfg.her, '"Great Vibes", cursive');
    const finT = shapeText(cfg.finaleText, '"Great Vibes", cursive');
    this.shapes = {
      galaxy: { data: shapeGalaxy(), w: 15, h: 5, tilt: 1.0, spin: 0.07, dur: 2.4, op: 0.8, y: 0.2, petals: 0.5 },
      name:   { data: nameT.data, w: nameT.w, h: nameT.h + 1, tilt: 0, spin: 0, dur: 2.2, op: 1, y: 0.9, petals: 0.6, arc: 0.6 },
      rose:   { data: shapeRose(), w: 5.6, h: 7.5, tilt: 0.35, spin: 0.22, dur: 2.4, op: 0.9, y: 0.9, petals: 1 },
      ring:   { data: shapeRing(), w: 4.4, h: 5.5, tilt: 0.2, spin: 0.55, dur: 2.2, op: 0.75, y: 0.3, petals: 0.6 },
      heart:  { data: shapeHeart(), w: 5.2, h: 5.4, tilt: 0, sway: 0.45, dur: 2.2, op: 1, y: 1.3, petals: 0.8, beat: true },
      sky:    { data: shapeSky(), fixed: true, tilt: 0, spin: 0.012, dur: 2.6, op: 0.75, y: 0, petals: 0.45 },
      burst:  { data: shapeBurst(), fixed: true, tilt: 0, spin: 0.1, dur: 1.3, op: 1, y: 0, petals: 1, arc: 0.3 },
      finale: { data: finT.data, w: finT.w, h: finT.h + 1, tilt: 0, spin: 0, dur: 2.4, op: 1, y: 0.9, petals: 1, arc: 0.8 },
    };

    // particle buffers
    const geo = new THREE.BufferGeometry();
    this.base = new Float32Array(this.shapes.sky.data.pos);
    this.from = new Float32Array(this.base);
    this.fromCol = new Float32Array(this.shapes.sky.data.col).fill(0);
    this.disp = new Float32Array(N * 3);
    this.arcV = new Float32Array(N * 3);
    const sizes = new Float32Array(N), rnd = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      sizes[i] = rand() < 0.03 ? 2.4 + rand() * 1.5 : 0.6 + rand() * 1.0;
      rnd[i] = rand();
      const u = rand() * 2 - 1, a = rand() * TAU, q = Math.sqrt(1 - u * u), m = 0.8 + rand() * 2.2;
      this.arcV[i * 3] = q * Math.cos(a) * m; this.arcV[i * 3 + 1] = u * m; this.arcV[i * 3 + 2] = q * Math.sin(a) * m;
    }
    this.posAttr = new THREE.BufferAttribute(new Float32Array(this.base), 3).setUsage(THREE.DynamicDrawUsage);
    this.colAttr = new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.posAttr);
    geo.setAttribute('color', this.colAttr);
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
    this.uniforms = {
      uTime: { value: 0 }, uSize: { value: IS_MOBILE ? 30 : 34 },
      uPR: { value: this.renderer.getPixelRatio() }, uOpacity: { value: 0.0 },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, uniforms: this.uniforms,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.spin.add(this.points);

    this.makePetals();

    this.scene.add(new THREE.AmbientLight(0xffc4d6, 0.9));
    const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(3, 6, 5); this.scene.add(dl);
    const pl = new THREE.PointLight(0xff4d8d, 30, 30); pl.position.set(-4, -2, 6); this.scene.add(pl);

    // post
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.85, 0.6, 0.12);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    // interaction
    this.pointer = new THREE.Vector2(9, 9);
    this.pointerT = -10;
    this.ray = new THREE.Raycaster();
    this.inv = new THREE.Matrix4();
    this.o = new THREE.Vector3(); this.d = new THREE.Vector3(); this.tv = new THREE.Vector3();
    addEventListener('pointermove', (e) => {
      this.pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      this.pointerT = performance.now() / 1000;
    }, { passive: true });

    this.hold = 0;
    this.current = 'sky';
    this.target = this.shapes.sky;
    this.start = performance.now() / 1000;
    this.spinY = 0;
    this.scale = 1;
    this.last = performance.now() / 1000;
    this.t0 = this.last;

    addEventListener('resize', () => this.resize());
    this.renderer.setAnimationLoop(() => this.tick());
  }

  makePetals() {
    const count = IS_MOBILE ? 34 : 64;
    const sh = new THREE.Shape();
    sh.moveTo(0, -0.2);
    sh.bezierCurveTo(0.22, -0.12, 0.27, 0.16, 0.09, 0.25);
    sh.quadraticCurveTo(0, 0.2, -0.09, 0.25);
    sh.bezierCurveTo(-0.27, 0.16, -0.22, -0.12, 0, -0.2);
    const g = new THREE.ShapeGeometry(sh, 10);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, -x * x * 2.4 + (y + 0.2) * (y + 0.2) * 0.4);
    }
    g.computeVertexNormals();
    this.petalMat = new THREE.MeshStandardMaterial({
      color: '#ff7fa6', emissive: '#5a0a26', emissiveIntensity: 0.7, roughness: 0.5,
      side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false,
    });
    this.petals = new THREE.InstancedMesh(g, this.petalMat, count);
    this.petals.frustumCulled = false;
    this.pData = [];
    for (let i = 0; i < count; i++) this.pData.push(this.newPetal(true));
    this.dummy = new THREE.Object3D();
    this.scene.add(this.petals);
  }

  newPetal(anywhere) {
    return {
      x: (rand() - 0.5) * 22, y: anywhere ? (rand() - 0.5) * 16 : 9 + rand() * 3, z: -8 + rand() * 13,
      vy: 0.35 + rand() * 0.5, rx: rand() * TAU, ry: rand() * TAU, rz: rand() * TAU,
      sx: (rand() - 0.5) * 1.5, sy: (rand() - 0.5) * 1.5, sz: (rand() - 0.5) * 1.5,
      ph: rand() * TAU, s: 0.6 + rand() * 0.9,
    };
  }

  setShape(name) {
    if (name === this.current || !this.shapes[name]) return;
    this.current = name;
    this.from.set(this.base);
    this.fromCol.set(this.colAttr.array);
    this.target = this.shapes[name];
    this.start = performance.now() / 1000;
  }

  resize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
    this.composer.setSize(innerWidth, innerHeight);
    this.bloom.setSize(innerWidth, innerHeight);
  }

  tick() {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - this.last);
    this.last = now;
    const t = now - this.t0;
    const sh = this.target;
    this.uniforms.uTime.value = t;
    const lerp = 1 - Math.pow(0.02, dt);

    // morph
    const T = now - this.start;
    const B = this.base, F = this.from, FC = this.fromCol, CA = this.colAttr.array;
    const tp = sh.data.pos, tc = sh.data.col, dl = sh.data.delay, A = this.arcV;
    if (T < sh.dur + 3) {
      const arcK = sh.arc ?? 1;
      for (let i = 0; i < N; i++) {
        let e = clamp((T - dl[i]) / sh.dur, 0, 1);
        e = easeInOut(e);
        const a = Math.sin(Math.PI * e) * arcK;
        const j = i * 3;
        B[j] = F[j] + (tp[j] - F[j]) * e + A[j] * a;
        B[j + 1] = F[j + 1] + (tp[j + 1] - F[j + 1]) * e + A[j + 1] * a;
        B[j + 2] = F[j + 2] + (tp[j + 2] - F[j + 2]) * e + A[j + 2] * a;
        CA[j] = FC[j] + (tc[j] - FC[j]) * e;
        CA[j + 1] = FC[j + 1] + (tc[j + 1] - FC[j + 1]) * e;
        CA[j + 2] = FC[j + 2] + (tc[j + 2] - FC[j + 2]) * e;
      }
      this.colAttr.needsUpdate = true;
    }

    // group transforms
    this.tilt.rotation.x += (sh.tilt - this.tilt.rotation.x) * lerp * 0.6;
    if (sh.spin) this.spinY += sh.spin * dt;
    else if (sh.sway) this.spinY += (Math.sin(t * 0.6) * sh.sway - this.spinY) * lerp * 0.5;
    else {
      const goal = Math.round(this.spinY / TAU) * TAU;
      this.spinY += (goal - this.spinY) * lerp * 0.5;
    }
    this.spin.rotation.y = this.spinY;

    const vh = 2 * this.camera.position.z * Math.tan((this.camera.fov * Math.PI) / 360);
    const vw = vh * this.camera.aspect;
    let fit = sh.fixed ? 1 : Math.min(1, (vw * 0.88) / sh.w, (vh * 0.78) / sh.h);
    if (sh.beat) {
      const rate = 1.15 + this.hold * 3.2;
      const x = (t * rate) % 1;
      const beat = Math.exp(-Math.pow((x - 0.08) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((x - 0.28) / 0.05, 2));
      fit *= 1 + beat * (0.04 + this.hold * 0.1);
    }
    this.scale += (fit - this.scale) * lerp * 0.7;
    this.tilt.scale.setScalar(this.scale);
    const portrait = this.camera.aspect < 0.8;
    const yGoal = sh.fixed ? 0 : sh.y + (portrait ? vh * 0.08 : 0);
    this.tilt.position.y += (yGoal - this.tilt.position.y) * lerp * 0.6;
    this.uniforms.uOpacity.value += (sh.op - this.uniforms.uOpacity.value) * lerp * 0.5;
    this.bloom.strength = 0.85 + this.hold * 0.9;

    // pointer repulsion (in the particles' local space)
    const P = this.posAttr.array, D = this.disp;
    const active = now - this.pointerT < 1.5 && !sh.fixed;
    if (active) {
      this.scene.updateMatrixWorld();
      this.ray.setFromCamera(this.pointer, this.camera);
      this.inv.copy(this.points.matrixWorld).invert();
      this.o.copy(this.ray.ray.origin).applyMatrix4(this.inv);
      this.d.copy(this.ray.ray.origin).addScaledVector(this.ray.ray.direction, 10).applyMatrix4(this.inv).sub(this.o).normalize();
    }
    const ox = this.o.x, oy = this.o.y, oz = this.o.z, dx = this.d.x, dy = this.d.y, dz = this.d.z;
    const R = 0.85 / Math.max(0.4, this.scale), R2 = R * R;
    const decay = Math.pow(0.9, dt * 60);
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      const bx = B[j], by = B[j + 1], bz = B[j + 2];
      if (active) {
        const vx = bx - ox, vy = by - oy, vz = bz - oz;
        const tt = vx * dx + vy * dy + vz * dz;
        const px = vx - dx * tt, py = vy - dy * tt, pz = vz - dz * tt;
        const d2 = px * px + py * py + pz * pz;
        if (d2 < R2 && d2 > 1e-6) {
          const dd = Math.sqrt(d2), f = (1 - dd / R) * 0.09 / dd;
          D[j] += px * f; D[j + 1] += py * f; D[j + 2] += pz * f;
        }
      }
      D[j] *= decay; D[j + 1] *= decay; D[j + 2] *= decay;
      P[j] = bx + D[j]; P[j + 1] = by + D[j + 1]; P[j + 2] = bz + D[j + 2];
    }
    this.posAttr.needsUpdate = true;

    // petals
    this.petalMat.opacity += ((sh.petals ?? 0.5) * 0.9 - this.petalMat.opacity) * lerp * 0.3;
    for (let i = 0; i < this.pData.length; i++) {
      const p = this.pData[i];
      p.y -= p.vy * dt;
      p.x += Math.sin(t * 0.7 + p.ph) * 0.35 * dt;
      p.rx += p.sx * dt; p.ry += p.sy * dt; p.rz += p.sz * dt;
      if (p.y < -9) this.pData[i] = this.newPetal(false);
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(p.rx, p.ry, p.rz);
      this.dummy.scale.setScalar(p.s);
      this.dummy.updateMatrix();
      this.petals.setMatrixAt(i, this.dummy.matrix);
    }
    this.petals.instanceMatrix.needsUpdate = true;

    // camera parallax
    const mx = this.pointer.x > 5 ? 0 : this.pointer.x, my = this.pointer.y > 5 ? 0 : this.pointer.y;
    this.camera.position.x += (mx * 0.7 - this.camera.position.x) * lerp * 0.3;
    this.camera.position.y += (my * 0.45 - this.camera.position.y) * lerp * 0.3;
    this.camera.lookAt(0, 0, 0);

    this.composer.render();
  }
}
