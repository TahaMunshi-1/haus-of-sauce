import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { assetUrl } from '../utils/assetUrl';

export type BottleFlavorStyle = {
  id: string;
  name: string;
  image: string;
  accentColor: string;
  sauceBase: string;
  sauceHighlight: string;
  sauceDark: string;
  speckleLight: string;
  speckleDark: string;
  notes: string;
  /** Exact [bottomV, topV] of the matte label inside each provided PNG */
  labelCropV: readonly [number, number];
};

export const BOTTLE_FLAVORS: BottleFlavorStyle[] = [
  {
    id: 'chili',
    name: 'Original Smoked Chili',
    image: assetUrl('/provided/chili.png'),
    accentColor: '#c45a4a',
    sauceBase: '#8c2814',
    sauceHighlight: '#c64b22',
    sauceDark: '#471006',
    speckleLight: '#e49a52',
    speckleDark: '#2f0a04',
    notes: 'Smoked chili, roasted habanero, and raw honey.',
    labelCropV: [0.123, 0.553],
  },
  {
    id: 'verde',
    name: 'Smoked Garlic Verde',
    image: assetUrl('/provided/verde.png'),
    accentColor: '#98ad63',
    sauceBase: '#5d6b23',
    sauceHighlight: '#8da038',
    sauceDark: '#2f380d',
    speckleLight: '#d5df92',
    speckleDark: '#1c2408',
    notes: 'Charred tomatillo, jalapeño, and smoked garlic.',
    labelCropV: [0.126, 0.547],
  },
  {
    id: 'mango',
    name: 'Mango Ghost',
    image: assetUrl('/provided/mango.png'),
    accentColor: '#e0a04a',
    sauceBase: '#cb6f14',
    sauceHighlight: '#f19c26',
    sauceDark: '#7b3906',
    speckleLight: '#ffcf6b',
    speckleDark: '#a52a0c',
    notes: 'Alphonso mango, bhut jolokia, and fresh ginger.',
    labelCropV: [0.135, 0.544],
  },
  {
    id: 'scorpion',
    name: 'Scorpion Sting',
    image: assetUrl('/provided/scorpion.png'),
    accentColor: '#c4473d',
    sauceBase: '#821c10',
    sauceHighlight: '#ba321a',
    sauceDark: '#3f0a04',
    speckleLight: '#e2883f',
    speckleDark: '#250502',
    notes: 'Trinidad scorpion, roasted red pepper, and aged vinegar.',
    labelCropV: [0.157, 0.572],
  },
  {
    id: 'bourbon',
    name: 'Smoked Bourbon BBQ',
    image: assetUrl('/provided/bourbon.png'),
    accentColor: '#a86948',
    sauceBase: '#4d2211',
    sauceHighlight: '#7c391e',
    sauceDark: '#240d05',
    speckleLight: '#c48352',
    speckleDark: '#150703',
    notes: 'Kentucky bourbon, blackstrap molasses, and chipotle.',
    labelCropV: [0.114, 0.564],
  },
];

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates a realistic seamless sauce surface texture + matching bump map
 * with suspended chili/herb/garlic/pepper flecks.
 */
