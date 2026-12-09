"use client";

import { Menu, Search, X } from "lucide-react";
import { CuteCloudLogo } from "@/components/CuteCloudLogo";
import type { ConnectionStatus } from "@/components/Sidebar";
import type { NoteNavFilter, NoteStatusFilter } from "@/types/note";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeNav: NoteNavFilter;
  onSelectNav: (nav: NoteNavFilter) => void;
  statusFilter: NoteStatusFilter;
  onSelectStatus: (status: NoteStatusFilter) => void;
  mobileMenuOpen: boolean;
  onOpenMobileMenu: () => void;
  connectionStatus: ConnectionStatus;
  counts: {
    all: number;
    favorites: number;
    completed: number;
  };
}

const MOBILE_NAV_ITEMS: Array<{ id: NoteNavFilter; label: string }> = [
  { id: "all", label: "All Notes" },
  { id: "favorites", label: "Favorites" },
  { id: "completed", label: "Completed" },
];

const STATUS_PILLS: Array<{ id: NoteStatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "completed", label: "Completed" },
  { id: "pending", label: "Pending" },
];

/**
 * Header Cute Pastel gồm logo đám mây, Cloud Notes, subtitle, trạng thái thực tế và tìm kiếm.
 */
export function Header({
  searchQuery,
  onSearchChange,
  activeNav,
  onSelectNav,
  statusFilter,
  onSelectStatus,
  mobileMenuOpen,
  onOpenMobileMenu,
  connectionStatus,
  counts,
}: HeaderProps) {
  const statusBadge =
    connectionStatus === "connected"
      ? {
          label: "Cloud Mode",
          pill: "border-emerald-200 bg-emerald-50 text-emerald-800",
          dot: "bg-emerald-500",
        }
      : connectionStatus === "checking"
      ? {
          label: "Đang kiểm tra...",
          pill: "border-sky-200 bg-sky-50 text-sky-800",
          dot: "bg-sky-500",
        }
      : {
          label: "Chưa kết nối DB",
          pill: "border-rose-200 bg-rose-50 text-rose-800",
          dot: "bg-rose-500",
        };

  return (
    <header className="rounded-3xl border border-violet-100/90 bg-white/90 p-4 shadow-sm backdrop-blur-md sm:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Mở menu điều hướng"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            className="mt-1 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-violet-100 bg-violet-50/70 text-violet-700 transition hover:bg-violet-100 active:scale-95 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="hidden sm:block lg:hidden">
            <CuteCloudLogo size="md" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <div className="sm:hidden">
                <CuteCloudLogo size="sm" />
              </div>
              <h1 className="bg-gradient-to-r from-sky-700 via-violet-700 to-pink-600 bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-3xl">
                Cloud Notes
              </h1>
              <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                v1.1
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge.pill}`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${statusBadge.dot}`}
                  aria-hidden="true"
                />
                {statusBadge.label}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Your little space for big ideas ✨
            </p>
          </div>
        </div>

        <div className="w-full md:w-80">
          <label htmlFor="note-search" className="sr-only">
            Tìm kiếm ghi chú theo nội dung hoặc tên người gửi
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-violet-400"
              aria-hidden="true"
            />
            <input
              id="note-search"
              name="search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Tìm theo tên, nội dung..."
              className="w-full rounded-full border border-violet-200/80 bg-gradient-to-r from-sky-50/50 to-violet-50/40 py-2.5 pr-10 pl-10 text-[16px] leading-6 text-slate-800 placeholder:text-slate-400 transition focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-200"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-pink-50 hover:text-rose-500"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-violet-50 pt-3">
        <div className="flex flex-wrap gap-1.5 lg:hidden">
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-xs"
                    : "border border-violet-100 bg-violet-50/50 text-slate-600 hover:bg-violet-100/70"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    isActive
                      ? "bg-white/25 text-white"
                      : "bg-white text-slate-600"
                  }`}
                >
                  {counts[item.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Lọc trạng thái ghi chú"
          className="flex flex-wrap items-center gap-1.5"
        >
          <span className="mr-1 text-xs font-medium text-slate-400">
            Trạng thái:
          </span>
          {STATUS_PILLS.map((pill) => {
            const isSelected = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectStatus(pill.id)}
                className={`inline-flex min-h-[34px] cursor-pointer items-center rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-200 ${
                  isSelected
                    ? "bg-sky-500 text-white shadow-xs"
                    : "border border-sky-100 bg-sky-50/60 text-slate-600 hover:bg-sky-100"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
