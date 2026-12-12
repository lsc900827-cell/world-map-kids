// 태양계 탐험 – 소스 파일. 고친 뒤 tools/solar/build.sh 로 solar/app.js 를 다시 만들어요.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, D = Math.PI / 180;

// ---------- 천체 목록 (크기·거리는 보기 좋게 줄인 값) ----------
// r 반지름, a 궤도 반지름, e 이심률, inc 궤도 기울기(도), T 한 바퀴 도는 시간(초), spin 자전 시간(초, 음수는 거꾸로), tilt 자전축 기울기
const BODIES = [
  { id: 'sun', en: 'Sun', ko: '태양', kind: 'star', r: 8, spin: 70,
    fact: '태양계 한가운데서 빛과 따뜻한 열을 주는 커다란 별이에요.' },
  { id: 'mercury', en: 'Mercury', ko: '수성', kind: 'planet', r: 0.9, a: 17, P: 0.241, inc: 7, spin: 50, tilt: 0,
    fact: '태양과 가장 가까운, 가장 작은 행성이에요.' },
  { id: 'venus', en: 'Venus', ko: '금성', kind: 'planet', r: 1.6, a: 24, P: 0.615, inc: 3.4, spin: -70, tilt: 177,
    fact: '가장 뜨거운 행성이에요. 다른 행성과 반대로 돌아요.' },
  { id: 'earth', en: 'Earth', ko: '지구', kind: 'planet', r: 1.7, a: 32, P: 1, inc: 0, spin: 16, tilt: 23.4,
    fact: '우리가 사는 곳! 바다와 생물이 있는 행성이에요.' },
  { id: 'mars', en: 'Mars', ko: '화성', kind: 'planet', r: 1.2, a: 40, P: 1.88, inc: 1.9, spin: 17, tilt: 25,
    fact: '녹슨 흙으로 덮여 있어서 빨갛게 보여요.' },
  { id: 'ceres', en: 'Ceres', ko: '세레스', kind: 'dwarf', r: 0.6, a: 50, e: 0.08, P: 4.6, inc: 10.6, spin: 9, tilt: 4,
    fact: '화성과 목성 사이 소행성대에 사는 왜행성이에요.' },
  { id: 'jupiter', en: 'Jupiter', ko: '목성', kind: 'planet', r: 5.5, a: 72, P: 11.86, inc: 1.3, spin: 9, tilt: 3,
    fact: '가장 큰 행성이에요. 커다란 빨간 점은 아주 큰 폭풍이에요.' },
  { id: 'saturn', en: 'Saturn', ko: '토성', kind: 'planet', r: 4.6, a: 110, P: 29.5, inc: 2.5, spin: 10, tilt: 26.7, ring: true,
    fact: '얼음과 돌로 된 멋진 고리가 있어요.' },
  { id: 'uranus', en: 'Uranus', ko: '천왕성', kind: 'planet', r: 3, a: 140, P: 84, inc: 0.8, spin: -13, tilt: 97.8,
    fact: '옆으로 누운 채 굴러가듯 돌아요.' },
  { id: 'neptune', en: 'Neptune', ko: '해왕성', kind: 'planet', r: 2.9, a: 165, P: 165, inc: 1.8, spin: 14, tilt: 28,
    fact: '바람이 가장 세게 부는 파란 행성이에요.' },
  { id: 'pluto', en: 'Pluto', ko: '명왕성', kind: 'dwarf', r: 0.85, a: 188, e: 0.25, P: 248, inc: 17, spin: -14, tilt: 120, node: 110,
    fact: '얼음으로 된 커다란 하트 무늬가 있어요.' },
  { id: 'haumea', en: 'Haumea', ko: '하우메아', kind: 'dwarf', r: 0.8, a: 204, e: 0.19, P: 284, inc: 28, spin: 4, tilt: 10, node: 122,
    shape: [1, 0.44, 0.73], proc: 'haumea',
    fact: '럭비공처럼 길쭉하고 아주 빨리 빙글빙글 돌아요.' },
  { id: 'makemake', en: 'Makemake', ko: '마케마케', kind: 'dwarf', r: 0.75, a: 218, e: 0.16, P: 306, inc: 29, spin: 20, tilt: 10, node: 79,
    proc: 'makemake',
    fact: '아주 멀리 있는 불그스름한 얼음 왜행성이에요.' },
  { id: 'eris', en: 'Eris', ko: '에리스', kind: 'dwarf', r: 0.9, a: 232, e: 0.44, P: 559, inc: 44, spin: 40, tilt: 10, node: 36,
    proc: 'eris',
    fact: '명왕성만큼 크고, 가장 멀리 있는 왜행성 중 하나예요.' },

  // 위성 (p: 어느 행성의 달, a: 행성에서 거리, T: 한 바퀴 시간(초))
  { id: 'moon', en: 'Moon', say: 'The Moon', ko: '달', kind: 'moon', p: 'earth', r: 0.5, a: 3.6, T: 22, inc: 5,
    fact: '지구의 하나뿐인 달이에요. 밤하늘을 밝혀 줘요.' },
  { id: 'phobos', en: 'Phobos', ko: '포보스', kind: 'moon', p: 'mars', r: 0.2, a: 2.2, T: 5,
    fact: '감자처럼 울퉁불퉁하게 생긴 화성의 달이에요.' },
  { id: 'deimos', en: 'Deimos', ko: '데이모스', kind: 'moon', p: 'mars', r: 0.16, a: 3.1, T: 11,
    fact: '화성의 더 작고 먼 달이에요.' },
  { id: 'io', en: 'Io', ko: '이오', kind: 'moon', p: 'jupiter', r: 0.45, a: 8.6, T: 7,
    fact: '화산이 가장 많은, 노란 피자 같은 달이에요.' },
  { id: 'europa', en: 'Europa', ko: '유로파', kind: 'moon', p: 'jupiter', r: 0.4, a: 10.6, T: 11,
    fact: '두꺼운 얼음 아래에 바다가 숨어 있어요.' },
  { id: 'ganymede', en: 'Ganymede', ko: '가니메데', kind: 'moon', p: 'jupiter', r: 0.62, a: 13.2, T: 18,
    fact: '태양계에서 가장 큰 달이에요. 수성보다 커요!' },
  { id: 'callisto', en: 'Callisto', ko: '칼리스토', kind: 'moon', p: 'jupiter', r: 0.56, a: 16.2, T: 30,
    fact: '구덩이(크레이터)가 아주 많은 달이에요.' },
  { id: 'mimas', en: 'Mimas', ko: '미마스', kind: 'moon', p: 'saturn', r: 0.25, a: 12.4, T: 6,
    fact: '커다란 구덩이 하나가 눈처럼 보이는 달이에요.' },
  { id: 'enceladus', en: 'Enceladus', ko: '엔셀라두스', kind: 'moon', p: 'saturn', r: 0.3, a: 14.4, T: 9,
    fact: '얼음 분수를 하늘로 뿜어 올리는 하얀 달이에요.' },
  { id: 'titan', en: 'Titan', ko: '타이탄', kind: 'moon', p: 'saturn', r: 0.6, a: 19, T: 26, tint: [222, 160, 70, 0.75],
    fact: '두꺼운 주황색 구름에 싸인 토성의 가장 큰 달이에요.' },
  { id: 'titania', en: 'Titania', ko: '티타니아', kind: 'moon', p: 'uranus', r: 0.36, a: 6.6, T: 14,
    fact: '천왕성의 달 중에서 가장 커요.' },
  { id: 'triton', en: 'Triton', ko: '트리톤', kind: 'moon', p: 'neptune', r: 0.45, a: 6.2, T: -13,
    fact: '해왕성 주위를 거꾸로 도는 얼음 달이에요.' },
  { id: 'charon', en: 'Charon', ko: '카론', kind: 'moon', p: 'pluto', r: 0.45, a: 2.3, T: 14,
    fact: '명왕성과 서로 마주 보며 춤추듯 돌아요.' },
];
const BY = Object.fromEntries(BODIES.map(b => [b.id, b]));
// 영어 음성이 낯선 이름을 잘못 읽지 않도록 소리 나는 대로 적은 철자
const SAY = {
  makemake: 'Mah-kay Mah-kay', eris: 'Ee-riss', haumea: 'How-may-uh', ceres: 'Series',
  deimos: 'Dye-mus', phobos: 'Foe-bos', io: 'Eye-oh', ganymede: 'Gan-ih-meed', callisto: 'Kuh-liss-toe',
  mimas: 'My-mus', enceladus: 'En-sell-uh-dus', titania: 'Tih-tah-nee-uh', triton: 'Try-tun',
  charon: 'Kair-un', moon: 'The Moon',
};
for (const id in SAY) BY[id].say = SAY[id];
BY.venus.tint = [232, 200, 140, 0.72];
// 명왕성은 카론과 늘 같은 얼굴을 마주 봐요
BY.pluto.spin = BY.charon.T;

