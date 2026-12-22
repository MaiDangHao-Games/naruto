import React, { useState } from 'react';
import { CheckCircle2, Coins, Crown, Gem, PlusCircle, Swords, Trophy, Users } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { calcTeamPower } from '../data/heroes';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

export const ArenaLeaderboardScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const stageStars = useGameStore((s) => s.stageStars);
  const heroLevels = useGameStore((s) => s.heroLevels);
  const totalSolved = useGameStore((s) => s.totalQuestionsSolved);
  const totalAttempted = useGameStore((s) => s.totalQuestionsAttempted);
  const dailyQuests = useGameStore((s) => s.dailyQuests);
  const activeRooms = useGameStore((s) => s.activeRooms);
  const claimDailyQuest = useGameStore((s) => s.claimDailyQuest);
  const createClassRoom = useGameStore((s) => s.createClassRoom);
  const joinClassRoom = useGameStore((s) => s.joinClassRoom);
  const enterStage = useGameStore((s) => s.enterStage);

  const [tab, setTab] = useState<'rooms' | 'leaderboard' | 'quests'>('rooms');
  const [joinCode, setJoinCode] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomStage, setNewRoomStage] = useState('1-5');
  const [message, setMessage] = useState<string | null>(null);

  const playerStars = Object.values(stageStars).reduce((a, b) => a + b, 0);
  const playerAccuracy =
    totalAttempted > 0 ? Math.round((totalSolved / totalAttempted) * 100) : 100;
  const playerPower = calcTeamPower(heroLevels);

  const leaderboardRows = [
    { name: 'Trần Gia Bảo (6A1)', stars: 42, accuracy: 95, power: 9850, isMe: false },
    { name: 'Lê Thảo My (7A2)', stars: 38, accuracy: 91, power: 8920, isMe: false },
    { name: 'Phạm Quốc Huy (6A3)', stars: 29, accuracy: 86, power: 7410, isMe: false },
    {
      name: `${user?.displayName ?? 'Bạn'} (Bạn)`,
      stars: playerStars,
      accuracy: playerAccuracy,
      power: playerPower,
      isMe: true,
    },
  ].sort((a, b) => b.stars - a.stars || b.accuracy - a.accuracy || b.power - a.power);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const room = joinClassRoom(joinCode, user?.displayName ?? 'Học viên');
    if (!room) {
      setMessage('❌ Không tìm thấy mã phòng! (Thử mã mẫu: VLA6A1)');
      return;
    }
    setMessage(`✅ Đã vào phòng ${room.code} — ${room.name}!`);
    setJoinCode('');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const room = createClassRoom(newRoomName, newRoomStage, user?.displayName ?? 'Giáo viên');
    setMessage(`🎉 Đã tạo phòng mới! Mã phòng 6 ký tự: ${room.code}`);
    setNewRoomName('');
  };

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="squad-cream-body">
          <div className="squad-header-strip">
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#451a03' }}>
                🏆 Đấu Trường Lớp Học, Bảng Xếp Hạng &amp; Nhiệm Vụ Ngày
              </h2>
              <p style={{ fontSize: 12.5, color: '#78350f' }}>
                Thi đua theo mã phòng 6 ký tự cùng lớp học hoặc hoàn thành Nhiệm Vụ Ngày nhận thưởng.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`cream-nav-btn ${tab === 'rooms' ? 'active' : ''}`}
                onClick={() => setTab('rooms')}
              >
                <Users size={14} /> Phòng Lớp Học
              </button>
              <button
                type="button"
                className={`cream-nav-btn ${tab === 'leaderboard' ? 'active' : ''}`}
                onClick={() => setTab('leaderboard')}
              >
                <Trophy size={14} /> Bảng Xếp Hạng
              </button>
              <button
                type="button"
                className={`cream-nav-btn ${tab === 'quests' ? 'active' : ''}`}
                onClick={() => setTab('quests')}
              >
                <CheckCircle2 size={14} /> Nhiệm Vụ Ngày
              </button>
            </div>
          </div>

          {message && <div className="squad-notice">{message}</div>}

          {tab === 'rooms' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: 14, flex: 1 }}>
              {/* Left: Join or Create Room */}
              <div className="notebook-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <strong style={{ color: '#451a03', fontSize: 15 }}>🔑 Vào Phòng Bằng Mã 6 Ký Tự</strong>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="form-input"
                      placeholder="VD: VLA6A1"
                      maxLength={6}
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      style={{ height: 40, textTransform: 'uppercase', fontWeight: 800 }}
                    />
                    <button type="submit" className="cream-cta-btn">
                      Vào phòng
                    </button>
                  </div>
                </form>

                <hr style={{ border: 'none', borderTop: '1.5px dashed #d6b892', margin: '6px 0' }} />

                <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <strong style={{ color: '#451a03', fontSize: 15 }}>
                    <PlusCircle size={15} style={{ display: 'inline', verticalAlign: 'text-bottom' }} /> Tạo
                    Phòng Thi Đua Mới
                  </strong>
                  <input
                    className="form-input"
                    placeholder="Tên phòng (VD: Đua Boss Toán 6A2)"
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    style={{ height: 38 }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <select
                      className="form-select"
                      value={newRoomStage}
                      onChange={(e) => setNewRoomStage(e.target.value)}
                      style={{ height: 38 }}
                    >
                      <option value="1-5">Boss Chương 1: Itachi (1-5)</option>
                      <option value="2-5">Boss Chương 2: Pain (2-5)</option>
                      <option value="3-5">Boss Chương 3: Madara (3-5)</option>
                    </select>
                    <button type="submit" className="cream-cta-btn">
                      Tạo mã 6 ký tự
                    </button>
                  </div>
                </form>
              </div>

              {/* Right: Active Rooms List */}
              <div className="notebook-list" style={{ overflowY: 'auto' }}>
                {activeRooms.map((room) => (
                  <div key={room.code} className="notebook-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span className="map-grade-tag" style={{ marginRight: 8 }}>
                          MÃ: {room.code}
                        </span>
                        <strong style={{ color: '#451a03', fontSize: 15 }}>{room.name}</strong>
                        <div style={{ fontSize: 11.5, color: '#78350f', marginTop: 2 }}>
                          Chủ phòng: {room.hostName} • Ải thi đấu: <strong>{room.stageId}</strong> •{' '}
                          {room.participants.length} học sinh
                        </div>
                      </div>
                      <button
                        type="button"
                        className="cream-cta-btn"
                        onClick={() => enterStage(room.stageId)}
                      >
                        <Swords size={14} /> Thi đấu ngay!
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'leaderboard' && (
            <div className="notebook-list">
              {leaderboardRows.map((row, idx) => (
                <div
                  key={row.name}
                  className="notebook-card"
                  style={{
                    background: row.isMe ? '#fef3c7' : '#ffffff',
                    borderColor: row.isMe ? '#ea580c' : '#451a03',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: idx === 0 ? '#facc15' : idx === 1 ? '#cbd5e1' : '#fed7aa',
                        border: '2px solid #451a03',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                      }}
                    >
                      {idx === 0 ? <Crown size={16} color="#78350f" /> : `#${idx + 1}`}
                    </span>
                    <div>
                      <strong style={{ fontSize: 15, color: '#451a03' }}>{row.name}</strong>
                      <div style={{ fontSize: 12, color: '#78350f' }}>
                        Lực chiến: {row.power.toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 14, fontWeight: 800, fontSize: 13.5, color: '#451a03' }}>
                    <span>⭐ {row.stars} Sao</span>
                    <span>🎯 Đúng {row.accuracy}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'quests' && (
            <div className="notebook-list">
              {dailyQuests.map((q) => {
                const canClaim = !q.claimed && q.progress >= q.target;
                return (
                  <div key={q.id} className="notebook-card">
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: 15, color: '#451a03' }}>{q.title}</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                        <div className="bar-track" style={{ maxWidth: 240, height: 8 }}>
                          <div
                            className="bar-fill-hp"
                            style={{ width: `${Math.min(100, (q.progress / q.target) * 100)}%` }}
                          />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#78350f' }}>
                          {q.progress}/{q.target}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 800, color: '#b45309' }}>
                        +{q.rewardGold} <Coins size={12} style={{ display: 'inline' }} /> +{q.rewardGems}{' '}
                        <Gem size={12} style={{ display: 'inline' }} />
                      </span>
                      <button
                        type="button"
                        disabled={!canClaim}
                        className={canClaim ? 'cream-cta-btn' : 'ninja-upgrade-btn disabled'}
                        style={{ padding: '6px 14px' }}
                        onClick={() => claimDailyQuest(q.id)}
                      >
                        {q.claimed ? 'Đã nhận' : canClaim ? 'Nhận thưởng!' : 'Đang làm'}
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
