// Admin data access. Every call runs as the logged-in user, so the database (RLS) decides
// what they may see. The UI checks are for convenience only and are not the security boundary.
import { supabase, isSupabaseConfigured } from './supabase.js';
import { AppError } from './errors.js';
import { STATUSES } from '../config/statuses.js';

export const PAGE_SIZE = 20;
const COLUMNS = 'id, full_name, age, education, email, phone, status, created_at';

function client() {
  if (!isSupabaseConfigured) {
    throw new AppError('not_configured', 'Supabase غير مضبوط. تحقق من VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

function fail(error, message) {
  if (error) {
    console.error(error);
    throw new AppError('request_failed', message);
  }
}

function mapRow(r) {
  return {
    id: r.id,
    fullName: r.full_name,
    age: r.age,
    education: r.education,
    email: r.email,
    phone: r.phone,
    status: r.status,
    createdAt: r.created_at,
  };
}

// Removes characters that have meaning in PostgREST filter syntax.
function cleanSearch(term) {
  return term.replace(/[,()*%\\'"]/g, '').trim();
}

function applyFilters(query, { search = '', status = 'all' }) {
  let q = query;
  if (STATUSES.includes(status)) q = q.eq('status', status);
  const term = cleanSearch(search);
  if (term) q = q.or(`full_name.ilike.*${term}*,email.ilike.*${term}*,phone.ilike.*${term}*`);
  return q;
}

// ---------- Auth ----------

export async function signIn(email, password) {
  const { error } = await client().auth.signInWithPassword({ email, password });
  if (error) throw new AppError('invalid_credentials', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
}

export async function signOut() {
  await client().auth.signOut();
}

export async function getSession() {
  const { data, error } = await client().auth.getSession();
  fail(error, 'تعذر التحقق من الجلسة.');
  return data.session;
}

export function onAuthChange(callback) {
  const { data } = client().auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

export async function checkIsAdmin() {
  const { data, error } = await client().rpc('is_admin');
  fail(error, 'تعذر التحقق من صلاحيات الإدارة.');
  return data === true;
}

// ---------- Registrations ----------

export async function listRegistrations({ search = '', status = 'all', page = 1 }) {
  const from = (page - 1) * PAGE_SIZE;
  const query = applyFilters(client().from('registrations').select(COLUMNS, { count: 'exact' }), { search, status })
    .order('created_at', { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  const { data, error, count } = await query;
  fail(error, 'تعذر تحميل التسجيلات.');
  return { rows: data.map(mapRow), total: count ?? 0 };
}

export async function getStatusCounts() {
  const base = () => client().from('registrations').select('id', { count: 'exact', head: true });
  const results = await Promise.all([base(), ...STATUSES.map((s) => base().eq('status', s))]);
  const failed = results.find((r) => r.error);
  fail(failed?.error, 'تعذر تحميل الإحصائيات.');
  const [total, ...byStatus] = results.map((r) => r.count ?? 0);
  return { total, ...Object.fromEntries(STATUSES.map((s, i) => [s, byStatus[i]])) };
}

// RLS hides rows from non-admins, so a silent "0 rows changed" must be reported as a failure.
export async function updateStatus(id, status) {
  const { data, error } = await client().from('registrations').update({ status }).eq('id', id).select('id');
  fail(error, 'تعذر تحديث الحالة.');
  if (!data || data.length === 0) throw new AppError('not_permitted', 'لم يتم التحديث. تأكد من صلاحيات حسابك.');
}

export async function deleteRegistration(id) {
  const { data, error } = await client().from('registrations').delete().eq('id', id).select('id');
  fail(error, 'تعذر حذف التسجيل.');
  if (!data || data.length === 0) throw new AppError('not_permitted', 'لم يتم الحذف. تأكد من صلاحيات حسابك.');
}

// Fetches every row matching the filters, in chunks, for CSV export.
export async function fetchAllForExport(filters) {
  const CHUNK = 1000;
  const all = [];
  for (let from = 0; ; from += CHUNK) {
    const { data, error } = await applyFilters(client().from('registrations').select(COLUMNS), filters)
      .order('created_at', { ascending: false })
      .range(from, from + CHUNK - 1);
    fail(error, 'تعذر تصدير البيانات.');
    all.push(...data.map(mapRow));
    if (data.length < CHUNK) break;
  }
  return all;
}
