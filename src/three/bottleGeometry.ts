import { CylinderGeometry, LatheGeometry, Vector2 } from 'three';

/**
 * Real-world dimensions for the Haus of Sauce 280 ml / 9.5 fl oz bottle.
 * Source silhouette measured directly from /provided/chili.png (1728×2304):
 *   height / bodyWidth = 1867 / 524 = 3.563
 *   Physical target: 203 mm tall × 57 mm diameter (radius 28.5 mm)
 *   Scene unit scale: 1 unit = 57 mm (so radius = 0.500, height = 3.563)
 */
export const BOTTLE_DIMS = {
  height: 3.563,
  radius: 0.5,
  diameter: 1.0,
  physicalHeightMm: 203,
  physicalDiameterMm: 57,
  volumeMl: 280,
  labelBottomV: 0.112,
  labelTopV: 0.556,
  sauceFillV: 0.724,
  neckBandBottomV: 0.834,
  neckBandTopV: 0.922,
  capBottomV: 0.916,
} as const;

const H = BOTTLE_DIMS.height;
const y = (v: number) => v * H;

/**
 * Outer glass vessel profile (bottom center → punt → heel → body → shoulder →
 * neck → molded bead ring → upper neck → top lip).
 */
const glassPoints: Vector2[] = [
  // Recessed base punt
  [0.002, y(0.011)],
  [0.14, y(0.01)],
  [0.29, y(0.004)],
  [0.36, y(0.0)],
  [0.415, y(0.0)],
  // Rounded thick glass heel
  [0.448, y(0.008)],
  [0.466, y(0.02)],
  [0.481, y(0.03)],
  [0.489, y(0.04)],
  [0.495, y(0.052)],
  [0.498, y(0.062)],
  [0.5, y(0.08)],
  // Straight cylindrical body (label wraps v=0.112..0.556)
  [0.5, y(0.54)],
  // Smooth rounded shoulder (measured from chili.png)
  [0.499, y(0.57)],
  [0.498, y(0.6)],
  [0.495, y(0.62)],
  [0.486, y(0.64)],
  [0.466, y(0.66)],
  [0.433, y(0.68)],
  [0.389, y(0.7)],
  [0.344, y(0.72)],
  [0.314, y(0.74)],
  [0.302, y(0.758)],
  // Slender neck + authentic molded glass bead ring at v=0.80
  [0.299, y(0.778)],
  [0.299, y(0.791)],
  [0.307, y(0.795)],
  [0.313, y(0.8)],
  [0.313, y(0.804)],
  [0.306, y(0.808)],
  [0.299, y(0.812)],
  [0.299, y(0.905)],
  // Upper neck taper tucked inside screw cap
  [0.303, y(0.916)],
  [0.265, y(0.928)],
  [0.22, y(0.928)],
].map(([r, height]) => new Vector2(r, height));

/**
 * Inner sauce fill core (offset inside the glass wall with natural headspace:
 * fills up to v=0.724 at the upper shoulder, leaving an empty clear glass neck
 * above the sauce with a realistic slightly concave liquid meniscus rim).
 */
const saucePoints: Vector2[] = [
  [0.002, y(0.036)],
  [0.36, y(0.036)],
  [0.425, y(0.042)],
  [0.456, y(0.056)],
  [0.472, y(0.074)],
  [0.476, y(0.095)],
  [0.476, y(0.54)],
  [0.474, y(0.575)],
  [0.47, y(0.605)],
  [0.461, y(0.63)],
  [0.44, y(0.656)],
  [0.408, y(0.68)],
  [0.364, y(0.702)],
  [0.328, y(0.718)],
  [0.312, y(0.728)], // concave meniscus climbs slightly up glass wall
  [0.296, y(0.725)],
  [0.21, y(0.722)],
  [0.002, y(0.721)],
].map(([r, height]) => new Vector2(r, height));

/**
 * Inner flint glass wall visible inside the empty headspace (v=0.72..0.84)
 * so the empty bottle neck shows real double-walled glass thickness.
 */
const innerNeckPoints: Vector2[] = [
  [0.314, y(0.724)],
  [0.289, y(0.742)],
  [0.277, y(0.762)],
  [0.274, y(0.785)],
  [0.274, y(0.838)],
  [0.298, y(0.838)],
].map(([r, height]) => new Vector2(r, height));

/**
 * Solid thick clear glass base disc sitting inside the heel below the sauce.
 */
const baseGlassPoints: Vector2[] = [
  [0.002, y(0.011)],
  [0.3, y(0.006)],
  [0.4, y(0.006)],
  [0.458, y(0.018)],
  [0.482, y(0.035)],
  [0.47, y(0.042)],
  [0.36, y(0.035)],
  [0.002, y(0.035)],
].map(([r, height]) => new Vector2(r, height));

/**
 * Heat-shrink black tamper-evident neck band (v=0.834..0.922).
 */
const neckBandPoints: Vector2[] = [
  [0.3, y(0.833)],
  [0.305, y(0.835)],
  [0.304, y(0.855)],
  [0.305, y(0.88)],
  [0.306, y(0.902)],
  [0.312, y(0.916)],
  [0.32, y(0.922)],
  [0.304, y(0.922)],
].map(([r, height]) => new Vector2(r, height));

/**
 * Molded black screw cap with tapered collar skirt, subtle lip bevel,
 * and softly domed matte top (v=0.916..1.000).
 */
const capPoints: Vector2[] = [
  [0.302, y(0.916)],
  [0.319, y(0.917)],
  [0.33, y(0.924)],
  [0.34, y(0.931)],
  [0.347, y(0.94)],
  [0.349, y(0.955)],
  [0.349, y(0.976)],
  [0.346, y(0.986)],
  [0.338, y(0.993)],
  [0.324, y(0.998)],
  [0.295, y(1.0)],
  [0.002, y(1.0)],
].map(([r, height]) => new Vector2(r, height));

const labelHeight = (BOTTLE_DIMS.labelTopV - BOTTLE_DIMS.labelBottomV) * H;
export const labelCenterY = ((BOTTLE_DIMS.labelBottomV + BOTTLE_DIMS.labelTopV) * H) / 2;

export const glassGeometry = new LatheGeometry(glassPoints, 96);
export const innerNeckGeometry = new LatheGeometry(innerNeckPoints, 64);
export const sauceGeometry = new LatheGeometry(saucePoints, 72);
export const baseGlassGeometry = new LatheGeometry(baseGlassPoints, 72);
export const neckBandGeometry = new LatheGeometry(neckBandPoints, 72);
export const capGeometry = new LatheGeometry(capPoints, 72);
export const labelGeometry = new CylinderGeometry(0.503, 0.503, labelHeight, 96, 1, true);

glassGeometry.computeVertexNormals();
innerNeckGeometry.computeVertexNormals();
sauceGeometry.computeVertexNormals();
baseGlassGeometry.computeVertexNormals();
neckBandGeometry.computeVertexNormals();
capGeometry.computeVertexNormals();
labelGeometry.computeVertexNormals();
