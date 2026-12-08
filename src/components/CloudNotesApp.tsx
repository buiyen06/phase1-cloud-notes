"use client";

import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { NoteForm } from "@/components/NoteForm";
import { NoteList } from "@/components/NoteList";
import { Sidebar, type ConnectionStatus } from "@/components/Sidebar";
import { StatsBar } from "@/components/StatsBar";
import type { Note, NoteNavFilter, NoteStatusFilter } from "@/types/note";

const FAVORITES_STORAGE_KEY = "cloud-notes-favorite-ids";

interface ApiErrorPayload {
  error?: string;
}

async function readErrorMessage(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const data = (await response.json()) as ApiErrorPayload;
    if (data?.error && typeof data.error === "string") {
      return data.error;
    }
  } catch {
    // ignore malformed error JSON
  }
  return fallback;
}

async function fetchNotesFromApi(): Promise<Note[]> {
  const response = await fetch("/api/notes", {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      await readErrorMessage(
        response,
        "Không thể tải danh sách ghi chú từ máy chủ."
      )
    );
  }

  const data = (await response.json()) as { notes?: Note[] };
  return Array.isArray(data.notes) ? data.notes : [];
}

function readStoredFavorites(): number[] {
  try {
    const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === "number")
      : [];
  } catch {
    return [];
  }
}

/**
 * Container điều phối giao diện Cute Pastel Modern nối trực tiếp vào /api/notes.
 */
