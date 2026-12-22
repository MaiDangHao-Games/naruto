import React from 'react';
import { BookOpen, CheckCircle2, Coins } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { useGameStore } from '../store/gameStore';

export const NotebookScreen: React.FC = () => {
  const wrongAnswers = useGameStore((s) => s.wrongAnswers);
  const removeWrongAnswer = useGameStore((s) => s.removeWrongAnswer);

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="squad-cream-body">
          <div className="squad-header-strip">
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#451a03' }}>
                📚 Sổ Tay Lỗi Sai — Ôn Tập Nhận Vàng
              </h2>
              <p style={{ fontSize: 12.5, color: '#78350f' }}>
                Mọi câu Toán trả lời nhầm trong trận đấu sẽ tự động lưu tại đây kèm gợi ý 1 dòng.
              </p>
            </div>
            <span className="res-pill">
              <BookOpen size={14} color="#7c3aed" /> Còn <strong>{wrongAnswers.length}</strong> câu cần ôn
            </span>
          </div>

          {wrongAnswers.length === 0 ? (
            <div className="notebook-empty">
              <CheckCircle2 size={44} color="#059669" />
              <h3>Tuyệt vời! Sổ Tay Lỗi Sai đang trống!</h3>
              <p>Bạn đã nắm vững toàn bộ các dạng bài vừa gặp. Hãy tiếp tục chinh phục ải mới nhé!</p>
            </div>
          ) : (
            <div className="notebook-list">
              {wrongAnswers.map((item) => (
                <div key={item.id} className="notebook-card">
                  <div style={{ flex: 1 }}>
                    <div className="notebook-topic">{item.topic} • {item.timestamp}</div>
                    <div className="notebook-prompt">{item.prompt}</div>
                    <div className="notebook-hint">
                      <strong>Đáp án đúng: {item.correctAnswer}</strong> — {item.hint}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cream-cta-btn"
                    onClick={() => removeWrongAnswer(item.id, 40)}
                  >
                    <CheckCircle2 size={15} /> Đã hiểu (+40 <Coins size={13} />)
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
