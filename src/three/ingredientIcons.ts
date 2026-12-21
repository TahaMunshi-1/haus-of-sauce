/**
 * Generates crisp, shaded, transparent-background ingredient sprites tailored
 * to each Haus of Sauce recipe so floating `bits` and `storm` elements show
 * the actual ingredients in that sauce — never cropped chunks of the bottle.
 */

const cache = new Map<string, string[]>();

function makeCanvas(size = 240): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function drawRedChili(ctx: CanvasRenderingContext2D, colorA: string, colorB: string, scorpion = false) {
  ctx.save();
  ctx.translate(120, 128);
  ctx.rotate(-0.35);

  // Subtle drop softness
  ctx.shadowColor = 'rgba(20,6,2,0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  const grad = ctx.createLinearGradient(-34, -55, 38, 60);
  grad.addColorStop(0, colorA);
  grad.addColorStop(0.55, colorB);
  grad.addColorStop(1, '#3b0904');

  ctx.fillStyle = grad;
  ctx.beginPath();
  if (scorpion) {
    // Wrinkled Trinidad scorpion body + curved stinger tail
    ctx.moveTo(-8, -56);
    ctx.bezierCurveTo(36, -54, 48, -14, 34, 18);
    ctx.bezierCurveTo(28, 34, 10, 46, -2, 64);
    ctx.bezierCurveTo(-10, 74, -22, 82, -32, 74);
    ctx.bezierCurveTo(-24, 68, -14, 58, -12, 42);
    ctx.bezierCurveTo(-36, 26, -42, -16, -28, -42);
    ctx.bezierCurveTo(-22, -52, -14, -56, -8, -56);
  } else {
    // Classic glossy curved chili pod
    ctx.moveTo(-10, -56);
    ctx.bezierCurveTo(28, -48, 42, -2, 24, 42);
    ctx.bezierCurveTo(10, 72, -18, 92, -36, 86);
    ctx.bezierCurveTo(-18, 56, -18, 22, -24, -14);
    ctx.bezierCurveTo(-28, -38, -22, -54, -10, -56);
  }
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Glossy specular highlight streak
  ctx.strokeStyle = 'rgba(255,220,195,0.58)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (scorpion) {
    ctx.moveTo(8, -36);
    ctx.quadraticCurveTo(22, -8, 12, 20);
  } else {
    ctx.moveTo(4, -36);
    ctx.quadraticCurveTo(16, 0, -2, 44);
  }
  ctx.stroke();

  // Calyx & curved green stem
  ctx.fillStyle = '#2d4d1d';
  ctx.beginPath();
  ctx.ellipse(-8, -54, 18, 9, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#3f6928';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-9, -56);
  ctx.quadraticCurveTo(-20, -86, -4, -98);
  ctx.stroke();

  ctx.restore();
}

function drawHabanero(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 128);
  ctx.shadowColor = 'rgba(35,12,0,0.25)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  const g = ctx.createRadialGradient(-16, -20, 10, 0, 0, 68);
  g.addColorStop(0, '#ffbf47');
  g.addColorStop(0.55, '#f26a1b');
  g.addColorStop(1, '#9e2806');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.bezierCurveTo(44, -52, 58, -6, 40, 34);
  ctx.bezierCurveTo(28, 56, 8, 66, 0, 56);
  ctx.bezierCurveTo(-12, 66, -30, 54, -42, 32);
  ctx.bezierCurveTo(-56, -8, -42, -52, 0, -48);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  // Gloss highlight
  ctx.fillStyle = 'rgba(255,244,210,0.45)';
  ctx.beginPath();
  ctx.ellipse(-18, -14, 10, 22, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Stem
  ctx.strokeStyle = '#3a6224';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.quadraticCurveTo(-8, -74, 8, -88);
  ctx.stroke();
  ctx.restore();
}

