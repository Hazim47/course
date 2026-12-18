import { motion } from 'framer-motion';
import { Bell, PenLine, Rocket, Ticket } from 'lucide-react';

const STEPS = [
  { icon: PenLine, title: 'سجل بياناتك' },
  { icon: Ticket, title: 'احجز مقعدك' },
  { icon: Bell, title: 'تابع معنا بخصوص موعد الدورة' },
  { icon: Rocket, title: 'ابدأ رحلة التعلم' },
];

export default function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-24 relative px-5 py-28">
      <div className="mx-auto max-w-6xl">
        <motion.h2
          id="how-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center text-4xl font-bold sm:text-5xl"
        >
          كيف يعمل التسجيل؟
        </motion.h2>

        <div className="relative mt-20 grid gap-10 md:grid-cols-4">
          {/* Connector line that draws itself on desktop */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            style={{ originX: 0 }}
            className="absolute top-8 right-[12%] left-[12%] hidden h-px bg-linear-to-l from-electric via-violet to-neon md:block"
          />

          {STEPS.map(({ icon: Icon, title }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + i * 0.15, duration: 0.6 }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl glass shadow-[0_0_40px_-10px_rgba(47,123,255,0.8)]">
                <Icon size={26} aria-hidden="true" className="text-neon" />
                <span className="absolute -top-3 -left-3 flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-br from-electric to-violet text-xs font-bold">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold">{title}</h3>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
