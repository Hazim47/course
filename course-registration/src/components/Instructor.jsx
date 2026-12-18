import { motion } from "framer-motion";
import { Instagram, Mail, MessageCircle } from "lucide-react";
import { SITE } from "../config/site.js";

export default function Instructor() {
  return (
    <section
      id="instructor"
      aria-labelledby="instructor-title"
      className="scroll-mt-24 relative px-5 py-28"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[320px_1fr]">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative mx-auto h-72 w-72"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[2.5rem] bg-linear-to-br from-electric via-violet to-neon opacity-70 blur-2xl"
          />
          <div className="relative h-full w-full overflow-hidden rounded-[2.5rem] glass">
            {SITE.instructor.photo ? (
              <img
                src={SITE.instructor.photo}
                alt={SITE.instructor.name}
                width="288"
                height="288"
                loading="lazy"
                className="h-full w-full object-cover"
                style={{ objectPosition: "50% 22%" }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center text-7xl font-bold text-gradient"
                aria-hidden="true"
              >
                HA
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <p
            className="text-sm font-semibold tracking-[0.2em] text-neon"
            dir="ltr"
          >
            YOUR INSTRUCTOR
          </p>
          <h2
            id="instructor-title"
            className="mt-3 text-4xl font-bold sm:text-5xl"
            dir="ltr"
          >
            {SITE.instructor.name}
          </h2>
          <p className="mt-3 text-slate-400" dir="ltr">
            {SITE.instructor.title}
          </p>
          <p className="mt-8 text-lg leading-9 text-slate-300">
            أنا حازم، مهتم بتطوير البرمجيات وبناء المشاريع الرقمية، وبآمن إنه
            أدوات الذكاء الاصطناعي فتحت فرص جديدة لأي شخص عنده شغف يتعلم ويبني.
            هدفي أشارككم المعرفة وأساعدكم تخطوا أول خطوة بعالم البرمجة.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={SITE.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl glass px-5 py-3 text-sm font-semibold transition hover:bg-emerald-400/10"
            >
              <MessageCircle
                size={18}
                className="text-emerald-300"
                aria-hidden="true"
              />
              <span dir="ltr">{SITE.whatsapp.display}</span>
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex items-center gap-2 rounded-2xl glass px-5 py-3 text-sm font-semibold transition hover:bg-electric/10"
            >
              <Mail size={18} className="text-blue-300" aria-hidden="true" />
              <span dir="ltr">{SITE.email}</span>
            </a>
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl glass px-5 py-3 text-sm font-semibold transition hover:bg-pink-400/10"
            >
              <Instagram
                size={18}
                className="text-pink-300"
                aria-hidden="true"
              />
              Instagram
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