const KIND = { star: '별 · Star', planet: '행성 · Planet', dwarf: '왜행성 · Dwarf planet' };
const kindText = b => b.kind === 'moon' ? `${BY[b.p].ko}의 달 · Moon` : KIND[b.kind];

// ---------- 렌더러 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060f);
const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 6000);
const HOME_DIR = new THREE.Vector3(0, 0.8, 1).normalize();
const HOME_DIST = 340;
camera.position.copy(HOME_DIR).multiplyScalar(HOME_DIST);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.rotateSpeed = 0.6;
controls.minDistance = 4;
controls.maxDistance = 900;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

scene.add(new THREE.AmbientLight(0xffffff, 0.45));
const sunLight = new THREE.PointLight(0xfff4e0, 3.2, 0, 0);
scene.add(sunLight);

// ---------- 그림 불러오기 ----------
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const ICON = {};

function tinted(img, [r, g, b, k]) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255;
    const s = 0.55 + l * 0.6;
    p[i] = p[i] * (1 - k) + r * s * k; p[i + 1] = p[i + 1] * (1 - k) + g * s * k; p[i + 2] = p[i + 2] * (1 - k) + b * s * k;
  }
  x.putImageData(d, 0, 0); return c;
}

// 사진이 없는 먼 왜행성은 알려진 색으로 그린 그림이에요
function rand(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function procTex(kind) {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const pal = { eris: ['#e9e6e1', '#cfcac4', '#b9b3ad'], makemake: ['#c99a78', '#b07a5a', '#e3c3a5'], haumea: ['#e8e8ea', '#cdd0d6', '#b5b9c1'] }[kind];
  const R = rand(kind.length * 7919 + 13);
  x.fillStyle = pal[0]; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    const px = R() * W, py = R() * H, rr = 6 + R() * 40;
    const g = x.createRadialGradient(px, py, 0, px, py, rr);
    const col = pal[1 + (R() * 2 | 0)];
    g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00');
    x.fillStyle = g;
    for (const dx of [-W, 0, W]) { x.save(); x.translate(dx, 0); x.beginPath(); x.ellipse(px, py, rr * 1.6, rr, 0, 0, TAU); x.fill(); x.restore(); }
  }
  for (let i = 0; i < 60; i++) { // 작은 구덩이
    const px = R() * W, py = 20 + R() * (H - 40), rr = 2 + R() * 7;
    x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(px, py, rr * 1.4, rr, 0, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.ellipse(px + 1, py + 1, rr * 1.4, rr, 0, 0, TAU); x.stroke();
  }
  if (kind === 'haumea') { x.fillStyle = 'rgba(150,60,60,.35)'; x.beginPath(); x.ellipse(W * 0.3, H * 0.5, 30, 18, 0, 0, TAU); x.fill(); }
  return c;
}

async function textureFor(b) {
  let src;
  if (b.proc) src = procTex(b.proc);
  else {
    const img = await loadImg(`tex/${b.id}.webp`);
    src = b.tint ? tinted(img, b.tint) : img;
  }
  ICON[b.id] = src instanceof HTMLCanvasElement ? src.toDataURL('image/jpeg', 0.8) : `tex/${b.id}.webp`;
  const t = src instanceof HTMLCanvasElement ? new THREE.CanvasTexture(src) : new THREE.Texture(src);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// ---------- 별 배경 ----------
{
  const N = 5000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), R = rand(42);
  for (let i = 0; i < N; i++) {
    const u = R() * 2 - 1, th = R() * TAU, s = Math.sqrt(1 - u * u), d = 2500;
    pos.set([d * s * Math.cos(th), d * u, d * s * Math.sin(th)], i * 3);
    const br = 0.35 + R() ** 3 * 0.65, tone = R();
    col.set([br * (tone < 0.15 ? 0.8 : 1), br * 0.95, br * (tone > 0.85 ? 0.8 : 1)], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true })));
}

