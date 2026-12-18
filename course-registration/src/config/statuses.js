// Registration statuses. These must match the CHECK constraint in supabase/schema.sql.
export const STATUSES = ['pending', 'confirmed', 'rejected'];

export const STATUS_LABELS = {
  pending: 'قيد المراجعة',
  confirmed: 'مؤكد',
  rejected: 'مرفوض',
};

export const STATUS_STYLES = {
  pending: 'bg-amber-400/15 text-amber-300',
  confirmed: 'bg-emerald-400/15 text-emerald-300',
  rejected: 'bg-red-500/15 text-red-300',
};
