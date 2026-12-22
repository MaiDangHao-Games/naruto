# TASK — Bảng Theo Dõi Tiến Độ Van Lam Academy

## Giai đoạn 1: Khung & Luật chơi (HOÀN THÀNH)
- [x] Khởi tạo bộ 5 tài liệu chuẩn dự án (`GOAL.md`, `SPEC.md`, `PLAN.md`, `TASK.md`, `AGENTS.md`)
- [x] Tạo hình nền & mỹ thuật mở màn Chibi Ninja cho **Van Lam Academy**
- [x] Khởi tạo dự án Vite + React + TypeScript + Zustand + Lucide Icons
- [x] Xây dựng màn hình mở đầu **Đăng Nhập / Đăng Ký** (`AuthScreen`) đúng bố cục mẫu & hoạt ảnh Chibi Ninja Van Lam Academy
- [x] Xây dựng luồng chuyển màn hình cơ bản: `Auth` → `Lobby (Sảnh Học Viện)` → `Campaign Map (15 Ải)` → `Battle Shell (16:9)`
- [x] Xây dựng lõi vòng lặp `CanvasEngine` Fixed Timestep 60Hz tách biệt khỏi React + Demo Slow-motion Quiz Overlay
- [x] Kiểm tra build production (`npm run build`) và chạy thực tế để người dùng nghiệm thu

## Giai đoạn 2: Lõi Chiến đấu 5v5 (HOÀN THÀNH)
- [x] Hệ thống Entity 5v5 (vị trí 2 hàng có thể hoán đổi ở pha Chuẩn bị, di chuyển, tìm mục tiêu, đánh thường, bắn đạn tầm xa, tích Nộ)
- [x] 5 lớp tướng với chỉ số HP/ATK/DEF/ASPD và công thức sát thương chuẩn `ATK * (100 / (100 + DEF)) * SkillMultiplier`
- [x] Cơ chế kích hoạt Tuyệt kỹ, Slow-motion 20%, bộ đếm giờ 7s (<3s Chí mạng x2.5), hiệu ứng 5 Ultimate (Khiên+Khiêu khích, 3 nhát xuyên giáp, AOE toàn sân, Choáng 3.5s, Hồi máu+Buff Nộ)
- [x] Hệ thống Wave (3 đợt quái + Boss), thanh máu Boss & màn hình kết quả Thắng/Thua chấm 1–3 Sao

## Giai đoạn 3: Math Engine, 15 Ải & Nâng Cấp UI/Sprite Chibi (HOÀN THÀNH)
- [x] Bộ sinh câu hỏi Toán tự động (`MathEngine.ts`) + Smart Distractors cho đủ 5 nhánh & 3 cấp học (Tiểu học, THCS, THPT) + Hình vẽ SVG Hình học
- [x] Cơ chế Chí mạng (<3s), Hợp Kích Combo Chain (+20% DMG 8s khi giải đúng 2 chiêu trong 10s), Khiên Kiến Thức của Boss tại 50% HP (phá bằng 2 câu Toán → Choáng 4s)
- [x] Tách Sprite Chibi Ninja nền trong suốt (`SpriteBank.ts`) cho đội hình 5 tướng (Naruto, Sasuke, Kakashi, Shikamaru, Sakura) & Boss Akatsuki (Itachi, Pain, Madara)
- [x] Bản Đồ Phiêu Lưu 3 Vùng Đất – 15 Ải theo mẫu giao diện kem ấm + đường nối đứt khúc + Naruto thám hiểm
- [x] Sảnh Chính Học Viện tương tác (Tài khoản, Lực chiến, Học Hàm, Vàng/Ngọc/Thể Lực, Quán Mì Điểm Danh, Tháp Học Viện, Thanh điều hướng 5 nút)
- [x] Battle HUD nâng cấp (`x1 / x2 / x3`, Tổng sát thương, nút `Auto`, nút `Skip` ải 3 sao), Nâng cấp Tướng Lv.1–20 & Sổ Tay Lỗi Sai

## Giai đoạn 4: Mỹ thuật Chibi & Audio (HOÀN THÀNH)
- [x] Bộ hoạt ảnh Chibi 2D 5 trạng thái (`Idle`, `Run`, `Attack`, `Skill`, `Hurt`) trên Canvas 60Hz cho toàn bộ tướng & quái/Boss
- [x] Nền mỹ thuật riêng cho 3 vùng đất chiến đấu (`arena-ch1.jpg` Thung Lũng Số Học, `arena-ch2.jpg` Pháo Đài Hình Học, `arena-ch3.jpg` Đỉnh Cao Logic) + hạt môi trường
- [x] VFX chiêu thức riêng cho từng tướng (Rasengan + Khiên, Tia sét Chidori, Mưa thiên thạch Hình học, Ma trận Ảnh Phược, Hoa anh đào Hồi sinh), băng rôn Cut-in Tuyệt kỹ & rung màn hình
- [x] Hệ thống Audio Manager (`AudioManager.ts`): Nhạc nền BGM phong cách Nhẫn giả (tự hạ âm khi Slow-motion), SFX đánh thường, chuông đầy Nộ, tiếng 'Ting!' giải đúng, tiếng trầm giải sai, 5 âm Tuyệt kỹ & Thắng/Thua

## Giai đoạn 5: Hệ sinh thái & Cloud (HOÀN THÀNH)
- [x] Cloudflare Workers + D1 schema (`worker/schema.sql`, `worker/wrangler.toml`, `worker/src/index.ts`) & `apiClient.ts`
- [x] Đồng bộ Hồ sơ, Sổ tay lỗi sai, Nhiệm vụ ngày (`DailyQuests`)
- [x] Đấu trường lớp học (tạo & vào mã phòng 6 ký tự) & Bảng xếp hạng (`ArenaLeaderboardScreen.tsx`)
- [x] Admin CMS cho giáo viên: Thêm/xóa câu hỏi Toán (áp dụng trực tiếp vào `MathEngine.ts`) & Thống kê tỉ lệ giải đúng theo 5 nhánh Toán (`AdminCmsScreen.tsx`)

## Giai đoạn 6: QA, Mobile & Đóng gói (HOÀN THÀNH)
- [x] Kiểm thử cân bằng độ khó Toán & sát thương, biên dịch TypeScript + Vite production (`tsc -b && vite build` 0 lỗi)
- [x] Tối ưu Mobile xoay ngang (`LandscapeGuard.tsx`), PWA (`public/manifest.json`), Auto-Pause khi ẩn tab (`visibilitychange`)
- [x] Đóng gói & tài liệu triển khai GitHub (`README.md`, `.gitignore`)
