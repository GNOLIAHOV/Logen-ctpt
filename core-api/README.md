# Core Backend API Service (`core-api`, Port `3001`)

> Tài liệu gốc toàn dự án: [CTPT Monorepo README](../README.md)

![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7.10-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15_(Supabase_RLS)-4169E1?logo=postgresql&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-154_Unit_Tests_Passing-22C55E?logo=vitest&logoColor=white)
![Oxlint](https://img.shields.io/badge/Oxlint-0_Errors-0EA5E9)

Dịch vụ Backend trung tâm của hệ thống **Logen Development**, quản lý dữ liệu đa tòa nhà (`14B8` & `14B9` Ngô Tất Tố), phòng trọ và mặt bằng, hóa đơn điện nước, đặt lịch xem phòng, xác thực quản trị viên, bảo mật API và gửi email thông báo bất đồng bộ.

- **Production URL (Render Singapore):** [logen-ctpt-api.onrender.com](https://logen-ctpt-api.onrender.com)
- **Swagger OpenAPI (Local khi không đặt `DISABLE_SWAGGER=true`):** `http://localhost:3001/api/docs`
- **Local Base URL:** `http://localhost:3001`

---

## Tính Năng & Bảo Mật Chính

- **Xác thực & Quản lý phiên (`AuthModule`):** Đăng nhập JWT (`PassportStrategy`), băm mật khẩu `bcryptjs`, giới hạn tần suất đăng nhập (`LoginThrottlerGuard`), đổi mật khẩu và đăng xuất có tăng `sessionVersion` để thu hồi ngay token cũ (`POST /auth/logout`, `PATCH /auth/change-password`).
- **Đa tòa nhà & Phòng thuê (`HousesModule`, `PropertiesModule`):**
  - Tự động đồng bộ địa chỉ từ tòa nhà (`houses`) xuống các phòng/mặt bằng trực thuộc (`properties`).
  - Theo dõi `4` trạng thái (`AVAILABLE`, `SOON_TO_BE_AVAILABLE`, `DEPOSITED`, `RENTED`), tải nhiều ảnh thực tế vào `uploads/properties/` kèm kiểm tra magic bytes thực tế (`image-magic.ts`).
- **Hóa đơn điện nước & QR Proxy (`BillingModule`):**
  - Tính tiền thuê, điện, nước, dịch vụ, điều chỉnh bằng `Prisma.Decimal`; lưu snapshot đơn giá tại kỳ lập hóa đơn.
  - Ràng buộc duy nhất `@@unique([propertyId, periodYear, periodMonth])` tránh lập trùng kỳ.
  - Endpoint `GET /billings/qr-proxy` tải ảnh VietQR/ZaloPay qua máy chủ để in phiếu thu không vướng CORS.
- **Đặt lịch chống trùng (`BookingsModule`, `NotificationsModule`):**
  - Bảo vệ `POST /bookings` bằng `ThrottlerGuard` (tối đa `5` yêu cầu/phút/IP).
  - Chặn tên giữ chỗ (*"Anh/Chị"*, *"Khách hàng"*, *"Chưa rõ"*, tên toàn số), chặn SĐT trùng Hotline/Zalo chủ nhà trong `system_settings`, hỗ trợ SĐT Việt Nam có dấu chấm (`0943.257.088`).
  - Tự tách giờ hẹn `HH:MM` từ ISO 8601 lưu vào `message` và xử lý chống trùng lặp theo khóa `(propertyId, SĐT chuẩn hóa, desiredMoveIn)`.
  - Phát sự kiện `@OnEvent('booking.created', { async: true })` gửi email qua Nodemailer không chặn phản hồi HTTP.
- **Cài đặt hệ thống & RLS (`SettingsModule`, Supabase):** Quản trị tập trung thương hiệu, hotline, Zalo, giờ xem phòng và tài khoản nhận tiền; bật `Supabase RLS` trên cả `6` bảng ở production, cấu hình `CORS_ORIGINS` tường minh và tắt Swagger khi `DISABLE_SWAGGER=true`.

---

## Danh Sách REST API

| Nhóm | Endpoint | Quyền | Mô tả |
| :--- | :--- | :---: | :--- |
| **Root** | `GET /` | Public | Kiểm tra trạng thái dịch vụ |
| **Auth** | `POST /auth/login` | Public | Đăng nhập nhận JWT `accessToken` (có `LoginThrottlerGuard`) |
| **Auth** | `GET /auth/me`, `PATCH /auth/change-password`, `POST /auth/logout` | JWT | Thông tin quản trị viên, đổi mật khẩu và đăng xuất thu hồi phiên |
| **Houses** | `GET /houses`, `GET /houses/:id` | Public | Danh sách & chi tiết tòa nhà/cơ sở |
| **Houses** | `POST /houses`, `PATCH\|PUT /houses/:id`, `DELETE /houses/:id` | JWT | Thêm, sửa (đồng bộ địa chỉ) & xóa tòa nhà |
| **Properties** | `GET /properties`, `GET /properties/:id` | Public | Tìm kiếm, lọc phòng/mặt bằng & xem chi tiết |
| **Properties** | `POST /properties`, `PATCH\|PUT /properties/:id`, `DELETE /properties/:id`, `POST /properties/upload-images` | JWT | CRUD phòng/mặt bằng & tải ảnh (kiểm tra magic bytes) |
| **Billings** | `GET /billings`, `GET /billings/qr-proxy`, `GET /billings/:id`, `POST /billings`, `PATCH /billings/:id/pay`, `DELETE /billings/:id` | JWT | Quản lý hóa đơn điện nước, gạch nợ & tạo QR thanh toán |
| **Bookings** | `POST /bookings` (`5` req/phút/IP) | Public | Tạo lịch hẹn xem phòng (kèm chống trùng & kiểm tra dữ liệu) |
| **Bookings** | `GET /bookings`, `PATCH /bookings/:id/status`, `DELETE /bookings/:id` | JWT | Xem danh sách, cập nhật trạng thái & xóa lịch hẹn |
| **Settings** | `GET /settings/public` | Public | Lấy thương hiệu, hotline, Zalo & giờ xem phòng |
| **Settings** | `GET /settings`, `PATCH /settings` | JWT | Xem & cập nhật toàn bộ cài đặt cùng tài khoản nhận tiền |

---

## Cấu Trúc Thư Mục

```text
core-api/
├── src/
│   ├── auth/
│   │   ├── login-throttler.guard.ts       # Giới hạn tần suất đăng nhập
│   │   ├── login-throttler.guard.spec.ts  # Unit tests giới hạn đăng nhập
│   │   └── ...                            # JWT strategy, guards, logout, đổi mật khẩu & tests
│   ├── houses/                            # Quản lý tòa nhà/cơ sở & đồng bộ địa chỉ
│   ├── properties/
│   │   ├── image-magic.ts                 # Kiểm tra magic bytes thực tế khi tải ảnh
│   │   ├── properties-upload.spec.ts      # Unit tests kiểm tra tải ảnh
│   │   └── ...                            # CRUD phòng/mặt bằng, DTOs & tests
│   ├── billing/                           # Tính tiền điện nước, hóa đơn, qr-proxy & tests
│   ├── bookings/                          # Đặt lịch chống trùng, bộ lọc & tests
│   ├── notifications/                     # Nodemailer async event listener & tests
│   ├── settings/                          # Cài đặt hệ thống, tài khoản nhận tiền & tests
│   ├── common/validators/                 # Validator chỉ số công tơ (IsGreaterOrEqualTo)
│   ├── prisma/                            # schema.prisma, migrations/, seed.ts, seed-multi-house.ts, seed-real-data.ts, bootstrap-prod.ts
│   ├── app.setup.ts                       # ValidationPipe, CORS, Swagger có điều kiện & static uploads
│   ├── app.setup.security.spec.ts         # Unit tests cấu hình bảo mật HTTP/CORS/Swagger
│   └── main.ts                            # Khởi chạy ứng dụng NestJS
├── test/                                  # Bộ E2E Tests
├── uploads/.gitkeep                       # Thư mục lưu ảnh tải lên
├── Dockerfile                             # Đóng gói Production (prisma db push + bootstrap-prod.js)
├── .env.example                           # Mẫu biến môi trường
├── prisma.config.ts                       # Cấu hình Prisma 7
├── vitest.config.ts                       # Cấu hình Vitest Unit Tests
├── vitest.config.e2e.ts                   # Cấu hình Vitest E2E Tests
└── package.json
```

---

## Biến Môi Trường (`.env`)

Sao chép `core-api/.env.example` thành `core-api/.env` trước khi chạy local:

| Biến | Mô tả |
| :--- | :--- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` | Thông số container PostgreSQL local (`docker-compose.yml`, mặc định port `5433`) |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL dành cho Prisma (trên Render dùng Supabase Session Pooler port `5432`) |
| `PORT` | Cổng lắng nghe HTTP của `core-api` (mặc định `3001`) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Khóa bí mật ký JWT và thời hạn token |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FULL_NAME` | Thông tin tài khoản quản trị khởi tạo bởi seed script |
| `CORS_ORIGINS` | Danh sách origin được phép gọi API, phân cách bằng dấu phẩy |
| `DISABLE_SWAGGER` | Đặt `"true"` trên production để tắt `/api/docs` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Cấu hình SMTP (tùy chọn) gửi email báo lịch hẹn mới |

---

## Hướng Dẫn Cài Đặt, Vận Hành & Kiểm Thử

### 1. Cài đặt phụ thuộc & khởi tạo Database

```powershell
cd core-api
npm install
npm run db:up                # Khởi chạy PostgreSQL container ở cổng 5433
npx prisma db push           # Đồng bộ schema xuống PostgreSQL
npm run db:seed              # Tạo tài khoản Admin từ biến môi trường .env
npm run db:seed:properties   # Nạp dữ liệu chuẩn 2 tòa nhà (14B8 & 14B9 Ngô Tất Tố)
```

> Ở production (`Dockerfile`), container chỉ đồng bộ schema và chạy `bootstrap-prod.js` một lần khi cơ sở dữ liệu trống, không tự nạp lại dữ liệu mẫu ghi đè lên dữ liệu thật.

### 2. Chạy Server

```powershell
npm run start:dev     # Chế độ phát triển (watch)
npm run build         # prisma generate && nest build
npm run start:prod    # Chạy bản build dist/main.js
```

### 3. Kiểm thử & Linter

```powershell
npm run test          # 154 Unit Tests (13 tệp kiểm thử - Vitest)
npm run test:e2e      # Bộ E2E Tests (yêu cầu PostgreSQL đang chạy ở port 5433)
npm run lint          # Kiểm tra mã nguồn với Oxlint
```
