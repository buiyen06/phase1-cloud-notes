CREATE TABLE IF NOT EXISTS public.cloud_notes (
  id BIGSERIAL PRIMARY KEY,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  is_done BOOLEAN NOT NULL DEFAULT false,
  created_date_vn DATE NOT NULL DEFAULT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bật RLS để chặn truy cập trực tiếp từ trình duyệt; toàn bộ đọc/ghi đi qua Next.js API Route
ALTER TABLE public.cloud_notes ENABLE ROW LEVEL SECURITY;

-- Cấp quyền đọc/ghi và tăng sequence ID riêng cho service_role dùng ở API Route phía Server
GRANT ALL ON TABLE public.cloud_notes TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.cloud_notes_id_seq TO service_role;
