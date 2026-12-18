import { useRef } from 'react';
import { motion, useSpring } from 'framer-motion';

// Wraps a child so it gently follows the pointer, creating a magnetic pull effect.
export default function Magnetic({ children, className = '' }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 200, damping: 15, mass: 0.2 });
  const y = useSpring(0, { stiffness: 200, damping: 15, mass: 0.2 });

  function onPointerMove(e) {
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) * 0.25);
    y.set((e.clientY - rect.top - rect.height / 2) * 0.25);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
