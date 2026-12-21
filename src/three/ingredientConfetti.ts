import * as THREE from 'three';
import { assetUrl } from '../utils/assetUrl';
import { BOTTLE_FLAVORS, type BottleFlavorStyle } from './bottleTextures';

/**
 * Section 4 "ingredient confetti" burst using REAL high-res studio food
 * photography cutouts from /public/ingredients/cut/*.png.
 *
 * Ingredients of the active sauce (plus chili flakes, pepper seeds, and glossy
 * sauce beads) start hidden directly BEHIND the bottle and burst outward like
 * confetti as the user scrolls. Fully scroll-driven so scrolling back rewinds.
 */

const FLAVOR_CUTOUTS: Record<string, string[]> = {
  chili: [
    assetUrl('/ingredients/cut/red-chili.png'),
    assetUrl('/ingredients/cut/habanero.png'),
    assetUrl('/ingredients/cut/honeycomb.png'),
    assetUrl('/ingredients/cut/peppercorns.png'),
  ],
  verde: [
    assetUrl('/ingredients/cut/tomatillo.png'),
    assetUrl('/ingredients/cut/jalapeno.png'),
    assetUrl('/ingredients/cut/cilantro.png'),
    assetUrl('/ingredients/cut/peppercorns.png'),
  ],
  mango: [
    assetUrl('/ingredients/cut/mango.png'),
    assetUrl('/ingredients/cut/ghost-pepper.png'),
    assetUrl('/ingredients/cut/ginger.png'),
    assetUrl('/ingredients/cut/peppercorns.png'),
  ],
  scorpion: [
    assetUrl('/ingredients/cut/ghost-pepper.png'),
    assetUrl('/ingredients/cut/red-chili.png'),
    assetUrl('/ingredients/cut/habanero.png'),
    assetUrl('/ingredients/cut/peppercorns.png'),
  ],
  bourbon: [
    assetUrl('/ingredients/cut/chipotle.png'),
    assetUrl('/ingredients/cut/oak-chunk.png'),
    assetUrl('/ingredients/cut/brown-sugar.png'),
    assetUrl('/ingredients/cut/peppercorns.png'),
  ],
};

const ING_SLOTS = 4;
const FLAKE_TYPES = 3;
const ING_COUNT = 28;
const FLAKE_COUNT = 82;

type LoadedIng = {
  tex: THREE.Texture;
  aspect: number; // height / width
};

