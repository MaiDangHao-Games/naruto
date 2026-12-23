import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Coins, Lightbulb, Sparkles, Target } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { audioManager } from '../engine/AudioManager';
import { generateMathQuestion, type MathQuestion } from '../engine/MathEngine';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import type { MathTopic } from '../types/game';

const TOPIC_META: Record<
  MathTopic,
  { label: string; color: string; formula: string; tip: string }
> = {
  ARITHMETIC: {
    label: 'Số Học (+)',
    color: '#d97706',
    formula: 'Nhân/Chia trước • Cộng/Trừ sau • Ghép cặp tròn chục (VD: 27 + 13 = 40)',
    tip: 'Tách số hàng chục và hàng đơn vị để tính nhẩm dưới 3 giây!',
  },
  ALGEBRA: {
    label: 'Đại Số (x)',
    color: '#dc2626',
    formula: 'ax + b = c ⇒ x = (c − b) / a • Chuyển vế nhớ đổi dấu!',
    tip: 'Luôn kiểm tra lại bằng cách thay x vừa tìm vào phương trình ban đầu.',
  },
  GEOMETRY: {
    label: 'Hình Học (△)',
    color: '#2563eb',
    formula: 'S_hcn = a × b • S_tamgiác = (đáy × cao)/2 • Tổng 3 góc △ = 180° • a² + b² = c²',
    tip: 'Chú ý phân biệt kỹ Chu vi (cộng các cạnh) và Diện tích (nhân kích thước).',
  },
  LOGIC: {
    label: 'Logic (?)',
    color: '#7c3aed',
    formula: 'Tìm hiệu giữa 2 số liên tiếp (dãy cộng) hoặc tỉ số (dãy nhân / bình phương)',
    tip: 'Thử viết hiệu các số liền kề ra nháp để nhìn ra quy luật ngay lập tức.',
  },
  FRACTION: {
    label: 'Phân Số (%)',
    color: '#059669',
    formula: 'p% của A = (p × A) / 100 • Cộng phân số cùng mẫu: a/m + b/m = (a + b)/m',
    tip: 'Nhẩm nhanh: 10% = chia 10, 25% = chia 4, 50% = chia 2!',
  },
};

const ALL_TOPICS: MathTopic[] = ['ARITHMETIC', 'ALGEBRA', 'GEOMETRY', 'LOGIC', 'FRACTION'];

