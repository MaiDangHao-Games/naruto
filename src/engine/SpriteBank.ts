/**
 * Client-side Chibi Ninja Sprite Sheet Extractor with BFS edge flood-fill transparency.
 * Slices the 6x6 grid in /assets/chibi-sheet.jpg into crisp transparent canvases & data URLs.
 */
export type SpriteKey =
  | 'naruto'
  | 'sasuke'
  | 'sakura'
  | 'kakashi'
  | 'sai'
  | 'yamato'
  | 'gaara'
  | 'temari'
  | 'kankuro'
  | 'rocklee'
  | 'neji'
  | 'tenten'
  | 'shikamaru'
  | 'choji'
  | 'ino'
  | 'hinata'
  | 'kiba'
  | 'shino'
  | 'jiraiya'
  | 'tsunade'
  | 'orochimaru'
  | 'minato'
  | 'kushina'
  | 'guy'
  | 'itachi'
  | 'kisame'
  | 'deidara'
  | 'sasori'
  | 'hidan'
  | 'kakuzu'
  | 'pain'
  | 'konan'
  | 'tobi'
  | 'madara'
  | 'hashirama'
  | 'tobirama';

const SPRITE_GRID: Record<SpriteKey, [number, number]> = {
  // Row 0
  naruto: [0, 0],
  sasuke: [1, 0],
  sakura: [2, 0],
  kakashi: [3, 0],
  sai: [4, 0],
  yamato: [5, 0],
  // Row 1
  gaara: [0, 1],
  temari: [1, 1],
  kankuro: [2, 1],
  rocklee: [3, 1],
  neji: [4, 1],
  tenten: [5, 1],
  // Row 2
  shikamaru: [0, 2],
  choji: [1, 2],
  ino: [2, 2],
  hinata: [3, 2],
  kiba: [4, 2],
  shino: [5, 2],
  // Row 3
  jiraiya: [0, 3],
  tsunade: [1, 3],
  orochimaru: [2, 3],
  minato: [3, 3],
  kushina: [4, 3],
  guy: [5, 3],
  // Row 4
  itachi: [0, 4],
  kisame: [1, 4],
  deidara: [2, 4],
  sasori: [3, 4],
  hidan: [4, 4],
  kakuzu: [5, 4],
  // Row 5
  pain: [0, 5],
  konan: [1, 5],
  tobi: [2, 5],
  madara: [3, 5],
  hashirama: [4, 5],
  tobirama: [5, 5],
};

let sheetImage: HTMLImageElement | null = null;
let loadPromise: Promise<HTMLImageElement> | null = null;

const canvasCache = new Map<SpriteKey, HTMLCanvasElement>();
const dataUrlCache = new Map<SpriteKey, string>();

export function loadSpriteSheet(): Promise<HTMLImageElement> {
  if (sheetImage) return Promise.resolve(sheetImage);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      sheetImage = img;
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = '/assets/chibi-sheet.jpg';
  });

  return loadPromise;
}

function isBackgroundPixel(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return r > 214 && g > 220 && b > 226 && max - min < 28;
}

export function getSpriteCanvasSync(key: SpriteKey): HTMLCanvasElement | null {
  const cached = canvasCache.get(key);
  if (cached) return cached;
  if (!sheetImage) return null;

  const [col, row] = SPRITE_GRID[key];
  const sw = sheetImage.naturalWidth;
  const sh = sheetImage.naturalHeight;

  // Grid bounds inside chibi-sheet.jpg
  const gridLeft = sw * 0.018;
  const gridTop = sh * 0.051;
  const gridW = sw * 0.964;
  const gridH = sh * 0.931;

  const cellW = gridW / 6;
  const cellH = gridH / 6;

  // Crop inside cell to avoid gray grid lines & bottom text label
  const sx = gridLeft + col * cellW + cellW * 0.05;
  const sy = gridTop + row * cellH + cellH * 0.03;
  const cropW = cellW * 0.9;
  const cropH = cellH * 0.82;

  const outSize = 180;
  const outH = Math.round(outSize * (cropH / cropW));

  const off = document.createElement('canvas');
  off.width = outSize;
  off.height = outH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(sheetImage, sx, sy, cropW, cropH, 0, 0, outSize, outH);

  // BFS Flood-fill from outer border pixels to cleanly remove light background
  const imgData = ctx.getImageData(0, 0, outSize, outH);
  const data = imgData.data;
  const visited = new Uint8Array(outSize * outH);
  const queue = new Int32Array(outSize * outH);
  let head = 0;
  let tail = 0;

  const tryPush = (px: number, py: number) => {
    const idx = py * outSize + px;
    if (visited[idx]) return;
    const o = idx * 4;
    if (isBackgroundPixel(data[o], data[o + 1], data[o + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < outSize; x += 1) {
    tryPush(x, 0);
    tryPush(x, outH - 1);
  }
  for (let y = 0; y < outH; y += 1) {
    tryPush(0, y);
    tryPush(outSize - 1, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    const o = cur * 4;
    data[o + 3] = 0; // transparent

    const cx = cur % outSize;
    const cy = (cur - cx) / outSize;

    if (cx > 0) tryPush(cx - 1, cy);
    if (cx + 1 < outSize) tryPush(cx + 1, cy);
    if (cy > 0) tryPush(cx, cy - 1);
    if (cy + 1 < outH) tryPush(cx, cy + 1);
  }

  ctx.putImageData(imgData, 0, 0);
  canvasCache.set(key, off);
  return off;
}

export async function getSpriteDataUrl(key: SpriteKey): Promise<string> {
  const existing = dataUrlCache.get(key);
  if (existing) return existing;

  await loadSpriteSheet();
  const canvas = getSpriteCanvasSync(key);
  if (!canvas) return '';
  const url = canvas.toDataURL('image/png');
  dataUrlCache.set(key, url);
  return url;
}
