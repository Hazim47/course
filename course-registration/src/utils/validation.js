// Client-side validation for instant feedback. The database function public.submit_registration
// (supabase/schema.sql) enforces the same rules again, because the browser is never trusted.

export const LIMITS = {
  nameMin: 3,
  nameMax: 80,
  educationMin: 2,
  educationMax: 100,
  ageMin: 12,
  ageMax: 100,
  emailMax: 120,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Letters from any script, spaces, apostrophes, dots and hyphens only.
const NAME_RE = /^[\p{L}\s'.-]+$/u;

// Arabic-Indic (٠-٩) and Persian (۰-۹) digits become ASCII digits.
export function toLatinDigits(value) {
  return String(value ?? '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}

// Accepts 07X XXXXXXX, 7X XXXXXXX, +962 7X..., 00962 7X... and returns the canonical 07XXXXXXXX.
// Jordanian mobile prefixes: 077, 078, 079.
export function normalizePhone(raw) {
  const compact = toLatinDigits(raw).replace(/[\s\-()]/g, '');
  const match =
    compact.match(/^(?:\+|00)?962(7[789]\d{7})$/) || compact.match(/^0?(7[789]\d{7})$/);
  return match ? `0${match[1]}` : null;
}

export function validateRegistration(values) {
  const errors = {};

  const fullName = String(values.fullName ?? '').trim().replace(/\s+/g, ' ');
  if (!fullName) {
    errors.fullName = 'هذا الحقل مطلوب.';
  } else if (
    fullName.length < LIMITS.nameMin ||
    fullName.length > LIMITS.nameMax ||
    !NAME_RE.test(fullName) ||
    fullName.split(' ').length < 2
  ) {
    errors.fullName = 'اكتب اسمك الكامل (الاسم الأول والثاني على الأقل) باستخدام حروف فقط.';
  }

  const ageText = toLatinDigits(values.age).trim();
  const age = /^\d{1,3}$/.test(ageText) ? Number(ageText) : NaN;
  if (!ageText) {
    errors.age = 'هذا الحقل مطلوب.';
  } else if (!(age >= LIMITS.ageMin && age <= LIMITS.ageMax)) {
    errors.age = `أدخل عمراً صحيحاً بين ${LIMITS.ageMin} و ${LIMITS.ageMax} سنة.`;
  }

  const education = String(values.education ?? '').trim().replace(/\s+/g, ' ');
  if (!education) {
    errors.education = 'هذا الحقل مطلوب.';
  } else if (education.length < LIMITS.educationMin || education.length > LIMITS.educationMax) {
    errors.education = 'اكتب تخصصك أو مرحلتك الدراسية بين حرفين و 100 حرف.';
  }

  const email = String(values.email ?? '').trim().toLowerCase();
  if (!email) {
    errors.email = 'هذا الحقل مطلوب.';
  } else if (!EMAIL_RE.test(email) || email.length > LIMITS.emailMax) {
    errors.email = 'أدخل بريداً إلكترونياً صحيحاً، مثال: name@example.com';
  }

  const phone = normalizePhone(values.phone);
  if (!String(values.phone ?? '').trim()) {
    errors.phone = 'هذا الحقل مطلوب.';
  } else if (!phone) {
    errors.phone = 'أدخل رقماً أردنياً صحيحاً، مثال: 0782333118';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: { fullName, age, education, email, phone },
  };
}
