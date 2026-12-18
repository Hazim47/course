import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, X } from 'lucide-react';
import { STATUSES, STATUS_LABELS } from '../../config/statuses.js';

export default function RegistrationDetails({ row, busy, onClose, onStatusChange }) {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose; // stable listener; parent re-renders must not re-focus the dialog

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const fields = [
    ['رقم التسجيل', row.id, 'ltr'],
    ['تاريخ التسجيل', new Date(row.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Amman' }), 'ltr'],
    ['العمر', row.age],
    ['التخصص', row.education],
    ['البريد', row.email, 'ltr'],
    ['الهاتف', row.phone, 'ltr'],
  ];

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/80 p-4 backdrop-blur-sm sm:p-5"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl glass p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="details-title" className="text-2xl font-bold">{row.fullName}</h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="إغلاق" className="rounded-lg p-2 hover:bg-white/10">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          {fields.map(([label, value, dir]) => (
            <div key={label} className="rounded-2xl bg-white/5 p-4">
              <dt className="text-xs text-slate-400">{label}</dt>
              <dd className="mt-1 break-all font-medium" dir={dir}>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5">
          <label htmlFor="details-status" className="mb-2 block text-sm text-slate-300">الحالة</label>
          <select
            id="details-status"
            value={row.status}
            disabled={busy}
            onChange={(e) => onStatusChange(row, e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-electric disabled:opacity-60"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-navy text-white">{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`tel:${row.phone}`} className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm hover:bg-white/10">
            <Phone size={16} aria-hidden="true" /> اتصال
          </a>
          <a href={`mailto:${row.email}`} className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm hover:bg-white/10">
            <Mail size={16} aria-hidden="true" /> بريد
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}