export const NotebookScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const wrongAnswers = useGameStore((s) => s.wrongAnswers);
  const removeWrongAnswer = useGameStore((s) => s.removeWrongAnswer);
  const customQuestions = useGameStore((s) => s.customQuestions);
  const addGold = useGameStore((s) => s.addGold);

  const [filterTopic, setFilterTopic] = useState<'ALL' | MathTopic>('ALL');
  const [practiceQ, setPracticeQ] = useState<MathQuestion | null>(null);
  const [practiceFeedback, setPracticeFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const filteredItems = useMemo(() => {
    if (filterTopic === 'ALL') return wrongAnswers;
    return wrongAnswers.filter((w) => w.topic === filterTopic);
  }, [wrongAnswers, filterTopic]);

  const startPractice = (topic: MathTopic) => {
    const q = generateMathQuestion(topic, user?.gradeTier ?? 2, 2, customQuestions);
    setPracticeQ(q);
    setPracticeFeedback(null);
    audioManager.playClick();
  };

  const handlePracticeAnswer = (idx: number) => {
    if (!practiceQ || practiceFeedback) return;
    if (idx === practiceQ.correctIndex) {
      audioManager.playQuizCorrect(true);
      addGold(50);
      setPracticeFeedback({
        correct: true,
        message: 'Chính xác! +50 Vàng thưởng ôn luyện. Bạn đã nắm chắc dạng bài này!',
      });
    } else {
      audioManager.playQuizWrong();
      setPracticeFeedback({
        correct: false,
        message: `Chưa đúng — Đáp án đúng là: ${practiceQ.options[practiceQ.correctIndex]}. Gợi ý: ${practiceQ.hint}`,
      });
    }
  };

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="squad-cream-body notebook-body">
          <div className="squad-header-strip">
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#451a03' }}>
                📚 Thư Viện Sổ Tay &amp; Bí Kíp Giải Toán
              </h2>
              <p style={{ fontSize: 12.5, color: '#78350f' }}>
                Xem lại câu trả lời nhầm kèm công thức ghi nhớ, hoặc bấm <strong>Luyện nhanh</strong>{' '}
                để ôn tập nhận thêm Vàng!
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="res-pill">
                <BookOpen size={14} color="#7c3aed" /> Còn <strong>{wrongAnswers.length}</strong> câu cần ôn
              </span>
              <button
                type="button"
                className="cream-cta-btn"
                onClick={() => startPractice(filterTopic === 'ALL' ? 'ARITHMETIC' : filterTopic)}
              >
                <Sparkles size={15} /> Luyện nhanh (+50 Vàng)
              </button>
            </div>
          </div>

          {/* Topic Filter Pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            <button
              type="button"
              className={`squad-filter-pill ${filterTopic === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilterTopic('ALL')}
            >
              Tất cả ({wrongAnswers.length})
            </button>
            {ALL_TOPICS.map((tp) => {
              const count = wrongAnswers.filter((w) => w.topic === tp).length;
              return (
                <button
                  key={tp}
                  type="button"
                  className={`squad-filter-pill ${filterTopic === tp ? 'active' : ''}`}
                  onClick={() => setFilterTopic(tp)}
                >
                  {TOPIC_META[tp].label} ({count})
                </button>
              );
            })}
          </div>

          {/* Study Formula Cheat-Sheet Card for Selected Topic */}
          {filterTopic !== 'ALL' && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: '#fef3c7',
                border: `2px solid ${TOPIC_META[filterTopic].color}`,
                marginBottom: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: '#451a03', fontSize: 13 }}>
                <Lightbulb size={16} color={TOPIC_META[filterTopic].color} />
                Bí kíp {TOPIC_META[filterTopic].label}: {TOPIC_META[filterTopic].formula}
              </div>
              <div style={{ fontSize: 12, color: '#78350f' }}>
                💡 Mẹo nhẩm nhanh: {TOPIC_META[filterTopic].tip}
              </div>
            </div>
          )}

          {/* Mini Interactive Practice Modal Card */}
          {practiceQ && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 14,
                background: '#ffffff',
                border: '2.5px solid #451a03',
                boxShadow: '0 4px 0 rgba(69,26,3,0.85)',
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontWeight: 800, fontSize: 12, color: TOPIC_META[practiceQ.topic].color }}>
                  <Target size={14} style={{ verticalAlign: 'middle' }} /> ÔN LUYỆN NHANH • {TOPIC_META[practiceQ.topic].label}
                </span>
                <button
                  type="button"
                  style={{ border: 'none', background: 'transparent', color: '#78350f', fontWeight: 800, fontSize: 12 }}
                  onClick={() => setPracticeQ(null)}
                >
                  Đóng ✕
                </button>
              </div>
              <div style={{ fontWeight: 800, fontSize: 15, color: '#1e293b', marginBottom: 8 }}>
                {practiceQ.prompt}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                {practiceQ.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="quiz-opt-btn"
                    style={{
                      background:
                        practiceFeedback && idx === practiceQ.correctIndex
                          ? '#dcfce7'
                          : '#fffbeb',
                      color: '#1e293b',
                      border: '2px solid #451a03',
                    }}
                    onClick={() => handlePracticeAnswer(idx)}
                  >
                    <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                  </button>
                ))}
              </div>
              {practiceFeedback && (
                <div
                  style={{
                    marginTop: 8,
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: practiceFeedback.correct ? '#dcfce7' : '#fee2e2',
                    color: practiceFeedback.correct ? '#166534' : '#991b1b',
                    fontWeight: 700,
                    fontSize: 12.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span>{practiceFeedback.message}</span>
                  <button
                    type="button"
                    className="cream-cta-btn"
                    style={{ padding: '4px 10px', fontSize: 11.5 }}
                    onClick={() => startPractice(practiceQ.topic)}
                  >
                    Câu tiếp theo →
                  </button>
                </div>
              )}
            </div>
          )}

          {filteredItems.length === 0 ? (
            <div className="notebook-empty">
              <CheckCircle2 size={44} color="#059669" />
              <h3>Tuyệt vời! Sổ Tay Lỗi Sai đang trống!</h3>
              <p>
                Bạn đã nắm vững toàn bộ các dạng bài vừa gặp. Hãy bấm <strong>Luyện nhanh</strong> ở
                trên để ôn công thức hoặc tiếp tục chinh phục ải mới nhé!
              </p>
            </div>
          ) : (
            <div className="notebook-list">
              {filteredItems.map((item) => {
                const meta = TOPIC_META[item.topic];
                return (
                  <div key={item.id} className="notebook-card">
                    <div style={{ flex: 1 }}>
                      <div className="notebook-topic" style={{ color: meta.color }}>
                        {meta.label} • {item.timestamp}
                      </div>
                      <div className="notebook-prompt">{item.prompt}</div>
                      <div className="notebook-hint">
                        <strong>Đáp án đúng: {item.correctAnswer}</strong> — {item.hint}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 4 }}>
                        📌 Công thức nhớ nhanh: {meta.formula}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <button
                        type="button"
                        className="cream-cta-btn"
                        onClick={() => removeWrongAnswer(item.id, 40)}
                      >
                        <CheckCircle2 size={15} /> Đã hiểu (+40 <Coins size={13} />)
                      </button>
                      <button
                        type="button"
                        className="squad-filter-pill"
                        onClick={() => startPractice(item.topic)}
                      >
                        <Target size={13} /> Luyện lại dạng này
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
