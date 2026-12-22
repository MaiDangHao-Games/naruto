import type { SpriteKey } from '../engine/SpriteBank';
import type { HeroRole, MathTopic, RowPosition } from '../types/game';

export interface EnemyTemplate {
  sprite: SpriteKey;
  name: string;
  symbol: string;
  role: HeroRole;
  topic: MathTopic;
  row: RowPosition;
  color: string;
  hp: number;
  atk: number;
  def: number;
  aspd: number;
  isBoss?: boolean;
}

export function buildEnemyWave(
  chapterId: number,
  stageNumber: number,
  waveIndex: number,
  isBossStage: boolean,
): EnemyTemplate[] {
  const scale = 1 + (chapterId - 1) * 0.42 + (stageNumber - 1) * 0.1 + (waveIndex - 1) * 0.14;
  const s = (n: number) => Math.round(n * scale);

  if (waveIndex === 3 && isBossStage) {
    const bossConfig: Record<number, { sprite: SpriteKey; name: string; topic: MathTopic }> = {
      1: { sprite: 'itachi', name: 'Boss Itachi (Vua Cửu Chương)', topic: 'ARITHMETIC' },
      2: { sprite: 'pain', name: 'Boss Pain (Kiến Trúc Đa Giác)', topic: 'GEOMETRY' },
      3: { sprite: 'madara', name: 'Boss Madara (Đại Pháp Sư)', topic: 'LOGIC' },
    };
    const boss = bossConfig[chapterId] ?? bossConfig[1];

    return [
      { sprite: 'kisame', name: 'Kisame', symbol: '+', role: 'TANKER', topic: 'ARITHMETIC', row: 'front', color: '#475569', hp: s(880), atk: s(64), def: 62, aspd: 0.85 },
      { sprite: 'hidan', name: 'Hidan', symbol: 'x', role: 'ASSASSIN', topic: 'ALGEBRA', row: 'front', color: '#64748B', hp: s(760), atk: s(80), def: 44, aspd: 1.05 },
      { sprite: boss.sprite, name: boss.name, symbol: '★', role: 'MAGE', topic: boss.topic, row: 'back', color: '#991B1B', hp: s(2300), atk: s(122), def: 68, aspd: 0.9, isBoss: true },
      { sprite: 'deidara', name: 'Deidara', symbol: '△', role: 'MAGE', topic: 'GEOMETRY', row: 'back', color: '#334155', hp: s(640), atk: s(86), def: 35, aspd: 0.95 },
      { sprite: 'konan', name: 'Konan', symbol: '%', role: 'SUPPORT', topic: 'FRACTION', row: 'back', color: '#1E293B', hp: s(680), atk: s(60), def: 40, aspd: 0.9 },
    ];
  }

  const chapterSprites: SpriteKey[][] = [
    ['kisame', 'hidan', 'deidara', 'sasori', 'kakuzu'],
    ['kakuzu', 'orochimaru', 'deidara', 'konan', 'tobi'],
    ['tobi', 'kisame', 'konan', 'orochimaru', 'sasori'],
  ];
  const sprites = chapterSprites[(chapterId - 1) % 3];

  const chapterNames =
    chapterId === 1
      ? ['Kisame +', 'Hidan x', 'Deidara △', 'Sasori ?', 'Kakuzu %']
      : chapterId === 2
        ? ['Kakuzu +', 'Orochimaru x', 'Deidara △', 'Konan ?', 'Tobi %']
        : ['Tobi +', 'Kisame x', 'Konan △', 'Orochimaru ?', 'Sasori %'];

  return [
    { sprite: sprites[0], name: chapterNames[0], symbol: '+', role: 'TANKER', topic: 'ARITHMETIC', row: 'front', color: '#334155', hp: s(740), atk: s(56), def: 52, aspd: 0.85 },
    { sprite: sprites[1], name: chapterNames[1], symbol: 'x', role: 'ASSASSIN', topic: 'ALGEBRA', row: 'front', color: '#475569', hp: s(640), atk: s(74), def: 38, aspd: 1.05 },
    { sprite: sprites[2], name: chapterNames[2], symbol: '△', role: 'MAGE', topic: 'GEOMETRY', row: 'back', color: '#1E293B', hp: s(510), atk: s(80), def: 30, aspd: 0.95 },
    { sprite: sprites[3], name: chapterNames[3], symbol: '?', role: 'CC', topic: 'LOGIC', row: 'back', color: '#312E81', hp: s(550), atk: s(66), def: 35, aspd: 0.9 },
    { sprite: sprites[4], name: chapterNames[4], symbol: '%', role: 'SUPPORT', topic: 'FRACTION', row: 'back', color: '#1E3A8A', hp: s(600), atk: s(60), def: 40, aspd: 0.9 },
  ];
}
