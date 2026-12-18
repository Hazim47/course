import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import Confetti from './Confetti.jsx';

// Shown ONLY after the database confirmed the registration was saved.
// It never says payment is complete: payment is handled after the student is contacted.
export default function SuccessScreen({ registrationId, onHome }) {
  const buttonRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    buttonRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onHome();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onHome]);

  async function copyId() {
    try {
      await navigator.clipboard.writeText(registrationId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked. The ID is still visible on screen.
    }
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/90 p-5 backdrop-blur-xl"
    >
      <div aria-hidden="true" className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-400/20 blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        className="relative w-full max-w-md rounded-3xl glass p-8 text-center shadow-2xl shadow-emerald-500/10"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 12 }}
          className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-emerald-500/15 shadow-[0_0_60px_-5px_rgba(52,211,153,0.7)]"
        >
          <svg viewBox="0 0 100 100" className="h-16 w-16" aria-hidden="true">
            <motion.circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="#34d399"
              strokeWidth="4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8 }}
            />
            <motion.path
              d="M30 52 L44 66 L71 36"
              fill="none"
              stroke="#34d399"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            />
          </svg>
        </motion.div>

        <h2 id="success-title" className="mt-8 text-3xl font-bold">
          تم استلام طلب تسجيلك! 🎉
        </h2>
        <p className="mt-4 leading-8 text-slate-300">
          وصلنا طلب تسجيلك بنجاح. لم يتم دفع أي مبلغ بعد، وسنتواصل معك قريباً بخصوص الدفع وتأكيد مقعدك.
        </p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-slate-400">رقم التسجيل المرجعي</p>
          <div className="mt-2 flex items-center justify-center gap-3">
            <code dir="ltr" className="break-all font-mono text-sm font-semibold text-blue-200">
              {registrationId}
            </code>
            <button
              type="button"
              onClick={copyId}
              aria-label="نسخ رقم التسجيل"
              className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              {copied ? <Check size={16} className="text-emerald-300" /> : <Copy size={16} />}
            </button>
          </div>
        </div>

        <button
          ref={buttonRef}
          type="button"
          onClick={onHome}
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-l from-electric to-violet py-4 font-semibold text-white transition hover:shadow-[0_0_40px_-5px_rgba(139,92,246,0.8)]"
        >
          العودة للرئيسية
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
      </motion.div>

      <Confetti />
    </motion.div>
  );
}
