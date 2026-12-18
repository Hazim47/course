import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Download, LogOut, RefreshCw, Search, Loader2, AlertCircle } from 'lucide-react';
import AdminLogin from '../components/admin/AdminLogin.jsx';
import StatsCards from '../components/admin/StatsCards.jsx';
import RegistrationsTable from '../components/admin/RegistrationsTable.jsx';
import RegistrationDetails from '../components/admin/RegistrationDetails.jsx';
import ConfirmDialog from '../components/admin/ConfirmDialog.jsx';
import Pagination from '../components/admin/Pagination.jsx';
import { isSupabaseConfigured } from '../services/supabase.js';
import {
  PAGE_SIZE,
  checkIsAdmin,
  deleteRegistration,
  fetchAllForExport,
  getSession,
  getStatusCounts,
  listRegistrations,
  onAuthChange,
  signOut,
  updateStatus,
} from '../services/adminApi.js';
import { STATUS_LABELS, STATUSES } from '../config/statuses.js';
import { toCsv } from '../utils/csv.js';

const CSV_COLUMNS = [
  { key: 'id', label: 'Registration ID' },
  { key: 'createdAt', label: 'Registration Date' },
  { key: 'fullName', label: 'Full Name' },
  { key: 'age', label: 'Age' },
  { key: 'education', label: 'Education / Major' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone Number' },
  { key: 'status', label: 'Registration Status' },
];

function todayStamp() {
  return new Date().toISOString().slice(0, 10);
}

export default function AdminPage() {
  // loading → unconfigured | signed-out | not-admin | ready
  const [phase, setPhase] = useState(isSupabaseConfigured ? 'loading' : 'unconfigured');
  const [adminEmail, setAdminEmail] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const [list, setList] = useState({ rows: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState('');
  const [counts, setCounts] = useState(null);

  const [selected, setSelected] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState('');
  const [exporting, setExporting] = useState(false);

  const requestId = useRef(0); // ignores responses from older requests

  // ----- Auth: resolve the session, then check admin rights on the server -----
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let active = true;

    async function resolve(session) {
      if (!active) return;
      if (!session) {
        setPhase('signed-out');
        return;
      }
      setAdminEmail(session.user?.email ?? '');
      try {
        const ok = await checkIsAdmin();
        if (active) setPhase(ok ? 'ready' : 'not-admin');
      } catch {
        if (active) setPhase('not-admin');
      }
    }

    getSession().then(resolve).catch(() => active && setPhase('signed-out'));
    const unsubscribe = onAuthChange(resolve);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // ----- Debounce search input -----
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  // ----- Data loading -----
  const loadList = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setListError('');
    try {
      const result = await listRegistrations({ search, status, page });
      if (id === requestId.current) setList(result);
    } catch (err) {
      if (id === requestId.current) setListError(err.message);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [search, status, page]);

  const loadCounts = useCallback(async () => {
    try {
      setCounts(await getStatusCounts());
    } catch (err) {
      setListError(err.message);
    }
  }, []);

  useEffect(() => {
    if (phase === 'ready') loadList();
  }, [phase, loadList]);

  useEffect(() => {
    if (phase === 'ready') loadCounts();
  }, [phase, loadCounts]);

  const refreshAll = useCallback(() => {
    loadList();
    loadCounts();
  }, [loadList, loadCounts]);

  // Clear the transient notice after a few seconds.
  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  // ----- Actions -----
  async function handleStatusChange(row, newStatus) {
    if (newStatus === row.status) return;
    setBusyId(row.id);
    try {
      await updateStatus(row.id, newStatus);
      setNotice(`تم تغيير الحالة إلى "${STATUS_LABELS[newStatus]}"`);
      setSelected((prev) => (prev && prev.id === row.id ? { ...prev, status: newStatus } : prev));
      refreshAll();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteRegistration(toDelete.id);
      setNotice('تم حذف التسجيل');
      setToDelete(null);
      setSelected((prev) => (prev && prev.id === toDelete.id ? null : prev));
      // If this was the last row on the page, step back one page.
      if (list.rows.length === 1 && page > 1) setPage((p) => p - 1);
      else refreshAll();
    } catch (err) {
      setNotice(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const rows = await fetchAllForExport({ search, status });
      const csv = toCsv(rows, CSV_COLUMNS);
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `registrations-${todayStamp()}.csv`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setExporting(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    setSelected(null);
    setPhase('signed-out');
  }

  // ----- Render by phase -----
  useEffect(() => {
    document.title = 'لوحة الإدارة | Registrations';
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow';
  }, []);

  if (phase === 'unconfigured') {
    return (
      <main className="relative z-10 grid min-h-screen place-items-center px-5">
        <p role="alert" className="flex max-w-md items-center gap-2 rounded-2xl border border-red-400/30 bg-red-500/10 p-5 text-red-200">
          <AlertCircle size={18} aria-hidden="true" />
          Supabase غير مضبوط. أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY ثم أعد التشغيل.
        </p>
      </main>
    );
  }

  if (phase === 'loading') {
    return (
      <main className="relative z-10 grid min-h-screen place-items-center">
        <Loader2 size={28} className="animate-spin text-neon" aria-label="جاري التحميل" />
      </main>
    );
  }

  if (phase === 'signed-out') return <AdminLogin />;

  if (phase === 'not-admin') {
    return (
      <main className="relative z-10 grid min-h-screen place-items-center px-5">
        <div className="max-w-md space-y-5 rounded-3xl glass p-8 text-center">
          <h1 className="text-2xl font-bold">ليس لديك صلاحية الوصول</h1>
          <p className="leading-7 text-slate-300">
            حسابك مسجّل دخول، لكنه غير مضاف كمسؤول. لا يمكن عرض بيانات التسجيلات لهذا الحساب.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-xl glass px-5 py-3 text-sm transition hover:bg-white/10"
          >
            <LogOut size={16} aria-hidden="true" /> تسجيل الخروج
          </button>
        </div>
      </main>
    );
  }

  const totalPages = Math.max(1, Math.ceil(list.total / PAGE_SIZE));

  return (
    <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">لوحة تسجيلات الدورة</h1>
          <p className="mt-1 text-sm text-slate-400" dir="ltr">{adminEmail}</p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={refreshAll}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm transition hover:bg-white/10 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> تحديث
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm transition hover:bg-red-500/10"
          >
            <LogOut size={16} aria-hidden="true" /> خروج
          </button>
        </div>
      </header>

      <div className="mt-8">
        <StatsCards counts={counts} />
      </div>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="ابحث بالاسم أو البريد أو الهاتف"
            aria-label="بحث"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pr-11 pl-4 outline-none focus:border-electric focus:ring-2 focus:ring-electric/40"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            aria-label="فلترة حسب الحالة"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-electric sm:flex-none"
          >
            <option value="all" className="bg-navy">كل الحالات</option>
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-navy">{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || list.total === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-linear-to-l from-electric to-violet px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {exporting ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
            تصدير CSV
          </button>
        </div>
      </div>

      {listError && (
        <p role="alert" className="mt-5 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {listError}
        </p>
      )}

      <div className="mt-6">
        <RegistrationsTable
          rows={list.rows}
          loading={loading}
          busyId={busyId}
          onView={setSelected}
          onStatusChange={handleStatusChange}
          onDelete={setToDelete}
        />
        <Pagination page={page} totalPages={totalPages} total={list.total} onChange={setPage} />
      </div>

      <AnimatePresence>
        {selected && (
          <RegistrationDetails
            key="details"
            row={selected}
            busy={busyId === selected.id}
            onClose={() => setSelected(null)}
            onStatusChange={handleStatusChange}
          />
        )}
        {toDelete && (
          <ConfirmDialog
            key="confirm"
            title="حذف التسجيل؟"
            message={`سيتم حذف تسجيل "${toDelete.fullName}" نهائياً. لا يمكن التراجع عن هذا الإجراء.`}
            confirmLabel="نعم، احذف"
            busy={deleting}
            onConfirm={confirmDelete}
            onCancel={() => setToDelete(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notice && (
          <div role="status" className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-2xl glass px-5 py-3 text-sm shadow-xl">
            {notice}
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
