import * as THREE from 'three';
import {
  baseGlassGeometry,
  BOTTLE_DIMS,
  capGeometry,
  glassGeometry,
  innerNeckGeometry,
  labelCenterY,
  labelGeometry,
  neckBandGeometry,
  sauceGeometry,
} from './bottleGeometry';
import { createPremiumGlassMaterial } from './glassMaterial';
import {
  BOTTLE_FLAVORS,
  createPaperBump,
  createSauceTextures,
  createShrinkWrapBump,
  createWrapLabelTexture,
  type BottleFlavorStyle,
} from './bottleTextures';

export type PreparedBottleFlavor = {
  flavor: BottleFlavorStyle;
  sauceMap: THREE.CanvasTexture;
  sauceBump: THREE.CanvasTexture;
  labelMap: THREE.CanvasTexture;
};

export type BottleAssetPack = {
  flavors: PreparedBottleFlavor[];
  shrinkBump: THREE.CanvasTexture;
  paperBump: THREE.CanvasTexture;
  heelRingGeo: THREE.TorusGeometry;
  collarGrooveGeo: THREE.TorusGeometry;
  dispose: () => void;
};

/**
 * Loads and caches textures + shared micro-geometries for all 5 Haus of Sauce
 * 3D bottles so every instance in the scroll experience runs smoothly at 60fps.
 */
export async function loadBottleAssetPack(
  flavorIds: readonly string[],
  maxAnisotropy = 8,
): Promise<BottleAssetPack> {
  const shrinkBump = createShrinkWrapBump();
  const paperBump = createPaperBump();
  const heelRingGeo = new THREE.TorusGeometry(0.458, 0.012, 16, 72);
  const collarGrooveGeo = new THREE.TorusGeometry(0.328, 0.007, 12, 64);

  const prepared = await Promise.all(
    flavorIds.map(async (id) => {
      const flavor = BOTTLE_FLAVORS.find((f) => f.id === id) ?? BOTTLE_FLAVORS[0];
      const { map: sauceMap, bumpMap: sauceBump } = createSauceTextures(flavor);
      const labelMap = await createWrapLabelTexture(flavor);
      const aniso = Math.min(8, maxAnisotropy);
      sauceMap.anisotropy = aniso;
      labelMap.anisotropy = aniso;
      return { flavor, sauceMap, sauceBump, labelMap };
    }),
  );

  return {
    flavors: prepared,
    shrinkBump,
    paperBump,
    heelRingGeo,
    collarGrooveGeo,
    dispose: () => {
      shrinkBump.dispose();
      paperBump.dispose();
      heelRingGeo.dispose();
      collarGrooveGeo.dispose();
      prepared.forEach((p) => {
        p.sauceMap.dispose();
        p.sauceBump.dispose();
        p.labelMap.dispose();
      });
    },
  };
}

export type BottleInstance = {
  /** Root group centered vertically at (0, 0, 0) from -H/2..+H/2 */
  root: THREE.Group;
  /** Meshes tagged with userData.bar for pointer raycasting */
  pickMeshes: THREE.Mesh[];
  setFlavor: (index: number) => void;
  setOpacity: (opacity: number) => void;
  /** Smoothly unscrews, lifts, and tilts the screw cap open (0 = closed, 1 = open) */
  setCapOpen: (amount: number) => void;
  dispose: () => void;
};

/**
 * Instantiates a complete, real-dimension 3D Haus of Sauce bottle using shared
 * geometries and cached textures from `loadBottleAssetPack`.
 */