type Particle = {
  mesh: THREE.Mesh;
  slotIndex: number;
  isIngredient: boolean;
  /** start offset behind bottle, as multiples of bottle height */
  sx: number;
  sy: number;
  /** travel direction & distance (multiples of viewport radius) */
  dirX: number;
  dirY: number;
  dist: number;
  /** final depth (multiples of bottle height); positive = towards camera */
  zEnd: number;
  /** size as multiple of bottle height */
  size: number;
  delay: number;
  rot0: number;
  rotV: number;
  wobble: number;
  phase: number;
  aspect: number;
};

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function flakeCanvas(flavor: BottleFlavorStyle, type: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const x = c.getContext('2d')!;
  x.translate(48, 48);
  if (type === 0) {
    // Jagged chili flake
    const g = x.createLinearGradient(-30, -30, 30, 30);
    g.addColorStop(0, flavor.speckleLight);
    g.addColorStop(0.5, flavor.sauceHighlight);
    g.addColorStop(1, flavor.sauceDark);
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(-34, -10);
    x.lineTo(-6, -32);
    x.lineTo(30, -18);
    x.lineTo(36, 12);
    x.lineTo(8, 30);
    x.lineTo(-26, 22);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgba(255,240,220,0.42)';
    x.beginPath();
    x.ellipse(-4, -12, 14, 5, -0.4, 0, Math.PI * 2);
    x.fill();
  } else if (type === 1) {
    // Pale pepper seed
    const g = x.createRadialGradient(-8, -8, 2, 0, 0, 34);
    g.addColorStop(0, '#fffbe8');
    g.addColorStop(0.7, '#ead9a6');
    g.addColorStop(1, '#b9a06a');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(0, 0, 34, 24, 0.3, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgba(150,120,70,0.5)';
    x.lineWidth = 3;
    x.beginPath();
    x.ellipse(0, 0, 28, 18, 0.3, 0.4, 2.2);
    x.stroke();
  } else {
    // Glossy sauce bead
    const g = x.createRadialGradient(-10, -10, 3, 0, 0, 36);
    g.addColorStop(0, flavor.sauceHighlight);
    g.addColorStop(0.6, flavor.sauceBase);
    g.addColorStop(1, flavor.sauceDark);
    x.fillStyle = g;
    x.beginPath();
    x.arc(0, 0, 34, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,0.82)';
    x.beginPath();
    x.ellipse(-12, -13, 9, 6, -0.6, 0, Math.PI * 2);
    x.fill();
  }
  return c;
}

export type IngredientConfetti = {
  group: THREE.Group;
  setFlavor: (flavorId: string) => void;
  update: (
    burst: number,
    fade: number,
    center: THREE.Vector3,
    h: number,
    R: number,
    t: number,
  ) => void;
  dispose: () => void;
};

export function createIngredientConfetti(initialFlavorId: string): IngredientConfetti {
  const group = new THREE.Group();
  group.visible = false;
  const rand = seeded(7331);
  const plane = new THREE.PlaneGeometry(1, 1);
  const loader = new THREE.TextureLoader();

  const mk = () =>
    new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
      alphaTest: 0.04,
    });
  const ingMats = Array.from({ length: ING_SLOTS }, mk);
  const flakeMats = Array.from({ length: FLAKE_TYPES }, mk);

  // Cache loaded real photo textures by URL so shared cutouts (like peppercorns) load once
  const urlCache = new Map<string, LoadedIng>();
  const getPhoto = (url: string): LoadedIng => {
    const existing = urlCache.get(url);
    if (existing) return existing;
    const entry: LoadedIng = {
      tex: loader.load(url, (loaded) => {
        const img = loaded.image as HTMLImageElement | undefined;
        if (img && img.naturalWidth > 0) {
          entry.aspect = img.naturalHeight / img.naturalWidth;
        }
      }),
      aspect: 1,
    };
    entry.tex.colorSpace = THREE.SRGBColorSpace;
    urlCache.set(url, entry);
    return entry;
  };

  const flakeCache = new Map<string, THREE.CanvasTexture[]>();
  const getFlakes = (id: string) => {
    const hit = flakeCache.get(id);
    if (hit) return hit;
    const flavor = BOTTLE_FLAVORS.find((f) => f.id === id) ?? BOTTLE_FLAVORS[0];
    const texs = [0, 1, 2].map((k) => {
      const t = new THREE.CanvasTexture(flakeCanvas(flavor, k));
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
    flakeCache.set(id, texs);
    return texs;
  };

  let current = '';
  let activePhotos: LoadedIng[] = [];
  const setFlavor = (id: string) => {
    if (id === current) return;
    current = id;
    const urls = FLAVOR_CUTOUTS[id] ?? FLAVOR_CUTOUTS.chili;
    activePhotos = urls.map(getPhoto);
    ingMats.forEach((m, i) => {
      m.map = activePhotos[i % activePhotos.length].tex;
      m.needsUpdate = true;
    });
    const flakes = getFlakes(id);
    flakeMats.forEach((m, i) => {
      m.map = flakes[i];
      m.needsUpdate = true;
    });
  };
  setFlavor(initialFlavorId);

  const particles: Particle[] = [];
  const spawn = (count: number, ingredient: boolean) => {
    for (let i = 0; i < count; i += 1) {
      const slotIndex = i % (ingredient ? ING_SLOTS : FLAKE_TYPES);
      const mat = ingredient ? ingMats[slotIndex] : flakeMats[slotIndex];
      const mesh = new THREE.Mesh(plane, mat);
      mesh.renderOrder = 0;
      group.add(mesh);
      const a = ((i + rand() * 0.8) / count) * Math.PI * 2;
      particles.push({
        mesh,
        slotIndex,
        isIngredient: ingredient,
        sx: (rand() - 0.5) * 0.14,
        sy: (rand() - 0.5) * 0.55,
        dirX: Math.cos(a),
        dirY: Math.sin(a) * 0.85 + 0.12,
        dist: ingredient ? 0.52 + rand() * 0.62 : 0.35 + rand() * 0.9,
        zEnd: ingredient ? -0.2 + rand() * 1.1 : -0.4 + rand() * 1.4,
        size: ingredient ? 0.21 + rand() * 0.15 : 0.025 + rand() * 0.035,
        delay: rand() * (ingredient ? 0.12 : 0.2),
        rot0: rand() * Math.PI * 2,
        rotV: (rand() < 0.5 ? -1 : 1) * (ingredient ? 1.4 + rand() * 2.4 : 4 + rand() * 8),
        wobble: ingredient ? 0.32 : 1.1,
        phase: rand() * Math.PI * 2,
        aspect: ingredient ? 1 : 0.7 + rand() * 0.6,
      });
    }
  };
  spawn(ING_COUNT, true);
  spawn(FLAKE_COUNT, false);

  const update: IngredientConfetti['update'] = (burst, fade, center, h, R, t) => {
    const op = Math.max(0, Math.min(1, fade));
    if (burst <= 0.001 || op <= 0.01) {
      group.visible = false;
      return;
    }
    group.visible = true;
    ingMats.forEach((m) => (m.opacity = op));
    flakeMats.forEach((m) => (m.opacity = op));

    for (const p of particles) {
      const k = Math.max(0, Math.min(1, (burst - p.delay) / (1 - p.delay)));
      if (k <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.visible = true;
      const e = 1 - Math.pow(1 - k, 3);
      const travel = p.dist * R * e;
      const fall = 0.12 * R * k * k;
      p.mesh.position.set(
        center.x + p.sx * h + p.dirX * travel,
        center.y + p.sy * h + p.dirY * travel - fall,
        center.z - 0.3 * h + (p.zEnd + 0.3) * h * e,
      );
      const s = p.size * h * smooth(0, 0.12, k);
      const aspect = p.isIngredient
        ? (activePhotos[p.slotIndex % activePhotos.length]?.aspect ?? 1)
        : p.aspect;
      // Normalize longer side to `s` so tall/wide peppers match visually
      const w = aspect >= 1 ? s / aspect : s;
      const hh = aspect >= 1 ? s : s * aspect;
      p.mesh.scale.set(w, hh, 1);
      p.mesh.rotation.set(
        Math.sin(t * 2.2 + p.phase) * p.wobble,
        Math.cos(t * 1.7 + p.phase) * p.wobble,
        p.rot0 + p.rotV * e + t * p.rotV * 0.15,
      );
    }
  };

  return {
    group,
    setFlavor,
    update,
    dispose: () => {
      plane.dispose();
      ingMats.forEach((m) => m.dispose());
      flakeMats.forEach((m) => m.dispose());
      urlCache.forEach((e) => e.tex.dispose());
      flakeCache.forEach((arr) => arr.forEach((tx) => tx.dispose()));
    },
  };
}
