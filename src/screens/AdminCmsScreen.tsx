import React, { useState } from 'react';
import { BarChart3, PlusCircle, Trash2 } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { useGameStore } from '../store/gameStore';
import type { GradeTier, MathTopic } from '../types/game';

const TOPIC_LABELS: Record<MathTopic, string> = {
  ARITHMETIC: 'Số học (+)',
  ALGEBRA: 'Đại số (x)',
  GEOMETRY: 'Hình học (△)',
  LOGIC: 'Tư duy Logic (?)',
  FRACTION: 'Phân số & % (%)',
};

export const AdminCmsScreen: React.FC = () => {
  const customQuestions = useGameStore((s) => s.customQuestions);
  const topicStats = useGameStore((s) => s.topicStats);
  const addCustomQuestion = useGameStore((s) => s.addCustomQuestion);
  const deleteCustomQuestion = useGameStore((s) => s.deleteCustomQuestion);

  const [topic, setTopic] = useState<MathTopic>('ALGEBRA');
  const [gradeTier, setGradeTier] = useState<GradeTier>(2);
  const [prompt, setPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState<0 | 1 | 2 | 3>(0);
  const [hint, setHint] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) {
      setSavedNotice('⚠️ Vui lòng nhập đầy đủ đề bài và cả 4 đáp án.');
      return;
    }
    addCustomQuestion({
      topic,
      gradeTier,
      difficulty: 2,
      prompt: prompt.trim(),
      options: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
      correctIndex,
      hint: hint.trim() || 'Xem lại công thức của nhánh Toán này.',
    });
    setPrompt('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setHint('');
    setSavedNotice('✅ Đã lưu câu hỏi! Hệ thống MathEngine sẽ tự đưa câu hỏi này vào trận đấu.');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="squad-cream-body">
          <div className="squad-header-strip">
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#451a03' }}>
                🧑‍🏫 Admin CMS Giáo Viên — Ngân Hàng Câu Hỏi &amp; Thống Kê
              </h2>
              <p style={{ fontSize: 12.5, color: '#78350f' }}>
                Thêm câu hỏi Toán theo chủ đề (áp dụng ngay vào game) và theo dõi tỉ lệ giải đúng của học sinh.
              </p>
            </div>
          </div>

          {savedNotice && <div className="squad-notice">{savedNotice}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 14, flex: 1, minHeight: 0 }}>
            {/* Left: Add New Question Form */}
            <form
              onSubmit={handleAdd}
              className="notebook-card"
              style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8, overflowY: 'auto' }}
            >
              <strong style={{ color: '#451a03', fontSize: 15 }}>
                <PlusCircle size={15} style={{ display: 'inline', verticalAlign: 'text-bottom' }} /> Soạn
                Câu Hỏi Toán Nhanh (2s đọc – 5s giải)
              </strong>

              <div className="form-row-2">
                <select
                  className="form-select"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as MathTopic)}
                  style={{ height: 36 }}
                >
                  {(Object.keys(TOPIC_LABELS) as MathTopic[]).map((k) => (
                    <option key={k} value={k}>
                      {TOPIC_LABELS[k]}
                    </option>
                  ))}
                </select>
                <select
                  className="form-select"
                  value={gradeTier}
                  onChange={(e) => setGradeTier(Number(e.target.value) as GradeTier)}
                  style={{ height: 36 }}
                >
                  <option value={1}>Tiểu học (Lớp 3–5)</option>
                  <option value={2}>THCS (Lớp 6–9)</option>
                  <option value={3}>THPT (Lớp 10–12)</option>
                </select>
              </div>

              <input
                className="form-input"
                placeholder="Đề bài ngắn gọn (VD: Tìm x biết 4x - 8 = 12)"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                style={{ height: 36 }}
              />

              <div className="form-row-2">
                <input className="form-input" placeholder="Đáp án A" value={optA} onChange={(e) => setOptA(e.target.value)} style={{ height: 34 }} />
                <input className="form-input" placeholder="Đáp án B" value={optB} onChange={(e) => setOptB(e.target.value)} style={{ height: 34 }} />
                <input className="form-input" placeholder="Đáp án C" value={optC} onChange={(e) => setOptC(e.target.value)} style={{ height: 34 }} />
                <input className="form-input" placeholder="Đáp án D" value={optD} onChange={(e) => setOptD(e.target.value)} style={{ height: 34 }} />
              </div>

              <div className="form-row-2">
                <select
                  className="form-select"
                  value={correctIndex}
                  onChange={(e) => setCorrectIndex(Number(e.target.value) as 0 | 1 | 2 | 3)}
                  style={{ height: 36 }}
                >
                  <option value={0}>Đáp án đúng: A</option>
                  <option value={1}>Đáp án đúng: B</option>
                  <option value={2}>Đáp án đúng: C</option>
                  <option value={3}>Đáp án đúng: D</option>
                </select>
                <input
                  className="form-input"
                  placeholder="Gợi ý 1 dòng"
                  value={hint}
                  onChange={(e) => setHint(e.target.value)}
                  style={{ height: 36 }}
                />
              </div>

              <button type="submit" className="cream-cta-btn" style={{ justifyContent: 'center' }}>
                Lưu Câu Hỏi Vào Ngân Hàng
              </button>
            </form>

            {/* Right: Class Accuracy Stats + Custom Questions List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
              <div className="notebook-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <strong style={{ color: '#451a03', fontSize: 14 }}>
                  <BarChart3 size={15} style={{ display: 'inline', verticalAlign: 'text-bottom' }} /> Tỉ Lệ
                  Giải Đúng Theo 5 Nhánh Toán
                </strong>
                {(Object.keys(TOPIC_LABELS) as MathTopic[]).map((k) => {
                  const st = topicStats[k];
                  const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
                  return (
                    <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                      <span style={{ width: 112, fontWeight: 700, color: '#451a03' }}>
                        {TOPIC_LABELS[k]}
                      </span>
                      <div className="bar-track" style={{ flex: 1, height: 8 }}>
                        <div className="bar-fill-hp" style={{ width: `${pct}%` }} />
                      </div>
                      <span style={{ width: 42, textAlign: 'right', fontWeight: 800, color: '#047857' }}>
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="notebook-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <strong style={{ color: '#451a03', fontSize: 14 }}>
                  📝 Câu Hỏi Giáo Viên Đã Thêm ({customQuestions.length})
                </strong>
                {customQuestions.length === 0 ? (
                  <p style={{ fontSize: 12, color: '#78350f' }}>
                    Chưa có câu hỏi tự soạn. Hiện game đang dùng bộ sinh tự động 5 nhánh.
                  </p>
                ) : (
                  customQuestions.map((q) => (
                    <div
                      key={q.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: '#fef3c7',
                        padding: '6px 10px',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    >
                      <span>
                        <strong>[{q.topic}]</strong> {q.prompt} → <em>{q.options[q.correctIndex]}</em>
                      </span>
                      <button
                        type="button"
                        className="cream-icon-circle"
                        style={{ width: 28, height: 28 }}
                        onClick={() => deleteCustomQuestion(q.id)}
                        aria-label="Xóa câu hỏi"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
