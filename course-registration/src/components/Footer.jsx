import { Instagram, Mail, MessageCircle, Sparkles } from 'lucide-react';
import { SITE } from '../config/site.js';

export default function Footer() {
  return (
    <footer className="relative mt-10 border-t border-white/10 px-5 py-14">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3 md:items-center">
        <div>
          <div className="flex items-center gap-2 font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-electric to-violet">
              <Sparkles size={18} aria-hidden="true" />
            </span>
            {SITE.name}
          </div>
          <p className="mt-4 text-sm leading-7 text-slate-400">دورة برمجة مدفوعة لبناء المواقع والتطبيقات باستخدام الذكاء الاصطناعي.</p>
        </div>

        <nav aria-label="روابط التواصل" className="flex flex-wrap gap-3 md:justify-center">
          <a href={SITE.whatsapp.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm transition hover:bg-emerald-400/10">
            <MessageCircle size={16} className="text-emerald-300" aria-hidden="true" /> واتساب
          </a>
          <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm transition hover:bg-electric/10">
            <Mail size={16} className="text-blue-300" aria-hidden="true" /> بريد إلكتروني
          </a>
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm transition hover:bg-pink-400/10">
            <Instagram size={16} className="text-pink-300" aria-hidden="true" /> Instagram
          </a>
        </nav>

        <div className="text-sm text-slate-400 md:text-left">
          <p dir="ltr" className="md:text-right">&copy; {new Date().getFullYear()} {SITE.instructor.name}. All rights reserved.</p>
          <p className="mt-2 md:text-right">التسجيل عبر الموقع، والدفع يتم بعد التواصل معك.</p>
        </div>
      </div>
    </footer>
  );
}