export function createBottleInstance(
  pack: BottleAssetPack,
  initialFlavorIndex = 0,
  owner?: unknown,
): BottleInstance {
  const root = new THREE.Group();
  root.rotation.order = 'ZYX';

  // Shift internal bottle model down by H/2 so root origin sits at vertical center
  const model = new THREE.Group();
  model.position.y = -BOTTLE_DIMS.height / 2;
  root.add(model);

  const initial = pack.flavors[initialFlavorIndex] ?? pack.flavors[0];

  const sauceMat = new THREE.MeshPhysicalMaterial({
    map: initial.sauceMap,
    bumpMap: initial.sauceBump,
    bumpScale: 0.011,
    roughness: 0.34,
    metalness: 0.0,
    clearcoat: 0.42,
    clearcoatRoughness: 0.26,
    sheen: 0.22,
    sheenColor: new THREE.Color(initial.flavor.sauceHighlight),
    emissive: new THREE.Color(initial.flavor.sauceDark),
    emissiveIntensity: 0.03,
  });

  const baseGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce6e0,
    roughness: 0.05,
    metalness: 0.06,
    transparent: true,
    opacity: 0.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.6,
    depthWrite: false,
  });

  // Premium GLSL Fresnel + vertical studio strip softbox glass shell.
  // Dead-clear in the middle over the sauce, sharp refractive edges & ribbons!
  const glassMat = createPremiumGlassMaterial(BOTTLE_DIMS.height);

  const heelMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8f0eb,
    roughness: 0.06,
    metalness: 0.12,
    transparent: true,
    opacity: 0.72,
    envMapIntensity: 2.8,
    depthWrite: false,
  });

  const labelMat = new THREE.MeshStandardMaterial({
    map: initial.labelMap,
    bumpMap: pack.paperBump,
    bumpScale: 0.0045,
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0.12,
    side: THREE.DoubleSide,
  });

  const neckBandMat = new THREE.MeshPhysicalMaterial({
    color: 0x141416,
    bumpMap: pack.shrinkBump,
    bumpScale: 0.016,
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.42,
    clearcoatRoughness: 0.28,
  });

  const capMat = new THREE.MeshPhysicalMaterial({
    color: 0x151517,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.48,
    clearcoatRoughness: 0.22,
  });

  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x09090a,
    roughness: 0.5,
    metalness: 0.12,
  });

  const sauceMesh = new THREE.Mesh(sauceGeometry, sauceMat);
  sauceMesh.name = 'sauce-core';
  sauceMesh.renderOrder = 1;

  const baseGlassMesh = new THREE.Mesh(baseGlassGeometry, baseGlassMat);
  baseGlassMesh.name = 'glass-base-cushion';
  baseGlassMesh.renderOrder = 2;

  const glassMesh = new THREE.Mesh(glassGeometry, glassMat);
  glassMesh.name = 'glass-shell';
  glassMesh.renderOrder = 3;

  const heelMesh = new THREE.Mesh(pack.heelRingGeo, heelMat);
  heelMesh.position.y = BOTTLE_DIMS.height * 0.013;
  heelMesh.rotation.x = Math.PI / 2;
  heelMesh.name = 'glass-heel-ring';
  heelMesh.renderOrder = 4;

  // Inner glass wall visible strictly inside the empty headspace neck (v=0.72..0.84)
  const innerNeckMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f0ea,
    roughness: 0.08,
    metalness: 0.04,
    transparent: true,
    opacity: 0.28,
    side: THREE.BackSide,
    envMapIntensity: 2.2,
    depthWrite: false,
  });
  const innerNeckMesh = new THREE.Mesh(innerNeckGeometry, innerNeckMat);
  innerNeckMesh.name = 'glass-inner-neck';
  innerNeckMesh.renderOrder = 1;

  const labelMesh = new THREE.Mesh(labelGeometry, labelMat);
  labelMesh.position.y = labelCenterY;
  // CylinderGeometry u=0.5 faces -Z by default; rotate PI so front label faces +Z!
  labelMesh.rotation.y = Math.PI;
  labelMesh.name = 'wrap-label';
  labelMesh.renderOrder = 2;

  const neckBandMesh = new THREE.Mesh(neckBandGeometry, neckBandMat);
  neckBandMesh.name = 'neck-shrink-band';
  neckBandMesh.renderOrder = 2;

  // Cap pivot group so unscrewing + lifting + tilting moves cap & groove together
  const capGroup = new THREE.Group();
  capGroup.name = 'screw-cap-group';

  const capMesh = new THREE.Mesh(capGeometry, capMat);
  capMesh.name = 'screw-cap';
  capMesh.renderOrder = 2;

  const collarMesh = new THREE.Mesh(pack.collarGrooveGeo, collarMat);
  collarMesh.position.y = BOTTLE_DIMS.height * 0.923;
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.name = 'cap-collar-groove';
  collarMesh.renderOrder = 2;

  capGroup.add(capMesh, collarMesh);

  const pickMeshes = [sauceMesh, labelMesh, neckBandMesh, capMesh];
  if (owner !== undefined) {
    pickMeshes.forEach((m) => {
      m.userData.bar = owner;
    });
  }

  model.add(
    sauceMesh,
    innerNeckMesh,
    baseGlassMesh,
    glassMesh,
    heelMesh,
    labelMesh,
    neckBandMesh,
    capGroup,
  );

  let currentOpacity = -1;

  return {
    root,
    pickMeshes,
    setFlavor: (index: number) => {
      const next = pack.flavors[index];
      if (!next) return;
      sauceMat.map = next.sauceMap;
      sauceMat.bumpMap = next.sauceBump;
      sauceMat.sheenColor.set(next.flavor.sauceHighlight);
      sauceMat.emissive.set(next.flavor.sauceDark);
      sauceMat.needsUpdate = true;

      labelMat.map = next.labelMap;
      labelMat.needsUpdate = true;
    },
    setOpacity: (opacity: number) => {
      const op = Math.max(0, Math.min(1, opacity));
      if (Math.abs(op - currentOpacity) < 0.002) return;
      currentOpacity = op;
      const isTrans = op < 0.995;

      const opaqueMats = [sauceMat, labelMat, neckBandMat, capMat, collarMat];
      opaqueMats.forEach((m) => {
        if (m.transparent !== isTrans) {
          m.transparent = isTrans;
          m.needsUpdate = true;
        }
        m.opacity = op;
      });

      glassMat.uniforms.uOpacity.value = op;
      baseGlassMat.opacity = 0.52 * op;
      heelMat.opacity = 0.72 * op;
      innerNeckMat.opacity = 0.28 * op;
    },
    setCapOpen: (amount: number) => {
      const a = Math.max(0, Math.min(1, amount));
      // Phase 1: unscrew spin & initial lift; Phase 2: glide aside to reveal open neck
      const lift = a * 0.56;
      const slide = Math.pow(a, 1.35) * 0.34;
      const tilt = -Math.pow(a, 1.15) * 0.42;
      capGroup.position.set(slide, lift, 0);
      capGroup.rotation.set(0, a * Math.PI * 1.5, tilt);
    },
    dispose: () => {
      sauceMat.dispose();
      baseGlassMat.dispose();
      innerNeckMat.dispose();
      glassMat.dispose();
      heelMat.dispose();
      labelMat.dispose();
      neckBandMat.dispose();
      capMat.dispose();
      collarMat.dispose();
    },
  };
}
