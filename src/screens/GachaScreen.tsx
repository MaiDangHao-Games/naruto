import React, { useMemo, useState } from 'react';
import { Coins, Gem, Lock, Sparkles, Swords } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { ChibiSprite } from '../components/ChibiSprite';
import { HERO_ROSTER } from '../data/heroes';
import { useGameStore, type GachaPullResult } from '../store/gameStore';
import type { HeroRarity } from '../types/game';

const RARITY_ORDER: Record<HeroRarity, number> = {
  R: 1,
  SR: 2,
  SSR: 3,
};

export const GachaScreen: React.FC = () => {
  const ownedHeroIds = useGameStore((s) => s.ownedHeroIds);
  const pullCards = useGameStore((s) => s.pullCards);
  const equipHeroToSquad = useGameStore((s) => s.equipHeroToSquad);
  const setScreen = useGameStore((s) => s.setScreen);

  const [poolFilter, setPoolFilter] = useState<'locked' | 'all' | HeroRarity>('locked');
  const [results, setResults] = useState<GachaPullResult[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Sort strictly from lowest rarity to highest: R -> SR -> SSR
  const sortedPool = useMemo(() => {
    const base = [...HERO_ROSTER].sort(
      (a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity],
    );
    if (poolFilter === 'locked') {
      const locked = base.filter((h) => !ownedHeroIds.includes(h.id));
      return locked.length > 0 ? locked : base;
    }
    if (poolFilter === 'all') return base;
    return base.filter((h) => h.rarity === poolFilter);
  }, [poolFilter, ownedHeroIds]);

  const lockedCount = HERO_ROSTER.filter((h) => !ownedHeroIds.includes(h.id)).length;

  const handlePull = (count: 1 | 5, currency: 'gold' | 'gems') => {
    setNotice(null);
    const res = pullCards(count, currency);
    if (!res.ok) {
      setNotice(`⚠️ ${res.error}`);
      window.setTimeout(() => setNotice(null), 2600);
      return;
    }
    setResults(res.results ?? null);
  };

  const handleQuickEquip = (heroId: string) => {
    const res = equipHeroToSquad(heroId);
    setNotice(res.message);
    window.setTimeout(() => setNotice(null), 2400);
  };

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="gacha-stage">
          <div className="gacha-header-card">
            <div>
              <span className="gacha-ssr-pill">✨ CHIÊU MỘ NHẪN GIẢ • TỪ R → SR → SSR</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#fffbeb', marginTop: 3 }}>
                Mở Thẻ Nhẫn Giả — Danh Sách Đầy Đủ Theo Cấp Bậc
              </h2>
              <p style={{ fontSize: 12, color: '#fde68a' }}>
                Tỉ lệ: <strong>R 55%</strong> • <strong>SR 33%</strong> •{' '}
                <strong>SSR 12%</strong> • Mở 5 thẻ <strong>chắc chắn ra SR hoặc SSR</strong> • Trùng
                thẻ tự động +1 Cấp &amp; hoàn Vàng!
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
              <div className="res-pill star">
                Bộ sưu tập: <strong>{ownedHeroIds.length}/{HERO_ROSTER.length}</strong>
              </div>
              <button
                type="button"
                className="map-switch-btn"
                onClick={() => setScreen('formation')}
              >
                <Swords size={13} /> Xếp Đội Hình
              </button>
            </div>
          </div>

          {/* Filter Pills: Locked (R->SR->SSR) / All / R / SR / SSR */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', flexShrink: 0 }}>
            {(
              [
                ['locked', `🔒 Chưa mở (${lockedCount})`],
                ['all', `Tất cả (${HERO_ROSTER.length})`],
                ['R', 'Cấp R (Phổ thông)'],
                ['SR', 'Cấp SR (Hiếm)'],
                ['SSR', 'Cấp SSR (Huyền thoại)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`grade-filter-pill ${poolFilter === key ? 'active' : ''}`}
                onClick={() => setPoolFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {notice && <div className="squad-notice">{notice}</div>}

          {/* Full Scrollable Pool Grid sorted R -> SR -> SSR */}
          <div className="gacha-pool-grid">
            {sortedPool.map((hero) => {
              const owned = ownedHeroIds.includes(hero.id);
              return (
                <div
                  key={hero.id}
                  className={`gacha-featured-tile rarity-${hero.rarity} ${owned ? 'owned' : 'locked'}`}
                >
                  <div className="gacha-tile-top">
                    <span className={`rarity-badge ${hero.rarity}`}>{hero.rarity}</span>
                    {!owned && <Lock size={13} color="#451a03" />}
                  </div>
                  <ChibiSprite sprite={hero.sprite} size={74} alt={hero.name} />
                  <div className="gacha-tile-name">{hero.name.split('(')[0].trim()}</div>
                  <div className="gacha-tile-sub">
                    {hero.topicSymbol} • {owned ? '✅ Đã mở' : 'Chưa mở'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Card Pack Purchase Buttons pinned cleanly at bottom */}
          <div className="gacha-packs-grid">
            <button
              type="button"
              className="gacha-pack-btn gold"
              onClick={() => handlePull(1, 'gold')}
            >
              <Sparkles size={18} />
              <div>
                <strong>Mở 1 Thẻ (Vàng)</strong>
                <span>
                  <Coins size={12} style={{ display: 'inline' }} /> 150 Vàng
                </span>
              </div>
            </button>

            <button
              type="button"
              className="gacha-pack-btn gold-5"
              onClick={() => handlePull(5, 'gold')}
            >
              <Sparkles size={20} />
              <div>
                <strong>Mở 5 Thẻ (Chắc chắn SR+)</strong>
                <span>
                  <Coins size={12} style={{ display: 'inline' }} /> 650 Vàng (Tiết kiệm 100)
                </span>
              </div>
            </button>

            <button
              type="button"
              className="gacha-pack-btn gem"
              onClick={() => handlePull(1, 'gems')}
            >
              <Gem size={18} />
              <div>
                <strong>Mở 1 Thẻ (Ngọc)</strong>
                <span>
                  <Gem size={12} style={{ display: 'inline' }} /> 30 Ngọc Tri Thức
                </span>
              </div>
            </button>

            <button
              type="button"
              className="gacha-pack-btn gem-5"
              onClick={() => handlePull(5, 'gems')}
            >
              <Gem size={20} />
              <div>
                <strong>Mở 5 Thẻ Ngọc (Chắc chắn SR+)</strong>
                <span>
                  <Gem size={12} style={{ display: 'inline' }} /> 130 Ngọc Tri Thức
                </span>
              </div>
            </button>
          </div>

          {/* Card Reveal Overlay */}
          {results && (
            <div className="quiz-overlay" onClick={() => setResults(null)}>
              <div className="gacha-reveal-modal" onClick={(e) => e.stopPropagation()}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: '#fde047' }}>
                  ✨ KẾT QUẢ MỞ THẺ NHẪN GIẢ! ✨
                </h2>

                <div className="gacha-reveal-cards">
                  {results.map((item, idx) => (
                    <div key={`${item.hero.id}-${idx}`} className={`reveal-card ${item.hero.rarity}`}>
                      <div className="reveal-card-top">
                        <span className={`rarity-badge ${item.hero.rarity}`}>
                          {item.hero.rarity}
                        </span>
                        <span className="reveal-status-tag">
                          {item.isNew ? 'NEW!' : `+1 Lv • +${item.refundGold}g`}
                        </span>
                      </div>
                      <ChibiSprite sprite={item.hero.sprite} size={86} alt={item.hero.name} />
                      <div className="reveal-hero-name">{item.hero.name}</div>
                      <div className="reveal-hero-role">
                        {item.hero.topicSymbol} • {item.hero.roleLabel}
                      </div>
                      <button
                        type="button"
                        className="reveal-equip-btn"
                        onClick={() => handleQuickEquip(item.hero.id)}
                      >
                        Đưa ra trận
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14 }}>
                  <button
                    type="button"
                    className="cream-cta-btn"
                    onClick={() => setResults(null)}
                  >
                    Xác nhận
                  </button>
                  <button
                    type="button"
                    className="map-switch-btn"
                    style={{ padding: '7px 16px', fontSize: 13 }}
                    onClick={() => {
                      setResults(null);
                      setScreen('formation');
                    }}
                  >
                    Tới Xếp Đội Hình →
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
