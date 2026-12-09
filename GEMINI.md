# Quy tắc dự án Phase 1 — `phase1-cloud-notes` (Phụ lục 1)

Các nguyên tắc bắt buộc cần tuân thủ trong suốt quá trình phát triển dự án:

## 1. Chế độ Turbo & Giải thích ngắn gọn bằng tiếng Việt
- Chạy nhanh theo chế độ Turbo, tập trung đúng yêu cầu, tránh rườm rà.
- Sau mỗi bước thực hiện, giải thích ngắn gọn, rõ ràng bằng tiếng Việt những gì đã làm và kết quả đạt được.

## 2. Giữ code gọn sạch, phân chia cấu trúc rõ ràng
- Viết code sạch sẽ, súc tích, dễ đọc và dễ bảo trì; tránh trùng lặp logic.
- Phân chia rõ ràng trách nhiệm giữa **UI** (components giao diện), **Trang** (pages/routes) và **API** (route handlers / server logic).

## 3. Bảo mật tuyệt đối
- **Không viết cứng (hardcode)** API key, secret hoặc thông tin nhạy cảm trực tiếp vào mã nguồn.
- **Không đưa `SUPABASE_SERVICE_ROLE_KEY`** (hoặc bất kỳ service/admin key nào) lên phía trình duyệt (client-side).
- **Bảo vệ các file `.env`** (như `.env`, `.env.local`): luôn khai báo trong `.gitignore`, không commit lên Git và không làm rò rỉ giá trị biến môi trường.

## 4. Không báo thành công giả
- Luôn **validate dữ liệu đầu vào ở cả Client và Server**.
- **Chỉ báo thành công** cho người dùng (hoặc cập nhật UI/trạng thái hoàn tất) khi API trả về kết quả thành công thực tế; nếu có lỗi phải bắt và hiển thị thông báo trung thực.

## 5. Chuẩn Form, Bảo mật Bundle & QA Giao diện
- **Chống gửi đúp khi submit:** Dùng khóa đồng bộ (`useRef`) kết hợp state `isSubmitting`, vô hiệu hóa nút trong lúc xử lý và luôn khôi phục nút ở khối `finally`.
- **Chống rò chuỗi nhạy cảm ra Client:** Không đưa `SUPABASE_SERVICE_ROLE_KEY` hay chuỗi `SERVICE_ROLE` vào Client Component, JSX hoặc thông báo lỗi trả về trình duyệt; mọi truy cập `service_role` chỉ nằm trong `src/app/api/` hoặc helper phía Server.
- **Trạng thái kết nối trung thực:** Chỉ hiển thị `Cloud Mode` sau khi API kiểm tra DB trả về HTTP `200`; không hiển thị lỗi cấu hình DB khi đang chạy chế độ Local.
- **Chuẩn Mobile & Console sạch:** Mọi `<input>` / `<textarea>` (kể cả tìm kiếm và sửa tại chỗ) giữ `font-size >= 16px`; luôn có `src/app/favicon.ico` để không lỗi `404`; kiểm tra không tràn ngang trên `390×844` và `1440×900`.
