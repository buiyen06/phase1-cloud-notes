"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { hasValidationErrors, validateNoteInput } from "@/lib/validation";
import {
  MIN_AUTHOR_LENGTH,
  MIN_CONTENT_LENGTH,
  type NoteFormErrors,
} from "@/types/note";

interface NoteFormProps {
  onAddNote: (author: string, content: string) => Promise<void>;
}

/**
 * Form tạo ghi chú Cute Pastel gửi qua API /api/notes kèm validate và khóa nút khi gửi.
 */
export function NoteForm({ onAddNote }: NoteFormProps) {
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState<NoteFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function clearFeedback() {
    if (successMessage) setSuccessMessage(null);
    if (submitError) setSubmitError(null);
  }

  function handleAuthorChange(value: string) {
    setAuthor(value);
    clearFeedback();
    if (errors.author && value.trim().length >= MIN_AUTHOR_LENGTH) {
      setErrors((prev) => ({ ...prev, author: undefined }));
    }
  }

  function handleContentChange(value: string) {
    setContent(value);
    clearFeedback();
    if (errors.content && value.trim().length >= MIN_CONTENT_LENGTH) {
      setErrors((prev) => ({ ...prev, content: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    setSuccessMessage(null);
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
      setSuccessMessage("Đã lưu ghi chú thành công lên Supabase.");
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
      className="overflow-hidden rounded-3xl border border-violet-100/90 bg-white/95 shadow-sm transition-shadow duration-200 hover:shadow-md"
    >
      <div className="border-b border-violet-100/70 bg-gradient-to-r from-sky-50/90 via-violet-50/75 to-pink-50/70 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-500 text-white shadow-xs">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="note-form-heading"
              className="text-base font-semibold text-slate-800 sm:text-lg"
            >
              Create a New Note
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              Nhập tên người gửi và nội dung để lưu lên Cloud Notes ✨
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 p-5 sm:p-6"
      >
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="note-author"
              className="text-sm font-medium text-slate-700"
            >
              Tên người gửi <span className="text-rose-500">*</span>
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
            className={`w-full rounded-2xl border bg-sky-50/30 px-4 py-2.5 text-[16px] leading-6 text-slate-800 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
              errors.author
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-sky-200/80 focus:border-violet-400 focus:ring-violet-200"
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
              Nội dung ghi chú <span className="text-rose-500">*</span>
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
            placeholder="Viết những ý tưởng dễ thương hoặc việc cần làm tại đây..."
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? "note-content-error" : undefined}
            className={`w-full resize-y rounded-2xl border bg-sky-50/30 px-4 py-3 text-[16px] leading-6 text-slate-800 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
              errors.content
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-sky-200/80 focus:border-violet-400 focus:ring-violet-200"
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
            className="flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm text-sky-800"
          >
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin text-sky-600"
              aria-hidden="true"
            />
            <span>Đang lưu ghi chú lên máy chủ...</span>
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <span>{submitError}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-2.5 text-sm text-emerald-900"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-400">
            Ghi chú mới nhất sẽ hiển thị ở đầu lưới bên dưới.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 px-6 py-2.5 text-base font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className="h-5 w-5 animate-spin"
                  aria-hidden="true"
                />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="h-5 w-5" aria-hidden="true" />
                <span>Save Note</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
