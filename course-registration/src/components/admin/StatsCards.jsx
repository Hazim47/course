import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Users, XCircle } from 'lucide-react';

const CARDS = [
  { key: 'total', label: 'إجمالي التسجيلات', icon: Users, tone: 'text-neon' },
  { key: 'pending', label: 'قيد المراجعة', icon: Clock, tone: 'text-amber-300' },
  { key: 'confirmed', label: 'مؤكد', icon: CheckCircle2, tone: 'text-emerald-300' },
  { key: 'rejected', label: 'مرفوض', icon: XCircle, tone: 'text-red-300' },
];

// counts: { total, pending, confirmed, rejected } or null while loading.
export default function StatsCards({ counts }) {
  return (
    <section aria-label="ملخص التسجيلات" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {CARDS.map(({ key, label, icon: Icon, tone }, i) => (
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="rounded-3xl glass p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400 sm:text-sm">{label}</span>
            <Icon size={18} className={tone} aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold sm:text-4xl">
            {counts ? counts[key] : <span className="inline-block h-9 w-14 animate-pulse rounded-lg bg-white/10" />}
          </p>
        </motion.div>
      ))}
    </section>
  );
}
