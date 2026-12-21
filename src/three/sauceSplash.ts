import { BOTTLE_FLAVORS, type BottleFlavorStyle } from './bottleTextures';

const splashCache = new Map<string, string[]>();

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawSauceRibbon(
  ctx: CanvasRenderingContext2D,
  flavor: BottleFlavorStyle,
  seed: number,
  style: 'arc' | 'crown' | 'streak' | 'drop',
) {
  const rand = seeded(seed);
  ctx.save();
  ctx.translate(160, 160);
  ctx.shadowColor = 'rgba(20,6,2,0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 8;

  const grad = ctx.createRadialGradient(-28, -32, 12, 12, 18, 128);
  grad.addColorStop(0, flavor.sauceHighlight);
  grad.addColorStop(0.52, flavor.sauceBase);
  grad.addColorStop(1, flavor.sauceDark);

  ctx.fillStyle = grad;
  ctx.beginPath();

  if (style === 'arc') {
    // Dynamic curved whipping sauce splash arc
    ctx.moveTo(-112, 34);
    ctx.bezierCurveTo(-96, -54, -8, -96, 76, -52);
    ctx.bezierCurveTo(118, -30, 124, 18, 98, 28);
    ctx.bezierCurveTo(78, 34, 72, 2, 42, -8);
    ctx.bezierCurveTo(-4, -24, -46, 12, -52, 56);
    ctx.bezierCurveTo(-56, 86, -86, 98, -104, 78);
    ctx.bezierCurveTo(-120, 62, -118, 48, -112, 34);
  } else if (style === 'crown') {
    // Organic bursting liquid splash cluster with fingers
    ctx.moveTo(-78, 46);
    ctx.bezierCurveTo(-108, 14, -106, -34, -74, -52);
    ctx.bezierCurveTo(-54, -64, -52, -98, -30, -96);
    ctx.bezierCurveTo(-12, -94, -18, -56, 4, -54);
    ctx.bezierCurveTo(26, -52, 42, -96, 66, -82);
    ctx.bezierCurveTo(86, -70, 56, -32, 74, -12);
    ctx.bezierCurveTo(96, 12, 114, 24, 96, 46);
    ctx.bezierCurveTo(72, 72, 26, 52, -6, 68);
    ctx.bezierCurveTo(-42, 86, -62, 62, -78, 46);
  } else if (style === 'streak') {
    // Sleek flying teardrop ribbon streak
    ctx.moveTo(-116, 54);
    ctx.bezierCurveTo(-68, 24, -36, -12, 6, -42);
    ctx.bezierCurveTo(44, -68, 92, -68, 102, -36);
    ctx.bezierCurveTo(112, -4, 78, 30, 32, 32);
    ctx.bezierCurveTo(-14, 34, -54, 48, -86, 76);
    ctx.bezierCurveTo(-106, 92, -132, 66, -116, 54);
  } else {
    // Plump glossy flying sauce droplet
    ctx.moveTo(-4, -84);
    ctx.bezierCurveTo(36, -26, 74, 22, 62, 62);
    ctx.bezierCurveTo(50, 98, -42, 102, -58, 62);
    ctx.bezierCurveTo(-72, 24, -32, -28, -4, -84);
  }
  ctx.closePath();
  ctx.fill();

  // Clip inside splash body for organic texture flecks + wet sheen
  ctx.shadowColor = 'transparent';
  ctx.save();
  ctx.clip();

  // Deep inner shadow crescent for real liquid volume
  ctx.strokeStyle = 'rgba(18,4,0,0.28)';
  ctx.lineWidth = 18;
  ctx.stroke();

  // Suspended chili / herb / garlic specks inside the sauce
  for (let i = 0; i < 42; i += 1) {
    const x = (rand() - 0.5) * 190;
    const y = (rand() - 0.5) * 170;
    const rx = 1.8 + rand() * 3.8;
    const ry = 1.2 + rand() * 2.6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    ctx.fillStyle = rand() > 0.45 ? flavor.speckleLight : flavor.speckleDark;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // Crisp curved glossy wet specular highlights (makes it read as real glossy sauce!)
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,244,230,0.72)';
  ctx.lineWidth = style === 'drop' ? 10 : 8;
  ctx.beginPath();
  if (style === 'arc') {
    ctx.moveTo(-66, -12);
    ctx.quadraticCurveTo(-8, -58, 64, -32);
  } else if (style === 'crown') {
    ctx.moveTo(-58, -16);
    ctx.quadraticCurveTo(-24, -44, 14, -34);
  } else if (style === 'streak') {
    ctx.moveTo(-10, -18);
    ctx.quadraticCurveTo(42, -50, 78, -32);
  } else {
    ctx.moveTo(-26, 4);
    ctx.quadraticCurveTo(-36, 36, -16, 62);
  }
  ctx.stroke();

  // Secondary pinpoint wet glints
  ctx.fillStyle = 'rgba(255,255,255,0.84)';
  ctx.beginPath();
  if (style === 'drop') {
    ctx.ellipse(-20, -16, 6, 12, 0.2, 0, Math.PI * 2);
  } else {
    ctx.ellipse(54, -28, 7, 4, -0.4, 0, Math.PI * 2);
  }
  ctx.fill();

  // Satellite flying droplets arcing off the splash
  const dropCount = style === 'drop' ? 3 : 6;
  for (let i = 0; i < dropCount; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = 88 + rand() * 44;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const r = 4 + rand() * 9;
    const dg = ctx.createRadialGradient(dx - r * 0.3, dy - r * 0.3, r * 0.1, dx, dy, r);
    dg.addColorStop(0, flavor.sauceHighlight);
    dg.addColorStop(0.65, flavor.sauceBase);
    dg.addColorStop(1, flavor.sauceDark);
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.ellipse(dx, dy, r * 1.25, r * 0.85, angle, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,238,0.75)';
    ctx.beginPath();
    ctx.arc(dx - r * 0.25, dy - r * 0.25, Math.max(1.5, r * 0.26), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Returns 4 distinct glossy flying sauce splash data URLs for the given flavor.
 */
export function getFlavorSplashUrls(flavorId: string): string[] {
  const cached = splashCache.get(flavorId);
  if (cached) return cached;

  const flavor = BOTTLE_FLAVORS.find((f) => f.id === flavorId) ?? BOTTLE_FLAVORS[0];
  const baseSeed = flavorId.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 97, 311);
  const styles: ('arc' | 'crown' | 'streak' | 'drop')[] = ['arc', 'crown', 'streak', 'drop'];

  const urls = styles.map((style, idx) => {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 320;
    const ctx = c.getContext('2d')!;
    drawSauceRibbon(ctx, flavor, baseSeed + idx * 173, style);
    return c.toDataURL('image/png');
  });

  splashCache.set(flavorId, urls);
  return urls;
}
