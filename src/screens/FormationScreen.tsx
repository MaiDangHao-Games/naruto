import React, { useState } from 'react';
import { ArrowLeftRight, Shield, Sparkles, Swords, Wand2 } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { ChibiSprite } from '../components/ChibiSprite';
import { calcHeroStatsAtLevel, calcTeamPower, getHeroById, HERO_ROSTER } from '../data/heroes';
import { useGameStore } from '../store/gameStore';

const SLOT_META = [
  { index: 0, label: 'Ô 1 • Hàng Trước (Trên)', row: 'front' },
  { index: 1, label: 'Ô 2 • Hàng Trước (Dưới)', row: 'front' },
  { index: 2, label: 'Ô 3 • Hàng Sau (Trên)', row: 'back' },
  { index: 3, label: 'Ô 4 • Hàng Sau (Giữa)', row: 'back' },
  { index: 4, label: 'Ô 5 • Hàng Sau (Dưới)', row: 'back' },
];

export const FormationScreen: React.FC = () => {
  const ownedHeroIds = useGameStore((s) => s.ownedHeroIds);
  const activeSquadIds = useGameStore((s) => s.activeSquadIds);
  const heroLevels = useGameStore((s) => s.heroLevels);
  const setSquadSlot = useGameStore((s) => s.setSquadSlot);
  const swapSquadSlots = useGameStore((s) => s.swapSquadSlots);
  const autoBuildStrongestSquad = useGameStore((s) => s.autoBuildStrongestSquad);
  const setScreen = useGameStore((s) => s.setScreen);

  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [swapMode, setSwapMode] = useState(false);

  const teamPower = calcTeamPower(heroLevels, activeSquadIds);
  const ownedHeroes = ownedHeroIds
    .map((id) => HERO_ROSTER.find((h) => h.id === id))
    .filter((h): h is NonNullable<typeof h> => Boolean(h));

  const handleSlotClick = (slotIdx: number) => {
    if (swapMode && selectedSlot !== slotIdx) {
      swapSquadSlots(selectedSlot, slotIdx);
      setSwapMode(false);
      setSelectedSlot(slotIdx);
      return;
    }
    setSelectedSlot(slotIdx);
  };

  const renderSlotCard = (slotIdx: number) => {
    const heroId = activeSquadIds[slotIdx];
    const hero = getHeroById(heroId);
    const lv = heroLevels[heroId] ?? 1;
    const stats = calcHeroStatsAtLevel(hero, lv);
    const isSelected = selectedSlot === slotIdx;

    return (
      <button
        key={slotIdx}
        type="button"
        className={`formation-slot-card ${isSelected ? 'selected' : ''}`}
        onClick={() => handleSlotClick(slotIdx)}
      >
        <div className="formation-slot-top">
          <span className={`rarity-badge ${hero.rarity}`}>{hero.rarity}</span>
          <span className="formation-slot-num">Ô {slotIdx + 1}</span>
        </div>

        <ChibiSprite sprite={hero.sprite} size={74} alt={hero.name} />

        <div className="formation-slot-name">{hero.name.split('(')[0].trim()}</div>
        <div className="formation-slot-meta">
          {hero.topicSymbol} • Lv.{lv} • ⚡{stats.power}
        </div>
      </button>
    );
  };

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="formation-body">
          {/* Header Strip */}
          <div className="squad-header-strip">
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#451a03' }}>
                🛡️ Bày Trận &amp; Xếp Đội Hình Chuẩn Bị Ra Sân (5 Vị Trí)
              </h2>
              <p style={{ fontSize: 12.5, color: '#78350f' }}>
                Đang chọn: <strong>{SLOT_META[selectedSlot].label}</strong> — Bấm tướng bên phải để
                lắp vào ô này, hoặc bấm <strong>Đổi vị trí</strong> để hoán đổi 2 ô!
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="res-pill">
                <Swords size={14} color="#ea580c" /> Lực chiến:{' '}
                <strong>{teamPower.toLocaleString('vi-VN')}</strong>
              </span>
              <button
                type="button"
                className="map-switch-btn"
                style={{ padding: '7px 12px' }}
                onClick={autoBuildStrongestSquad}
              >
                <Wand2 size={14} /> Xếp mạnh nhất
              </button>
              <button
                type="button"
                className="cream-cta-btn"
                onClick={() => setScreen('campaign')}
              >
                <Swords size={15} /> Ra Trận (Chọn Màn) →
              </button>
            </div>
          </div>

          <div className="formation-split">
            {/* Left: Visual 2-Row Formation Board (Back 3 | Front 2) */}
            <section className="formation-board">
              <div className="formation-board-header">
                <span>
                  <Shield size={15} style={{ display: 'inline', verticalAlign: 'text-bottom' }} />{' '}
                  Sơ Đồ Trận Pháp Ra Sân
                </span>
                <button
                  type="button"
                  className={`grade-filter-pill ${swapMode ? 'active' : ''}`}
                  onClick={() => setSwapMode((v) => !v)}
                >
                  <ArrowLeftRight size={13} style={{ display: 'inline', verticalAlign: 'text-bottom' }} />{' '}
                  {swapMode ? 'Đang chọn ô thứ 2 để đổi...' : 'Đổi vị trí 2 ô'}
                </button>
              </div>

              <div className="formation-rows-stage">
                {/* Back Row (3 Slots: index 2, 3, 4) */}
                <div className="formation-col">
                  <div className="formation-col-title">HÀNG SAU (3 Tướng Sát Thương / Hỗ Trợ)</div>
                  <div className="formation-col-slots">
                    {renderSlotCard(2)}
                    {renderSlotCard(3)}
                    {renderSlotCard(4)}
                  </div>
                </div>

                {/* Front Row (2 Slots: index 0, 1) */}
                <div className="formation-col front">
                  <div className="formation-col-title">HÀNG TRƯỚC (2 Tướng Chịu Đòn / Đột Kích)</div>
                  <div className="formation-col-slots front">
                    {renderSlotCard(0)}
                    {renderSlotCard(1)}
                  </div>
                </div>
              </div>
            </section>

            {/* Right: Owned Ninja Bench to Click & Assign */}
            <section className="formation-bench">
              <div className="formation-board-header">
                <span>🥷 Kho Nhẫn Giả Đã Sở Hữu ({ownedHeroes.length})</span>
                <button
                  type="button"
                  className="map-switch-btn"
                  onClick={() => setScreen('gacha')}
                >
                  <Sparkles size={13} /> Mở Thẻ
                </button>
              </div>

              <div className="formation-bench-list">
                {ownedHeroes.map((hero) => {
                  const inSlotIdx = activeSquadIds.indexOf(hero.id);
                  const lv = heroLevels[hero.id] ?? 1;
                  const stats = calcHeroStatsAtLevel(hero, lv);

                  return (
                    <button
                      key={hero.id}
                      type="button"
                      className={`bench-hero-row ${inSlotIdx !== -1 ? 'in-squad' : ''}`}
                      onClick={() => setSquadSlot(selectedSlot, hero.id)}
                    >
                      <div
                        className="bench-avatar"
                        style={{ background: hero.bgGradient }}
                      >
                        <ChibiSprite sprite={hero.sprite} size={46} alt={hero.name} />
                      </div>
                      <div style={{ flex: 1, textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={`rarity-dot ${hero.rarity}`}>{hero.rarity}</span>
                          <strong style={{ fontSize: 13.5, color: '#451a03' }}>{hero.name}</strong>
                        </div>
                        <div style={{ fontSize: 11, color: '#78350f', marginTop: 2 }}>
                          Lv.{lv} • {hero.roleLabel} • ⚡{stats.power}
                        </div>
                      </div>
                      <span className="bench-status-pill">
                        {inSlotIdx !== -1 ? `Ô ${inSlotIdx + 1}` : '+ Lắp'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};
