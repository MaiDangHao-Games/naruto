import type { ChapterDefinition } from '../types/game';

export const CAMPAIGN_CHAPTERS: ChapterDefinition[] = [
  {
    id: 1,
    name: 'Làng Lá (Konoha) — Thung Lũng Số Học',
    subtitle: '🍃 Cổng Làng Lá • Rừng Tử Thần • Thác Tận Cùng',
    themeColor: '#10B981',
    bgGradient: 'linear-gradient(135deg, #065F46 0%, #10B981 100%)',
    bossName: 'Boss Itachi (Vua Cửu Chương)',
    bossMechanic: 'Bật Khiên tại 50% HP, yêu cầu giải nhanh 2 câu Số học/Phân số.',
    stages: [
      { id: '1-1', chapterId: 1, stageNumber: 1, name: 'Cổng Làng Lá', isBoss: false, recommendedTopics: ['ARITHMETIC'], waves: 3, rewardGold: 120 },
      { id: '1-2', chapterId: 1, stageNumber: 2, name: 'Rừng Tử Thần', isBoss: false, recommendedTopics: ['ARITHMETIC', 'FRACTION'], waves: 3, rewardGold: 150 },
      { id: '1-3', chapterId: 1, stageNumber: 3, name: 'Cầu Thiên Địa', isBoss: false, recommendedTopics: ['ARITHMETIC', 'ALGEBRA'], waves: 3, rewardGold: 180 },
      { id: '1-4', chapterId: 1, stageNumber: 4, name: 'Thác Tận Cùng', isBoss: false, recommendedTopics: ['FRACTION', 'ARITHMETIC'], waves: 3, rewardGold: 220 },
      { id: '1-5', chapterId: 1, stageNumber: 5, name: 'Đền Naka (Itachi)', isBoss: true, bossName: 'Boss Itachi', recommendedTopics: ['ARITHMETIC', 'FRACTION'], waves: 3, rewardGold: 400 },
    ],
  },
  {
    id: 2,
    name: 'Làng Cát (Suna) — Pháo Đài Hình Học',
    subtitle: '🏜️ Hẻm Núi Gió • Ốc Đảo Sa Mạc • Điện Kazekage',
    themeColor: '#D97706',
    bgGradient: 'linear-gradient(135deg, #92400E 0%, #F59E0B 100%)',
    bossName: 'Boss Pain (Kiến Trúc Đa Giác)',
    bossMechanic: 'Triệu hồi khiên phản sát thương, cần tướng Hình học/Đại số phá khiên.',
    stages: [
      { id: '2-1', chapterId: 2, stageNumber: 1, name: 'Cổng Hẻm Núi Cát', isBoss: false, recommendedTopics: ['GEOMETRY'], waves: 3, rewardGold: 260 },
      { id: '2-2', chapterId: 2, stageNumber: 2, name: 'Thung Lũng Gió Xoáy', isBoss: false, recommendedTopics: ['GEOMETRY', 'ALGEBRA'], waves: 3, rewardGold: 300 },
      { id: '2-3', chapterId: 2, stageNumber: 3, name: 'Ốc Đảo Tam Giác', isBoss: false, recommendedTopics: ['GEOMETRY', 'ARITHMETIC'], waves: 3, rewardGold: 340 },
      { id: '2-4', chapterId: 2, stageNumber: 4, name: 'Pháo Đài Đá Pythagore', isBoss: false, recommendedTopics: ['GEOMETRY', 'ALGEBRA'], waves: 3, rewardGold: 380 },
      { id: '2-5', chapterId: 2, stageNumber: 5, name: 'Điện Kazekage (Pain)', isBoss: true, bossName: 'Boss Pain', recommendedTopics: ['GEOMETRY', 'ALGEBRA'], waves: 3, rewardGold: 600 },
    ],
  },
  {
    id: 3,
    name: 'Làng Mưa (Amegakure) — Đỉnh Cao Logic',
    subtitle: '🌧️ Cầu Sắt Làng Mưa • Tháp Thép • Đỉnh Tháp Akatsuki',
    themeColor: '#8B5CF6',
    bgGradient: 'linear-gradient(135deg, #312E81 0%, #7C3AED 100%)',
    bossName: 'Boss Madara (Đại Pháp Sư)',
    bossMechanic: 'Kết hợp ngẫu nhiên cả 5 nhánh Toán trong 2 giai đoạn (Phase 1 & Phase 2).',
    stages: [
      { id: '3-1', chapterId: 3, stageNumber: 1, name: 'Cầu Sắt Làng Mưa', isBoss: false, recommendedTopics: ['LOGIC'], waves: 3, rewardGold: 420 },
      { id: '3-2', chapterId: 3, stageNumber: 2, name: 'Tháp Ống Dẫn Số', isBoss: false, recommendedTopics: ['LOGIC', 'ALGEBRA'], waves: 3, rewardGold: 460 },
      { id: '3-3', chapterId: 3, stageNumber: 3, name: 'Mê Cung Sấm Sét', isBoss: false, recommendedTopics: ['LOGIC', 'FRACTION'], waves: 3, rewardGold: 520 },
      { id: '3-4', chapterId: 3, stageNumber: 4, name: 'Đài Quan Sát Mưa', isBoss: false, recommendedTopics: ['LOGIC', 'GEOMETRY'], waves: 3, rewardGold: 580 },
      { id: '3-5', chapterId: 3, stageNumber: 5, name: 'Đỉnh Tháp (Madara)', isBoss: true, bossName: 'Boss Madara', recommendedTopics: ['ARITHMETIC', 'ALGEBRA', 'GEOMETRY', 'LOGIC', 'FRACTION'], waves: 3, rewardGold: 1000 },
    ],
  },
];