export function createSauceTextures(flavor: BottleFlavorStyle) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const rand = seededRandom(
    flavor.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 17),
  );

  ctx.fillStyle = flavor.sauceBase;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Broad organic tonal swirls (simulating dense sauce pulp inside glass)
  for (let i = 0; i < 160; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 58;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = rand() > 0.45;
    grad.addColorStop(0, bright ? `${flavor.sauceHighlight}28` : `${flavor.sauceDark}33`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine pepper, herb, garlic & seed flecks
  for (let i = 0; i < 1400; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 0.8 + rand() * 2.8;
    const ry = 0.6 + rand() * 2.2;
    const rot = rand() * Math.PI;
    const isLight = rand() > 0.56;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = isLight ? flavor.speckleLight : flavor.speckleDark;
    ctx.globalAlpha = 0.25 + rand() * 0.55;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate(rot);
    bCtx.fillStyle = isLight ? '#b8b8b8' : '#585858';
    bCtx.globalAlpha = 0.32;
    bCtx.beginPath();
    bCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
  }

  const map = new CanvasTexture(colorCanvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.repeat.set(2, 1);

  const bumpMap = new CanvasTexture(bumpCanvas);
  bumpMap.wrapS = RepeatWrapping;
  bumpMap.wrapT = RepeatWrapping;
  bumpMap.repeat.set(2, 1);

  return { map, bumpMap };
}

/**
 * Generates subtle heat-shrink crinkle bump texture for the black neck band.
 */
export function createShrinkWrapBump() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  const rand = seededRandom(42);
  for (let i = 0; i < 65; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 3 + rand() * 14;
    const ry = 18 + rand() * 60;
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    const bright = rand() > 0.5;
    g.addColorStop(0, bright ? 'rgba(210,210,210,0.22)' : 'rgba(50,50,50,0.22)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new CanvasTexture(c);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  return tex;
}

/**
 * Creates a full 360° matte black paper grain bump map for the label.
 */
export function createPaperBump() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const rand = seededRandom(99);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 112 + Math.floor(rand() * 32);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new CanvasTexture(c);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(8, 3);
  return tex;
}

/**
 * Builds a crisp 360° cylindrical wraparound label texture (2048 × 1024).
 * Extracts the real front label from the provided bottle photograph and
 * de-warps it horizontally from orthographic cylinder projection to true UV,
 * then paints a seamless matching matte charcoal back panel with brand story,
 * ingredients list, badges, and barcode.
 */
export async function createWrapLabelTexture(flavor: BottleFlavorStyle): Promise<CanvasTexture> {
  const W = 2048;
  const H = 768;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Matte charcoal label base matching the real bottles (#1f1f20)
  ctx.fillStyle = '#1b1b1c';
  ctx.fillRect(0, 0, W, H);

  // Subtle vertical paper sheen gradient
  const sheen = ctx.createLinearGradient(0, 0, 0, H);
  sheen.addColorStop(0, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.06)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  // Load provided product photo & crop exact label region
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = flavor.image;
  await img.decode();

  // Detect actual alpha silhouette bounds of the bottle in the photo
  const probeW = img.naturalWidth;
  const probeH = img.naturalHeight;
  const probe = document.createElement('canvas');
  probe.width = probeW;
  probe.height = probeH;
  const pCtx = probe.getContext('2d')!;
  pCtx.drawImage(img, 0, 0);

  // Sample middle band to find exact bottle left/right X & top/bottom Y
  const midData = pCtx.getImageData(0, Math.round(probeH * 0.55), probeW, 1).data;
  let bodyLeft = 0;
  let bodyRight = probeW - 1;
  while (bodyLeft < probeW && midData[bodyLeft * 4 + 3] < 180) bodyLeft += 1;
  while (bodyRight > bodyLeft && midData[bodyRight * 4 + 3] < 180) bodyRight -= 1;

  const cx = Math.round((bodyLeft + bodyRight) / 2);
  const colData = pCtx.getImageData(cx, 0, 1, probeH).data;
  let topY = 0;
  let botY = probeH - 1;
  while (topY < probeH && colData[topY * 4 + 3] < 180) topY += 1;
  while (botY > topY && colData[botY * 4 + 3] < 180) botY -= 1;

  const bottleH = botY - topY;
  // Crop strictly inside each flavor's measured matte label bounds
  const [vMin, vMax] = flavor.labelCropV;
  const labelY0 = Math.round(botY - vMax * bottleH);
  const labelY1 = Math.round(botY - vMin * bottleH);
  const cropH = Math.max(1, labelY1 - labelY0);
  const cropX0 = bodyLeft + 2;
  const cropW = Math.max(1, bodyRight - bodyLeft - 4);

  // De-warp orthographic bottle photo strip onto the front half of the UV cylinder.
  // Front center in Three.js CylinderGeometry sits at u = 0.5 (x = 1024).
  const frontHalfArc = W * 0.44;
  const frontStartX = (W - frontHalfArc) / 2;
  const cols = 128;

  for (let i = 0; i < cols; i += 1) {
    const t = (i + 0.5) / cols; // 0..1 across visible front arc
    const theta = (t - 0.5) * Math.PI * 0.92; // -83deg..+83deg
    const orthoU = 0.5 + 0.5 * Math.sin(theta);
    const sx = cropX0 + orthoU * cropW;
    const dx = frontStartX + (i / cols) * frontHalfArc;
    const dw = frontHalfArc / cols + 1.2;

    // Slight edge vignette neutralization so studio side lighting blends seamlessly
    ctx.drawImage(img, sx - 1.5, labelY0, 3, cropH, dx, 0, dw, H);
  }

  // Feather both seams of the extracted photo softly into #1b1b1c
  const leftBlend = ctx.createLinearGradient(frontStartX, 0, frontStartX + 95, 0);
  leftBlend.addColorStop(0, '#1b1b1c');
  leftBlend.addColorStop(0.55, 'rgba(27,27,28,0.55)');
  leftBlend.addColorStop(1, 'rgba(27,27,28,0)');
  ctx.fillStyle = leftBlend;
  ctx.fillRect(frontStartX - 6, 0, 108, H);

  const rightEnd = frontStartX + frontHalfArc;
  const rightBlend = ctx.createLinearGradient(rightEnd - 95, 0, rightEnd, 0);
  rightBlend.addColorStop(0, 'rgba(27,27,28,0)');
  rightBlend.addColorStop(0.45, 'rgba(27,27,28,0.55)');
  rightBlend.addColorStop(1, '#1b1b1c');
  ctx.fillStyle = rightBlend;
  ctx.fillRect(rightEnd - 102, 0, 108, H);

  // Subtle side rule lines
  ctx.strokeStyle = 'rgba(236, 229, 212, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 72);
  ctx.lineTo(46, H - 72);
  ctx.moveTo(W - 46, 72);
  ctx.lineTo(W - 46, H - 72);
  ctx.stroke();

  // Back panel centered around seam (x = 0 and x = W)
  // Left wing (x = 70..480): Ingredients + Claims
  ctx.fillStyle = '#ece5d4';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '700 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('INGREDIENTS', 86, 118);

  ctx.fillStyle = 'rgba(236,229,212,0.82)';
  ctx.font = '400 24px system-ui, -apple-system, sans-serif';
  const words = flavor.notes.replace(/\.$/, '').split(', ');
  const lines = [
    ...words.map((w) => `• ${w.charAt(0).toUpperCase() + w.slice(1)}`),
    '• Distilled white vinegar',
    '• Sea salt & cracked spices',
    '• Natural wood smoke',
  ];
  lines.forEach((line, idx) => {
    ctx.fillText(line, 86, 174 + idx * 42);
  });

  // Pill badges on left wing
  const badges = ['ALL NATURAL', 'GLUTEN-FREE', 'VEGAN'];
  badges.forEach((b, idx) => {
    const by = 485 + idx * 54;
    ctx.fillStyle = 'rgba(236,229,212,0.12)';
    ctx.beginPath();
    ctx.roundRect(86, by, 210, 38, 6);
    ctx.fill();
    ctx.fillStyle = '#ece5d4';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(b, 108, by + 10);
  });

  // Right wing (x = W - 490..W - 86): Brand mark + Barcode
  const rx = W - 460;
  ctx.fillStyle = flavor.accentColor;
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('HAUS OF SAUCE', rx, 118);

  ctx.fillStyle = 'rgba(236,229,212,0.86)';
  ctx.font = '400 24px system-ui, -apple-system, sans-serif';
  const story = [
    'Small-batch heat crafted',
    'to complement every plate,',
    'never overwhelm it.',
    '',
    'Shake well before pouring.',
    'Refrigerate after opening.',
  ];
  story.forEach((line, idx) => {
    ctx.fillText(line, rx, 174 + idx * 38);
  });

  // Crisp barcode graphic
  const bcX = rx;
  const bcY = 468;
  const bcW = 300;
  const bcH = 112;
  ctx.fillStyle = '#f2ede2';
  ctx.beginPath();
  ctx.roundRect(bcX, bcY, bcW, bcH, 6);
  ctx.fill();

  const bRand = seededRandom(303);
  let bx = bcX + 22;
  ctx.fillStyle = '#151516';
  while (bx < bcX + bcW - 22) {
    const bw = Math.floor(bRand() * 4) + 1.5;
    if (bRand() > 0.32) {
      ctx.fillRect(bx, bcY + 14, bw, bcH - 38);
    }
    bx += bw + Math.floor(bRand() * 3) + 1.8;
  }
  ctx.font = '600 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('0 84219 02801 4', bcX + bcW / 2, bcY + bcH - 22);

  // Subtle net content line
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(236,229,212,0.72)';
  ctx.font = '500 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('280ml / 9.5 fl oz  ·  Made in USA', rx, 608);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
