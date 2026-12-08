"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { hasValidationErrors, validateNoteInput } from "@/lib/validation";
import {
  MIN_AUTHOR_LENGTH,
  MIN_CONTENT_LENGTH,
  type NoteFormErrors,
} from "@/types/note";

interface NoteFormProps {
  onAddNote: (author: string, content: string) => Promise<void> | void;
}

/**
 * Form nhập tên người gửi và nội dung ghi chú kèm validate phía Client và khóa nút khi đang gửi.
 */
export function NoteForm({ onAddNote }: NoteFormProps) {
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState<NoteFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function handleAuthorChange(value: string) {
    setAuthor(value);
    if (localSuccess) setLocalSuccess(null);
    if (submitError) setSubmitError(null);
    if (errors.author && value.trim().length >= MIN_AUTHOR_LENGTH) {
      setErrors((prev) => ({ ...prev, author: undefined }));
    }
  }

  function handleContentChange(value: string) {
    setContent(value);
    if (localSuccess) setLocalSuccess(null);
    if (submitError) setSubmitError(null);
    if (errors.content && value.trim().length >= MIN_CONTENT_LENGTH) {
      setErrors((prev) => ({ ...prev, content: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    setLocalSuccess(null);
    setSubmitError(null);

    const validationErrors = validateNoteInput(author, content);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      await onAddNote(author.trim(), content.trim());
      setAuthor("");
      setContent("");
      setErrors({});
      setLocalSuccess(
        "Đã thêm ghi chú vào danh sách xem trước (Local). Dữ liệu chưa lưu lên máy chủ."
      );
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Không thể lưu ghi chú. Vui lòng thử lại.";
      setSubmitError(message);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="note-form-heading"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6"
    >
      <div className="mb-4">
        <h2
          id="note-form-heading"
          className="text-lg font-semibold text-slate-900"
        >
          Tạo ghi chú mới
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Nhập tên người gửi và nội dung để thêm vào danh sách bên dưới.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="note-author"
              className="text-sm font-medium text-slate-700"
            >
              Tên người gửi <span className="text-rose-600">*</span>
            </label>
            <span className="text-xs text-slate-400">
              Tối thiểu {MIN_AUTHOR_LENGTH} ký tự
            </span>
          </div>
          <input
            id="note-author"
            name="author"
            type="text"
            autoComplete="name"
            readOnly={isSubmitting}
            value={author}
            onChange={(event) => handleAuthorChange(event.target.value)}
            placeholder="Ví dụ: Minh Anh"
            aria-invalid={Boolean(errors.author)}
            aria-describedby={errors.author ? "note-author-error" : undefined}
            className={`w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-[16px] leading-6 text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
              errors.author
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-slate-300 focus:border-sky-500 focus:ring-sky-200"
            }`}
          />
          {errors.author && (
            <p
              id="note-author-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-sm text-rose-600"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errors.author}</span>
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="note-content"
              className="text-sm font-medium text-slate-700"
            >
              Nội dung ghi chú <span className="text-rose-600">*</span>
            </label>
            <span className="text-xs text-slate-400">
              Tối thiểu {MIN_CONTENT_LENGTH} ký tự
            </span>
          </div>
          <textarea
            id="note-content"
            name="content"
            rows={4}
            readOnly={isSubmitting}
            value={content}
            onChange={(event) => handleContentChange(event.target.value)}
            placeholder="Nhập nội dung ghi chú của bạn..."
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? "note-content-error" : undefined}
            className={`w-full resize-y rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-[16px] leading-6 text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
              errors.content
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-slate-300 focus:border-sky-500 focus:ring-sky-200"
            }`}
          />
          {errors.content && (
            <p
              id="note-content-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-sm text-rose-600"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errors.content}</span>
            </p>
          )}
        </div>

        {isSubmitting && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-sm text-sky-800"
          >
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin text-sky-600"
              aria-hidden="true"
            />
            <span>Đang lưu ghi chú vào danh sách Local...</span>
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <span>{submitError}</span>
          </div>
        )}

        {localSuccess && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>{localSuccess}</span>
          </div>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-base font-semibold text-white shadow-sm transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 active:bg-sky-800 disabled:cursor-not-allowed disabled:bg-sky-400 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className="h-5 w-5 animate-spin"
                  aria-hidden="true"
                />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="h-5 w-5" aria-hidden="true" />
                <span>Lưu ghi chú</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