// 둥근 점 그림 (소행성대용)
const dotTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
})();
function belt(n, r0, r1, h, color, size, seed) {
  const pos = new Float32Array(n * 3), R = rand(seed);
  for (let i = 0; i < n; i++) {
    const r = r0 + (r1 - r0) * R(), th = R() * TAU;
    pos.set([r * Math.cos(th), (R() - 0.5) * h * (0.3 + R()), r * Math.sin(th)], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size, color, map: dotTex, transparent: true, depthWrite: false, opacity: 0.85 }));
  scene.add(p); return p;
}
const asteroidBelt = belt(2400, 45, 56, 2.2, 0x9a8f84, 0.35, 7);
const kuiperBelt = belt(2600, 180, 270, 22, 0x7f8db0, 0.9, 11);

// ---------- 궤도 계산 ----------
function orbitFrame(b) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (b.node || 0) * D, 0));
  q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (b.inc || 0) * D));
  return q;
}
function kepler(b, M) { // 평균 근점 이각 → 궤도 위의 점
  const e = b.e || 0; let E = M;
  for (let i = 0; i < 5; i++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = b.a * (Math.cos(E) - e), z = -b.a * Math.sqrt(1 - e * e) * Math.sin(E);
  return new THREE.Vector3(x, 0, z).applyQuaternion(b.q);
}

// ---------- 천체 만들기 ----------
const sphereGeo = new THREE.SphereGeometry(1, 64, 32);
const smallGeo = new THREE.SphereGeometry(1, 32, 16);
const pickList = [];

function orbitLine(b, center) {
  const pts = [];
  for (let i = 0; i <= 256; i++) pts.push(b.kind === 'moon' ? new THREE.Vector3(Math.cos(i / 256 * TAU) * b.a, 0, Math.sin(i / 256 * TAU) * b.a) : kepler(b, i / 256 * TAU));
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  const dwarf = b.kind === 'dwarf';
  const m = dwarf
    ? new THREE.LineDashedMaterial({ color: 0xc9a2ff, dashSize: 2, gapSize: 1.5, transparent: true, opacity: 0.45 })
    : new THREE.LineBasicMaterial({ color: b.kind === 'moon' ? 0x9fb4d8 : 0x6f8fd0, transparent: true, opacity: b.kind === 'moon' ? 0.3 : 0.45 });
  const l = new THREE.Line(g, m); if (dwarf) l.computeLineDistances();
  l.userData.base = m.opacity;
  center.add(l); return l;
}

async function build() {
  const texs = await Promise.all(BODIES.map(b => textureFor(b).catch(() => null)));
  BODIES.forEach((b, i) => {
    const tex = texs[i];
    b.group = new THREE.Group(); // 위치
    b.tiltG = new THREE.Group(); b.tiltG.rotation.z = (b.tilt || 0) * D; b.group.add(b.tiltG);
    let mat;
    if (b.kind === 'star') mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff });
    else mat = new THREE.MeshLambertMaterial({ map: tex, color: tex ? 0xffffff : 0x999999 });
    b.mesh = new THREE.Mesh(b.kind === 'moon' ? smallGeo : sphereGeo, mat);
    b.mesh.scale.setScalar(b.r);
    if (b.shape) b.mesh.scale.set(b.r * b.shape[0], b.r * b.shape[1], b.r * b.shape[2]);
    b.tiltG.add(b.mesh);
    b.th0 = (i * 2.39996) % TAU; // 처음 위치를 골고루 흩어 놓기
    b.reach = b.r;
    pickList.push(b);

    if (b.kind === 'star') {
      scene.add(b.group);
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
      const g = x.createRadialGradient(128, 128, 20, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,220,140,1)'); g.addColorStop(0.25, 'rgba(255,170,60,.55)'); g.addColorStop(0.6, 'rgba(255,120,30,.12)'); g.addColorStop(1, 'rgba(255,100,0,0)');
      x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.scale.setScalar(b.r * 5); b.group.add(s);
    } else if (b.kind === 'moon') {
      const P = BY[b.p];
      P.moons = P.moons || [];
      P.moons.push(b);
      if (!P.moonSys) {
        P.moonSys = new THREE.Group();
        P.moonSys.rotation.z = (P.id === 'earth' ? 5 : P.tilt || 0) * D;
        P.group.add(P.moonSys);
      }
      b.pivot = new THREE.Group(); P.moonSys.add(b.pivot);
      b.pivot.add(b.group); b.group.position.set(b.a, 0, 0);
      b.orbit = orbitLine(b, P.moonSys);
      P.reach = Math.max(P.reach, b.a + b.r);
    } else {
      b.q = orbitFrame(b);
      scene.add(b.group);
      b.orbit = orbitLine(b, scene);
    }
    if (b.ring) {
      const inner = b.r * 1.24, outer = b.r * 2.27;
      const g = new THREE.RingGeometry(inner, outer, 160, 1);
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let k = 0; k < p.count; k++) { const d = Math.hypot(p.getX(k), p.getY(k)); uv.setXY(k, (d - inner) / (outer - inner), 0.5); }
      const ring = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, color: 0xffffff }));
      loadImg('tex/saturn-ring.webp').then(img => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; ring.material.map = t; ring.material.needsUpdate = true; });
      ring.rotation.x = -Math.PI / 2;
      b.tiltG.add(ring);
      b.reach = Math.max(b.reach, outer);
    }
  });
  // 행성마다 달이 있으면 "달까지 포함한 크기"
  BODIES.forEach(b => { b.view = b.ring ? b.r * 2.6 : b.r; });
  makeChips();
  makeLabels();
  $('load').classList.add('done');
  setTimeout(() => $('load').remove(), 700);
}

