import { assetUrl } from '../utils/assetUrl';

export async function loadCutout(src: string, maxH = 980) {
  const img = new Image();
  img.src = assetUrl(src);
  await img.decode();
  const scale = Math.min(1, maxH / img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.drawImage(img, 0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h);
  const data = image.data;
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];

  const isBg = (index: number) => {
    const offset = index * 4;
    return data[offset] < 32 && data[offset + 1] < 32 && data[offset + 2] < 32;
  };

  const push = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const index = y * w + x;
    if (seen[index] || !isBg(index)) return;
    seen[index] = 1;
    stack.push(index);
  };

  for (let x = 0; x < w; x += 1) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y += 1) {
    push(0, y);
    push(w - 1, y);
  }

  while (stack.length) {
    const index = stack.pop() as number;
    const x = index % w;
    const y = (index / w) | 0;
    data[index * 4 + 3] = 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  const fringe = ctx.getImageData(0, 0, w, h);
  const px = fringe.data;
  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const i = (y * w + x) * 4;
      if (px[i + 3] === 0) continue;
      const dark = px[i] < 48 && px[i + 1] < 48 && px[i + 2] < 48;
      if (!dark) continue;
      const nearClear =
        px[i - 4 + 3] === 0 ||
        px[i + 4 + 3] === 0 ||
        px[i - w * 4 + 3] === 0 ||
        px[i + w * 4 + 3] === 0;
      if (nearClear) px[i + 3] = 0;
    }
  }
  ctx.putImageData(fringe, 0, 0);
  return cropBottle(canvas);
}

function cropBottle(source: HTMLCanvasElement) {
  const ctx = source.getContext('2d');
  if (!ctx) return source;
  const { width: w, height: h } = source;
  const data = ctx.getImageData(0, 0, w, h).data;
  const rowWidth = (y: number) => {
    let min = w;
    let max = 0;
    for (let x = 0; x < w; x += 1) {
      if (data[(y * w + x) * 4 + 3] > 18) {
        if (x < min) min = x;
        if (x > max) max = x;
      }
    }
    return max >= min ? max - min + 1 : 0;
  };

  let top = 0;
  let bottom = h - 1;
  while (top < h && rowWidth(top) < 8) top += 1;
  while (bottom > top && rowWidth(bottom) < 8) bottom -= 1;

  const mid = rowWidth(Math.round((top + bottom) * 0.55)) || 1;
  while (bottom > top && rowWidth(bottom) > mid * 1.35) bottom -= 1;

  let left = w;
  let right = 0;
  for (let y = top; y <= bottom; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (data[(y * w + x) * 4 + 3] > 18) {
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }

  const pad = 8;
  left = Math.max(0, left - pad);
  top = Math.max(0, top - pad);
  right = Math.min(w - 1, right + pad);
  bottom = Math.min(h - 1, bottom + pad);
  const cw = Math.max(1, right - left + 1);
  const ch = Math.max(1, bottom - top + 1);
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  canvas.getContext('2d')?.drawImage(source, left, top, cw, ch, 0, 0, cw, ch);
  return canvas;
}

export function cropBit(source: HTMLCanvasElement) {
  const canvas = document.createElement('canvas');
  const size = 220;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.drawImage(
    source,
    source.width * 0.22,
    source.height * 0.16,
    source.width * 0.56,
    source.height * 0.28,
    0,
    0,
    size,
    size,
  );
  return canvas;
}
