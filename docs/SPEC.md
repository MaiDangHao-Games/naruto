# SPEC — Đặc Tả Luật Chơi & Hệ Thống Van Lam Academy

## 1. Phân cấp đối tượng & Thời gian giải Toán
| Cấp độ | Độ tuổi | Trọng tâm kiến thức Toán học | Thời gian trả lời |
|---|---|---|---|
| Cấp 1 (Cơ bản) | Lớp 3 – Lớp 5 | Cộng trừ nhân chia nhẩm, bảng cửu chương, phân số cơ bản, chu vi/diện tích, dãy số quy luật | 7 – 9 giây |
| Cấp 2 (Trung cấp) | Lớp 6 – Lớp 9 | Số nguyên âm, lũy thừa, tỉ lệ thức, phương trình bậc nhất, góc & tam giác, Pythagore, xác suất đơn giản | 6 – 8 giây |
| Cấp 3 (Nâng cao) | Lớp 10 – Lớp 12 | Bất đẳng thức cơ bản, hàm số & đồ thị nhanh, lượng giác góc đặc biệt, tổ hợp/xác suất, đạo hàm/nguyên hàm cơ bản | 5 – 8 giây |

## 2. Vòng lặp 1 trận đấu (60 – 90 giây / ải)
1. **Chuẩn bị & Bày trận (5–10s):** Xem trước đội hình địch/Boss và nhánh Toán khắc chế. Sắp xếp 5 tướng vào 2 hàng: Hàng trước (2 tướng chịu đòn) và Hàng sau (3 tướng sát thương/hỗ trợ).
2. **Giao tranh Tự động & Tích Nộ:** 2 đội tự động tiến lên đánh thường. Đòn đánh và sát thương nhận vào tích thanh Nộ (0 → 100%).
3. **Kích hoạt Tuyệt kỹ (Slow-motion 20%):** Khi thẻ tướng đạt 100% Nộ và phát sáng, người chơi bấm thẻ để làm chậm trận đấu xuống 20% tốc độ và mở bảng câu hỏi Toán 4 đáp án.
4. **Phân giải Kết quả:**
   - **Đúng siêu tốc (< 3s):** Chí mạng (`x2.5 ATK`, x1.5 hiệu ứng) + VFX rung màn hình + chữ `CHÍ MẠNG!`.
   - **Đúng chuẩn (3–7s):** Tuyệt kỹ chuẩn (`x2.0 ATK`, 100% sức mạnh).
   - **Sai / Hết giờ:** Kỹ năng bị xịt (`x0.6 ATK`, 30% hiệu ứng) + hiện đáp án đúng 1.5s để ghi nhớ (không trừ máu trực tiếp để bảo vệ tâm lý học sinh yếu).
5. **Kết thúc Ải & Phần thưởng:** Diệt toàn bộ 3 đợt quái (hoặc Boss cuối) trước khi hết giờ. Chấm 1–3 Sao theo số tướng sống sót và tỉ lệ giải Toán đúng.

## 3. Cơ chế chiến thuật chiều sâu
- **Hợp Kích (Combo Chain):** Kích hoạt liên tiếp 2 Tuyệt kỹ và giải đúng cả 2 câu trong vòng 10 giây → Nhận hiệu ứng `Chuỗi Tri Thức` (+20% sát thương toàn đội trong 8 giây).
- **Khiên Kiến Thức của Boss (Boss Shield):** Khi HP Boss xuống 50%, Boss bật Khiên miễn nhiễm đòn đánh thường và chỉ định 1 nhánh Toán. Người chơi giải đúng 2 câu liên tiếp để phá khiên và làm choáng Boss 4 giây.
- **Chế độ Ôn tập An toàn:** Không phạt trừ máu khi trả lời sai; lưu vào **Sổ Tay Lỗi Sai** kèm gợi ý 1 dòng cuối trận.

