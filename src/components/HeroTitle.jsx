import React from 'react';
import { motion } from 'framer-motion';

export default function HeroTitle() {
  return (
    <div className="fixed inset-0 z-10 flex flex-col items-center justify-start pt-[72px] sm:pt-[84px] md:justify-center md:pt-0 pointer-events-none select-none px-4">
      {/* Centered Large Devanagari Hindi Title with English Subtitle */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="flex flex-col items-center text-center"
      >
        {/* Main Hindi Title: डीलक्स / बस */}
        <motion.div
          initial={{ opacity: 0, filter: 'blur(8px)', y: 20 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="flex flex-col items-center text-center font-extrabold text-[#F5F0E6] drop-shadow-[0_14px_40px_rgba(0,0,0,0.9)]"
          style={{
            lineHeight: 0.88,
            letterSpacing: '-0.02em',
            fontFamily: "'Yatra One', 'Tiro Devanagari Hindi', 'Rozha One', 'Inter', sans-serif"
          }}
        >
          {/* Line 1: डीलक्स */}
          <h1 className="text-[clamp(46px,13vw,68px)] sm:text-[clamp(62px,11vw,104px)] md:text-[clamp(80px,9vw,150px)]">
            डीलक्स
          </h1>

          {/* Line 2: बस */}
          <h1 className="text-[clamp(46px,13vw,68px)] sm:text-[clamp(62px,11vw,104px)] md:text-[clamp(80px,9vw,150px)] mt-1">
            बस
          </h1>
        </motion.div>

        {/* English Subtitle: DELUXE BUS • NIGHT ROUTE • OPEN ALL HOURS */}
        <motion.p
          initial={{ opacity: 0, filter: 'blur(4px)', y: 15 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{ duration: 1.0, delay: 0.35, ease: 'easeOut' }}
          className="text-[9.5px] sm:text-xs md:text-sm tracking-[0.22em] sm:tracking-[0.35em] uppercase text-[#F5F0E6]/75 mt-3 sm:mt-5 md:mt-6 drop-shadow-md font-medium font-mono"
        >
          DELUXE BUS &bull; NIGHT ROUTE &bull; OPEN ALL HOURS
        </motion.p>
      </motion.div>
    </div>
  );
}
