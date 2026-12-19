# Admin Dashboard (`admin-dashboard`, Port `5173`)

> Tài liệu gốc toàn dự án: [CTPT Monorepo README](../README.md)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/Unit_Tests-17_Passing-22C55E)

Cổng quản trị dành cho chủ nhà và quản lý hệ thống cho thuê phòng trọ, mặt bằng **Logen Development** (`14B8` & `14B9` Ngô Tất Tố), hỗ trợ điều hành đa tòa nhà, xuất hợp đồng Word (`.docx`) **5 điều khoản**, tính hóa đơn điện nước hàng loạt, nhắc nhở thanh toán, tạo mã VietQR/ZaloPay nhanh và xử lý lịch hẹn xem phòng.

- **Production URL (Vercel):** [logen-phongtro-admin.vercel.app](https://logen-phongtro-admin.vercel.app)
- **Local URL:** `http://localhost:5173`

---

## Giao Diện Thực Tế

| Bảng điều khiển quản trị | Hóa đơn điện nước & mã QR |
| :---: | :---: |
| ![Bảng điều khiển quản trị](../docs/images/admin-dashboard.png) | ![Hóa đơn điện nước và mã QR](../docs/images/admin-billings.png) |

---

## Tính Năng Chính

- **Tổng quan điều hành (`Dashboard.tsx`):** Thống kê công suất phòng, doanh thu, danh sách hóa đơn chờ thanh toán, lịch hẹn mới nhất và liên kết chuyển nhanh sang từng phân hệ.
- **Quản lý Tòa nhà, Phòng thuê & Hợp đồng 5 điều khoản (`Properties.tsx`, `contract-context.ts`, `contract-template.ts`, `contract-docx.ts`, `lease-expiration.ts`):**
  - Quản lý hai cơ sở `14B8` (`9` phòng) và `14B9` (`5` phòng, `1` mặt bằng), tự động đồng bộ địa chỉ xuống từng phòng/mặt bằng.
  - Theo dõi `4` trạng thái (`AVAILABLE`, `SOON_TO_BE_AVAILABLE`, `DEPOSITED`, `RENTED`), cảnh báo hợp đồng sắp hết hạn (trong vòng `30` ngày hoặc quá hạn) và phòng đến ngày bàn giao.
  - Tải ảnh thực tế hoặc dán liên kết ảnh; xem trước, in PDF và **xuất hợp đồng Word `.docx` chuẩn OpenXML khổ A4 gồm 5 điều khoản (2 trang)** theo đúng mẫu thực tế Công ty TNHH Logen Development, tự đọc tiền bằng chữ tiếng Việt và điền chỉ số điện nước bàn giao.
- **Quản lý Hóa đơn điện nước, Nhắc thanh toán & QR (`Billings.tsx`, `billing-automation.ts`):**
  - Phát hiện phòng đến kỳ ghi số, tự kế thừa chỉ số điện/nước cuối kỳ trước làm đầu kỳ mới.
  - Lập hóa đơn hàng loạt, điều chỉnh cộng/trừ linh hoạt, gạch nợ thanh toán, xuất CSV, in phiếu thu và tạo mã VietQR/ZaloPay qua `/billings/qr-proxy`.
- **Quản lý Lịch hẹn xem phòng (`Bookings.tsx`):**
  - Hiển thị rõ ngày và giờ hẹn (`YYYY-MM-DD • HH:MM`), lọc theo trạng thái (`Chờ xử lý`, `Đã chốt hẹn`, `Khách hủy`), tìm kiếm theo tên/SĐT/mã phòng và gọi điện/mở Zalo nhanh (`https://zalo.me/...`).
- **Bộ nhớ đệm tab, Giao diện di động & Bảo mật (`apiCache.ts`, `Layout.tsx`, `ModalPortal.tsx`, `ProtectedRoute.tsx`):**
  - Cache dữ liệu các tab quản trị (`apiCache.ts`) giúp chuyển trang nhanh hơn, tự làm mới sau thao tác ghi/sửa/xóa.
  - Menu kéo ngang gọn trên điện thoại và mở toàn bộ hộp thoại qua Portal (`ModalPortal.tsx`).
  - Bảo vệ route bằng JWT Bearer Token; gọi `POST /auth/logout` thu hồi phiên cũ trên máy chủ khi đăng xuất; đổi mật khẩu và cập nhật thông tin liên hệ/tài khoản nhận tiền ngay trong mục Cài đặt.
  - `vercel.json` cấu hình SPA rewrite và bật đầy đủ Security Headers.

---

## Cấu Trúc Thư Mục

```text
admin-dashboard/
├── src/
│   ├── api/
│   │   ├── axiosClient.ts              # Axios interceptor gắn JWT Token & xử lý URL dev/prod
│   │   ├── apiCache.ts                 # Bộ nhớ đệm tab quản trị & xóa cache khi dữ liệu đổi
│   │   └── apiCache.spec.ts            # Unit tests cho apiCache
│   ├── components/
│   │   ├── Layout.tsx                  # Sidebar, drawer di động, modal Cài đặt, Đổi mật khẩu & Đăng xuất
│   │   ├── ModalPortal.tsx             # Portal hiển thị modal đúng tầng trên cả Desktop & Mobile
│   │   ├── ProtectedRoute.tsx          # Chặn truy cập khi chưa đăng nhập
│   │   └── ErrorBoundary.tsx           # Bắt lỗi render React an toàn
│   ├── pages/
│   │   ├── Login.tsx                   # Trang đăng nhập quản trị
│   │   ├── Dashboard.tsx               # Tổng quan thống kê & cảnh báo nhanh
│   │   ├── Properties.tsx              # Quản lý Tòa nhà, Phòng, Hợp đồng 5 điều khoản & tải ảnh
│   │   ├── Bookings.tsx                # Danh sách & xử lý lịch hẹn xem phòng (kèm giờ hẹn HH:MM)
│   │   └── Billings.tsx                # Lập hóa đơn tự động, VietQR/ZaloPay, CSV & in biên nhận
│   └── utils/
│       ├── billing-automation.ts       # Phát hiện kỳ ghi số, kế thừa chỉ số & dự tính tiền
│       ├── billing-automation.spec.ts  # Unit tests tự động hóa hóa đơn
│       ├── contract-context.ts         # Chuẩn hóa thông tin bên A/bên B, phòng và thời hạn hợp đồng
│       ├── contract-template.ts        # Mẫu HTML/PDF hợp đồng 5 điều khoản (A4, 2 trang)
│       ├── contract-docx.ts            # Sinh tệp hợp đồng Word (.docx) 5 điều khoản chuẩn OpenXML A4
│       ├── contract-template.spec.ts   # Unit tests đọc tiền bằng chữ & xuất hợp đồng 5 điều khoản
│       ├── lease-expiration.ts         # Cảnh báo hết hạn hợp đồng & bàn giao phòng
│       └── lease-expiration.spec.ts    # Unit tests cảnh báo thời hạn thuê
├── public/                             # Phông chữ tự lưu WOFF2 & biểu tượng SVG
├── vercel.json                         # SPA rewrite, cache bất biến & Security Headers
├── Dockerfile                          # Multi-stage build Node + Nginx SPA fallback
├── vite.config.ts                      # Dev proxy (/core-api, /uploads)
├── .env.example                        # Mẫu biến môi trường
└── package.json
```

---

## Biến Môi Trường (`.env`)

Sao chép `admin-dashboard/.env.example` thành `admin-dashboard/.env`:

| Biến | Giá trị mẫu local | Mô tả |
| :--- | :--- | :--- |
| `VITE_CORE_API_URL` | `http://localhost:3001` | Đường dẫn tới `core-api` |
| `VITE_CLIENT_URL` | `http://localhost:5174/` | Đường dẫn nút **Xem trang khách thuê** trên thanh điều hướng |

---

## Đăng Nhập, Chạy Local & Kiểm Thử

- **Tài khoản đăng nhập:** Dùng cặp `ADMIN_EMAIL` / `ADMIN_PASSWORD` cấu hình trong `core-api/.env` và nạp bằng `npm run db:seed`. *(Nên đổi mật khẩu tại mục **Cài đặt -> Đổi mật khẩu** ngay sau lần đăng nhập đầu tiên.)*

```powershell
cd admin-dashboard
npm install

npm run dev          # Chạy dev server tại http://localhost:5173
npx tsc --noEmit     # Kiểm tra kiểu tĩnh TypeScript
npm test             # 17 Unit Tests (apiCache, billing-automation, contract-template, lease-expiration)
npm run lint         # Kiểm tra mã nguồn với Oxlint
npm run build        # Đóng gói production vào dist/
npm run preview      # Xem trước bản build production
```
