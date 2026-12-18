import React from 'react';

export default function AnimatedBusRoad() {
  return (
    <div className="fixed bottom-[64px] md:bottom-[50px] inset-x-0 z-25 flex items-center justify-center pointer-events-none select-none px-4 sm:px-8">
      {/* Container spanning the road line width without any vertical lines */}
      <div className="relative w-full max-w-[880px] md:max-w-[1040px] lg:max-w-[1180px] h-[26px] sm:h-[32px] overflow-visible">
        {/* Clean Asphalt Road Ground Line (No vertical decorative lines) */}
        <div className="absolute bottom-[2px] left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />

        {/* Dedicated Bus Animation Container & Track */}
        <div className="bus-animation-track">
          {/* Tunnel Portal Entry/Exit Shadow Vignettes */}
          <div className="absolute -left-1 top-0 bottom-0 w-5 bg-gradient-to-r from-[#03040a] via-[#03040a]/80 to-transparent z-10 pointer-events-none" />
          <div className="absolute -right-1 top-0 bottom-0 w-5 bg-gradient-to-l from-[#03040a] via-[#03040a]/80 to-transparent z-10 pointer-events-none" />

          {/* Small 45px-55px Decorative Deluxe Bus Indicator */}
          <div className="bus-animation w-full">
            {/* Motion Trail Glow */}
            <div className="absolute -left-4 w-5 h-2 bg-gradient-to-r from-transparent to-amber-500/20 blur-sm rounded-full" />

            {/* Deluxe Bus Body (Clamped strictly between 32px and 40px) */}
            <div className="relative w-[34px] sm:w-[38px] md:w-[40px] h-[14px] sm:h-[16px] rounded-[4px] bg-[#0A1120] border border-amber-500/45 shadow-[0_4px_12px_rgba(0,0,0,0.9)] flex items-center justify-between px-0.5 overflow-visible">
              {/* Top Deluxe Gold Roofline Accent */}
              <div className="absolute top-0 left-1 right-1 h-[1px] bg-gradient-to-r from-amber-500/20 via-amber-400 to-amber-500/20 rounded-t-full" />

              {/* Rear Red Glowing Taillight */}
              <div className="w-[2px] h-[6px] bg-red-500 rounded-l-sm shadow-[0_0_5px_rgba(239,68,68,0.9)] shrink-0" />

              {/* 4 Warm Illuminated Windows */}
              <div className="flex items-center space-x-0.5 flex-1 mx-1">
                <div className="w-1.5 h-1 rounded-[1px] bg-amber-400/70 shadow-[0_0_4px_rgba(245,184,0,0.6)]" />
                <div className="w-1.5 h-1 rounded-[1px] bg-amber-400/80 shadow-[0_0_4px_rgba(245,184,0,0.7)]" />
                <div className="w-1.5 h-1 rounded-[1px] bg-amber-400/90 shadow-[0_0_4px_rgba(245,184,0,0.8)]" />
                <div className="w-1.5 h-1 rounded-[1px] bg-amber-400 shadow-[0_0_5px_rgba(245,184,0,0.9)]" />
              </div>

              {/* Front Headlight & Light Cone */}
              <div className="relative shrink-0">
                <div className="w-[2px] h-[6px] bg-[#F5B800] rounded-r-sm shadow-[0_0_5px_rgba(245,184,0,0.9)]" />
                <div className="absolute top-1/2 -translate-y-1/2 left-full w-10 sm:w-14 h-4 bg-gradient-to-r from-[#F5B800]/45 via-[#F5B800]/18 to-transparent blur-[1px] rounded-r-full pointer-events-none" />
              </div>

              {/* BOTH REAR AND FRONT VISIBLE RUBBER TYRES WITH ROTATING HUBCAPS */}
              <div className="absolute -bottom-[3.5px] left-1.5 w-[6.5px] h-[6.5px] rounded-full bg-slate-950 border-[1.5px] border-slate-700 shadow-md flex items-center justify-center z-10">
                <div className="w-[2px] h-[2px] rounded-full bg-amber-400 shadow-[0_0_3px_rgba(245,184,0,0.9)] animate-spin" />
              </div>
              <div className="absolute -bottom-[3.5px] right-1.5 w-[6.5px] h-[6.5px] rounded-full bg-slate-950 border-[1.5px] border-slate-700 shadow-md flex items-center justify-center z-10">
                <div className="w-[2px] h-[2px] rounded-full bg-amber-400 shadow-[0_0_3px_rgba(245,184,0,0.9)] animate-spin" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
