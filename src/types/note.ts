export const MIN_AUTHOR_LENGTH = 2;
export const MIN_CONTENT_LENGTH = 3;

/**
 * Cấu trúc một ghi chú hiển thị ở giao diện Local (Mốc 1.1).
 */
export interface Note {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  completed: boolean;
}

/**
 * Lỗi validate đầu vào cho form tạo ghi chú.
 */
export interface NoteFormErrors {
  author?: string;
  content?: string;
}