// ---------- 시간 흐름 ----------
let simT = 0, playing = true;
const EARTH_YEAR = 80; // 지구가 한 바퀴 도는 데 80초
function place(dt) {
  if (playing) simT += dt;
  for (const b of BODIES) {
    if (b.kind === 'planet' || b.kind === 'dwarf') {
      const T = EARTH_YEAR * Math.sqrt(b.P);
      b.group.position.copy(kepler(b, b.th0 + TAU * simT / T));
    } else if (b.kind === 'moon') {
      b.pivot.rotation.y = b.th0 + TAU * simT / b.T;
    }
    if (b.spin && b.kind !== 'moon') b.mesh.rotation.y = TAU * simT / b.spin;
  }
  asteroidBelt.rotation.y = simT * TAU / 400;
  kuiperBelt.rotation.y = simT * TAU / 2600;
}

// ---------- 화면 크기 ----------
let shift = 0, shiftGoal = 0, shiftY = false; // 팝업이 열리면 화면 가운데를 옆(세로 화면은 아래)으로 옮겨요
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (shift) camera.setViewOffset(w, h, shiftY ? 0 : -shift, shiftY ? -shift : 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
function stepShift() {
  const land = innerWidth >= innerHeight;
  if (shiftY !== !land) { shiftY = !land; shift = 0; }
  shiftGoal = pop.hidden ? 0 : land ? (innerWidth > 700 ? (pop.offsetWidth + 12) / 2 : 0) : Math.min(innerHeight * 0.2, (pop.offsetHeight + 12) / 2);
  if (Math.abs(shiftGoal - shift) < 0.5) { if (shift !== shiftGoal) { shift = shiftGoal; resize(); } return; }
  shift += (shiftGoal - shift) * 0.12; resize();
}
addEventListener('resize', resize);

// ---------- 이름표 ----------
const labelBox = $('labels');
function makeLabels() {
  for (const b of BODIES) {
    const el = document.createElement('div');
    el.className = 'lab ' + b.kind;
    el.innerHTML = `<b>${b.ko}</b><i>${b.en}</i>`;
    labelBox.appendChild(el); b.label = el;
  }
}

// ---------- 화면 위치 계산 ----------
const tmp = new THREE.Vector3(), wp = new THREE.Vector3();
function screenOf(b) {
  b.group.getWorldPosition(wp);
  const dist = wp.distanceTo(camera.position);
  tmp.copy(wp).project(camera);
  const H = innerHeight, W = innerWidth;
  const rpx = b.r * (b.shape ? 0.7 : 1) / (dist * Math.tan(camera.fov * D / 2)) * H / 2;
  return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, z: tmp.z, rpx, dist };
}
function moonsShown(P) { // 행성에 가까이 갔을 때만 달 이름을 보여줘요
  P.group.getWorldPosition(wp);
  return wp.distanceTo(camera.position) < Math.max(P.reach * 7, 30);
}

