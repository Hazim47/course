import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  GraduationCap,
  Hash,
  Loader2,
  Mail,
  Phone,
  Send,
  User,
} from "lucide-react";
import { validateRegistration } from "../utils/validation.js";
import { submitRegistration } from "../services/registrationApi.js";
import { AppError } from "../services/errors.js";

const FIELDS = [
  {
    name: "fullName",
    label: "الاسم الكامل",
    placeholder: "مثال: حازم القراله",
    icon: User,
    autoComplete: "name",
  },
  {
    name: "age",
    label: "العمر",
    placeholder: "مثال: 22",
    icon: Hash,
    inputMode: "numeric",
  },
  {
    name: "education",
    label: "شو بتدرس أو شو تخصصك؟",
    placeholder: "مثال: هندسة حاسوب / طالب ثانوية",
    icon: GraduationCap,
  },
  {
    name: "email",
    label: "البريد الإلكتروني",
    placeholder: "you@example.com",
    icon: Mail,
    type: "email",
    autoComplete: "email",
    dir: "ltr",
  },
  {
    name: "phone",
    label: "رقم الهاتف",
    placeholder: "07XXXXXXXX",
    icon: Phone,
    type: "tel",
    autoComplete: "tel",
    inputMode: "tel",
    dir: "ltr",
  },
];

// Maps the database's field names (snake_case) to the form's field names.
const SERVER_FIELD_MAP = {
  full_name: "fullName",
  age: "age",
  education: "education",
  email: "email",
  phone: "phone",
};

const EMPTY_VALUES = {
  fullName: "",
  age: "",
  education: "",
  email: "",
  phone: "",
  website: "",
};
const GENERIC_FAILURE = "ما قدرنا نكمل التسجيل حالياً، حاول مرة ثانية.";

function messageFor(err) {
  if (!(err instanceof AppError)) return GENERIC_FAILURE;
  switch (err.code) {
    case "duplicate":
      return "هذا البريد أو رقم الهاتف مسجل مسبقاً. إذا كان هذا خطأ، تواصل معنا عبر واتساب.";
    case "rate_limited":
      return "عدد المحاولات كبير. انتظر بضع دقائق ثم حاول مرة ثانية.";
    case "not_configured":
      return err.message;
    default:
      return GENERIC_FAILURE;
  }
}

export default function RegistrationForm({ onSuccess }) {
  // Values live here so they survive a failed submission. The student never retypes.
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const inFlight = useRef(false); // blocks double submits before React re-renders

  function update(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (inFlight.current) return;

    const check = validateRegistration(values);
    setErrors(check.errors);
    setFormError("");
    if (!check.valid) {
      const firstInvalid = FIELDS.find((f) => check.errors[f.name]);
      document.getElementById(`field-${firstInvalid.name}`)?.focus();
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    try {
      const confirmed = await submitRegistration({
        ...check.data,
        website: values.website,
      });
      // Reached only after the database confirmed the row was saved.
      onSuccess(confirmed);
    } catch (err) {
      // The database rejected a field: show the message on that field.
      if (err instanceof AppError && err.code === "validation" && err.fields) {
        const serverErrors = {};
        for (const [dbField, reason] of Object.entries(err.fields)) {
          const formField = SERVER_FIELD_MAP[dbField];
          if (formField)
            serverErrors[formField] =
              reason === "required"
                ? "هذا الحقل مطلوب."
                : "تحقق من صحة هذه القيمة.";
        }
        setErrors(serverErrors);
        setFormError("يرجى مراجعة الحقول المعلّمة.");
      } else {
        setFormError(messageFor(err));
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="relative space-y-6 rounded-3xl glass p-6 sm:p-10"
    >
      {FIELDS.map((field, i) => {
        const Icon = field.icon;
        const id = `field-${field.name}`;
        const error = errors[field.name];
        return (
          <motion.div
            key={field.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
          >
            <label
              htmlFor={id}
              className="mb-2 block text-sm font-medium text-slate-200"
            >
              {field.label}
            </label>
            <div className="relative">
              <Icon
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-slate-400"
              />
              <input
                id={id}
                name={field.name}
                type={field.type ?? "text"}
                inputMode={field.inputMode}
                autoComplete={field.autoComplete}
                dir={field.dir}
                placeholder={field.placeholder}
                value={values[field.name]}
                onChange={(e) => update(field.name, e.target.value)}
                disabled={submitting}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className={`w-full rounded-2xl border bg-white/5 py-4 pr-12 pl-4 text-white placeholder:text-slate-500 outline-none transition focus:bg-white/10 focus:ring-2 disabled:opacity-60 ${
                  error
                    ? "border-red-400/70 focus:ring-red-400/40"
                    : "border-white/10 focus:border-electric focus:ring-electric/40"
                }`}
              />
            </div>
            <AnimatePresence>
              {error && (
                <motion.p
                  id={`${id}-error`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 flex items-center gap-1.5 text-sm text-red-300"
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}

      {/* Honeypot: hidden from people and screen readers. Bots tend to fill it in. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            name="website"
            value={values.website}
            onChange={(e) => update("website", e.target.value)}
          />
        </label>
      </div>

      <AnimatePresence>
        {formError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm leading-7 text-red-200"
          >
            {formError}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-linear-to-l from-electric via-violet to-electric bg-size-[200%_100%] py-4 text-lg font-bold text-white shadow-[0_0_40px_-8px_rgba(47,123,255,0.7)] transition-all duration-500 hover:bg-position-[100%_0] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="animate-spin" size={20} aria-hidden="true" />
            جاري حفظ طلبك...
          </>
        ) : (
          <>
            سجل في الدورة
            <Send
              size={18}
              aria-hidden="true"
              className="transition group-hover:-translate-x-1"
            />
          </>
        )}
      </button>
    </form>
  );
}
