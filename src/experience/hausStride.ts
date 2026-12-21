import * as THREE from 'three';
import { flavors } from '../data/flavors';
import { BOTTLE_DIMS } from '../three/bottleGeometry';
import {
  createBottleInstance,
  loadBottleAssetPack,
  type BottleAssetPack,
  type BottleInstance,
} from '../three/bottleFactory';
import { createIngredientConfetti } from '../three/ingredientConfetti';
import { getFlavorSplashUrls } from '../three/sauceSplash';
import { createGlassStudioEnvironment } from '../three/studioEnv';
import { cropBit, loadCutout } from './cutout';

type AddHandler = (quantity?: number) => void;

type StepCopy = { head: string | null; cap: string; ang: number };

const FLAVOR_STEPS: Record<string, StepCopy[]> = {
  chili: [
    {
      head: 'THE OG,<br>FIRST',
      cap: 'The sauce that started it all.<br>Smoked chili, roasted habanero, raw honey.',
      ang: 0,
    },
    {
      head: 'CLEAN<br>SMOKE',
      cap: 'Natural mesquite smoke.<br>Balanced warmth, never harsh.',
      ang: 180,
    },
    {
      head: 'WHAT’S<br>INSIDE',
      cap: 'Smoked chili, habanero,<br>raw honey, and spice.',
      ang: 360,
    },
    { head: null, cap: 'There’s room<br>at the table.', ang: 720 },
  ],
  verde: [
    {
      head: 'BRIGHT<br>&amp; GREEN',
      cap: 'Charred tomatillo meets<br>smoked garlic and jalapeño.',
      ang: 0,
    },
    {
      head: 'ROASTED<br>GARLIC',
      cap: 'Fire-kissed depth with<br>a crisp citrus finish.',
      ang: 180,
    },
    {
      head: 'WHAT’S<br>INSIDE',
      cap: 'Tomatillo, jalapeño,<br>smoked garlic, and cilantro.',
      ang: 360,
    },
    { head: null, cap: 'Fresh heat for<br>every plate.', ang: 720 },
  ],
  mango: [
    {
      head: 'SWEET<br>MEETS HEAT',
      cap: 'Ripe Alphonso mango balanced<br>by fiery bhut jolokia.',
      ang: 0,
    },
    {
      head: 'GHOST<br>KICK',
      cap: 'Tropical brightness first,<br>slow creeping flame after.',
      ang: 180,
    },
    {
      head: 'WHAT’S<br>INSIDE',
      cap: 'Alphonso mango, ghost pepper,<br>and fresh ginger.',
      ang: 360,
    },
    { head: null, cap: 'Bold, bright,<br>unforgettable.', ang: 720 },
  ],
  scorpion: [
    {
      head: 'BUILT<br>TO STING',
      cap: 'Trinidad scorpion heat<br>grounded by roasted red pepper.',
      ang: 0,
    },
    {
      head: 'AGED<br>FIRE',
      cap: 'Slow-aged vinegar sharpens<br>every drop of serious heat.',
      ang: 180,
    },
    {
      head: 'WHAT’S<br>INSIDE',
      cap: 'Trinidad scorpion, red pepper,<br>and aged vinegar.',
      ang: 360,
    },
    { head: null, cap: 'Proceed with<br>respect.', ang: 720 },
  ],
  bourbon: [
    {
      head: 'CHARRED<br>&amp; BOLD',
      cap: 'Kentucky bourbon richness<br>layered over smoked chipotle.',
      ang: 0,
    },
    {
      head: 'DARK<br>MOLASSES',
      cap: 'Velvety blackstrap sweetness<br>made for ribs and wings.',
      ang: 180,
    },
    {
      head: 'WHAT’S<br>INSIDE',
      cap: 'Kentucky bourbon, molasses,<br>and smoked chipotle.',
      ang: 360,
    },
    { head: null, cap: 'Smoke, oak,<br>and swagger.', ang: 720 },
  ],
};

function getSteps(flavorIndex: number): StepCopy[] {
  const id = flavors[flavorIndex]?.id ?? 'chili';
  return FLAVOR_STEPS[id] ?? FLAVOR_STEPS.chili;
}

const ICONS = [
  '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
  '<path d="M12 21V9"/><path d="M12 9c-2-1-3-3-3-5 2 0 3 2 3 5zM12 9c2-1 3-3 3-5-2 0-3 2-3 5z"/><path d="M12 14c-2-1-3-3-3-5 2 0 3 2 3 5zM12 14c2-1 3-3 3-5-2 0-3 2-3 5z"/>',
  '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
];

const SLOTS = [
  [0, 0, 472, 0, 0],
  [258, 24, 326, 4, 16],
  [462, 46, 298, 8, 26],
  [668, 80, 276, 12, 34],
  [868, 118, 258, 15, 40],
];

const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const easeIO = (t: number) => t * t * (3 - 2 * t);
const sineIO = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const D2R = Math.PI / 180;

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const Y = (t: number) => ((ay * t + by) * t + cy) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const e = X(t) - x;
      const d = dX(t);
      if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    if (t < 0 || t > 1 || Math.abs(X(t) - x) > 1e-4) {
      let lo = 0;
      let hi = 1;
      t = x;
      for (let i = 0; i < 30; i += 1) {
        if (X(t) < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
    }
    return Y(t);
  };
}

const GLIDE = bezier(0.25, 0.75, 0.2, 1);
const ENTER = bezier(0.16, 1, 0.3, 1);