export function CloudNotesApp() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("checking");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyNoteId, setBusyNoteId] = useState<number | null>(null);

  const [activeNav, setActiveNav] = useState<NoteNavFilter>("all");
  const [statusFilter, setStatusFilter] = useState<NoteStatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    fetchNotesFromApi()
      .then((list) => {
        if (!active) return;
        setFavoriteIds(readStoredFavorites());
        setNotes(list);
        setLoadError(null);
        setConnectionStatus("connected");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFavoriteIds(readStoredFavorites());
        const message =
          error instanceof Error
            ? error.message
            : "Không thể kết nối tới máy chủ.";
        setLoadError(message);
        setConnectionStatus("error");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleRetryLoad() {
    setIsLoading(true);
    setLoadError(null);
    setConnectionStatus("checking");

    try {
      const list = await fetchNotesFromApi();
      setNotes(list);
      setConnectionStatus("connected");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Không thể kết nối tới máy chủ.";
      setLoadError(message);
      setConnectionStatus("error");
    } finally {
      setIsLoading(false);
    }
  }

  const stats = useMemo(() => {
    const completedNotes = notes.filter((note) => note.is_done).length;
    const pendingNotes = notes.length - completedNotes;
    const favoritesCount = notes.filter((note) =>
      favoriteIds.includes(note.id)
    ).length;

    return {
      totalNotes: notes.length,
      completedNotes,
      pendingNotes,
      navCounts: {
        all: notes.length,
        favorites: favoritesCount,
        completed: completedNotes,
      },
    };
  }, [notes, favoriteIds]);

  const filteredNotes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return notes.filter((note) => {
      if (activeNav === "favorites" && !favoriteIds.includes(note.id)) {
        return false;
      }
      if (activeNav === "completed" && !note.is_done) {
        return false;
      }
      if (statusFilter === "completed" && !note.is_done) return false;
      if (statusFilter === "pending" && note.is_done) return false;

      if (!normalizedQuery) return true;
      return (
        note.author.toLowerCase().includes(normalizedQuery) ||
        note.content.toLowerCase().includes(normalizedQuery) ||
        `#${note.id}`.includes(normalizedQuery)
      );
    });
  }, [notes, favoriteIds, activeNav, statusFilter, searchQuery]);

  function handleSelectNav(nav: NoteNavFilter) {
    setActiveNav(nav);
    if (nav === "completed") {
      setStatusFilter("completed");
    } else {
      setStatusFilter("all");
    }
  }

  function handleSelectStatus(status: NoteStatusFilter) {
    setStatusFilter(status);
    if (activeNav === "completed" && status !== "completed") {
      setActiveNav("all");
    }
  }

  function handleToggleFavorite(id: number) {
    setFavoriteIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore localStorage write errors
      }
      return next;
    });
  }

  async function handleAddNote(author: string, content: string): Promise<void> {
    setActionError(null);

    const response = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, content }),
    });

    if (!response.ok) {
      throw new Error(
        await readErrorMessage(response, "Không thể lưu ghi chú lên máy chủ.")
      );
    }

    const data = (await response.json()) as { note?: Note };
    if (!data.note) {
      throw new Error("Phản hồi từ máy chủ không chứa bản ghi mới.");
    }

    setNotes((prev) => [data.note as Note, ...prev]);
    setConnectionStatus("connected");
    setLoadError(null);
  }

  async function handleToggleDone(targetNote: Note): Promise<void> {
    setActionError(null);
    setBusyNoteId(targetNote.id);

    try {
      const response = await fetch("/api/notes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: targetNote.id,
          is_done: !targetNote.is_done,
        }),
      });

      if (!response.ok) {
        throw new Error(
          await readErrorMessage(
            response,
            "Không thể cập nhật trạng thái ghi chú."
          )
        );
      }

      const data = (await response.json()) as { note?: Note };
      if (!data.note) {
        throw new Error("Không nhận được dữ liệu ghi chú sau khi cập nhật.");
      }

      setNotes((prev) =>
        prev.map((note) =>
          note.id === targetNote.id ? (data.note as Note) : note
        )
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi cập nhật ghi chú.";
      setActionError(message);
    } finally {
      setBusyNoteId(null);
    }
  }

  async function handleEditNote(
    id: number,
    author: string,
    content: string
  ): Promise<boolean> {
    setActionError(null);
    setBusyNoteId(id);

    try {
      const response = await fetch("/api/notes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, author, content }),
      });

      if (!response.ok) {
        throw new Error(
          await readErrorMessage(response, "Không thể lưu nội dung đã sửa.")
        );
      }

      const data = (await response.json()) as { note?: Note };
      if (!data.note) {
        throw new Error("Không nhận được dữ liệu ghi chú sau khi sửa.");
      }

      setNotes((prev) =>
        prev.map((note) => (note.id === id ? (data.note as Note) : note))
      );
      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi sửa ghi chú.";
      setActionError(message);
      return false;
    } finally {
      setBusyNoteId(null);
    }
  }

  async function handleDeleteNote(id: number): Promise<void> {
    setActionError(null);
    setBusyNoteId(id);

    try {
      const response = await fetch(`/api/notes?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(
          await readErrorMessage(response, "Không thể xóa ghi chú.")
        );
      }

      setNotes((prev) => prev.filter((note) => note.id !== id));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi xóa ghi chú.";
      setActionError(message);
    } finally {
      setBusyNoteId(null);
    }
  }

  function handleResetFilters() {
    setActiveNav("all");
    setStatusFilter("all");
    setSearchQuery("");
  }

  return (
    <div className="relative flex min-h-screen overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/3 -right-24 h-80 w-80 rounded-full bg-pink-200/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 left-1/3 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl"
      />

      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        counts={stats.navCounts}
        connectionStatus={connectionStatus}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="relative z-10 min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto w-full max-w-5xl space-y-6">
          <Header
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeNav={activeNav}
            onSelectNav={handleSelectNav}
            statusFilter={statusFilter}
            onSelectStatus={handleSelectStatus}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            connectionStatus={connectionStatus}
            counts={stats.navCounts}
          />
          <StatsBar
            totalNotes={stats.totalNotes}
            completedNotes={stats.completedNotes}
            pendingNotes={stats.pendingNotes}
          />
          <main className="space-y-6">
            <NoteForm onAddNote={handleAddNote} />
            <NoteList
              notes={filteredNotes}
              hasAnyNotes={notes.length > 0}
              isLoading={isLoading}
              loadError={loadError}
              actionError={actionError}
              busyNoteId={busyNoteId}
              favoriteIds={favoriteIds}
              activeNav={activeNav}
              statusFilter={statusFilter}
              searchQuery={searchQuery}
              onRetryLoad={() => void handleRetryLoad()}
              onResetFilters={handleResetFilters}
              onToggleDone={handleToggleDone}
              onToggleFavorite={handleToggleFavorite}
              onEditNote={handleEditNote}
              onDeleteNote={handleDeleteNote}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
