import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CAMPAIGN_CHAPTERS } from '../data/campaign';
import { calcHeroStatsAtLevel, HERO_ROSTER, STARTER_HERO_IDS } from '../data/heroes';
import { audioManager } from '../engine/AudioManager';
import type {
  ClassRoom,
  CustomQuestion,
  DailyQuest,
  GradeTier,
  HeroDefinition,
  MathTopic,
  ScreenId,
  WrongAnswerEntry,
} from '../types/game';

export interface GachaPullResult {
  hero: HeroDefinition;
  isNew: boolean;
  refundGold: number;
}

const ALL_STAGE_IDS = CAMPAIGN_CHAPTERS.flatMap((c) => c.stages.map((s) => s.id));
const CUSTOM_Q_KEY = 'vanlam_custom_questions_v1';
const HEROES_BACKUP_KEY = 'vanlam_academy_heroes_backup_v1';

interface HeroesBackup {
  ownedHeroIds: string[];
  activeSquadIds: string[];
  heroLevels: Record<string, number>;
  gold: number;
  gems: number;
}

function loadHeroesBackup(): Partial<HeroesBackup> {
  try {
    const raw = localStorage.getItem(HEROES_BACKUP_KEY);
    return raw ? (JSON.parse(raw) as Partial<HeroesBackup>) : {};
  } catch {
    return {};
  }
}

