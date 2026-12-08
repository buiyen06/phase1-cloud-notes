import { Clock, StickyNote } from "lucide-react";
import type { Note } from "@/types/note";

interface NoteListProps {
  notes: Note[];
}

/**
 * Khu vực hiển thị danh sách ghi chú bên dưới form.
 */
export function NoteList({ notes }: NoteListProps) {
  return (
    <section aria-labelledby="note-list-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <StickyNote className="h-5 w-5 text-sky-600" aria-hidden="true" />
          <h2
            id="note-list-heading"
            className="text-lg font-semibold text-slate-900"
          >
            Danh sách ghi chú
          </h2>
        </div>
        <span className="rounded-full bg-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-700">
          {notes.length} ghi chú
        </span>
      </div>

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-10 text-center text-sm text-slate-500">
          Chưa có ghi chú nào. Hãy thêm ghi chú đầu tiên ở biểu mẫu phía trên.
        </div>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => {
            const avatarLetter = note.author.charAt(0).toUpperCase() || "?";
            return (
              <li
                key={note.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-sky-200 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700"
                    >
                      {avatarLetter}
                    </span>
                    <span className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                      {note.author}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{note.createdAt}</span>
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-700 sm:text-base">
                  {note.content}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
