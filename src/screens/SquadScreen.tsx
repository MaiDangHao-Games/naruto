import React, { useState } from 'react';
import { ArrowUpCircle, CheckCircle2, Coins, Lock, Sparkles, Swords } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { ChibiSprite } from '../components/ChibiSprite';
import { calcHeroStatsAtLevel, calcTeamPower, getHeroById, HERO_ROSTER } from '../data/heroes';
import { audioManager } from '../engine/AudioManager';
import { useGameStore } from '../store/gameStore';
import type { HeroRarity } from '../types/game';

export const SquadScreen: React.FC = () => {
  const heroLevels = useGameStore((s) => s.heroLevels);
  const ownedHeroIds = useGameStore((s) => s.ownedHeroIds);
  const activeSquadIds = useGameStore((s) => s.activeSquadIds);
  const gold = useGameStore((s) => s.gold);
  const upgradeHero = useGameStore((s) => s.upgradeHero);
  const equipHeroToSquad = useGameStore((s) => s.equipHeroToSquad);
  const setScreen = useGameStore((s) => s.setScreen);

  const [filter, setFilter] = useState<'owned' | 'all' | HeroRarity>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const teamPower = calcTeamPower(heroLevels, activeSquadIds);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2400);
  };

  const handleUpgrade = (heroId: string, heroName: string) => {
    const res = upgradeHero(heroId);
    if (!res.ok) {
      audioManager.playQuizWrong();
      showNotice(res.reason ?? 'Không đủ Vàng để nâng cấp.');
    } else {
      audioManager.playUpgrade();
      showNotice(`✨ Đã nâng cấp ${heroName}! (+8% HP, +6% ATK)`);
    }
  };

  const handleEquip = (heroId: string) => {
    const res = equipHeroToSquad(heroId);
    showNotice(res.message);
  };

  const filteredHeroes = HERO_ROSTER.filter((h) => {
    if (filter === 'owned') return ownedHeroIds.includes(h.id);
    if (filter === 'all') return true;
    return h.rarity === filter;
  }).sort((a, b) => {
    const aEq = activeSquadIds.includes(a.id) ? 2 : ownedHeroIds.includes(a.id) ? 1 : 0;
    const bEq = activeSquadIds.includes(b.id) ? 2 : ownedHeroIds.includes(b.id) ? 1 : 0;
    return bEq - aEq;
  });

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="squad-cream-body">
          {/* Active 5-Hero Squad Strip */}
          <div className="squad-header-strip">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: '#451a03' }}>
                ⚔️ Đội Hình Ra Trận (5):
              </span>
              {activeSquadIds.map((id) => {
                const h = getHeroById(id);
                return (
                  <span key={id} className="active-squad-chip">
                    <ChibiSprite sprite={h.sprite} size={28} alt={h.name} />
                    <strong>{h.name.split('(')[0].trim()}</strong>
                    <span className={`rarity-dot ${h.rarity}`}>{h.rarity}</span>
                  </span>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="res-pill">
                <Swords size={14} color="#ea580c" /> <strong>{teamPower.toLocaleString('vi-VN')}</strong>
              </span>
              <button
                type="button"
                className="map-switch-btn"
                style={{ padding: '7px 12px' }}
                onClick={() => setScreen('formation')}
              >
                🛡️ Xếp Đội Hình
              </button>
              <button
                type="button"
                className="cream-cta-btn"
                onClick={() => setScreen('gacha')}
              >
                <Sparkles size={14} /> Mở Thẻ ({ownedHeroIds.length}/{HERO_ROSTER.length})
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(
              [
                ['all', `Tất cả (${HERO_ROSTER.length})`],
                ['owned', `Đã sở hữu (${ownedHeroIds.length})`],
                ['SSR', 'SSR Huyền Thoại'],
                ['SR', 'SR Hiếm'],
                ['R', 'R Phổ Thông'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`grade-filter-pill ${filter === key ? 'active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {notice && <div className="squad-notice">{notice}</div>}

          <div className="squad-cards-grid scrollable">
            {filteredHeroes.map((hero) => {
              const isOwned = ownedHeroIds.includes(hero.id);
              const isEquipped = activeSquadIds.includes(hero.id);
              const lv = heroLevels[hero.id] ?? 1;
              const stats = calcHeroStatsAtLevel(hero, lv);
              const cost = 100 + (lv - 1) * 60;
              const canAfford = isOwned && gold >= cost && lv < 20;

              return (
                <div
                  key={hero.id}
                  className={`ninja-upgrade-card ${!isOwned ? 'locked-hero' : ''} ${
                    isEquipped ? 'equipped-hero' : ''
                  }`}
                >
                  <div className="ninja-card-banner" style={{ background: hero.bgGradient }}>
                    <span className={`rarity-badge ${hero.rarity}`} style={{ position: 'absolute', top: 6, left: 6 }}>
                      {hero.rarity}
                    </span>
                    <span className="ninja-lv-pill">
                      {isOwned ? `Lv.${lv}` : '🔒'}
                    </span>
                    <ChibiSprite sprite={hero.sprite} size={86} alt={hero.name} />
                  </div>

                  <div className="ninja-card-content">
                    <div className="ninja-card-name">{hero.name}</div>
                    <div className="ninja-card-role">
                      {hero.topicSymbol} • {hero.roleLabel}
                    </div>

                    <div className="ninja-stats-mini">
                      <span>❤️ {stats.hp}</span>
                      <span>⚔️ {stats.atk}</span>
                      <span>🛡️ {stats.def}</span>
                      <span>⚡ {stats.power}</span>
                    </div>

                    {!isOwned ? (
                      <button
                        type="button"
                        className="ninja-upgrade-btn"
                        style={{ marginTop: 'auto' }}
                        onClick={() => setScreen('gacha')}
                      >
                        <Lock size={13} /> Mở thẻ để nhận
                      </button>
                    ) : (
                      <div style={{ display: 'flex', gap: 5, marginTop: 'auto' }}>
                        <button
                          type="button"
                          disabled={isEquipped}
                          className={`ninja-equip-btn ${isEquipped ? 'active' : ''}`}
                          onClick={() => handleEquip(hero.id)}
                        >
                          {isEquipped ? (
                            <>
                              <CheckCircle2 size={13} /> Ra trận
                            </>
                          ) : (
                            'Chọn'
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={!canAfford}
                          className={`ninja-upgrade-btn ${canAfford ? '' : 'disabled'}`}
                          style={{ flex: 1 }}
                          onClick={() => handleUpgrade(hero.id, hero.name)}
                        >
                          <ArrowUpCircle size={13} />
                          {lv >= 20 ? 'MAX' : <><Coins size={12} /> {cost}</>}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
};
