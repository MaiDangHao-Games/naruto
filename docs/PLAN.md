# PLAN — Kiến Trúc Kỹ Thuật & Lộ Trình 6 Giai Đoạn

## 1. Kiến trúc kỹ thuật (Tech Stack)
- **Build & UI:** Vite + React 19 + TypeScript
- **State Management:** Zustand (đồng bộ nhẹ nhàng giữa UI React và Game Engine)
- **Game Engine:** HTML5 Canvas 2D + TypeScript thuần với vòng lặp **Fixed Timestep 60Hz** (`dt = 1 / 60`), tách biệt hoàn toàn khỏi React render cycle để đạt 60 FPS ổn định cả trên máy yếu.
- **Styling & Icons:** CSS Modules / Custom CSS Variables + `lucide-react`
- **Backend & Cloud (GĐ 5):** Cloudflare Workers + Cloudflare D1 (SQLite)
- **Responsive & Mobile:** Khung tỷ lệ chuẩn 16:9 tự co giãn, hỗ trợ xoay ngang PWA và nút bấm tối thiểu 48px.

## 2. Lộ trình triển khai 6 Giai đoạn
| Giai đoạn | Mục tiêu chính | Sản phẩm đầu ra (Deliverable) |
|---|---|---|
| **GĐ 1: Khung & Luật chơi** | Chốt GDD & bộ 5 tài liệu (`GOAL`, `SPEC`, `PLAN`, `TASK`, `AGENTS`), dựng Vite + React + TS + Zustand + Canvas 60Hz, trang **Đăng nhập / Đăng ký Van Lam Academy** hoạt ảnh Chibi Ninja làm màn hình đầu tiên, luồng chuyển màn hình cơ bản. | Ứng dụng chạy được tại localhost, mở vào ngay màn Đăng nhập/Đăng ký đẹp mắt, chuyển mượt giữa Auth → Sảnh Học Viện → Bản đồ 15 ải → Khung Sàn đấu 60Hz. |
| **GĐ 2: Lõi Chiến đấu 5v5** | Code AI tự động đánh 5v5, di chuyển/tấn công, thanh HP/Nộ, hệ thống 5 lớp tướng & công thức sát thương, Slow-motion 20% khi bấm Tuyệt kỹ, bố trí đội hình 2 hàng. | Bản chơi thử (Prototype) 5v5 hoàn chỉnh với hình khối/placeholder rõ ràng, đánh được đến thắng/thua. |
| **GĐ 3: Math Engine & 15 Ải** | Bộ sinh câu hỏi Toán tự động + ngân hàng JSON 5 nhánh (3 cấp học), cơ chế Chí mạng (<3s), Combo Chain, Khiên Boss 50% HP và đầy đủ 15 ải / 3 chương. | Chơi trọn vẹn vòng lặp học thuật từ Ải 1-1 đến Boss 3-5. |
| **GĐ 4: Mỹ thuật Chibi & Audio** | Nâng cấp Sprite Chibi Ninja 2D (Idle, Run, Attack, Skill, Hurt), nền 3 vùng đất, VFX chiêu thức, rung màn hình, nhạc nền BGM & SFX Web Audio. | Phiên bản đồ họa & âm thanh hoàn chỉnh, cảm giác chơi đã tay. |
| **GĐ 5: Hệ sinh thái & Cloud** | Tích hợp Backend Cloudflare Workers + D1 cho Đăng nhập thật, Hồ sơ, Sổ tay lỗi sai, Nhiệm vụ ngày, Bảng xếp hạng / Phòng lớp học 6 ký tự, Admin CMS giáo viên. | Web Game hoạt động online đa thiết bị. |
| **GĐ 6: QA, Mobile & Đóng gói** | Kiểm thử cân bằng Toán/Sát thương, tối ưu xoay ngang iOS/Android, Auto-Pause khi ẩn tab, PWA & đóng gói GitHub. | Sản phẩm hoàn thiện sẵn sàng báo cáo / triển khai thực tế. |
