import { Cloud } from "lucide-react";

/**
 * Phần đầu trang hiển thị tên ứng dụng Cloud Notes và nhãn phiên bản v1.0.
 */
export function Header() {
  return (
    <header className="rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-4 shadow-sm backdrop-blur sm:px-6 sm:py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
            <Cloud className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Cloud Notes
              </h1>
              <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                v1.0
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              Ghi chú nhanh và gọn nhẹ cho nhóm làm việc
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          <span
            className="h-2 w-2 rounded-full bg-amber-500"
            aria-hidden="true"
          />
          Chế độ Local (Dữ liệu mẫu)
        </span>
      </div>
    </header>
  );
}