function drawHoneyDrop(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 126);
  ctx.shadowColor = 'rgba(40,20,0,0.25)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  const g = ctx.createRadialGradient(-18, -10, 8, 0, 14, 70);
  g.addColorStop(0, '#fff09c');
  g.addColorStop(0.45, '#f5a623');
  g.addColorStop(1, '#8c4305');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.bezierCurveTo(26, -32, 56, 4, 52, 36);
  ctx.bezierCurveTo(48, 70, 24, 84, 0, 84);
  ctx.bezierCurveTo(-24, 84, -48, 70, -52, 36);
  ctx.bezierCurveTo(-56, 4, -26, -32, 0, -78);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(255,255,235,0.68)';
  ctx.beginPath();
  ctx.ellipse(-18, 22, 10, 24, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPeppercorns(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 120);
  const spots: [number, number, number][] = [
    [-28, -22, 18],
    [22, -26, 20],
    [0, 12, 22],
    [-34, 28, 16],
    [32, 24, 17],
  ];
  spots.forEach(([x, y, r]) => {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.12, x, y, r);
    g.addColorStop(0, '#6a5d58');
    g.addColorStop(0.45, '#2b2422');
    g.addColorStop(1, '#0e0b0a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawTomatillo(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 122);
  ctx.shadowColor = 'rgba(20,28,8,0.25)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  // Outer green rind
  const outer = ctx.createRadialGradient(-18, -18, 10, 0, 0, 74);
  outer.addColorStop(0, '#b9d164');
  outer.addColorStop(0.75, '#688228');
  outer.addColorStop(1, '#31420f');
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  // Cut face pale flesh
  const inner = ctx.createRadialGradient(0, 0, 6, 0, 0, 58);
  inner.addColorStop(0, '#eaf1b6');
  inner.addColorStop(0.65, '#c2d46e');
  inner.addColorStop(1, '#7a9234');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.arc(0, 0, 57, 0, Math.PI * 2);
  ctx.fill();

  // Tiny pale seeds
  ctx.fillStyle = '#f8f3d2';
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const rad = i % 2 === 0 ? 22 : 34;
    ctx.save();
    ctx.translate(Math.cos(a) * rad, Math.sin(a) * rad);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawJalapenoSlice(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 122);
  ctx.rotate(0.28);
  ctx.shadowColor = 'rgba(10,25,6,0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  ctx.fillStyle = '#2d5c1a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#85b343';
  ctx.beginPath();
  ctx.ellipse(0, 0, 49, 41, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e8efc2';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8f5dc';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.translate(Math.cos(a) * 16, Math.sin(a) * 12);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawGarlicClove(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 126);
  ctx.rotate(-0.22);
  ctx.shadowColor = 'rgba(30,22,18,0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  const g = ctx.createRadialGradient(-18, -14, 12, 0, 6, 70);
  g.addColorStop(0, '#fffdf7');
  g.addColorStop(0.6, '#eadecb');
  g.addColorStop(1, '#b8a08a');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.bezierCurveTo(22, -26, 52, 8, 42, 42);
  ctx.bezierCurveTo(32, 66, -32, 66, -42, 40);
  ctx.bezierCurveTo(-50, 8, -22, -26, 0, -68);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(130,96,86,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -56);
  ctx.quadraticCurveTo(-20, 8, -14, 52);
  ctx.moveTo(4, -56);
  ctx.quadraticCurveTo(22, 8, 16, 52);
  ctx.stroke();

  // Root cap
  ctx.fillStyle = '#9b836a';
  ctx.beginPath();
  ctx.ellipse(0, 56, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCilantroLeaf(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 128);
  ctx.rotate(0.2);
  const g = ctx.createLinearGradient(-40, -60, 40, 60);
  g.addColorStop(0, '#72b846');
  g.addColorStop(1, '#2d5c18');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.bezierCurveTo(-52, 24, -64, -32, -26, -44);
  ctx.bezierCurveTo(-18, -72, 18, -72, 26, -44);
  ctx.bezierCurveTo(64, -32, 52, 24, 0, 48);
  ctx.fill();

  ctx.strokeStyle = 'rgba(205,240,165,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.lineTo(0, -48);
  ctx.moveTo(0, 16);
  ctx.lineTo(-26, -12);
  ctx.moveTo(0, 16);
  ctx.lineTo(26, -12);
  ctx.stroke();
  ctx.restore();
}

function drawMangoWedge(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 124);
  ctx.rotate(-0.28);
  ctx.shadowColor = 'rgba(55,25,0,0.24)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  const g = ctx.createLinearGradient(-56, -34, 56, 48);
  g.addColorStop(0, '#ffe169');
  g.addColorStop(0.45, '#f9a825');
  g.addColorStop(1, '#d96a08');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-64, 18);
  ctx.bezierCurveTo(-48, -50, 42, -56, 66, 6);
  ctx.bezierCurveTo(44, 56, -34, 58, -64, 18);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  // Crisp scored mango grid sheen
  ctx.strokeStyle = 'rgba(255,248,200,0.42)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-24, -22);
  ctx.lineTo(-6, 36);
  ctx.moveTo(14, -26);
  ctx.lineTo(28, 30);
  ctx.moveTo(-42, 4);
  ctx.lineTo(44, -4);
  ctx.stroke();
  ctx.restore();
}

function drawGingerSlice(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 122);
  ctx.rotate(0.18);
  ctx.shadowColor = 'rgba(40,28,10,0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  // Skin rim
  ctx.fillStyle = '#a47e49';
  ctx.beginPath();
  ctx.ellipse(0, 0, 64, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  // Golden inner flesh
  const g = ctx.createRadialGradient(-10, -10, 6, 0, 0, 56);
  g.addColorStop(0, '#fae69c');
  g.addColorStop(0.7, '#e2be64');
  g.addColorStop(1, '#b88f3a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 40, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle fibrous ring
  ctx.strokeStyle = 'rgba(130,95,30,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 38, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawOakChip(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 122);
  ctx.rotate(-0.32);
  ctx.shadowColor = 'rgba(15,8,4,0.3)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  const g = ctx.createLinearGradient(-56, -24, 56, 28);
  g.addColorStop(0, '#7c4c29');
  g.addColorStop(0.55, '#462613');
  g.addColorStop(1, '#1d0e07');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-64, -18);
  ctx.lineTo(48, -28);
  ctx.lineTo(66, 8);
  ctx.lineTo(-42, 26);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(204,132,76,0.32)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-48, -6);
  ctx.quadraticCurveTo(0, -14, 48, -2);
  ctx.moveTo(-36, 10);
  ctx.quadraticCurveTo(6, 4, 46, 12);
  ctx.stroke();
  ctx.restore();
}

function drawMolassesDrop(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 124);
  const g = ctx.createRadialGradient(-18, -12, 8, 0, 12, 68);
  g.addColorStop(0, '#7c391a');
  g.addColorStop(0.45, '#341307');
  g.addColorStop(1, '#120502');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -76);
  ctx.bezierCurveTo(28, -28, 54, 8, 48, 40);
  ctx.bezierCurveTo(42, 72, -42, 72, -48, 40);
  ctx.bezierCurveTo(-54, 8, -28, -28, 0, -76);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,212,175,0.48)';
  ctx.beginPath();
  ctx.ellipse(-18, 22, 9, 22, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRoastedPepperStrip(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(120, 124);
  ctx.rotate(0.4);
  const g = ctx.createLinearGradient(-24, -64, 24, 64);
  g.addColorStop(0, '#e33b22');
  g.addColorStop(0.6, '#9c1709');
  g.addColorStop(1, '#360602');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-22, -64);
  ctx.quadraticCurveTo(32, -52, 26, 12);
  ctx.quadraticCurveTo(22, 56, -8, 66);
  ctx.quadraticCurveTo(-30, 30, -24, -18);
  ctx.closePath();
  ctx.fill();

  // Subtle char blister spots
  ctx.fillStyle = 'rgba(18,8,6,0.52)';
  ctx.beginPath();
  ctx.ellipse(2, -16, 10, 18, 0.2, 0, Math.PI * 2);
  ctx.ellipse(-4, 26, 8, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,200,175,0.48)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -40);
  ctx.quadraticCurveTo(16, 0, 4, 34);
  ctx.stroke();
  ctx.restore();
}

