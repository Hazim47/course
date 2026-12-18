// Public registration. The only write path is the submit_registration() database function,
// which validates, rate-limits and stores the row. Anonymous users cannot INSERT directly.
import { supabase, isSupabaseConfigured } from './supabase.js';
import { AppError } from './errors.js';

const NETWORK_MESSAGE = 'ما قدرنا نكمل التسجيل حالياً، حاول مرة ثانية.';

// Resolves ONLY when the database returned ok: true with the saved registration id.
export async function submitRegistration(values) {
  if (!isSupabaseConfigured) {
    throw new AppError('not_configured', 'نظام التسجيل غير متاح حالياً. حاول لاحقاً.');
  }

  let result;
  try {
    result = await supabase.rpc('submit_registration', {
      p_full_name: values.fullName,
      p_age: values.age,
      p_education: values.education,
      p_email: values.email,
      p_phone: values.phone,
      p_website: values.website ?? '',
    });
  } catch {
    throw new AppError('network', NETWORK_MESSAGE);
  }

  if (result.error) {
    console.error('submit_registration failed:', result.error);
    throw new AppError('network', NETWORK_MESSAGE);
  }

  const data = result.data;
  if (!data || data.ok !== true || !data.id) {
    throw new AppError(data?.error ?? 'rejected', data?.message ?? NETWORK_MESSAGE, data?.fields);
  }
  return { registrationId: data.id, status: data.status };
}
