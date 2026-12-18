import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Intro({ onComplete }) {
  const [stage, setStage] = useState(0); // 0: logo, 1: route details, 2: fade out

  useEffect(() => {
    // Sequence timing (1.8s total)
    const timer1 = setTimeout(() => setStage(1), 600);
    const timer2 = setTimeout(() => setStage(2), 1500);
    const timer3 = setTimeout(() => onComplete(), 2000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {stage < 2 && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          onClick={onComplete}
          className="fixed inset-0 z-50 bg-[#03050c] flex flex-col items-center justify-center pointer-events-auto cursor-pointer select-none"
        >
          {/* Logo animation */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 mb-4 animate-ping" />
            <h1 className="font-mono text-xl md:text-2xl font-bold tracking-widest text-slate-100 uppercase">
              DELUXE BUS
            </h1>

            {stage >= 1 && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mt-3 flex items-center space-x-2 font-mono text-xs text-slate-400 tracking-widest uppercase"
              >
                <span>ROUTE 07</span>
                <span>•</span>
                <span>MIDNIGHT EXPRESS</span>
              </motion.div>
            )}
          </motion.div>

          {/* Skip cue */}
          <div className="absolute bottom-10 font-mono text-[10px] tracking-widest text-slate-600 uppercase">
            CLICK ANYWHERE TO SKIP
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
