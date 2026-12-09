import {
  MIN_AUTHOR_LENGTH,
  MIN_CONTENT_LENGTH,
  type NoteFormErrors,
} from "@/types/note";

/**
 * Kiểm tra tên người gửi dùng chung cho cả Client và Server API.
 */
export function validateAuthorInput(author: unknown): string | undefined {
  const trimmedAuthor = typeof author === "string" ? author.trim() : "";
  if (trimmedAuthor.length < MIN_AUTHOR_LENGTH) {
    return `Tên người gửi phải có ít nhất ${MIN_AUTHOR_LENGTH} ký tự.`;
  }
  return undefined;
}

/**
 * Kiểm tra nội dung ghi chú dùng chung cho cả Client và Server API.
 */
export function validateContentInput(content: unknown): string | undefined {
  const trimmedContent = typeof content === "string" ? content.trim() : "";
  if (trimmedContent.length < MIN_CONTENT_LENGTH) {
    return `Nội dung ghi chú phải có ít nhất ${MIN_CONTENT_LENGTH} ký tự.`;
  }
  return undefined;
}

/**
 * Kiểm tra dữ liệu đầu vào dùng chung cho cả Client và Server API.
 */
export function validateNoteInput(
  author: unknown,
  content: unknown
): NoteFormErrors {
  const errors: NoteFormErrors = {};
  const authorError = validateAuthorInput(author);
  const contentError = validateContentInput(content);

  if (authorError) {
    errors.author = authorError;
  }

  if (contentError) {
    errors.content = contentError;
  }

  return errors;
}

/**
 * Trả về true nếu tồn tại ít nhất một lỗi validate.
 */
export function hasValidationErrors(errors: NoteFormErrors): boolean {
  return Boolean(errors.author || errors.content);
}

/**
 * Xác thực ID bản ghi là số nguyên dương hợp lệ.
 */
export function parsePositiveNoteId(rawId: unknown): number | null {
  if (typeof rawId === "number") {
    return Number.isSafeInteger(rawId) && rawId > 0 ? rawId : null;
  }

  if (typeof rawId === "string" && /^\d+$/.test(rawId.trim())) {
    const parsed = Number(rawId.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }

  return null;
}
