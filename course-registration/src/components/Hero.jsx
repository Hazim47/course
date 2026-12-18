import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowLeft,
  Bot,
  ChevronDown,
  Rocket,
  Sparkles,
  Gift,
} from "lucide-react";
import Magnetic from "./Magnetic.jsx";
const HEADLINE_WORDS = ["من ", "فكرة ", "بسيطة ", "إلى ", "  مشروع ", "حقيقي "];

const EASE = [0.22, 1, 0.36, 1];

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  // Pointer position as percentages, smoothed with springs for the spotlight and 3D tilt.
  const mx = useMotionValue(50);
  const my = useMotionValue(40);
  const sx = useSpring(mx, { stiffness: 80, damping: 20 });
  const sy = useSpring(my, { stiffness: 80, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(600px circle at ${sx}% ${sy}%, rgba(47,123,255,0.22), transparent 60%)`;
  const rotateX = useTransform(sy, [0, 100], [6, -6]);
  const rotateY = useTransform(sx, [0, 100], [-8, 8]);

  // Scroll parallax. Disabled when the user prefers reduced motion.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const parallaxFar = useTransform(
    scrollYProgress,
    [0, 1],
    [0, reduce ? 0 : 160],
  );
  const parallaxNear = useTransform(
    scrollYProgress,
    [0, 1],
    [0, reduce ? 0 : -140],
  );

  function onPointerMove(e) {
    mx.set((e.clientX / window.innerWidth) * 100);
    my.set((e.clientY / window.innerHeight) * 100);
  }

  const floatAnim = (y, duration) =>
    reduce
      ? undefined
      : {
          y: [0, y, 0],
          transition: { repeat: Infinity, duration, ease: "easeInOut" },
        };

  return (
    <section
      ref={ref}
      onPointerMove={onPointerMove}
      aria-labelledby="hero-title"
      className="relative flex min-h-screen items-center overflow-hidden pt-28 pb-24"
    >
      <motion.div
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0"
      />
      <motion.div
        style={{ y: parallaxFar }}
        className="pointer-events-none absolute -top-40 -left-32 h-[32rem] w-[32rem] rounded-full bg-electric/30 blur-[120px]"
      />
      <motion.div
        style={{ y: parallaxNear }}
        className="pointer-events-none absolute -right-32 -bottom-40 h-[30rem] w-[30rem] rounded-full bg-violet/30 blur-[120px]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-5 lg:grid-cols-2 lg:px-8">
        {/* Copy */}
        <div>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            dir="ltr"
            className="inline-flex items-center gap-2 rounded-full border border-electric/40 bg-electric/10 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-blue-200"
          >
            <Sparkles size={14} aria-hidden="true" />
            PROGRAMMING COURSE
          </motion.span>

          <h1
            id="hero-title"
            className="mt-6 text-5xl leading-[1.3] font-bold sm:text-6xl lg:text-7xl"
          >
            {HEADLINE_WORDS.map((word, i) => (
              <span
                key={word}
                className="inline-block overflow-hidden align-bottom"
              >
                <motion.span
                  className={`inline-block ${i >= 3 ? "text-gradient" : ""}`}
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2 + i * 0.09,
                    ease: EASE,
                  }}
                >
                  {word}
                </motion.span>
                {i < HEADLINE_WORDS.length - 1 && " "}
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8, ease: EASE }}
            className="mt-6 max-w-xl text-lg leading-9 text-slate-300"
          >
            تعلم كيف تبني مواقع وتطبيقات حقيقية باستخدام أدوات الذكاء الاصطناعي،
            حتى لو كانت هاي أول خطوة إلك بعالم البرمجة.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm font-medium">
              <Gift size={16} className="text-emerald-300" aria-hidden="true" />
              <span className="inline-flex items-center rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-emerald-300">
                سجّل طلبك الآن
              </span>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm text-slate-300">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              التسجيل مفتوح الآن — الدورة قريباً
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.25, duration: 0.6 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <button
                type="button"
                onClick={() => scrollToId("register")}
                className="group relative overflow-hidden rounded-2xl bg-linear-to-l from-electric to-violet px-8 py-4 text-base font-semibold text-white shadow-[0_0_40px_-5px_rgba(47,123,255,0.6)] transition hover:shadow-[0_0_60px_-5px_rgba(139,92,246,0.8)]"
              >
                <span className="relative z-10 flex items-center gap-2">
                  احجز مقعدك الآن
                  <ArrowLeft
                    size={18}
                    className="transition group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </Magnetic>
            <button
              type="button"
              onClick={() => scrollToId("course")}
              className="rounded-2xl glass px-8 py-4 font-semibold transition hover:bg-white/10"
            >
              اكتشف الدورة
            </button>
          </motion.div>
        </div>

        {/* Floating glass composition with subtle 3D tilt */}
        <motion.div
          style={{ rotateX, rotateY, transformPerspective: 1200 }}
          className="relative mx-auto hidden h-[460px] w-full max-w-[520px] sm:block"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="absolute inset-x-6 top-10 rounded-3xl glass p-6 shadow-2xl shadow-electric/20"
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <div
              dir="ltr"
              className="mt-5 space-y-3 font-mono text-sm leading-7"
            >
              <p className="text-violet-300">
                <span className="text-slate-500">&gt; </span>Build a modern
                landing page for my project
              </p>
              <p className="rounded-xl bg-white/5 p-3 text-blue-200">
                ✓ index.html, styles.css and app.js generated
              </p>
              <p className="text-neon">
                <span className="text-slate-500">&gt; </span>Make it responsive
                and add animations
              </p>
            </div>
          </motion.div>

          <motion.div
            animate={floatAnim(-14, 5)}
            className="absolute top-0 -left-2 flex items-center gap-3 rounded-2xl glass px-5 py-4"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet/30">
              <Bot size={20} />
            </span>
            <span className="text-sm font-semibold">AI-Assisted</span>
          </motion.div>

          <motion.div
            animate={floatAnim(12, 6)}
            className="absolute bottom-6 right-0 flex items-center gap-3 rounded-2xl glass px-5 py-4"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/20">
              <Rocket size={20} className="text-emerald-300" />
            </span>
            <span className="text-sm font-semibold">مشروع حقيقي منشور</span>
          </motion.div>
        </motion.div>
      </div>

      <button
        type="button"
        onClick={() => scrollToId("course")}
        aria-label="انتقل إلى تفاصيل الدورة"
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-slate-400 transition hover:text-white"
      >
        <motion.span
          animate={reduce ? undefined : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="flex flex-col items-center gap-1 text-xs"
        >
          <span className="flex h-10 w-6 justify-center rounded-full border border-slate-500 pt-1.5">
            <span className="h-2 w-1 rounded-full bg-neon" />
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </motion.span>
      </button>
    </section>
  );
}
