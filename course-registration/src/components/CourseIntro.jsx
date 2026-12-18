import { motion } from 'framer-motion';
import { Bot, FolderKanban, Globe, Layers, MessageSquareText, PenLine } from 'lucide-react';
import useCountUp from '../hooks/useCountUp.js';

const TOPICS = [
  { icon: Bot, title: 'مقدمة في تطوير البرمجيات باستخدام AI' },
  { icon: MessageSquareText, title: 'تعلم استخدام Claude AI' },
  { icon: PenLine, title: 'كتابة Prompts احترافية' },
  { icon: Globe, title: 'بناء مواقع إلكترونية حديثة' },
  { icon: FolderKanban, title: 'تطوير مشاريع حقيقية' },
  { icon: Layers, title: 'فهم أساسيات التطبيقات والويب' },
];

function Stat({ target, label }) {
  const [ref, value] = useCountUp(target);
  return (
    <div ref={ref} className="text-center">
      <p className="text-4xl font-bold text-gradient sm:text-5xl">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{label}</p>
    </div>
  );
}

export default function CourseIntro() {
  return (
    <section id="course" aria-labelledby="course-title" className="scroll-mt-24 relative px-5 py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-sm font-semibold tracking-[0.2em] text-neon" dir="ltr">THE COURSE</p>
          <h2 id="course-title" className="mt-4 text-4xl leading-tight font-bold sm:text-5xl">
            مش بس تتعلم البرمجة... <span className="text-gradient">تعلم كيف تبني.</span>
          </h2>
          <p className="mt-6 text-lg leading-9 text-slate-300">
            رح تتعلم كيف تحول أفكارك إلى مواقع وتطبيقات حقيقية باستخدام أدوات الذكاء الاصطناعي، من أول فكرة لحد المشروع النهائي.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map(({ icon: Icon, title }, i) => (
            <motion.article
              key={title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden rounded-3xl glass p-7 transition-colors hover:border-electric/40"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -left-16 h-40 w-40 rounded-full bg-electric/20 opacity-0 blur-3xl transition duration-500 group-hover:opacity-100"
              />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-electric/40 to-violet/40">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3 className="relative mt-6 text-lg leading-8 font-semibold">{title}</h3>
            </motion.article>
          ))}
        </div>

        <div className="mt-20 rounded-3xl glass p-10 sm:mx-auto sm:max-w-xs">
          <Stat target={6} label="محاور تعليمية" />
        </div>
      </div>
    </section>
  );
}
