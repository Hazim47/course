import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import RegistrationForm from "./RegistrationForm.jsx";
import { COURSE_PRICE_TEXT } from "../config/course.js";
import SuccessScreen from "./SuccessScreen.jsx";

export default function RegistrationSection() {
  const [success, setSuccess] = useState(null);
  const [formKey, setFormKey] = useState(0); // bumping this remounts the form with empty values

  const goHome = useCallback(() => {
    setSuccess(null);
    setFormKey((k) => k + 1);
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <section
      id="register"
      aria-labelledby="register-title"
      className="scroll-mt-24 relative px-5 py-28"
    >
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 text-center"
        >
          <p
            className="text-xl font-semibold tracking-[0.2em] text-emerald-300"
            dir="ltr"
          >
            التسجيل
          </p>
          <h2
            id="register-title"
            className="mt-4 text-4xl font-bold sm:text-5xl"
          >
            خطوتك الأولى تبدأ <span className="text-gradient">هون </span>
          </h2>
          <p className="mt-5 text-lg text-slate-300">
            سجل بياناتك واحجز مكانك في الدورة، لنتواصل معك
          </p>
          <p className="mt-3 text-sm font-semibold text-neon">
            {COURSE_PRICE_TEXT}
          </p>
        </motion.div>

        <RegistrationForm key={formKey} onSuccess={setSuccess} />
      </div>

      <AnimatePresence>
        {success && (
          <SuccessScreen
            key="success"
            registrationId={success.registrationId}
            onHome={goHome}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