function mix(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`;
}

function rgba(h: string, a: number) {
  const p = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  return `rgba(${p.join(',')},${a})`;
}

const mctx = document.createElement('canvas').getContext('2d');
function textW(s: string, font = '"Archivo Black"') {
  if (!mctx) return s.length * 50;
  mctx.font = `400 100px ${font}`;
  return mctx.measureText(s).width;
}

function soft(el: HTMLElement, swap: () => void, o = 220, g = 60, i = 380) {
  if (RM) {
    swap();
    return;
  }
  const node = el as HTMLElement & { _sw?: number; _out?: Animation };
  clearTimeout(node._sw);
  node._out?.cancel();
  node._out = el.animate(
    [
      { translate: '0 0', opacity: 1 },
      { translate: '0 -10px', opacity: 0 },
    ],
    { duration: o, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' },
  );
  node._sw = window.setTimeout(() => {
    swap();
    node._out?.cancel();
    node._out = undefined;
    el.animate(
      [
        { translate: '0 14px', opacity: 0 },
        { translate: '0 0', opacity: 1 },
      ],
      { duration: i, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
    );
  }, o + g);
}

function fadeIn(el: HTMLElement, dur: number, delay: number, to = 1) {
  el.style.opacity = String(to);
  if (!RM) {
    el.animate([{ opacity: 0 }, { opacity: to }], {
      duration: dur,
      delay,
      fill: 'backwards',
      easing: 'ease',
    });
  }
}

type PlaceState = {
  x: number;
  y: number;
  h: number;
  rz: number;
  ry: number;
  rx: number;
  z: number;
  op: number;
  shadow?: number;
  sx?: number;
  sy?: number;
};

export function bootHausStride(onAdd: AddHandler) {
  const canvas = $('#gl') as HTMLCanvasElement;
  if (!canvas) return () => undefined;

  let vw = innerWidth;
  let vh = innerHeight;
  let phone = vw < 820;
  let now = performance.now();
  const root = document.documentElement;
  const body = document.body;
  const hero = $('#flavors');
  const arc = $('#arc');
  const titleEl = $('#title');
  const countEl = $('#count');
  const playBtn = $('#play');
  const autoBtn = $('#auto');
  const autoIco = $('#autoIco');
  const inside = $('#inside');
  const inFront = $('#inFront');
  const inDark = $('#inDark');
  const inNum = $('#inNum');
  const inBar = $('#inBar');
  const inHead = $('#inHead');
  const inCap = $('#inCap');
  const inIcons = $('#inIcons');
  const storm = $('#storm');
  const shop = $('#shop');
  const cardsEl = $('#cards');
  const range = $('#range');
  const reveal = $('#reveal');
  const rings = $('#rings');
  const bitsEl = $('#bits');
  const backFrame = $('#backFrame');
  const frontFrame = $('#frontFrame');
  const nav = document.querySelector('.site-nav') as HTMLElement | null;
  const pill = $('#pill');
  const hl = $('#hl');
  const basket = $('#basket');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const studioEnv = createGlassStudioEnvironment(renderer);
  scene.environment = studioEnv;
  scene.environmentIntensity = 1.15;
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  const keyL = new THREE.DirectionalLight(0xfff6ec, 2.2);
  keyL.position.set(-0.9, 1.4, 2.2);
  scene.add(keyL);
  const fillL = new THREE.DirectionalLight(0xeef4ff, 0.95);
  fillL.position.set(1.8, 0.4, 1.6);
  scene.add(fillL);
  const rimL = new THREE.DirectionalLight(0xfff0df, 1.25);
  rimL.position.set(0.2, 1.1, -2.0);
  scene.add(rimL);
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 4000);
  const MAXA = renderer.capabilities.getMaxAnisotropy();

  let BH = BOTTLE_DIMS.height;
  let bottlePack: BottleAssetPack | null = null;
  const confetti = createIngredientConfetti(flavors[0].id);
  scene.add(confetti.group);
  const carouselDof = document.getElementById('carouselDof') as HTMLElement | null;
  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(30,18,40,.55)');
    g.addColorStop(1, 'rgba(30,18,40,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const TEX: { f: THREE.CanvasTexture; b: THREE.CanvasTexture; bit: HTMLCanvasElement }[] = [];

  let GS = new THREE.PlaneGeometry(1.45, 1.06 * BH);

  function tex(c: HTMLCanvasElement) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, MAXA);
    return t;
  }

  function backCanvas(front: HTMLCanvasElement, flavor: (typeof flavors)[number]) {
    const W = front.width;
    const H = front.height;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d')!;
    x.save();
    x.translate(W, 0);
    x.scale(-1, 1);
    x.drawImage(front, 0, 0);
    x.restore();
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = mix(flavor.color, '#1c1a1f', 0.28);
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
    const ink = mix(flavor.color, '#1c1a1f', 0.78);
    x.fillStyle = ink;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = `400 ${0.09 * W}px "Archivo Black"`;
    x.fillText('HAUS', W / 2, 0.18 * H);
    x.font = `500 ${0.038 * W}px "DM Mono"`;
    x.fillText(flavor.name.toUpperCase(), W / 2, 0.24 * H, 0.78 * W);
    x.fillStyle = 'rgba(255,255,255,.92)';
    x.beginPath();
    x.roundRect(0.16 * W, 0.3 * H, 0.68 * W, 0.34 * H, 0.03 * W);
    x.fill();
    x.fillStyle = ink;
    x.textAlign = 'left';
    x.font = `400 ${0.05 * W}px "Archivo Black"`;
    x.fillText('INSIDE', 0.22 * W, 0.35 * H);
    x.font = `400 ${0.032 * W}px "DM Mono"`;
    const notes = flavor.notes.replace(/\.$/, '').split(', ');
    notes.forEach((note, i) => x.fillText(note, 0.22 * W, 0.41 * H + i * 0.045 * H, 0.56 * W));
    x.textAlign = 'center';
    x.font = `500 ${0.034 * W}px "DM Mono"`;
    x.fillText('ALL NATURAL · GLUTEN-FREE · VEGAN', W / 2, 0.7 * H, 0.78 * W);
    x.fillText('MADE IN THE USA', W / 2, 0.76 * H);
    x.font = `500 ${0.03 * W}px "DM Mono"`;
    x.fillText('THERE’S ROOM AT THE TABLE', W / 2, 0.84 * H, 0.78 * W);
    return c;
  }

  class Bar {
    bottle: BottleInstance;
    g: THREE.Group;
    sm: THREE.MeshBasicMaterial;
    sh: THREE.Mesh;
    fl = 0;
    j = 0;
    inHero = false;

    constructor(pack: BottleAssetPack) {
      this.bottle = createBottleInstance(pack, 0, this);
      this.g = this.bottle.root;
      this.sm = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
      this.sh = new THREE.Mesh(GS, this.sm);
      this.sh.renderOrder = -1;
      scene.add(this.g, this.sh);
    }

    setFlav(i: number) {
      if (this.fl === i) return;
      this.fl = i;
      this.bottle.setFlavor(i);
    }

    hide() {
      this.g.visible = this.sh.visible = false;
    }

    place(s: PlaceState) {
      const v = s.op > 0.01;
      this.g.visible = v;
      this.sh.visible = v;
      if (!v) return;
      const k = s.h / BH;
      const sx = s.sx ?? 1;
      const sy = s.sy ?? 1;
      this.g.position.set(s.x - vw / 2, vh / 2 - s.y, s.z);
      this.g.scale.set(k * sx, k * sy, k);
      this.g.rotation.set(s.rx * D2R, s.ry * D2R, -s.rz * D2R, 'ZYX');
      this.bottle.setOpacity(s.op);
      this.sh.position.set(s.x - vw / 2, vh / 2 - s.y - 0.05 * s.h, s.z - 0.34 * s.h);
      this.sh.rotation.set(0, 0, -s.rz * D2R);
      this.sh.scale.set(k * Math.max(0.55, 0.8 + 0.2 * Math.abs(Math.cos(s.ry * D2R))), k, 1);
      this.sm.opacity = 0.48 * s.op * (s.shadow ?? 1);
      this.sh.visible = this.sm.opacity > 0.003;
    }

    dispose() {
      this.bottle.dispose();
      this.sm.dispose();
    }
  }

  let U = 1;
  let spread = 1;
  let cx = 0;
  let cy = 0;
  let heroH = 0;
  let kFrame = 1;
  let curFl = 0;
  let pos = -2.6;
  let target = 0;
  let tween: {
    from: number;
    to: number;
    t0: number;
    dur: number;
    ease: (x: number) => number;
    fl: number;
    dir: number;
  } | null = null;
  let revealS: { c: string; t0: number } | null = null;
  let entered = false;
  let lastInteract = 0;
  let autoOn = !RM;
  let drag: {
    x0: number;
    pos0: number;
    id: number;
    on: boolean;
    lx: number;
    lt: number;
    v: number;
  } | null = null;
  const pool: Bar[] = [];
  const trav: { bar: Bar | null } = { bar: null };
  let step = -1;
  let ang = 0;
  let flip: { from: number; to: number; t0: number; dur: number } | null = null;
  const storms: {
    el: HTMLElement;
    own: boolean;
    bit: number;
    a: number;
    ph: number;
    spin: number;
    sz: number;
    w: number;
    h: number;
  }[] = [];
  const ss = { on: false, cur: 0, to: 0 };
  let last = performance.now();
  let raf = 0;
  let phoneCentered = false;
  let activeNav = -1;
  let disposed = false;

  function sizeTitle() {
    const n = flavors[curFl].name.toUpperCase();
    if (phone) {
      const base = clamp(0.125 * vw, 40, 64);
      const w = Math.max(...n.split(' ').map((s) => textW(s)));
      titleEl.style.fontSize = `${Math.min(base, ((vw - 36) * 100) / w)}px`;
    } else titleEl.style.fontSize = `${Math.min(96 * U, (760 * U * 100) / textW(n))}px`;
  }

  function titleSet(name: string) {
    const set = document.createElement('span');
    set.className = 'set';
    name
      .toUpperCase()
      .split(' ')
      .forEach((w, wi, a) => {
        const wd = document.createElement('span');
        wd.className = 'wd';
        [...w].forEach((ch) => {
          const s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch;
          wd.appendChild(s);
        });
        set.appendChild(wd);
        if (wi < a.length - 1) set.appendChild(document.createTextNode(' '));
      });
    return set;
  }

  function setTitle(name: string, dir = 1, anim = true) {
    const old = titleEl.querySelector('.set:not(.old)') as HTMLElement | null;
    const nw = titleSet(name);
    titleEl.querySelectorAll('.set.old').forEach((e) => e.remove());
    sizeTitle();
    if (old && anim && !RM) {
      old.classList.add('old');
      Object.assign(old.style, { position: 'absolute', left: '0', right: '0', top: '0' });
      const ch = old.querySelectorAll('.ch');
      ch.forEach((c, i) =>
        c.animate(
          [
            { transform: 'translateY(0)', opacity: 1 },
            { transform: `translateY(${-110 * dir}%)`, opacity: 0 },
          ],
          { duration: 300, delay: i * 11, easing: 'cubic-bezier(.45,0,.75,.3)', fill: 'forwards' },
        ),
      );
      window.setTimeout(() => old.remove(), 320 + ch.length * 11);
      titleEl.appendChild(nw);
      nw.querySelectorAll('.ch').forEach((c, i) =>
        c.animate(
          [
            { transform: `translateY(${110 * dir}%)`, opacity: 0 },
            { transform: 'translateY(0)', opacity: 1 },
          ],
          { duration: 620, delay: 120 + i * 22, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
        ),
      );
    } else {
      old?.remove();
      titleEl.appendChild(nw);
    }
    titleEl.setAttribute('aria-label', name);
  }

  const BITPOS = [
    [0.12, 0.2, 120, -18, 0],
    [0.86, 0.18, 96, 22, 2],
    [0.07, 0.74, 84, 12, 3],
    [0.655, 0.15, 78, -10, 4],
    [0.205, 0.885, 70, 30, 1],
  ];
  const bitEls = BITPOS.map(([x, y, , r], i) => {
    const e = document.createElement('i');
    e.className = `bit b${i}`;
    e.style.left = `${x * 100}%`;
    e.style.top = `${y * 100}%`;
    e.style.setProperty('--r', `${r}deg`);
    bitsEl.appendChild(e);
    return e;
  });

  function paintBit(el: HTMLElement, index: number, variant = 0) {
    const flavor = flavors[index];
    if (!flavor) return;
    const urls = getFlavorSplashUrls(flavor.id);
    if (!urls.length) return;
    el.style.backgroundImage = `url(${urls[variant % urls.length]})`;
    el.style.backgroundSize = 'contain';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundPosition = 'center';
  }

  function sizeBits() {
    bitEls.forEach((e, i) => {
      const s = BITPOS[i][2];
      const base = s * U * (phone ? 1.45 : 1.25);
      e.style.width = `${base}px`;
      e.style.height = `${base}px`;
      paintBit(e, curFl, i);
    });
  }

  function startBits() {
    bitEls.forEach((e, i) => {
      if (RM) {
        e.style.opacity = '0.55';
        return;
      }
      fadeIn(e, 900, 260 + 90 * i, 0.88);
      const sx = (i % 2 ? -1 : 1) * (20 + (i % 3) * 8);
      const sy = -(26 + (i % 4) * 7);
      const rot = (i % 2 ? 1 : -1) * (14 + (i % 3) * 5);
      e.animate(
        [
          { transform: 'translate(0px,0px) rotate(0deg) scale(0.96)' },
          { transform: `translate(${sx * 0.6}px,${sy * 0.85}px) rotate(${rot * 0.7}deg) scale(1.04)` },
          { transform: `translate(${sx}px,${sy}px) rotate(${rot}deg) scale(1.0)` },
          { transform: `translate(${sx * 0.25}px,${sy * 0.3}px) rotate(${rot * 0.25}deg) scale(0.97)` },
          { transform: 'translate(0px,0px) rotate(0deg) scale(0.96)' },
        ],
        {
          duration: 6200 + 850 * i,
          iterations: Infinity,
          easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)',
          composite: 'add',
        },
      );
    });
  }

  function interact() {
    lastInteract = now;
  }

  function autoGlyph() {
    autoIco.innerHTML = autoOn
      ? '<rect x="2" y="1.5" width="2.2" height="7" rx="1.1"/><rect x="5.8" y="1.5" width="2.2" height="7" rx="1.1"/>'
      : '<path d="M3 1.6 8.6 5 3 8.4z"/>';
    autoBtn.setAttribute('aria-pressed', String(autoOn));
  }

  function arcState(k: number, j: number): PlaceState {
    const a = Math.min(Math.abs(k), 4);
    const i = Math.floor(a);
    const f = a - i;
    const A = SLOTS[i];
    const B = SLOTS[Math.min(i + 1, 4)];
    const sg = k < 0 ? -1 : 1;
    const b = RM ? -1 : Math.sin((now / 4600) * 2 * Math.PI + 1.37 * j);
    return {
      x: cx + lerp(A[0], B[0], f) * sg * U * spread,
      y: cy + lerp(A[1], B[1], f) * U - (0.5 * b + 0.5) * 9 * U,
      h: lerp(A[2], B[2], f) * U,
      rz: lerp(A[3], B[3], f) * sg + 0.4 * b,
      ry: lerp(A[4], B[4], f) * sg,
      rx: 0,
      z: -Math.abs(k) * 34 * U,
      op: 1 - clamp((Math.abs(k) - 3.3) / 0.6),
      shadow: 1,
    };
  }

  function goTo(t: number, o: { dur?: number; ease?: (x: number) => number; now?: boolean } = {}) {
    if (revealS) finishReveal();
    const from = pos;
    const nf = mod(t, 5);
    const dir = t >= target ? 1 : -1;
    target = t;
    if (RM) {
      pos = t;
      tween = null;
      if (nf !== curFl) changeFlavour(nf, dir);
      return;
    }
    const d = Math.abs(t - from);
    tween = {
      from,
      to: t,
      t0: now,
      dur: o.dur ?? 650 + 160 * Math.max(0, Math.round(d) - 1),
      ease: o.ease ?? GLIDE,
      fl: nf !== curFl && !o.now ? nf : -1,
      dir,
    };
    if (o.now && nf !== curFl) changeFlavour(nf, dir);
  }

  function changeFlavour(i: number, dir: number) {
    curFl = i;
    const c = flavors[i].color;
    if (RM) root.style.setProperty('--flav', c);
    else {
      revealS = { c, t0: now };
      reveal.style.setProperty('--rv', c);
      reveal.classList.add('go');
      drawReveal(0);
    }
    setTitle(flavors[i].name, dir, true);
    soft(countEl, () => {
      countEl.textContent = String(i + 1).padStart(2, '0');
    });
    document.querySelectorAll('.card').forEach((e, k) => e.classList.toggle('live', k === i));
    bitEls.forEach((el, idx) => paintBit(el, i, idx));
    confetti.setFlavor(flavors[i].id);
    if (step >= 0 && step < 4) {
      soft(
        inHead,
        () => {
          inHead.innerHTML = headHTML(step);
          sizeHead();
        },
        240,
        40,
        460,
      );
      soft(
        inCap,
        () => {
          inCap.innerHTML = getSteps(i)[step].cap;
        },
        240,
        40,
        460,
      );
    }
  }

  function drawReveal(e: number) {
    const hr = hero.getBoundingClientRect();
    const x = cx;
    const y = cy;
    const R =
      1.45 *
      Math.max(
        Math.hypot(x, y),
        Math.hypot(hr.width - x, y),
        Math.hypot(x, hr.height - y),
        Math.hypot(hr.width - x, hr.height - y),
      );
    const r = R * e;
    const f = Math.max(60, 0.35 * r);
    const m = `radial-gradient(circle at ${x}px ${y}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
    reveal.style.webkitMaskImage = m;
    reveal.style.maskImage = m;
  }

  function finishReveal() {
    if (!revealS) return;
    root.style.setProperty('--flav', revealS.c);
    reveal.style.setProperty('--rv', 'transparent');
    reveal.style.webkitMaskImage = reveal.style.maskImage = '';
    reveal.classList.remove('go');
    revealS = null;
  }

  function heroRatio() {
    const r = hero.getBoundingClientRect();
    return clamp((Math.min(vh, r.bottom) - Math.max(0, r.top)) / r.height);
  }

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function hitBar(e: PointerEvent) {
    ndc.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const objs: THREE.Object3D[] = [];
    [...pool, trav.bar].forEach((b) => {
      if (b && b.g.visible && b.inHero) objs.push(...b.bottle.pickMeshes);
    });
    const h = ray.intersectObjects(objs, false)[0];
    return h ? (h.object.userData.bar as Bar) : null;
  }

  function headHTML(i: number) {
    const steps = getSteps(curFl);
    if (steps[i].head) return steps[i].head as string;
    return flavors[curFl].name
      .toUpperCase()
      .split(' ')
      .map((w) => (w.length > 9 ? `<span class="small">${w}</span>` : w))
      .join('<br>');
  }

  function sizeHead() {
    const lines = inHead.innerHTML.split('<br>').map((s) => s.replace(/<[^>]+>/g, ''));
    const base = phone ? 40 : 88;
    const lim = phone ? 358 : 600;
    const w = Math.max(
      ...lines.map((s, i) => textW(s) * (inHead.innerHTML.split('<br>')[i].includes('small') ? 0.72 : 1)),
    );
    inHead.style.fontSize = `${Math.min(base, (lim * 100) / w)}px`;
  }

  function setStep(s: number, instant: boolean) {
    const prev = step;
    step = s;
    [...inIcons.children].forEach((b, i) => b.classList.toggle('on', i === s));
    const swapText = () => {
      inHead.innerHTML = headHTML(s);
      sizeHead();
      inNum.textContent = String(s + 1).padStart(2, '0');
      inCap.innerHTML = getSteps(curFl)[s].cap;
    };
    const to = getSteps(curFl)[s].ang;
    if (instant || RM || prev < 0) {
      swapText();
      ang = to;
      flip = null;
      return;
    }
    const half = clamp(Math.abs(to - ang) / 180, 0.4, 2);
    const dur = 720 * half;
    flip = { from: ang, to, t0: now, dur };
    const at = 0.38 * Math.min(dur, 720);
    window.setTimeout(() => {
      soft(
        inHead,
        () => {
          inHead.innerHTML = headHTML(s);
          sizeHead();
        },
        240,
        40,
        460,
      );
      soft(
        inNum,
        () => {
          inNum.textContent = String(s + 1).padStart(2, '0');
        },
        240,
        40,
        460,
      );
      soft(
        inCap,
        () => {
          inCap.innerHTML = getSteps(curFl)[s].cap;
        },
        240,
        40,
        460,
      );
    }, at);
  }

  function sizeStorm() {
    const base = 0.095 * Math.min(vw, vh);
    storms.forEach((p, idx) => {
      p.w = base * p.sz;
      p.h = base * p.sz;
      p.el.style.width = `${p.w}px`;
      p.el.style.height = `${p.h}px`;
      paintBit(p.el, curFl, idx);
    });
  }

  function mixState(A: PlaceState, B: PlaceState, t: number): PlaceState {
    const o = {} as PlaceState;
    (['x', 'y', 'h', 'rz', 'ry', 'rx', 'z', 'op', 'shadow'] as const).forEach((k) => {
      o[k] = lerp(A[k] ?? 0, B[k] ?? 0, t);
    });
    return o;
  }

  function pokeScale(t0: number) {
    if (!t0) return [1, 1];
    const t = (now - t0) / 500;
    if (t >= 1) return [1, 1];
    const K = [
      [0, 1, 1],
      [0.3, 1.06, 0.93],
      [0.6, 0.97, 1.04],
      [1, 1, 1],
    ];
    let i = 0;
    while (t > K[i + 1][0]) i += 1;
    const f = easeIO((t - K[i][0]) / (K[i + 1][0] - K[i][0]));
    return [lerp(K[i][1], K[i + 1][1], f), lerp(K[i][2], K[i + 1][2], f)];
  }

  function flyToCart(src: HTMLElement) {
    onAdd(1);
    if (RM || !basket) return;
    const r = src.getBoundingClientRect();
    const br = basket.getBoundingClientRect();
    const el = document.createElement('img');
    el.className = 'flyer';
    el.src = (src as HTMLImageElement).src || flavors[curFl].image;
    Object.assign(el.style, {
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    });
    document.body.appendChild(el);
    const dx = br.left + br.width / 2 - (r.left + r.width / 2);
    const dy = br.top + br.height / 2 - (r.top + r.height / 2);
    const k = Math.min(0.2, 30 / r.height);
    const lift = Math.min(160, 0.35 * Math.abs(dy) + 60);
    const a = el.animate(
      [
        { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(${0.4 * dx}px,${0.4 * dy - lift}px) scale(${0.45 + k}) rotate(-10deg)`,
          opacity: 1,
          offset: 0.45,
        },
        { transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(-18deg)`, opacity: 0.15 },
      ],
      { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' },
    );
    a.onfinish = () => {
      el.remove();
      basket.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }],
        { duration: 320, easing: 'ease-out' },
      );
    };
  }

  const cards = flavors.map((flavor, i) => {
    const c = document.createElement('div');
    c.className = 'card';
    c.style.setProperty('--c', flavor.color);
    c.style.setProperty('--i', String(i));
    const words = flavor.name.toUpperCase().split(' ');
    const l1 = words.length > 2 ? words.slice(0, 2).join(' ') : words[0];
    const l2 = words.length > 2 ? words.slice(2).join(' ') : words.slice(1).join(' ');
    c.innerHTML = `<div class="nm disp">${l1}<br>${l2}</div><img class="pk" alt="${flavor.name}" src="${flavor.image}" /><button class="add" type="button" aria-label="Add ${flavor.name} to the cart"><svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12"/></svg></button>`;
    cardsEl.appendChild(c);
    const st = {
      el: c,
      pk: c.querySelector('.pk') as HTMLImageElement,
      tx: 0,
      ty: 0,
      poke: 0,
      down: false,
    };
    if (FINE) {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        st.tx = (e.clientX - r.left) / r.width - 0.5;
        st.ty = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `translateY(-8px) rotateX(${-st.ty * 12}deg) rotateY(${st.tx * 12}deg)${st.down ? ' scale(.97)' : ''}`;
        c.style.boxShadow = '0 24px 40px -18px rgba(40,30,20,.35)';
      });
      c.addEventListener('pointerleave', () => {
        st.tx = st.ty = 0;
        st.down = false;
        c.style.transform = '';
        c.style.boxShadow = '';
      });
    }
    c.addEventListener('pointerdown', () => {
      st.down = true;
      c.style.transform = `${c.style.transform || ''} scale(.97)`;
    });
    st.pk.addEventListener('click', () => {
      if (RM) return;
      if (c.classList.contains('live') && body.classList.contains('gl')) st.poke = now;
      else {
        st.pk.classList.remove('poke');
        void st.pk.offsetWidth;
        st.pk.classList.add('poke');
      }
    });
    c.querySelector('.add')?.addEventListener('click', (e) => {
      e.stopPropagation();
      flyToCart(st.pk);
    });
    return st;
  });
  cards[curFl].el.classList.add('live');

  function sizeCards() {
    cards.forEach((st) => {
      const nm = st.el.querySelector('.nm') as HTMLElement;
      const lines = nm.innerHTML.split('<br>');
      const w = Math.max(...lines.map((s) => textW(s)));
      const cw = st.el.clientWidth || (phone ? Math.min(vw * 0.68, 300) : (vw * 258) / 1440);
      const base = phone ? 26 : (30.5 * vw) / 1440;
      nm.style.fontSize = `${Math.min(base, (0.86 * cw * 100) / w)}px`;
    });
  }

  const pack: Array<number | null> = [null, null, null];
  let packTouched = false;
  const SLOTP = [
    [50.2, 37],
    [34.8, 59.3],
    [64.8, 59.3],
  ];
  const glow = $('#glow');
  const thumbsEl = $('#thumbs');
  const buy = $('#buy') as HTMLButtonElement;
  const buyL = $('#buyL');
  const slotEls = SLOTP.map(([x, y], i) => {
    const s = document.createElement('div');
    s.className = 'slot';
    s.style.left = `${x}%`;
    s.style.top = `${y}%`;
    s.innerHTML =
      '<img class="b" alt="" /><button class="x" type="button" aria-label="Remove"><svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg></button>';
    s.querySelector('.x')?.addEventListener('click', () => {
      if (pack[i] == null) return;
      packTouched = true;
      pack[i] = null;
      drawPack();
    });
    glow.appendChild(s);
    return s;
  });

  flavors.forEach((flavor, i) => {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'th';
    t.style.setProperty('--c', flavor.color);
    t.innerHTML = `<span class="sq"><img alt="" src="${flavor.image}" /><span class="tk"></span></span><span class="l">${flavor.short}</span>`;
    t.addEventListener('click', () => {
      packTouched = true;
      addToPack(i);
    });
    thumbsEl.appendChild(t);
  });

  function addToPack(i: number) {
    const k = pack.indexOf(null);
    if (k < 0) return;
    pack[k] = i;
    drawPack(k);
    glow.style.setProperty('--g', rgba(flavors[i].color, 0.72));
    glow.classList.remove('pulse');
    void glow.offsetWidth;
    glow.classList.add('pulse');
  }

  function drawPack(fresh = -1) {
    slotEls.forEach((s, k) => {
      const f = pack[k];
      const b = s.querySelector('.b') as HTMLImageElement;
      if (f == null) {
        s.classList.remove('full');
        return;
      }
      b.src = TEX[f]?.f.image.toDataURL('image/png') || flavors[f].image;
      if (k === fresh) {
        s.classList.remove('full');
        void s.offsetWidth;
      }
      s.classList.add('full');
    });
    [...thumbsEl.children].forEach((t, i) => {
      const n = pack.filter((p) => p === i).length;
      const tk = t.querySelector('.tk') as HTMLElement;
      tk.classList.toggle('on', n > 0);
      tk.textContent = n > 1 ? String(n) : '✓';
    });
    const left = pack.filter((p) => p == null).length;
    if (!buy.classList.contains('done')) {
      buy.disabled = left > 0;
      buyL.textContent = left ? `Pick ${left} more` : 'Add to cart';
    }
  }

  function navFrame() {
    if (!nav || !pill || !hl) return;
    const links = [...pill.querySelectorAll('a')];
    const secs = ['flavors', 'inside', 'shop', 'range'].map((id) => document.getElementById(id));
    let a = 0;
    secs.forEach((s, i) => {
      if (s && s.getBoundingClientRect().top < vh * 0.35) a = i;
    });
    if (a !== activeNav) {
      activeNav = a;
      links.forEach((l, i) => l.classList.toggle('on', i === a));
      const l = links[a];
      if (l) {
        const pr = pill.getBoundingClientRect();
        const r = l.getBoundingClientRect();
        hl.style.left = `${r.left - pr.left}px`;
        hl.style.width = `${r.width}px`;
      }
    }
    nav.classList.toggle('light', a === 2);
    nav.classList.toggle('dark', a === 3);
  }

  function resize() {
    vw = innerWidth;
    vh = innerHeight;
    phone = vw < 820;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.75 : 2));
    renderer.setSize(vw, vh, false);
    canvas.style.height = `${vh}px`;
    const D = clamp(1500 * Math.min(vw / 1440, vh / 900), 1000, 2200);
    camera.position.set(0, 0, D);
    camera.fov = (2 * Math.atan(vh / 2 / D)) / D2R;
    camera.aspect = vw / vh;
    camera.near = 10;
    camera.far = 4 * D;
    camera.updateProjectionMatrix();
    heroH = hero.clientHeight;
    if (phone) {
      U = Math.min(vw / 560, heroH / 980);
      spread = 1.02;
      cx = vw / 2;
      cy = heroH * 0.4;
    } else {
      U = Math.min(vw / 1440, vh / 900);
      spread = 1;
      cx = vw / 2;
      cy = heroH / 2 - 78 * U;
    }
    kFrame = phone ? Math.min(vw / 390, vh / 780) : Math.min(vw / 1440, vh / 900);
    backFrame.style.setProperty('--k', String(kFrame));
    frontFrame.style.setProperty('--k', String(kFrame));
    sizeTitle();
    sizeBits();
    sizeStorm();
    sizeCards();
    sizeHead();
    if (TEX.length) frame(performance.now(), true);
  }

  function frame(t: number, still = false) {
    if (disposed) return;
    const dt = Math.min(64, t - last);
    last = t;
    now = t;
    if (ss.on && !still) {
      ss.cur += (ss.to - ss.cur) * (1 - Math.exp(-dt / 120));
      if (Math.abs(ss.to - ss.cur) < 0.5) {
        ss.cur = ss.to;
        ss.on = false;
      }
      scrollTo(0, ss.cur);
    }
    if (tween) {
      const k = clamp((now - tween.t0) / tween.dur);
      pos = lerp(tween.from, tween.to, tween.ease(k));
      if (tween.fl >= 0 && k >= 0.12) {
        const f = tween.fl;
        tween.fl = -1;
        changeFlavour(f, tween.dir);
      }
      if (k >= 1) {
        pos = tween.to;
        tween = null;
      }
    }
    if (revealS) {
      const k = clamp((now - revealS.t0) / 420);
      drawReveal(GLIDE(k));
      if (k >= 1) finishReveal();
    }
    if (entered && autoOn && !drag && !document.hidden && now - lastInteract >= 3200 && heroRatio() >= 0.6) {
      goTo(target + 1);
      lastInteract = now;
    }

    const hr = hero.getBoundingClientRect();
    const heroTop = hr.top;
    const sr = inside.getBoundingClientRect();
    const shopR = shop.getBoundingClientRect();
    const p1 = clamp(1 - sr.top / vh);
    const p3 = clamp((vh - shopR.top) / (0.7 * vh));
    if (carouselDof) {
      carouselDof.style.opacity = String(1 - clamp(p1 * 3.2));
    }
    const sp = clamp(-sr.top / (sr.height - vh));
    const st = Math.floor(Math.min(sp, 0.759) / 0.19);
    const q = clamp((sp - 0.76) / 0.24);
    if (st !== step) setStep(st, step < 0);
    if (flip) {
      const k = clamp((now - flip.t0) / flip.dur);
      ang = lerp(flip.from, flip.to, sineIO(k));
      if (k >= 1) {
        ang = flip.to;
        flip = null;
      }
    }
    const vis = sr.top < vh && sr.bottom > 0;
    inFront.style.visibility = vis ? 'visible' : 'hidden';
    if (!vis) {
      storms.forEach((p) => {
        p.el.style.visibility = 'hidden';
      });
    } else {
      const pinY = sr.top > 0 ? sr.top : sr.bottom < vh ? sr.bottom - vh : 0;
      inFront.style.transform = `translateY(${pinY}px)`;
      const fo = 1 - clamp(4 * q);
      frontFrame.style.opacity = String(fo);
      inNum.style.opacity = String(fo);
      inDark.style.opacity = String(clamp(3.5 * q) * 0.42);
      // Old DOM vegetable storm disabled — replaced by 3D glass shatter system below.
      storms.forEach((p) => {
        p.el.style.visibility = 'hidden';
      });
    }

    if (TEX.length && trav.bar) {
      const jT = Math.round(target);
      const base = Math.floor(pos);
      const fadeOthers = 1 - clamp(1.6 * p1);
      const used = new Set<Bar>();
      const placeHero = (s: PlaceState) => {
        s.y += heroTop;
        return s;
      };
      for (let j = base - 5; j <= base + 5; j += 1) {
        const b = pool[mod(j, 11)];
        used.add(b);
        if (j === jT) {
          b.hide();
          b.inHero = false;
          continue;
        }
        b.j = j;
        b.setFlav(mod(j, 5));
        const s = placeHero(arcState(j - pos, j));
        s.op *= fadeOthers;
        b.inHero = true;
        b.place(s);
      }
      pool.forEach((b) => {
        if (!used.has(b)) {
          b.hide();
          b.inHero = false;
        }
      });
      const T = trav.bar;
      T.j = jT;
      T.setFlav(mod(jT, 5));
      T.inHero = p1 < 0.05;
      let S = placeHero(arcState(jT - pos, jT));
      if (p1 > 0) {
        const ir = inBar.getBoundingClientRect();
        const bob = RM ? 0 : Math.sin((now / 2600) * 2 * Math.PI) * 6;
        // Section 4 spin: slow scroll rotation -> fast spin -> settle front-facing.
        // Total extra = 90 + 1080 + 270 = 1440deg (multiple of 360, so it ends on the front label).
        const spinFast = q <= 0.3 ? 0 : q >= 0.66 ? 1 : (() => {
          const t = (q - 0.3) / 0.36;
          return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        })();
        const spin = RM ? 0 : 90 * clamp(q / 0.3) + 1080 * spinFast + 270 * easeIO(clamp((q - 0.66) / 0.34));
        const upright = easeIO(clamp((q - 0.15) / 0.3));
        const pop = RM ? 0 : Math.sin(Math.PI * clamp((q - 0.28) / 0.45)) * 0.09;
        const B = {
          x: ir.left + ir.width / 2,
          y: ir.top + ir.height / 2 + bob,
          h: ir.height * (1 + pop),
          rz: 14 * (1 - upright),
          ry: ang + spin,
          rx: 0,
          z: 0,
          op: 1,
          shadow: 1,
        };
        S = mixState(S, B, easeIO(p1));
        if (p3 > 0) {
          const cs = cards[mod(jT, 5)];
          const pr = cs.pk.getBoundingClientRect();
          const C = {
            x: pr.left + pr.width / 2,
            y: pr.top + pr.height / 2,
            h: pr.height,
            rz: 0,
            ry: Math.round(B.ry / 360) * 360 + cs.tx * 14,
            rx: -cs.ty * 14,
            z: 30,
            op: 1,
            shadow: 0.7,
          };
          S = mixState(B, C, easeIO(p3));
          if (phone && !phoneCentered) {
            phoneCentered = true;
            const ce = cs.el;
            cardsEl.scrollTo({
              left: ce.offsetLeft - (cardsEl.clientWidth - ce.clientWidth) / 2,
              behavior: RM ? 'auto' : 'smooth',
            });
          }
          if (p3 >= 1) {
            const [sx, sy] = pokeScale(cs.poke);
            S.sx = sx;
            S.sy = sy;
          }
        }
      }
      // Section 4: bottle stays sealed; ingredients burst from behind it like confetti.
      T.place(S);
      T.bottle.setCapOpen(0);
      confetti.setFlavor(flavors[mod(jT, 5)].id);
      const burstQ = RM ? 0 : clamp((q - 0.34) / 0.62);
      const burstFade = 1 - clamp(p3 * 2.5);
      confetti.update(
        burstQ,
        burstFade,
        T.g.position,
        S.h,
        0.6 * Math.hypot(vw, vh),
        now * 0.001,
      );
      renderer.render(scene, camera);
    }
    navFrame();
    if (!still) raf = requestAnimationFrame(frame);
  }

  function enter() {
    if (entered) return;
    entered = true;
    nav?.classList.add('in');
    if (!RM) {
      rings.animate(
        [
          { opacity: 0, transform: 'translate(-50%,-50%) scale(.85)' },
          { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' },
        ],
        { duration: 1100, easing: 'ease-out', fill: 'backwards' },
      );
    }
    rings.style.opacity = '1';
    fadeIn(playBtn, 600, 500);
    fadeIn(countEl, 600, 620);
    fadeIn(autoBtn, 600, 740);
    if (RM) pos = 0;
    else tween = { from: -2.6, to: 0, t0: performance.now(), dur: 1700, ease: ENTER, fl: -1, dir: 1 };
    target = 0;
    lastInteract = performance.now() + 1700;
    startBits();
    if (FINE) arc.style.cursor = 'grab';
  }

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || RM || !FINE || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (!ss.on) {
      ss.on = true;
      ss.cur = ss.to = scrollY;
    }
    const max = root.scrollHeight - vh;
    ss.to = clamp(ss.to + e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? vh : 1), 0, max);
  };
  const onPointerDown = () => {
    ss.on = false;
  };
  const onKey = (e: KeyboardEvent) => {
    ss.on = false;
    if (!entered || heroRatio() < 0.5) return;
    if (e.key === 'ArrowRight') {
      goTo(target + 1);
      interact();
    }
    if (e.key === 'ArrowLeft') {
      goTo(target - 1);
      interact();
    }
  };

  arc.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !entered) return;
    drag = { x0: e.clientX, pos0: pos, id: e.pointerId, on: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
    interact();
  });
  arc.addEventListener('pointermove', (e) => {
    if (!drag) {
      if (e.pointerType === 'mouse' && entered) arc.style.cursor = hitBar(e) ? 'pointer' : 'grab';
      return;
    }
    const dx = e.clientX - drag.x0;
    if (!drag.on && Math.abs(dx) > 6) {
      drag.on = true;
      tween = null;
      drag.pos0 = pos;
      try {
        arc.setPointerCapture(drag.id);
      } catch {
        /* ignore */
      }
      body.classList.add('dragging');
      arc.style.cursor = 'grabbing';
    }
    if (drag.on) {
      const slot = 245 * U * spread;
      pos = drag.pos0 - dx / slot;
      const dt = e.timeStamp - drag.lt;
      if (dt > 0) drag.v = lerp(drag.v, -(e.clientX - drag.lx) / slot / dt, 0.4);
      drag.lx = e.clientX;
      drag.lt = e.timeStamp;
      interact();
    }
  });
  const endDrag = () => {
    drag = null;
    body.classList.remove('dragging');
    if (FINE) arc.style.cursor = 'grab';
  };
  const release = () => {
    const to = Math.round(pos);
    goTo(to, { dur: Math.max(380, 650 * Math.min(1, Math.abs(to - pos) + 0.35)), now: true });
  };
  arc.addEventListener('pointerup', (e) => {
    if (!drag) return;
    if (drag.on) {
      const to = Math.round(pos + clamp(drag.v * 220, -2, 2));
      goTo(to, { dur: Math.max(380, 650 * Math.min(1, Math.abs(to - pos) + 0.35)), now: true });
    } else {
      const b = hitBar(e);
      if (b && b.j !== target) goTo(b.j);
    }
    endDrag();
    interact();
  });
  arc.addEventListener('pointercancel', () => {
    if (!drag) return;
    if (drag.on && Math.abs(pos - Math.round(pos)) > 0.02) release();
    endDrag();
  });
  playBtn.addEventListener('click', () => {
    if (!entered) return;
    goTo(target + 1);
    interact();
  });
  autoBtn.addEventListener('click', () => {
    autoOn = !autoOn;
    autoGlyph();
    interact();
  });
  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('pointerdown', onPointerDown, true);
  addEventListener('keydown', onKey);
  addEventListener('resize', resize);
  addEventListener('pointerup', () => {
    cards.forEach((st) => {
      if (st.down) {
        st.down = false;
        st.el.style.transform = st.el.style.transform.replace(' scale(.97)', '');
      }
    });
  });

  ICONS.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Step ${i + 1}`);
    b.innerHTML = `<svg viewBox="0 0 24 24">${p}</svg>`;
    b.addEventListener('click', () => {
      ss.on = false;
      const top = inside.getBoundingClientRect().top + scrollY;
      const span = inside.offsetHeight - vh;
      scrollTo({ top: top + span * (i * 0.19 + 0.095), behavior: RM ? 'auto' : 'smooth' });
    });
    inIcons.appendChild(b);
  });

  (() => {
    let seed = 4242;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 20; i += 1) {
      const el = document.createElement('i');
      el.className = 'bit';
      storm.appendChild(el);
      const own = rnd() < 0.7;
      const bit = own ? curFl : Math.floor(rnd() * 5);
      storms.push({
        el,
        own,
        bit,
        a: rnd() * Math.PI * 2,
        ph: i / 20 + rnd() * 0.03,
        spin: (rnd() < 0.5 ? -1 : 1) * 360,
        sz: 0.7 + rnd() * 0.7,
        w: 0,
        h: 0,
      });
    }
  })();

  buy.addEventListener('click', () => {
    if (pack.includes(null)) return;
    packTouched = true;
    onAdd(3);
    pack.fill(null);
    drawPack();
    buy.classList.add('done');
    buy.disabled = false;
    buyL.textContent = 'Added to cart';
    window.setTimeout(() => {
      buy.classList.remove('done');
      drawPack();
    }, 1600);
  });

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = e.target as HTMLElement;
        if (t === range && e.intersectionRatio >= 0.3) {
          if (!packTouched && pack.every((p) => p == null)) {
            [0, 1, 2].forEach((k) =>
              window.setTimeout(() => {
                if (!packTouched) addToPack(mod(curFl + k, 5));
              }, 250 + 160 * k),
            );
          }
          io.unobserve(t);
          return;
        }
        if (t === range) return;
        if (e.intersectionRatio >= 0.18 || t.classList.contains('cards')) {
          t.classList.add('shown');
          io.unobserve(t);
        }
      }),
    { threshold: [0, 0.18, 0.3] },
  );
  [$('#shopH'), $('#shopCap'), cardsEl, $('#rgH'), range].forEach((e) => io.observe(e));

  pill?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      e.preventDefault();
      ss.on = false;
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
    });
  });

  autoGlyph();
  setTitle(flavors[curFl].name, 1, false);
  countEl.textContent = '01';
  setStep(0, true);
  drawPack();
  root.style.setProperty('--flav', flavors[curFl].color);
  resize();
  raf = requestAnimationFrame(frame);

  (async () => {
    await Promise.all([
      document.fonts.load('400 20px "Archivo Black"'),
      document.fonts.load('400 20px "DM Mono"'),
    ]);
    const [cutouts, loadedPack] = await Promise.all([
      Promise.all(flavors.map((flavor) => loadCutout(flavor.image))),
      loadBottleAssetPack(
        flavors.map((flavor) => flavor.id),
        MAXA,
      ),
    ]);
    if (disposed) {
      loadedPack.dispose();
      return;
    }
    bottlePack = loadedPack;
    BH = BOTTLE_DIMS.height;
    GS.dispose();
    GS = new THREE.PlaneGeometry(1.45, 1.06 * BH);
    cutouts.forEach((cut, i) => {
      TEX.push({ f: tex(cut), b: tex(backCanvas(cut, flavors[i])), bit: cropBit(cut) });
    });
    for (let i = 0; i < 11; i += 1) pool.push(new Bar(loadedPack));
    trav.bar = new Bar(loadedPack);
    pool.forEach((bar) => {
      bar.sh.geometry = GS;
    });
    trav.bar.sh.geometry = GS;
    const urls = TEX.map((item) => item.f.image.toDataURL('image/png'));
    cards.forEach((card, i) => {
      card.pk.src = urls[i];
    });
    [...thumbsEl.querySelectorAll('img')].forEach((img, i) => {
      img.src = urls[i];
    });
    body.classList.add('gl');
    renderer.compile(scene, camera);
    sizeBits();
    sizeStorm();
    resize();
    enter();
  })();

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    removeEventListener('wheel', onWheel);
    removeEventListener('pointerdown', onPointerDown, true);
    removeEventListener('keydown', onKey);
    removeEventListener('resize', resize);
    io.disconnect();
    pool.forEach((bar) => bar.dispose());
    trav.bar?.dispose();
    bottlePack?.dispose();
    confetti.dispose();
    studioEnv.dispose();
    GS.dispose();
    renderer.dispose();
    bitsEl.replaceChildren();
    storm.replaceChildren();
    cardsEl.replaceChildren();
    thumbsEl.replaceChildren();
    glow.querySelectorAll('.slot').forEach((el) => el.remove());
    inIcons.replaceChildren();
    body.classList.remove('gl', 'dragging');
    nav?.classList.remove('in', 'light', 'dark');
  };
}
