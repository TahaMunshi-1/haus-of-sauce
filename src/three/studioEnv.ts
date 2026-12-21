import * as THREE from 'three';

/**
 * Builds a commercial bottle-photography studio lighting environment
 * using dark negative-fill panels and crisp tall vertical softbox strips.
 *
 * This is the #1 factor that makes clear glass look like heavy, real
 * flint glass instead of flat milky plastic: crisp vertical specular
 * ribbons run down the bottle shoulder, neck, and base heel.
 */
export function createGlassStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  // Dark neutral studio backdrop (negative fill creates rich dark glass edges)
  envScene.background = new THREE.Color(0x161518);

  const makeStrip = (
    w: number,
    h: number,
    color: number,
    intensity: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0],
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
    return { geo, mat };
  };

  const resources: { geo: THREE.BufferGeometry; mat: THREE.Material }[] = [];

  // Primary tall vertical softbox strip (left-front — iconic glass highlight ribbon)
  resources.push(makeStrip(1.5, 11, 0xfff8f0, 5.2, [-5.4, 0.5, 4.0]));
  // Secondary narrow crisp kicker strip (left edge — sharp contour line)
  resources.push(makeStrip(0.55, 10, 0xffffff, 6.8, [-6.2, 0.2, -1.2]));
  // Opposite soft fill strip (right-front — softer, wider, cooler)
  resources.push(makeStrip(2.2, 9.5, 0xeef4ff, 3.0, [5.8, 0.3, 3.6]));
  // Right rim kicker strip (carves the right shoulder & heel)
  resources.push(makeStrip(0.75, 10, 0xfff2e4, 5.5, [6.0, 0.4, -2.0]));
  // Overhead diffused boom softbox (lights the cap chamfer & upper shoulder)
  resources.push(makeStrip(6.5, 4.5, 0xffffff, 3.2, [0, 6.8, 1.5]));
  // Warm subtle bounce strip from below (makes thick glass base glow optically)
  resources.push(makeStrip(7.5, 3.5, 0xf2ece2, 1.6, [0, -5.8, 2.2]));
  // Subtle front accent card (prevents matte black cap/label from crushing totally)
  resources.push(makeStrip(3.2, 3.2, 0xf8f6f2, 1.15, [0.8, 1.2, 7.2]));

  // Thin bright backlight halo to illuminate the thick bottom glass rim
  resources.push(makeStrip(8.0, 1.2, 0xffffff, 2.8, [0, -2.4, -6.2]));

  const rt = pmrem.fromScene(envScene, 0.015);

  resources.forEach(({ geo, mat }) => {
    geo.dispose();
    mat.dispose();
  });
  pmrem.dispose();

  return rt.texture;
}