## 4. Hệ thống 5 Lớp Tướng Nhẫn Giả Tri Thức
| Vị trí | Vai trò | Nhánh Toán | Tên Tướng (Van Lam Academy) | Màu chủ đạo | Tuyệt kỹ (Ultimate) |
|---|---|---|---|---|---|
| 1 | Đỡ đòn (Tanker) - Hàng trước | Số học (`ARITHMETIC`, `+`) | **Kiên Giáp Cộng Trừ** (Thể thuật) | Vàng Cam | Tạo Khiên hấp thụ sát thương toàn đội 6s + Khiêu khích |
| 2 | Sát thương đơn (Assassin/DPS) - Hàng trước/sau | Đại số (`ALGEBRA`, `x`) | **Ảnh Kiếm Ẩn Số X** (Nhẫn kiếm) | Đỏ | Chém liên hoàn 3 nhát vào mục tiêu máu cao nhất/Boss, xuyên giáp |
| 3 | Sát thương diện rộng (Mage) - Hàng sau | Hình học (`GEOMETRY`, `△`) | **Pháp Sư Đa Giác** (Kết giới) | Xanh dương | Triệu hồi mưa thiên thạch hình khối gây sát thương AOE toàn sân |
| 4 | Khống chế (CC / Tactician) - Hàng sau | Tư duy Logic (`LOGIC`, `?`) | **Quân Sư Ma Trận** (Ảo thuật) | Tím | Đóng băng/Choáng 2–3 địch hàng đầu 3.5s, ngắt chiêu Boss |
| 5 | Hồi máu & Buff (Support) - Hàng sau | Phân số & Tỉ lệ (`FRACTION`, `%`) | **Y Nhẫn Tỉ Lệ** (Y thuật) | Xanh lá | Hồi 30–40% HP toàn đội + Tăng 25% tốc độ tích Nộ trong 6s |

## 5. Công thức chỉ số & Nâng cấp
- **Sát thương cơ bản:** `Damage = ATK * (100 / (100 + DEF_enemy)) * SkillMultiplier`
- **Hệ số Tuyệt kỹ (`SkillMultiplier`):** Đúng siêu tốc `< 3s`: `2.5` | Đúng chuẩn: `2.0` | Sai / Hết giờ: `0.6`
- **Nâng cấp Tướng (Level 1 → 20):** Mỗi cấp tăng `+8% HP` và `+6% ATK`.

## 6. Cấu trúc Ngân hàng Câu hỏi
```ts
export type MathTopic = 'ARITHMETIC' | 'ALGEBRA' | 'GEOMETRY' | 'LOGIC' | 'FRACTION';

export interface MathQuestion {
  id: string;
  topic: MathTopic;
  difficulty: 1 | 2 | 3; // 1=Dễ, 2=Trung bình, 3=Khó (Phá khiên Boss)
  gradeTier: 1 | 2 | 3;  // 1=Tiểu học, 2=THCS, 3=THPT
  prompt: string;
  visualAsset?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
}
```

## 7. Bản đồ Chiến dịch (3 Vùng đất – 15 Ải)
1. **Chương 1: Thung Lũng Số Học (Ải 1-1 → 1-5)** — Rừng xanh tươi sáng. Quái Slime Số, Goblin Phép Tính. Boss: **Vua Cửu Chương** (Khiên 50% HP yêu cầu 2 câu Số học/Phân số).
2. **Chương 2: Pháo Đài Hình Học (Ải 2-1 → 2-5)** — Thành cổ đá & khối hình bay. Golem Khối Lập Phương, Cung thủ Góc Vuông. Boss: **Kiến Trúc Sư Đa Giác** (Khiên phản sát thương, phá bằng Hình học/Đại số).
3. **Chương 3: Đỉnh Cao Logic (Ải 3-1 → 3-5)** — Phòng thí nghiệm tương lai. Robot Thuật Toán, Hộ vệ Ma Trận. Boss: **Đại Pháp Sư Ẩn Số** (2 Phase kết hợp cả 5 nhánh Toán).

## 8. Bố cục màn hình chiến đấu 16:9
- **Top HUD (~12%):** Đếm ngược thời gian, Wave 1/3, Thanh máu Boss, Tạm dừng, Tốc độ (`x1` / `x1.5`), Âm thanh.
- **Battle Arena (~63%):** Canvas 2D 60Hz, nền 2D tươi sáng, đội ta (trái) vs đội địch (phải), thanh HP mini, số sát thương nhảy lên, VFX.
- **Bottom Bar (~25%):** 5 Thẻ tướng xếp ngang (Chibi avatar, biểu tượng nhánh Toán `+ x △ ? %`, thanh HP xanh, thanh Nộ vàng phát sáng ở 100%).
- **Quiz Overlay:** Lớp phủ bán trong suốt giữa màn hình khi bấm Nộ, thanh đếm ngược 5–9s, 4 nút đáp án lớn (>= 48px cho mobile).
