export const MIN_AUTHOR_LENGTH = 2;
export const MIN_CONTENT_LENGTH = 3;

export type NoteNavFilter = "all" | "favorites" | "completed";
export type NoteStatusFilter = "all" | "completed" | "pending";
export type NotePastelTheme = "lavender" | "baby-blue" | "blush-pink" | "cream";

/**
 * Cấu trúc bản ghi từ bảng public.cloud_notes trên Supabase.
 */
export interface Note {
  id: number;
  author: string;
  content: string;
  is_done: boolean;
  created_date_vn: string;
  created_at: string;
}

/**
 * Lỗi validate đầu vào cho form và API.
 */
export interface NoteFormErrors {
  author?: string;
  content?: string;
}
