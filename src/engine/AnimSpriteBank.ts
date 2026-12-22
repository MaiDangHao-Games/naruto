import { getSpriteCanvasSync, type SpriteKey } from './SpriteBank';

export type AnimActionState = 'idle' | 'run' | 'attack' | 'skill' | 'hurt';

interface SheetMapping {
  sheetPath: string;
  row: number; // 0..3 inside 4x4 grid
}

const ANIM_MAPPINGS: Partial<Record<SpriteKey, SheetMapping>> = {
  // Sheet 1: Team 7
  naruto: { sheetPath: '/assets/anim-sheet-team7.jpg', row: 0 },
  sasuke: { sheetPath: '/assets/anim-sheet-team7.jpg', row: 1 },
  kakashi: { sheetPath: '/assets/anim-sheet-team7.jpg', row: 2 },
  sakura: { sheetPath: '/assets/anim-sheet-team7.jpg', row: 3 },

  // Sheet 2: SSR Legends
  minato: { sheetPath: '/assets/anim-sheet-ssr.jpg', row: 0 },
  hashirama: { sheetPath: '/assets/anim-sheet-ssr.jpg', row: 1 },
  jiraiya: { sheetPath: '/assets/anim-sheet-ssr.jpg', row: 2 },
  tsunade: { sheetPath: '/assets/anim-sheet-ssr.jpg', row: 3 },

  // Sheet 3: Akatsuki & Bosses
  itachi: { sheetPath: '/assets/anim-sheet-akatsuki.jpg', row: 0 },
  pain: { sheetPath: '/assets/anim-sheet-akatsuki.jpg', row: 1 },
  madara: { sheetPath: '/assets/anim-sheet-akatsuki.jpg', row: 2 },
  orochimaru: { sheetPath: '/assets/anim-sheet-akatsuki.jpg', row: 3 },

  // Sheet 4: Suna & Leaf Frontline
  gaara: { sheetPath: '/assets/anim-sheet-suna.jpg', row: 0 },
  temari: { sheetPath: '/assets/anim-sheet-suna.jpg', row: 1 },
  choji: { sheetPath: '/assets/anim-sheet-suna.jpg', row: 2 },
  kiba: { sheetPath: '/assets/anim-sheet-suna.jpg', row: 3 },

  // Remaining characters seamlessly use chibi-sheet.jpg + 5-state procedural anim + SkillVfxRenderer.
};

const loadedSheets = new Map<string, HTMLImageElement>();
const loadingSheets = new Set<string>();
const frameCache = new Map<string, HTMLCanvasElement>();

function ensureSheetLoaded(sheetPath: string): HTMLImageElement | null {
  const existing = loadedSheets.get(sheetPath);
  if (existing) return existing;
  if (!loadingSheets.has(sheetPath)) {
    loadingSheets.add(sheetPath);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedSheets.set(sheetPath, img);
    };
    img.onerror = () => {
      // Keep fallback to static SpriteBank
    };
    img.src = sheetPath;
  }
  return null;
}

export function preloadAnimSheetsForSprites(sprites: SpriteKey[]): void {
  for (const sp of sprites) {
    const map = ANIM_MAPPINGS[sp];
    if (map) ensureSheetLoaded(map.sheetPath);
  }
}

function isNearWhiteBackground(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return r > 224 && g > 224 && b > 224 && max - min < 26;
}

function extractFrameCanvas(
  img: HTMLImageElement,
  row: number,
  col: number,
): HTMLCanvasElement | null {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  if (!sw || !sh) return null;

  const cellW = sw / 4;
  const cellH = sh / 4;

  // Small 2% inset to stay cleanly inside cell
  const sx = col * cellW + cellW * 0.02;
  const sy = row * cellH + cellH * 0.02;
  const cropW = cellW * 0.96;
  const cropH = cellH * 0.96;

  const outSize = 180;
  const off = document.createElement('canvas');
  off.width = outSize;
  off.height = outSize;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, outSize, outSize);

  // BFS flood-fill from cell edges to cleanly remove pure white background
  const imgData = ctx.getImageData(0, 0, outSize, outSize);
  const data = imgData.data;
  const visited = new Uint8Array(outSize * outSize);
  const queue = new Int32Array(outSize * outSize);
  let head = 0;
  let tail = 0;

  const tryPush = (px: number, py: number) => {
    const idx = py * outSize + px;
    if (visited[idx]) return;
    const o = idx * 4;
    if (isNearWhiteBackground(data[o], data[o + 1], data[o + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < outSize; x += 1) {
    tryPush(x, 0);
    tryPush(x, outSize - 1);
  }
  for (let y = 0; y < outSize; y += 1) {
    tryPush(0, y);
    tryPush(outSize - 1, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    data[cur * 4 + 3] = 0;
    const cx = cur % outSize;
    const cy = (cur - cx) / outSize;
    if (cx > 0) tryPush(cx - 1, cy);
    if (cx + 1 < outSize) tryPush(cx + 1, cy);
    if (cy > 0) tryPush(cx, cy - 1);
    if (cy + 1 < outSize) tryPush(cx, cy + 1);
  }

  ctx.putImageData(imgData, 0, 0);
  return off;
}

/**
 * Returns the animated multi-frame Chibi canvas for the given character & state:
 * Col 0 = Idle/Ready, Col 1 = Run/Dash, Col 2 = Attack, Col 3 = Signature Ultimate Skill!
 */
export function getAnimFrameSync(
  sprite: SpriteKey,
  state: AnimActionState,
  simTime: number,
  phaseOffset = 0,
): HTMLCanvasElement | null {
  const mapping = ANIM_MAPPINGS[sprite];
  if (!mapping) {
    return getSpriteCanvasSync(sprite);
  }

  const sheetImg = ensureSheetLoaded(mapping.sheetPath);
  if (!sheetImg) {
    return getSpriteCanvasSync(sprite);
  }

  let col = 0;
  if (state === 'run') {
    col = Math.floor((simTime * 7 + phaseOffset) % 2); // Alternate Col 0 & Col 1 while running
  } else if (state === 'attack') {
    col = 2;
  } else if (state === 'skill') {
    col = 3;
  } else {
    col = 0;
  }

  const cacheKey = `${sprite}_${col}`;
  const cached = frameCache.get(cacheKey);
  if (cached) return cached;

  const extracted = extractFrameCanvas(sheetImg, mapping.row, col);
  if (extracted) {
    frameCache.set(cacheKey, extracted);
    return extracted;
  }
  return getSpriteCanvasSync(sprite);
}
