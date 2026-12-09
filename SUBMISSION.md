# Nộp bài Phase 1 — Luồng Hạ Tầng Đầu-Cuối

## 1. Thông tin sản phẩm
- **GitHub Repo (Public):** https://github.com/buiyen06/phase1-cloud-notes
- **Web Live (Vercel):** <!-- TODO: Thay bằng đường dẫn Vercel thực tế của bạn trước khi nộp --> https://<ten-du-an>.vercel.app
- **Ảnh chụp bảng `cloud_notes` trên Supabase:** `docs/supabase_proof.png`

## 2. Trả lời ngắn 4 câu hỏi hiểu luồng
1. **Luồng tổng thể:** Khi người dùng mở link Vercel trên điện thoại, nhập ghi chú và bấm lưu, trình duyệt chạy code React (Client Component) gọi `POST /api/notes` kèm JSON `{ author, content }`. Next.js API Route phía Server (`src/app/api/notes/route.ts`) kiểm tra hợp lệ dữ liệu đầu vào rồi dùng `SUPABASE_SERVICE_ROLE_KEY` gọi Supabase để ghi bản ghi mới vào bảng PostgreSQL `public.cloud_notes` và trả kết quả HTTP `201` về để giao diện cập nhật.
2. **CI/CD (`GitHub → Vercel`):** Vercel đã liên kết trực tiếp với kho lưu trữ GitHub qua webhook, nên mỗi khi đẩy commit mới (`git push`) lên nhánh `main`, GitHub tự thông báo cho Vercel kéo mã nguồn mới nhất về, chạy `npm run build` và tự động cập nhật bản web live mới mà không cần upload file thủ công.
3. **Biến môi trường (`.env.local` vs Vercel):** File `.env.local` chứa thông tin kết nối và khóa bí mật của dự án nên bị `.gitignore` chặn lại để không bao giờ lộ lên GitHub công khai; còn khi chạy trên môi trường cloud Vercel, ứng dụng đọc đúng 3 biến đó từ mục **Environment Variables** được cấu hình riêng trong phần Settings của dự án trên Vercel.
4. **Bảo mật Key:** `NEXT_PUBLIC_SUPABASE_ANON_KEY` (hoặc publishable key) được gắn tiền tố `NEXT_PUBLIC_` nên sẽ đi xuống trình duyệt và chỉ dùng cho thao tác công khai được phép, còn `SUPABASE_SERVICE_ROLE_KEY` không có `NEXT_PUBLIC_`, chỉ tồn tại trên Server (`src/app/api/`) và có quyền vượt qua RLS để thao tác dữ liệu. Khi đã bật Row Level Security (RLS) trên bảng `cloud_notes` và không cấp quyền/policy cho `anon`, trình duyệt sẽ bị chặn (lỗi `permission denied` / không đọc xóa trực tiếp được) nếu cố truy cập thẳng vào bảng.

## 3. Vướng mắc lớn nhất gặp phải & cách đã giải quyết
- **Cấu hình quyền PowerShell & xác thực Git trên Windows:** Lúc đầu PowerShell chặn chạy `npm` do Execution Policy mặc định (`Restricted`) và Git Credential Manager lưu phiên đăng nhập cũ nên `git push` báo lỗi xác thực; đã xử lý bằng `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` và `git credential reject` để đăng nhập lại đúng tài khoản `@buiyen06`.
- **Lỗi `permission denied for table cloud_notes` (`42501`) trên Supabase:** Khi mới tạo project Supabase với cài đặt bảo mật Data API mới, bảng `cloud_notes` đã bật RLS nhưng role `service_role` chưa được `GRANT` quyền truy cập bảng và sequence `id`; đã khắc phục bằng câu lệnh `GRANT ALL ON TABLE public.cloud_notes TO service_role;` và `GRANT USAGE, SELECT ON SEQUENCE public.cloud_notes_id_seq TO service_role;` trong `supabase/schema.sql`, giúp Server API hoạt động bình thường trong khi truy cập trực tiếp bằng `anon` key từ trình duyệt vẫn bị chặn an toàn.
