"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  StickyNote,
  Trash2,
} from "lucide-react";
import type { Note } from "@/types/note";

interface NoteListProps {
  notes: Note[];
  onToggleComplete: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

/**
 * Khu vực hiển thị danh sách ghi chú kèm thao tác đánh dấu hoàn thành và xóa từng ghi chú.
 */
export function NoteList({
  notes,
  onToggleComplete,
  onDeleteNote,
}: NoteListProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const completedCount = notes.filter((note) => note.completed).length;

  return (
    <section aria-labelledby="note-list-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <StickyNote className="h-5 w-5 text-sky-600" aria-hidden="true" />
          <h2
            id="note-list-heading"
            className="text-lg font-semibold text-slate-900"
          >
            Danh sách ghi chú
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {completedCount > 0 && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {completedCount} hoàn thành
            </span>
          )}
          <span className="rounded-full bg-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-700">
            {notes.length} ghi chú
          </span>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-10 text-center text-sm text-slate-500">
          Chưa có ghi chú nào. Hãy thêm ghi chú đầu tiên ở biểu mẫu phía trên.
        </div>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => {
            const avatarLetter = note.author.charAt(0).toUpperCase() || "?";
            const isConfirmingDelete = pendingDeleteId === note.id;

            return (
              <li
                key={note.id}
                data-note-id={note.id}
                data-completed={note.completed ? "true" : "false"}
                className={`rounded-2xl border p-4 shadow-sm transition sm:p-5 ${
                  note.completed
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-slate-200/80 bg-white hover:border-sky-200"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        note.completed
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-sky-100 text-sky-700"
                      }`}
                    >
                      {avatarLetter}
                    </span>
                    <span className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                      {note.author}
                    </span>
                    {note.completed && (
                      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100/80 px-2 py-0.5 text-xs font-medium text-emerald-800">
                        Đã hoàn thành
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{note.createdAt}</span>
                  </span>
                </div>

                <p
                  className={`mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed sm:text-base ${
                    note.completed
                      ? "text-slate-400 line-through"
                      : "text-slate-700"
                  }`}
                >
                  {note.content}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    aria-pressed={note.completed}
                    onClick={() => onToggleComplete(note.id)}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-1 sm:text-sm ${
                      note.completed
                        ? "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:ring-slate-400"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-400"
                    }`}
                  >
                    {note.completed ? (
                      <>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Bỏ đánh dấu</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Đánh dấu hoàn thành</span>
                      </>
                    )}
                  </button>

                  {isConfirmingDelete ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-rose-700">
                        Xóa ghi chú này?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteNote(note.id);
                          setPendingDeleteId(null);
                        }}
                        className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-1 sm:text-sm"
                      >
                        Xác nhận xóa
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1 sm:text-sm"
                      >
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(note.id)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-1 sm:text-sm"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Xóa</span>
                    </button>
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
