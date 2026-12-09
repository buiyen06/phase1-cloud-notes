"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Pencil,
  RefreshCw,
  RotateCcw,
  Star,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import { CuteCloudLogo } from "@/components/CuteCloudLogo";
import { hasValidationErrors, validateNoteInput } from "@/lib/validation";
import type {
  Note,
  NoteFormErrors,
  NoteNavFilter,
  NotePastelTheme,
  NoteStatusFilter,
} from "@/types/note";

interface NoteListProps {
  notes: Note[];
  hasAnyNotes: boolean;
  isLoading: boolean;
  loadError: string | null;
  actionError: string | null;
  busyNoteIds: number[];
  favoriteIds: number[];
  activeNav: NoteNavFilter;
  statusFilter: NoteStatusFilter;
  searchQuery: string;
  onRetryLoad: () => void;
  onResetFilters: () => void;
  onToggleDone: (note: Note) => Promise<void>;
  onToggleFavorite: (id: number) => void;
  onEditNote: (id: number, author: string, content: string) => Promise<boolean>;
  onDeleteNote: (id: number) => Promise<boolean>;
}

const NAV_HEADINGS: Record<NoteNavFilter, string> = {
  all: "All Notes",
  favorites: "Favorite Notes",
  completed: "Completed Notes",
};

const THEME_ROTATION: NotePastelTheme[] = [
  "lavender",
  "baby-blue",
  "blush-pink",
  "cream",
];

const PASTEL_CARD_STYLES: Record<
  NotePastelTheme,
  { card: string; avatar: string }
> = {
  lavender: {
    card: "border-violet-200/80 bg-gradient-to-br from-violet-50/85 via-white to-purple-50/40 hover:border-violet-300",
    avatar: "bg-violet-100 text-violet-700",
  },
  "baby-blue": {
    card: "border-sky-200/80 bg-gradient-to-br from-sky-50/85 via-white to-blue-50/40 hover:border-sky-300",
    avatar: "bg-sky-100 text-sky-700",
  },
  "blush-pink": {
    card: "border-pink-200/80 bg-gradient-to-br from-pink-50/85 via-white to-rose-50/40 hover:border-pink-300",
    avatar: "bg-pink-100 text-rose-700",
  },
  cream: {
    card: "border-amber-200/80 bg-gradient-to-br from-amber-50/75 via-[#fffdf8] to-orange-50/35 hover:border-amber-300",
    avatar: "bg-amber-100 text-amber-800",
  },
};

const GRAPHEME_SEGMENTER =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("vi", { granularity: "grapheme" })
    : null;

function getAvatarInitial(author: string): string {
  const trimmed = author.trim();
  if (!trimmed) return "?";
  if (GRAPHEME_SEGMENTER) {
    const firstSegment = GRAPHEME_SEGMENTER.segment(trimmed)
      [Symbol.iterator]()
      .next().value;
    if (firstSegment?.segment) {
      return firstSegment.segment.toUpperCase();
    }
  }
  const firstCodePoint = Array.from(trimmed)[0];
  return firstCodePoint ? firstCodePoint.toUpperCase() : "?";
}

function formatCreatedAt(createdAt: string, fallbackDate: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) {
    return fallbackDate || createdAt;
  }

  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/**
 * Hiển thị lưới Note Cards phong cách Cute Pastel kết nối thật với API /api/notes.
 */
