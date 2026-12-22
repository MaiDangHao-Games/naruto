import React, { useState } from 'react';
import { ChevronRight, MapPin, Sparkles, Star } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { useGameStore } from '../store/gameStore';
import type { GradeTier } from '../types/game';

interface GradeCardDef {
  grade: number;
  tier: GradeTier;
  tierLabel: string;
  badgeColor: string;
  title: string;
  topics: string;
  bgAsset: string;
}

const GRADE_CARDS: GradeCardDef[] = [
  { grade: 3, tier: 1, tierLabel: 'Tiểu học', badgeColor: '#16a34a', title: 'Làng Số Học Cơ Bản', topics: 'Cộng trừ nhẩm, bảng cửu chương, chu vi hình vuông & chữ nhật', bgAsset: '/assets/arena-ch1.jpg' },
  { grade: 4, tier: 1, tierLabel: 'Tiểu học', badgeColor: '#059669', title: 'Thung Lũng Phân Số', topics: 'Phân số cơ bản, nhân chia số có hai chữ số, diện tích hình bình hành', bgAsset: '/assets/map-bg.jpg' },
  { grade: 5, tier: 1, tierLabel: 'Tiểu học', badgeColor: '#0d9488', title: 'Đảo Tỉ Số Phần Trăm', topics: 'Số thập phân, tỉ số phần trăm, diện tích tam giác & hình tròn', bgAsset: '/assets/arena-ch1.jpg' },
  { grade: 6, tier: 2, tierLabel: 'THCS', badgeColor: '#0284c7', title: 'Quần Đảo Khởi Hành', topics: 'Số nguyên âm, lũy thừa, ước chung bội chung, góc & đoạn thẳng', bgAsset: '/assets/map-bg.jpg' },
  { grade: 7, tier: 2, tierLabel: 'THCS', badgeColor: '#0f766e', title: 'Pháo Đài Tỉ Lệ Thức', topics: 'Số hữu tỉ, tỉ lệ thức, tam giác bằng nhau & xác suất đơn giản', bgAsset: '/assets/arena-ch2.jpg' },
  { grade: 8, tier: 2, tierLabel: 'THCS', badgeColor: '#7c3aed', title: 'Thành Cổ Hằng Đẳng Thức', topics: 'Đa thức, hằng đẳng thức đáng nhớ, định lý Pythagore & tứ giác', bgAsset: '/assets/arena-ch2.jpg' },
  { grade: 9, tier: 2, tierLabel: 'THCS', badgeColor: '#ea580c', title: 'Đỉnh Cao Phương Trình', topics: 'Căn bậc hai, hệ phương trình bậc nhất, hàm số y = ax² & lượng giác', bgAsset: '/assets/arena-ch3.jpg' },
  { grade: 10, tier: 3, tierLabel: 'THPT', badgeColor: '#2563eb', title: 'Học Viện Vectơ & Mệnh Đề', topics: 'Mệnh đề, tập hợp, bất đẳng thức cơ bản, vectơ & hệ thức lượng', bgAsset: '/assets/arena-ch3.jpg' },
  { grade: 11, tier: 3, tierLabel: 'THPT', badgeColor: '#db2777', title: 'Ma Trận Tổ Hợp & Xác Suất', topics: 'Lượng giác góc đặc biệt, dãy số cấp số, tổ hợp, xác suất & giới hạn', bgAsset: '/assets/arena-ch3.jpg' },
  { grade: 12, tier: 3, tierLabel: 'THPT', badgeColor: '#dc2626', title: 'Đấu Trường Đạo Hàm & Tích Phân', topics: 'Khảo sát hàm số, đạo hàm, nguyên hàm cơ bản, số phức & hình không gian', bgAsset: '/assets/arena-ch2.jpg' },
];

export const GradeSelectScreen: React.FC = () => {
  const selectedGrade = useGameStore((s) => s.selectedGrade);
  const stageStars = useGameStore((s) => s.stageStars);
  const setGrade = useGameStore((s) => s.setGrade);
  const setScreen = useGameStore((s) => s.setScreen);

  const [filter, setFilter] = useState<'all' | GradeTier>('all');

  const totalStars = Object.values(stageStars).reduce((a, b) => a + b, 0);
  const clearedCount = Object.keys(stageStars).length;
  const visibleCards =
    filter === 'all' ? GRADE_CARDS : GRADE_CARDS.filter((c) => c.tier === filter);

  const handleSelectGrade = (grade: number) => {
    setGrade(grade);
    setScreen('campaign');
  };

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="grade-select-body">
          {/* Filter Bar matching reference screenshot */}
          <div className="grade-filter-bar">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`grade-filter-pill ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Tất cả (10 Lớp)
              </button>
              <button
                type="button"
                className={`grade-filter-pill ${filter === 1 ? 'active' : ''}`}
                onClick={() => setFilter(1)}
              >
                Tiểu học (Lớp 3 – 5)
              </button>
              <button
                type="button"
                className={`grade-filter-pill ${filter === 2 ? 'active' : ''}`}
                onClick={() => setFilter(2)}
              >
                THCS (Lớp 6 – 9)
              </button>
              <button
                type="button"
                className={`grade-filter-pill ${filter === 3 ? 'active' : ''}`}
                onClick={() => setFilter(3)}
              >
                THPT (Lớp 10 – 12)
              </button>
            </div>

            <div className="grade-current-indicator">
              <Sparkles size={14} color="#ea580c" /> Đang khám phá:{' '}
              <strong>Lớp {selectedGrade}</strong>
            </div>
          </div>

          {/* 3-Column Grade Cards Grid */}
          <div className="grade-cards-grid">
            {visibleCards.map((card) => {
              const isCurrent = card.grade === selectedGrade;
              const progressPct = isCurrent ? Math.round((clearedCount / 15) * 100) : 0;

              return (
                <div
                  key={card.grade}
                  className={`grade-card ${isCurrent ? 'current' : ''}`}
                  onClick={() => handleSelectGrade(card.grade)}
                >
                  <div
                    className="grade-card-hero"
                    style={{ backgroundImage: `url('${card.bgAsset}')` }}
                  >
                    <div className="grade-card-badges">
                      <span className="grade-num-pill" style={{ background: card.badgeColor }}>
                        Lớp {card.grade}
                      </span>
                      <span className="grade-tier-pill">{card.tierLabel}</span>
                    </div>

                    {isCurrent && (
                      <span className="grade-exploring-tag">✨ Đang khám phá</span>
                    )}

                    <span className="grade-star-tag">
                      <Star size={12} fill="#78350f" color="#78350f" />{' '}
                      {isCurrent ? totalStars : 0}/45
                    </span>
                  </div>

                  <div className="grade-card-body">
                    <h3 className="grade-card-title">{card.title}</h3>
                    <p className="grade-card-topics">{card.topics}</p>

                    <div className="grade-progress-row">
                      <span>Tiến độ: {isCurrent ? clearedCount : 0}/15 ải</span>
                      <strong>{progressPct}%</strong>
                    </div>
                    <div className="grade-segments">
                      {Array.from({ length: 7 }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`grade-seg ${
                            isCurrent && idx < Math.ceil((clearedCount / 15) * 7) ? 'filled' : ''
                          }`}
                        />
                      ))}
                    </div>

                    <div className="grade-card-footer">
                      <span className="grade-map-meta">
                        <MapPin size={13} color="#0284c7" /> 3 Chương • 15 Ải
                      </span>
                      <button
                        type="button"
                        className="grade-go-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectGrade(card.grade);
                        }}
                      >
                        Ra trận <ChevronRight size={14} />
                      </button>
                    </div>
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
