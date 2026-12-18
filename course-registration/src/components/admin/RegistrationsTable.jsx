import { Eye, Loader2, Trash2 } from 'lucide-react';
import { STATUSES, STATUS_LABELS, STATUS_STYLES } from '../../config/statuses.js';

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Amman', dateStyle: 'medium', timeStyle: 'short' });
}

export default function RegistrationsTable({ rows, loading, busyId, onView, onStatusChange, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-3xl glass">
      <table className="w-full min-w-[900px] text-right text-sm">
        <caption className="sr-only">قائمة التسجيلات</caption>
        <thead className="border-b border-white/10 text-slate-400">
          <tr>
            <th scope="col" className="px-4 py-4 font-medium">الاسم</th>
            <th scope="col" className="px-4 py-4 font-medium">الهاتف</th>
            <th scope="col" className="px-4 py-4 font-medium">البريد</th>
            <th scope="col" className="px-4 py-4 font-medium">التخصص</th>
            <th scope="col" className="px-4 py-4 font-medium">التاريخ</th>
            <th scope="col" className="px-4 py-4 font-medium">الحالة</th>
            <th scope="col" className="px-4 py-4 font-medium">إجراءات</th>
          </tr>
        </thead>
        <tbody>
          {loading && rows.length === 0 &&
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`sk-${i}`} className="border-b border-white/5">
                <td colSpan={7} className="px-4 py-4">
                  <div className="h-5 animate-pulse rounded-lg bg-white/5" />
                </td>
              </tr>
            ))}

          {!loading && rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-14 text-center text-slate-400">
                لا توجد تسجيلات تطابق البحث أو الفلتر الحالي.
              </td>
            </tr>
          )}

          {rows.map((r) => {
            const busy = busyId === r.id;
            return (
              <tr key={r.id} className="border-b border-white/5 transition hover:bg-white/5">
                <td className="px-4 py-3 font-medium">{r.fullName}</td>
                <td className="px-4 py-3 whitespace-nowrap" dir="ltr">{r.phone}</td>
                <td className="px-4 py-3 text-slate-300" dir="ltr">{r.email}</td>
                <td className="px-4 py-3 text-slate-300">{r.education}</td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-400" dir="ltr">{formatDate(r.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`حالة تسجيل ${r.fullName}`}
                      value={r.status}
                      disabled={busy}
                      onChange={(e) => onStatusChange(r, e.target.value)}
                      className={`rounded-full border-0 px-3 py-1.5 text-xs font-medium outline-none focus:ring-2 focus:ring-electric/50 ${STATUS_STYLES[r.status]} disabled:opacity-60`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-navy text-white">{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                    {busy && <Loader2 size={14} className="animate-spin text-slate-400" aria-hidden="true" />}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onView(r)}
                      aria-label={`عرض تفاصيل ${r.fullName}`}
                      className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <Eye size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(r)}
                      aria-label={`حذف تسجيل ${r.fullName}`}
                      className="rounded-lg p-2 text-slate-300 transition hover:bg-red-500/15 hover:text-red-300"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
