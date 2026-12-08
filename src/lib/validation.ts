import {
  MIN_AUTHOR_LENGTH,
  MIN_CONTENT_LENGTH,
  type NoteFormErrors,
} from "@/types/note";

/**
 * Kiểm tra dữ liệu đầu vào dùng chung cho cả Client và Server API.
 */
export function validateNoteInput(
  author: unknown,
  content: unknown
): NoteFormErrors {
  const errors: NoteFormErrors = {};
  const trimmedAuthor = typeof author === "string" ? author.trim() : "";
  const trimmedContent = typeof content === "string" ? content.trim() : "";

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

/**
 * Trích dòng đầu ngắn gọn làm tiêu đề hiển thị trên Note Card.
 */
export function resolveNoteTitle(content: string, id?: number): string {
  const firstLine = content.trim().split(/\r?\n/)[0] ?? "";
  if (!firstLine) return id ? `Cloud Note #${id}` : "Cloud Note";
  if (firstLine.length <= 42) return firstLine;
  return `${firstLine.slice(0, 39).trimEnd()}...`;
}