export function NoteList({
  notes,
  hasAnyNotes,
  isLoading,
  loadError,
  actionError,
  busyNoteIds,
  favoriteIds,
  activeNav,
  statusFilter,
  searchQuery,
  onRetryLoad,
  onResetFilters,
  onToggleDone,
  onToggleFavorite,
  onEditNote,
  onDeleteNote,
}: NoteListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editAuthor, setEditAuthor] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editErrors, setEditErrors] = useState<NoteFormErrors>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const inFlightNoteIdsRef = useRef<Set<number>>(new Set());

  const isFiltered =
    activeNav !== "all" ||
    statusFilter !== "all" ||
    searchQuery.trim().length > 0;

  function isNoteBusy(id: number): boolean {
    return inFlightNoteIdsRef.current.has(id) || busyNoteIds.includes(id);
  }

  function startEditing(note: Note) {
    if (isNoteBusy(note.id)) return;
    setPendingDeleteId(null);
    setEditingId(note.id);
    setEditAuthor(note.author);
    setEditContent(note.content);
    setEditErrors({});
  }

  function cancelEditing(id: number) {
    if (isNoteBusy(id)) return;
    setEditingId((prev) => (prev === id ? null : prev));
    setEditErrors({});
  }

  async function toggleDone(note: Note) {
    if (isNoteBusy(note.id)) return;
    inFlightNoteIdsRef.current.add(note.id);
    try {
      await onToggleDone(note);
    } finally {
      inFlightNoteIdsRef.current.delete(note.id);
    }
  }

  async function saveEdit(id: number) {
    if (isNoteBusy(id)) return;

    const validationErrors = validateNoteInput(editAuthor, editContent);
    if (hasValidationErrors(validationErrors)) {
      setEditErrors(validationErrors);
      return;
    }

    inFlightNoteIdsRef.current.add(id);
    try {
      const ok = await onEditNote(id, editAuthor.trim(), editContent.trim());
      if (ok) {
        setEditingId((prev) => (prev === id ? null : prev));
        setEditErrors({});
      }
    } finally {
      inFlightNoteIdsRef.current.delete(id);
    }
  }

  function startDeleting(id: number) {
    if (isNoteBusy(id)) return;
    setEditingId(null);
    setPendingDeleteId(id);
  }

  function cancelDelete(id: number) {
    if (isNoteBusy(id)) return;
    setPendingDeleteId((prev) => (prev === id ? null : prev));
  }

  async function confirmDelete(id: number) {
    if (isNoteBusy(id)) return;

    inFlightNoteIdsRef.current.add(id);
    try {
      const ok = await onDeleteNote(id);
      if (ok) {
        setPendingDeleteId((prev) => (prev === id ? null : prev));
      }
    } finally {
      inFlightNoteIdsRef.current.delete(id);
    }
  }

  return (
    <section aria-labelledby="note-list-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <StickyNote className="h-5 w-5 text-violet-500" aria-hidden="true" />
          <h2
            id="note-list-heading"
            className="text-lg font-semibold text-slate-800"
          >
            {NAV_HEADINGS[activeNav]}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="cursor-pointer rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
            >
              Reset Filters
            </button>
          )}
          <span className="rounded-full border border-sky-200/80 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs">
            {notes.length} notes
          </span>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <span>{actionError}</span>
        </div>
      )}

      {isLoading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 rounded-3xl border border-violet-100 bg-white/90 px-6 py-12 text-sm text-slate-500 shadow-xs"
        >
          <Loader2
            className="h-5 w-5 animate-spin text-violet-500"
            aria-hidden="true"
          />
          <span>Đang tải ghi chú từ máy chủ...</span>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="space-y-3 rounded-3xl border border-rose-200 bg-rose-50/80 px-6 py-8 text-center text-sm text-rose-800"
        >
          <p className="font-semibold">{loadError}</p>
          <p className="mx-auto max-w-lg text-xs text-rose-700">
            Không thể kết nối tới máy chủ lưu trữ lúc này. Vui lòng kiểm tra kết
            nối mạng hoặc bấm thử tải lại sau ít phút.
          </p>
          <button
            type="button"
            onClick={onRetryLoad}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-rose-300 bg-white px-5 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Thử tải lại</span>
          </button>
        </div>
      ) : notes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-violet-200 bg-white/85 px-6 py-12 text-center shadow-xs">
          <div className="mx-auto flex justify-center">
            <CuteCloudLogo size="lg" mood="sleepy" />
          </div>
          <h3 className="mt-3 text-lg font-bold text-slate-800">
            Nothing here yet!
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            {!hasAnyNotes
              ? "Hãy tạo ghi chú đầu tiên của bạn bằng biểu mẫu phía trên nhé ✨"
              : "Không tìm thấy ghi chú phù hợp với bộ lọc hiện tại. Hãy thử đổi từ khóa hoặc bấm xem tất cả."}
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-gradient-to-r from-sky-500 to-violet-500 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-sm"
            >
              Xem tất cả ghi chú
            </button>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {notes.map((note) => {
            const avatarLetter = getAvatarInitial(note.author);
            const isEditing = editingId === note.id;
            const isConfirmingDelete = pendingDeleteId === note.id;
            const isBusy = busyNoteIds.includes(note.id);
            const isFavorite = favoriteIds.includes(note.id);
            const themeKey = THEME_ROTATION[note.id % THEME_ROTATION.length];
            const theme = PASTEL_CARD_STYLES[themeKey];

            return (
              <li
                key={note.id}
                data-note-id={note.id}
                data-completed={note.is_done ? "true" : "false"}
                data-favorite={isFavorite ? "true" : "false"}
                className={`flex flex-col justify-between rounded-3xl border p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
                  note.is_done
                    ? "border-emerald-200/80 bg-gradient-to-br from-emerald-50/55 via-white to-sky-50/45"
                    : theme.card
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ${
                          note.is_done
                            ? "bg-emerald-100 text-emerald-700"
                            : theme.avatar
                        }`}
                      >
                        {avatarLetter}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {note.author}
                        </p>
                        <p className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {formatCreatedAt(
                              note.created_at,
                              note.created_date_vn
                            )}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          note.is_done
                            ? "border border-emerald-200 bg-emerald-100/80 text-emerald-800"
                            : "border border-pink-200/80 bg-pink-50/80 text-rose-700"
                        }`}
                      >
                        {note.is_done ? "Completed" : "Pending"}
                      </span>

                      <button
                        type="button"
                        aria-pressed={isFavorite}
                        aria-label={
                          isFavorite
                            ? "Bỏ khỏi Favorites"
                            : "Thêm vào Favorites"
                        }
                        onClick={() => onToggleFavorite(note.id)}
                        className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border transition active:scale-90 ${
                          isFavorite
                            ? "border-amber-200 bg-amber-50 text-amber-500 hover:bg-amber-100"
                            : "border-slate-200/80 bg-white/90 text-slate-400 hover:border-amber-200 hover:text-amber-500"
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            isFavorite ? "fill-amber-400" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-4 space-y-3">
                      <div>
                        <label
                          htmlFor={`edit-author-${note.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Tên người gửi
                        </label>
                        <input
                          id={`edit-author-${note.id}`}
                          type="text"
                          readOnly={isBusy}
                          value={editAuthor}
                          onChange={(event) => {
                            setEditAuthor(event.target.value);
                            if (editErrors.author) {
                              setEditErrors((prev) => ({
                                ...prev,
                                author: undefined,
                              }));
                            }
                          }}
                          className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-[16px] leading-6 text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-200"
                        />
                        {editErrors.author && (
                          <p
                            role="alert"
                            className="mt-1 flex items-center gap-1 text-xs text-rose-600"
                          >
                            <AlertCircle
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{editErrors.author}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-content-${note.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Nội dung ghi chú
                        </label>
                        <textarea
                          id={`edit-content-${note.id}`}
                          rows={3}
                          readOnly={isBusy}
                          value={editContent}
                          onChange={(event) => {
                            setEditContent(event.target.value);
                            if (editErrors.content) {
                              setEditErrors((prev) => ({
                                ...prev,
                                content: undefined,
                              }));
                            }
                          }}
                          className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-[16px] leading-6 text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-200"
                        />
                        {editErrors.content && (
                          <p
                            role="alert"
                            className="mt-1 flex items-center gap-1 text-xs text-rose-600"
                          >
                            <AlertCircle
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{editErrors.content}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3.5 space-y-1.5">
                      <h3
                        className={`text-sm font-bold ${
                          note.is_done
                            ? "text-slate-400 line-through"
                            : "text-slate-800"
                        }`}
                      >
                        Cloud Note #{note.id}
                      </h3>
                      <p
                        className={`whitespace-pre-wrap break-words text-sm leading-relaxed ${
                          note.is_done
                            ? "text-slate-400 line-through"
                            : "text-slate-600"
                        }`}
                      >
                        {note.content}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/50 pt-3">
                  {isEditing ? (
                    <div className="flex w-full flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => cancelEditing(note.id)}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        aria-busy={isBusy}
                        onClick={() => void saveEdit(note.id)}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:shadow-xs disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isBusy ? "Saving..." : "Save Changes"}</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        aria-busy={isBusy}
                        aria-pressed={note.is_done}
                        onClick={() => void toggleDone(note)}
                        className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${
                          note.is_done
                            ? "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            : "border-emerald-200 bg-emerald-50/90 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {note.is_done ? (
                          <>
                            <RotateCcw
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Undo Complete</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Mark Complete</span>
                          </>
                        )}
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-medium text-rose-700">
                            Delete note?
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            aria-busy={isBusy}
                            onClick={() => void confirmDelete(note.id)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center rounded-xl bg-rose-500 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:opacity-60"
                          >
                            {isBusy ? "Deleting..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => cancelDelete(note.id)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => startEditing(note)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl border border-violet-200 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 active:scale-95 disabled:opacity-60"
                          >
                            <Pencil
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => startDeleting(note.id)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl border border-pink-200 bg-pink-50/90 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-pink-100 active:scale-95 disabled:opacity-60"
                          >
                            <Trash2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
