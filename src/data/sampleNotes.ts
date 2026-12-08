import type { Note } from "@/types/note";

/**
 * Dữ liệu mẫu hiển thị sẵn ở Local trước khi kết nối Supabase ở các mốc sau.
 */
export const SAMPLE_NOTES: Note[] = [
  {
    id: "sample-1",
    author: "Minh Anh",
    content:
      "Hoàn thành thiết lập môi trường Node.js, npm, Git và khung dự án Cloud Notes bằng Next.js App Router.",
    createdAt: "08/12/2026 • 20:00",
    completed: false,
  },
  {
    id: "sample-2",
    author: "Hoàng Nam",
    content:
      "Kiểm tra hiển thị responsive trên màn hình điện thoại 390×844 và cỡ chữ ô nhập tối thiểu 16px.",
    createdAt: "08/12/2026 • 19:30",
    completed: false,
  },
  {
    id: "sample-3",
    author: "Bùi Yến",
    content:
      "Ghi chú mẫu ở chế độ Local: bước tiếp theo sẽ kết nối cơ sở dữ liệu Supabase và API Backend.",
    createdAt: "08/12/2026 • 18:15",
    completed: false,
  },
];
