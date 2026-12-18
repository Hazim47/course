import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, Rocket, Wand2 } from 'lucide-react';

const REASONS = [
  { icon: BookOpen, title: 'دورة عملية من البداية', text: 'مناسبة لمن يبدأ من الصفر، مع مشاريع تطبيقية خطوة بخطوة.' },
  { icon: GraduationCap, title: 'مناسبة للمبتدئين', text: 'ما بتحتاج خبرة سابقة لتبدأ، وكل خطوة مشروحة بوضوح.' },
  { icon: Rocket, title: 'تطبيق عملي ومشاريع حقيقية', text: 'بتبني أشياء فعلية تقدر تعرضها وتستخدمها.' },
  { icon: Wand2, title: 'تعلم استخدام أدوات الذكاء الاصطناعي', text: 'بتتعلم تشتغل مع AI بذكاء، من أول Prompt لحد النشر.' },
];

export default function WhyJoin() {
  return (
    <section id="why" aria-labelledby="why-title" className="scroll-mt-24 relative px-5 py-28">
      <div className="mx-auto max-w-7xl">
        <motion.h2
          id="why-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center text-4xl font-bold sm:text-5xl"
        >
          ليش تنضم معنا؟
        </motion.h2>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {REASONS.map(({ icon: Icon, title, text }, i) => (
            <motion.article
              key={title}
              initial={{ opacity: 0, x: i % 2 === 0 ? 40 : -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: i * 0.1 }}
              whileHover={{ y: -6, scale: 1.01 }}
              className="group relative rounded-3xl p-[1px]"
            >
              {/* Glowing gradient border that fades in on hover */}
              <div className="absolute inset-0 rounded-3xl bg-linear-to-br from-electric via-violet to-neon opacity-0 transition duration-500 group-hover:opacity-100" />
              <div className="relative flex h-full gap-5 rounded-3xl bg-navy/90 p-8 backdrop-blur-xl">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-electric/30 to-violet/30 shadow-[0_0_30px_-8px_rgba(139,92,246,0.9)]">
                  <Icon size={26} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="mt-3 leading-8 text-slate-300">{text}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