function renderSprite(draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(240);
  draw(ctx);
  return c;
}

/**
 * Returns data URLs for the specific flying ingredients belonging to `flavorId`.
 */
export function getFlavorIngredientUrls(flavorId: string): string[] {
  const cached = cache.get(flavorId);
  if (cached) return cached;
  const urls = getFlavorIngredientCanvases(flavorId).map((c) => c.toDataURL('image/png'));
  cache.set(flavorId, urls);
  return urls;
}

const canvasCache = new Map<string, HTMLCanvasElement[]>();

/**
 * Returns transparent canvases of the ingredients used in `flavorId`.
 */
export function getFlavorIngredientCanvases(flavorId: string): HTMLCanvasElement[] {
  const cached = canvasCache.get(flavorId);
  if (cached) return cached;

  let urls: HTMLCanvasElement[];
  switch (flavorId) {
    case 'chili':
      urls = [
        renderSprite((c) => drawRedChili(c, '#e83e1f', '#8f1609')),
        renderSprite(drawHabanero),
        renderSprite(drawHoneyDrop),
        renderSprite(drawPeppercorns),
      ];
      break;
    case 'verde':
      urls = [
        renderSprite(drawTomatillo),
        renderSprite(drawJalapenoSlice),
        renderSprite(drawGarlicClove),
        renderSprite(drawCilantroLeaf),
      ];
      break;
    case 'mango':
      urls = [
        renderSprite(drawMangoWedge),
        renderSprite((c) => drawRedChili(c, '#ff7714', '#c92f04')),
        renderSprite(drawGingerSlice),
      ];
      break;
    case 'scorpion':
      urls = [
        renderSprite((c) => drawRedChili(c, '#f0291a', '#8c0d07', true)),
        renderSprite(drawRoastedPepperStrip),
        renderSprite(drawPeppercorns),
      ];
      break;
    case 'bourbon':
      urls = [
        renderSprite((c) => drawRedChili(c, '#7a2c1c', '#2e0d08')),
        renderSprite(drawOakChip),
        renderSprite(drawMolassesDrop),
      ];
      break;
    default:
      urls = [
        renderSprite((c) => drawRedChili(c, '#e83e1f', '#8f1609')),
        renderSprite(drawGarlicClove),
        renderSprite(drawGingerSlice),
      ];
      break;
  }

  canvasCache.set(flavorId, urls);
  return urls;
}
