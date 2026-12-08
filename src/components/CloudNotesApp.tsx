"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { NoteForm } from "@/components/NoteForm";
import { NoteList } from "@/components/NoteList";
import { SAMPLE_NOTES } from "@/data/sampleNotes";
import type { Note } from "@/types/note";

function formatLocalTimestamp(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} • ${hours}:${minutes}`;
}

function createNoteId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Container điều phối trạng thái ghi chú ở Local cho trang chủ /.
 */
export function CloudNotesApp() {
  const [notes, setNotes] = useState<Note[]>(SAMPLE_NOTES);

  async function handleAddNote(author: string, content: string): Promise<void> {
    // Tách nhịp xử lý ngắn để nút lưu kịp hiển thị trạng thái khóa và ngăn gửi lặp.
    await new Promise((resolve) => setTimeout(resolve, 150));

    const newNote: Note = {
      id: createNoteId(),
      author,
      content,
      createdAt: formatLocalTimestamp(new Date()),
      completed: false,
    };

    setNotes((prev) => [newNote, ...prev]);
  }

  function handleToggleComplete(id: string) {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, completed: !note.completed } : note
      )
    );
  }

  function handleDeleteNote(id: string) {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-slate-50 to-slate-100">
      <div className="mx-auto w-full max-w-3xl px-4 py-5 sm:px-6 sm:py-10">
        <div className="space-y-6 sm:space-y-8">
          <Header />
          <main className="space-y-6 sm:space-y-8">
            <NoteForm onAddNote={handleAddNote} />
            <NoteList
              notes={notes}
              onToggleComplete={handleToggleComplete}
              onDeleteNote={handleDeleteNote}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
