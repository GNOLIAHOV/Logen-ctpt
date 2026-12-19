# Client Web & AI Chat Portal (`client-chat-ui`, Port `5174`)

> Tài liệu gốc toàn dự án: [CTPT Monorepo README](../README.md)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Oxlint](https://img.shields.io/badge/Oxlint-0_Errors-0EA5E9)

Giao diện web công khai dành cho khách thuê xem thông tin hai cơ sở (**14B8** và **14B9** Ngô Tất Tố), tra cứu danh sách phòng trọ và mặt bằng đang mở, xem ảnh thực tế định dạng WebP và nhắn tin đặt lịch trực tiếp với trợ lý hỗ trợ trực tuyến.

- **Production URL (Vercel):** [logen-phongtro.vercel.app](https://logen-phongtro.vercel.app)
- **Local URL:** `http://localhost:5174`

---

## Giao Diện Thực Tế

| Trang chủ khách thuê | Trợ lý hỗ trợ trực tuyến |
| :---: | :---: |
| ![Trang chủ khách thuê](../docs/images/client-home.png) | ![Trợ lý hỗ trợ trực tuyến](../docs/images/client-chat.png) |

---

## Tính Năng Chính

- **Đồng bộ dữ liệu sống & gộp truy vấn trùng (`Home.tsx`, `ChatWidgetContext.tsx`, `chatWidgetStore.ts`):**
  - Tự động tải danh sách tòa nhà (`GET /houses`), phòng trọ và mặt bằng (`GET /properties`), cùng thương hiệu, hotline, Zalo và giờ xem phòng (`GET /settings/public`).
  - Gộp các yêu cầu trùng lặp khi khởi tạo trang để giảm thời gian chờ và làm mới khi quay lại tab trình duyệt.
- **Lọc tìm phòng & xem ảnh thực tế (`Home.tsx`, `ModalPortal.tsx`):**
  - Lọc theo cơ sở (`14B8` / `14B9`), loại hình (`ROOM` / `COMMERCIAL_SPACE`), mức giá và tình trạng (`AVAILABLE`, `SOON_TO_BE_AVAILABLE`).
  - Hiển thị diện tích, giá thuê, tiền cọc, đơn giá điện nước và mở modal phóng to toàn bộ ảnh WebP thực tế qua Portal (`ModalPortal.tsx`) để không bị che khuất trên điện thoại.
  - Bấm **Hẹn xem** trên từng phòng để mở khung chat với nội dung điền sẵn tên phòng (`askAboutProperty`).
- **Khung chat trợ lý hỗ trợ trực tuyến (`FloatingChatWidget.tsx`):**
  - Kết nối `ai-booking-agent` qua `POST /chat`, quản lý phiên hội thoại bằng `session_id` (có nút tạo cuộc trò chuyện mới).
  - Có `4` nút gợi ý nhanh (*Phòng trống hôm nay*, *Phòng dưới 4 triệu*, *Hẹn qua xem phòng*, *Điện nước & Cọc*), chống gửi trùng khi đang phản hồi và hiện hotline dự phòng nếu mất kết nối.
- **Tốc độ tải trang & bảo mật (`public/`, `vercel.json`):**
  - Tự lưu phông chữ định dạng WOFF2 và ảnh WebP thực tế kèm cấu hình bộ nhớ đệm bất biến trên Vercel.
  - `vercel.json` cấu hình SPA rewrite (tránh lỗi 404 khi tải lại trang con) và bật đầy đủ Security Headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).

---

## Cấu Trúc Thư Mục

```text
client-chat-ui/
├── src/
│   ├── api/
│   │   └── chatApi.ts                  # Giao tiếp Core API & AI Agent (kèm gộp truy vấn trùng)
│   ├── components/
│   │   ├── Layout.tsx                  # Header địa chỉ động, nút Hotline/Zalo & footer liên hệ
│   │   ├── FloatingChatWidget.tsx      # Hộp chat nổi với trợ lý hỗ trợ trực tuyến
│   │   ├── ModalPortal.tsx             # Portal hiển thị modal phóng to ảnh trên cả Desktop & Mobile
│   │   └── ErrorBoundary.tsx           # Bắt lỗi render giao diện an toàn
│   ├── context/
│   │   ├── ChatWidgetContext.tsx       # Chia sẻ houses, publicSettings & trạng thái mở/đóng hộp chat
│   │   └── chatWidgetStore.ts          # Quản lý store trạng thái hội thoại & thông tin dùng chung
│   └── pages/
│       └── Home.tsx                    # Trang chủ: banner, lọc phòng 14B8/14B9, modal ảnh & nút hẹn xem
├── public/                             # Phông chữ tự lưu WOFF2, ảnh WebP thực tế & biểu tượng SVG
├── vercel.json                         # SPA rewrite, cache bất biến & Security Headers
├── Dockerfile                          # Multi-stage build Node + Nginx SPA fallback
├── vite.config.ts                      # Dev proxy (/core-api, /ai-api, /uploads)
├── .env.example                        # Mẫu biến môi trường
└── package.json
```

---

## Biến Môi Trường (`.env`)

Sao chép `client-chat-ui/.env.example` thành `client-chat-ui/.env`:

| Biến | Giá trị mẫu local | Mô tả |
| :--- | :--- | :--- |
| `VITE_AI_AGENT_URL` | `http://localhost:8000` | Đường dẫn tới dịch vụ `ai-booking-agent` |
| `VITE_CORE_API_URL` | `http://localhost:3001` | Đường dẫn tới dịch vụ `core-api` |

---

## Hướng Dẫn Cài Đặt, Chạy Local & Kiểm Tra

```powershell
cd client-chat-ui
npm install

npm run dev          # Chạy dev server tại http://localhost:5174
npm run lint         # Kiểm tra mã nguồn với Oxlint
npm run build        # Kiểm tra TypeScript (tsc -b) & đóng gói Vite vào dist/
npm run preview      # Xem trước bản build production
```
