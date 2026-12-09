"use client";

import { useEffect } from "react";
import { CheckCircle2, Home, Sparkles, Star, X } from "lucide-react";
import { CuteCloudLogo } from "@/components/CuteCloudLogo";
import type { NoteNavFilter } from "@/types/note";

export type ConnectionStatus = "checking" | "connected" | "error";

interface SidebarProps {
  activeNav: NoteNavFilter;
  onSelectNav: (nav: NoteNavFilter) => void;
  counts: {
    all: number;
    favorites: number;
    completed: number;
  };
  connectionStatus: ConnectionStatus;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NoteNavFilter;
  label: string;
  icon: typeof Home;
  activeClass: string;
  badgeClass: string;
  iconClass: string;
}> = [
  {
    id: "all",
    label: "All Notes",
    icon: Home,
    activeClass: "bg-sky-50 text-sky-800 ring-1 ring-sky-200/80 shadow-xs",
    badgeClass: "bg-sky-500 text-white",
    iconClass: "text-sky-600",
  },
  {
    id: "favorites",
    label: "Favorites",
    icon: Star,
    activeClass:
      "bg-amber-50/90 text-amber-900 ring-1 ring-amber-200/80 shadow-xs",
    badgeClass: "bg-amber-400 text-white",
    iconClass: "text-amber-500",
  },
  {
    id: "completed",
    label: "Completed",
    icon: CheckCircle2,
    activeClass:
      "bg-violet-50 text-violet-900 ring-1 ring-violet-200/80 shadow-xs",
    badgeClass: "bg-violet-500 text-white",
    iconClass: "text-violet-600",
  },
];

/**
 * Sidebar Cute Pastel gồm All Notes, Favorites, Completed và trạng thái kết nối thực tế.
 */
export function Sidebar({
  activeNav,
  onSelectNav,
  counts,
  connectionStatus,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  function handlePick(nav: NoteNavFilter) {
    onSelectNav(nav);
    onCloseMobile();
  }

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const statusMeta =
    connectionStatus === "connected"
      ? {
          title: "Cloud Mode",
          desc: "Đã kết nối API /api/notes và lưu thật trên Supabase.",
          box: "border-emerald-200/80 bg-gradient-to-br from-emerald-50/80 via-sky-50/60 to-white",
          icon: "text-emerald-600",
        }
      : connectionStatus === "checking"
      ? {
          title: "Đang kiểm tra...",
          desc: "Đang kết nối tới /api/notes để kiểm tra cơ sở dữ liệu.",
          box: "border-sky-100 bg-gradient-to-br from-sky-50 via-violet-50/70 to-pink-50/70",
          icon: "text-sky-500",
        }
      : {
          title: "Chưa kết nối DB",
          desc: "Không thể kết nối tới cơ sở dữ liệu đám mây. Vui lòng thử tải lại.",
          box: "border-rose-200/80 bg-gradient-to-br from-rose-50/80 via-amber-50/50 to-white",
          icon: "text-rose-500",
        };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-white/90 px-4 py-5 backdrop-blur-md">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <CuteCloudLogo size="sm" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-slate-800">
                  Cloud Notes
                </span>
                <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                  v1.1
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Cute Pastel Notes</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Đóng menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-pink-50 hover:text-rose-600 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Menu Cloud Notes" className="space-y-1.5">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            const count = counts[item.id];

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePick(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                  isActive
                    ? item.activeClass
                    : "text-slate-600 hover:bg-sky-50/60 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? item.iconClass : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isActive
                      ? item.badgeClass
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className={`rounded-3xl border p-4 shadow-xs ${statusMeta.box}`}>
        <div className="flex items-center gap-2">
          <Sparkles className={`h-4 w-4 ${statusMeta.icon}`} aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-800">
            {statusMeta.title}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          {statusMeta.desc}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-68 lg:shrink-0">
        <div className="sticky top-0 h-dvh border-r border-violet-100/80 bg-white/80">
          {sidebarContent}
        </div>
      </aside>

      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Cloud Notes"
        >
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[84vw] border-r border-violet-100 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
