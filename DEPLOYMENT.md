# Hướng Dẫn Triển Khai (Deploy) Van Lam Academy Lên Internet (HTTPS)

Tài liệu này hướng dẫn từng bước để đưa **Van Lam Academy** lên **Cloudflare Workers + D1** (Backend + Database) và **Cloudflare Pages** hoặc **Vercel** (Frontend HTTPS + PWA cài được trên điện thoại).

---

## Bước 1: Tạo Cơ Sở Dữ Liệu Cloudflare D1 & Deploy Backend

1. Cài Wrangler CLI (nếu chưa có) và đăng nhập Cloudflare:
   ```bash
   npx wrangler login
   ```
2. Tạo cơ sở dữ liệu D1 mới:
   ```bash
   cd worker
   npx wrangler d1 create vanlam-academy-db
   ```
3. Copy `database_id` vừa tạo dán vào `worker/wrangler.toml` thay cho dòng `REPLACE_WITH_YOUR_D1_DATABASE_ID`.
4. Khởi tạo các bảng dữ liệu (`users`, `stage_progress`, `custom_questions`, `class_rooms`, `room_scores`):
   ```bash
   npx wrangler d1 execute vanlam-academy-db --remote --file=./schema.sql
   ```
5. Đặt khóa bí mật ký Token đăng nhập (JWT):
   ```bash
   npx wrangler secret put JWT_SECRET
   ```
   *(Nhập một chuỗi ngẫu nhiên dài tối thiểu 32 ký tự)*
6. Deploy Backend Worker:
   ```bash
   npx wrangler deploy
   ```
   Cloudflare sẽ trả về địa chỉ API dạng: `https://van-lam-academy-api.<ten-tai-khoan>.workers.dev`.

---

## Bước 2: Deploy Frontend Lên Cloudflare Pages (Hoặc Vercel)

1. Đẩy mã nguồn lên GitHub (nếu chưa đẩy).
2. Trên **Cloudflare Pages** (hoặc **Vercel**):
   - Kết nối repo GitHub chứa dự án.
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment Variables:**
     - `VITE_API_BASE_URL` = `https://van-lam-academy-api.<ten-tai-khoan>.workers.dev`
3. Bấm **Deploy** — chỉ sau ~1 phút bạn sẽ có link **HTTPS** chính thức cho học sinh truy cập trên cả máy tính và điện thoại!

---

## Bước 3: Kiểm Tra Trước Khi Phát Hành

```bash
# 1. Chạy toàn bộ Unit Test (MathEngine, 22 Tướng, 15 Ải)
npm test

# 2. Kiểm tra biên dịch TypeScript & đóng gói sản phẩm
npm run build
```

Sau khi mở link HTTPS trên điện thoại:
- **Android Chrome:** Bấm menu `⋮` → **Cài đặt ứng dụng (Install App)** để cài như app native toàn màn hình.
- **iPhone Safari:** Bấm nút **Chia sẻ (Share)** → **Thêm vào MH chính (Add to Home Screen)**.
