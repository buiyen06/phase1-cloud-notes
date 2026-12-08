import { BookOpen, CheckCircle2, Clock } from "lucide-react";

interface StatsBarProps {
  totalNotes: number;
  completedNotes: number;
  pendingNotes: number;
}

/**
 * Khu vực Dashboard thống kê Total Notes, Completed Notes và Pending Notes bằng card pastel.
 */
export function StatsBar({
  totalNotes,
  completedNotes,
  pendingNotes,
}: StatsBarProps) {
  const completionRate =
    totalNotes > 0 ? Math.round((completedNotes / totalNotes) * 100) : 0;

  return (
    <section
      aria-label="Thống kê ghi chú"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
    >
      <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-sky-50/70 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-700/80">
              Total Notes
            </p>
            <p className="mt-1.5 text-3xl font-bold text-slate-800">
              {totalNotes}
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 shadow-xs">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Tổng ghi chú đang hoạt động
        </p>
      </div>

      <div className="rounded-3xl border border-violet-200/80 bg-gradient-to-br from-violet-50 via-white to-purple-50/70 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-violet-700/80">
              Completed Notes
            </p>
            <p className="mt-1.5 text-3xl font-bold text-violet-800">
              {completedNotes}
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 shadow-xs">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Hoàn thành {completionRate}% mục tiêu
        </p>
      </div>

      <div className="rounded-3xl border border-pink-200/80 bg-gradient-to-br from-pink-50 via-white to-amber-50/50 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-pink-700/80">
              Pending Notes
            </p>
            <p className="mt-1.5 text-3xl font-bold text-rose-700">
              {pendingNotes}
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pink-100 text-rose-500 shadow-xs">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Ghi chú đang chờ hoàn tất
        </p>
      </div>
    </section>
  );
}
