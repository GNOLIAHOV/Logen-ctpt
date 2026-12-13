# Hướng Dẫn Triển Khai & Vận Hành Thực Tế (Production Deployment Guide)

Hệ thống **Logen Development (CTPT)** được cấu hình để vận hành trên kiến trúc **Vercel + Supabase + Render** (tương đồng với dự án LOGEN) hoặc tự host trên **VPS Linux bằng Docker Compose**.

---

## 1. Kiến Trúc Cloud Mới: Vercel + Supabase + Render

- **Database (Supabase PostgreSQL — Singapore `ap-southeast-1`):** project `logen-ctpt` (6 bảng có bật RLS).
- **Trang Khách Thuê (Vercel):** `https://logen-phongtro.vercel.app` (`client-chat-ui`)
- **Trang Quản Trị (Vercel):** `https://logen-phongtro-admin.vercel.app` (`admin-dashboard`)
- **Backend Core API (Render Docker — Singapore):** `https://logen-ctpt-api.onrender.com` (`core-api`)
- **Backend AI Chatbot (Render Docker — Singapore):** `https://logen-ctpt-ai.onrender.com` (`ai-booking-agent`)

### A. Triển khai 2 Backend lên Render bằng Blueprint (`render.yaml`)

1. Truy cập `https://dashboard.render.com/blueprints` -> **New Blueprint Instance** -> chọn repo GitHub `GNOLIAHOV/drland-ctpt`.
2. Render tự đọc tệp `render.yaml` ở thư mục gốc và tạo sẵn 2 service `logen-ctpt-api` và `logen-ctpt-ai` tại region Singapore.
3. Điền các biến bí mật được đánh dấu `sync: false`:
   - **`logen-ctpt-api`**:
     - `DATABASE_URL`: Supabase Transaction Pooler URL (cổng `6543`, thêm `?pgbouncer=true` hoặc dùng Session Pooler cổng `5432`).
     - `DIRECT_URL`: Supabase Session Pooler / Direct URL (cổng `5432`) dùng cho `prisma db push`.
     - `JWT_SECRET`: Chuỗi ngẫu nhiên tối thiểu 48 ký tự (`node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`).
     - `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Tài khoản quản trị viên ban đầu (mật khẩu tối thiểu 8 ký tự).
     - *(Tùy chọn email)* `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER`, `SMTP_PASS`, `ADMIN_NOTIFY_EMAIL`.
   - **`logen-ctpt-ai`**:
     - `GEMINI_API_KEY`: API key Google AI Studio.
4. Nếu sau này gắn **tên miền riêng** trên Vercel, chỉ cần thêm domain mới vào biến `CORS_ORIGINS` (phân cách bằng dấu phẩy) trên cả `logen-ctpt-api` và `logen-ctpt-ai`.

### B. Cập nhật 2 Frontend lên Vercel

Mỗi thư mục `client-chat-ui/` và `admin-dashboard/` đều đã có sẵn `vercel.json` (xử lý SPA rewrite khi F5 trang con và bật Security Headers):

```powershell
# Trang Khách Thuê
cd client-chat-ui
npx vercel deploy --prod --yes

# Trang Quản Trị
cd ..\admin-dashboard
npx vercel deploy --prod --yes
```

Khi gắn **tên miền riêng** cho 2 trang web, vào **Vercel -> Project Settings -> Domains** để trỏ domain của bạn vào từng project (`logen-phongtro` và `logen-phongtro-admin`) và thêm domain đó vào `CORS_ORIGINS` ở Render.

---

## 2. Chạy Toàn Bộ Hệ Thống Bằng Docker Compose (VPS / Local)

Khi tự triển khai lên VPS Linux riêng:

```bash
# Chuẩn bị .env rồi build & khởi chạy 5 container
docker compose --profile prod up -d --build
```

Container `core-api` tự động đồng bộ schema (`npx prisma db push`), tạo tài khoản Admin (nếu chưa có) và nạp dữ liệu 2 tòa nhà (`14B8` & `14B9 Ngô Tất Tố`) nếu cơ sở dữ liệu còn trống.

---

## 3. Sao Lưu & Khôi Phục Dữ Liệu (Backup & Restore)

```powershell
# Sao lưu PostgreSQL cục bộ
npm run db:backup
```

Khôi phục vào Docker Postgres:
```bash
docker exec -i core-api-postgres psql -U postgres -d core_api < backups/core_api_YYYYMMDD_HHMMSS.sql
```

---

## 4. Checklist Bàn Giao Cho Chủ Nhà / Quản Lý

1. Đăng nhập Trang Quản Trị (`/login`) và đổi mật khẩu cá nhân trong mục **Tài khoản & cài đặt -> Đổi mật khẩu**.
2. Kiểm tra tab **Thông tin liên hệ** trong **Tài khoản & cài đặt**: cập nhật Tên thương hiệu, Hotline, Số Zalo nhận tin và Khung giờ xem phòng (tự đồng bộ toàn bộ Website & AI).
3. Vào **Tài khoản & cài đặt -> Tài khoản nhận tiền**: điền Ngân hàng / ZaloPay, Số tài khoản và Tên chủ tài khoản để sinh mã QR thu tiền phòng chính xác.
4. Khi có khách thuê mới hoặc gia hạn, bấm nút **Hợp đồng** tại **Quản lý nhà & phòng thuê** để xem trước bản **7 điều khoản**, tải file Word (`.docx`) hoặc in PDF.
