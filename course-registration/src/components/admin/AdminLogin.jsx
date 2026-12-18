import { useState } from 'react';
import { AlertCircle, Loader2, Lock } from 'lucide-react';
import { signIn } from '../../services/adminApi.js';
import { AppError } from '../../services/errors.js';

// Successful sign-in is picked up by AdminPage's auth listener, which then checks admin rights.
export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(err instanceof AppError ? err.message : 'تعذر تسجيل الدخول. حاول مرة ثانية.');
      setLoading(false);
    }
  }

  return (
    <main className="relative z-10 grid min-h-screen place-items-center px-5">
      <form onSubmit={handleSubmit} noValidate className="w-full max-w-md space-y-5 rounded-3xl glass p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet/30">
            <Lock size={20} aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold">لوحة الإدارة</h1>
        </div>
        <p className="text-sm leading-7 text-slate-400">سجّل الدخول بحساب المسؤول للوصول إلى التسجيلات.</p>

        <div>
          <label htmlFor="admin-email" className="mb-2 block text-sm text-slate-300">البريد الإلكتروني</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-white outline-none focus:border-electric focus:ring-2 focus:ring-electric/40"
          />
        </div>
        <div>
          <label htmlFor="admin-password" className="mb-2 block text-sm text-slate-300">كلمة المرور</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-white outline-none focus:border-electric focus:ring-2 focus:ring-electric/40"
          />
        </div>

        {error && (
          <p role="alert" className="flex items-center gap-2 text-sm text-red-300">
            <AlertCircle size={16} aria-hidden="true" /> {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !email.trim() || !password}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-l from-electric to-violet py-3.5 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
          دخول
        </button>
      </form>
    </main>
  );
}
