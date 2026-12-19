# AI Booking Agent Service (`ai-booking-agent`, Port `8000`)

> Tài liệu gốc toàn dự án: [CTPT Monorepo README](../README.md)

![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-Google_Gemini-4285F4)
![Tests](https://img.shields.io/badge/Unit_Tests-15_Passing-22C55E)

Dịch vụ trợ lý hỗ trợ trực tuyến giúp khách hàng tra cứu phòng trọ, mặt bằng kinh doanh đang trống và đặt lịch xem phòng 24/7 trên nền tảng **FastAPI**, **LangChain Tool Calling** và **Google Gemini**.

- **Production Health Check (Render Singapore):** [logen-ctpt-ai.onrender.com/health](https://logen-ctpt-ai.onrender.com/health)
- **Swagger Docs (Local khi `ENABLE_DOCS=true`):** `http://localhost:8000/docs`
- **Local Base URL:** `http://localhost:8000`

---

## Kiến Trúc, Lớp Bảo Vệ & Bảo Mật

- **Nguyên tắc ranh giới:** Dịch vụ **không kết nối trực tiếp vào PostgreSQL**. Mọi thao tác đọc danh sách tòa nhà (`/houses`), cài đặt hotline (`/settings/public`), tìm kiếm phòng (`/properties`) và tạo lịch hẹn (`/bookings`) đều đi qua REST API của `core-api` bằng `CoreApiClient`.
- **Chuyển đổi model dự phòng:** Lần lượt thử các model trong `CANDIDATE_MODELS` (`gemini-3.5-flash-lite` -> `gemini-3.1-flash-lite` -> `gemini-3.5-flash`) khi gặp lỗi quota (`429`/`503`) và chuyển sang kịch bản phản hồi dự phòng (`generate_autonomous_fallback`) khi toàn bộ model tạm gián đoạn.
- **Lớp bảo vệ đặt lịch đa tầng (`app/tools.py` & `app/agent.py`):**
  1. **Kiểm chứng SĐT từ hội thoại thật (`phone_appeared_in_texts`):** Đối chiếu qua `ContextVar` toàn bộ tin nhắn phía khách hàng để đảm bảo AI không tự bịa số điện thoại.
  2. **Chặn tên giữ chỗ & Hotline chủ nhà:** Từ chối đại từ giữ chỗ (*"Anh/Chị"*, *"Khách hàng"*, *"Chưa rõ"*, tên toàn chữ số) và mọi biến thể Hotline/Zalo của chủ nhà lấy từ `/settings/public`.
  3. **Chuẩn hóa múi giờ Việt Nam (`UTC+7`):** Dùng `VN_TZ = timezone(timedelta(hours=7))` để quy đổi ngày *"hôm nay / ngày mai"* và giờ hẹn chính xác trên máy chủ Linux.
  4. **Phân giải mã phòng thành UUID (`_resolve_property_id`):** Tự tra UUID tương ứng khi hội thoại chỉ nhắc mã phòng như `P303` hoặc `MB-14B9`.
  5. **Chống đặt lặp trong cùng phiên (`_session_bookings` + `{session_booking_status}`):** Khi khách chỉ nhắn *"Ok"*, *"Cảm ơn"* sau khi đã chốt lịch, tool trả `"alreadyBooked": True` và không bắn lặp `POST /bookings`; khi khách đổi giờ, yêu cầu được chuyển xuống backend để cập nhật lại giờ hẹn trên dòng cũ.
- **Gia cố bảo mật (`tests/test_security_hardening.py`):** Giới hạn `CORS_ORIGINS` tường minh, tắt `/docs` & `/redoc` ở production (`ENABLE_DOCS=false`), kiểm tra giới hạn độ dài đầu vào và bảo vệ thông tin phiên hội thoại.

---

## API Endpoints

| Method & Path | Mô tả | Payload / Response mẫu |
| :--- | :--- | :--- |
| `GET /health` | Kiểm tra tình trạng dịch vụ và `CORE_API_BASE_URL` | `{"status": "ok", "service": "ai-booking-agent", ...}` |
| `POST /chat` | Gửi tin nhắn hội thoại theo `session_id` (lưu lịch sử theo phiên, tối đa `500` phiên) | Request: `{"session_id": "...", "message": "..."}` -> Response: `{"response": "..."}` |

---

## Cấu Trúc Thư Mục

```text
ai-booking-agent/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app, CORS, ENABLE_DOCS, giới hạn session & endpoints /health, /chat
│   ├── agent.py                   # System prompt tiếng Việt, UTC+7, {session_booking_status} & dự phòng model
│   ├── tools.py                   # search_properties_tool, book_appointment_tool & bộ lọc đặt lịch
│   └── core_api_client.py         # HTTP Client giao tiếp REST với core-api
├── tests/
│   ├── __init__.py
│   ├── test_booking_guards.py     # Offline Unit Tests kiểm tra bộ lọc đặt lịch
│   ├── test_security_hardening.py # Offline Unit Tests kiểm tra gia cố bảo mật dịch vụ
│   ├── test_tools.py              # Kiểm thử tích hợp trực tiếp các LangChain Tools với core-api
│   └── test_chat_flow.py          # Kiểm thử luồng hội thoại đặt lịch nhiều lượt end-to-end
├── Dockerfile                     # Python 3.11-slim + uvicorn
├── .env.example                   # Mẫu biến môi trường
└── requirements.txt               # Danh sách thư viện Python
```

---

## Biến Môi Trường (`.env`)

Sao chép `ai-booking-agent/.env.example` thành `ai-booking-agent/.env`:

| Biến | Giá trị mẫu local | Mô tả |
| :--- | :--- | :--- |
| `PORT` | `8000` | Cổng chạy FastAPI/Uvicorn |
| `CORE_API_BASE_URL` | `http://localhost:3001` | Đường dẫn tới `core-api` (Docker dùng `http://core-api:3001`, Render dùng `https://logen-ctpt-api.onrender.com`) |
| `GEMINI_API_KEY` | `your-gemini-api-key-here` | API Key lấy từ Google AI Studio |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model Gemini ưu tiên đầu tiên trong chuỗi dự phòng |
| `CORS_ORIGINS` | `http://localhost:5174` | Danh sách origin được phép gọi API, phân cách bằng dấu phẩy |
| `ENABLE_DOCS` | `true` | Đặt `"false"` trên production để tắt Swagger `/docs` |

---

## Hướng Dẫn Cài Đặt, Chạy Local & Kiểm Thử

### 1. Tạo môi trường ảo & chạy server

```powershell
cd ai-booking-agent
python -m venv venv
.\venv\Scripts\pip install -r requirements.txt

.\venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

### 2. Kiểm tra cú pháp & chạy kiểm thử

```powershell
cd ai-booking-agent

# Kiểm tra cú pháp Python
.\venv\Scripts\python -m py_compile app\main.py app\agent.py app\core_api_client.py app\tools.py

# Chạy 15 Offline Unit Tests (bộ lọc đặt lịch + bảo mật, không cần DB hay Gemini Key)
.\venv\Scripts\python -m unittest tests.test_booking_guards tests.test_security_hardening -v

# Chạy kiểm thử tích hợp với core-api đang chạy (test_chat_flow.py cần GEMINI_API_KEY hợp lệ)
.\venv\Scripts\python tests\test_tools.py
.\venv\Scripts\python tests\test_chat_flow.py
```
