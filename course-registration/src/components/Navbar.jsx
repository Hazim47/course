import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { SITE } from '../config/site.js';

const LINKS = [
  ['#course', 'الدورة'],
  ['#why', 'ليش تنضم؟'],
  ['#how', 'الخطوات'],
  ['#instructor', 'المدرب'],
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? 'glass py-3 shadow-lg shadow-black/30' : 'py-5'
      }`}
    >
      <nav aria-label="التنقل الرئيسي" className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8">
        <a href="#top" className="flex items-center gap-2 font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-electric to-violet">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <span>{SITE.name}</span>
        </a>

        <ul className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <a href={href} className="transition hover:text-white">{label}</a>
            </li>
          ))}
        </ul>

        <a
          href="#register"
          className="rounded-xl bg-linear-to-l from-electric to-violet px-5 py-2.5 text-sm font-semibold text-white transition hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.8)]"
        >
          سجل الآن
        </a>
      </nav>
    </motion.header>
  );
}
