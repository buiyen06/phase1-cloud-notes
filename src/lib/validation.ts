import {
  MIN_AUTHOR_LENGTH,
  MIN_CONTENT_LENGTH,
  type NoteFormErrors,
} from "@/types/note";

/**
 * Kiểm tra dữ liệu đầu vào của form ghi chú theo quy tắc Mốc 1.1.
 */
export function validateNoteInput(
  author: string,
  content: string
): NoteFormErrors {
  const errors: NoteFormErrors = {};
  const trimmedAuthor = author.trim();
  const trimmedContent = content.trim();

  if (trimmedAuthor.length < MIN_AUTHOR_LENGTH) {
    errors.author = `Tên người gửi phải có ít nhất ${MIN_AUTHOR_LENGTH} ký tự.`;
  }

  if (trimmedContent.length < MIN_CONTENT_LENGTH) {
    errors.content = `Nội dung ghi chú phải có ít nhất ${MIN_CONTENT_LENGTH} ký tự.`;
  }

  return errors;
}

/**
 * Trả về true nếu tồn tại ít nhất một lỗi validate.
 */
export function hasValidationErrors(errors: NoteFormErrors): boolean {
  return Boolean(errors.author || errors.content);
}