function saveHeroesBackup(data: HeroesBackup): void {
  try {
    localStorage.setItem(HEROES_BACKUP_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

const initialBackup = loadHeroesBackup();
const initialOwnedHeroIds = Array.from(
  new Set([...STARTER_HERO_IDS, ...(initialBackup.ownedHeroIds ?? [])]),
);
const initialActiveSquadIds =
  initialBackup.activeSquadIds && initialBackup.activeSquadIds.length === 5
    ? initialBackup.activeSquadIds
    : [...STARTER_HERO_IDS];

function loadCustomQuestions(): CustomQuestion[] {
  try {
    const raw = localStorage.getItem(CUSTOM_Q_KEY);
    return raw ? (JSON.parse(raw) as CustomQuestion[]) : [];
  } catch {
    return [];
  }
}

function saveCustomQuestions(list: CustomQuestion[]) {
  try {
    localStorage.setItem(CUSTOM_Q_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

interface GameState {
  currentScreen: ScreenId;
  selectedChapterId: number;
  selectedStageId: string;
  selectedGrade: number; // 3..12
  gradeTier: GradeTier;

  // Resources (Lobby UI)
  gold: number;
  gems: number;
  stamina: number;
  maxStamina: number;
  dailyCheckinClaimed: boolean;

  // Progression
  unlockedStageIds: string[];
  stageStars: Record<string, number>;
  ownedHeroIds: string[];
  activeSquadIds: string[];
  heroLevels: Record<string, number>;
  wrongAnswers: WrongAnswerEntry[];
  totalQuestionsSolved: number;
  totalQuestionsAttempted: number;
  totalCrits: number;
  topicStats: Record<MathTopic, { correct: number; total: number }>;

  // Stage 5 Ecosystem: Daily Quests, Teacher Custom Questions & Class Rooms
  dailyQuests: DailyQuest[];
  customQuestions: CustomQuestion[];
  activeRooms: ClassRoom[];
  joinedRoomCode: string | null;

  // Settings
  soundEnabled: boolean;
  battleSpeed: 1 | 2 | 3;
  autoBattle: boolean;

  setScreen: (screen: ScreenId) => void;
  selectChapter: (chapterId: number) => void;
  setGrade: (grade: number) => void;
  setGradeTier: (tier: GradeTier) => void;
  enterStage: (stageId: string) => void;
  completeStage: (stageId: string, stars: number, rewardGold: number, solvedCount: number, crits?: number) => void;
  recordTopicAnswer: (topic: MathTopic, isCorrect: boolean, isCrit?: boolean) => void;
  claimDailyQuest: (questId: string) => boolean;
  addCustomQuestion: (q: Omit<CustomQuestion, 'id'>) => void;
  deleteCustomQuestion: (id: string) => void;
  createClassRoom: (name: string, stageId: string, hostName: string) => ClassRoom;
  joinClassRoom: (code: string, playerName: string) => ClassRoom | null;
  pullCards: (count: 1 | 5, currency: 'gold' | 'gems') => { ok: boolean; results?: GachaPullResult[]; error?: string };
  equipHeroToSquad: (heroId: string) => { ok: boolean; message: string };
  setSquadSlot: (slotIndex: number, heroId: string) => void;
  swapSquadSlots: (idxA: number, idxB: number) => void;
  autoBuildStrongestSquad: () => void;
  upgradeHero: (heroId: string) => { ok: boolean; reason?: string };
  addWrongAnswer: (entry: Omit<WrongAnswerEntry, 'id' | 'timestamp'>) => void;
  removeWrongAnswer: (id: string, rewardGold?: number) => void;
  addGold: (amount: number) => void;
  claimDailyCheckin: () => boolean;
  cycleBattleSpeed: () => void;
  toggleAutoBattle: () => void;
  toggleSound: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
  currentScreen: 'auth',
  selectedChapterId: 1,
  selectedStageId: '1-1',
  selectedGrade: 6,
  gradeTier: 2,

  gold: initialBackup.gold ?? 850,
  gems: initialBackup.gems ?? 180,
  stamina: 120,
  maxStamina: 120,
  dailyCheckinClaimed: false,

  unlockedStageIds: ['1-1', '1-2', '1-5', '2-1', '2-5', '3-1', '3-5'],
  stageStars: { '1-1': 3 },
  ownedHeroIds: initialOwnedHeroIds,
  activeSquadIds: initialActiveSquadIds,
  heroLevels: {
    'hero-arithmetic': 1,
    'hero-algebra': 1,
    'hero-geometry': 1,
    'hero-logic': 1,
    'hero-fraction': 1,
    ...(initialBackup.heroLevels ?? {}),
  },
  wrongAnswers: [
    {
      id: 'sample-wrong-1',
      topic: 'ALGEBRA' as MathTopic,
      prompt: 'Tìm x biết: 3x − 7 = 14',
      correctAnswer: 'x = 7',
      hint: '3x = 14 + 7 = 21 → x = 7.',
      timestamp: new Date().toLocaleTimeString('vi-VN'),
    },
  ],
  totalQuestionsSolved: 5,
  totalQuestionsAttempted: 6,
  totalCrits: 2,
  topicStats: {
    ARITHMETIC: { correct: 8, total: 9 },
    ALGEBRA: { correct: 5, total: 7 },
    GEOMETRY: { correct: 4, total: 6 },
    LOGIC: { correct: 3, total: 5 },
    FRACTION: { correct: 6, total: 7 },
  },

  dailyQuests: [
    { id: 'q-solve-5', title: 'Giải đúng 5 câu Toán trong trận', target: 5, progress: 2, rewardGold: 150, rewardGems: 10, claimed: false },
    { id: 'q-crit-3', title: 'Đạt 3 lần Tuyệt Kỹ Chí Mạng (<3s)', target: 3, progress: 1, rewardGold: 200, rewardGems: 20, claimed: false },
    { id: 'q-win-1', title: 'Hoàn thành 1 ải Chiến Dịch bất kỳ', target: 1, progress: 0, rewardGold: 180, rewardGems: 15, claimed: false },
  ],
  customQuestions: loadCustomQuestions(),
  activeRooms: [
    {
      code: 'VLA6A1',
      name: 'Phòng Ôn Tập Lớp 6A1 — Boss Itachi',
      stageId: '1-5',
      hostName: 'Thầy Văn Lâm',
      participants: [
        { name: 'Trần Gia Bảo', stars: 3, accuracy: 92, dmg: 14250 },
        { name: 'Lê Thảo My', stars: 3, accuracy: 88, dmg: 13100 },
        { name: 'Phạm Quốc Huy', stars: 2, accuracy: 76, dmg: 10840 },
      ],
    },
  ],
  joinedRoomCode: null,

  soundEnabled: true,
  battleSpeed: 1,
  autoBattle: false,

  setScreen: (screen) => set({ currentScreen: screen }),
  selectChapter: (chapterId) => set({ selectedChapterId: chapterId }),
  setGrade: (grade) => {
    const tier: GradeTier = grade <= 5 ? 1 : grade <= 9 ? 2 : 3;
    set({ selectedGrade: grade, gradeTier: tier });
  },
  setGradeTier: (tier) => set({ gradeTier: tier }),

  enterStage: (stageId) =>
    set((state) => ({
      selectedStageId: stageId,
      stamina: Math.max(0, state.stamina - 6),
      currentScreen: 'battle',
    })),

  completeStage: (stageId, stars, rewardGold, solvedCount, crits = 0) =>
    set((state) => {
      const prevStars = state.stageStars[stageId] ?? 0;
      const idx = ALL_STAGE_IDS.indexOf(stageId);
      const nextId = idx >= 0 && idx + 1 < ALL_STAGE_IDS.length ? ALL_STAGE_IDS[idx + 1] : null;
      const unlocked = new Set(state.unlockedStageIds);
      if (nextId) unlocked.add(nextId);

      const updatedQuests = state.dailyQuests.map((q) => {
        if (q.id === 'q-win-1') return { ...q, progress: Math.min(q.target, q.progress + 1) };
        if (q.id === 'q-crit-3' && crits > 0) return { ...q, progress: Math.min(q.target, q.progress + crits) };
        return q;
      });

      return {
        gold: state.gold + rewardGold,
        gems: state.gems + (prevStars === 0 ? 15 : 5),
        totalQuestionsSolved: state.totalQuestionsSolved + solvedCount,
        stageStars: { ...state.stageStars, [stageId]: Math.max(prevStars, stars) },
        unlockedStageIds: Array.from(unlocked),
        dailyQuests: updatedQuests,
      };
    }),

  recordTopicAnswer: (topic, isCorrect, isCrit = false) =>
    set((state) => {
      const cur = state.topicStats[topic];
      const updatedQuests = state.dailyQuests.map((q) => {
        if (q.id === 'q-solve-5' && isCorrect) return { ...q, progress: Math.min(q.target, q.progress + 1) };
        if (q.id === 'q-crit-3' && isCorrect && isCrit) return { ...q, progress: Math.min(q.target, q.progress + 1) };
        return q;
      });
      return {
        totalQuestionsAttempted: state.totalQuestionsAttempted + 1,
        totalQuestionsSolved: state.totalQuestionsSolved + (isCorrect ? 1 : 0),
        totalCrits: state.totalCrits + (isCrit ? 1 : 0),
        topicStats: {
          ...state.topicStats,
          [topic]: { correct: cur.correct + (isCorrect ? 1 : 0), total: cur.total + 1 },
        },
        dailyQuests: updatedQuests,
      };
    }),

  claimDailyQuest: (questId) => {
    const q = get().dailyQuests.find((item) => item.id === questId);
    if (!q || q.claimed || q.progress < q.target) return false;
    audioManager.playUpgrade();
    set((state) => ({
      gold: state.gold + q.rewardGold,
      gems: state.gems + q.rewardGems,
      dailyQuests: state.dailyQuests.map((item) =>
        item.id === questId ? { ...item, claimed: true } : item,
      ),
    }));
    return true;
  },

  addCustomQuestion: (q) =>
    set((state) => {
      const created: CustomQuestion = { ...q, id: `CMS_${Date.now()}` };
      const next = [created, ...state.customQuestions];
      saveCustomQuestions(next);
      return { customQuestions: next };
    }),

  deleteCustomQuestion: (id) =>
    set((state) => {
      const next = state.customQuestions.filter((q) => q.id !== id);
      saveCustomQuestions(next);
      return { customQuestions: next };
    }),

  createClassRoom: (name, stageId, hostName) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'VL';
    for (let i = 0; i < 4; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    const room: ClassRoom = {
      code,
      name: name.trim() || `Phòng Thi Đua ${code}`,
      stageId,
      hostName,
      participants: [{ name: hostName, stars: 0, accuracy: 100, dmg: 0 }],
    };
    set((state) => ({
      activeRooms: [room, ...state.activeRooms],
      joinedRoomCode: code,
    }));
    return room;
  },

  joinClassRoom: (rawCode, playerName) => {
    const code = rawCode.trim().toUpperCase();
    const room = get().activeRooms.find((r) => r.code === code);
    if (!room) return null;
    set((state) => ({
      joinedRoomCode: code,
      activeRooms: state.activeRooms.map((r) =>
        r.code === code && !r.participants.some((p) => p.name === playerName)
          ? { ...r, participants: [...r.participants, { name: playerName, stars: 0, accuracy: 100, dmg: 0 }] }
          : r,
      ),
    }));
    return room;
  },

  pullCards: (count, currency) => {
    const state = get();
    const cost = currency === 'gold' ? (count === 1 ? 150 : 650) : count === 1 ? 30 : 130;

    if (currency === 'gold' && state.gold < cost) {
      return { ok: false, error: `Cần ${cost} Vàng để mở ${count} thẻ!` };
    }
    if (currency === 'gems' && state.gems < cost) {
      return { ok: false, error: `Cần ${cost} Ngọc Tri Thức để mở ${count} thẻ!` };
    }

    const rPool = HERO_ROSTER.filter((h) => h.rarity === 'R');
    const srPool = HERO_ROSTER.filter((h) => h.rarity === 'SR');
    const ssrPool = HERO_ROSTER.filter((h) => h.rarity === 'SSR');

    const ownedSet = new Set(state.ownedHeroIds);
    const nextLevels = { ...state.heroLevels };
    let totalRefund = 0;
    const results: GachaPullResult[] = [];

    for (let i = 0; i < count; i += 1) {
      const roll = Math.random();
      const forceHigh = count === 5 && i === 4 && !results.some((r) => r.hero.rarity !== 'R');

      let pool = rPool;
      if (roll < 0.12) {
        pool = ssrPool;
      } else if (roll < 0.45 || forceHigh) {
        pool = roll < 0.25 && forceHigh ? ssrPool : srPool;
      }

      const hero = pool[Math.floor(Math.random() * pool.length)];
      const isNew = !ownedSet.has(hero.id);
      if (isNew) {
        ownedSet.add(hero.id);
        nextLevels[hero.id] = nextLevels[hero.id] ?? 1;
        results.push({ hero, isNew: true, refundGold: 0 });
      } else {
        // Duplicate gives +80 Gold and free +1 Level (up to 20)
        const curLv = nextLevels[hero.id] ?? 1;
        if (curLv < 20) nextLevels[hero.id] = curLv + 1;
        const refund = hero.rarity === 'SSR' ? 180 : hero.rarity === 'SR' ? 120 : 80;
        totalRefund += refund;
        results.push({ hero, isNew: false, refundGold: refund });
      }
    }

    const hasSsr = results.some((r) => r.hero.rarity === 'SSR');
    if (hasSsr) {
      audioManager.playVictory();
    } else {
      audioManager.playUpgrade();
    }

    const nextGold = state.gold - (currency === 'gold' ? cost : 0) + totalRefund;
    const nextGems = state.gems - (currency === 'gems' ? cost : 0);
    const nextOwned = Array.from(ownedSet);

    saveHeroesBackup({
      ownedHeroIds: nextOwned,
      activeSquadIds: state.activeSquadIds,
      heroLevels: nextLevels,
      gold: nextGold,
      gems: nextGems,
    });

    set({
      gold: nextGold,
      gems: nextGems,
      ownedHeroIds: nextOwned,
      heroLevels: nextLevels,
    });

    return { ok: true, results };
  },

  equipHeroToSquad: (heroId) => {
    const state = get();
    if (!state.ownedHeroIds.includes(heroId)) {
      return { ok: false, message: 'Bạn chưa sở hữu Nhẫn Giả này!' };
    }
    if (state.activeSquadIds.includes(heroId)) {
      return { ok: true, message: 'Nhẫn Giả này đã có mặt trong đội hình ra trận.' };
    }
    const targetHero = HERO_ROSTER.find((h) => h.id === heroId);
    if (!targetHero) return { ok: false, message: 'Không tìm thấy tướng.' };

    // Replace the hero in activeSquad that shares the same role (or same row), keeping balanced 5-hero team
    const nextSquad = [...state.activeSquadIds];
    let replaceIdx = nextSquad.findIndex((id) => {
      const h = HERO_ROSTER.find((item) => item.id === id);
      return h?.role === targetHero.role;
    });
    if (replaceIdx === -1) {
      replaceIdx = nextSquad.findIndex((id) => {
        const h = HERO_ROSTER.find((item) => item.id === id);
        return h?.row === targetHero.row;
      });
    }
    if (replaceIdx === -1) replaceIdx = 0;

    const replaced = HERO_ROSTER.find((h) => h.id === nextSquad[replaceIdx]);
    nextSquad[replaceIdx] = heroId;
    audioManager.playClick();
    saveHeroesBackup({
      ownedHeroIds: state.ownedHeroIds,
      activeSquadIds: nextSquad,
      heroLevels: state.heroLevels,
      gold: state.gold,
      gems: state.gems,
    });
    set({ activeSquadIds: nextSquad });
    return {
      ok: true,
      message: `⚔️ Đã đưa ${targetHero.name} ra trận (thay cho ${replaced?.name ?? 'tướng cũ'})!`,
    };
  },

  setSquadSlot: (slotIndex, heroId) => {
    const state = get();
    if (slotIndex < 0 || slotIndex > 4 || !state.ownedHeroIds.includes(heroId)) return;
    const next = [...state.activeSquadIds];
    const existingIdx = next.indexOf(heroId);
    if (existingIdx !== -1) {
      // Swap with existing slot
      const tmp = next[slotIndex];
      next[slotIndex] = heroId;
      next[existingIdx] = tmp;
    } else {
      next[slotIndex] = heroId;
    }
    audioManager.playClick();
    saveHeroesBackup({
      ownedHeroIds: state.ownedHeroIds,
      activeSquadIds: next,
      heroLevels: state.heroLevels,
      gold: state.gold,
      gems: state.gems,
    });
    set({ activeSquadIds: next });
  },

  swapSquadSlots: (idxA, idxB) => {
    if (idxA === idxB || idxA < 0 || idxA > 4 || idxB < 0 || idxB > 4) return;
    const state = get();
    const next = [...state.activeSquadIds];
    [next[idxA], next[idxB]] = [next[idxB], next[idxA]];
    audioManager.playClick();
    saveHeroesBackup({
      ownedHeroIds: state.ownedHeroIds,
      activeSquadIds: next,
      heroLevels: state.heroLevels,
      gold: state.gold,
      gems: state.gems,
    });
    set({ activeSquadIds: next });
  },

  autoBuildStrongestSquad: () => {
    const state = get();
    const owned = state.ownedHeroIds
      .map((id) => {
        const hero = HERO_ROSTER.find((h) => h.id === id);
        if (!hero) return null;
        const lv = state.heroLevels[id] ?? 1;
        return { hero, power: calcHeroStatsAtLevel(hero, lv).power };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.power - a.power);

    const fronts = owned.filter((x) => x.hero.row === 'front');
    const backs = owned.filter((x) => x.hero.row === 'back');

    const picked: string[] = [];
    for (const f of fronts.slice(0, 2)) picked.push(f.hero.id);
    for (const b of backs.slice(0, 3)) {
      if (picked.length < 5 && !picked.includes(b.hero.id)) picked.push(b.hero.id);
    }
    for (const anyH of owned) {
      if (picked.length < 5 && !picked.includes(anyH.hero.id)) picked.push(anyH.hero.id);
    }
    if (picked.length === 5) {
      audioManager.playUpgrade();
      saveHeroesBackup({
        ownedHeroIds: state.ownedHeroIds,
        activeSquadIds: picked,
        heroLevels: state.heroLevels,
        gold: state.gold,
        gems: state.gems,
      });
      set({ activeSquadIds: picked });
    }
  },

  upgradeHero: (heroId) => {
    const state = get();
    const currentLv = state.heroLevels[heroId] ?? 1;
    if (currentLv >= 20) return { ok: false, reason: 'Tướng đã đạt cấp tối đa (Lv.20)!' };
    const cost = 100 + (currentLv - 1) * 60;
    if (state.gold < cost) return { ok: false, reason: `Cần ${cost} Vàng để nâng cấp!` };

    const nextGold = state.gold - cost;
    const nextLevels = { ...state.heroLevels, [heroId]: currentLv + 1 };
    saveHeroesBackup({
      ownedHeroIds: state.ownedHeroIds,
      activeSquadIds: state.activeSquadIds,
      heroLevels: nextLevels,
      gold: nextGold,
      gems: state.gems,
    });
    set({
      gold: nextGold,
      heroLevels: nextLevels,
    });
    return { ok: true };
  },

  addWrongAnswer: (entry) =>
    set((state) => ({
      wrongAnswers: [
        {
          ...entry,
          id: `wrong-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toLocaleTimeString('vi-VN'),
        },
        ...state.wrongAnswers.slice(0, 29),
      ],
    })),

  removeWrongAnswer: (id, rewardGold = 40) =>
    set((state) => ({
      wrongAnswers: state.wrongAnswers.filter((w) => w.id !== id),
      gold: state.gold + rewardGold,
      totalQuestionsSolved: state.totalQuestionsSolved + 1,
    })),

  addGold: (amount) =>
    set((state) => ({
      gold: Math.max(0, state.gold + amount),
      totalQuestionsSolved: state.totalQuestionsSolved + 1,
    })),

  claimDailyCheckin: () => {
    if (get().dailyCheckinClaimed) return false;
    set((state) => ({
      dailyCheckinClaimed: true,
      gold: state.gold + 250,
      gems: state.gems + 30,
      stamina: Math.min(state.maxStamina, state.stamina + 30),
    }));
    return true;
  },

  cycleBattleSpeed: () =>
    set((s) => ({ battleSpeed: s.battleSpeed === 1 ? 2 : s.battleSpeed === 2 ? 3 : 1 })),
  toggleAutoBattle: () => set((s) => ({ autoBattle: !s.autoBattle })),
  toggleSound: () =>
    set((s) => {
      const next = !s.soundEnabled;
      audioManager.setEnabled(next);
      return { soundEnabled: next };
    }),
    }),
    {
      name: 'vanlam_academy_progress_v1',
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        const p = (persistedState ?? {}) as Partial<GameState>;
        const backup = loadHeroesBackup();
        const mergedOwned = Array.from(
          new Set([
            ...STARTER_HERO_IDS,
            ...(currentState.ownedHeroIds ?? []),
            ...(p.ownedHeroIds ?? []),
            ...(backup.ownedHeroIds ?? []),
          ]),
        );
        const mergedSquad =
          p.activeSquadIds && p.activeSquadIds.length === 5
            ? p.activeSquadIds
            : backup.activeSquadIds && backup.activeSquadIds.length === 5
              ? backup.activeSquadIds
              : currentState.activeSquadIds;

        return {
          ...currentState,
          ...p,
          ownedHeroIds: mergedOwned,
          activeSquadIds: mergedSquad,
          heroLevels: {
            ...currentState.heroLevels,
            ...(backup.heroLevels ?? {}),
            ...(p.heroLevels ?? {}),
          },
        };
      },
      // Persist all player progress & unlocked Gacha characters, but always start on Auth/Lobby cleanly
      partialize: (state) => ({
        selectedChapterId: state.selectedChapterId,
        selectedGrade: state.selectedGrade,
        gradeTier: state.gradeTier,
        gold: state.gold,
        gems: state.gems,
        stamina: state.stamina,
        dailyCheckinClaimed: state.dailyCheckinClaimed,
        unlockedStageIds: state.unlockedStageIds,
        stageStars: state.stageStars,
        ownedHeroIds: state.ownedHeroIds,
        activeSquadIds: state.activeSquadIds,
        heroLevels: state.heroLevels,
        wrongAnswers: state.wrongAnswers,
        totalQuestionsSolved: state.totalQuestionsSolved,
        totalQuestionsAttempted: state.totalQuestionsAttempted,
        totalCrits: state.totalCrits,
        topicStats: state.topicStats,
        dailyQuests: state.dailyQuests,
        customQuestions: state.customQuestions,
        activeRooms: state.activeRooms,
        soundEnabled: state.soundEnabled,
        battleSpeed: state.battleSpeed,
        autoBattle: state.autoBattle,
      }),
    },
  ),
);
