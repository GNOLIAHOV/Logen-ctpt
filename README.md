# Logen Development: Hệ Thống Website Quản Lý Cho Thuê Phòng Trọ, Mặt Bằng Tích Hợp Trợ Lý Hỗ Trợ Trực Tuyến (CTPT)

![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7.10-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15_(Supabase_RLS)-4169E1?logo=postgresql&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI_+_LangChain-Python_3.10+-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19_+_Vite_8-61DAFB?logo=react&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Tests](https://img.shields.io/badge/Unit_Tests-186_Passing-22C55E)
![License](https://img.shields.io/badge/License-MIT-blue)

Hệ thống **Polyglot Monorepo** phục vụ quản lý cho thuê phòng trọ và mặt bằng kinh doanh tại hai cơ sở của Công ty TNHH Logen Development (**14B8** gồm `9` phòng trọ và **14B9** gồm `5` phòng trọ, `1` mặt bằng tầng trệt trên đường Ngô Tất Tố, TP.HCM; tổng cộng `15` đơn vị). Hệ thống tích hợp **trợ lý hỗ trợ trực tuyến (Google Gemini + LangChain)** tư vấn phòng trống và đặt lịch xem phòng 24/7, quản trị hóa đơn điện nước theo chỉ số kỳ trước, nhắc nhở thanh toán, tạo mã VietQR/ZaloPay nhanh và xuất hợp đồng Word (`.docx`) **5 điều khoản (khổ A4, 2 trang)**.

---

## Mục Lục

1. [Triển Khai Trực Tuyến (Vercel + Render + Supabase)](#triển-khai-trực-tuyến-vercel--render--supabase)
2. [Giao Diện Thực Tế](#giao-diện-thực-tế)
3. [Tính Năng Chính](#tính-năng-chính)
4. [Kiến Trúc Hệ Thống](#kiến-trúc-hệ-thống)
5. [Công Nghệ Sử Dụng](#công-nghệ-sử-dụng)
6. [Cơ Sở Dữ Liệu & API Chính](#cơ-sở-dữ-liệu--api-chính)
7. [Cấu Trúc Thư Mục Monorepo](#cấu-trúc-thư-mục-monorepo)
8. [Hướng Dẫn Cài Đặt & Khởi Chạy Local](#hướng-dẫn-cài-đặt--khởi-chạy-local)
9. [Kiểm Thử & Kiểm Tra Chất Lượng](#kiểm-thử--kiểm-tra-chất-lượng)
10. [Triển Khai & Sao Lưu Dữ Liệu](#triển-khai--sao-lưu-dữ-liệu)
11. [Tài Liệu Chi Tiết & Tác Giả](#tài-liệu-chi-tiết--tác-giả)
12. [Giấy Phép (License)](#giấy-phép-license)

---

## Triển Khai Trực Tuyến (Vercel + Render + Supabase)

Hệ thống vận hành trên kiến trúc tách biệt Frontend, Backend và Database tại khu vực Singapore (`ap-southeast-1`):

| Dịch vụ / Giao diện | Nền tảng | Tài liệu | Đường dẫn truy cập |
| :--- | :--- | :--- | :--- |
| **Trang Khách Thuê (`client-chat-ui`)** | Vercel | [README](client-chat-ui/README.md) | [logen-phongtro.vercel.app](https://logen-phongtro.vercel.app) |
| **Trang Quản Trị (`admin-dashboard`)** | Vercel | [README](admin-dashboard/README.md) | [logen-phongtro-admin.vercel.app](https://logen-phongtro-admin.vercel.app) |
| **Core Backend API (`core-api`)** | Render (Docker) | [README](core-api/README.md) | [logen-ctpt-api.onrender.com](https://logen-ctpt-api.onrender.com) |
| **AI Booking Agent (`ai-booking-agent`)** | Render (Docker) | [README](ai-booking-agent/README.md) | [logen-ctpt-ai.onrender.com/health](https://logen-ctpt-ai.onrender.com/health) |
| **Cơ sở dữ liệu (6 bảng có bật RLS)** | Supabase PostgreSQL 15 | [Schema](core-api/src/prisma/schema.prisma) | Singapore (`ap-southeast-1`) |

---

## Giao Diện Thực Tế

| Trang chủ khách thuê | Trợ lý hỗ trợ trực tuyến 24/7 |
| :---: | :---: |
| ![Trang chủ khách thuê](docs/images/client-home.png) | ![Trợ lý hỗ trợ trực tuyến](docs/images/client-chat.png) |
| *Tra cứu phòng trống và mặt bằng tại 14B8 & 14B9* | *Tư vấn phòng trống và đặt lịch xem phòng trực tiếp* |

| Bảng điều khiển quản trị | Hóa đơn điện nước & mã QR |
| :---: | :---: |
| ![Bảng điều khiển quản trị](docs/images/admin-dashboard.png) | ![Hóa đơn điện nước và mã QR](docs/images/admin-billings.png) |
| *Tổng quan công suất, công nợ và lịch hẹn theo tòa nhà* | *Quản lý kỳ thu, tạo mã QR và sao chép tin nhắn báo thu* |

---

## Tính Năng Chính

### 1. Cổng Khách Thuê & Trợ Lý Hỗ Trợ Trực Tuyến (`client-chat-ui` + `ai-booking-agent`)
- **Dữ liệu thực tế hai cơ sở:** Hiển thị đầy đủ `15` đơn vị tại `14B8` (`9` phòng trọ) và `14B9` (`5` phòng trọ, `1` mặt bằng tầng trệt), trạng thái phòng trống/sắp trống, bộ ảnh thực tế định dạng WebP, hotline, Zalo và giờ xem phòng đồng bộ từ Cài đặt hệ thống.
- **Tư vấn & đặt lịch 24/7 (LangChain Tool Calling + Gemini):** Lọc phòng theo loại (`ROOM` / `COMMERCIAL_SPACE`), mức giá và quy đổi thời gian tương đối (*"chiều mai 2h"*, *"sáng mai 9h"*) theo múi giờ Việt Nam (`UTC+7`).
- **Bộ lọc bảo vệ đặt lịch đa tầng:**
  - Chặn đặt lịch khi khách chưa nhập đủ Tên thật và SĐT; từ chối các tên giữ chỗ (*"Anh/Chị"*, *"Khách hàng"*, *"Chưa rõ"*, tên toàn chữ số).
  - Chặn nhầm Hotline/Zalo của chủ nhà làm SĐT khách và kiểm chứng SĐT thực sự có trong tin nhắn khách đã gửi (`phone_appeared_in_texts`).
  - Chống đặt trùng theo cả `session_id` lẫn khóa `(propertyId, phoneNumber, desiredMoveIn)`; hỗ trợ cập nhật giờ mới khi khách dời lịch.
  - Tự động chuyển model Gemini dự phòng khi chạm giới hạn quota và bật phản hồi dự phòng từ `core-api`.

### 2. Cổng Quản Trị Chủ Nhà (`admin-dashboard`)
- **Quản lý tòa nhà & `4` trạng thái phòng:** Theo dõi `AVAILABLE`, `SOON_TO_BE_AVAILABLE`, `DEPOSITED`, `RENTED`; cảnh báo hợp đồng sắp hết hạn và phòng đến ngày nghiệm thu bàn giao.
- **Hợp đồng thuê chuẩn Word OpenXML (`.docx`) 5 điều khoản:** Xem trước, in PDF và xuất tệp `.docx` khổ A4 gồm **5 điều khoản (2 trang)** theo đúng mẫu thực tế của Công ty TNHH Logen Development (`contract-context.ts`, `contract-template.ts`, `contract-docx.ts`), tự đọc tiền bằng chữ tiếng Việt và điền sẵn chỉ số điện nước bàn giao.
- **Hóa đơn điện nước, nhắc thanh toán & mã QR:** Nhắc phòng đến kỳ ghi số, tự kế thừa chỉ số điện/nước cuối kỳ trước, tính tiền bằng `Prisma.Decimal`, lập hóa đơn hàng loạt, xuất CSV, in phiếu thu và tạo mã VietQR/ZaloPay qua proxy nội bộ.
- **Quản lý lịch hẹn & giao diện di động:** Hiển thị rõ ngày và giờ hẹn (`YYYY-MM-DD • HH:MM`), nút gọi điện/mở Zalo nhanh, menu kéo ngang trên điện thoại và cache tab quản trị (`apiCache.ts`).

### 3. Bảo Mật 3 Lớp & Tốc Độ Tải Trang
- **Xác thực & kiểm soát phiên:** JWT + `bcryptjs`, `LoginThrottlerGuard`, `ThrottlerGuard` (`5` yêu cầu/phút/IP cho `POST /bookings`), tăng `sessionVersion` thu hồi ngay token cũ khi đăng xuất (`POST /auth/logout`) hoặc đổi mật khẩu (`PATCH /auth/change-password`).
- **Bảo vệ API, tệp tải lên & CSDL:** Kiểm tra magic bytes thực tế khi tải ảnh (`image-magic.ts`), cấu hình `CORS_ORIGINS` tường minh, tắt Swagger/Docs ở production (`DISABLE_SWAGGER=true`, `ENABLE_DOCS=false`), bật **Supabase RLS** trên cả `6` bảng, gắn đầy đủ Security Headers trong `vercel.json`.
- **Tốc độ tải trang:** Phông chữ tự lưu định dạng WOFF2, hình ảnh thực tế định dạng WebP, bộ nhớ đệm bất biến trên Vercel, gộp truy vấn trùng ở trang khách và bộ nhớ đệm tab ở trang quản trị.

---

## Kiến Trúc Hệ Thống

```mermaid
flowchart LR
    Guest["Khách thuê"] --> ClientUI["Client Chat UI (Vercel / :5174)"]
    Landlord["Chủ nhà / Quản lý"] --> AdminUI["Admin Dashboard (Vercel / :5173)"]

    ClientUI -- "REST /properties, /houses, /settings/public" --> CoreAPI["Core API (Render NestJS 12 / :3001)"]
    ClientUI -- "POST /chat" --> AIAgent["AI Booking Agent (Render FastAPI / :8000)"]
    AdminUI -- "REST + JWT / CRUD, upload, logout, qr-proxy" --> CoreAPI

    AIAgent -- "REST /properties, /houses, /bookings, /settings/public" --> CoreAPI
    AIAgent <-- "Tool Calling" --> Gemini["Google Gemini API"]

    CoreAPI <-- "Prisma 7 + pg adapter" --> DB["Supabase PostgreSQL 15 (RLS)"]
    CoreAPI -- "Proxy QR Image" --> VietQR["VietQR / ZaloPay"]
    CoreAPI -- "Async Event SMTP" --> Mail["Gmail SMTP"]
```

> **Nguyên tắc ranh giới kiến trúc:** Dịch vụ `ai-booking-agent` **không kết nối trực tiếp** vào PostgreSQL. Mọi thao tác tra cứu phòng, thông tin tòa nhà, hotline và tạo lịch hẹn đều đi qua REST API của `core-api` để giữ đồng nhất ràng buộc nghiệp vụ, giới hạn tần suất và gửi email thông báo.

---

## Công Nghệ Sử Dụng

| Phân hệ | Công nghệ & Thư viện chính |
| :--- | :--- |
| **Backend (`core-api`)** | NestJS 12, TypeScript 6, Prisma ORM 7.10 (`@prisma/adapter-pg`), Passport JWT, `bcryptjs`, `class-validator`, `@nestjs/throttler`, `@nestjs/event-emitter`, Nodemailer, Swagger, Vitest 4, Oxlint |
| **AI Agent (`ai-booking-agent`)** | Python 3.10+, FastAPI, Uvicorn, LangChain (`create_tool_calling_agent`), `langchain-google-genai`, Pydantic v2, Requests, `unittest` |
| **Admin Portal (`admin-dashboard`)** | React 19, TypeScript 7, Vite 8, React Router 7, Tailwind CSS 3.4, Axios, `docx` 9 (OpenXML `.docx`), Lucide React, `tsx --test`, Oxlint |
| **Client Portal (`client-chat-ui`)** | React 19, TypeScript 7, Vite 8, React Router 7, Tailwind CSS 3.4, Axios, Lucide React, Oxlint |
| **Cơ sở dữ liệu & Hạ tầng** | Supabase PostgreSQL 15 (bật RLS), Docker & Docker Compose, Vercel, Render |

---

## Cơ Sở Dữ Liệu & API Chính

### Lược đồ PostgreSQL (`core-api/src/prisma/schema.prisma`)
- `admins`: Tài khoản quản trị (`email`, `password_hash`, `full_name`, phiên bản phiên đăng nhập).
- `houses`: Danh sách cơ sở/tòa nhà (`code`, `name`, `address`, đơn giá mặc định điện/nước/dịch vụ).
- `properties`: Phòng trọ & mặt bằng (`house_id`, `code`, `type`, `status`, diện tích, giá thuê/cọc `Decimal`, ảnh WebP, thông tin khách thuê & thời hạn hợp đồng).
- `billings`: Hóa đơn theo kỳ (`property_id`, `period_year`, `period_month` duy nhất theo `@@unique([propertyId, periodYear, periodMonth])`, chỉ số điện nước đầu/cuối, snapshot đơn giá, tổng tiền `Decimal(14,2)`, `status`).
- `booking_requests`: Lịch hẹn xem phòng (`property_id`, `customer_name`, `customer_phone`, `desired_move_in`, `message`, `source`, `status`, `notified_at`).
- `system_settings`: Cấu hình hệ thống (`brand_name`, `hotline`, `zalo_phone`, `viewing_hours`, thông tin ngân hàng/ví nhận tiền).

### Các nhóm Endpoint chính

| Dịch vụ | Nhóm Endpoint | Quyền truy cập | Mô tả chính |
| :--- | :--- | :---: | :--- |
| `core-api` | `POST /auth/login`, `GET /auth/me`, `PATCH /auth/change-password`, `POST /auth/logout` | Public (`login`) / JWT | Đăng nhập, lấy thông tin admin, đổi mật khẩu và thu hồi phiên đăng nhập |
| `core-api` | `GET /houses`, `GET /houses/:id`, `POST/PATCH/PUT/DELETE /houses` | Public (`GET`) / JWT | Quản lý tòa nhà & đồng bộ địa chỉ phòng |
| `core-api` | `GET /properties`, `GET /properties/:id`, `POST/PATCH/PUT/DELETE /properties`, `POST /properties/upload-images` | Public (`GET`) / JWT | Quản lý phòng/mặt bằng & tải ảnh kèm kiểm tra magic bytes |
| `core-api` | `GET /billings`, `GET /billings/qr-proxy`, `GET /billings/:id`, `POST /billings`, `PATCH /billings/:id/pay`, `DELETE /billings/:id` | JWT | Lập hóa đơn điện nước, gạch nợ & tạo QR thanh toán |
| `core-api` | `POST /bookings` (`5` yêu cầu/phút/IP), `GET /bookings`, `PATCH /bookings/:id/status`, `DELETE /bookings/:id` | Public (`POST`) / JWT | Tiếp nhận lịch hẹn chống trùng & quản lý trạng thái |
| `core-api` | `GET /settings/public`, `GET /settings`, `PATCH /settings` | Public (`public`) / JWT | Cấu hình hotline, Zalo, thương hiệu & tài khoản nhận tiền |
| `ai-booking-agent` | `POST /chat`, `GET /health` | Public | Tư vấn phòng trống & đặt lịch xem phòng qua Tool Calling |

---

## Cấu Trúc Thư Mục Monorepo

```text
CTPT/
├── core-api/               # NestJS 12 Core Backend (auth, houses, properties, billing, bookings, settings, notifications, prisma)
│   └── src/
│       ├── auth/           # JWT, LoginThrottlerGuard, đổi mật khẩu & thu hồi phiên (logout)
│       ├── properties/     # Quản lý phòng/mặt bằng & kiểm tra định dạng ảnh (image-magic.ts)
│       └── prisma/         # schema.prisma, migrations, seed.ts, seed-multi-house.ts, seed-real-data.ts
├── ai-booking-agent/       # Python FastAPI + LangChain Tool-Calling Agent & offline tests
│   └── tests/              # test_booking_guards.py, test_security_hardening.py, test_tools.py, test_chat_flow.py
├── admin-dashboard/        # React 19 Admin Portal (Dashboard, Properties, Bookings, Billings, Login)
│   └── src/
│       ├── api/            # axiosClient.ts, apiCache.ts, apiCache.spec.ts
│       ├── components/     # Layout.tsx, ModalPortal.tsx, ProtectedRoute.tsx, ErrorBoundary.tsx
│       └── utils/          # billing-automation.ts, lease-expiration.ts, contract-context.ts, contract-template.ts, contract-docx.ts
├── client-chat-ui/         # React 19 Client Portal & Floating AI Chat Widget
│   └── src/
│       ├── components/     # Layout.tsx, FloatingChatWidget.tsx, ModalPortal.tsx, ErrorBoundary.tsx
│       └── context/        # ChatWidgetContext.tsx, chatWidgetStore.ts
├── docs/
│   ├── images/             # Ảnh chụp giao diện hiển thị trong README
│   └── SPEC-*.md           # Tài liệu đặc tả kỹ thuật từng dịch vụ
├── scripts/                # Script sao lưu PostgreSQL (backup-db.ps1, backup-db.sh)
├── render.yaml             # Render Blueprint triển khai core-api & ai-booking-agent
├── docker-compose.yml      # Chạy PostgreSQL local hoặc bộ 5 container Production (--profile prod)
├── DEPLOY.md               # Hướng dẫn triển khai Vercel + Render + Supabase & Docker VPS
├── chay-du-an.bat          # Script khởi chạy nhanh toàn bộ hệ thống trên Windows
├── LICENSE                 # Giấy phép MIT
├── package.json            # Điều phối monorepo (npm run dev, start:*, db:backup)
└── README.md
```

---

## Hướng Dẫn Cài Đặt & Khởi Chạy Local

### 1. Yêu cầu môi trường
- **Node.js** `20+` & **npm**
- **Python** `3.10+`
- **Docker Desktop** (chạy PostgreSQL container `core-api-postgres` ở cổng `5433`)

### 2. Tải mã nguồn & chuẩn bị biến môi trường

```powershell
git clone https://github.com/GNOLIAHOV/drland-ctpt.git
cd drland-ctpt
```

Sao chép `.env.example` thành `.env` tại từng phân hệ *(không commit `.env` lên Git)*:

| Phân hệ | Tệp mẫu -> Tệp cấu hình | Biến quan trọng cần điền |
| :--- | :--- | :--- |
| **Core API** | `core-api/.env.example` -> `core-api/.env` | `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CORS_ORIGINS`, `DISABLE_SWAGGER`, `SMTP_*` |
| **AI Agent** | `ai-booking-agent/.env.example` -> `ai-booking-agent/.env` | `CORE_API_BASE_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `CORS_ORIGINS`, `ENABLE_DOCS` |
| **Admin UI** | `admin-dashboard/.env.example` -> `admin-dashboard/.env` | `VITE_CORE_API_URL`, `VITE_CLIENT_URL` |
| **Client UI** | `client-chat-ui/.env.example` -> `client-chat-ui/.env` | `VITE_AI_AGENT_URL`, `VITE_CORE_API_URL` |

### 3. Cài đặt phụ thuộc

```powershell
npm install
cd core-api; npm install; cd ..
cd admin-dashboard; npm install; cd ..
cd client-chat-ui; npm install; cd ..

cd ai-booking-agent
python -m venv venv
.\venv\Scripts\pip install -r requirements.txt
cd ..
```

### 4. Khởi tạo PostgreSQL & nạp dữ liệu

```powershell
npm run start:docker
cd core-api
npx prisma db push
npm run db:seed
npm run db:seed:properties
cd ..
```

### 5. Khởi chạy hệ thống

- **Chạy đồng thời toàn bộ 5 thành phần** (từ thư mục gốc):
  ```powershell
  npm run dev
  ```
  *(Hoặc chạy nhanh bằng [chay-du-an.bat](chay-du-an.bat) trên Windows.)*
- **Hoặc chạy từng dịch vụ riêng biệt:**
  - PostgreSQL: `npm run start:docker` (`localhost:5433`)
  - Core Backend API: `npm run start:core` (`http://localhost:3001/api/docs` khi bật Swagger local)
  - AI Booking Agent: `npm run start:ai` (`http://localhost:8000/docs` khi bật Docs local)
  - Trang Quản Trị: `npm run start:admin` (`http://localhost:5173`)
  - Trang Khách Thuê: `npm run start:client` (`http://localhost:5174`)
- **Hoặc chạy toàn bộ bằng Docker Compose (Production profile):**
  ```bash
  docker compose --profile prod up -d --build
  ```

---

## Kiểm Thử & Kiểm Tra Chất Lượng

Tổng cộng **186/186** ca kiểm thử tự động trên 3 dịch vụ đều đạt:

### 1. Core API (`core-api/`)
```powershell
cd core-api
npm run test         # 154 Unit Tests (13 tệp kiểm thử - Vitest)
npm run test:e2e     # Bộ E2E Tests (yêu cầu PostgreSQL đang chạy ở port 5433)
npm run lint         # Kiểm tra mã nguồn với Oxlint
npm run build        # Prisma generate & NestJS production build
```

### 2. AI Booking Agent (`ai-booking-agent/`)
```powershell
cd ai-booking-agent
.\venv\Scripts\python -m py_compile app\main.py app\agent.py app\core_api_client.py app\tools.py
.\venv\Scripts\python -m unittest tests.test_booking_guards tests.test_security_hardening -v   # 15 Offline Unit Tests

# Kiểm thử tích hợp với core-api đang chạy (và Gemini API key hợp lệ):
.\venv\Scripts\python tests\test_tools.py
.\venv\Scripts\python tests\test_chat_flow.py
```

### 3. Admin Dashboard (`admin-dashboard/`) & Client Chat UI (`client-chat-ui/`)
```powershell
cd admin-dashboard
npx tsc --noEmit     # Kiểm tra kiểu tĩnh TypeScript
npm test             # 17 Unit Tests (hóa đơn, cảnh báo hết hạn, apiCache, hợp đồng 5 điều khoản .docx)
npm run lint         # Oxlint
npm run build        # TypeScript + Vite production build

cd ..\client-chat-ui
npm run lint         # Oxlint
npm run build        # TypeScript + Vite production build
```

---

## Triển Khai & Sao Lưu Dữ Liệu

- **Hướng dẫn triển khai chi tiết (Vercel + Render + Supabase & VPS Docker):** xem [DEPLOY.md](DEPLOY.md) và [render.yaml](render.yaml).
- **Sao lưu PostgreSQL trên Windows:**
  ```powershell
  npm run db:backup    # Lưu tệp .sql vào backups/ (đã loại khỏi Git) và tự dọn bản cũ hơn 30 ngày
  ```
- **Sao lưu định kỳ trên Linux VPS:** cấu hình cron chạy [scripts/backup-db.sh](scripts/backup-db.sh).

---

## Tài Liệu Chi Tiết & Tác Giả

- **Hướng dẫn chi tiết từng phân hệ:**
  - [core-api/README.md](core-api/README.md)
  - [ai-booking-agent/README.md](ai-booking-agent/README.md)
  - [client-chat-ui/README.md](client-chat-ui/README.md)
  - [admin-dashboard/README.md](admin-dashboard/README.md)
- **Đặc tả kỹ thuật từng phân hệ:**
  - [docs/SPEC-core-api.md](docs/SPEC-core-api.md)
  - [docs/SPEC-ai-booking-agent.md](docs/SPEC-ai-booking-agent.md)
  - [docs/SPEC-admin-dashboard.md](docs/SPEC-admin-dashboard.md)
  - [docs/SPEC-client-chat.md](docs/SPEC-client-chat.md)
- **Tác giả:** **Võ Hải Long**, GitHub: [@GNOLIAHOV](https://github.com/GNOLIAHOV)

---

## Giấy Phép (License)

Dự án phát hành theo giấy phép [MIT License](LICENSE), được xây dựng trong đợt thực tập doanh nghiệp cho Công ty TNHH Logen Development.
