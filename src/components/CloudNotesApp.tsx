"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter(
          (id): id is number =>
            typeof id === "number" && Number.isSafeInteger(id) && id > 0
        )
      )
    );
  } catch {
    return [];
  }
}

function writeStoredFavorites(ids: number[]): void {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore localStorage write errors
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
  const [busyNoteIds, setBusyNoteIds] = useState<number[]>([]);
  const busyNoteIdsRef = useRef<Set<number>>(new Set());
  const favoriteIdsRef = useRef<number[]>([]);
  const hasLoadedNotesRef = useRef(false);
  const retryInFlightRef = useRef(false);

  const [activeNav, setActiveNav] = useState<NoteNavFilter>("all");
  const [statusFilter, setStatusFilter] = useState<NoteStatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function syncLoadedNotes(list: Note[]) {
    const validIds = new Set(list.map((note) => note.id));
    const stored = readStoredFavorites();
    const cleaned = stored.filter((id) => validIds.has(id));
    favoriteIdsRef.current = cleaned;
    setFavoriteIds(cleaned);
    if (cleaned.length !== stored.length) {
      writeStoredFavorites(cleaned);
    }
    hasLoadedNotesRef.current = true;
    setNotes(list);
    setLoadError(null);
    setConnectionStatus("connected");
  }

  useEffect(() => {
    let active = true;

    fetchNotesFromApi()
      .then((list) => {
        if (!active) return;
        syncLoadedNotes(list);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const stored = readStoredFavorites();
        favoriteIdsRef.current = stored;
        setFavoriteIds(stored);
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
    if (retryInFlightRef.current) return;
    retryInFlightRef.current = true;
    setIsLoading(true);
    setLoadError(null);
    setActionError(null);
    setConnectionStatus("checking");

    try {
      const list = await fetchNotesFromApi();
      syncLoadedNotes(list);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Không thể kết nối tới máy chủ.";
      setLoadError(message);
      setConnectionStatus("error");
    } finally {
      retryInFlightRef.current = false;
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
    const prev = favoriteIdsRef.current;
    const next = prev.includes(id)
      ? prev.filter((item) => item !== id)
      : [...prev, id];
    favoriteIdsRef.current = next;
    setFavoriteIds(next);
    writeStoredFavorites(next);
  }

  function markNoteBusy(id: number): boolean {
    if (busyNoteIdsRef.current.has(id)) return false;
    busyNoteIdsRef.current.add(id);
    setBusyNoteIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    return true;
  }

  function unmarkNoteBusy(id: number): void {
    busyNoteIdsRef.current.delete(id);
    setBusyNoteIds((prev) => prev.filter((item) => item !== id));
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

    const createdNote = data.note;
    if (!hasLoadedNotesRef.current) {
      try {
        const fullList = await fetchNotesFromApi();
        syncLoadedNotes(fullList);
        return;
      } catch {
        // fallback below so the newly created note is still shown
      }
    }

    setNotes((prev) => [
      createdNote,
      ...prev.filter((note) => note.id !== createdNote.id),
    ]);
    setConnectionStatus("connected");
    setLoadError(null);
  }

  async function handleToggleDone(targetNote: Note): Promise<void> {
    if (!markNoteBusy(targetNote.id)) return;
    setActionError(null);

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
      unmarkNoteBusy(targetNote.id);
    }
  }

  async function handleEditNote(
    id: number,
    author: string,
    content: string
  ): Promise<boolean> {
    if (!markNoteBusy(id)) return false;
    setActionError(null);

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
      unmarkNoteBusy(id);
    }
  }

  async function handleDeleteNote(id: number): Promise<boolean> {
    if (!markNoteBusy(id)) return false;
    setActionError(null);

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
      if (favoriteIdsRef.current.includes(id)) {
        const nextFavorites = favoriteIdsRef.current.filter(
          (item) => item !== id
        );
        favoriteIdsRef.current = nextFavorites;
        setFavoriteIds(nextFavorites);
        writeStoredFavorites(nextFavorites);
      }
      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi xóa ghi chú.";
      setActionError(message);
      return false;
    } finally {
      unmarkNoteBusy(id);
    }
  }

  function handleResetFilters() {
    setActiveNav("all");
    setStatusFilter("all");
    setSearchQuery("");
  }

  return (
    <div className="relative flex min-h-screen overflow-x-clip">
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
            mobileMenuOpen={mobileMenuOpen}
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
              busyNoteIds={busyNoteIds}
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
