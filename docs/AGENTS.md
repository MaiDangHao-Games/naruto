# AGENTS — Quy Chuẩn Phát Triển Van Lam Academy

## 1. Kiến trúc thư mục chuẩn
```
c:\Naruto\
├── docs/                  # 5 tài liệu chuẩn: GOAL, SPEC, PLAN, TASK, AGENTS
├── public/
│   └── assets/            # Hình ảnh tĩnh, background, sprite sheets, audio
└── src/
    ├── engine/            # Lõi Canvas 2D 60Hz thuần TypeScript (KHÔNG import React)
    │   ├── Loop.ts        # Fixed Timestep 60Hz + Slow-motion timeScale
    │   └── BattleRenderer.ts
    ├── data/              # Dữ liệu tĩnh: 5 tướng, 15 ải, 3 chương, ngân hàng câu hỏi
    ├── store/             # Zustand stores (authStore, gameStore, battleStore)
    ├── screens/           # Các màn hình chính (AuthScreen, LobbyScreen, CampaignScreen, BattleScreen)
    ├── components/        # UI components tái sử dụng (HeroCard, QuizOverlay, LandscapeGuard)
    ├── types/             # TypeScript interfaces chung
    └── styles/            # Global CSS, animations, theme tokens
```

## 2. Nguyên tắc tách biệt Engine & UI
- **KHÔNG** dùng `useState` hay `useEffect` để chạy game loop 60 FPS.
- `src/engine/` chạy hoàn toàn bằng `requestAnimationFrame` với bộ tích lũy `FIXED_DT = 1 / 60`.
- Engine chỉ đẩy snapshot nhẹ về Zustand store khi có sự kiện quan trọng (HP/Nộ thay đổi đáng kể, đổi Wave, mở Quiz, kết thúc trận) để React render HUD mượt mà.

## 3. Quy ước thương hiệu & giao diện
- Tên game duy nhất: **Van Lam Academy**.
- Màn hình vào game luôn là **Trang Đăng Nhập / Đăng Ký** (`AuthScreen`) nếu chưa có phiên đăng nhập.
- Tỷ lệ khung chuẩn chiến đấu: **16:9** (Top HUD 12% | Battle Arena 63% | Bottom Bar 25%).
- Mọi nút bấm tương tác trên mobile đạt kích thước tối thiểu **48x48px**.
- Ngôn ngữ giao diện: Tiếng Việt chuẩn, rõ ràng, truyền cảm hứng học tập.
