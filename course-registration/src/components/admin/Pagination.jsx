import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, total, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="تنقل بين الصفحات" className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-slate-400">صفحة {page} من {totalPages} · {total} تسجيل</span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-xl glass px-4 py-2 transition hover:bg-white/10 disabled:opacity-40"
        >
          <ChevronRight size={16} aria-hidden="true" /> السابق
        </button>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-xl glass px-4 py-2 transition hover:bg-white/10 disabled:opacity-40"
        >
          التالي <ChevronLeft size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