let selected = null;
function updateLabels() {
  for (const b of BODIES) {
    const s = b.scr = screenOf(b);
    let show = s.z < 1 && s.x > -50 && s.x < innerWidth + 50 && s.y > -50 && s.y < innerHeight + 50;
    if (b.kind === 'moon') show = show && moonsShown(BY[b.p]);
    if (s.rpx > Math.min(innerWidth, innerHeight) * 0.3) show = false; // 너무 가까우면 숨기기
    b.visibleNow = show;
    if (b.orbit && b.kind === 'moon') b.orbit.visible = moonsShown(BY[b.p]);
    const el = b.label;
    if (!show) { if (!el.hidden) el.hidden = true; continue; }
    el.hidden = false;
    const off = (b.ring ? s.rpx * 1.3 : s.rpx) + 4;
    el.style.transform = `translate(${s.x.toFixed(1)}px,${(s.y + off).toFixed(1)}px) translateX(-50%)`;
    el.classList.toggle('sel', b === selected);
  }
}

// ---------- 누르기 ----------
function pick(x, y) {
  let best = null, bestScore = Infinity;
  for (const b of BODIES) {
    if (!b.visibleNow) continue;
    const s = b.scr, reach = Math.max(s.rpx * (b.ring ? 1.6 : 1.15), b.kind === 'moon' ? 22 : 28);
    const d = Math.hypot(x - s.x, y - s.y);
    let score = d / reach;
    // 이름표를 눌러도 돼요
    const off = (b.ring ? s.rpx * 1.3 : s.rpx) + 4;
    if (Math.abs(x - s.x) < 44 && y > s.y + off - 4 && y < s.y + off + 46) score = Math.min(score, 0.95);
    if (score < 1 && score < bestScore) { bestScore = score; best = b; }
  }
  return best;
}
let down = null;
canvas.addEventListener('pointerdown', e => {
  if (!e.isPrimary) { down = null; return; }
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
});
canvas.addEventListener('pointermove', e => {
  if (down && e.isPrimary && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down = null;
});
canvas.addEventListener('pointerup', e => {
  if (!down || !e.isPrimary) return;
  const ok = performance.now() - down.t < 600; down = null;
  if (!ok) return;
  const b = pick(e.clientX, e.clientY);
  if (b) select(b);
});

// ---------- 카메라 이동 ----------
let follow = null, fly = null;
const lastPos = new THREE.Vector3();
function worldPos(b, v = new THREE.Vector3()) { return b.group.getWorldPosition(v); }

function flyTo(b) {
  const start = { target: controls.target.clone(), dir: camera.position.clone().sub(controls.target).normalize(), dist: camera.position.distanceTo(controls.target) };
  let endDir, endDist;
  if (!b) { endDir = HOME_DIR.clone(); endDist = HOME_DIST; }
  else if (b.kind === 'star') { endDir = start.dir.clone().setY(Math.max(start.dir.y, 0.25)).normalize(); endDist = b.r * 4.5; }
  else {
    const p = worldPos(b);
    const toSun = p.clone().negate().normalize(); // 햇빛 받는 쪽에서 보기
    const side = new THREE.Vector3().crossVectors(toSun, new THREE.Vector3(0, 1, 0)).normalize();
    endDir = toSun.multiplyScalar(0.75).add(side.multiplyScalar(0.55)).add(new THREE.Vector3(0, b.ring ? 0.75 : 0.38, 0)).normalize();
    const big = b.moons && b.kind !== 'moon' ? Math.max(b.view * 3.4, b.reach * 1.9) : b.view * 4.2;
    endDist = Math.max(big, b.kind === 'moon' ? 1.6 : 2.6);
  }
  if (b) endDist *= Math.max(1, innerHeight / innerWidth); // 세로 화면에서는 조금 더 멀리서
  fly = { b, t: 0, dur: 1.6, start, endDir, endDist };
  follow = null;
  controls.enabled = false;
  controls.minDistance = b ? b.view * 1.5 : 4;
}
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function stepCamera(dt) {
  if (fly) {
    fly.t = Math.min(1, fly.t + dt / fly.dur);
    const k = ease(fly.t);
    const goal = fly.b ? worldPos(fly.b) : new THREE.Vector3();
    const tgt = fly.start.target.clone().lerp(goal, k);
    // 멀리 갈 때는 중간에 살짝 뒤로 물러나 전체를 보여줘요
    const hop = Math.sin(Math.PI * k) * Math.min(80, fly.start.target.distanceTo(goal) * 0.35);
    const dist = fly.start.dist * (1 - k) + fly.endDist * k + hop;
    const dir = fly.start.dir.clone().lerp(fly.endDir, k).normalize();
    controls.target.copy(tgt);
    camera.position.copy(tgt).addScaledVector(dir, dist);
    if (fly.t >= 1) {
      follow = fly.b; fly = null; controls.enabled = true;
      if (follow) worldPos(follow, lastPos);
    }
  } else if (follow) {
    const p = worldPos(follow);
    const d = p.clone().sub(lastPos);
    camera.position.add(d); controls.target.add(d);
    lastPos.copy(p);
  }
}

// ---------- 팝업 ----------
const pop = $('pop');
function icon(b, cls = 'ball') {
  const url = ICON[b.id] || '';
  return `<span class="${cls} ${b.kind}${b.ring ? ' ringed' : ''}" style="background-image:url('${url}')"></span>`;
}
function select(b) {
  if (selected && selected.orbit) selected.orbit.material.opacity = selected.orbit.userData.base;
  selected = b;
  if (b.orbit) b.orbit.material.opacity = Math.min(1, b.orbit.userData.base * 1.8);
  pop.querySelector('.pic').innerHTML = icon(b, 'ball big');
  pop.querySelector('.en').textContent = b.en;
  pop.querySelector('.ko').textContent = b.ko;
  pop.querySelector('.kind').textContent = kindText(b);
  pop.querySelector('.fact').textContent = b.fact;
  const fam = pop.querySelector('.fam');
  let list = [];
  if (b.moons) list = b.moons;
  else if (b.kind === 'moon') list = [BY[b.p], ...BY[b.p].moons.filter(m => m !== b)];
  fam.innerHTML = list.length ? `<span class="t">${b.moons ? '달' : '함께 도는 친구'}</span>` + list.map(m => `<button data-id="${m.id}">${icon(m, 'ball sm')}${m.ko}</button>`).join('') : '';
  fam.hidden = !list.length;
  pop.hidden = false;
  pop.style.animation = 'none'; pop.offsetWidth; pop.style.animation = '';
  document.querySelectorAll('#chips button').forEach(c => c.classList.toggle('on', c.dataset.id === b.id));
  say(b.say || b.en);
  flyTo(b);
}
pop.querySelector('.fam').addEventListener('click', e => { const t = e.target.closest('button'); if (t) select(BY[t.dataset.id]); });
$('close').onclick = () => { pop.hidden = true; speechSynthesis?.cancel(); };
$('say').onclick = () => selected && say(selected.say || selected.en);

// ---------- 아래쪽 천체 버튼 ----------
function makeChips() {
  const box = $('chips');
  box.innerHTML = BODIES.filter(b => b.kind !== 'moon').map(b =>
    `<button data-id="${b.id}" class="${b.kind}">${icon(b)}<b>${b.ko}</b></button>`).join('');
  box.addEventListener('click', e => { const t = e.target.closest('button'); if (t) select(BY[t.dataset.id]); });
}

// ---------- 오른쪽 버튼 ----------
$('all').onclick = () => {
  if (selected && selected.orbit) selected.orbit.material.opacity = selected.orbit.userData.base;
  selected = null; pop.hidden = true; flyTo(null);
  document.querySelectorAll('#chips button').forEach(c => c.classList.remove('on'));
};
$('play').onclick = () => {
  playing = !playing;
  $('play').classList.toggle('paused', !playing);
  $('play').setAttribute('aria-label', playing ? '멈추기' : '움직이기');
  $('play').querySelector('b').textContent = playing ? '멈춤' : '움직이기';
};
$('home').onclick = () => { location.href = '../index.html'; };
$('info').onclick = () => { $('credits').hidden = false; };
$('credits').addEventListener('click', e => { if (e.target.closest('.x') || e.target === $('credits')) $('credits').hidden = true; });

// ---------- 영어 음성 ----------
let voice = null;
function pickVoice() { const vs = speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang)); voice = vs.find(v => /google|samantha/i.test(v.name)) || vs[0] || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(t) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = 0.85; u.pitch = 1.1;
  const b = $('say'); u.onstart = () => b.classList.add('talk'); u.onend = u.onerror = () => b.classList.remove('talk');
  speechSynthesis.speak(u);
}

// ---------- 시작 ----------
const clock = new THREE.Timer();
resize();
build().then(() => {
  renderer.setAnimationLoop(() => {
    clock.update(); const dt = Math.min(clock.getDelta(), 0.1);
    stepShift();
    place(dt);
    stepCamera(dt);
    controls.update();
    updateLabels();
    renderer.render(scene, camera);
  });
});
setTimeout(() => $('hint')?.classList.add('off'), 7000);
canvas.addEventListener('pointerdown', () => $('hint')?.classList.add('off'), { once: true });
window.__solar = { BY, select, flyTo, camera, controls };
