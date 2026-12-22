# Van Lam Academy — Game Thẻ Tướng Chiến Thuật 5v5 Học Thuật Toán Học

> **Khai Mở Nhẫn Thuật — Chinh Phục 15 Ải Tri Thức**  
> Phong cách 2D Chibi Ninja Auto-Battler • Tích Nộ Giải Toán Tung Tuyệt Kỹ • Học Mà Chơi

## Tính năng nổi bật (Hoàn thiện trọn bộ 6 Giai đoạn)
- **Trang Đăng Nhập / Đăng Ký hoạt ảnh Chibi Ninja:** Hỗ trợ Học sinh, Giáo viên & Quản trị viên, chọn cấp học (Tiểu học Lớp 3–5, THCS Lớp 6–9, THPT Lớp 10–12).
- **Sảnh Chính Học Viện & Bản Đồ Phiêu Lưu 15 Ải (3 Chương):**
  - Chương 1: Thung Lũng Số Học (Boss Itachi)
  - Chương 2: Pháo Đài Hình Học (Boss Pain)
  - Chương 3: Đỉnh Cao Logic (Boss Madara)
- **Lõi Chiến Đấu 5v5 HTML5 Canvas 2D 60Hz (tách biệt React):**
  - Bày trận 2 hàng (Hàng trước 2 tướng – Hàng sau 3 tướng), AI tự di chuyển & giao tranh, bắn đạn tầm xa.
  - 5 Lớp Tướng ánh xạ 5 nhánh Toán học: **Naruto (`+` Số học)**, **Sasuke (`x` Đại số)**, **Kakashi (`△` Hình học)**, **Shikamaru (`?` Logic)**, **Sakura (`%` Phân số & Tỉ lệ)**.
  - **Slow-Motion 20%** khi kích hoạt Tuyệt kỹ, Chí mạng `< 3s` (`x2.5 ATK`), **Hợp Kích Combo x2 (`+20% DMG`)**, **Khiên Kiến Thức của Boss tại 50% HP**, tốc độ `x1 / x2 / x3`, `Auto`, `Skip` (ải 3 sao).
- **Math Engine Tự Sinh + Hình Vẽ SVG:** Tự sinh bài tập không trùng lặp kèm đáp án nhiễu thông minh theo 3 cấp học; hỗ trợ câu hỏi tự soạn từ **Admin CMS Giáo viên**.
- **Hệ Sinh Thái Học Thuật:** Sổ Tay Lỗi Sai, Nâng cấp Tướng Lv.1–20, Nhiệm Vụ Ngày, Bảng Xếp Hạng, Phòng Lớp Học mã 6 ký tự, âm thanh Web Audio BGM/SFX, tối ưu xoay ngang 16:9 Mobile + PWA + Auto-Pause khi ẩn tab.

## Tài khoản dùng thử
| Vai trò | Tên đăng nhập | Mật khẩu |
|---|---|---|
| Học sinh | `hocvien01` | `123456` |
| Giáo viên (CMS) | `giaovien01` | `123456` |

## Chạy dự án cục bộ (Local Development)
```bash
npm install
npm run dev
```
Mở trình duyệt tại `http://localhost:5173`.

## Build Production
```bash
npm run build
```

## Triển khai Backend Cloudflare Workers + D1 (Tùy chọn online)
```bash
cd worker
npx wrangler d1 create van-lam-academy-db
# Cập nhật database_id vào worker/wrangler.toml
npx wrangler d1 execute van-lam-academy-db --file=./schema.sql
npx wrangler deploy
```
Sau đó đặt biến môi trường `VITE_API_BASE_URL=https://<your-worker>.workers.dev` khi deploy frontend (Cloudflare Pages / Vercel).
